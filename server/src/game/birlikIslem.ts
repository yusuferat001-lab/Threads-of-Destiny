import { subayToplami, SUBAY_TAVANLARI, TAHMIN_ARALIGI_TABAN } from "./subay";
import { isletmeBaglami, yillikKariyerPuaniHesapla } from "./stateManager";
import { rutbeGucEsigi } from "../data/rutbeler";
import type {
  CatismaKarariDurumu,
  CatismaSonucuGorunum,
  SavasGunuSonucu,
  BirlikArazi,
  BirlikDurumu,
  BirlikEsirKarari,
  BirlikGanimetPayi,
  BirlikIkmal,
  BirlikKalite,
  BirlikRol,
  BirlikSavasDurumu,
  BirlikSavasKarari,
  BirlikSeferberlik,
  BirlikTalim,
  BirlikTur,
  CharacterState,
  SonucEtkisi,
} from "../types";
import {
  ARAZI_ADLARI,
  ARAZI_CARPANLARI,
  catismaSenaryosuGetir,
  barisDusmanAraziCarpani,
  ARAZI_SIRASI,
  ARAZI_TERCIH_IHTIMALI,
  BARIS_CATISMALARI,
  DUSMAN_ORAN,
  dusmanGucuHesapla,
  dusmanAraziCarpani,
  dusmanSaldiriSavunma,
  dusmanSavasTaraflari,
  SAVAS_KARAR_YILI,
  BIRLIK_KILIT_YIL,
  barisGanimetOrta,
  GANIMET_PAYI_KILIT_YIL,
  ganimetBrutTemel,
  KUSATMA_ACIK,
  TUR_PAYI,
  OZEL_BIRLIK_LIMITI,
  ER_TAVANI,
  ESIR_YETKI_RUTBE,
  GANIMET_PAYI_TANIMLARI,
  ganimetPayOrani,
  GANIMET_SIRASI,
  ganimetArtiEksi,
  talimArtiEksi,
  GOREVLER,
  IADE_ORANI,
  IKMAL_SIRASI,
  IKMAL_TANIMLARI,
  INISIYATIF_OYUNCU_SECER,
  SAVAS_DUSMAN_INISIYATIF_ETKISI,
  kaliteAdlari,
  KALITE_CARPANI,
  KALITE_BAKIM,
  KALITE_MORAL,
  KALITE_TALIM_CARPANI,
  KALITE_FIYATI,
  KALITE_KILIT_YIL,
  KALITE_SIRASI,
  KUSATMA_ER_FIYATI,
  KUSATMA_SALDIRI_BONUSU,
  ROL_SIRASI,
  ROL_TANIMLARI,
  SEFER_BAZ_ZAFER_SANSI,
  SEFER_GUC_BONUS_KATSAYI,
  SEFER_GUC_BONUS_MAKS,
  SEFERBERLIK_SIRASI,
  SEFERBERLIK_TANIMLARI,
  talimGucEtkisi,
  talimKayipEtkisi,
  TALIM_SIRASI,
  TALIM_TANIMLARI,
  TUR_SIRASI,
  TUR_TANIMLARI,
  turGucluZayif,
  EMIRLER,
  KIRALIK_SEVIYELERI,
  KIRALIK_SIRASI,
  type KiralikSeviye,
  MIN_CEKIRDEK_ER,
  KIRALIK_PESIN,
  KIRALIK_YILLIK,
  emirGetir,
  emirSeviyesi,
  maasAdi,
  doktrinGetir,
  doktrinSecenekleri,
  gorevAdi,
  gorevGetir,
  gorevErOrani,
  gorevRiski,
  kusatmaAdi,
  moralGucEtkisi,
  techizatAdi,
  turAdi,
} from "../data/birlik";
import type { IsletmeBaglami } from "./isletme";
import {
  birlikAl,
  birlikHesapla,
  birlikSenkron,
  clamp,
  doktrinBekleyenSeviye,
  erSayisi,
  gorevPaylari,
  gorevSlotSayisi,
  gucHesapla,
  dusmanReferansGucu,
  kaliteCikar,
  kayipCarpani,
  kislaKademesi,
  kislaLimiti,
  komutaLimiti,
  r2,
  rutbeIndeksi,
  limitAsimEri,
  yaraliSayisi,
  turPaylari,
  yolDali,
  type BirlikHesabi,
  type GucDokumu,
  etkinTalim,
  talimKademesi,
  talimUstLimit,
} from "./birlik";
import { SAVAS_SURE } from "../data/dunyaDonemleri";
import { savasAniCek, savasAniGorunumu, type SavasAniGorunumu } from "../data/savasAni";
import { savasArazisiCek, barisCatismaCoz, barisCatismaOtomatik, catismaBekliyorMu, esirleriIsle, gelecekYilDegisimi, savasBaslat, savasGunuCoz, seferberlikUygula, seferKabulUygula, seferSonucuUygula, seferIsgalUygula, yaraliIyilesmeSuresi, yeniErEkle } from "./birlikYil";
import { olasilikliYuvarla } from "./isletme";

// ── Yardımcılar ─────────────────────────────────────────────────────────────
const kilitKalan = (state: CharacterState, bitis: number | null) => (bitis != null && state.yil < bitis ? bitis - state.yil : 0);
const gucParaKontrol = (state: CharacterState, tutar: number) => {
  if (state.para < tutar) throw new Error(`Yeterli paran yok (${r2(tutar)} ${state.para_birimi} gerekli).`);
};
const hapisYolculuk = (state: CharacterState) => {
  if (state.etiketler.includes("hapiste")) throw new Error("Hapisteyken ordunla ilgilenemezsin.");
  if (state.etiketler.includes("yolculukta")) throw new Error("Yolculuktayken ordunla ilgilenemezsin.");
};

// ── Karar: görevler ve politikalar ──────────────────────────────────────────
export interface BirlikKararGirdisi {
  gorevler?: string[];
  ganimet_payi?: string;
  talim?: string;
}

/** Görev seçimi + üç politika. Önce doğrular, sonra uygular. Turu tüketmez. */
export function birlikKararUygula(state: CharacterState, k: BirlikKararGirdisi): void {
  const b = birlikAl(state);
  hapisYolculuk(state);
  if (k.gorevler !== undefined) {
    if (!Array.isArray(k.gorevler) || new Set(k.gorevler).size !== k.gorevler.length) throw new Error("Geçersiz karar.");
    if (k.gorevler.length > gorevSlotSayisi(state)) throw new Error("Aynı anda yalnız tek görev yürütebilirsin.");
    const gucPayi = gucHesapla(state).guc / Math.max(1, k.gorevler.length);
    for (const id of k.gorevler) {
      const g = gorevGetir(id);
      if (!g) throw new Error("Böyle bir görev yok.");
      if (g.yalnizSavas && !state.ulke.savasta) throw new Error("Bu görev yalnız savaşta açılır.");
      if (gucPayi < g.minGuc) throw new Error("Bu göreve ayıracak yeterli askeri gücün yok.");
    }
  }
  if (k.ganimet_payi !== undefined && !GANIMET_SIRASI.includes(k.ganimet_payi as BirlikGanimetPayi)) throw new Error("Geçersiz ganimet payı.");
  const ganimetDegisiyor = k.ganimet_payi !== undefined && k.ganimet_payi !== b.ganimet_payi;
  if (ganimetDegisiyor && rutbeIndeksi(state) < 1) throw new Error("Ganimet payını ancak ikinci rütbeden itibaren belirleyebilirsin.");
  if (ganimetDegisiyor && kilitKalan(state, b.ganimet_kilit_bitis ?? null) > 0) throw new Error("Ganimet payı 5 yılda bir değiştirilebilir.");
  if (k.talim !== undefined && !TALIM_SIRASI.includes(k.talim as BirlikTalim)) throw new Error("Geçersiz talim politikası.");
  if (k.gorevler !== undefined) b.gorevler = [...k.gorevler];
  if (ganimetDegisiyor) {
    b.ganimet_payi = k.ganimet_payi as BirlikGanimetPayi;
    b.ganimet_kilit_bitis = state.yil + GANIMET_PAYI_KILIT_YIL;
  }
  if (k.talim !== undefined) b.talim_politikasi = k.talim as BirlikTalim;
}

// ── Doktrin ─────────────────────────────────────────────────────────────────
export function doktrinSec(state: CharacterState, doktrinId: string): void {
  const b = birlikAl(state);
  const seviye = doktrinBekleyenSeviye(state);
  if (seviye === null) throw new Error("Şu an seçilecek bir doktrin yok.");
  const d = doktrinGetir(doktrinId);
  if (!d || d.seviye !== seviye) throw new Error("Bu doktrin şu an seçilemez.");
  if (!doktrinSecenekleri(seviye, yolDali(state)).some((x) => x.id === d.id)) throw new Error("Bu doktrin şu an seçilemez.");
  b.doktrinler.push(d.id);
  doktrinBekleyenSeviye(state);
}

// ── Teçhizat kalitesi ───────────────────────────────────────────────────────
export interface IslemSonucu {
  maliyet: number;
  iade: number;
  adet: number;
}

/**
 * Teçhizat seviyesi (tüm ordu tek seviye): bütün erler seçilen seviyeye geçer, yeni erler de bu seviyeyle gelir.
 * Geçiş ücretsizdir (bedel yıllık bakım); seçimden sonra 5 yıl değiştirilemez.
 */
