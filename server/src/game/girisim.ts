/**
 * Büyük Girişim (v84) — saf kurallar. `stateManager`'ı import ETME (döngü); para yazma/olay günlüğü çağıran tarafta (gameEngine) yapılır
 * ya da burada doğrudan alanlara yazılır. Sayılar `data/girisim.ts`'te.
 *
 * Akış: başlat (sermaye + modül maliyeti peşin düşer) → her yıl dönem puanı işler, ortaklıysa ihanet zarı; girişim 2–4 AŞAMAYA bölünür, kısa
 * projede 1–2, uzunda 2–3 ulak çıkar (her biri AYRI evrede — başı/ortası/sonu —, projeye özel haber, karar penceresi, oyun ilerlemez) → süre bitince
 * tek zar: başarıda sermaye payı iade + net kâr (yıl sonu Kazanç'a girer, ortak vergiye tabi), başarısızlıkta sermaye gider (sigortalıysa bir kısmı döner).
 *
 * v86: hiçbir değer sabit değil, hepsi aralık. Ekrana ve başlatmaya yansıyan çekimler (taban başarı, profil, kâr, modül, haber şıkkı) yıl + anahtarla
 * TOHUMLANIR: önizleme ile başlatma aynı sayıyı görür, ertesi yıl yeniden çekilir. Ortak adayı ve tecrübe/kalıcı bonus çekimleri anında saklanır.
 */
import type {
  CharacterState,
  Dil,
  GirisimAktif,
  GirisimDurumu,
  GirisimOrtakAdayi,
  GirisimSonuc,
} from "../types";
import {
  GIRISIM_ASAMALARI,
  GIRISIM_BASARI_MUTLULUK,
  GIRISIM_BASARI_SINIRI,
  GIRISIM_BASARI_UN,
  GIRISIM_BASARISIZ_MUTLULUK,
  GIRISIM_DONEM_KATSAYI,
  GIRISIM_DONEM_SINIRI,
  GIRISIM_IHANET_TURLERI,
  GIRISIM_IS_ADI,
  GIRISIM_MAL_ADI,
  GIRISIM_MESLEKLERI,
  GIRISIM_MODULLERI,
  GIRISIM_ORTAK_GORUNEN,
  GIRISIM_ORTAK_HAVUZ_BOYU,
  GIRISIM_DONEM_ULAKLARI,
  GIRISIM_KALICI_BONUS,
  GIRISIM_ORTAK_PAY_SINIRI,
  GIRISIM_ORTAK_PROFILLERI,
  GIRISIM_ORTAK_YENILEME_YIL,
  GIRISIM_PROFILLERI,
  GIRISIM_PROFIL_FARKI,
  GIRISIM_PROFIL_KAR_ORANI,
  GIRISIM_TECRUBE,
  GIRISIM_SEVIYELERI,
  GIRISIM_VEBA_TAVAN_PUANI,
  GIRISIM_ZANAATKAR_SAVAS_PUANI,
  girisimAsamaEvresi,
  girisimHaberEvreleri,
  girisimHaberKimligi,
  girisimModuluBul,
  girisimModulAdi,
  girisimModulleri,
  girisimOrtakProfiliBul,
  girisimTuruBul,
  girisimTuruGetir,
  girisimUlakBul,
  type Aralik,
  type GirisimEvre,
  type GirisimMeslek,
  type GirisimMetin,
  type GirisimModulu,
  type GirisimSeviye,
  type GirisimTuru,
  type GirisimUlak,
} from "../data/girisim";
import { rastgeleBirIsimSec } from "../data/npcIsimleri";

export type Rnd = () => number;

/** Çağıranın günlüğe/yıl kutusuna yazacağı kısa olay. `oncelik` küçük = daha kritik. */
export interface GirisimOlay {
  ikon: string;
  metin: string;
  oncelik: number;
}

const yuvarla = (x: number): number => Math.round(x * 100) / 100;

/** Dizgeden 32 bit tohum (FNV-1a). */
function tohumHesapla(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
/** Anahtar parçalarından belirleyici rastgele akışı (mulberry32): aynı anahtar → aynı sıra. */
export function tohumluRnd(...parcalar: (string | number)[]): Rnd {
  let a = tohumHesapla(parcalar.join("|"));
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Aralıktan çekim: iki ucu da tam sayı olan aralık tam sayı verir, aksi hâlde 0,01 adımlı değer. */
export function aralikCek(a: Aralik, rnd: Rnd): number {
  const [alt, ust] = a;
  if (Number.isInteger(alt) && Number.isInteger(ust)) return alt + Math.floor(rnd() * (ust - alt + 1));
  return Math.round((alt + rnd() * (ust - alt)) * 100) / 100;
}
const aralikOrta = (a: Aralik): number => (a[0] + a[1]) / 2;
const sinirla = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x));
const metinSec = (m: GirisimMetin, dil: Dil): string => (dil === "en" ? m.en : m.tr);
const tamSayi = (min: number, max: number, rnd: Rnd): number => min + Math.floor(rnd() * (max - min + 1));
const GUNLUK_MAX = 12;
const GECMIS_MAX = 10;

export function girisimMeslekUygunMu(state: CharacterState): boolean {
  return (GIRISIM_MESLEKLERI as string[]).includes(state.meslek ?? "");
}

/** Durum kaydı yoksa kurar (eski kayıtlar). */
export function girisimDurumu(state: CharacterState): GirisimDurumu {
  if (!state.girisim) {
    state.girisim = { aktif: null, ortak_havuzu: [], ortak_yili: -999, gorunen: [], gorunen_yili: -999, gecmis: [], tamamlanan: [], basarilar: {}, tecrube: {} };
  }
  state.girisim.tamamlanan ??= [];
  state.girisim.basarilar ??= {};
  state.girisim.tecrube ??= {};
  return state.girisim;
}

export function girisimAktifMi(state: CharacterState): boolean {
  return !!state.girisim?.aktif;
}

/** Karar bekleyen ulak var mı? (zorunlu pencere; zaman ilerleten yollar reddedilir.) */
export function girisimUlakBekliyorMu(state: CharacterState): boolean {
  return !!state.girisim?.aktif?.bekleyen_ulak;
}

// ── Aşamalar ────────────────────────────────────────────────────────────────────

export function girisimAsamaSayisi(meslek: string, seviye: GirisimSeviye): number {
  return GIRISIM_ASAMALARI[meslek as GirisimMeslek]?.[seviye]?.length ?? 0;
}

