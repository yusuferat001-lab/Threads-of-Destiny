/**
 * Şehir politikaları, şehir binaları ve Saray Nüfuzu çekirdeği (§55, docs/referans/16-politika-bina-aile.md).
 *
 * Bu modül SAF tutulur: `stateManager`'dan içe aktarma yok (createCharacter bunu çağırır → döngü olmasın).
 * Etiketleri doğrudan `state.etiketler` üzerinde senkronlar; oyuncuya görünen mesajları `T()` ile üretir.
 * Etki yüzdeleri `data/sehir.ts`'te; burada yalnız toplama/tavan/zamanlama mantığı vardır.
 */
import type { CharacterState, Cag, SehirDurumu } from "../types";
import { T } from "../i18n";
import {
  SEHIR_SABITLERI as S,
  MESLEK_HEDEF,
  politikaGetir,
  politikaHavuzu,
  politikaAdi,
  binaGetir,
  binaHavuzu,
  binaAdi,
  type SehirKanal,
  type SehirEtkisi,
} from "../data/sehir";

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const aralik = ([a, b]: readonly [number, number]) => a + Math.floor(Math.random() * (b - a + 1));
const sec = <T>(liste: readonly T[]): T => liste[Math.floor(Math.random() * liste.length)];

/** Yıllık işlemden dönen, oyuncuya yazılacak olay (motor `hayatOlayiEkle` + `zamanAnlatimi` ile bağlar). */
export interface SehirOlayi {
  ikon: string;
  /** Hayat hikâyesine yazılan kısa başlık (TR kanonik; motor T() ile çevirir). */
  baslik: string;
  /** Yıl anlatımına eklenen cümle (zaten T() ile çevrilmiş). */
  mesaj: string;
}

// ── Başlangıç ────────────────────────────────────────────────────────────────
/** Boş durum (eski kayıt göçü için): politika/bina yok, nüfuz 0, zamanlayıcılar yakın gelecekte. */
export function bosSehirDurumu(yil: number): SehirDurumu {
  return {
    binalar: [],
    bina_proje: null,
    politikalar: [],
    gundem: null,
    saray_nufuzu: 0,
    sonraki_politika_yili: yil + aralik(S.POLITIKA_ARALIGI),
    sonraki_bina_yili: yil + aralik(S.BINA_ARALIGI),
    mudahale_yili: -9999,
    gundem_yatirim: 0,
    son_hukumdar: null,
  };
}

/** Doğuşta her hayata farklı bir şehir dünyası: çağ+ülkeye göre 1 politika + 1 bina (seviye 1). */
export function sehirBaslat(cag: Cag, bolge: string, yil: number, hukumdar: string | null): SehirDurumu {
  const d = bosSehirDurumu(yil);
  const pHavuz = politikaHavuzu(cag, bolge);
  const bHavuz = binaHavuzu(cag);
  if (pHavuz.length) d.politikalar.push({ id: sec(pHavuz).id, baslangic_yili: yil });
  if (bHavuz.length) d.binalar.push({ id: sec(bHavuz).id, seviye: 1 });
  d.son_hukumdar = hukumdar;
  return d;
}

// ── Etkiler ──────────────────────────────────────────────────────────────────
function aktifEtkiler(state: CharacterState): SehirEtkisi[] {
  const sehir = state.sehir;
  if (!sehir) return [];
  const liste: SehirEtkisi[] = [];
  for (const p of sehir.politikalar) {
    const t = politikaGetir(p.id);
    if (t) liste.push(...t.etkiler);
  }
  for (const b of sehir.binalar) {
    const t = binaGetir(b.id);
    if (t) liste.push(...t.seviyeEtkileri[b.seviye - 1]);
  }
  return liste;
}

/**
 * Oyuncunun mesleği için bir kanaldaki NET şehir etkisi (%, politika + bina toplamı, ±KANAL_TAVANI).
 * Meslek yoksa yalnız "herkes" etkileri sayılır.
 */