export function techizatSec(state: CharacterState, seviye: BirlikKalite, bg: IsletmeBaglami): IslemSonucu {
  const b = birlikAl(state);
  hapisYolculuk(state);
  if (!KALITE_SIRASI.includes(seviye)) throw new Error("Geçersiz teçhizat seviyesi.");
  if (kilitKalan(state, b.kalite_kilit_bitis) > 0) throw new Error("Teçhizat seviyesi 5 yılda bir değiştirilebilir.");
  const er = erSayisi(state);
  const degisecek = KALITE_SIRASI.reduce((t, q) => t + (q === seviye ? 0 : b.kalite[q]), 0);
  if (degisecek <= 0 && b.hedef_kalite === seviye) throw new Error("Ordun zaten bu teçhizat seviyesinde.");
  let maliyet = 0;
  for (const q of KALITE_SIRASI) {
    if (q === seviye) continue;
    const fark = (KALITE_FIYATI[seviye] - KALITE_FIYATI[q]) * b.kalite[q] * bg.giderEnflasyon;
    if (fark > 0) maliyet += fark;
  }
  maliyet = r2(maliyet);
  gucParaKontrol(state, maliyet);
  state.para = r2(state.para - maliyet);
  b.kalite = { dusuk: 0, orta: 0, yuksek: 0, [seviye]: er } as typeof b.kalite;
  b.hedef_kalite = seviye;
  b.kalite_kilit_bitis = state.yil + KALITE_KILIT_YIL;
  birlikSenkron(state, bg.enflasyon);
  return { maliyet, iade: 0, adet: degisecek };
}

/** Seçtiğin arazinin gerçekleşme ihtimali: rütbe tabanı + Keşif subayı (en çok %95). */
export function araziIhtimali(state: CharacterState): number {
  return Math.min(SUBAY_TAVANLARI.arazi, ARAZI_TERCIH_IHTIMALI[rutbeIndeksi(state)] + subayToplami(state).arazi);
}

// ── Özel birlik ─────────────────────────────────────────────────────────────
const araziAdiMetin = (a: BirlikArazi, cag: string) => (cag === "Sanayi Devrimi" ? ARAZI_ADLARI[a].sanayi : ARAZI_ADLARI[a].orta);
function turErSayilari(er: number, turler: BirlikTur[]): Record<BirlikTur, number> {
  const sonuc: Record<BirlikTur, number> = { okcu: 0, suvari: 0, mizrakli: 0, zirhli: 0, kusatma: 0 };
  for (const t of turler) sonuc[t] = Math.round(er * TUR_TANIMLARI[t].pay);
  return sonuc;
}

/**
 * Özel birlikler: açık her savaş birliği ordunun %20'sidir (tek seçenek). Yeni açılan tür er başına geçiş ücreti öder, kapatılan
 * %35 iade eder; yeni gelen erler `yeniErEkle` ile oransal girer ve ücreti otomatik ödenir.
 * 5 yıl kilidi: kilitliyken yalnız yeni tür eklenebilir (kapatmak/değiştirmek için beklenir).
 */
export function birlikSec(state: CharacterState, turler: BirlikTur[], bg: IsletmeBaglami): IslemSonucu {
  const b = birlikAl(state);
  hapisYolculuk(state);
  if (!Array.isArray(turler) || new Set(turler).size !== turler.length || turler.some((t) => !TUR_SIRASI.includes(t))) {
    throw new Error("Geçersiz birlik seçimi.");
  }
  const secili = TUR_SIRASI.filter((t) => turler.includes(t));
  const limit = OZEL_BIRLIK_LIMITI[Math.min(rutbeIndeksi(state), OZEL_BIRLIK_LIMITI.length - 1)];
  if (secili.length > limit && secili.length > b.birlik_turler.length) throw new Error(`Rütben en fazla ${limit} özel birliğe izin veriyor.`);
  const eskiSet = new Set(b.birlik_turler);
  const yeniSet = new Set(secili);
  const ustKume = [...eskiSet].every((t) => yeniSet.has(t));
  if (!ustKume && kilitKalan(state, b.birlik_kilit_bitis) > 0) throw new Error("Birlikleri 5 yılda bir değiştirebilirsin; yalnız yenisini ekleyebilirsin.");
  const er = erSayisi(state);
  const eski = turErSayilari(er, b.birlik_turler);
  const yeni = turErSayilari(er, secili);
  let maliyet = 0;
  let iade = 0;
  let adet = 0;
  for (const t of TUR_SIRASI) {
    const f = yeni[t] - eski[t];
    if (f > 0) {
      maliyet += f * TUR_TANIMLARI[t].ucret * bg.giderEnflasyon;
      adet += f;
    } else if (f < 0) iade += -f * TUR_TANIMLARI[t].ucret * bg.giderEnflasyon * IADE_ORANI;
  }
  maliyet = r2(maliyet);
  iade = r2(iade);
  gucParaKontrol(state, maliyet - iade);
  state.para = r2(state.para - maliyet + iade);
  const degisti = yeniSet.size !== eskiSet.size || !ustKume;
  b.birlik_turler = secili;
  b.birlik_seviye = secili.length;
  // Kilit ilk değişiklikten itibaren işler.
  if (kilitKalan(state, b.birlik_kilit_bitis) <= 0 && degisti) b.birlik_kilit_bitis = state.yil + BIRLIK_KILIT_YIL;
  birlikSenkron(state, bg.enflasyon);
  return { maliyet, iade, adet };
}

/** Kuşatma kolu / topçu bataryası seviyesi (0-2): er sayısına göre fiyat; küçültünce %35 iade. */
export function kusatmaAyarla(state: CharacterState, seviye: number, bg: IsletmeBaglami): IslemSonucu {
  const b = birlikAl(state);
  hapisYolculuk(state);
  if (!KUSATMA_ACIK) throw new Error("Kuşatma birimi şimdilik kapalı.");
  if (!Number.isInteger(seviye) || seviye < 0 || seviye > 2) throw new Error("Geçersiz kuşatma seviyesi.");
  const er = erSayisi(state);
  const fark = (KUSATMA_ER_FIYATI[seviye] - KUSATMA_ER_FIYATI[b.kusatma_seviye]) * er * bg.giderEnflasyon;
  let maliyet = 0;
  let iade = 0;
  if (fark > 0) {
    maliyet = r2(fark);
    gucParaKontrol(state, maliyet);
    state.para = r2(state.para - maliyet);
  } else if (fark < 0) {
    iade = r2(-fark * IADE_ORANI);
    state.para = r2(state.para + iade);
  }
  b.kusatma_seviye = seviye;
  birlikSenkron(state, bg.enflasyon);
  return { maliyet, iade, adet: 0 };
}

/** Terhis: önce düşük kaliteden başlayarak `adet` er saldırır; orta/yüksek teçhizat bedelinin %35'i döner. Savaşta kapalı. */
export function terhisEt(state: CharacterState, adet: number, bg: IsletmeBaglami): IslemSonucu {
  const b = birlikAl(state);
  hapisYolculuk(state);
  if (state.ulke.savasta) throw new Error("Savaş sürerken terhis edemezsin.");
  const er = erSayisi(state);
  const n = Math.round(adet);
  if (!Number.isFinite(n) || n <= 0) throw new Error("Geçersiz adet.");
  if (er - n < MIN_CEKIRDEK_ER) throw new Error(`Ordunda en az ${MIN_CEKIRDEK_ER} er kalmalı.`);
  let kalan = n;
  let iade = 0;
  for (const q of KALITE_SIRASI) {
    const al = Math.min(kalan, b.kalite[q]);
    b.kalite[q] -= al;
    kalan -= al;
    iade += al * KALITE_FIYATI[q] * bg.giderEnflasyon * IADE_ORANI;
    if (kalan <= 0) break;
  }
  state.meslek_musteri = er - n;
  b.yarali = Math.min(Math.max(0, Math.round(b.yarali ?? 0)), er - n);
  iade = r2(iade);
  state.para = r2(state.para + iade);
  birlikSenkron(state, bg.enflasyon);
  return { maliyet: 0, iade, adet: n };
}

/** Bir kiralık seviyesinin tam sayı karşılığı: er, peşin ve yıllık ücret, askerî güç önizlemesi (şimdiki → sonraki). */
export function kiralikOnizleme(state: CharacterState, bg: IsletmeBaglami, seviye: KiralikSeviye) {
  const sv = KIRALIK_SEVIYELERI[seviye];
  const er = erSayisi(state);
  const n = Math.round(er * sv.oran);
  const klon = structuredClone(state);
  const kb = birlikAl(klon);
  const savas = kb.savas ?? savasBaslat(klon);
  savas.kiralik_er = n;
  return {
    id: seviye,
    ad: sv.ad,
    er: n,
    pesin: r2(n * KIRALIK_PESIN * bg.giderEnflasyon),
    yillik: r2(n * KIRALIK_YILLIK * bg.giderEnflasyon),
    gucOnce: Math.round(gucHesapla(state, { enflasyon: bg.enflasyon }).guc),
    gucSonra: Math.round(gucHesapla(klon, { enflasyon: bg.enflasyon }).guc),
  };
}