/** Her aşamanın biten girişim yılı (1 tabanlı, dahil); süre aşamalara orantılı bölünür, sonuncusu süreye eşittir. */
export function girisimAsamaBitisleri(sure: number, asamaSayisi: number): number[] {
  return Array.from({ length: asamaSayisi }, (_, k) => Math.round((sure * (k + 1)) / asamaSayisi));
}

/** Girişimin `yilNo`. yılının (1 tabanlı) ait olduğu aşama sırası (0 tabanlı). */
export function girisimAsamaNo(yilNo: number, bitisler: number[]): number {
  const k = bitisler.findIndex((b) => yilNo <= b);
  return k < 0 ? bitisler.length - 1 : k;
}

// ── Tecrübe ─────────────────────────────────────────────────────────────────────

/** Bu projedeki başarısız denemelerden biriken şans puanı (her başarısızlıkta aralıktan çekilen puanların toplamı, tavanlı). */
export function girisimTecrubeBonusu(state: CharacterState, tur: GirisimTuru): number {
  const puan = state.girisim?.tecrube?.[tur.id] ?? 0;
  return Math.min(tur.kalici ? GIRISIM_TECRUBE.tavanKalici : GIRISIM_TECRUBE.tavanTekrar, puan);
}

// ── Kalıcı bonus ────────────────────────────────────────────────────────────────

/**
 * Tamamlanan KALICI projelerin bonusu (gelir kanalı, yüzde puanı toplamı). Merkezî çarpan olarak `sehirCarpani("gelir")` üzerinden
 * talep/bağışa biner (ayrı bütçe kalemi yoktur; Kazanç = ele kalan değişmezi korunur).
 */
export function girisimKaliciYuzde(state: CharacterState, meslek: string | undefined = state.meslek): number {
  const tamam = state.girisim?.tamamlanan;
  if (!tamam?.length) return 0;
  let toplam = 0;
  for (const id of tamam) {
    const t = girisimTuruGetir(id);
    if (t && t.meslek === meslek) toplam += state.girisim?.kalici_bonus?.[id] ?? Math.round(aralikOrta(GIRISIM_KALICI_BONUS));
  }
  return toplam;
}

// ── Sermaye ve başarı ───────────────────────────────────────────────────────────

/** Toplam operasyon sermayesi: brüt yıllık gelir × oran, enflasyonlu alt sınırın altına inmez. */
export function girisimSermayesi(seviye: GirisimSeviye, brutGelir: number, enflasyon: number): number {
  const s = GIRISIM_SEVIYELERI[seviye];
  return Math.round(Math.max(brutGelir * s.sermayeOrani, s.sermayeTaban * enflasyon));
}

export function girisimBasariYuzdesi(a: Pick<GirisimAktif, "seviye" | "basari_ek" | "taban_basari">): number {
  const [alt, ust] = GIRISIM_BASARI_SINIRI;
  const taban = a.taban_basari ?? aralikOrta(GIRISIM_SEVIYELERI[a.seviye].tabanBasari);
  return sinirla(Math.round(taban + a.basari_ek), alt, ust);
}

/** Aktif girişimin başarıda oyuncuya net kârı (komisyon dahil; ihanet/ulak etkileri `kar_carpani`ndadır). */
function netKarHesapla(a: Pick<GirisimAktif, "seviye" | "sermaye" | "ortak" | "kar_carpani" | "net_kar_orani">): number {
  const oran = a.net_kar_orani ?? aralikOrta(GIRISIM_SEVIYELERI[a.seviye].netKar);
  const pay = a.ortak ? a.ortak.oyuncu_payi : 1;
  return yuvarla(a.sermaye * oran * pay * a.kar_carpani * (1 - (a.ortak?.prim ?? 0) / 100));
}

// ── Aralıktan tohumlu çekimler (önizleme = başlatma) ───────────────────────────────

interface TurDegerleri {
  taban: number;
  profilBasari: number;
  profilKar: number;
  netKar: number;
}
/** Projenin bu yıl için taban başarısı, risk profili etkisi ve net kâr oranı (yıl + proje anahtarıyla tohumlu). */
export function turDegerleri(state: CharacterState, tur: GirisimTuru): TurDegerleri {
  const sev = GIRISIM_SEVIYELERI[tur.seviye];
  const r = tohumluRnd(state.id, state.yil, tur.id, "tur");
  const taban = aralikCek(sev.tabanBasari, r);
  const fark = aralikCek(GIRISIM_PROFIL_FARKI, r); // güvenli − riskli şans farkı (puan)
  const oran = aralikCek(GIRISIM_PROFIL_KAR_ORANI, r); // riskli kâr / güvenli kâr
  const netKar = aralikCek(sev.netKar, r);
  const guvenli = tur.profil === "guvenli";
  const profilBasari = guvenli ? Math.ceil(fark / 2) : -Math.floor(fark / 2);
  const profilKar = Math.round((guvenli ? 1 / Math.sqrt(oran) : Math.sqrt(oran)) * 100) / 100;
  return { taban, profilBasari, profilKar, netKar };
}

interface ModulDegerleri {
  maliyet: number;
  basari: number;
  kar: number;
  ahlak: number;
  sigorta: number;
  haber: number;
}
/** Modülün bu yıl için çekilen etkileri (yıl + modül anahtarıyla tohumlu). */
export function modulDegerleri(state: CharacterState, m: GirisimModulu): ModulDegerleri {
  const r = tohumluRnd(state.id, state.yil, "modul", m.id);
  return {
    maliyet: aralikCek(m.maliyet, r),
    basari: aralikCek(m.basari, r),
    kar: aralikCek(m.kar, r),
    ahlak: aralikCek(m.ahlak, r),
    sigorta: m.sigorta ? aralikCek(m.sigorta, r) : 0,
    haber: m.haber ? aralikCek(m.haber, r) : 0,
  };
}

/** Dönem etkisi (yıllık başarı puanı): dünya pazar büyümesinden türer (ayrı çarpan yok), Zanaatkâr savaşta artı, vebada en çok −2. */
export function girisimDonemPuani(state: CharacterState, pazarBuyume: number): number {
  let p = sinirla(Math.round(pazarBuyume * 100 * GIRISIM_DONEM_KATSAYI), -GIRISIM_DONEM_SINIRI, GIRISIM_DONEM_SINIRI);
  if (state.meslek === "Zanaatkâr" && state.ulke?.savasta) p = GIRISIM_ZANAATKAR_SAVAS_PUANI;
  if (state.ulke?.vebada) p = Math.min(p, GIRISIM_VEBA_TAVAN_PUANI);
  return p;
}