export function sehirEtkiToplami(state: CharacterState, kanal: SehirKanal, meslek: string = state.meslek): number {
  const hedef = MESLEK_HEDEF[meslek];
  let toplam = 0;
  for (const e of aktifEtkiler(state)) {
    if (e.kanal !== kanal) continue;
    if (e.hedef === "herkes" || e.hedef === hedef) toplam += e.yuzde;
  }
  return clamp(toplam, -S.KANAL_TAVANI, S.KANAL_TAVANI);
}

/** Çarpan biçimi: 1 + yüzde/100 (gelir ×1,06; gider ×0,95 gibi). */
export function sehirCarpani(state: CharacterState, kanal: SehirKanal, meslek: string = state.meslek): number {
  return 1 + sehirEtkiToplami(state, kanal, meslek) / 100;
}

/** Ekran/döküm için: oyuncuya uygulanan her kanalın net yüzdesi (0 olanlar atlanır). */
export function sehirEtkiOzeti(state: CharacterState): { kanal: SehirKanal; yuzde: number }[] {
  const kanallar: SehirKanal[] = ["gelir", "gider", "vergi", "suc", "mutluluk", "saglik", "veba"];
  return kanallar
    .map((kanal) => ({ kanal, yuzde: sehirEtkiToplami(state, kanal) }))
    .filter((k) => k.yuzde !== 0);
}

/** Nüfuz verimi: 0 → ×1, 100 → ×2. */
export function sehirNufuzVerimi(state: CharacterState): number {
  return 1 + clamp(state.sehir?.saray_nufuzu ?? 0, 0, 100) / 100;
}

// ── Etiketler ────────────────────────────────────────────────────────────────
/** `politika:<id>` / `bina:<id>:<seviye>` (+ seviyesiz `bina:<id>`), `sehir_gundem`, `sehir_insaat` etiketlerini durumla eşler (olay kapıları için). */
export function sehirEtiketleriniSenkronla(state: CharacterState): void {
  state.etiketler = state.etiketler.filter((e) => !e.startsWith("politika:") && !e.startsWith("bina:") && e !== "sehir_gundem" && e !== "sehir_insaat");
  for (const p of state.sehir.politikalar) state.etiketler.push(`politika:${p.id}`);
  for (const b of state.sehir.binalar) state.etiketler.push(`bina:${b.id}:${b.seviye}`, `bina:${b.id}`); // `bina:<id>` = her seviye
  if (state.sehir.gundem) state.etiketler.push("sehir_gundem"); // oylanan yasa var (olay kapısı)
  if (state.sehir.bina_proje) state.etiketler.push("sehir_insaat"); // süren inşaat var (olay kapısı)
}

// ── Bina süresi ──────────────────────────────────────────────────────────────
/** Seviyeye göre taban yapım süresi (yıl; 6–15). */
export function binaSureyiZarla(seviye: 1 | 2): number {
  return aralik(S.TABAN_SURE[seviye]);
}

/** Projenin toplam süresini ±yıl kaydırır; 2–25 ve geçen yılın üstünde tutar. */
export function projeSureKaydir(state: CharacterState, yil: number): void {
  const p = state.sehir.bina_proje;
  if (!p) return;
  p.toplam_yil = clamp(p.toplam_yil + yil, Math.max(S.SURE_MIN, p.gecen_yil), S.SURE_MAX);
}

/** Oyuncuya gösterilen tahmini kalan süre aralığı (yıl): kesin sayı değil; ±1…2 belirsizlik. */
export function projeTahminiKalan(state: CharacterState): [number, number] | null {
  const p = state.sehir?.bina_proje;
  if (!p) return null;
  const kalan = Math.max(1, p.toplam_yil - p.gecen_yil);
  const sapma = kalan <= 3 ? 1 : 2;
  return [Math.max(1, kalan - sapma), kalan + sapma];
}

// ── Saray nüfuzu / politika şansı ───────────────────────────────────────────
export function nufuzDegistir(state: CharacterState, delta: number): void {
  state.sehir.saray_nufuzu = clamp(Math.round(state.sehir.saray_nufuzu + delta), 0, 100);
}

export function gundemSansiDegistir(state: CharacterState, delta: number): void {
  const g = state.sehir.gundem;
  if (!g) return;
  g.sans = clamp(Math.round(g.sans + delta), S.SANS_MIN, S.SANS_MAX);
}