/** Kiralık ordu (paralı asker): savaş başına bir kez, iki seviyeden biri; peşin ücret + savaş boyu yıllık ücret; ordu morali düşer. */
export function kiralikOrduTut(state: CharacterState, bg: IsletmeBaglami, seviye: KiralikSeviye = "buyuk"): IslemSonucu {
  const b = birlikAl(state);
  hapisYolculuk(state);
  if (!state.ulke.savasta) throw new Error("Kiralık ordu yalnız savaşta tutulur.");
  if (!KIRALIK_SIRASI.includes(seviye)) throw new Error("Geçersiz kiralık ordu seviyesi.");
  const sv = b.savas ?? savasBaslat(state);
  if ((sv.kiralik_er ?? 0) > 0) throw new Error("Kiralık ordu zaten tutuldu.");
  const n = Math.round(erSayisi(state) * KIRALIK_SEVIYELERI[seviye].oran);
  if (n <= 0) throw new Error("Kiralayacak kadar ordun yok.");
  const maliyet = r2(n * KIRALIK_PESIN * bg.giderEnflasyon);
  gucParaKontrol(state, maliyet);
  state.para = r2(state.para - maliyet);
  sv.kiralik_er = n;
  b.moral = clamp(b.moral + KIRALIK_SEVIYELERI[seviye].moral, 0, 100);
  birlikSenkron(state, bg.enflasyon);
  return { maliyet, iade: 0, adet: n };
}

// ── Savaş Kararları (zorunlu zincir) ────────────────────────────────────────
export function savasKarariHazirla(state: CharacterState): BirlikSavasKarari | null {
  const b = state.isletme?.birlik;
  if (!b || state.meslek !== "Asker" || !state.ulke.savasta) return null;
  if (state.etiketler.includes("hapiste") || state.etiketler.includes("yolculukta")) return null;
  if (b.savas_karari && b.savas_karari.yil === state.yil) {
    // Bu yıl ilk esir alındıysa (olay/çatışma) esir sorusu aynı yılın listesine eklenir.
    const k = b.savas_karari;
    if (b.savas?.esir_bekliyor && !b.savas.esir_karari && rutbeIndeksi(state) + 1 >= ESIR_YETKI_RUTBE && !k.adimlar.includes("esir")) k.adimlar.push("esir");
    return k;
  }
  const adimlar: string[] = [];
  // SAVAŞ PLANI (savaşın ilk yılı, tek pencere): seferberlik + komutan emri + ikmal; üçü de savaş boyu geçerlidir.
  if (!b.savas || !b.savas.seferberlik) adimlar.push("seferberlik");
  if (!b.savas?.emir) adimlar.push("emir");
  if (!b.savas?.ikmal) adimlar.push("ikmal");
  // SAVAŞ GÜNÜ (savaşın 3. yılı, tek pencere): arazi (rütbeye göre ihtimalle) + rol + inisiyatif (oyuncu seçiyorsa).
  const kararYili = (b.savas?.yil_sayac ?? 0) + 1 === SAVAS_KARAR_YILI;
  let zorunlu: "saldiri" | "savunma" | null = null;
  let baskin = false;
  if (kararYili) {
    // Arazi seçme ekranı yalnız rütbenin verdiği ihtimalle gelir (S1'de hiç); seçilen arazi kesin geçerlidir.
    if (Math.random() < araziIhtimali(state)) adimlar.push("arazi");
    adimlar.push("rol");
    if (Math.random() >= INISIYATIF_OYUNCU_SECER) {
      // Düşman inisiyatifi güçlü tarafına göre alır: saldırı üstünse sık baskın (sen savunursun), savunma üstünse bekler (sen saldırırsın).
      const t = dusmanSavasTaraflari(b.savas?.dusman_tur ?? "karma", null);
      const d = (t.saldiri - t.savunma) / (t.saldiri + t.savunma);
      zorunlu = Math.random() < Math.min(1, Math.max(0, 0.5 + SAVAS_DUSMAN_INISIYATIF_ETKISI * d)) ? "savunma" : "saldiri";
      baskin = zorunlu === "savunma" && d > 0;
    } else adimlar.push("inisiyatif");
  }
  // ESİR: Rütbe 3+ ilk esir çıkınca bir kez sorulur (savaş boyu geçerli).
  if (b.savas?.esir_bekliyor && !b.savas.esir_karari && rutbeIndeksi(state) + 1 >= ESIR_YETKI_RUTBE) adimlar.push("esir");
  b.savas_karari = {
    yil: state.yil, adimlar, adim: 0, inisiyatif_zorunlu: zorunlu, baskin, seferberlik: null, arazi: null, rol: "ana", inisiyatif: null, ikmal: "yagma_orta", esir: "karma",
  };
  if (kararYili) {
    // Savaş alanı ve ortadaki an savaş başlamadan bellidir: sahne sonuç gelmeden oynamaya başlar.
    if (b.savas) b.savas_karari.arazi_zar = savasArazisiCek(state, b.savas.arazi);
    b.savas_karari.an = savasAniCek({ tur: "savas", baskin }, b.son_savas_ani);
  }
  return b.savas_karari;
}

/** Savaş yılında kararlar verilmeden zaman ilerlemez (barış çatışması kararı da zamanı durdurur). */
export function savasKarariBekliyorMu(state: CharacterState): boolean {
  if (catismaBekliyorMu(state)) return true;
  const k = savasKarariHazirla(state);
  return !!k && k.adim < k.adimlar.length;
}

/** Açık özel birliklerinin bu arazide saldırıda/savunmada güçlü (≥1,15) ve zayıf (≤0,90) olanları (ad listeleri). */
function araziBirlikEtkisi(state: CharacterState, b: BirlikDurumu, arazi: BirlikArazi) {
  const sonuc = {
    saldiriGuclu: [] as { tr: string; en: string }[],
    saldiriZayif: [] as { tr: string; en: string }[],
    savunmaGuclu: [] as { tr: string; en: string }[],
    savunmaZayif: [] as { tr: string; en: string }[],
  };
  for (const tur of Object.keys(turPaylari(b)) as BirlikTur[]) {
    const c = ARAZI_CARPANLARI[arazi][tur];
    const ad = turAdi(tur, state.cag);
    if (c.saldiri >= 1.15) sonuc.saldiriGuclu.push(ad);
    else if (c.saldiri <= 0.9) sonuc.saldiriZayif.push(ad);
    if (c.savunma >= 1.15) sonuc.savunmaGuclu.push(ad);
    else if (c.savunma <= 0.9) sonuc.savunmaZayif.push(ad);
  }
  return sonuc;
}

/** Barış çatışması karar penceresi: iki tarafın saldırı ve savunma gücü (düşman aralık olarak). */
export function catismaKarariDurumu(state: CharacterState, bg: IsletmeBaglami): CatismaKarariDurumu | null {
  const b = state.isletme?.birlik;
  if (!b || !catismaBekliyorMu(state) || !b.catisma_bekleyen) return null;
  const k = b.catisma_bekleyen;
  const dag = dusmanSaldiriSavunma(k.dusmanTur);
  const kesif = subayToplami(state).tahminAralik;
  const yay = Math.min(kesif, TAHMIN_ARALIGI_TABAN);
  // Keşif subayı varsa aralık GERÇEK değere ortalanır (dar); yoksa tablo değerine (× zafer serisi hazırlığı) ortalanır ve geniştir (±%6,5).
  const kesifli = kesif < TAHMIN_ARALIGI_TABAN;
  const ref = kesifli ? k.dusmanGuc : dusmanGucuHesapla(state.yas, k.tur) * (k.hazirlik ?? 1);
  const aralik = (x: number): [number, number] => [Math.round(x * (1 - yay)), Math.round(x * (1 + yay))];
  // Senaryo (v67): arazi hem senin hem düşmanın gücüne işler; eski kayıtta (senaryo yok) arazisiz.
  const sen = catismaSenaryosuGetir(k.senaryoId);
  const arazi = k.arazi ?? sen?.arazi ?? null;
  const araziC = (yon: "saldiri" | "savunma") => (arazi ? barisDusmanAraziCarpani(arazi, k.dusmanTur, yon) : 1);
  const d = gucHesapla(state, { enflasyon: bg.enflasyon, ...(arazi ? { savas: { arazi, dusmanTur: k.dusmanTur, inisiyatif: "savunma" as const } } : {}) });
  const era = state.cag === "Sanayi Devrimi" ? "sanayi" : "orta";
  return {
    tur: k.tur,
    baskin: k.baskin,
    dusmanTur: k.dusmanTur,
    ad: BARIS_CATISMALARI[k.tur].ad[era],
    senaryo: sen && arazi ? { id: sen.id, ad: sen.ad, metin: sen.metin, arazi, araziAd: ARAZI_ADLARI[arazi][era], araziSimge: ARAZI_ADLARI[arazi].simge } : null,
    birlikArazi: arazi ? araziBirlikEtkisi(state, b, arazi) : null,
    oyuncu: { saldiri: Math.round(d.saldiri), savunma: Math.round(d.savunma) },
    dusman: { saldiri: aralik(ref * dag.saldiri * araziC("saldiri")), savunma: aralik(ref * dag.savunma * araziC("savunma")) },
    hazirlikli: (k.hazirlik ?? 1) > 1,
    an: savasAniGorunumu(k.an),
  };
}