// ── Ortaklar ────────────────────────────────────────────────────────────────────

function agirlikliSec<T extends { agirlik: number }>(liste: T[], rnd: Rnd): T {
  const toplam = liste.reduce((t, x) => t + x.agirlik, 0);
  let r = rnd() * toplam;
  for (const x of liste) {
    r -= x.agirlik;
    if (r < 0) return x;
  }
  return liste[liste.length - 1];
}

function ortakUret(state: CharacterState, rnd: Rnd, haricIsim: string[]): GirisimOrtakAdayi {
  const p = agirlikliSec(GIRISIM_ORTAK_PROFILLERI, rnd);
  const meslek = (state.meslek as GirisimMeslek) ?? "Tüccar";
  const unvanlar = p.unvanlar[meslek] ?? p.unvanlar["Tüccar"];
  return {
    id: `o${state.yil}_${Math.floor(rnd() * 1e9).toString(36)}`,
    ad: rastgeleBirIsimSec(state.cag, state.bolge, haricIsim),
    profil: p.id,
    unvan_no: Math.floor(rnd() * unvanlar.length),
    oyuncu_payi: sinirla(aralikCek(p.oyuncuPayi, rnd), GIRISIM_ORTAK_PAY_SINIRI[0], GIRISIM_ORTAK_PAY_SINIRI[1]),
    prim: Math.max(0, aralikCek(p.prim, rnd)),
    ihanet: Math.max(2, aralikCek(p.ihanet, rnd)),
    basari: aralikCek(p.basari, rnd),
    ahlak: aralikCek(p.ahlak, rnd),
  };
}

/** 6 adaylık havuz: yoksa ya da 2 yıl geçtiyse tamamen yenilenir. */
export function ortakHavuzunuHazirla(state: CharacterState, rnd: Rnd = Math.random): void {
  const g = girisimDurumu(state);
  if (g.ortak_havuzu.length >= GIRISIM_ORTAK_HAVUZ_BOYU && state.yil - g.ortak_yili < GIRISIM_ORTAK_YENILEME_YIL) return;
  const havuz: GirisimOrtakAdayi[] = [];
  for (let i = 0; i < GIRISIM_ORTAK_HAVUZ_BOYU; i++) havuz.push(ortakUret(state, rnd, havuz.map((o) => o.ad)));
  g.ortak_havuzu = havuz;
  g.ortak_yili = state.yil;
  g.gorunen = [];
  g.gorunen_yili = -999;
}

/**
 * Ekrandaki 3 aday: havuzdan TAMAMEN rastgele, yıl başına bir çekim (yıl içinde sabit kalır). Çekimler birbirinden bağımsızdır,
 * aynı kişi art arda yıllarda yine görünebilir.
 */
export function gorunenOrtaklar(state: CharacterState, rnd: Rnd = Math.random): GirisimOrtakAdayi[] {
  ortakHavuzunuHazirla(state, rnd);
  const g = girisimDurumu(state);
  const gecerli = g.gorunen.length === GIRISIM_ORTAK_GORUNEN && g.gorunen.every((id) => g.ortak_havuzu.some((o) => o.id === id));
  if (g.gorunen_yili !== state.yil || !gecerli) {
    const kalan = [...g.ortak_havuzu];
    const secilen: string[] = [];
    while (secilen.length < GIRISIM_ORTAK_GORUNEN && kalan.length > 0) secilen.push(kalan.splice(Math.floor(rnd() * kalan.length), 1)[0].id);
    g.gorunen = secilen;
    g.gorunen_yili = state.yil;
  }
  return g.gorunen.map((id) => g.ortak_havuzu.find((o) => o.id === id)!).filter(Boolean);
}

// ── Önizleme ve başlatma ────────────────────────────────────────────────────────

export interface GirisimGirdisi {
  seviye: GirisimSeviye;
  /** Seviye içindeki proje sırası (0/1); verilmezse 0. */
  proje?: 0 | 1;
  ortakId: string | null;
  moduller: string[];
}

export interface GirisimOnizleme {
  seviye: GirisimSeviye;
  tur_id: string;
  /** Toplam operasyon sermayesi. */
  sermaye: number;
  oyuncu_payi: number;
  /** Oyuncunun sermaye payı (başarıda iade). */
  oyuncu_sermaye: number;
  modul_maliyeti: number;
  /** Peşin ödenecek toplam (sermaye payı + modüller). */
  toplam_odeme: number;
  basari_yuzdesi: number;
  /** Başarıda oyuncuya net kâr (komisyon ve modül çarpanı dahil; ihanet/ulak hariç). */
  net_kar: number;
  /** Başarısızlıkta kaybedilen (sermaye payı + modüller). */
  kayip: number;
  /** Önceki başarısız denemelerden gelen şans puanı (başarı yüzdesine dahil). */
  tecrube_bonus: number;
  /** Sigorta modülü seçiliyse başarısızlıkta sermaye payının geri dönen yüzdesi (0 = yok). */
  sigorta_yuzde: number;
  /** Bilgi modülü seçiliyse haber şıklarının masrafından indirim yüzdesi (0 = yok). */
  haber_indirim_yuzde: number;
  /** Seçili modül ve ortaktan gelen toplam ahlak değişimi. */
  ahlak: number;
  ihanet_yuzdesi: number;
  ortak_primi: number;
  sure: [number, number];
}

function girdiDogrula(state: CharacterState, girdi: GirisimGirdisi): { ortak: GirisimOrtakAdayi | null; moduller: string[]; tur: GirisimTuru } {
  if (girdi.seviye !== 1 && girdi.seviye !== 2) throw new Error("Geçersiz girişim seviyesi.");
  if (girdi.proje !== undefined && girdi.proje !== 0 && girdi.proje !== 1) throw new Error("Geçersiz girişim seçimi.");
  const tur = girisimTuruBul(state.meslek ?? "", girdi.seviye, state.cag, state.bolge, girdi.proje ?? 0);
  if (!tur) throw new Error("Bu mesleğin böyle bir girişimi yok.");
  if (tur.kalici && girisimDurumu(state).tamamlanan?.includes(tur.id)) throw new Error("Bu proje zaten tamamlandı.");
  const moduller = Array.from(new Set(girdi.moduller ?? []));
  const sunulan = girisimModulleri(state.meslek ?? "", state.cag).map((m) => m.id);
  for (const id of moduller) if (!girisimModuluBul(id) || !sunulan.includes(id)) throw new Error("Geçersiz maliyet seçimi.");
  let ortak: GirisimOrtakAdayi | null = null;
  if (girdi.ortakId) {
    ortak = gorunenOrtaklar(state).find((o) => o.id === girdi.ortakId) ?? null;
    if (!ortak) throw new Error("Bu ortak aday listesinde görünmüyor.");
  }
  return { ortak, moduller, tur };
}