/** Hükümdar değişti: nüfuz yarıya iner; bekleyen gündem %50 ihtimalle iptal olur. */
export function sehirKralDegisti(state: CharacterState): SehirOlayi[] {
  const olaylar: SehirOlayi[] = [];
  const d = state.sehir;
  d.saray_nufuzu = Math.floor(d.saray_nufuzu * S.NUFUZ_KRAL_DEGISIMI_KALAN);
  if (d.gundem && Math.random() < 0.5) {
    d.gundem = null;
    d.gundem_yatirim = 0;
    d.sonraki_politika_yili = state.yil + aralik(S.POLITIKA_ARALIGI);
    olaylar.push({
      ikon: "📜",
      baslik: "Yeni hükümdar bekleyen düzenlemeyi rafa kaldırdı",
      mesaj: T(state.dil, "📜 Yeni hükümdar, bekleyen düzenlemeyi rafa kaldırdı."),
    });
  }
  return olaylar;
}

// ── Yıllık işleme ────────────────────────────────────────────────────────────
function politikaAdiGetir(state: CharacterState, id: string): string {
  const t = politikaGetir(id);
  return t ? politikaAdi(t, state.bolge) : id;
}
function binaAdiGetir(state: CharacterState, id: string): string {
  const t = binaGetir(id);
  return t ? binaAdi(t, state.bolge) : id;
}

/**
 * Yıl sonu: aşınma, gündem/politika döngüsü, bina projesi, mutluluk/sağlık/suç yansıması.
 * `donemSureSinyali` olaylarını (savaş/veba/kıtlık başlangıcı) bu yılın durumundan okur; bu yüzden
 * `buyukSavasKontrolEt` / `vebaYillikKontrol` SONRASINDA çağrılmalıdır.
 */
export function sehirYillikUygula(state: CharacterState, yasArtisi: number): SehirOlayi[] {
  const olaylar: SehirOlayi[] = [];
  const d = state.sehir;
  if (!d) return olaylar;
  for (let i = 1; i <= Math.max(1, yasArtisi); i++) {
    const yil = state.yil - yasArtisi + i;
    nufuzAsin(d);
    politikaDongusu(state, yil, olaylar);
    binaDongusu(state, yil, olaylar);
  }
  yansimaUygula(state, yasArtisi);
  sehirEtiketleriniSenkronla(state);
  return olaylar;
}

function nufuzAsin(d: SehirDurumu): void {
  d.saray_nufuzu = Math.max(0, d.saray_nufuzu - S.NUFUZ_ASINMA);
}

