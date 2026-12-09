/**
 * Büyük Girişim (v84) — saf kurallar. `stateManager`'ı import ETME (döngü); para yazma/olay günlüğü çağıran tarafta (gameEngine) yapılır
 * ya da burada doğrudan alanlara yazılır. Sayılar `data/girisim.ts`'te.
 *
 * Akış: başlat (sermaye + modül maliyeti peşin düşer) → her yıl dönem puanı işler, ortaklıysa ihanet zarı; girişim 2–4 AŞAMAYA bölünür, kısa
 * projede 1–2, uzunda 2–3 ulak çıkar (her biri ayrı aşamada, karar penceresi, oyun ilerlemez) → süre bitince tek zar: başarıda sermaye payı iade + net kâr (yıl sonu Kazanç'a girer, ortak vergiye tabi), başarısızlıkta sermaye gider.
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
  GIRISIM_ORTAK_PROFILLERI,
  GIRISIM_ORTAK_YENILEME_YIL,
  GIRISIM_PROFILLERI,
  GIRISIM_TECRUBE,
  GIRISIM_SEVIYELERI,
  GIRISIM_ULAKLARI,
  GIRISIM_VEBA_TAVAN_PUANI,
  GIRISIM_ZANAATKAR_SAVAS_PUANI,
  girisimAsamaEvresi,
  girisimModuluBul,
  girisimOrtakProfiliBul,
  girisimTuruBul,
  girisimTuruGetir,
  girisimUlakBul,
  girisimUlakSikOlcekli,
  type GirisimMeslek,
  type GirisimMetin,
  type GirisimUlakSikki,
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

/** Bu projedeki başarısız denemelerden gelen şans puanı (başarısızlık sayısı × puan, tavanlı). */
export function girisimTecrubeBonusu(state: CharacterState, tur: GirisimTuru): number {
  const n = state.girisim?.tecrube?.[tur.id] ?? 0;
  const t = GIRISIM_TECRUBE;
  return tur.kalici ? Math.min(t.tavanKalici, n * t.kalici) : Math.min(t.tavanTekrar, n * t.tekrar);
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
    if (t && t.meslek === meslek) toplam += t.kaliciBonus;
  }
  return toplam;
}

// ── Sermaye ve başarı ───────────────────────────────────────────────────────────

/** Toplam operasyon sermayesi: brüt yıllık gelir × oran, enflasyonlu alt sınırın altına inmez. */
export function girisimSermayesi(seviye: GirisimSeviye, brutGelir: number, enflasyon: number): number {
  const s = GIRISIM_SEVIYELERI[seviye];
  return Math.round(Math.max(brutGelir * s.sermayeOrani, s.sermayeTaban * enflasyon));
}