export function girisimOnizle(state: CharacterState, girdi: GirisimGirdisi, brutGelir: number, enflasyon: number): GirisimOnizleme {
  const { ortak, moduller, tur } = girdiDogrula(state, girdi);
  const sev = GIRISIM_SEVIYELERI[girdi.seviye];
  const d = turDegerleri(state, tur);
  const sermaye = girisimSermayesi(girdi.seviye, brutGelir, enflasyon);
  const pay = ortak ? ortak.oyuncu_payi : 1;
  const oyuncuSermaye = Math.round(sermaye * pay);
  let modulMaliyet = 0;
  const tecrube = girisimTecrubeBonusu(state, tur);
  let basari = d.taban + d.profilBasari + tecrube + (ortak?.basari ?? 0);
  let karCarpani = d.profilKar;
  let sigorta = 0;
  let haber = 0;
  let ahlak = ortak ? (ortak.ahlak ?? Math.round(aralikOrta(girisimOrtakProfiliBul(ortak.profil)?.ahlak ?? [0, 0]))) : 0;
  for (const id of moduller) {
    const m = girisimModuluBul(id)!;
    const v = modulDegerleri(state, m);
    modulMaliyet += Math.round(sermaye * v.maliyet * pay); // modül maliyeti de ortakla payına göre bölüşülür
    basari += v.basari;
    karCarpani *= v.kar;
    ahlak += v.ahlak;
    sigorta = Math.max(sigorta, v.sigorta);
    haber = Math.max(haber, v.haber);
  }
  const [alt, ust] = GIRISIM_BASARI_SINIRI;
  return {
    seviye: girdi.seviye,
    tur_id: tur.id,
    sermaye,
    oyuncu_payi: pay,
    oyuncu_sermaye: oyuncuSermaye,
    modul_maliyeti: modulMaliyet,
    toplam_odeme: oyuncuSermaye + modulMaliyet,
    basari_yuzdesi: sinirla(Math.round(basari), alt, ust),
    net_kar: yuvarla(sermaye * d.netKar * pay * karCarpani * (1 - (ortak?.prim ?? 0) / 100)),
    kayip: oyuncuSermaye + modulMaliyet,
    tecrube_bonus: tecrube,
    sigorta_yuzde: Math.round(sigorta * 100),
    haber_indirim_yuzde: Math.round(haber * 100),
    ahlak,
    ihanet_yuzdesi: ortak?.ihanet ?? 0,
    ortak_primi: ortak?.prim ?? 0,
    sure: sev.sure,
  };
}

/**
 * Girişimi başlatır: sermaye payı + modül maliyeti nakitten düşer (borç alma çağıranın işi: yeterli nakit şart).
 * Ulak yılları ve (ortaklıysa) ihanet yılı baştan çekilir.
 */
export function girisimBaslat(state: CharacterState, girdi: GirisimGirdisi, brutGelir: number, enflasyon: number, rnd: Rnd = Math.random, krediIle = false): GirisimOlay[] {
  if (!girisimMeslekUygunMu(state)) throw new Error("Bu meslek girişim yapamaz.");
  const g = girisimDurumu(state);
  if (g.aktif) throw new Error("Zaten sürmekte olan bir girişimin var.");
  const on = girisimOnizle(state, girdi, brutGelir, enflasyon);
  if (state.para < on.toplam_odeme) throw new Error("Girişim için yeterli paran yok.");
  const { ortak, moduller, tur } = girdiDogrula(state, girdi);
  const sev = GIRISIM_SEVIYELERI[girdi.seviye];
  const d = turDegerleri(state, tur);
  const sure = tamSayi(sev.sure[0], sev.sure[1], rnd);

  // Aşamalar ve ulaklar: her ulak AYRI bir evrede (başı/ortası/sonu), o evredeki bir aşamanın bir yılında
  // (son yıl hariç: sonuçtan önce karar yeri kalır). Böylece projenin her evresinin kendi haberi vardır ve hiçbiri tekrarlanmaz.
  const asamaSayisi = girisimAsamaSayisi(state.meslek ?? "", girdi.seviye);
  const bitisler = girisimAsamaBitisleri(sure, asamaSayisi);
  const evreAdaylari = new Map<GirisimEvre, { asama: number; yillar: number[] }[]>();
  bitisler.forEach((bitis, k) => {
    const bas = k === 0 ? 1 : bitisler[k - 1] + 1;
    const yillar: number[] = [];
    for (let y = bas; y <= Math.min(bitis, sure - 1); y++) yillar.push(y);
    if (yillar.length === 0) return;
    const e = girisimAsamaEvresi(k, asamaSayisi);
    const liste = evreAdaylari.get(e) ?? [];
    liste.push({ asama: k, yillar });
    evreAdaylari.set(e, liste);
  });
  const evreler = girisimHaberEvreleri(asamaSayisi).filter((e) => evreAdaylari.has(e));
  const ulakSayisi = Math.min(tamSayi(sev.ulakSayisi[0], sev.ulakSayisi[1], rnd), evreler.length);
  const secilen: { yil: number; asama: number }[] = [];
  while (secilen.length < ulakSayisi && evreler.length > 0) {
    const e = evreler.splice(Math.floor(rnd() * evreler.length), 1)[0];
    const adaylar = evreAdaylari.get(e)!;
    const a = adaylar[Math.floor(rnd() * adaylar.length)];
    secilen.push({ yil: a.yillar[Math.floor(rnd() * a.yillar.length)], asama: a.asama });
  }
  secilen.sort((a, b) => a.yil - b.yil);
  const yillar = secilen.map((x) => x.yil);

  let basariEk = d.profilBasari + girisimTecrubeBonusu(state, tur) + (ortak?.basari ?? 0);
  let karCarpani = d.profilKar;
  let sigorta = 0;
  let haber = 0;
  for (const id of moduller) {
    const v = modulDegerleri(state, girisimModuluBul(id)!);
    basariEk += v.basari;
    karCarpani *= v.kar;
    sigorta = Math.max(sigorta, v.sigorta);
    haber = Math.max(haber, v.haber);
  }
  const ahlak = on.ahlak;

  state.para = yuvarla(state.para - on.toplam_odeme);
  if (ahlak) state.ahlak = sinirla(state.ahlak + ahlak, 0, 100);

  const aktif: GirisimAktif = {
    tur_id: tur.id,
    seviye: girdi.seviye,
    baslangic_yili: state.yil,
    sure,
    isleyen: 0,
    sermaye: on.sermaye,
    oyuncu_sermaye: on.oyuncu_sermaye,
    harcanan: on.modul_maliyeti,
    ortak,
    moduller,
    basari_ek: basariEk,
    kar_carpani: Math.round(karCarpani * 1000) / 1000,
    iade_carpani: 1,
    taban_basari: d.taban,
    net_kar_orani: d.netKar,
    ...(sigorta > 0 ? { sigorta_iade: sigorta } : {}),
    ...(haber > 0 ? { haber_indirim: haber } : {}),
    ulak_yillari: yillar,
    ulak_asamalari: secilen.map((x) => x.asama),
    asama_sayisi: asamaSayisi,
    ulak_gecmisi: [],
    bekleyen_ulak: null,
    ihanet_yili: ortak && sure > 1 ? tamSayi(1, sure - 1, rnd) : null,
    ihanet: null,
    kredi_ile: krediIle,
    gunluk: [],
  };
  g.aktif = aktif;
  const ad = metinSec(tur.ad, state.dil);
  const metin = state.dil === "en" ? `Venture started: ${ad}.` : `Girişim başladı: ${ad}.`;
  gunlukEkle(state, aktif, tur.simge, metin);
  return [{ ikon: tur.simge, metin, oncelik: 3 }];
}