function politikaDongusu(state: CharacterState, yil: number, olaylar: SehirOlayi[]): void {
  const d = state.sehir;
  // Karar zamanı geldi mi?
  if (d.gundem && yil >= d.gundem.karar_yili) {
    const g = d.gundem;
    const kabul = Math.random() * 100 < g.sans;
    const ad = politikaAdiGetir(state, g.id);
    if (g.tur === "yasa") {
      if (kabul && d.politikalar.length < S.MAKS_POLITIKA && !d.politikalar.some((p) => p.id === g.id)) {
        d.politikalar.push({ id: g.id, baslangic_yili: yil });
        olaylar.push({
          ikon: "📜",
          baslik: T(state.dil, "Yasa çıktı: {0}", [ad]),
          mesaj: T(state.dil, "📜 Sarayda oylandı: {0} yürürlüğe girdi.", [ad]),
        });
      } else {
        olaylar.push({
          ikon: "📜",
          baslik: T(state.dil, "Yasa reddedildi: {0}", [ad]),
          mesaj: T(state.dil, "📜 {0} teklifi sarayda reddedildi.", [ad]),
        });
      }
    } else {
      if (kabul) {
        d.politikalar = d.politikalar.filter((p) => p.id !== g.id);
        olaylar.push({
          ikon: "📜",
          baslik: T(state.dil, "Yasa kalktı: {0}", [ad]),
          mesaj: T(state.dil, "📜 {0} kaldırıldı.", [ad]),
        });
      } else {
        olaylar.push({
          ikon: "📜",
          baslik: T(state.dil, "Yasa yürürlükte kaldı: {0}", [ad]),
          mesaj: T(state.dil, "📜 {0} kaldırılmak istendi; oylamayı geçmedi.", [ad]),
        });
      }
    }
    d.gundem = null;
    d.gundem_yatirim = 0;
    d.sonraki_politika_yili = yil + aralik(S.POLITIKA_ARALIGI);
    return;
  }
  // Yeni gündem zamanı mı?
  if (!d.gundem && yil >= d.sonraki_politika_yili) {
    if (d.politikalar.length < S.MAKS_POLITIKA) {
      const aday = politikaHavuzu(state.cag, state.bolge).filter((p) => !d.politikalar.some((a) => a.id === p.id));
      if (aday.length === 0) {
        d.sonraki_politika_yili = yil + aralik(S.POLITIKA_ARALIGI);
        return;
      }
      const secilen = sec(aday);
      d.gundem = { tur: "yasa", id: secilen.id, sans: S.YASA_KABUL_SANSI, geldi_yili: yil, karar_yili: yil + aralik(S.GUNDEM_KARAR_SURESI) };
      const ad = politikaAdi(secilen, state.bolge);
      olaylar.push({
        ikon: "📜",
        baslik: T(state.dil, "Sarayda yeni bir düzenleme konuşuluyor: {0}", [ad]),
        mesaj: T(state.dil, "📜 Sarayda yeni bir düzenleme konuşuluyor: {0}.", [ad]),
      });
    } else {
      const hedef = sec(d.politikalar);
      d.gundem = { tur: "kaldirma", id: hedef.id, sans: S.KALDIRMA_KABUL_SANSI, geldi_yili: yil, karar_yili: yil + aralik(S.GUNDEM_KARAR_SURESI) };
      const ad = politikaAdiGetir(state, hedef.id);
      olaylar.push({
        ikon: "📜",
        baslik: T(state.dil, "Bir yasanın kaldırılması konuşuluyor: {0}", [ad]),
        mesaj: T(state.dil, "📜 {0} için kaldırma oylaması gündemde.", [ad]),
      });
    }
    d.gundem_yatirim = 0;
  }
}

function binaDongusu(state: CharacterState, yil: number, olaylar: SehirOlayi[]): void {
  const d = state.sehir;
  const proje = d.bina_proje;
  if (!proje) {
    if (yil < d.sonraki_bina_yili) return;
    const teklifler: { id: string; hedef: 1 | 2 }[] = [];
    if (d.binalar.length < S.MAKS_BINA) {
      for (const b of binaHavuzu(state.cag)) if (!d.binalar.some((x) => x.id === b.id)) teklifler.push({ id: b.id, hedef: 1 });
    }
    for (const b of d.binalar) if (b.seviye < S.MAKS_BINA_SEVIYE) teklifler.push({ id: b.id, hedef: 2 });
    if (teklifler.length === 0) {
      d.sonraki_bina_yili = yil + aralik(S.BINA_ARALIGI);
      return;
    }
    const t = sec(teklifler);
    d.bina_proje = { id: t.id, hedef_seviye: t.hedef, baslangic_yili: yil, toplam_yil: binaSureyiZarla(t.hedef), gecen_yil: 0 };
    const ad = binaAdiGetir(state, t.id);
    olaylar.push({
      ikon: "🏗️",
      baslik: T(state.dil, "İnşaat başladı: {0}", [ad]),
      mesaj: T(state.dil, "🏗️ {0} için inşaat başladı.", [ad]),
    });
    return;
  }
  proje.gecen_yil += 1;
  // Dönem olayları (bu yıl başlayanlar) toplam süreyi bir kez kaydırır.
  if (state.buyuk_savas?.baslangicYili === yil) projeSureKaydir(state, S.SURE_SAVAS);
  if (state.veba?.aktif && state.veba.baslangicYili === yil) projeSureKaydir(state, S.SURE_VEBA);
  const donem = state.ulke.donem;
  if (donem && donem.baslangicYili === yil) {
    if (donem.tur === "kitlik") projeSureKaydir(state, S.SURE_KITLIK);
    else if (donem.tur === "durgunluk") projeSureKaydir(state, S.SURE_DURGUNLUK);
    else if (donem.tur === "bolluk") projeSureKaydir(state, S.SURE_BOLLUK);
  }
  // Mevcut politikalar bina hızını ±1 yıl oynatabilir (zanaat/ticaret destekli politikalar süreyi kısaltır).
  if (proje.gecen_yil >= proje.toplam_yil) {
    const mevcut = d.binalar.find((b) => b.id === proje.id);
    if (mevcut) mevcut.seviye = proje.hedef_seviye;
    else if (d.binalar.length < S.MAKS_BINA) d.binalar.push({ id: proje.id, seviye: proje.hedef_seviye });
    const ad = binaAdiGetir(state, proje.id);
    olaylar.push({
      ikon: "🏛️",
      baslik: T(state.dil, "Tamamlandı: {0}", [ad]),
      mesaj: T(state.dil, "🏛️ {0} tamamlandı.", [ad]),
    });
    d.bina_proje = null;
    d.sonraki_bina_yili = yil + aralik(S.BINA_ARALIGI);
  }
}