export function girisimBasariYuzdesi(a: Pick<GirisimAktif, "seviye" | "basari_ek">): number {
  const [alt, ust] = GIRISIM_BASARI_SINIRI;
  return sinirla(Math.round(GIRISIM_SEVIYELERI[a.seviye].tabanBasari + a.basari_ek), alt, ust);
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
  const kaydir = (acik: number): number => (rnd() * 2 - 1) * acik;
  const meslek = (state.meslek as GirisimMeslek) ?? "Tüccar";
  const unvanlar = p.unvanlar[meslek] ?? p.unvanlar["Tüccar"];
  return {
    id: `o${state.yil}_${Math.floor(rnd() * 1e9).toString(36)}`,
    ad: rastgeleBirIsimSec(state.cag, state.bolge, haricIsim),
    profil: p.id,
    unvan_no: Math.floor(rnd() * unvanlar.length),
    oyuncu_payi: sinirla(Math.round((p.oyuncuPayi + kaydir(p.payAcikligi)) * 100) / 100, 0.25, 0.85),
    prim: p.prim === 0 ? 0 : Math.max(0, Math.round(p.prim + kaydir(p.primAcikligi))),
    ihanet: Math.max(2, Math.round(p.ihanet + kaydir(p.ihanetAcikligi))),
    basari: p.basari,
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
  for (const id of moduller) if (!girisimModuluBul(id)) throw new Error("Geçersiz maliyet seçimi.");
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
  const profil = GIRISIM_PROFILLERI[tur.profil];
  const sermaye = girisimSermayesi(girdi.seviye, brutGelir, enflasyon);
  const pay = ortak ? ortak.oyuncu_payi : 1;
  const oyuncuSermaye = Math.round(sermaye * pay);
  let modulMaliyet = 0;
  const tecrube = girisimTecrubeBonusu(state, tur);
  let basari = sev.tabanBasari + profil.basari + tecrube + (ortak?.basari ?? 0);
  let karCarpani = profil.kar;
  for (const id of moduller) {
    const m = girisimModuluBul(id)!;
    modulMaliyet += Math.round(sermaye * m.maliyetOrani * pay); // modül maliyeti de ortakla payına göre bölüşülür
    basari += m.basari;
    karCarpani *= m.kar;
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
    net_kar: yuvarla(sermaye * sev.netKar * pay * karCarpani * (1 - (ortak?.prim ?? 0) / 100)),
    kayip: oyuncuSermaye + modulMaliyet,
    tecrube_bonus: tecrube,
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
  const profil = GIRISIM_PROFILLERI[tur.profil];
  const sure = tamSayi(sev.sure[0], sev.sure[1], rnd);

  // Aşamalar ve ulaklar: her ulak ayrı bir aşamada, o aşamanın bir yılında (son yıl hariç: sonuçtan önce karar yeri kalır).
  const asamaSayisi = girisimAsamaSayisi(state.meslek ?? "", girdi.seviye);
  const bitisler = girisimAsamaBitisleri(sure, asamaSayisi);
  const adaylar: { asama: number; yillar: number[] }[] = [];
  bitisler.forEach((bitis, k) => {
    const bas = k === 0 ? 1 : bitisler[k - 1] + 1;
    const yillar: number[] = [];
    for (let y = bas; y <= Math.min(bitis, sure - 1); y++) yillar.push(y);
    if (yillar.length > 0) adaylar.push({ asama: k, yillar });
  });
  const ulakSayisi = Math.min(tamSayi(sev.ulakSayisi[0], sev.ulakSayisi[1], rnd), adaylar.length);
  const secilen: { yil: number; asama: number }[] = [];
  while (secilen.length < ulakSayisi && adaylar.length > 0) {
    const a = adaylar.splice(Math.floor(rnd() * adaylar.length), 1)[0];
    secilen.push({ yil: a.yillar[Math.floor(rnd() * a.yillar.length)], asama: a.asama });
  }
  secilen.sort((a, b) => a.yil - b.yil);
  const yillar = secilen.map((x) => x.yil);

  let basariEk = profil.basari + girisimTecrubeBonusu(state, tur) + (ortak?.basari ?? 0);
  let karCarpani = profil.kar;
  let ahlak = ortak ? (girisimOrtakProfiliBul(ortak.profil)?.ahlak ?? 0) : 0;
  for (const id of moduller) {
    const m = girisimModuluBul(id)!;
    basariEk += m.basari;
    karCarpani *= m.kar;
    ahlak += m.ahlak;
  }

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
    kar_carpani: karCarpani,
    iade_carpani: 1,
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

/** Ulak şıkkı maliyeti: toplam sermayenin kesri × oyuncunun payı (ortak da payı kadar karşılar). */
function ulakMaliyeti(a: GirisimAktif, sik: GirisimUlakSikki): number {
  const o = girisimUlakSikOlcekli(sik, a.seviye);
  return Math.round(a.sermaye * o.maliyetOrani * (a.ortak ? a.ortak.oyuncu_payi : 1));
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

function ulakSec(state: CharacterState, a: GirisimAktif, yilNo: number, rnd: Rnd): GirisimUlak | null {
  const meslek = state.meslek as GirisimMeslek;
  const evre = girisimAsamaEvresi(ulakAsamasi(a, yilNo), a.asama_sayisi ?? 1);
  const uygun = GIRISIM_ULAKLARI.filter((x) => (!x.meslek || x.meslek === meslek) && !a.ulak_gecmisi.includes(x.id));
  const donem = mevcutDonem(state);
  const donemli = uygun.filter((x) => x.donem && x.donem === donem);
  const evreli = uygun.filter((x) => !x.donem && x.evre === evre);
  const genel = evreli.length > 0 ? evreli : uygun.filter((x) => !x.donem);
  if (donemli.length > 0 && (rnd() < 0.5 || genel.length === 0)) return donemli[Math.floor(rnd() * donemli.length)];
  if (genel.length > 0) return genel[Math.floor(rnd() * genel.length)];
  return null;
}

function ihanetUygula(state: CharacterState, a: GirisimAktif, rnd: Rnd): GirisimOlay[] {
  if (!a.ortak) return [];
  if (rnd() * 100 >= a.ortak.ihanet) return [];
  const tur = agirlikliSec(GIRISIM_IHANET_TURLERI, rnd);
  a.basari_ek += tur.basari;
  a.kar_carpani = Math.round(a.kar_carpani * tur.kar * 1000) / 1000;
  a.iade_carpani = Math.round(a.iade_carpani * tur.iade * 1000) / 1000;
  a.ihanet = { tur: tur.id, yil: a.isleyen };
  if (tur.ahlak) state.ahlak = sinirla(state.ahlak + tur.ahlak, 0, 100);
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
  const sev = GIRISIM_SEVIYELERI[a.seviye];
  const pay = a.ortak ? a.ortak.oyuncu_payi : 1;
  const prim = a.ortak ? a.ortak.prim : 0;
  let kar = 0;
  let metin: string;
  if (basarili) {
    kar = yuvarla(a.sermaye * sev.netKar * pay * a.kar_carpani * (1 - prim / 100));
    state.para = yuvarla(state.para + a.oyuncu_sermaye * a.iade_carpani);
    // Kâr yıl sonunda Kazanç'a girer ve vergilenir (olayParasiUygula ile aynı yol: gelir_birikimi).
    state.gelir_birikimi = yuvarla((state.gelir_birikimi ?? 0) + kar);
    state.un += GIRISIM_BASARI_UN;
    state.mutluluk += GIRISIM_BASARI_MUTLULUK;
    g.basarilar![a.tur_id] = (g.basarilar![a.tur_id] ?? 0) + 1;
    const kalici = !!tur?.kalici;
    if (kalici && !g.tamamlanan!.includes(a.tur_id)) g.tamamlanan!.push(a.tur_id);
    if (!kalici) delete g.tecrube![a.tur_id]; // tekrarlanabilirde başarı tecrübeyi sıfırlar
    metin =
      state.dil === "en"
        ? `Venture succeeded: ${ad}. Your capital came back with a profit.${kalici ? " A lasting benefit is yours." : ""}`
        : `Girişim başarılı: ${ad}. Sermayen kârla geri döndü.${kalici ? " Kalıcı bir kazanç sağladın." : ""}`;
  } else {
    state.mutluluk += GIRISIM_BASARISIZ_MUTLULUK;
    g.tecrube![a.tur_id] = (g.tecrube![a.tur_id] ?? 0) + 1;
    metin =
      state.dil === "en"
        ? `Venture failed: ${ad}. The capital is lost, but you gained experience.`
        : `Girişim başarısız: ${ad}. Sermaye battı ama tecrübe kazandın.`;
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
      const o = girisimUlakSikOlcekli(s, a.seviye);
      return {
        no: i,
        metin: metinSec(s.metin, state.dil),
        maliyet: ulakMaliyeti(a, s),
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
  const maliyet = ulakMaliyeti(a, sik);
  if (state.para < maliyet) throw new Error("Bu seçenek için yeterli paran yok.");
  const olcekli = girisimUlakSikOlcekli(sik, a.seviye);
  state.para = yuvarla(state.para - maliyet);
  a.harcanan += maliyet;
  a.basari_ek += olcekli.basari;
  if (sik.kar) a.kar_carpani = Math.round(a.kar_carpani * olcekli.kar * 1000) / 1000;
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
  /** Projenin risk profili ve tecrübesi dahil taban başarı (ekstralar hariç). */
  taban_basari: number;
  /** Önceki başarısız denemelerden gelen şans puanı (taban başarıya dahil). */
  tecrube_bonus: number;
  profil: "guvenli" | "dengeli" | "riskli";
  profil_ad: string;
  kalici: boolean;
  /** Kalıcı bonus (gelir kanalı, yüzde puanı); kalıcı değilse 0. */
  kalici_bonus: number;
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
  maliyet_orani: number;
  basari: number;
  kar_yuzde: number;
  ahlak: number;
}

export interface GirisimAktifGorunumu {
  tur_id: string;
  profil: "guvenli" | "dengeli" | "riskli";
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
      return {
        seviye: sv,
        proje: pr,
        tur_id: t.id,
        ikon: t.simge,
        ad: metinSec(t.ad, state.dil),
        aciklama: metinSec(t.aciklama, state.dil),
        sure: GIRISIM_SEVIYELERI[sv].sure,
        sermaye: girisimSermayesi(sv, brutGelir, enflasyon),
        taban_basari: sinirla(GIRISIM_SEVIYELERI[sv].tabanBasari + profil.basari + girisimTecrubeBonusu(state, t), GIRISIM_BASARI_SINIRI[0], GIRISIM_BASARI_SINIRI[1]),
        tecrube_bonus: girisimTecrubeBonusu(state, t),
        profil: t.profil,
        profil_ad: metinSec(profil.ad, state.dil),
        kalici: t.kalici,
        kalici_bonus: t.kaliciBonus,
        tamamlandi: t.kalici && !!g.tamamlanan?.includes(t.id),
        basari_sayisi: g.basarilar?.[t.id] ?? 0,
        asamalar: (GIRISIM_ASAMALARI[meslek as GirisimMeslek]?.[sv] ?? []).map((m) => metinSec(m, state.dil)),
        haber: GIRISIM_SEVIYELERI[sv].ulakSayisi,
      };
    });
  const moduller: GirisimModulGorunumu[] = girisimMeslekUygunMu(state)
    ? GIRISIM_MODULLERI.map((m) => ({
        id: m.id,
        ikon: m.simge,
        ad: metinSec(m.ad[meslek as GirisimMeslek], state.dil),
        not: metinSec(m.not, state.dil),
        maliyet_orani: m.maliyetOrani,
        basari: m.basari,
        kar_yuzde: Math.round((m.kar - 1) * 100),
        ahlak: m.ahlak,
      }))
    : [];
  const ortaklar = girisimMeslekUygunMu(state) ? gorunenOrtaklar(state).map((o) => ortakGorunumu(state, o)) : [];
  let aktif: GirisimAktifGorunumu | null = null;
  const a = g.aktif;
  if (a) {
    const t = girisimTuruGetir(a.tur_id);
    const sev = GIRISIM_SEVIYELERI[a.seviye];
    const pay = a.ortak ? a.ortak.oyuncu_payi : 1;
    const isimler = GIRISIM_ASAMALARI[meslek as GirisimMeslek]?.[a.seviye] ?? [];
    const bitisler = girisimAsamaBitisleri(a.sure, isimler.length);
    const simdiki = a.bekleyen_ulak ? ulakAsamasi(a, a.isleyen) : girisimAsamaNo(Math.min(a.sure, a.isleyen + 1), bitisler);
    const asamalar: GirisimAsamaGorunumu[] = isimler.map((m, k) => ({
      ad: metinSec(m, state.dil),
      durum: k < simdiki ? "bitti" : k === simdiki ? "surer" : "bekler",
      yillar: [k === 0 ? 1 : bitisler[k - 1] + 1, bitisler[k]],
    }));
    aktif = {
      profil: t?.profil ?? "dengeli",
      profil_ad: metinSec(GIRISIM_PROFILLERI[t?.profil ?? "dengeli"].ad, state.dil),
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
      net_kar: yuvarla(a.sermaye * sev.netKar * pay * a.kar_carpani * (1 - (a.ortak?.prim ?? 0) / 100)),
      ulak: girisimUlakGorunumu(state),
      gunluk: a.gunluk,
    };
  }
  return { uygun: neden === null, neden, meslek, brut_gelir: brutGelir, para: state.para, seviyeler, moduller, ortaklar, aktif, gecmis: g.gecmis };
}