interface UlakSikDegeri {
  /** Peşin ödenecek tutar (oyuncunun payı; bilgi modülü indirimi düşülmüş). */
  maliyet: number;
  /** Başarı şansına etkisi (yüzde puanı). */
  basari: number;
  /** Net kâr çarpanı (1 = etkisiz). */
  kar: number;
}
/**
 * Haber şıkkının bu girişim için çekilen etkisi: aralıktan çekim girişim + yıl + haber + şık anahtarıyla tohumlu olduğundan
 * ekranda görünen sayı ile uygulanan sayı aynıdır. Seviye ölçekleri (kısa/uzun) çekimden sonra uygulanır.
 */
function ulakSikDegeri(state: CharacterState, a: GirisimAktif, ulak: GirisimUlak, sikNo: number): UlakSikDegeri {
  const sev = GIRISIM_SEVIYELERI[a.seviye];
  const s = ulak.siklar[sikNo];
  const r = tohumluRnd(state.id, a.baslangic_yili, a.tur_id, a.isleyen, ulak.id, sikNo);
  const oran = aralikCek(s.maliyet, r) * sev.ulakMaliyetOlcek * (1 - (a.haber_indirim ?? 0));
  const basari = Math.round(aralikCek(s.basari, r) * sev.ulakOlcek);
  const karCekim = s.kar ? aralikCek(s.kar, r) : 1;
  return {
    maliyet: Math.round(a.sermaye * oran * (a.ortak ? a.ortak.oyuncu_payi : 1)),
    basari,
    kar: s.kar ? Math.round((1 + (karCekim - 1) * sev.ulakOlcek) * 1000) / 1000 : 1,
  };
}

function gunlukEkle(state: CharacterState, a: GirisimAktif, ikon: string, metin: string): void {
  a.gunluk.push({ yil: state.yil, ikon, metin });
  if (a.gunluk.length > GUNLUK_MAX) a.gunluk.splice(0, a.gunluk.length - GUNLUK_MAX);
}

// ── Yıllık işleme ───────────────────────────────────────────────────────────────

function mevcutDonem(state: CharacterState): "kitlik" | "savas" | "veba" | null {
  if (state.ulke?.vebada) return "veba";
  if (state.ulke?.savasta) return "savas";
  if (state.ulke?.donem?.tur === "kitlik") return "kitlik";
  return null;
}

/** Girişimin `yilNo`. yılındaki haberin aşaması: planlanan ulak aşaması, yoksa süreye göre hesaplanan aşama. */
function ulakAsamasi(a: GirisimAktif, yilNo: number): number {
  const i = a.ulak_yillari.indexOf(yilNo);
  const kayitli = i >= 0 ? a.ulak_asamalari?.[i] : undefined;
  if (typeof kayitli === "number") return kayitli;
  const n = a.asama_sayisi ?? 1;
  return girisimAsamaNo(yilNo, girisimAsamaBitisleri(a.sure, n));
}

/** O yılın haberi: dünya dönemi sürüyorsa %50 dönem haberi, yoksa projenin o evresine özgü haber. */
function ulakSec(state: CharacterState, a: GirisimAktif, yilNo: number, rnd: Rnd): GirisimUlak | null {
  const evre = girisimAsamaEvresi(ulakAsamasi(a, yilNo), a.asama_sayisi ?? 1);
  const donem = mevcutDonem(state);
  const donemli = GIRISIM_DONEM_ULAKLARI.filter((x) => x.donem === donem && !a.ulak_gecmisi.includes(x.id));
  if (donemli.length > 0 && rnd() < 0.5) return girisimUlakBul(donemli[Math.floor(rnd() * donemli.length)].id) ?? null;
  const id = girisimHaberKimligi(a.tur_id, evre);
  return a.ulak_gecmisi.includes(id) ? null : (girisimUlakBul(id) ?? null);
}