/** Mutluluk/sağlık/suç kanallarının yıllık yansıması (gelir/gider/vergi/veba ayrı kancalardan gelir). */
function yansimaUygula(state: CharacterState, yasArtisi: number): void {
  const mut = sehirEtkiToplami(state, "mutluluk");
  if (mut) state.mutluluk = clamp(state.mutluluk + mut * S.MUTLULUK_PUAN_PER_YUZDE * yasArtisi, 0, 100);
  const sag = sehirEtkiToplami(state, "saglik");
  if (sag) state.saglik = clamp(state.saglik + sag * S.SAGLIK_PUAN_PER_YUZDE * yasArtisi, 0, 100);
  const suc = sehirEtkiToplami(state, "suc");
  if (suc && state.suc_seviyesi > 0) {
    const carpan = 1 + suc * S.SUC_PER_YUZDE;
    state.suc_seviyesi = Math.max(0, state.suc_seviyesi * Math.pow(Math.max(0, carpan), yasArtisi));
  }
}

/** Olay sonucunun şehir alanları (saray_nufuzu_artis / bina_sure / politika_sans); alan yoksa hiçbir şey yapmaz. */
export function sehirOlayEtkisiUygula(
  state: CharacterState,
  etki: { saray_nufuzu_artis?: number; bina_sure?: number; politika_sans?: number }
): void {
  if (!state.sehir) return;
  if (etki.saray_nufuzu_artis) nufuzDegistir(state, etki.saray_nufuzu_artis);
  if (etki.bina_sure) projeSureKaydir(state, etki.bina_sure);
  if (etki.politika_sans) gundemSansiDegistir(state, etki.politika_sans);
}

// ── Oyuncu müdahalesi (rütbe ≥ 3, yılda bir) ────────────────────────────────
export type PolitikaEylem = "destekle" | "engelle";
export type BinaEylem = "hizlandir" | "yavaslat";

/** Bütçe kademeleri: ele kalan yıllık kazancın yüzdesi (KAZANÇ = ELE KALAN), taban maliyet (enflasyonla), şans puanı. */
export const MUDAHALE_KADEMELERI = [
  { kademe: 1, oran: 0.1, taban: 1, sansPuani: 6 },
  { kademe: 2, oran: 0.2, taban: 2, sansPuani: 12 },
  { kademe: 3, oran: 0.35, taban: 4, sansPuani: 20 },
] as const;

export type MudahaleKilidi = "rutbe" | "yil" | "yok" | null;

/** Yasanın geldiği yıl maliyet ×1,5; ertesi yıl ×1,25; sonra normal. Yalnız politika müdahalesinde. */
export function gundemMaliyetCarpani(state: CharacterState): number {
  const g = state.sehir.gundem;
  if (!g) return 1;
  const fark = state.yil - g.geldi_yili;
  return fark <= 0 ? 1.5 : fark === 1 ? 1.25 : 1;
}