/** Çatışma kararını verir ve çözer; sonuç ekranı için döner. */
export function catismaKarariVer(state: CharacterState, secim: string, bg: IsletmeBaglami, anSecim?: number): CatismaSonucuGorunum {
  const b = birlikAl(state);
  if (!catismaBekliyorMu(state) || !b.catisma_bekleyen) throw new Error("Şu an verilecek bir çatışma kararı yok.");
  if (secim !== "saldiri" && secim !== "savunma") throw new Error("Geçersiz seçim.");
  return barisCatismaCoz(state, b, bg, secim, anSecim);
}

export interface SavasKarariSecenegi {
  id: string;
  simge?: string;
  ad: { tr: string; en: string };
  aciklama: { tr: string; en: string };
}
/** Penceredeki bir bölüm (savaş planı: seferberlik/emir/ikmal; savaş günü: arazi/rol/inisiyatif; esir). */
export interface SavasAdimBolumu {
  adim: string;
  baslik: { tr: string; en: string };
  aciklama: { tr: string; en: string };
  secenekler: SavasKarariSecenegi[];
}
export interface SavasKarariDurumu {
  adim: string;
  sira: number;
  toplam: number;
  baslik: { tr: string; en: string };
  aciklama: { tr: string; en: string };
  secenekler: SavasKarariSecenegi[];
  /** Kalan TÜM adımlar (şu anki dahil): istemci hepsini tek pencerede toplayıp sırayla gönderir. */
  adimlar: SavasAdimBolumu[];
  /** "plan" (savaşın ilk yılı) | "gun" (karar savaşı) | "esir". */
  grup: "plan" | "gun" | "esir";
  /** Karar savaşında düşmanın tahmini gücü ile senin gücün (savaş günü penceresinde gösterilir). */
  kiyas: SavasKiyasi | null;
  /** Savaş bilgisi (düşman baskın birliği, mevcut arazi, ulusal ordu ve senin payın). */
  bilgi: { arazi: BirlikArazi | null; dusmanTur: string | null; yil: number };
  /** Savaş Günü: sahnenin sonuçtan önce oynaması için ortadaki an ve bilinen koşullar (yoksa null). */
  sahne: { an: SavasAniGorunumu; arazi: BirlikArazi | null; inisiyatif: "saldiri" | "savunma" | null; baskin: boolean } | null;
}

const ADIM_BASLIKLARI: Record<string, { baslik: { tr: string; en: string }; aciklama: { tr: string; en: string } }> = {
  seferberlik: {
    baslik: { tr: "Seferberlik", en: "Mobilisation" },
    aciklama: { tr: "Savaş başladı. Orduyu nasıl büyüteceksin?", en: "War has begun. How will you swell the ranks?" },
  },
  emir: {
    baslik: { tr: "Komutan emri", en: "Commander's order" },
    aciklama: { tr: "Bu savaş boyunca geçerli olacak emri seç.", en: "Choose the order that holds for the whole war." },
  },
  arazi: {
    baslik: { tr: "Savaş alanı", en: "Battlefield" },
    aciklama: { tr: "Hangi arazide savaşmak istersin? Rütben yükseldikçe tercihin gerçekleşme ihtimali artar.", en: "Where do you want to fight? The higher your rank, the likelier your choice holds." },
  },
  rol: {
    baslik: { tr: "Cephedeki rolün", en: "Your role at the front" },
    aciklama: { tr: "Birliğin ordu içinde hangi görevi üstlensin?", en: "What part will your unit play in the army?" },
  },
  inisiyatif: {
    baslik: { tr: "Taarruz mu, savunma mı?", en: "Attack or defend?" },
    aciklama: { tr: "Bu yıl inisiyatif sende: saldırı gücün mü, savunma gücün mü belirleyici olsun?", en: "The initiative is yours this year: attack or defence strength?" },
  },
  ikmal: {
    baslik: { tr: "İkmal", en: "Supply" },
    aciklama: { tr: "Birliğini nasıl besleyeceksin?", en: "How will you feed your men?" },
  },
  esir: {
    baslik: { tr: "Esirlerin kaderi", en: "Fate of prisoners" },
    aciklama: { tr: "Alınan esirler için kararın ne?", en: "What do you decide for the captives?" },
  },
};

function adimSecenekleri(state: CharacterState, adim: string): SavasKarariSecenegi[] {
  const cag = state.cag;
  switch (adim) {
    case "seferberlik":
      return SEFERBERLIK_SIRASI.map((id) => {
        const t = SEFERBERLIK_TANIMLARI[id];
        // Tam sayı önizleme: çağrılacak er, toplam er ve SAĞLAM erlerin askerî gücü (şimdiki → sonraki). Ücret yok.
        const bg = isletmeBaglami(state);
        const er0 = erSayisi(state);
        const g0 = Math.round(gucHesapla(state, { enflasyon: bg.enflasyon }).guc);
        const klon = structuredClone(state);
        const n = seferberlikUygula(klon, id, bg);
        const g1 = Math.round(gucHesapla(klon, { enflasyon: bg.enflasyon }).guc);
        // Yıllık ekstra gider: er masrafı + erzak + teçhizat bakımı + talim masrafı (+ kışla limitini aşarsa aşım gideri) — çağrılan erlerin ordu giderine eklediği fark.
        const ekstra = Math.max(0, r2(birlikHesapla(klon, bg).toplamGider - birlikHesapla(state, bg).toplamGider));
        const para = state.para_birimi;
        return {
          id,
          ad: t.ad,
          aciklama: {
            tr: `${t.aciklama.tr} +${n} er (${er0} → ${er0 + n}), askerî güç ${g0} → ${g1}, yıllık ekstra gider ≈ ${ekstra} ${para}.`,
            en: `${t.aciklama.en} +${n} men (${er0} → ${er0 + n}), strength ${g0} → ${g1}, extra upkeep ≈ ${ekstra} ${para}/yr.`,
          },
        };
      });
    case "emir":
      return EMIRLER.filter((e) => e.seviye === emirSeviyesi(rutbeIndeksi(state))).map((e) => ({ id: e.id, simge: e.simge, ad: e.ad, aciklama: e.aciklama }));
    case "arazi": {
      return [
        { id: "rastgele", simge: "🎲", ad: { tr: "Fark etmez", en: "No preference" }, aciklama: { tr: "Arazi bölgeye göre belirlenir.", en: "Terrain is decided by the region." } },
        ...ARAZI_SIRASI.map((id) => ({
          id,
          simge: ARAZI_ADLARI[id].simge,
          ad: cag === "Sanayi Devrimi" ? ARAZI_ADLARI[id].sanayi : ARAZI_ADLARI[id].orta,
          aciklama: { tr: "Savaşı bu arazide vermeye çalışırsın.", en: "You try to fight on this ground." },
        })),
      ];
    }
    case "rol":
      return ROL_SIRASI.map((id) => ({ id, ad: ROL_TANIMLARI[id].ad, aciklama: ROL_TANIMLARI[id].aciklama }));
    case "inisiyatif":
      return [
        { id: "saldiri", simge: "⚔️", ad: { tr: "Saldırı", en: "Attack" }, aciklama: { tr: "Saldırı gücün belirleyici olur.", en: "Your attack strength decides." } },
        { id: "savunma", simge: "🛡️", ad: { tr: "Savunma", en: "Defence" }, aciklama: { tr: "Savunma gücün belirleyici olur.", en: "Your defence strength decides." } },
      ];
    case "ikmal":
      return IKMAL_SIRASI.map((id) => ({ id, ad: IKMAL_TANIMLARI[id].ad, aciklama: IKMAL_TANIMLARI[id].aciklama }));
    case "esir":
      return [
        { id: "idam", simge: "☠️", ad: { tr: "İdam", en: "Execute" }, aciklama: { tr: "Ahlak ↓, moral −3.", en: "Morality ↓, morale −3." } },
        { id: "serbest", simge: "🕊️", ad: { tr: "Serbest bırak", en: "Release" }, aciklama: { tr: "Ahlak ↑, şöhret ↑, moral +3; bazen fidye.", en: "Morality ↑, renown ↑, morale +3; sometimes a ransom." } },
        { id: "sat", simge: "💰", ad: { tr: "Sat", en: "Sell" }, aciklama: { tr: "Para kazanırsın, ahlak ↓.", en: "You earn coin, morality ↓." } },
      ];
    default:
      return [];
  }
}

export function savasKarariDurumu(state: CharacterState, bg?: IsletmeBaglami): SavasKarariDurumu | null {
  const b = state.isletme?.birlik;
  const k = savasKarariHazirla(state);
  if (!b || !k || k.adim >= k.adimlar.length) return null;
  const adim = k.adimlar[k.adim];
  const bas = ADIM_BASLIKLARI[adim];
  const kalan = k.adimlar.slice(k.adim);
  const grup: SavasKarariDurumu["grup"] = kalan.some((x) => x === "seferberlik" || x === "emir" || x === "ikmal")
    ? "plan"
    : kalan.some((x) => x === "arazi" || x === "rol" || x === "inisiyatif")
      ? "gun"
      : "esir";
  return {
    adim,
    sira: k.adim + 1,
    toplam: k.adimlar.length,
    baslik: bas.baslik,
    aciklama: bas.aciklama,
    secenekler: adimSecenekleri(state, adim),
    adimlar: kalan.map((a) => ({ adim: a, baslik: ADIM_BASLIKLARI[a].baslik, aciklama: ADIM_BASLIKLARI[a].aciklama, secenekler: adimSecenekleri(state, a) })),
    grup,
    kiyas: grup === "gun" && bg ? savasKiyasiHesapla(state, bg) : null,
    bilgi: { arazi: b.savas?.arazi ?? null, dusmanTur: b.savas?.dusman_tur ?? null, yil: state.yil },
    sahne: grup === "gun" && k.an ? { an: savasAniGorunumu(k.an)!, arazi: k.arazi ?? k.arazi_zar ?? null, inisiyatif: k.inisiyatif_zorunlu, baskin: !!k.baskin } : null,
  };
}