function ihanetUygula(state: CharacterState, a: GirisimAktif, rnd: Rnd): GirisimOlay[] {
  if (!a.ortak) return [];
  if (rnd() * 100 >= a.ortak.ihanet) return [];
  const tur = agirlikliSec(GIRISIM_IHANET_TURLERI, rnd);
  a.basari_ek += aralikCek(tur.basari, rnd);
  a.kar_carpani = Math.round(a.kar_carpani * aralikCek(tur.kar, rnd) * 1000) / 1000;
  a.iade_carpani = Math.round(a.iade_carpani * aralikCek(tur.iade, rnd) * 1000) / 1000;
  a.ihanet = { tur: tur.id, yil: a.isleyen };
  const ahlakDegisim = aralikCek(tur.ahlak, rnd);
  if (ahlakDegisim) state.ahlak = sinirla(state.ahlak + ahlakDegisim, 0, 100);
  const mal = metinSec(GIRISIM_MAL_ADI[state.meslek as GirisimMeslek], state.dil);
  const metin = metinSec(tur.metin, state.dil).replace("{ortak}", a.ortak.ad).replace("{mal}", mal);
  gunlukEkle(state, a, "🗡️", metin);
  return [{ ikon: "🗡️", metin, oncelik: 1 }];
}

/**
 * Yıl işlendiğinde çağrılır (state.yil artık yeni yıl). Her yeni girişim yılı için dönem puanı işler, ihanet zarı atar, ulak penceresini
 * açar; ulak bekliyorsa durur (cevaptan sonra `girisimUlakCevapla` kaldığı yerden devam eder). Süre dolunca sonuçlandırır.
 */
export function girisimYillikUygula(state: CharacterState, donemPuani: number, rnd: Rnd = Math.random): GirisimOlay[] {
  const a = state.girisim?.aktif;
  if (!a) return [];
  const olaylar: GirisimOlay[] = [];
  const hedef = Math.min(a.sure, Math.max(0, state.yil - a.baslangic_yili));
  while (a.isleyen < hedef && !a.bekleyen_ulak) {
    a.isleyen += 1;
    const idx = a.isleyen;
    a.basari_ek += donemPuani; // her işlenen yıl için aynı dönem puanı (ulaktan sonra devam çağrısı 0 verir)
    if (a.ihanet_yili === idx && !a.ihanet) olaylar.push(...ihanetUygula(state, a, rnd));
    if (a.ulak_yillari.includes(idx)) {
      const ulak = ulakSec(state, a, idx, rnd);
      if (ulak) {
        a.bekleyen_ulak = ulak.id;
        a.ulak_gecmisi.push(ulak.id);
        olaylar.push({ ikon: ulak.simge, metin: state.dil === "en" ? "A sealed message arrived about your venture." : "Girişiminle ilgili mühürlü bir haber geldi.", oncelik: 1 });
      }
    }
  }
  if (a.isleyen >= a.sure && !a.bekleyen_ulak) olaylar.push(...girisimSonuclandir(state, rnd));
  return olaylar;
}

function girisimSonuclandir(state: CharacterState, rnd: Rnd): GirisimOlay[] {
  const g = girisimDurumu(state);
  const a = g.aktif!;
  const yuzde = girisimBasariYuzdesi(a);
  const basarili = rnd() * 100 < yuzde;
  const tur = girisimTuruGetir(a.tur_id);
  const ad = tur ? metinSec(tur.ad, state.dil) : a.tur_id;
  let kar = 0;
  let metin: string;
  if (basarili) {
    kar = netKarHesapla(a);
    state.para = yuvarla(state.para + a.oyuncu_sermaye * a.iade_carpani);
    // Kâr yıl sonunda Kazanç'a girer ve vergilenir (olayParasiUygula ile aynı yol: gelir_birikimi).
    state.gelir_birikimi = yuvarla((state.gelir_birikimi ?? 0) + kar);
    state.un += GIRISIM_BASARI_UN;
    state.mutluluk += GIRISIM_BASARI_MUTLULUK;
    g.basarilar![a.tur_id] = (g.basarilar![a.tur_id] ?? 0) + 1;
    const kalici = !!tur?.kalici;
    if (kalici && !g.tamamlanan!.includes(a.tur_id)) {
      g.tamamlanan!.push(a.tur_id);
      (g.kalici_bonus ??= {})[a.tur_id] = aralikCek(GIRISIM_KALICI_BONUS, rnd); // kalıcı bonus aralıktan çekilip saklanır
    }
    if (!kalici) delete g.tecrube![a.tur_id]; // tekrarlanabilirde başarı tecrübeyi sıfırlar
    metin =
      state.dil === "en"
        ? `Venture succeeded: ${ad}. Your capital came back with a profit.${kalici ? " A lasting benefit is yours." : ""}`
        : `Girişim başarılı: ${ad}. Sermayen kârla geri döndü.${kalici ? " Kalıcı bir kazanç sağladın." : ""}`;
  } else {
    state.mutluluk += GIRISIM_BASARISIZ_MUTLULUK;
    const kalici = !!tur?.kalici;
    const tavan = kalici ? GIRISIM_TECRUBE.tavanKalici : GIRISIM_TECRUBE.tavanTekrar;
    g.tecrube![a.tur_id] = Math.min(tavan, (g.tecrube![a.tur_id] ?? 0) + aralikCek(kalici ? GIRISIM_TECRUBE.kalici : GIRISIM_TECRUBE.tekrar, rnd));
    const sigorta = a.sigorta_iade ? Math.round(a.oyuncu_sermaye * a.sigorta_iade) : 0;
    if (sigorta > 0) state.para = yuvarla(state.para + sigorta);
    metin =
      state.dil === "en"
        ? `Venture failed: ${ad}. ${sigorta > 0 ? `The insurance returned ${sigorta}, the rest of the capital is lost` : "The capital is lost"}, but you gained experience.`
        : `Girişim başarısız: ${ad}. ${sigorta > 0 ? `Sigorta ${sigorta} geri verdi, kalan sermaye battı` : "Sermaye battı"} ama tecrübe kazandın.`;
  }
  const sonuc: GirisimSonuc = {
    yil: state.yil,
    tur_id: a.tur_id,
    seviye: a.seviye,
    basarili,
    kar,
    sermaye: a.oyuncu_sermaye,
    ...(a.ortak ? { ortak_ad: a.ortak.ad } : {}),
    ...(a.ihanet ? { ihanet: a.ihanet.tur } : {}),
    ...(basarili && tur?.kalici ? { kalici: true } : {}),
  };
  g.gecmis.push(sonuc);
  if (g.gecmis.length > GECMIS_MAX) g.gecmis.splice(0, g.gecmis.length - GECMIS_MAX);
  g.aktif = null;
  return [{ ikon: tur?.simge ?? "💼", metin, oncelik: 1 }];
}

// ── Ulak ────────────────────────────────────────────────────────────────────────