export function mudahaleMaliyeti(state: CharacterState, kademe: number, kazanc: number, enflasyon: number, politika: boolean): number {
  const k = MUDAHALE_KADEMELERI.find((x) => x.kademe === kademe);
  if (!k) return 0;
  const taban = Math.max(0, kazanc) * k.oran;
  const alt = k.taban * Math.max(1, enflasyon);
  const ham = Math.max(taban, alt) * (politika ? gundemMaliyetCarpani(state) : 1);
  return Math.round(ham * 100) / 100;
}

/** Şu an müdahale yapılabilir mi? `null` = evet. */
export function mudahaleKilidi(state: CharacterState, politika: boolean): MudahaleKilidi {
  if ((state.rutbe_seviye ?? 1) < S.MUDAHALE_RUTBE) return "rutbe";
  if (state.sehir.mudahale_yili === state.yil) return "yil";
  if (politika ? !state.sehir.gundem : !state.sehir.bina_proje) return "yok";
  return null;
}

/** Başarı olasılığı (%): nüfuz ve kademe büyüdükçe artar. */
export function mudahaleBasariSansi(state: CharacterState, kademe: number): number {
  return clamp(Math.round(55 + state.sehir.saray_nufuzu * 0.3 + (kademe - 1) * 5), 5, 95);
}

export interface MudahaleSonucu {
  basarili: boolean;
  mesaj: string;
}

/** Gündemdeki yasaya/oylamaya kulis: şans ± (kademe puanı × nüfuz verimi). Para düşümü motorda yapılır. */
export function politikaMudahaleUygula(state: CharacterState, eylem: PolitikaEylem, kademe: number): MudahaleSonucu {
  const k = MUDAHALE_KADEMELERI.find((x) => x.kademe === kademe);
  const g = state.sehir.gundem;
  if (!k || !g) throw new Error("Geçersiz müdahale.");
  state.sehir.mudahale_yili = state.yil;
  const basarili = Math.random() * 100 < mudahaleBasariSansi(state, kademe);
  if (!basarili) {
    nufuzDegistir(state, -1);
    return { basarili, mesaj: T(state.dil, "Kulisin işe yaramadı; keseyi boşuna açtın.") };
  }
  const puan = Math.round(k.sansPuani * sehirNufuzVerimi(state)) * (eylem === "destekle" ? 1 : -1);
  gundemSansiDegistir(state, puan);
  state.sehir.gundem_yatirim += puan;
  return {
    basarili,
    mesaj: T(state.dil, eylem === "destekle" ? "Koridorda fısıldaştın; meclisin havası lehine döndü." : "Koridorda fısıldaştın; meclisin havası aleyhine döndü."),
  };
}

/** Devam eden bina projesine baskı/yavaşlatma: süre ∓ (kademe × verim × 0,7) yıl, 2–25 arasında. */
export function binaMudahaleUygula(state: CharacterState, eylem: BinaEylem, kademe: number): MudahaleSonucu {
  const k = MUDAHALE_KADEMELERI.find((x) => x.kademe === kademe);
  const p = state.sehir.bina_proje;
  if (!k || !p) throw new Error("Geçersiz müdahale.");
  state.sehir.mudahale_yili = state.yil;
  const basarili = Math.random() * 100 < mudahaleBasariSansi(state, kademe);
  if (!basarili) {
    nufuzDegistir(state, -1);
    return { basarili, mesaj: T(state.dil, "Girişimin sonuçsuz kaldı; para boşa gitti.") };
  }
  const kayma = clamp(Math.round(kademe * sehirNufuzVerimi(state) * 0.7), 1, 4);
  projeSureKaydir(state, eylem === "hizlandir" ? -kayma : kayma);
  return {
    basarili,
    mesaj: T(state.dil, eylem === "hizlandir" ? "Ustalara baskı yaptın; işler hızlandı." : "Malzeme teslimatı \"aksadı\"; inşaat yavaşladı."),
  };
}