/** Savaş sürerken ikmali Ordu ekranından değiştirir (ücretsiz; savaş planındaki ilk seçimden sonra). Pencere açmaz. */
export function ikmalDegistir(state: CharacterState, id: string, bg: IsletmeBaglami): BirlikIkmal {
  const b = birlikAl(state);
  if (!state.ulke.savasta || !b.savas) throw new Error("İkmal yalnız savaş sürerken değiştirilir.");
  if (!b.savas.ikmal) throw new Error("Önce savaş planını tamamla.");
  if (!IKMAL_SIRASI.includes(id as BirlikIkmal)) throw new Error("Geçersiz ikmal seçimi.");
  b.savas.ikmal = id as BirlikIkmal;
  birlikSenkron(state, bg.enflasyon);
  return b.savas.ikmal;
}

/** Sıradaki savaş kararı adımını işler. Turu tüketmez. */
export function savasKarariVer(state: CharacterState, secim: string, bg: IsletmeBaglami, anSecim?: number): void {
  const b = birlikAl(state);
  const k = savasKarariHazirla(state);
  if (!k || k.adim >= k.adimlar.length) throw new Error("Şu an verilecek bir savaş kararı yok.");
  const adim = k.adimlar[k.adim];
  const gecerli = adimSecenekleri(state, adim).map((s) => s.id);
  if (!gecerli.includes(secim)) throw new Error("Geçersiz seçim.");
  if (adim === "seferberlik") {
    k.seferberlik = secim as BirlikSeferberlik;
    seferberlikUygula(state, secim as BirlikSeferberlik, bg);
  } else if (adim === "emir") {
    const sv = b.savas ?? savasBaslat(state);
    sv.emir = secim;
  } else if (adim === "ikmal") {
    const sv = b.savas ?? savasBaslat(state);
    sv.ikmal = secim as BirlikIkmal;
    k.ikmal = secim as BirlikIkmal;
  } else if (adim === "esir") {
    const sv = b.savas ?? savasBaslat(state);
    sv.esir_karari = secim as BirlikEsirKarari;
    sv.esir_bekliyor = false;
    k.esir = secim as BirlikEsirKarari;
  } else if (adim === "arazi") k.arazi = secim === "rastgele" ? null : (secim as BirlikArazi);
  else if (adim === "rol") k.rol = secim as BirlikRol;
  else if (adim === "inisiyatif") k.inisiyatif = secim as "saldiri" | "savunma";
  if (anSecim === 0 || anSecim === 1) k.an_secim = anSecim;
  k.adim += 1;
  // Savaş Günü penceresi tamamlanınca karar savaşı HEMEN çözülür (Savaş Sonucu ekranı için sonuç `savasGunuSonucuAl` ile alınır).
  if (k.adim >= k.adimlar.length && b.savas && b.savas.sonuc == null && (b.savas.yil_sayac ?? 0) + 1 === SAVAS_KARAR_YILI && k.adimlar.some((a) => a === "rol")) {
    savasGunuCoz(state, b, bg);
  }
  birlikSenkron(state, bg.enflasyon);
}

/** Çözülmüş ama henüz gösterilmemiş Savaş Günü sonucunu bir kez verir. */
export function savasGunuSonucuAl(state: CharacterState): SavasGunuSonucu | null {
  const sv = state.isletme?.birlik?.savas;
  if (!sv?.gun_sonucu || sv.gun_gosterildi || sv.gun_cozuldu_yil !== state.yil) return null;
  sv.gun_gosterildi = true;
  return sv.gun_sonucu;
}

// ── Olay etkileri ve eski ordu kancaları ────────────────────────────────────
/** Savaş kategorili seçimin kaybı (eski orduKaybiUygula yerine): er ölür, kimseye geçmez. */
export function birlikKaybiUygula(state: CharacterState, basarili: boolean): number {
  const b = state.isletme?.birlik;
  if (!b || state.meslek !== "Asker") return 0;
  const er = erSayisi(state);
  if (er <= 5) return 0;
  const yuzde = (basarili ? 0.03 : 0.1) * (state.ulke.savasta ? 1 : 0.2) * (0.5 + Math.random());
  const kayip = Math.min(er - 5, olasilikliYuvarla(er * yuzde * kayipCarpani(state)));
  const cikan = kaliteCikar(b, kayip);
  state.meslek_musteri = er - cikan;
  birlikSenkron(state);
  return cikan;
}

/** Seçim sonucundaki Asker'e özel alanlar: er, esir, moral, zar bonusu, erzak, eski teçhizat artışı. */
export function birlikOlayEtkisiUygula(state: CharacterState, etki: SonucEtkisi, bg: IsletmeBaglami): void {
  const b = state.isletme?.birlik;
  if (!b || state.meslek !== "Asker") return;
  if (etki.er_degisim) {
    if (etki.er_degisim > 0) yeniErEkle(state, etki.er_degisim, bg, { bedava: true });
    else {
      const c = kaliteCikar(b, Math.min(erSayisi(state) - 5, Math.round(-etki.er_degisim)));
      state.meslek_musteri = erSayisi(state) - c;
    }
  }
  if (etki.esir_ekle && etki.esir_ekle > 0) {
    const yetkili = rutbeIndeksi(state) + 1 >= ESIR_YETKI_RUTBE;
    const karar = yetkili ? b.savas?.esir_karari ?? b.savas_karari?.esir ?? "karma" : "karma";
    if (yetkili && b.savas && !b.savas.esir_karari) b.savas.esir_bekliyor = true; // ilk esir: karar bir kez sorulacak
    const sonuc = esirleriIsle(state, b, Math.round(etki.esir_ekle), karar, bg);
    state.para = r2(state.para + sonuc.para);
  }
  if (etki.moral_degisim) b.moral = clamp(b.moral + etki.moral_degisim, 0, 100);
  // SEFER (v72): kabul → ödenek + gönüllüler; sonuç → zafer/yenilgi (ganimet, kayıp); işgal → ek ganimet (+ kale).
  if (etki.sefer_kabul) seferKabulUygula(state, b, bg, etki.etiket_ekle);
  if (etki.sefer_sonuc) seferSonucuUygula(state, b, bg, etki.sefer_sonuc);
  if (etki.sefer_isgal) seferIsgalUygula(state, b, bg);
  if (etki.savas_zar_bonusu) b.zar_bonusu += etki.savas_zar_bonusu;
  if (etki.erzak_degisim) b.erzak_oran = clamp(b.erzak_oran + etki.erzak_degisim, 0, 1);
  if (etki.ordu_techizat_artis) {
    // Eski "teçhizat" ödülü: erlerin yarısı kadarı bir kalite yukarı çıkar (bedava).
    let n = Math.round(erSayisi(state) * 0.5 * clamp(etki.ordu_techizat_artis / 20, 0, 1));
    for (const q of ["orta", "dusuk"] as BirlikKalite[]) {
      const hedef: BirlikKalite = q === "dusuk" ? "orta" : "yuksek";
      const al = Math.min(n, b.kalite[q]);
      b.kalite[q] -= al;
      b.kalite[hedef] += al;
      n -= al;
      if (n <= 0) break;
    }
  }
  birlikSenkron(state, bg.enflasyon);
}

/** Ganimeti saklama (karanlık iş): kullanılabilir mi? Hata metni ya da null. */
export function ganimetSaklamaEngeli(state: CharacterState): string | null {
  if (state.meslek !== "Asker") return "Geçersiz iş.";
  if (rutbeIndeksi(state) + 1 < 3) return "Bu işi ancak üçüncü rütbeden itibaren yapabilirsin.";
  if ((state.isletme?.son_dokum?.birlik?.erPayi ?? 0) <= 0) return "Geçen yıl askerlere ayrılan bir ganimet payı yok.";
  return null;
}
export function ganimetSaklamaKazanci(state: CharacterState): number {
  return r2((state.isletme?.son_dokum?.birlik?.erPayi ?? 0) * 0.9);
}
export function ganimetSaklamaCezasi(state: CharacterState): number {
  return r2((state.isletme?.son_dokum?.birlik?.erPayi ?? 0) * 2);
}