export interface GirisimUlakSikGorunumu {
  no: number;
  metin: string;
  /** Peşin ödenecek tutar (0 olabilir). */
  maliyet: number;
  /** Başarı şansına etkisi (yüzde puanı). */
  basari: number;
  /** Net kâr çarpanı etkisi (yüzde, 0 = yok). */
  kar_yuzde: number;
}

export interface GirisimUlakGorunumu {
  id: string;
  ikon: string;
  metin: string;
  /** Haberin geldiği aşama (1 tabanlı sıra, toplam, ad). */
  asama: { no: number; toplam: number; ad: string } | null;
  siklar: GirisimUlakSikGorunumu[];
}

export function girisimUlakGorunumu(state: CharacterState): GirisimUlakGorunumu | null {
  const a = state.girisim?.aktif;
  if (!a?.bekleyen_ulak) return null;
  const ulak = girisimUlakBul(a.bekleyen_ulak);
  if (!ulak) return null;
  const is = metinSec(GIRISIM_IS_ADI[state.meslek as GirisimMeslek], state.dil);
  const isimler = GIRISIM_ASAMALARI[state.meslek as GirisimMeslek]?.[a.seviye] ?? [];
  const asamaNo = ulakAsamasi(a, a.isleyen);
  return {
    id: ulak.id,
    ikon: ulak.simge,
    metin: metinSec(ulak.metin, state.dil).replace("{is}", is),
    asama: isimler[asamaNo] ? { no: asamaNo + 1, toplam: isimler.length, ad: metinSec(isimler[asamaNo], state.dil) } : null,
    siklar: ulak.siklar.map((s, i) => {
      const o = ulakSikDegeri(state, a, ulak, i);
      return {
        no: i,
        metin: metinSec(s.metin, state.dil),
        maliyet: o.maliyet,
        basari: o.basari,
        kar_yuzde: o.kar !== 1 ? Math.round((o.kar - 1) * 100) : 0,
      };
    }),
  };
}

/** Ulak şıkkını uygular (maliyet nakitten düşer), ardından kalan yılları ve varsa sonucu işler. */
export function girisimUlakCevapla(state: CharacterState, sikNo: number, rnd: Rnd = Math.random): GirisimOlay[] {
  const a = state.girisim?.aktif;
  if (!a?.bekleyen_ulak) throw new Error("Karar bekleyen bir haber yok.");
  const ulak = girisimUlakBul(a.bekleyen_ulak);
  if (!ulak) {
    a.bekleyen_ulak = null;
    return girisimYillikUygula(state, 0, rnd);
  }
  const sik = ulak.siklar[sikNo];
  if (!sik) throw new Error("Geçersiz seçim.");
  const deger = ulakSikDegeri(state, a, ulak, sikNo);
  if (state.para < deger.maliyet) throw new Error("Bu seçenek için yeterli paran yok.");
  state.para = yuvarla(state.para - deger.maliyet);
  a.harcanan += deger.maliyet;
  a.basari_ek += deger.basari;
  if (sik.kar) a.kar_carpani = Math.round(a.kar_carpani * deger.kar * 1000) / 1000;
  a.bekleyen_ulak = null;
  const metin = `${metinSec(ulak.metin, state.dil).replace("{is}", metinSec(GIRISIM_IS_ADI[state.meslek as GirisimMeslek], state.dil))} → ${metinSec(sik.metin, state.dil)}`;
  gunlukEkle(state, a, ulak.simge, metin);
  return [{ ikon: ulak.simge, metin, oncelik: 2 }, ...girisimYillikUygula(state, 0, rnd)];
}

// ── Ekran görünümü ──────────────────────────────────────────────────────────────

export interface GirisimOrtakGorunumu {
  id: string;
  ad: string;
  unvan: string;
  profil: GirisimOrtakAdayi["profil"];
  oyuncu_payi: number;
  prim: number;
  ihanet: number;
  basari: number;
}

export interface GirisimSeviyeGorunumu {
  seviye: GirisimSeviye;
  /** Seviye içindeki proje sırası (0/1). */
  proje: 0 | 1;
  tur_id: string;
  ikon: string;
  ad: string;
  aciklama: string;
  sure: [number, number];
  sermaye: number;
  /** Bu yıl çekilen taban başarı + risk profili + tecrübe (ekstralar hariç). */
  taban_basari: number;
  /** Risk profilinin bu yıl çekilen başarı puanı (−/+) ve kâr etkisi (yüzde, −/+). */
  profil_basari: number;
  profil_kar_yuzde: number;
  /** Önceki başarısız denemelerden gelen şans puanı (taban başarıya dahil). */
  tecrube_bonus: number;
  profil: "guvenli" | "riskli";
  profil_ad: string;
  kalici: boolean;
  /** Kalıcı bonus aralığı (gelir kanalı, yüzde puanı); kalıcı değilse null. Kesin değer başarı anında çekilir. */
  kalici_bonus: [number, number] | null;
  /** Kalıcı proje daha önce başarıldı (tekrar seçilemez). */
  tamamlandi: boolean;
  /** Bu projenin başarı sayısı (tekrarlanabilirde sayaç). */
  basari_sayisi: number;
  /** Aşama adları (sırayla). */
  asamalar: string[];
  /** Planlanan haber sayısı aralığı. */
  haber: [number, number];
}

export interface GirisimAsamaGorunumu {
  ad: string;
  durum: "bitti" | "surer" | "bekler";
  /** Aşamanın girişim yılı aralığı (1 tabanlı, dahil). */
  yillar: [number, number];
}

export interface GirisimModulGorunumu {
  id: string;
  ikon: string;
  ad: string;
  not: string;
  /** Aşağıdaki değerlerin hepsi bu yıl aralıktan çekilmiş kesin sayılardır. */
  maliyet_orani: number;
  basari: number;
  kar_yuzde: number;
  ahlak: number;
  /** Sigorta: başarısızlıkta geri dönen yüzde (0 = yok). */
  sigorta_yuzde: number;
  /** Bilgi: haber şıklarının masrafından indirim yüzdesi (0 = yok). */
  haber_indirim_yuzde: number;
}

export interface GirisimAktifGorunumu {
  tur_id: string;
  profil: "guvenli" | "riskli";
  profil_ad: string;
  kalici: boolean;
  asamalar: GirisimAsamaGorunumu[];
  asama_no: number;
  ikon: string;
  ad: string;
  seviye: GirisimSeviye;
  sure: number;
  isleyen: number;
  sermaye: number;
  oyuncu_sermaye: number;
  ortak: GirisimOrtakGorunumu | null;
  moduller: string[];
  basari_yuzdesi: number;
  net_kar: number;
  ulak: GirisimUlakGorunumu | null;
  gunluk: { yil: number; ikon: string; metin: string }[];
}