// ── Ekran görünümü ───────────────────────────────────────────────────────────
export interface SehirGorunumu {
  saray_nufuzu: number;
  nufuz_verimi: number;
  maks_politika: number;
  maks_bina: number;
  politikalar: { id: string; ad: string; aciklama: string; baslangic_yili: number; absurt: boolean; etkiler: SehirEtkisi[] }[];
  binalar: { id: string; ad: string; aciklama: string; seviye: 1 | 2; etkiler: SehirEtkisi[] }[];
  bina_proje: { id: string; ad: string; aciklama: string; hedef_seviye: 1 | 2; tahmini_kalan: [number, number] } | null;
  gundem: { tur: "yasa" | "kaldirma"; id: string; ad: string; aciklama: string; etkiler: SehirEtkisi[]; sans_etiketi: "dusuk" | "orta" | "yuksek"; kalan_yil: number } | null;
  etki_ozeti: { kanal: SehirKanal; yuzde: number }[];
  mudahale: {
    kilit_politika: MudahaleKilidi;
    kilit_bina: MudahaleKilidi;
    kazanc: number;
    basari_etiketi: "dusuk" | "orta" | "yuksek";
    kademeler: { kademe: number; politika_maliyeti: number; bina_maliyeti: number }[];
  };
}

const sansEtiketi = (s: number): "dusuk" | "orta" | "yuksek" => (s < 35 ? "dusuk" : s < 65 ? "orta" : "yuksek");

/** Şehir ekranının görünümü. Kesin süre/şans sayısı verilmez: tahmini aralık ve nitel etiket. `kk` = TR→hedef dil katalog çevirisi. */
export function sehirGorunumuUret(state: CharacterState, kazanc: number, enflasyon: number, kk: (tr: string) => string): SehirGorunumu {
  const d = state.sehir;
  const proje = d.bina_proje;
  const g = d.gundem;
  const pT = g ? politikaGetir(g.id) : undefined;
  const prT = proje ? binaGetir(proje.id) : undefined;
  return {
    saray_nufuzu: d.saray_nufuzu,
    nufuz_verimi: sehirNufuzVerimi(state),
    maks_politika: S.MAKS_POLITIKA,
    maks_bina: S.MAKS_BINA,
    politikalar: d.politikalar.flatMap((p) => {
      const t = politikaGetir(p.id);
      return t
        ? [{ id: p.id, ad: kk(politikaAdi(t, state.bolge)), aciklama: kk(t.aciklama), baslangic_yili: p.baslangic_yili, absurt: !!t.absurt, etkiler: t.etkiler }]
        : [];
    }),
    binalar: d.binalar.flatMap((b) => {
      const t = binaGetir(b.id);
      return t ? [{ id: b.id, ad: kk(binaAdi(t, state.bolge)), aciklama: kk(t.aciklama), seviye: b.seviye, etkiler: t.seviyeEtkileri[b.seviye - 1] }] : [];
    }),
    bina_proje: proje && prT && projeTahminiKalan(state)
      ? { id: proje.id, ad: kk(binaAdi(prT, state.bolge)), aciklama: kk(prT.aciklama), hedef_seviye: proje.hedef_seviye, tahmini_kalan: projeTahminiKalan(state)! }
      : null,
    gundem: g && pT
      ? { tur: g.tur, id: g.id, ad: kk(politikaAdi(pT, state.bolge)), aciklama: kk(pT.aciklama), etkiler: pT.etkiler, sans_etiketi: sansEtiketi(g.sans), kalan_yil: Math.max(0, g.karar_yili - state.yil) }
      : null,
    etki_ozeti: sehirEtkiOzeti(state),
    mudahale: {
      kilit_politika: mudahaleKilidi(state, true),
      kilit_bina: mudahaleKilidi(state, false),
      kazanc,
      basari_etiketi: sansEtiketi(mudahaleBasariSansi(state, 2)),
      kademeler: MUDAHALE_KADEMELERI.map((k) => ({
        kademe: k.kademe,
        politika_maliyeti: mudahaleMaliyeti(state, k.kademe, kazanc, enflasyon, true),
        bina_maliyeti: mudahaleMaliyeti(state, k.kademe, kazanc, enflasyon, false),
      })),
    },
  };
}