// ── Görünüm (arayüz için) ───────────────────────────────────────────────────
export const GUC_ETIKETLERI: Record<string, { tr: string; en: string }> = {
  moral: { tr: "Moral", en: "Morale" },
  talim: { tr: "Talim / Tecrübe", en: "Drill / Experience" },
  doktrin: { tr: "Doktrin", en: "Doctrine" },
  doktrin_saldiri: { tr: "Doktrin (saldırı)", en: "Doctrine (attack)" },
  doktrin_savunma: { tr: "Doktrin (savunma)", en: "Doctrine (defence)" },
  yol: { tr: "Yol dalı", en: "Career path" },
  harp: { tr: "Harp subayı", en: "War officer" },
  taarruz_subay: { tr: "Taarruz komutanı", en: "Assault commander" },
  savunma_subay: { tr: "Savunma komutanı", en: "Defence commander" },
  erzak: { tr: "Erzak", en: "Supplies" },
  odenmeyen_maas: { tr: "Ödenmeyen maaş", en: "Unpaid wages" },
  odenmeyen_erzak: { tr: "Erzak karşılanamadı", en: "Supplies unpaid" },
  arazi: { tr: "Arazi", en: "Terrain" },
  kusatma: { tr: "Kuşatma", en: "Siege" },
  karsi_tur: { tr: "Düşman birliğine karşılık", en: "Counter to enemy troops" },
  senaryo: { tr: "Senaryo", en: "Scenario" },
};

export interface BirlikGorunumu {
  er: number;
  limit: { komuta: number; kisla: number; kislaKademe: number; seferberlik: boolean; tavan: number; asim: number };
  /** Tedavi gören yaralılar (görev ve savaşa katılamaz), yıllık iyileşen sayısı ve iyileşme süresi (yıl). */
  yarali: { sayi: number; saglam: number; yillikIyilesme: number; sureYil: number };
  guc: {
    ham: number;
    kalite: { dusuk: number; orta: number; yuksek: number };
    kaliteCarpani: { dusuk: number; orta: number; yuksek: number };
    piyadePayi: number;
    saldiriCarpani: number;
    savunmaCarpani: number;
    bonuslar: { kod: string; ad: { tr: string; en: string }; yuzde: number; taraf: string }[];
    saldiri: number;
    savunma: number;
    toplam: number;
  };
  /** Asker rütbesi (v67 Madde 7): sıradaki kademe için askerî güç şartı ve yıllık kariyer puanı (pazar yok). */
  rutbe: { gucSarti: { seviye: number; gerekli: number; mevcut: number; karsilaniyor: boolean } | null; yillikKariyerPuani: number };
  kalite: {
    sayilar: { dusuk: number; orta: number; yuksek: number };
    hedef: BirlikKalite;
    kilitKalanYil: number;
    ad: { tr: string; en: string };
    adlar: Record<BirlikKalite, { tr: string; en: string }>;
    techizat: { tr: string; en: string };
    seviyeler: { id: BirlikKalite; carpan: number; bakim: number; bakimToplam: number; moral: number; talim: number }[];
  };
  birlik: {
    seciliTurler: BirlikTur[];
    turPayi: number;
    kilitKalanYil: number;
    toplamPay: number;
    /** Rütbeye göre açık tutulabilecek özel birlik sayısı. */
    limit: number;
    turler: {
      id: BirlikTur;
      simge: string;
      ad: { tr: string; en: string };
      saldiri: number;
      savunma: number;
      ucret: number;
      /** Birliğin her eri için yıllık ek bakım (enflasyonlu TUTAR; yüzde değil). */
      bakim: number;
      arti: { tr: string; en: string };
      eksi: { tr: string; en: string };
      /** Güçlü ve zayıf olduğu araziler (yalnız adlar; sayılar güç dökümünde). */
      guclu: { tr: string; en: string }[];
      zayif: { tr: string; en: string }[];
      secili: boolean;
    }[];
    /** Kuşatma birimi oyunda şimdilik gizli (false). */
    kusatmaAcik: boolean;
    kusatma: { seviye: number; ad: { tr: string; en: string }; bonuslar: number[]; fiyatlar: number[] };
  };
  talim: {
    seviye: number;
    politika: BirlikTalim;
    gucYuzde: number;
    kayipYuzde: number;
    /** Yıl sonunda talimin kesin değişimi (yeni erlerin seyreltmesi dahil; rastgele olaylar hariç). */
    gelecek: number;
    /** Talim Alanı'nın belirlediği talim üst limiti ve binanın kademesi (0 = bina yok). */
    limit: number;
    alanKademe: number;
    politikalar: { id: BirlikTalim; ad: { tr: string; en: string }; delta: number; masraf: number; moral: number; arti: { tr: string; en: string }[]; eksi: { tr: string; en: string }[] }[];
  };
  politikalar: {
    ganimetPayi: { secili: BirlikGanimetPayi; kilitKalanYil: number; secenekler: { id: BirlikGanimetPayi; ad: { tr: string; en: string }; oran: number; moral: number; arti: { tr: string; en: string }[]; eksi: { tr: string; en: string }[] }[] };
  };
  /** `gelecek`: yıl sonunda moralin kesin değişimi (rastgele olaylar hariç; kararlarla anında değişir). */
  moral: { deger: number; gucYuzde: number; gelecek: number };
  gorevler: {
    slot: { kullanilan: number; toplam: number };
    secili: string[];
    katalog: { id: string; simge: string; ad: { tr: string; en: string }; aciklama: { tr: string; en: string }; minGuc: number; erBasi: number; risk: number; yalnizSavas: boolean; kullanilabilir: boolean; aktif: boolean; erPayi: number; gelir: number; ganimet: number; bonuslar: { kod: "moral" | "sohret" | "otorite" | "ahlak" | "ganimet"; yon: 1 | -1 }[] }[];
  };
  doktrin: {
    secilen: { id: string; simge: string; ad: { tr: string; en: string }; seviye: number; kaynak: string; acimasiz: boolean; etki: Record<string, number> }[];
    bekleyen: { seviye: number; yol: string | null; secenekler: { id: string; simge: string; ad: { tr: string; en: string }; kaynak: string; acimasiz: boolean; etki: Record<string, number> }[] } | null;
  };
  savas: {
    aktif: boolean;
    arazi: BirlikArazi | null;
    araziAd: { tr: string; en: string } | null;
    dusmanTur: string | null;
    seferberlik: BirlikSeferberlik | null;
    kanatZafer: number;
    kanatYenilgi: number;
    kararBekliyor: boolean;
    araziIhtimali: number;
    kiyas: SavasKiyasi;
    /** Savaş planı özeti (savaş boyu geçerli seçimler) — orta ekran şeridi ve Ordu savaş kartı için. */
    plan: {
      yil: number;
      toplamYil: number;
      seferberlik: { ad: { tr: string; en: string }; aciklama: { tr: string; en: string } } | null;
      ikmal: { id: BirlikIkmal; ad: { tr: string; en: string }; aciklama: { tr: string; en: string } } | null;
      ikmalSecenekleri: { id: BirlikIkmal; ad: { tr: string; en: string }; aciklama: { tr: string; en: string } }[];
    } | null;
  };
  /** Ele geçirilen kale sayısı, savaşta geçerli komutan emri ve kiralık ordu durumu. */
  kale: number;
  emir: { ad: { tr: string; en: string }; simge: string; aciklama: { tr: string; en: string } } | null;
  kiralik: { aktif: boolean; er: number; ucret: number; mumkun: boolean; seviyeler: ReturnType<typeof kiralikOnizleme>[] };
  hesap: {
    /** Maaşın çağ+ülkeye göre adı; savaşta da aynı ad kullanılır. */
    soldAdi: { tr: string; en: string };
    savasOdenegiMi: boolean;
    kaleGeliri: number;
    kiralikMasrafi: number;
    yagmaBrut: number;
    sold: number;
    erBasiGelir: number;
    gorevGeliri: number;
    ganimetNet: number;
    devletPayi: number;
    erPayi: number;
    toplamGelir: number;
    erMasrafi: number;
    erzak: number;
    kislaBakim: number;
    /** Özel birlik bakımı: birlikteki er sayısı × birliğin er başı sabit bakımı (yıllık, enflasyonlu). */
    birlikBakim: number;
    techizatBakim: number;
    yaraliGideri: number;
    limitAsimGideri: number;
    kusatmaBakim: number;
    talimMasrafi: number;
    toplamGider: number;
    net: number;
    /** Bir barış çatışması (haydut/sınır) zaferinde oyuncuya kalacak tahmini ganimet (askerî güçle orantılı). */
    barisGanimetTahmini: number;
    /** Çatışma zaferinde ganimetin toplamı (brüt), askerlere giden pay (tutar) ve oranı (%) — Ordu bütçesindeki bilgi satırı (v67 Madde 8). */
    barisGanimetBrut: number;
    barisGanimetErPayi: number;
    barisGanimetPayOrani: number;
  };
  yol: string | null;
}

/** Karar savaşının kıyas özeti: düşmanın tahmini güç aralığı (±%6,5; Keşif ile ±%2,5'e kadar) ile senin saldırı/savunma gücün (güncel arazide). */
export interface SavasKiyasi {
  /** Aralıklar [alt, üst]: gerçek değer savaş başında bu aralıkta çekilmiştir. */
  dusman: { guc: [number, number]; saldiri: [number, number]; savunma: [number, number] };
  oyuncu: { saldiri: number; savunma: number };
  /** Son karar savaşının dökümü (kıyaslanan güçler ve iki zar, %). */
  son: NonNullable<BirlikSavasDurumu["son_catisma"]> | null;
  /** Zafer serisi: düşman seni tanıyor, bu sefer hazırlıklı (sayı gösterilmez). */
  hazirlikli?: boolean;
}