export interface GirisimGorunumu {
  uygun: boolean;
  /** Uygun değilse kısa neden (dil seçili). */
  neden: string | null;
  meslek: string;
  brut_gelir: number;
  para: number;
  seviyeler: GirisimSeviyeGorunumu[];
  moduller: GirisimModulGorunumu[];
  ortaklar: GirisimOrtakGorunumu[];
  aktif: GirisimAktifGorunumu | null;
  gecmis: GirisimSonuc[];
}

export function ortakGorunumu(state: CharacterState, o: GirisimOrtakAdayi): GirisimOrtakGorunumu {
  const p = girisimOrtakProfiliBul(o.profil);
  const meslek = state.meslek as GirisimMeslek;
  const liste = p?.unvanlar[meslek] ?? [];
  const unvan = liste[o.unvan_no] ? metinSec(liste[o.unvan_no], state.dil) : "";
  return { id: o.id, ad: o.ad, unvan, profil: o.profil, oyuncu_payi: o.oyuncu_payi, prim: o.prim, ihanet: o.ihanet, basari: o.basari };
}

export function girisimGorunumuUret(state: CharacterState, brutGelir: number, enflasyon: number, neden: string | null): GirisimGorunumu {
  const meslek = state.meslek ?? "";
  const g = girisimDurumu(state);
  const seviyeler: GirisimSeviyeGorunumu[] = ([1, 2] as GirisimSeviye[])
    .flatMap((sv) => ([0, 1] as const).map((pr) => ({ sv, pr, t: girisimTuruBul(meslek, sv, state.cag, state.bolge, pr) })))
    .filter((x): x is { sv: GirisimSeviye; pr: 0 | 1; t: GirisimTuru } => !!x.t)
    .map(({ sv, pr, t }): GirisimSeviyeGorunumu => {
      const profil = GIRISIM_PROFILLERI[t.profil];
      const d = turDegerleri(state, t);
      return {
        seviye: sv,
        proje: pr,
        tur_id: t.id,
        ikon: t.simge,
        ad: metinSec(t.ad, state.dil),
        aciklama: metinSec(t.aciklama, state.dil),
        sure: GIRISIM_SEVIYELERI[sv].sure,
        sermaye: girisimSermayesi(sv, brutGelir, enflasyon),
        taban_basari: sinirla(d.taban + d.profilBasari + girisimTecrubeBonusu(state, t), GIRISIM_BASARI_SINIRI[0], GIRISIM_BASARI_SINIRI[1]),
        profil_basari: d.profilBasari,
        profil_kar_yuzde: Math.round((d.profilKar - 1) * 100),
        tecrube_bonus: girisimTecrubeBonusu(state, t),
        profil: t.profil,
        profil_ad: metinSec(profil.ad, state.dil),
        kalici: t.kalici,
        kalici_bonus: t.kalici ? GIRISIM_KALICI_BONUS : null,
        tamamlandi: t.kalici && !!g.tamamlanan?.includes(t.id),
        basari_sayisi: g.basarilar?.[t.id] ?? 0,
        asamalar: (GIRISIM_ASAMALARI[meslek as GirisimMeslek]?.[sv] ?? []).map((m) => metinSec(m, state.dil)),
        haber: GIRISIM_SEVIYELERI[sv].ulakSayisi,
      };
    });
  const moduller: GirisimModulGorunumu[] = girisimMeslekUygunMu(state)
    ? girisimModulleri(meslek, state.cag).map((m) => {
        const v = modulDegerleri(state, m);
        return {
          id: m.id,
          ikon: m.simge,
          ad: metinSec(girisimModulAdi(m, meslek, state.cag), state.dil),
          not: metinSec(m.not, state.dil),
          maliyet_orani: v.maliyet,
          basari: v.basari,
          kar_yuzde: Math.round((v.kar - 1) * 100),
          ahlak: v.ahlak,
          sigorta_yuzde: Math.round(v.sigorta * 100),
          haber_indirim_yuzde: Math.round(v.haber * 100),
        };
      })
    : [];
  const ortaklar = girisimMeslekUygunMu(state) ? gorunenOrtaklar(state).map((o) => ortakGorunumu(state, o)) : [];
  let aktif: GirisimAktifGorunumu | null = null;
  const a = g.aktif;
  if (a) {
    const t = girisimTuruGetir(a.tur_id);
    const isimler = GIRISIM_ASAMALARI[meslek as GirisimMeslek]?.[a.seviye] ?? [];
    const bitisler = girisimAsamaBitisleri(a.sure, isimler.length);
    const simdiki = a.bekleyen_ulak ? ulakAsamasi(a, a.isleyen) : girisimAsamaNo(Math.min(a.sure, a.isleyen + 1), bitisler);
    const asamalar: GirisimAsamaGorunumu[] = isimler.map((m, k) => ({
      ad: metinSec(m, state.dil),
      durum: k < simdiki ? "bitti" : k === simdiki ? "surer" : "bekler",
      yillar: [k === 0 ? 1 : bitisler[k - 1] + 1, bitisler[k]],
    }));
    aktif = {
      profil: t?.profil ?? "guvenli",
      profil_ad: metinSec(GIRISIM_PROFILLERI[t?.profil ?? "guvenli"].ad, state.dil),
      kalici: !!t?.kalici,
      asamalar,
      asama_no: simdiki + 1,
      tur_id: a.tur_id,
      ikon: t?.simge ?? "💼",
      ad: t ? metinSec(t.ad, state.dil) : a.tur_id,
      seviye: a.seviye,
      sure: a.sure,
      isleyen: a.isleyen,
      sermaye: a.sermaye,
      oyuncu_sermaye: a.oyuncu_sermaye,
      ortak: a.ortak ? ortakGorunumu(state, a.ortak) : null,
      moduller: a.moduller,
      basari_yuzdesi: girisimBasariYuzdesi(a),
      net_kar: netKarHesapla(a),
      ulak: girisimUlakGorunumu(state),
      gunluk: a.gunluk,
    };
  }
  return { uygun: neden === null, neden, meslek, brut_gelir: brutGelir, para: state.para, seviyeler, moduller, ortaklar, aktif, gecmis: g.gecmis };
}