export function savasKiyasiHesapla(state: CharacterState, bg: IsletmeBaglami): SavasKiyasi {
  const b = birlikAl(state);
  const sv = b.savas;
  const ref = dusmanGucuHesapla(state.yas, "savas");
  const tur = sv?.dusman_tur ?? "karma";
  const arazi = sv?.arazi ?? null;
  const taraf = dusmanSavasTaraflari(tur, arazi); // dağılım × arazi; zayıf taraf güçlü tarafın en az %60'ı
  const araziC = ((arazi ? dusmanAraziCarpani(arazi, tur, "saldiri") : 1) + (arazi ? dusmanAraziCarpani(arazi, tur, "savunma") : 1)) / 2;
  // Keşif subayı tahmin aralığını daraltır (±%6,5 → ±%5,5…%2,5) ve aralığı gerçek değere ortalar; yoksa referans (× zafer serisi hazırlığı) ± %6,5.
  const kesifAralik = subayToplami(state).tahminAralik;
  const daralt = kesifAralik < TAHMIN_ARALIGI_TABAN && !!sv;
  const oran = (sv?.dusman_orani ?? 1) * (sv?.hazirlik ?? 1);
  const hazir = sv?.hazirlik ?? 1;
  const aralik = (taban: number): [number, number] =>
    daralt ? [Math.round(taban * oran * (1 - kesifAralik)), Math.round(taban * oran * (1 + kesifAralik))] : [Math.round(taban * hazir * (1 - TAHMIN_ARALIGI_TABAN)), Math.round(taban * hazir * (1 + TAHMIN_ARALIGI_TABAN))];
  const d = gucHesapla(state, { enflasyon: bg.enflasyon, ...(sv && arazi ? { savas: { arazi, dusmanTur: tur, inisiyatif: "savunma" as const } } : {}) });
  return {
    dusman: { guc: aralik(ref * araziC), saldiri: aralik(ref * taraf.saldiri), savunma: aralik(ref * taraf.savunma) },
    oyuncu: { saldiri: Math.round(d.saldiri), savunma: Math.round(d.savunma) },
    son: sv?.son_catisma ?? null,
    hazirlikli: hazir > 1,
  };
}

/** Sefer savaşı kıyası (v72): senin gücün, düşmanın TAHMİNİ güç aralığı ve zafer ihtimali (aralık). Zafer şansı = taban %55 + güç farkı puanı (±20). */
export interface SeferKiyasi {
  oyuncuGuc: number;
  /** Düşmanın tahmini gücü [alt, üst] (±%6,5; Keşif subayıyla gerçek değere ortalanır, ±%2,5'e kadar daralır). */
  dusman: [number, number];
  /** Zafer ihtimali (%), [alt, üst] — düşmanın üst/alt tahminiyle hesaplanır. */
  zaferSansi: [number, number];
  /** Gerçek (zarda kullanılan) zafer ihtimali, %. */
  sans: number;
  /** Güç farkından gelen puan (gerçek düşman gücüne göre, −20…+20). */
  bonusPuan: number;
  taban: number;
}
const seferBonus = (guc: number, dusman: number) => clamp((guc / Math.max(1e-6, dusman) - 1) * SEFER_GUC_BONUS_KATSAYI, -SEFER_GUC_BONUS_MAKS, SEFER_GUC_BONUS_MAKS);
export function seferKiyasiHesapla(state: CharacterState, bg: IsletmeBaglami): SeferKiyasi | null {
  const b = state.isletme?.birlik;
  if (!b || state.meslek !== "Asker") return null;
  const guc = gucHesapla(state, { enflasyon: bg.enflasyon }).guc;
  const ref = dusmanGucuHesapla(state.yas, "savas");
  const gercek = ref * (b.sefer?.dusman_orani ?? 1);
  const kesif = subayToplami(state).tahminAralik;
  const yay = Math.min(kesif, TAHMIN_ARALIGI_TABAN);
  const merkez = kesif < TAHMIN_ARALIGI_TABAN ? gercek : ref;
  const dAlt = merkez * (1 - yay);
  const dUst = merkez * (1 + yay);
  const sansOf = (d: number) => Math.round(clamp(SEFER_BAZ_ZAFER_SANSI + seferBonus(guc, d), 5, 95));
  const bonusPuan = Math.round(seferBonus(guc, gercek) * 10) / 10;
  return {
    oyuncuGuc: Math.round(guc),
    dusman: [Math.round(dAlt), Math.round(dUst)],
    zaferSansi: [sansOf(dUst), sansOf(dAlt)],
    sans: sansOf(gercek),
    bonusPuan,
    taban: SEFER_BAZ_ZAFER_SANSI,
  };
}

/** Görev kartı rozetleri: yönler (sayı yok). */
function gorevBonuslari(g: { moral?: number; sohret?: number; otorite?: number; ahlak?: number; ganimet: number }): BirlikGorunumu["gorevler"]["katalog"][number]["bonuslar"] {
  const r: BirlikGorunumu["gorevler"]["katalog"][number]["bonuslar"] = [];
  const ekle = (kod: "moral" | "sohret" | "otorite" | "ahlak" | "ganimet", v: number | undefined) => {
    if (v) r.push({ kod, yon: v > 0 ? 1 : -1 });
  };
  ekle("moral", g.moral);
  ekle("sohret", g.sohret);
  ekle("otorite", g.otorite);
  ekle("ahlak", g.ahlak);
  ekle("ganimet", g.ganimet);
  return r;
}

export function birlikGorunumuHesapla(state: CharacterState, bg: IsletmeBaglami): BirlikGorunumu {
  const b = birlikAl(state);
  const cag = state.cag;
  const h: BirlikHesabi = birlikHesapla(state, bg);
  const d: GucDokumu = gucHesapla(state, { enflasyon: bg.enflasyon });
  const er = erSayisi(state);
  const paylar = turPaylari(b);
  const gp = gorevPaylari(state);
  const bonuslar = d.bonuslar.map((x) => ({
    kod: x.kod,
    ad: GUC_ETIKETLERI[x.kod] ?? { tr: x.kod, en: x.kod },
    yuzde: Math.round(x.deger * 1000) / 10,
    taraf: x.taraf,
  }));
  const yol = yolDali(state);
  const beklenenSeviye = doktrinBekleyenSeviye(state);
  const secilenDoktrin = b.doktrinler
    .map((id) => doktrinGetir(id))
    .filter((x): x is NonNullable<typeof x> => !!x)
    .map((x) => ({ id: x.id, simge: x.simge, ad: x.ad, seviye: x.seviye, kaynak: x.kaynak, acimasiz: x.acimasiz, etki: x.etki as Record<string, number> }));
  const k = state.ulke.savasta ? savasKarariHazirla(state) : null;
  const gelecek = gelecekYilDegisimi(state, bg);
  return {
    er,
    limit: { komuta: komutaLimiti(state), kisla: kislaLimiti(state), kislaKademe: kislaKademesi(state), seferberlik: !!b.savas?.seferberlik, tavan: ER_TAVANI, asim: limitAsimEri(state) },
    yarali: { sayi: yaraliSayisi(state), saglam: er - yaraliSayisi(state), yillikIyilesme: Math.min(yaraliSayisi(state), Math.max(0, Math.round(b.yarali_hizi ?? 0))), sureYil: yaraliIyilesmeSuresi(state) },
    guc: {
      ham: Math.round(d.ham * 10) / 10,
      kalite: { ...b.kalite },
      kaliteCarpani: { ...KALITE_CARPANI },
      piyadePayi: Math.round(d.piyadePayi * 1000) / 1000,
      saldiriCarpani: Math.round(d.saldiriCarpani * 1000) / 1000,
      savunmaCarpani: Math.round(d.savunmaCarpani * 1000) / 1000,
      bonuslar,
      saldiri: Math.round(d.saldiri),
      savunma: Math.round(d.savunma),
      toplam: Math.round(d.guc),
    },
    rutbe: {
      gucSarti: (() => {
        const sonraki = (state.rutbe_seviye ?? 1) + 1;
        const gerekli = rutbeGucEsigi(state.meslek, sonraki);
        if (gerekli === undefined || sonraki > 5) return null;
        const mevcut = Math.round(d.guc);
        return { seviye: sonraki, gerekli, mevcut, karsilaniyor: mevcut >= gerekli };
      })(),
      yillikKariyerPuani: Math.round(yillikKariyerPuaniHesapla(state) * 10) / 10,
    },
    kalite: {
      sayilar: { ...b.kalite },
      hedef: b.hedef_kalite,
      kilitKalanYil: kilitKalan(state, b.kalite_kilit_bitis),
      ad: kaliteAdlari(cag)[b.hedef_kalite],
      adlar: kaliteAdlari(cag),
      techizat: techizatAdi(cag),
      seviyeler: KALITE_SIRASI.map((id) => ({
        id,
        carpan: KALITE_CARPANI[id],
        bakim: r2(KALITE_BAKIM[id] * bg.giderEnflasyon),
        bakimToplam: r2(KALITE_BAKIM[id] * er * bg.giderEnflasyon),
        moral: KALITE_MORAL[id],
        talim: KALITE_TALIM_CARPANI[id],
      })),
    },
    birlik: {
      seciliTurler: [...b.birlik_turler],
      turPayi: TUR_PAYI,
      kilitKalanYil: kilitKalan(state, b.birlik_kilit_bitis),
      toplamPay: Object.values(paylar).reduce((t, x) => t + (x ?? 0), 0),
      limit: OZEL_BIRLIK_LIMITI[Math.min(rutbeIndeksi(state), OZEL_BIRLIK_LIMITI.length - 1)],
      turler: TUR_SIRASI.map((id) => ({
        id,
        simge: TUR_TANIMLARI[id].simge,
        ad: turAdi(id, cag),
        saldiri: TUR_TANIMLARI[id].saldiri,
        savunma: TUR_TANIMLARI[id].savunma,
        ucret: r2(TUR_TANIMLARI[id].ucret * bg.giderEnflasyon),
        bakim: r2(TUR_TANIMLARI[id].bakimEriBasi * bg.giderEnflasyon),
        arti: TUR_TANIMLARI[id].arti,
        eksi: TUR_TANIMLARI[id].eksi,
        guclu: turGucluZayif(id).guclu.map((a) => araziAdiMetin(a, cag)),
        zayif: turGucluZayif(id).zayif.map((a) => araziAdiMetin(a, cag)),
        secili: id in paylar,
      })),
      kusatmaAcik: KUSATMA_ACIK,
      kusatma: { seviye: b.kusatma_seviye, ad: kusatmaAdi(cag), bonuslar: KUSATMA_SALDIRI_BONUSU, fiyatlar: KUSATMA_ER_FIYATI.map((x) => r2(x * er * bg.giderEnflasyon)) },
    },
    talim: {
      seviye: Math.round(b.talim * 10) / 10,
      politika: b.talim_politikasi,
      gucYuzde: Math.round(talimGucEtkisi(etkinTalim(state)) * 1000) / 10,
      kayipYuzde: Math.round(talimKayipEtkisi(etkinTalim(state)) * 1000) / 10,
      gelecek: gelecek.talim,
      limit: talimUstLimit(state),
      alanKademe: talimKademesi(state),
      politikalar: TALIM_SIRASI.map((id) => ({
        id, ad: TALIM_TANIMLARI[id].ad, delta: TALIM_TANIMLARI[id].delta, masraf: r2(TALIM_TANIMLARI[id].masraf * er * bg.giderEnflasyon), moral: TALIM_TANIMLARI[id].moral, ...talimArtiEksi(id),
      })),
    },
    politikalar: {
      ganimetPayi: {
        secili: b.ganimet_payi,
        kilitKalanYil: kilitKalan(state, b.ganimet_kilit_bitis ?? null),
        secenekler: GANIMET_SIRASI.map((id) => ({ id, ad: GANIMET_PAYI_TANIMLARI[id].ad, oran: ganimetPayOrani(id, rutbeIndeksi(state)), moral: GANIMET_PAYI_TANIMLARI[id].moral, ...ganimetArtiEksi(id, rutbeIndeksi(state)) })),
      },
    },
    moral: { deger: Math.round(b.moral), gucYuzde: Math.round(moralGucEtkisi(b.moral) * 100), gelecek: gelecek.moral },
    gorevler: {
      slot: { kullanilan: gp.length, toplam: gorevSlotSayisi(state) },
      secili: [...b.gorevler],
      katalog: GOREVLER.map((g) => {
        const pay = gp.find((x) => x.gorev.id === g.id);
        const hs = h.gorevler.find((x) => x.id === g.id);
        return {
          id: g.id, simge: g.simge, ad: gorevAdi(g, cag), aciklama: g.aciklama, minGuc: g.minGuc, erBasi: r2(g.erBasi * gorevErOrani(pay?.er ?? erSayisi(state)) * bg.enflasyon),
          risk: gorevRiski(g), yalnizSavas: g.yalnizSavas, kullanilabilir: !g.yalnizSavas || !!state.ulke.savasta, aktif: !!pay?.aktif,
          erPayi: pay?.er ?? 0, gelir: r2(hs?.gelir ?? 0), ganimet: r2(hs?.ganimet ?? 0), bonuslar: gorevBonuslari(g),
        };
      }),
    },
    doktrin: {
      secilen: secilenDoktrin,
      bekleyen: beklenenSeviye
        ? {
            seviye: beklenenSeviye,
            yol,
            secenekler: doktrinSecenekleri(beklenenSeviye, yol).map((x) => ({ id: x.id, simge: x.simge, ad: x.ad, kaynak: x.kaynak, acimasiz: x.acimasiz, etki: x.etki as Record<string, number> })),
          }
        : null,
    },
    savas: {
      aktif: !!state.ulke.savasta,
      arazi: b.savas?.arazi ?? null,
      araziAd: b.savas ? (cag === "Sanayi Devrimi" ? ARAZI_ADLARI[b.savas.arazi].sanayi : ARAZI_ADLARI[b.savas.arazi].orta) : null,
      dusmanTur: b.savas?.dusman_tur ?? null,
      seferberlik: b.savas?.seferberlik ?? null,
      kanatZafer: b.savas?.kanat_zafer ?? 0,
      kanatYenilgi: b.savas?.kanat_yenilgi ?? 0,
      kararBekliyor: !!k && k.adim < k.adimlar.length,
      araziIhtimali: Math.round(araziIhtimali(state) * 100),
      kiyas: savasKiyasiHesapla(state, bg),
      plan:
        state.ulke.savasta && b.savas
          ? {
              yil: Math.min(SAVAS_SURE[1], (b.savas.yil_sayac ?? 0) + 1),
              toplamYil: SAVAS_SURE[1],
              seferberlik: b.savas.seferberlik ? { ad: SEFERBERLIK_TANIMLARI[b.savas.seferberlik].ad, aciklama: SEFERBERLIK_TANIMLARI[b.savas.seferberlik].aciklama } : null,
              ikmal: b.savas.ikmal ? { id: b.savas.ikmal, ad: IKMAL_TANIMLARI[b.savas.ikmal].ad, aciklama: IKMAL_TANIMLARI[b.savas.ikmal].aciklama } : null,
              ikmalSecenekleri: IKMAL_SIRASI.map((i) => ({ id: i, ad: IKMAL_TANIMLARI[i].ad, aciklama: IKMAL_TANIMLARI[i].aciklama })),
            }
          : null,
    },
    kale: b.kale,
    emir: (() => {
      const e = state.ulke.savasta ? emirGetir(b.savas?.emir) : undefined;
      return e ? { ad: e.ad, simge: e.simge, aciklama: e.aciklama } : null;
    })(),
    kiralik: {
      aktif: (b.savas?.kiralik_er ?? 0) > 0,
      er: b.savas?.kiralik_er ?? 0,
      ucret: r2(Math.round(er * KIRALIK_SEVIYELERI.kucuk.oran) * KIRALIK_PESIN * bg.giderEnflasyon),
      mumkun: !!state.ulke.savasta && (b.savas?.kiralik_er ?? 0) === 0 && Math.round(er * KIRALIK_SEVIYELERI.kucuk.oran) > 0,
      seviyeler: state.ulke.savasta && (b.savas?.kiralik_er ?? 0) === 0 ? KIRALIK_SIRASI.map((sv) => kiralikOnizleme(state, bg, sv)) : [],
    },
    hesap: {
      soldAdi: maasAdi(state.cag, state.bolge),
      savasOdenegiMi: !!state.ulke.savasta,
      kaleGeliri: r2(h.kaleGeliri),
      kiralikMasrafi: r2(h.kiralikMasrafi),
      yagmaBrut: r2(h.yagmaBrut),
      sold: r2(h.sold), erBasiGelir: r2(h.erBasiGelir), gorevGeliri: r2(h.gorevGeliri), ganimetNet: r2(h.ganimetNet), devletPayi: r2(h.devletPayi), erPayi: r2(h.erPayi),
      toplamGelir: r2(h.toplamGelir), erMasrafi: r2(h.erMasrafi), erzak: r2(h.erzak), kislaBakim: r2(h.kislaBakim), birlikBakim: r2(h.birlikBakim),
      techizatBakim: r2(h.techizatBakim), yaraliGideri: r2(h.yaraliGideri), limitAsimGideri: r2(h.limitAsimGideri), kusatmaBakim: r2(h.kusatmaBakim), talimMasrafi: r2(h.talimMasrafi), toplamGider: r2(h.toplamGider), net: r2(h.net),
      // v71: haydut/sınır ganimetinden de asker payı düşülür (rütbeye göre oran).
      barisGanimetTahmini: r2(ganimetBrutTemel(d.guc, barisGanimetOrta(d.guc)) * bg.enflasyon * (1 - ganimetPayOrani(b.ganimet_payi, rutbeIndeksi(state)))),
      barisGanimetBrut: r2(ganimetBrutTemel(d.guc, barisGanimetOrta(d.guc)) * bg.enflasyon),
      barisGanimetErPayi: r2(ganimetBrutTemel(d.guc, barisGanimetOrta(d.guc)) * bg.enflasyon * ganimetPayOrani(b.ganimet_payi, rutbeIndeksi(state))),
      barisGanimetPayOrani: Math.round(ganimetPayOrani(b.ganimet_payi, rutbeIndeksi(state)) * 100),
    },
    yol,
  };
}

