import { techizatToplami } from "./techizat";
import { yatirimYillikMasrafi } from "./yatirimMasrafi";
import { aranmaMusteriKaybi, aranmaAhlakKaybi } from "../data/aranmaSabitleri";
import { yatkinlikMusteriBuyumesi } from "../data/meslekYatkinlik";
import { randomUUID } from "crypto";
import type {
  CharacterState,
  DonemEtkisi,
  EkipUyesi,
  IsletmeAday,
  IsletmeDokum,
  IsletmeDurumu,
  IsletmeFiyat,
  IsletmeHat,
  IsletmeRolTuru,
  IsletmeUyari,
} from "../types";
import {
  ADAY_TIP_ARALIKLARI,
  type AdayTaslagi,
  type HatTanimi,
  type IsletmeProfili,
  type UrunBonusu,
  type UrunKesimi,
  type YatirimEtkisi,
  hatTanimiGetir,
  isletmeProfiliGetir,
  rolAdiGetir,
} from "../data/meslekProfilleri";
import {
  ALIM_ORANI,
  aktifRakip,
  aktifRakipler,
  musteriSayisi,
  pazarPayiHesapla,
  rakipSaldiriKademesi,
  rastgeleSaldiriYili,
  ISLETME_GUVENLI_YIL,
  saldiriTuruSec,
  FIZIKSEL_SALDIRILAR,
  SALDIRI_HASARLARI,
  SALDIRI_TUR_AGIRLIKLARI,
  RAKIP_SALDIRI_ARALIK_YIL,
  RAKIP_SALDIRI_OTORITE_EKI_YIL,
  type SaldiriTuru,
  RAKIP_BUYUK_SALDIRI_ORANI,
  RAKIP_IKINCI_HASAR_CARPANI,
  SIZMA_HASAR_CARPANI,
  SIZMA_SADAKAT_KAYBI,
  sohretMusteriSayisi,
} from "../data/pazar";
import { pazarBuyumeVarsayilan, VEBA_TOPARLANMA_ORAN, VEBA_TOPARLANMA_YIL } from "../data/dunyaDonemleri";
import { musteriKaydir, musteriAktar, pazarOlcekle, piyasaCarpani, rakipGrubu } from "./piyasa";
import { cemaatBaslat, cemaatHazirla, cemaatBeklenenKar, cemaatHesapla, cemaatYilIsle, faaliyetSlotSayisi, gelmeAraligi, type CemaatHesabi } from "./cemaat";
import { BARIS_GANIMET_UST, HAZINE_KADEMELERI, ganimetBrutTemel, ganimetPayOrani, vergiKademeOrani } from "../data/birlik";
import { ogretiToplami } from "../data/ogretiler";
import { birlikBaslat, birlikHazirla, birlikHesapla, gorevSlotSayisi, kislaKademesi, rutbeIndeksi, subayLimiti } from "./birlik";
import { birlikYilIsle } from "./birlikYil";
import { rastgeleBirIsimSec } from "../data/npcIsimleri";
import { sehirCarpani } from "./sehir";

/**
 * Meslek işletmesi motoru (§45). Gelir = oyuncunun müşterisi (pazar payı × toplam pazar) ×
 * hat talebi × fiyat → satış; satış − alım − depo masrafı = brüt kâr; brüt kârdan vergi kesilir.
 * Çalışan maaşları mevcut ekip gideri olarak ayrıca düşer. Bu dosya bilerek stateManager'ı
 * içe aktarmaz (döngüsel bağımlılık olmasın); enflasyon/rütbe/çarpan gibi dış değerler
 * `IsletmeBaglami` ile dışarıdan gelir (stateManager.isletmeBaglami).
 */

export interface IsletmeBaglami {
  /** enflasyonCarpani(state): gelir/satış/bağış tarafı. */
  enflasyon: number;
  /** giderEnflasyonCarpani(state): alış, bakım, maaş, yatırım fiyatı (gelir enflasyonunun ×1,1'i). */
  giderEnflasyon: number;
  /**
   * Kalıcı satış/bağış çarpanı (v10): olay `maas_carpani` etiketi × geçici durumlar (veba tedbiri vb.) × eş desteği.
   * Tüccar/Zanaatkâr'da SATIŞ (talep), Din Adamı'nda BAĞIŞ çarpanıdır. Rütbe fiyat primi, yatkınlık maaşı ve
   * aranma gölgesi artık buraya girmez.
   */
  satisCarpani: number;
}

// ── Sayılar (simülasyonla ayarlanır; bkz. scripts/simulateIsletme.ts) ───────
/** Depo kademeleri (0..4): kapasite, çürüme oranı, sabit yıllık bakım (enflasyonsuz). Depo yılda BİR kez dolar. */
/**
 * v24: depo kapasite tabloları meslek × çağ'a göre ayrıdır (talep ALIM_ORANI 0,60 ile +%15 büyüdü).
 * Orta Çağ'da iki temel hat yok, Sanayi'de pazar daha büyük; Zanaatkâr'da depo hammadde tutar. Değerler simülasyonla ayarlanır.
 */
export const DEPO_KAPASITE_TABLOLARI: Record<string, number[]> = {
  "Tüccar|Orta Çağ": [72, 106, 157, 227, 341],
  "Tüccar|Sanayi Devrimi": [85, 128, 191, 277, 412],
  "Zanaatkâr|Orta Çağ": [72, 106, 157, 227, 341],
  "Zanaatkâr|Sanayi Devrimi": [74, 111, 167, 241, 358],
};
/** Eski kayıtlar / bilinmeyen kombinasyon için yedek (Orta Çağ Tüccar). */
export const DEPO_KAPASITE = DEPO_KAPASITE_TABLOLARI["Tüccar|Orta Çağ"];
export function depoKapasiteTablosu(cag?: string, meslek?: string): number[] {
  return DEPO_KAPASITE_TABLOLARI[`${meslek ?? "Tüccar"}|${cag ?? "Orta Çağ"}`] ?? DEPO_KAPASITE;
}
export const CURUME_ORANLARI = [0.1, 0.08, 0.06, 0.045, 0.03];
export const DEPO_BAKIM = [4, 8, 12, 19, 30]; // v26: K2 17→12 (8→17 sıçraması dik), üst kademeler de kısıldı
/** v24: açık hatların toplam yıllık talebi müşteri sayısının bu katını geçemez. */
export const TALEP_TAVAN_ORANI = 1;
export const BASLANGIC_STOK = 30;
/** Başlangıç deposunun doluluk oranı. */
export const BASLANGIC_DEPO_DOLULUK = 0.75;
/** Başlangıç malının bedelinin veresiye kalan kesri (yarısı peşin ödenmiş sayılır). */
export const BASLANGIC_VERESIYE_ORANI = 0.5;
/** Tüccar ve Zanaatkâr daha cüzdanlı başlar (v26): depo tam dolu, borçsuz (erken yıllarda batmasın). */
export const TUCCAR_BASLANGIC_DEPO_DOLULUK = 1;
export const TUCCAR_BASLANGIC_VERESIYE_ORANI = 0;
export function baslangicDepoDoluluk(meslek: string): number {
  return meslek === "Tüccar" || meslek === "Zanaatkâr" ? TUCCAR_BASLANGIC_DEPO_DOLULUK : BASLANGIC_DEPO_DOLULUK;
}
export function baslangicVeresiyeOrani(meslek: string): number {
  return meslek === "Tüccar" || meslek === "Zanaatkâr" ? TUCCAR_BASLANGIC_VERESIYE_ORANI : BASLANGIC_VERESIYE_ORANI;
}
export const BORC_ODEME_ORANI = 0.25;
/** v27: nakit mala yetmezse eksik kısım tedarikçiden veresiye alınır; toplam veresiye borcu tam bir depo dolumunun bu kesrini aşamaz. */
export const VERESIYE_TAVAN_ORANI = 0.6;
/**
 * v22: mal alımında nakit −50'ye kadar (× gelir enflasyonu) eksiye inebilir; bu limit dolunca tedarikçi veresiyesi devreye girer.
 * Aynı limit, "ilk kez bu sınırın altına düşünce bir kereye mahsus nakit yardımı" kuralının eşiğidir (stateManager).
 */
export const STOK_EKSI_NAKIT_LIMITI = 50;
/** Rütbe S1..S5 → en fazla toplam çalışan. */
export const CALISAN_LIMITLERI = [2, 3, 5, 6, 7];
/** Müşterinin bütçesi hatlar arasında paylaşılır: n açık hatta her birinin talebi 1/(1+0.9(n-1)) ile çarpılır (toplam talep neredeyse sabit). */
export const HAT_PAYLASIM = 0.9;
/** v27: her ek açık hat (ürün çeşitliliği) yıllık +1 müşteri (tam sayı) ekler. */
export const HAT_CESITLILIK_MUSTERI = 1;
/** v20: her yıl başı alış ±%3, satış ±%2 piyasa sapması (o yıl sabit). */
export const PIYASA_SAPMA_ALIS = 0.03;
export const PIYASA_SAPMA_SATIS = 0.03;
/**
 * Eşik yok: talebin herhangi bir kısmı karşılanamazsa uyarı çıkar. Üst üste İKİ yıl karşılanamazsa (ve sonraki her yıl
 * karşılanamadıkça) son iki yılın karşılanamayan oran ortalamasının bu kesri kadar müşteri o yıl rakibe gider
 * (kayıp en çok %30'dur; ortalama 1 olsa bile).
 */
const KITLE_KAYIP_KESRI = 0.15; // v22: 0,30 → 0,15
export const TALEP_GURULTUSU = 0.04; // v39: ±%8 → ±%4 (Kazanç gösterimi gerçekle yaklaşsın; ortalama değişmez)
/** Yüzdelik müşteri büyümesi pay bu eşiğe yaklaştıkça sıfıra iner. */
export const PAY_DOYMA_ESIGI = 0.68;
/** Maliyet indirimleri ÇARPIMSAL birleşir (tavan yok): maliyet × (1−a)(1−b)(1−c)…; her kaynak kendi payını düşer, yığıldıkça getirisi azalır. */
export const KERVAN_INDIRIM_KADEME = 0.04;
const GUMRUK_INDIRIMI = 0.1;
const MUAFIYET_INDIRIMI = 0.08;
export const TEZGAH_URETIM_KADEME = 0.5;
/** v26: usta işi — her tezgâh kademesi satış fiyatına prim ekler (üretim tavanı artışına ek doğrudan getiri). */
export const TEZGAH_FIYAT_PRIMI = 0.03;
/** Tanıtım yatırımı (v27): toplam kademeye göre yıllık müşteri SAYISI [K0..K4] = 0/1/3/4/5. */
export const TANITIM_MUSTERI = [0, 1, 3, 4, 5];
/** Veba sürerken müşteri/inanan büyümesinin pozitif kısımları bu çarpanla kısılır (v10). */
export const VEBA_ARTIS_CARPANI = 0.3;
/** v11: dönem fiyat şoku alışa ve satışa AYNI oranda (%100) yansır; marj oransal korunur, krizin asıl etkisi talepte. */
const FIYAT_SOKU_YANSIMA = 1;

// Üretim modu (Zanaatkâr): yıllık üretim tavanı = taban × (1 + ana rol bonusları + tezgâh yüzdesi + ruhsat).
export const URETIM_TABAN = 60; // v26: 80→60 — tavan gerçek talebe yaklaşsın, tezgâh kademeleri anlamlı olsun
/** Üretim modunda ana rol bonusunun talebe yansıyan payı (kalanı üretim tavanına gider). */
export const URETIM_ANA_TALEP_PAYI = 0.55;
export const URETIM_METRIK_CARPANI = 0.2;

// Lonca aidatı (v29): satışın %2'si (pay %0-15); %15-25 → %3, %25-35 → %4, %35-45 → %5, %45 ve üstü → %6. Brüt kârdan vergiden önce düşer.
export const LONCA_AIDATI_ESIKLERI: { payUstu: number; oran: number }[] = [
  { payUstu: 0.45, oran: 0.06 },
  { payUstu: 0.35, oran: 0.05 },
  { payUstu: 0.25, oran: 0.04 },
  { payUstu: 0.15, oran: 0.03 },
  { payUstu: 0, oran: 0.02 },
];
export function loncaAidatiOrani(pay: number): number {
  return (LONCA_AIDATI_ESIKLERI.find((e) => pay >= e.payUstu) ?? LONCA_AIDATI_ESIKLERI[LONCA_AIDATI_ESIKLERI.length - 1]).oran;
}

// Vergi

// Sadakat / çalışan gelişimi
export const SADAKAT_YILLIK_ARTIS = 0.6;
export const YETENEK_YILLIK_ARTIS = 0.3;
export const SADAKAT_RISK_ESIGI = 45;
export const SADIK_ESIGI = 80;
export const SADIK_BONUS = 1.05;
export const SADAKAT_OLAY_COOLDOWN_YIL = 3;

// Dış hırsızlık
export const GUVENLIK_YATIRIM_KORUMA = [0, 0.15, 0.3, 0.45, 0.6]; // v26: kademe başı 0,125→0,15 (+%20)
export const OTORITE_KORUMA_ESIGI = 70;
export const OTORITE_KORUMA = 0.1;

export interface FiyatPolitikasi {
  /** Satış fiyatı çarpanı. */
  fiyat: number;
  /** v27: yıllık müşteri değişimi (tam sayı). */
  pay: number;
}
/** v11: talep çarpanı fiyat^(−e) (aşağıda `fiyatTalepCarpani`); simetrik, ucuza ve pahalıya aynı kural. */
export const FIYAT_POLITIKASI: Record<IsletmeFiyat, FiyatPolitikasi> = {
  eksi20: { fiyat: 0.8, pay: 3 },
  eksi10: { fiyat: 0.9, pay: 1 },
  normal: { fiyat: 1, pay: 0 },
  arti10: { fiyat: 1.1, pay: -1 },
  arti20: { fiyat: 1.2, pay: -3 },
};
/** Fiyat esnekliği (v20): normalde 0,82; krizde (kıtlık/durgunluk/savaş/veba) müşteri fiyata biraz daha duyarlı: 1,0. */
export const FIYAT_ESNEKLIK = 0.82;
export const FIYAT_ESNEKLIK_KRIZ = 1.0;
export function fiyatTalepCarpani(pol: FiyatPolitikasi, krizli: boolean): number {
  return Math.pow(pol.fiyat, -(krizli ? FIYAT_ESNEKLIK_KRIZ : FIYAT_ESNEKLIK));
}
export const FIYATLAR: IsletmeFiyat[] = ["eksi20", "eksi10", "normal", "arti10", "arti20"];

/** v12: depoyu elle doldurma seçenekleri (kapasitenin %'si). Yıl sonunda otomatik alım YOK; mal yalnız oyuncu satın alınca gelir. */
export const DEPO_DOLDUR_YUZDELERI = [25, 50, 75, 100] as const;

const clamp = (x: number, min: number, max: number) => Math.max(min, Math.min(max, x));

/** Beklenen değeri koruyan tam sayı yuvarlaması (ör. 2,4 → %60 ihtimalle 2, %40 ihtimalle 3). */
export function olasilikliYuvarla(x: number, rnd: () => number = Math.random): number {
  const alt = Math.floor(x);
  return alt + (rnd() < x - alt ? 1 : 0);
}
const r2 = (x: number) => Math.round(x * 100) / 100;
const aralikta = ([min, max]: [number, number]) => Math.round(min + Math.random() * (max - min));
const araliktaOnd = ([min, max]: [number, number]) => min + Math.random() * (max - min);

/** İşletmenin ilk ISLETME_GUVENLI_YIL yılında dış hırsızlık ve rakip saldırısı olmaz (v11). */
export function ilkYillarGuvenli(state: CharacterState): boolean {
  const bas = state.isletme?.baslangic_yili ?? state.baslangic_yili ?? state.yil;
  return state.yil - bas < ISLETME_GUVENLI_YIL;
}

export function isletmeAktif(state: CharacterState): boolean {
  return !!state.isletme && !!isletmeProfiliGetir(state.meslek, state.cag);
}

export function depoKademesi(is: IsletmeDurumu): number {
  return clamp(is.yatirimlar.depo ?? 0, 0, DEPO_KAPASITE.length - 1);
}
export function depoKapasitesi(is: IsletmeDurumu): number {
  return depoKapasiteTablosu(is.cag, is.meslek)[depoKademesi(is)];
}
export function curumeOrani(is: IsletmeDurumu): number {
  return CURUME_ORANLARI[depoKademesi(is)];
}
export function depoBakimMasrafi(is: IsletmeDurumu, enflasyon: number): number {
  return r2(DEPO_BAKIM[depoKademesi(is)] * enflasyon);
}
/** Dükkân gideri = depo bakımı + yatırım kademelerinin yıllık masrafı (%2). Bütçede tek satır olarak görünür. */
export function dukkanGideri(state: CharacterState, giderEnflasyon: number): number {
  const is = state.isletme;
  if (!is) return 0;
  return r2((depoBakimMasrafi(is, giderEnflasyon) + yatirimYillikMasrafi(state, giderEnflasyon)) * sehirCarpani(state, "gider")); // şehir "gider" etkisi dükkân giderini de kapsar
}
export function toplamStok(is: IsletmeDurumu): number {
  return is.hatlar.reduce((t, h) => t + h.stok, 0);
}
export function depoDolulukYuzdesi(is: IsletmeDurumu): number {
  const kap = depoKapasitesi(is);
  return kap > 0 ? Math.round((toplamStok(is) / kap) * 100) : 0;
}

/** Kademeye bağlı toplam çalışan limiti (rol/güvenlik için ayrı sınır yok). */
export function calisanLimiti(state: CharacterState): number {
  if (state.meslek === "Asker") return subayLimiti(state.rutbe_seviye ?? 1, kislaKademesi(state));
  return CALISAN_LIMITLERI[clamp((state.rutbe_seviye ?? 1) - 1, 0, CALISAN_LIMITLERI.length - 1)];
}

/** Aynı anda açık tutulabilecek hat sayısı: 1 + her 3 çalışan için 1 (en fazla 3). */
export function hatSlotSayisi(state: CharacterState): number {
  const mod = isletmeProfiliGetir(state.meslek, state.cag)?.mod;
  if (mod === "cemaat") return faaliyetSlotSayisi(state);
  if (mod === "birlik") return gorevSlotSayisi(state);
  return Math.min(3, 1 + Math.floor(state.ekip.length / 3));
}

// ── Çalışanlar ──────────────────────────────────────────────────────────────
export interface EkipBonuslari {
  /** Ana rol: Tüccar'da talep (satış), Zanaatkâr'da üretim tavanı bonusu (toplam, kesir). */
  ana: number;
  /** Alış / hammadde maliyeti indirimi (kesir, çalışanların çarpımsal toplamı: 1 − Π(1−dᵢ)). */
  maliyet: number;
  /** Çalışanlardan gelen maliyet çarpanı Π(1−dᵢ) (1 = indirim yok). */
  maliyetCarpani: number;
  /** Pazar payı (G) yıllık büyüme bonusu (kesir). */
  musteri: number;
  /** Güvenlik çalışanlarından gelen Koruma. */
  koruma: number;
  calisanSayisi: number;
}

/** Sadık (güncel sadakat ≥75) çalışanın bonusu ×1,05. Bonuslar GÜNCEL yeteneğe göre, düz toplanır. */
function sadikCarpani(uye: EkipUyesi): number {
  return uye.sadakat >= SADIK_ESIGI ? SADIK_BONUS : 1;
}

export function calisanBonusu(uye: EkipUyesi): { tur: IsletmeRolTuru; deger: number } | null {
  if (!uye.rol_turu) return null;
  const y = clamp(uye.gercekKalite, 0, 100) / 100;
  const k = sadikCarpani(uye);
  switch (uye.rol_turu) {
    case "ana":
      return { tur: "ana", deger: (0.075 + 0.525 * y) * k };
    case "maliyet":
      return { tur: "maliyet", deger: (0.03 + 0.15 * y) * k };
    case "musteri":
      return { tur: "musteri", deger: Math.round(1.25 * (1 + 3 * y) * k) }; // yıllık müşteri SAYISI, tam sayı (+1…+5)
    case "guvenlik":
      return { tur: "guvenlik", deger: (0.08 + 0.8 * y) * k };
    default:
      return null;
  }
}

/** Çalışanların işletmeye toplam etkisi (ana/müşteri/koruma düz toplanır; maliyet indirimi çarpımsal birleşir). */
export function ekipBonuslari(state: CharacterState): EkipBonuslari {
  const sonuc: EkipBonuslari = { ana: 0, maliyet: 0, maliyetCarpani: 1, musteri: 0, koruma: 0, calisanSayisi: state.ekip.length };
  for (const uye of state.ekip) {
    const b = calisanBonusu(uye);
    if (!b) continue;
    if (b.tur === "ana") sonuc.ana += b.deger;
    else if (b.tur === "maliyet") sonuc.maliyetCarpani *= 1 - b.deger;
    else if (b.tur === "musteri") sonuc.musteri += b.deger;
    else sonuc.koruma += b.deger;
  }
  sonuc.maliyet = 1 - sonuc.maliyetCarpani;
  return sonuc;
}

/** Koruma (0-1): güvenlik çalışanları + güvenlik yatırımı + otoritenin "yerel polis" desteği (ilişki ≥70'te +0,10). */
export function korumaHesapla(state: CharacterState): { calisan: number; yatirim: number; otorite: number; toplam: number } {
  const is = state.isletme;
  const calisan = ekipBonuslari(state).koruma;
  const yatirim = GUVENLIK_YATIRIM_KORUMA[clamp(is?.yatirimlar.guvenlik ?? 0, 0, GUVENLIK_YATIRIM_KORUMA.length - 1)];
  const otorite = (state.yonetim_iliski ?? 0) >= OTORITE_KORUMA_ESIGI ? OTORITE_KORUMA : 0;
  return { calisan, yatirim, otorite, toplam: Math.min(1, calisan + yatirim + otorite) };
}

/** Çalışan maaşı çarpanı (v8.2: +%15 → v8.4: +%7). */
export const MAAS_CARPANI = 0.9; // v22: 0,95 → 0,90 (−5 puan)

/** Giriş seviyesine (Y, S) göre enflasyonsuz yıllık maaş tabanı. */
export function maasTabani(yetenek: number, sadakat: number): number {
  return r2(MAAS_CARPANI * (1.2 + 0.02 * yetenek + 0.01 * sadakat + 0.0004 * yetenek * sadakat));
}

/** Her çalışanın güncel maaşını `maasTabani(giriş Y, S) × güncel gider enflasyonu` ile yeniler. */
export function calisanMaaslariniGuncelle(state: CharacterState, enflasyon: number): void {
  for (const uye of state.ekip) {
    if (uye.maas_taban === undefined) continue;
    // v29: maaş yalnız İŞE ALIRKEN ölçülen giriş Yetenek/Sadakat'ine bağlıdır; çalışan geliştikçe maaşı artmaz, yalnız enflasyon uygulanır.
    if (uye.rol_turu && uye.y_giris !== undefined && uye.s_giris !== undefined) uye.maas_taban = maasTabani(uye.y_giris, uye.s_giris);
    uye.maas = r2(uye.maas_taban * enflasyon);
  }
}

/** Çalışan işletmede çalıştıkça gelişir: güncel yetenek +0,4, güncel sadakat +0,7 (tavan 100). */
export function calisanlariGelistir(state: CharacterState, ekstraYetenek = 0): void {
  for (const uye of state.ekip) {
    if (!uye.rol_turu) continue;
    uye.gercekKalite = clamp(uye.gercekKalite + YETENEK_YILLIK_ARTIS + ekstraYetenek, 0, 100);
    uye.sadakat = clamp(uye.sadakat + SADAKAT_YILLIK_ARTIS, 0, 100);
    uye.tahminiMin = uye.gercekKalite;
    uye.tahminiMax = uye.gercekKalite;
  }
}

// ── Dönem / sıcak ürün / imtiyaz yardımcıları ───────────────────────────────
export function imtiyazAktifMi(state: CharacterState, id: string): boolean {
  const bitis = state.isletme?.imtiyazlar?.[id];
  return typeof bitis === "number" && state.yil <= bitis;
}

function karisim(tohum: number, tuz: number): number {
  let h = (tohum * 2654435761 + tuz * 40503) >>> 0;
  h ^= h >>> 15;
  h = Math.imul(h, 2246822519) >>> 0;
  return h >>> 0;
}

/**
 * Dönemin "sıcak ürünü": bolluk → lüks bir ürün, kıtlık → temel bir ürün, savaş → savaşta talebi artan ürün.
 * Dönem/savaş başlangıç yılından deterministik türetilir (state alanı gerekmez). Yoksa null.
 */
export function sicakUrunHatId(state: CharacterState, profil: IsletmeProfili): string | null {
  let havuz: HatTanimi[] = [];
  let tohum = 0;
  if (state.ulke.savasta && state.buyuk_savas) {
    havuz = profil.hatlar.filter((h) => h.savasTalep);
    if (havuz.length === 0) havuz = profil.hatlar.filter((h) => h.kesim === "savas");
    tohum = state.buyuk_savas.baslangicYili;
  } else if (state.ulke.donem?.tur === "bolluk") {
    havuz = profil.hatlar.filter((h) => h.kesim === "luks");
    tohum = state.ulke.donem.baslangicYili;
  } else if (state.ulke.donem?.tur === "kitlik") {
    havuz = profil.hatlar.filter((h) => h.kesim === "temel");
    tohum = state.ulke.donem.baslangicYili;
  }
  if (havuz.length === 0) return null;
  return havuz[karisim(tohum, state.meslek.length) % havuz.length].id;
}

export const SICAK_URUN_TALEP = 1.3;
export const SICAK_URUN_FIYAT = 1.08;

export interface KesimEtkisi {
  talep: number;
  fiyat: number;
}

function birlestir(e: DonemEtkisi, kesim: UrunKesimi): KesimEtkisi {
  // v11: "savas" ürünleri dönem etkisini temel mallar gibi alır (ek savaş talebi hattın `savasTalep`inden gelir).
  if (kesim === "luks") return { talep: e.luksTalep, fiyat: e.luksFiyat };
  return { talep: e.temelTalep, fiyat: e.temelFiyat };
}

/** Dönem × savaş × veba etkilerinin bir ürün kesimine toplam talep/fiyat çarpanı. */
export function kesimEtkisi(state: CharacterState, kesim: UrunKesimi): KesimEtkisi {
  const kaynaklar: DonemEtkisi[] = [];
  if (state.ulke.donem) kaynaklar.push(state.ulke.donem.etki);
  if (state.ulke.savasta && state.buyuk_savas?.etki) kaynaklar.push(state.buyuk_savas.etki);
  if (state.veba?.aktif && state.veba.etki) kaynaklar.push(state.veba.etki);
  const tk = techizatToplami(state); // mağaza teçhizatı: kâr → talep, kalite → fiyat
  let talep = sehirCarpani(state, "gelir") * (1 + tk.kar); // şehir politikaları/binaları: meslek hedefine göre talep (§55)
  let fiyat = 1 + tk.kalite;
  for (const e of kaynaklar) {
    const k = birlestir(e, kesim);
    talep *= k.talep;
    fiyat *= k.fiyat;
  }
  return { talep, fiyat };
}

function krizliMi(state: CharacterState): boolean {
  const d = state.ulke.donem?.tur;
  return d === "kitlik" || d === "durgunluk" || !!state.ulke.savasta || !!state.veba?.aktif;
}

/** Veba bittikten sonra VEBA_TOPARLANMA_YIL boyunca toparlanma sürüyor mu (savaş/veba yokken pazar yılda +%2). */
export function vebaToparlanmasindaMi(state: CharacterState): boolean {
  return (
    state.son_veba_bitis_yili != null &&
    !state.veba?.aktif &&
    state.yil - state.son_veba_bitis_yili < VEBA_TOPARLANMA_YIL
  );
}

/** Toplam pazarın bu yılki değişimi (kesir): veba > savaş > veba sonrası toparlanma > dönem. */
export function pazarBuyumeOrani(state: CharacterState): number {
  if (state.veba?.aktif) return state.veba.etki?.pazarBuyume ?? pazarBuyumeVarsayilan("veba");
  if (state.ulke.savasta) return state.buyuk_savas?.etki?.pazarBuyume ?? pazarBuyumeVarsayilan("savas");
  if (vebaToparlanmasindaMi(state)) return VEBA_TOPARLANMA_ORAN;
  const d = state.ulke.donem;
  if (d) return d.etki.pazarBuyume ?? pazarBuyumeVarsayilan(d.tur);
  return 0.02;
}

/** Üretim modundaki mesleklerde yıllık üretim tavanı; ticaret modunda null (sınırsız satın alma). */
export function uretimTavani(state: CharacterState): number | null {
  const profil = isletmeProfiliGetir(state.meslek, state.cag);
  const is = state.isletme;
  if (!profil || !is || profil.mod !== "uretim") return null;
  const bon = ekipBonuslari(state);
  const tezgah = clamp(is.yatirimlar.tezgah ?? 0, 0, 4) * TEZGAH_URETIM_KADEME;
  const ruhsat = imtiyazAktifMi(state, "atolye_ruhsati") ? 0.1 : 0;
  const taban = URETIM_TABAN + Math.max(0, state.uretim_kapasitesi ?? 0) * URETIM_METRIK_CARPANI;
  return Math.floor(taban * (1 + bon.ana + tezgah + ruhsat));
}

export function yatirimKademesi(state: CharacterState, etki: YatirimEtkisi): number {
  const profil = isletmeProfiliGetir(state.meslek, state.cag);
  const is = state.isletme;
  if (!profil || !is) return 0;
  let kademe = 0;
  for (const y of profil.yatirimlar) if (y.etki === etki) kademe += is.yatirimlar[y.id] ?? 0;
  return kademe;
}

/** Tanıtım yatırımından gelen yıllık müşteri SAYISI (tam sayı; K1/K2/K3/K4 = +1/+3/+4/+5). */
export function tanitimBuyumesi(state: CharacterState): number {
  return TANITIM_MUSTERI[clamp(yatirimKademesi(state, "pazar"), 0, TANITIM_MUSTERI.length - 1)];
}

/** Eşin mesleki desteği yıllık müşteri artışına yazılır: eş bonusu 6+ ise +1 müşteri/yıl (tam sayı). */
export function esMusteriBuyumesi(state: CharacterState): number {
  if (!state.es_adi) return 0;
  return (state.es_meslek_bonusu ?? 0) >= 6 ? 1 : 0;
}

// ── Hat hesabı ──────────────────────────────────────────────────────────────
export interface HatHesabi {
  talep: number;
  birimFiyat: number;
  birimMaliyet: number;
  /** Toplam maliyet indirimi (0-1): çalışan × yatırım × anlaşma × imtiyaz × piyasa etkileri. */
  maliyetIndirim: number;
  kesim: KesimEtkisi;
  sicak: boolean;
}

/** Bir hattın bu yılki beklenen talebi (gürültüsüz) ve birim fiyat/maliyeti. */
export function hatHesapla(state: CharacterState, hat: IsletmeHat, tanim: HatTanimi, b: IsletmeBaglami): HatHesabi {
  const is = state.isletme!;
  const profil = isletmeProfiliGetir(state.meslek, state.cag)!;
  const bon = ekipBonuslari(state);
  const kes = kesimEtkisi(state, tanim.kesim);
  const pol = FIYAT_POLITIKASI[hat.fiyat] ?? FIYAT_POLITIKASI.normal;
  const politikaTalep = fiyatTalepCarpani(pol, krizliMi(state));
  const ub = anaUrunBonusu(state, hat.id);
  // Savaş talep bonusu %10 kısık uygulanır (Asker birlik modu dengesi).
  const savasTalep = tanim.savasTalep && state.ulke.savasta ? 1 + (tanim.savasTalep + (ub?.savasTalepEki ?? 0) - 1) * 0.9 : 1;
  const sicak = sicakUrunHatId(state, profil) === hat.id;
  const acikSayisi = Math.max(1, is.hatlar.filter((h) => h.acik).length + (hat.acik ? 0 : 1));
  const paylasim = 1 / (1 + HAT_PAYLASIM * (acikSayisi - 1));
  // v20: çalışan ve yatırım talebi etkilemez (yalnız müşteri sayısını); talepte kalan: imtiyaz ve hat paylaşımı.
  const dukkan = (imtiyazAktifMi(state, "pazar_imtiyazi") || imtiyazAktifMi(state, "kutsal_gun_imtiyazi") ? 1.1 : 1) * paylasim;
  const sapma = is.piyasa_sapma?.[hat.id] ?? { alis: 1, satis: 1 };
  const talep =
    musteriSayisi(state) *
    ALIM_ORANI *
    tanim.talepTabani *
    kes.talep *
    (ub?.talepCarpani ?? 1) *
    politikaTalep *
    savasTalep *
    (sicak ? SICAK_URUN_TALEP : 1) *
    b.satisCarpani *
    piyasaCarpani(state, "talep") *
    dukkan;
  const tekel = is.tekel_hat === hat.id && imtiyazAktifMi(state, "tekel_ruhsati") ? 1.1 : 1;
  // Maliyet indirimleri çarpımsal: çalışanlar × tedarik yatırımı (kademe başı) × gümrük/hammadde anlaşması × imtiyaz.
  const maliyetCarpani =
    bon.maliyetCarpani *
    (1 - techizatToplami(state).is_gider) * // mağaza teçhizatı: alış/hammadde gideri
    Math.pow(1 - KERVAN_INDIRIM_KADEME, yatirimKademesi(state, "alis")) *
    (state.yil <= (is.gumruk_indirim_bitis ?? -1) ? 1 - GUMRUK_INDIRIMI : 1) *
    (imtiyazAktifMi(state, "gumruk_muafiyeti") || imtiyazAktifMi(state, "hammadde_tahsisi") || imtiyazAktifMi(state, "vakif_muafiyeti") ? 1 - MUAFIYET_INDIRIMI : 1);
  return {
    talep,
    birimFiyat:
      tanim.birimFiyat *
      b.enflasyon *
      sapma.satis *
      (1 + (kes.fiyat - 1) * FIYAT_SOKU_YANSIMA) *
      pol.fiyat *
      (sicak ? SICAK_URUN_FIYAT : 1) *
      (ub?.satisCarpani ?? 1) *
      (1 + yatirimKademesi(state, "uretim") * TEZGAH_FIYAT_PRIMI) *
      tekel,
    birimMaliyet: tanim.birimMaliyet * b.giderEnflasyon * sapma.alis * (1 + (kes.fiyat - 1) * FIYAT_SOKU_YANSIMA) * maliyetCarpani * piyasaCarpani(state, "alis_maliyeti") * (ub?.alisCarpani ?? 1),
    maliyetIndirim: 1 - maliyetCarpani * piyasaCarpani(state, "alis_maliyeti"),
    kesim: kes,
    sicak,
  };
}

export function hatKilitNedeni(state: CharacterState, tanim: HatTanimi): "rutbe" | null {
  // v11: oyun başında seçilen ana ürünün rütbe kilidi yoktur.
  if (state.isletme?.ana_urun === tanim.id) return null;
  return state.rutbe_seviye < tanim.minRutbe ? "rutbe" : null;
}

/** Ana ürün seçildiyse o hattın bonusu (yalnız seçilen hatta), yoksa null. */
export function anaUrunBonusu(state: CharacterState, hatId: string): UrunBonusu | null {
  const is = state.isletme;
  if (!is || is.ana_urun !== hatId) return null;
  const profil = isletmeProfiliGetir(state.meslek, state.cag);
  return profil?.baslangicUrunleri?.find((u) => u.hat === hatId)?.bonus ?? null;
}

/** Oyuncunun henüz seçmediği başlangıç ürünü var mı? (yalnız API "ilerle" oyunları) */
export function urunSecimiBekliyorMu(state: CharacterState): boolean {
  return !!state.urun_secim_bekliyor && !!state.isletme && !state.isletme.ana_urun && !!isletmeProfiliGetir(state.meslek, state.cag)?.baslangicUrunleri?.length;
}

/** Başlangıç ürününü uygular: yalnız seçilen hat açık kalır; depo %75 dolu başlar, yarısı peşin, yarısı tedarikçi veresiyesi. */
export function anaUrunSec(state: CharacterState, urunId: string, b: IsletmeBaglami): void {
  const is = state.isletme;
  const profil = isletmeProfiliGetir(state.meslek, state.cag);
  if (!is || !profil?.baslangicUrunleri) throw new Error("Bu meslekte başlangıç ürünü seçilmez.");
  if (!urunSecimiBekliyorMu(state)) throw new Error("Başlangıç ürününü zaten seçtin.");
  if (!profil.baslangicUrunleri.some((u) => u.hat === urunId)) throw new Error("Geçersiz ürün.");
  is.ana_urun = urunId;
  for (const h of is.hatlar) {
    h.acik = h.id === urunId;
    h.stok = 0;
  }
  const hat = is.hatlar.find((h) => h.id === urunId)!;
  const tanim = hatTanimiGetir(profil, urunId)!;
  const hs = hatHesapla(state, hat, tanim, b);
  hat.stok = Math.round(depoKapasitesi(is) * baslangicDepoDoluluk(state.meslek)); // Tüccar tam dolu, diğerleri %75
  is.tedarikci_borcu = r2(hat.stok * hs.birimMaliyet * baslangicVeresiyeOrani(state.meslek)); // Tüccar borçsuz, diğerleri yarı veresiye
  state.urun_secim_bekliyor = false;
}

// ── Aday havuzu ─────────────────────────────────────────────────────────────
function adayUret(
  state: CharacterState,
  profil: IsletmeProfili,
  taslak: AdayTaslagi,
  haric: string[]
): IsletmeAday {
  const tip = ADAY_TIP_ARALIKLARI[taslak.tip];
  const yetenek = aralikta(tip.y);
  const sadakat = aralikta(tip.s);
  return {
    id: randomUUID(),
    isim: rastgeleBirIsimSec(state.cag, state.bolge, [state.dost_adi, state.rakip_adi, state.es_adi ?? "", state.isim ?? "", ...haric]),
    rol: rolAdiGetir(profil, taslak.rolTuru).tr,
    rolTuru: taslak.rolTuru,
    tip: taslak.tip,
    gecmis: taslak.gecmis,
    yetenek,
    sadakat,
    maas_taban: maasTabani(yetenek, sadakat),
  };
}

function karistir<T>(dizi: T[]): T[] {
  const a = [...dizi];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const ADAY_SAYISI = 5;
export const ADAY_YENILEME_YIL = 3;

/**
 * 5 aday görünür (aynı anda en çok 5); liste 3 yılda bir yenilenir. Önce her rolden bir aday, kalan yerler rol başına en çok 2 ile dolar.
 * v20: Tüccar/Din Adamı'nda "ana" rol yoktur (satış/bağış çalışanı kalktı); o şablonlar müşteri rolüne döner.
 */
export function adaylariYenile(state: CharacterState): void {
  const is = state.isletme;
  const profil = isletmeProfiliGetir(state.meslek, state.cag);
  if (!is || !profil) return;
  const anaVar = profil.roller.some((r) => r.tur === "ana");
  const havuz = karistir(profil.adaylar.map((t) => (t.rolTuru === "ana" && !anaVar ? { ...t, rolTuru: "musteri" as IsletmeRolTuru } : t)));
  const secilen: AdayTaslagi[] = [];
  const rolSayac: Record<string, number> = {};
  // v31: önce her rolden (Üretici/Hammaddeci/Tanıtımcı/Bekçi…) bir aday önerilir, kalan yerler çeşitlilikle (rol başına en çok 2) dolar.
  for (const r of profil.roller) {
    const t = havuz.find((x) => x.rolTuru === r.tur);
    if (!t || secilen.length >= ADAY_SAYISI) continue;
    rolSayac[t.rolTuru] = 1;
    secilen.push(t);
  }
  for (const t of havuz) {
    if (secilen.length >= ADAY_SAYISI) break;
    if (secilen.includes(t)) continue;
    if ((rolSayac[t.rolTuru] ?? 0) >= 2) continue;
    rolSayac[t.rolTuru] = (rolSayac[t.rolTuru] ?? 0) + 1;
    secilen.push(t);
  }
  const kullanilan: string[] = state.ekip.map((e) => e.isim);
  const adaylar: IsletmeAday[] = [];
  for (const taslak of secilen) {
    const aday = adayUret(state, profil, taslak, kullanilan);
    kullanilan.push(aday.isim);
    adaylar.push(aday);
  }
  is.adaylar = adaylar;
  is.aday_yili = state.yil;
}

/** Aday listesi boşsa ya da son yenilemeden 3 yıl geçtiyse yeniler. */
export function adaylariGerekirseYenile(state: CharacterState): void {
  const is = state.isletme;
  if (!is) return;
  if (is.adaylar.length === 0 || state.yil - is.aday_yili >= ADAY_YENILEME_YIL) adaylariYenile(state);
}

// ── Başlangıç ───────────────────────────────────────────────────────────────
export function isletmeBaslat(state: CharacterState, b: IsletmeBaglami): void {
  const profil = isletmeProfiliGetir(state.meslek, state.cag);
  if (!profil) {
    state.isletme = null;
    return;
  }
  if (profil.mod === "cemaat") {
    cemaatBaslat(state);
    return;
  }
  if (profil.mod === "birlik") {
    birlikBaslat(state);
    return;
  }
  const ilk = profil.hatlar.find((h) => h.minRutbe <= 1) ?? profil.hatlar[0];
  const hatlar: IsletmeHat[] = profil.hatlar.map((h) => ({
    id: h.id,
    acik: h.id === ilk.id,
    stok: h.id === ilk.id ? depoKapasiteTablosu(state.cag, state.meslek)[0] : 0,
    otomatik: true,
    siparis: 0,
    fiyat: "normal",
    son_talep: 0,
    son_satis: 0,
  }));
  state.isletme = {
    cag: state.cag,
    meslek: state.meslek,
    hatlar,
    yatirimlar: {},
    // İlk malın yarısı peşin, yarısı veresiye: borç sattıkça kapanır, faizsiz.
    tedarikci_borcu: r2(
      depoKapasiteTablosu(state.cag, state.meslek)[0] *
        ilk.birimMaliyet *
        b.giderEnflasyon *
        baslangicVeresiyeOrani(state.meslek),
    ),
    son_dokum: null,
    adaylar: [],
    aday_yili: state.yil,
    hirsizlik_son_yil: null,
    hirsizlik_sonraki_yil: hirsizlikSonrakiYil(state.yil),
    depo_oto: { acik: false, yuzde: 50 },
    yil_alim: 0,
    yil_alinan: {},
    baslangic_yili: state.yil,
    imtiyazlar: {},
    tekel_hat: null,
  };
  adaylariYenile(state);
  piyasaSapmasiniYenile(state);
}

const ESKI_FIYAT: Record<string, IsletmeFiyat> = { ucuz: "eksi10", pahali: "arti10" };

/** Eski kayıt / yeni meslek: işletme yoksa kurar; eksik alanlar ve profildeki yeni hatlar tamamlanır. */
export function isletmeHazirla(state: CharacterState, b: IsletmeBaglami): void {
  const profil = isletmeProfiliGetir(state.meslek, state.cag);
  if (!profil) {
    if (state.isletme) state.isletme = null;
    return;
  }
  if (profil.mod === "cemaat") {
    cemaatHazirla(state);
    return;
  }
  if (profil.mod === "birlik") {
    birlikHazirla(state);
    return;
  }
  if (!state.isletme) {
    isletmeBaslat(state, b);
    return;
  }
  const is = state.isletme;
  for (const h of profil.hatlar) {
    if (!is.hatlar.some((x) => x.id === h.id)) {
      is.hatlar.push({ id: h.id, acik: false, stok: 0, otomatik: true, siparis: 0, fiyat: "normal", son_talep: 0, son_satis: 0 });
    }
  }
  for (const h of is.hatlar) {
    const eski = ESKI_FIYAT[h.fiyat as string];
    if (eski) h.fiyat = eski;
    if (!(h.fiyat in FIYAT_POLITIKASI)) h.fiyat = "normal";
  }
  delete is.stok_hedefi; // v12: stok hedefi kalktı, depo elle doldurulur
  // v20: dükkân/vitrin yatırımı kalktı; müşteriyi etkileyen tek yatırım Tanıtım (eski kademe korunur).
  if (is.yatirimlar.dukkan !== undefined) {
    const tanitimId = profil.yatirimlar.find((y) => y.etki === "pazar")?.id;
    if (tanitimId) is.yatirimlar[tanitimId] = Math.max(is.yatirimlar[tanitimId] ?? 0, is.yatirimlar.dukkan);
    delete is.yatirimlar.dukkan;
  }
  if (is.hirsizlik_sonraki_yil === undefined) is.hirsizlik_sonraki_yil = null;
  if (!is.depo_oto) is.depo_oto = { acik: false, yuzde: 50 };
  is.cag = state.cag; // v15: depo kapasitesi çağa göre değişir
  is.meslek = state.meslek; // v24: ve mesleğe göre
  if (!is.piyasa_sapma) piyasaSapmasiniYenile(state);
  if (is.yil_alim === undefined) is.yil_alim = 0;
  if (!is.yil_alinan) is.yil_alinan = {};
  if (is.hirsizlik_son_yil === undefined) is.hirsizlik_son_yil = null;
  if (!is.imtiyazlar) is.imtiyazlar = {};
  if (is.tekel_hat === undefined) is.tekel_hat = null;
  // Eski aday/çalışan biçimi: aday listesi yeni şemaya uymuyorsa yenilenir; ekip rolleri yeni türlere taşınır.
  const eskiBicim = is.adaylar.some((a) => (a as unknown as { yetenek?: number }).yetenek === undefined);
  if (eskiBicim) adaylariYenile(state);
  const ESKI_ROL: Record<string, IsletmeRolTuru> = { yazi: "musteri", satin_alma: "maliyet", satis: "ana" };
  const anaVar = profil.roller.some((r) => r.tur === "ana");
  for (const a of is.adaylar) {
    if (a.rolTuru === "ana" && !anaVar) {
      a.rolTuru = "musteri";
      a.rol = rolAdiGetir(profil, "musteri").tr;
    }
  }
  for (const uye of state.ekip) {
    const eskiRol = uye.rol_turu as unknown as string | undefined;
    if (eskiRol && ESKI_ROL[eskiRol]) uye.rol_turu = ESKI_ROL[eskiRol];
    if (uye.rol_turu === "ana" && !anaVar) {
      uye.rol_turu = "musteri";
      uye.rol = rolAdiGetir(profil, "musteri").tr;
    }
    if (uye.rol_turu && uye.y_giris === undefined) {
      uye.y_giris = uye.gercekKalite;
      uye.s_giris = uye.sadakat;
      uye.maas_taban = r2(uye.maas / Math.max(0.01, b.enflasyon));
    }
  }
}

/** Barış çatışması zaferinde olası en yüksek ganimet (v71: asker payı düşüldükten sonra, size kalan); çatışma vadesi gelmediyse ya da savaştaysa 0. */
function barisGanimetiUst(state: CharacterState, b: IsletmeBaglami): number {
  const bd = state.isletme?.birlik;
  if (!bd || state.ulke.savasta || Math.round(bd.baris_bekleme ?? 0) > 0) return 0;
  const brut = ganimetBrutTemel(bd.guc, BARIS_GANIMET_UST) * b.enflasyon;
  return r2(brut * (1 - ganimetPayOrani(bd.ganimet_payi, rutbeIndeksi(state))));
}

/** Bu yılın dürüst tahmini bütçesi (ticaret/üretim modu): satış, alım (çürüme dahil), depo, aidat, vergi, borç ödemesi. */
export interface IsletmeButcesi {
  satis: number;
  alim: number;
  /** alım içindeki, çürüyüp boşa giden mal tahmini (bilgi). */
  curume: number;
  depo: number;
  aidat: number;
  /** satış − alım − depo − aidat. */
  brut: number;
  vergi: number;
  borcOdeme: number;
  /** brüt − vergi − borç ödemesi − öngörülmeyen kayıplar (dökümdeki `net` ile aynı tanım). */
  net: number;
  maas: number;
  /** Beklenen yıllık hırsızlık/rakip saldırısı nakit kaybı (olasılık × ortalama hasar); yalnız ticaret/üretim. Sayı yok, bütçede tek satır. */
  ongorulmeyen?: number;
  /** Ana ekran "Kazanç": mesleğin toplam yıllık geliri ve net'in ± aralığı (yıllık rastgelelik payı: talep gürültüsü, bağış, görev). */
  gelir: number;
  netAlt: number;
  netUst: number;
}

export function isletmeButcesi(state: CharacterState, b: IsletmeBaglami): IsletmeButcesi {
  const is = state.isletme;
  const profil = isletmeProfiliGetir(state.meslek, state.cag);
  const bos: IsletmeButcesi = { satis: 0, alim: 0, curume: 0, depo: 0, aidat: 0, brut: 0, vergi: 0, borcOdeme: 0, net: 0, maas: 0, gelir: 0, netAlt: 0, netUst: 0 };
  if (!is || !profil) return bos;
  const maas = r2(state.ekip.reduce((t, u) => t + u.maas, 0));
  if (profil.mod === "cemaat") {
    // Beklenen net gerçekle aynı tanım: brüt − VERGİ − çalışan maaşı (eskiden vergi eksikti).
    const [mn, mx] = gelmeAraligi(state);
    const netOf = (h: CemaatHesabi) => r2(h.brutKar - h.vergi - maas);
    const orta = cemaatHesapla(state, b, (mn + mx) / 2);
    const net = netOf(orta);
    const a = netOf(cemaatHesapla(state, b, mn));
    const u = netOf(cemaatHesapla(state, b, mx));
    return { ...bos, gelir: r2(orta.toplamGelir), brut: orta.brutKar, vergi: orta.vergi, net, netAlt: Math.min(a, u, net), netUst: Math.max(a, u, net), maas };
  }
  if (profil.mod === "birlik") {
    // Asker: gelir/gider kalemleri ve subay maaşı bütçeye girer (net = brüt − subay maaşı; cemaatle aynı tanım).
    const h = birlikHesapla(state, b);
    const brut = r2(h.net);
    return {
      ...bos,
      satis: r2(h.toplamGelir),
      alim: r2(h.erMasrafi + h.erzak + h.talimMasrafi + h.yaraliGideri + h.kiralikMasrafi),
      depo: r2(h.kislaBakim + h.techizatBakim + h.kusatmaBakim),
      brut,
      net: r2(brut - maas),
      maas,
      gelir: r2(h.toplamGelir),
      netAlt: r2(brut - maas - 0.03 * h.toplamGelir),
      // Barışta çatışma vadesi gelmişse (bekleme bitti) yıl içinde haydut/sınır ganimeti de çıkabilir: aralığın üst ucuna eklenir.
      netUst: r2(brut - maas + 0.03 * h.toplamGelir + barisGanimetiUst(state, b)),
    };
  }
  const curume = curumeOrani(is);
  let satis = 0;
  let alim = 0;
  let curumeKaybi = 0;
  const tavan = uretimTavani(state);
  const acik = is.hatlar.filter((h) => h.acik).slice(0, hatSlotSayisi(state));
  const hesaplar = acik
    .map((hat) => ({ tanim: hatTanimiGetir(profil, hat.id), hat }))
    .filter((x): x is { tanim: NonNullable<typeof x.tanim>; hat: typeof x.hat } => !!x.tanim)
    .map(({ tanim, hat }) => ({ h: hatHesapla(state, hat, tanim, b), hat }));
  // Gerçek yıl işlemeyle aynı sıra: önce toplam talep müşteri sayısını aşamaz (TALEP_TAVAN_ORANI), sonra üretim tavanı.
  const hamTalep = hesaplar.reduce((t, x) => t + x.h.talep, 0);
  const musteriTavani = musteriSayisi(state) * TALEP_TAVAN_ORANI;
  const musteriOlcek = hamTalep > musteriTavani && hamTalep > 0 ? musteriTavani / hamTalep : 1;
  const toplamTalep = hamTalep * musteriOlcek;
  const tavanOlcek = tavan !== null && toplamTalep > tavan ? tavan / toplamTalep : 1;
  // Depo kapasitesi: yıl sonunda en çok kapasite kadar mal satılabilir (stok depodan fazla tutulamaz).
  const kapasiteOlcek = toplamTalep * tavanOlcek > depoKapasitesi(is) && toplamTalep > 0 ? depoKapasitesi(is) / (toplamTalep * tavanOlcek) : 1;
  const olcek = musteriOlcek * tavanOlcek * kapasiteOlcek;
  for (const { h, hat } of hesaplar) {
    const talep = h.talep * olcek;
    satis += talep * h.birimFiyat;
    // Çürüme gerçek yıl işlemedeki gibi SATIŞTAN SONRA kalan stoğa (ana ürün çürüme bonusuyla) uygulanır; alım = satılan + çürüyen.
    const kalan = Math.max(0, hat.stok - talep);
    const kayip = kalan * curume * (anaUrunBonusu(state, hat.id)?.curumeCarpani ?? 1) * h.birimMaliyet;
    curumeKaybi += kayip;
    alim += talep * h.birimMaliyet + kayip;
  }
  const depo = dukkanGideri(state, b.giderEnflasyon);
  const aidat = satis * loncaAidatiOrani(pazarPayiHesapla(state));
  const brut = satis - alim - depo - aidat;
  const vergi = 0; // v72: ortak vergi Kazanç'tan alınır (hazinePayiKazanctan)
  const borcOdeme = is.tedarikci_borcu > 0 && brut - vergi > 0 ? Math.min(is.tedarikci_borcu, (brut - vergi) * BORC_ODEME_ORANI) : 0;
  const ongorulmeyen = beklenenKayiplar(state, Math.max(0, is.son_dokum?.satis ?? satis));
  return {
    ongorulmeyen: r2(ongorulmeyen),
    satis: r2(satis),
    alim: r2(alim),
    curume: r2(curumeKaybi),
    depo: r2(depo),
    aidat: r2(aidat),
    brut: r2(brut),
    vergi: r2(vergi),
    borcOdeme: r2(borcOdeme),
    net: r2(brut - vergi - borcOdeme - maas - ongorulmeyen),
    maas,
    gelir: r2(satis),
    // Yıllık talep gürültüsü satış, alım ve aidatı aynı oranda oynatır; depo/maaş sabit.
    netAlt: r2(brut - vergi - borcOdeme - maas - ongorulmeyen - TALEP_GURULTUSU * Math.max(0, satis - alim - aidat) ),
    netUst: r2(brut - vergi - borcOdeme - maas - ongorulmeyen + TALEP_GURULTUSU * Math.max(0, satis - alim - aidat) ),
  };
}

/**
 * Bütçe tahmini için beklenen yıllık nakit kaybı (ticaret/üretim): dış hırsızlık (takvim 9–11 yıl → yıllık ≈ 1/10) ve rakip saldırısı
 * (takvim 5–8 yıl, otorite korumasında +1 → yıllık ≈ 1/6,5; Koruma fiziksel saldırıyı engeller). Hasar gerçek yıl işlemedeki gibi
 * önceki yıl satışının yüzdesidir; ürün/stok kaybı ve çalışan sızdırması dahil değil (olaya bağlı).
 */
function beklenenKayiplar(state: CharacterState, gelirTaban: number): number {
  if (gelirTaban <= 0 || ilkYillarGuvenli(state)) return 0;
  const koruma = clamp(korumaHesapla(state).toplam, 0, 0.9);
  const ort = ([a, b]: [number, number]) => (a + b) / 2;
  // Dış hırsızlık
  const olas = hirsizlikOlasiliklari(korumaHesapla(state).toplam);
  const hirsizlikYuzde = HIRSIZLIK_SONUCLARI.reduce((t, k) => t + olas[k] * ort(HIRSIZLIK_KAYIPLARI[k].nakit), 0);
  const [hMin, hMax] = HIRSIZLIK_ARALIK_YIL;
  const hirsizlik = (gelirTaban * hirsizlikYuzde) / 100 / ((hMin + hMax) / 2);
  // Rakip saldırısı (yalnız aktif rakip varsa)
  let saldiri = 0;
  if (aktifRakipler(state).length > 0) {
    const kademe = rakipSaldiriKademesi(pazarPayiHesapla(state));
    const agirlik = SALDIRI_TUR_AGIRLIKLARI[kademe];
    const toplamAg = (Object.values(agirlik) as number[]).reduce((t, x) => t + x, 0);
    const i = kademe - 1;
    const nakit = (tur: SaldiriTuru) => (tur === "baskin" ? SALDIRI_HASARLARI.baskin.nakit[i] : tur === "sabotaj" ? SALDIRI_HASARLARI.sabotaj.nakit[i] : 0);
    let yuzde = 0;
    for (const tur of Object.keys(agirlik) as SaldiriTuru[]) {
      const engel = FIZIKSEL_SALDIRILAR.includes(tur) ? 1 - koruma : 1;
      yuzde += (agirlik[tur] / toplamAg) * nakit(tur) * engel;
    }
    yuzde *= RAKIP_BUYUK_SALDIRI_ORANI + (1 - RAKIP_BUYUK_SALDIRI_ORANI) * RAKIP_IKINCI_HASAR_CARPANI;
    const [sMin, sMax] = RAKIP_SALDIRI_ARALIK_YIL;
    const aralik = (sMin + sMax) / 2 + ((state.yonetim_iliski ?? 0) >= OTORITE_KORUMA_ESIGI ? RAKIP_SALDIRI_OTORITE_EKI_YIL : 0);
    saldiri = (gelirTaban * yuzde) / 100 / aralik;
  }
  return hirsizlik + saldiri;
}

/** Beklenen yıllık brüt kâr (satış − alım − depo − aidat; "yıllık kazanç" göstergesi ve ilk yıl tahmini). */
export function beklenenBrutKar(state: CharacterState, b: IsletmeBaglami): number {
  return isletmeButcesi(state, b).brut;
}

/** hesaplaMaasYillik'in işletme karşılığı: geçen yılın DÜKKAN NETİ (brüt − vergi − borç ödemesi − çalışan maaşları); ilk yıl beklenen net. Eksi olabilir (zarar). */
export function isletmeGelirTahmini(state: CharacterState, b: IsletmeBaglami): number {
  const is = state.isletme;
  if (!is) return 1;
  const d = is.son_dokum;
  if (d) return r2(d.brutKar - d.vergi - d.borcOdeme - (d.calisanMaasi ?? 0));
  return isletmeButcesi(state, b).net;
}

// ── Depoyu elle doldurma (v12) ──────────────────────────────────────────────
export interface DepoDoldurHat {
  hat: string;
  adet: number;
  birimMaliyet: number;
  tutar: number;
}
export interface DepoDoldurPlani {
  hedefYuzde: number;
  mevcutYuzde: number;
  kapasite: number;
  /** Elindeki parayla gerçekten alınacak adet ve ödenecek tutar (para eksiye düşmez). */
  adet: number;
  maliyet: number;
  hatlar: DepoDoldurHat[];
  /** Hedefe tam ulaşmak için gereken adet ve tutar. */
  tamAdet: number;
  tamMaliyet: number;
  /** Para hedefe yetmiyor mu? (veresiye payı dahil edildikten sonra bile) */
  yetersiz: boolean;
  elindekiPara: number;
  /** v27: `maliyet`in nakit yetmeyip tedarikçiden veresiye alınacak kısmı (borç olarak yazılır, kârdan ödenir). */
  veresiye: number;
  /** Bu alımdan sonra depo doluluğu (%). */
  ulasilacakYuzde: number;
}

/**
 * Depoyu kapasitenin `hedefYuzde`'sine kadar doldurmanın planı (parayı çekmez). Alınacak mal açık hatlara
 * beklenen talepleriyle orantılı dağıtılır (talep oyuncuya gösterilmez); maliyet = adet × güncel birim alış fiyatı.
 * v20: para hedefe yetmiyorsa yalnız parası yettiği kadar alınır (para asla eksiye düşmez); plan `yetersiz` ve
 * ulaşılacak yüzdeyi söyler.
 */
export function depoDoldurPlani(state: CharacterState, hedefYuzde: number, b: IsletmeBaglami): DepoDoldurPlani {
  const is = state.isletme;
  const profil = isletmeProfiliGetir(state.meslek, state.cag);
  if (!is || !profil || profil.mod === "cemaat" || profil.mod === "birlik") throw new Error("Bu mesleğin deposu yok.");
  if (!(DEPO_DOLDUR_YUZDELERI as readonly number[]).includes(hedefYuzde)) throw new Error("Geçersiz doldurma oranı.");
  const kapasite = depoKapasitesi(is);
  const mevcut = toplamStok(is);
  const hedefAdet = Math.floor((kapasite * hedefYuzde) / 100);
  const eksik = Math.max(0, hedefAdet - mevcut);
  const acik = is.hatlar.filter((h) => h.acik && !!hatTanimiGetir(profil, h.id)).slice(0, hatSlotSayisi(state));
  const hesaplar = acik.map((hat) => ({ hat, hs: hatHesapla(state, hat, hatTanimiGetir(profil, hat.id)!, b) }));
  const agirliklar = hesaplar.map((x) => Math.max(0, x.hs.talep));
  const toplamAgirlik = agirliklar.reduce((t, x) => t + x, 0);
  const pay = hesaplar.map((_, i) => (toplamAgirlik > 0 ? agirliklar[i] / toplamAgirlik : 1 / Math.max(1, hesaplar.length)));
  const adetler = pay.map((p) => Math.floor(eksik * p));
  let artan = hesaplar.length > 0 ? eksik - adetler.reduce((t, x) => t + x, 0) : 0;
  const sira = pay.map((p, i) => [p, i] as const).sort((x, y) => y[0] - x[0]);
  for (let k = 0; artan > 0 && sira.length > 0; k = (k + 1) % sira.length, artan--) adetler[sira[k][1]] += 1;
  const birimler = hesaplar.map((x) => x.hs.birimMaliyet);
  const toplamTutar = (a: number[]) => a.reduce((t, n, i) => t + n * birimler[i], 0);
  const tamAdet = adetler.reduce((t, x) => t + x, 0);
  const tamMaliyet = r2(toplamTutar(adetler));
  const elindekiPara = Math.max(0, r2(state.para));
  // v22: nakit −limit'e kadar harcanabilir (para eksideyse kalan hak o kadar azalır).
  const nakitHakki = Math.max(0, r2(state.para + STOK_EKSI_NAKIT_LIMITI * b.enflasyon));
  // v27: veresiye payı — kalan veresiye hakkı = tavan (tam depo dolumunun %60'ı) − mevcut tedarikçi borcu.
  const tamDepoMaliyeti = hesaplar.reduce((t, x, i) => t + kapasite * pay[i] * birimler[i], 0);
  const veresiyeHakki = Math.max(0, r2(tamDepoMaliyeti * VERESIYE_TAVAN_ORANI - (is.tedarikci_borcu ?? 0)));
  const butce = nakitHakki + veresiyeHakki;
  // Bütçe (nakit + veresiye hakkı) yetmiyorsa en kalabalık hattan birer birim düşerek yettiği kadarına in.
  const alinacak = [...adetler];
  while (toplamTutar(alinacak) > butce + 1e-9) {
    let en = -1;
    for (let i = 0; i < alinacak.length; i++) if (alinacak[i] > 0 && (en < 0 || alinacak[i] > alinacak[en])) en = i;
    if (en < 0) break;
    alinacak[en] -= 1;
  }
  const hatlar: DepoDoldurHat[] = hesaplar
    .map((x, i) => ({ hat: x.hat.id, adet: alinacak[i], birimMaliyet: r2(birimler[i]), tutar: r2(alinacak[i] * birimler[i]) }))
    .filter((x) => x.adet > 0);
  const adet = hatlar.reduce((t, x) => t + x.adet, 0);
  return {
    hedefYuzde,
    mevcutYuzde: kapasite > 0 ? Math.round((mevcut / kapasite) * 100) : 0,
    kapasite,
    adet,
    maliyet: r2(hatlar.reduce((t, x) => t + x.tutar, 0)),
    veresiye: r2(Math.max(0, hatlar.reduce((t, x) => t + x.tutar, 0) - nakitHakki)),
    hatlar,
    tamAdet,
    tamMaliyet,
    yetersiz: adet < tamAdet,
    elindekiPara,
    ulasilacakYuzde: kapasite > 0 ? Math.round(((mevcut + adet) / kapasite) * 100) : 0,
  };
}

/** Planı uygular: parayı hemen çeker (para eksiye düşmez; yetmeyen kısım alınmaz), stoğu ekler, yıl içi alım sayacına yazar. */
export function depoyuDoldur(state: CharacterState, hedefYuzde: number, b: IsletmeBaglami): DepoDoldurPlani {
  const plan = depoDoldurPlani(state, hedefYuzde, b);
  const is = state.isletme!;
  if (plan.adet <= 0) return plan;
  // Nakit önce kullanılır (−50'ye kadar eksiye inebilir); yetmeyen kısım veresiye (tedarikçi borcu) olur.
  state.para = r2(state.para - (plan.maliyet - plan.veresiye));
  if (plan.veresiye > 0) is.tedarikci_borcu = r2((is.tedarikci_borcu ?? 0) + plan.veresiye);
  is.yil_alim = r2((is.yil_alim ?? 0) + plan.maliyet);
  if (!is.yil_alinan) is.yil_alinan = {};
  for (const h of plan.hatlar) {
    const hat = is.hatlar.find((x) => x.id === h.hat)!;
    hat.stok += h.adet;
    is.yil_alinan[h.hat] = (is.yil_alinan[h.hat] ?? 0) + h.adet;
  }
  return plan;
}

/**
 * v15: depo HER yıl başı kendiliğinden kapasitesine kadar (para yettiği kadar) dolar; oyuncunun ayarı yok.
 * Talep kapasiteyi aşarsa karşılanamayan talep müşteri kaybına yol açar → çözüm depoyu büyütmek.
 * Ticaret/üretim modu dışında (Din Adamı) etkisiz.
 */
export function otomatikDepoDoldur(state: CharacterState, b: IsletmeBaglami): DepoDoldurPlani | null {
  const profil = isletmeProfiliGetir(state.meslek, state.cag);
  if (!state.isletme || !profil || profil.mod === "cemaat" || profil.mod === "birlik") return null;
  return depoyuDoldur(state, 100, b);
}

/** v20: her hat için o yılın piyasa sapması: alış ±%3, satış ±%2 (yıl boyu sabit). */
export function piyasaSapmasiniYenile(state: CharacterState): void {
  const is = state.isletme;
  if (!is) return;
  const sapma: Record<string, { alis: number; satis: number }> = {};
  for (const h of is.hatlar) {
    sapma[h.id] = {
      alis: 1 + (Math.random() * 2 - 1) * PIYASA_SAPMA_ALIS,
      satis: 1 + (Math.random() * 2 - 1) * PIYASA_SAPMA_SATIS,
    };
  }
  is.piyasa_sapma = sapma;
  is.piyasa_sapma_yili = state.yil;
}

// ── Vergi ───────────────────────────────────────────────────────────────────
/** Ortak vergi ayarı (v72): olay çarpanı (`vergi_carpan`, süresi dolmamışsa) + Din Adamı öğretisinin vergi indirimi. Kademeler `HAZINE_KADEMELERI`. */
export function vergiAyari(state: CharacterState): { carpan: number; indirim: number } {
  const aktif = state.vergi_carpan_bitis_yili != null && state.yil <= state.vergi_carpan_bitis_yili;
  const carpan = (aktif ? state.vergi_carpan ?? 1 : 1) * sehirCarpani(state, "vergi"); // şehir politikaları/binaları (§55): vergi artıran/düşüren, tüm meslekler
  const cm = state.isletme?.cemaat;
  const indirim = state.meslek === "Din Adamı" && cm ? ogretiToplami(cm.ogretiler).vergiPuan : 0;
  return { carpan, indirim };
}

/** Gösterim için en yüksek dilimin etkin oranı (0-1). */
export function vergiOrani(state: CharacterState): number {
  const { carpan, indirim } = vergiAyari(state);
  const enUst = HAZINE_KADEMELERI[HAZINE_KADEMELERI.length - 1][2];
  return vergiKademeOrani(enUst, carpan, indirim);
}

// ── Hırsızlık ───────────────────────────────────────────────────────────────
export type HirsizlikSonucu = "agir" | "rahat" | "kismi" | "engellendi" | "sans";
const HIRSIZLIK_SONUCLARI: HirsizlikSonucu[] = ["agir", "rahat", "kismi", "engellendi", "sans"];
/** Koruma → [ağır, rahat, kısmi, tam engel, şans eseri] yüzdeleri (parçalı doğrusal; 0,5'e kadar tam engel yok, 0,5'ten sonra şans eseri sıfırlanır). */
const HIRSIZLIK_NOKTALARI: [number, number[]][] = [
  [0, [30, 40, 5, 0, 25]],
  [0.5, [18, 26, 36, 0, 20]],
  [0.6, [14, 20, 32, 34, 0]],
  [0.9, [4, 6, 12, 78, 0]],
  [1, [1, 2, 6, 91, 0]],
];

export function hirsizlikOlasiliklari(koruma: number): Record<HirsizlikSonucu, number> {
  const s = clamp(koruma, 0, 1);
  let v = HIRSIZLIK_NOKTALARI[HIRSIZLIK_NOKTALARI.length - 1][1];
  for (let i = 0; i < HIRSIZLIK_NOKTALARI.length - 1; i++) {
    const [s0, v0] = HIRSIZLIK_NOKTALARI[i];
    const [s1, v1] = HIRSIZLIK_NOKTALARI[i + 1];
    if (s >= s0 && s <= s1) {
      const t = s1 === s0 ? 0 : (s - s0) / (s1 - s0);
      v = v0.map((x, j) => x + (v1[j] - x) * t);
      break;
    }
  }
  const toplam = v.reduce((a, b) => a + b, 0) || 100;
  const sonuc = {} as Record<HirsizlikSonucu, number>;
  HIRSIZLIK_SONUCLARI.forEach((k, i) => (sonuc[k] = v[i] / toplam));
  return sonuc;
}

/** Sonuç başına [depodan çalınan stok %, nakit hasarı %] — nakit: geçen yılın TOPLAM satışına göre, eldeki nakitle sınırlı DEĞİL. */
export const HIRSIZLIK_KAYIPLARI: Record<HirsizlikSonucu, { urun: [number, number]; nakit: [number, number] }> = {
  agir: { urun: [40, 55], nakit: [15, 22] },
  rahat: { urun: [25, 40], nakit: [10, 15] },
  kismi: { urun: [6, 14], nakit: [0, 4] },
  engellendi: { urun: [0, 0], nakit: [0, 0] },
  sans: { urun: [0, 0], nakit: [0, 0] },
};

/** v20: dış hırsızlık takvimi — önceki olaydan (ya da işletme kuruluşundan) 9–11 yıl sonra. */
export const HIRSIZLIK_ARALIK_YIL: [number, number] = [9, 11];
export function hirsizlikSonrakiYil(yil: number, rnd: () => number = Math.random): number {
  const [a, b] = HIRSIZLIK_ARALIK_YIL;
  return yil + a + Math.floor(rnd() * (b - a + 1));
}

function stokAzalt(is: IsletmeDurumu, oran: number): number {
  let kayip = 0;
  for (const hat of is.hatlar) {
    const k = Math.floor(hat.stok * oran);
    hat.stok -= k;
    kayip += k;
  }
  return kayip;
}

// ── Yıllık işleme ───────────────────────────────────────────────────────────
export interface IsletmeYilSonucu {
  net: number;
  /** Yıl içinde elle yapılan alımların (para o zaman çekildi) tutarı: yıl sonu nakit etkisi = net + önOdenenAlim. */
  onOdenenAlim: number;
  dokum: IsletmeDokum;
}

export function sureleriKontrolEt(state: CharacterState, uyarilar: IsletmeUyari[]): void {
  const is = state.isletme!;
  if (state.vergi_carpan_bitis_yili != null && state.yil > state.vergi_carpan_bitis_yili) {
    if ((state.vergi_carpan ?? 1) < 1) uyarilar.push({ kod: "vergi_indirimi_bitti" });
    state.vergi_carpan = 1;
    state.vergi_carpan_bitis_yili = null;
  }
  if (is.imtiyazlar) {
    for (const [id, bitis] of Object.entries(is.imtiyazlar)) {
      if (state.yil > bitis) {
        delete is.imtiyazlar[id];
        if (id === "tekel_ruhsati") is.tekel_hat = null;
        uyarilar.push({ kod: "imtiyaz_bitti", hat: id });
      }
    }
  }
}

/** Düşük sadakatli çalışanlar sızdırır, çalar, ayrılır (her işletme modu için ortak). */
export function calisanSadakatKontrolleri(
  state: CharacterState,
  gelirTaban: number,
  uyarilar: IsletmeUyari[],
  /** true: sızdırma ve iç hırsızlık yok (Asker: subaylar çalmaz); yalnız ayrılma riski kalır. */
  hirsizlikYok = false
): { nakitHasar: number; ekstraGider: number } {
  const is = state.isletme!;
  const rakip = aktifRakip(state);
  let nakitHasar = 0;
  let ekstraGider = 0;
  for (const uye of [...state.ekip]) {
    if (!uye.rol_turu || uye.sadakat >= SADAKAT_RISK_ESIGI) continue;
    const risk = SADAKAT_RISK_ESIGI - uye.sadakat;
    if (!hirsizlikYok && (uye.sizdirma_son_yil === undefined || state.yil - uye.sizdirma_son_yil >= SADAKAT_OLAY_COOLDOWN_YIL) && Math.random() < risk / 200) {
      uye.sizdirma_son_yil = state.yil;
      // Hedefli: sızdırılan müşteri tamamen rakibe geçer (%2–4).
      if (rakip) musteriAktar(state, "oyuncu", rakipGrubu(rakip.ad), state.meslek_musteri * (0.02 + Math.random() * 0.02));
      uyarilar.push({ kod: "sizdirma", isim: uye.isim });
    }
    if (!hirsizlikYok && (uye.ic_hirsizlik_son_yil === undefined || state.yil - uye.ic_hirsizlik_son_yil >= SADAKAT_OLAY_COOLDOWN_YIL) && Math.random() < risk / 250) {
      uye.ic_hirsizlik_son_yil = state.yil;
      const urunYuzde = 5 + Math.random() * 7;
      const nakitYuzde = 3 + Math.random() * 3;
      stokAzalt(is, urunYuzde / 100);
      const tutar = r2(gelirTaban * (nakitYuzde / 100));
      nakitHasar += tutar;
      uyarilar.push({ kod: "ic_hirsizlik", isim: uye.isim, urunYuzde: Math.round(urunYuzde), nakitYuzde: Math.round(nakitYuzde), tutar });
    }
    if (Math.random() < risk / 500) {
      state.ekip = state.ekip.filter((e) => e.id !== uye.id);
      ekstraGider += uye.maas * 1.5;
      uyarilar.push({ kod: "calisan_ayrildi", isim: uye.isim });
    }
  }
  return { nakitHasar, ekstraGider };
}

/** Yıl işleme + yıl sonu "Beklenen / gerçekleşen" özeti: gösterilen Kazanç ile gerçek arasındaki fark bildirimle açıklanır. */
export function isletmeYilIsle(state: CharacterState, b: IsletmeBaglami): IsletmeYilSonucu {
  const beklenen = isletmeButcesi(state, b).net;
  const sonuc = isletmeYilIsleIc(state, b);
  const gercek = sonuc.net;
  // Asker'de "beklenen / gerçekleşen" özeti yok (ordu için ayrı çatışma ve savaş ekranları var).
  if (state.meslek !== "Asker" && Math.abs(gercek - beklenen) >= Math.max(1, 0.1 * Math.abs(beklenen))) {
    const kodlar = sonuc.dokum.uyarilar.map((u) => u.kod);
    const var_ = (...k: string[]) => kodlar.some((c) => k.includes(c));
    const sebep: IsletmeUyari["sebep"] = var_("baris_catisma", "savas_ganimet", "yagma", "esir")
      ? "ganimet"
      : var_("hirsizlik", "ic_hirsizlik", "rakip_saldiri", "sizdirma", "calisan_ayrildi")
        ? "kayip"
        : "piyasa";
    sonuc.dokum.uyarilar.push({ kod: "kazanc_ozet", beklenen: r2(beklenen), tutar: r2(gercek), sebep });
  }
  return sonuc;
}

function isletmeYilIsleIc(state: CharacterState, b: IsletmeBaglami): IsletmeYilSonucu {
  const is = state.isletme!;
  const profil = isletmeProfiliGetir(state.meslek, state.cag)!;
  if (profil.mod === "cemaat") return cemaatYilIsle(state, b);
  if (profil.mod === "birlik") return birlikYilIsle(state, b);
  const kapasite = depoKapasitesi(is);
  const uyarilar: IsletmeUyari[] = [];
  const slot = hatSlotSayisi(state);
  const acik = is.hatlar.filter((h) => h.acik && !!hatTanimiGetir(profil, h.id)).slice(0, slot);
  const eskiMusteri = musteriSayisi(state);
  // v12: nakit hasarlar (hırsızlık, baskın, sızdırma) geçen yılın TOPLAM gelirine (satış) göre hesaplanır, kâra göre değil.
  const oncekiGelir = is.son_dokum ? is.son_dokum.satis : isletmeButcesi(state, b).satis;
  const gelirTaban = Math.max(0, oncekiGelir);
  let nakitHasar = 0;
  let ekstraGider = 0;

  sureleriKontrolEt(state, uyarilar);
  calisanlariGelistir(state);
  calisanMaaslariniGuncelle(state, b.giderEnflasyon);

  // 1. Talep (yılın gürültüsüyle). v12: alım yıl sonunda otomatik DEĞİL — oyuncu depoyu yıl içinde elle doldurur (depoyuDoldur).
  const planlar = acik.map((hat) => {
    const tanim = hatTanimiGetir(profil, hat.id)!;
    const hs = hatHesapla(state, hat, tanim, b);
    return { hat, tanim, hs, talep: hs.talep * (1 - TALEP_GURULTUSU + Math.random() * 2 * TALEP_GURULTUSU) };
  });
  // v24: toplam talep müşteri sayısını (×1,0) aşamaz; aşarsa hatlara orantılı kısılır.
  const hamToplamTalep = planlar.reduce((t, x) => t + x.talep, 0);
  const talepTavani = eskiMusteri * TALEP_TAVAN_ORANI;
  if (hamToplamTalep > talepTavani && hamToplamTalep > 0) {
    const k = talepTavani / hamToplamTalep;
    for (const x of planlar) x.talep *= k;
  }
  // Zanaatkâr'da depo HAMMADDE tutar (1 hammadde = 1 ürün); üretim tavanı alımı değil SATIŞI sınırlar (adım 5).
  const tavan = uretimTavani(state);
  const alim = is.yil_alim ?? 0; // yıl içinde ödenmiş alımlar (para zaten çekildi; yıl sonu nakit etkisinde geri eklenir)
  const alinanlar: Record<string, number> = { ...(is.yil_alinan ?? {}) };

  // 2. Çalışan sadakati: düşük sadakatli çalışan sızdırır, çalar, ayrılır.
  const rakip = aktifRakip(state); // saldırgan / sızdırma hedefi: en büyük aktif rakip
  const sadakat = calisanSadakatKontrolleri(state, gelirTaban, uyarilar);
  nakitHasar += sadakat.nakitHasar;
  ekstraGider += sadakat.ekstraGider;

  // 3. Dış hırsızlık (v20): kesin takvim — önceki olaydan 9–11 yıl sonra (ilk 7 yıl yok); o yıl depo boşsa ertesi yıla kayar.
  //    Sonucu Koruma belirler; depodan çalınan stok ve nakit hasarı (önceki yıl satışının %'si) iki ayrı orandır.
  const stokPik = toplamStok(is);
  if (is.hirsizlik_sonraki_yil == null) is.hirsizlik_sonraki_yil = hirsizlikSonrakiYil(is.baslangic_yili ?? state.yil);
  if (!ilkYillarGuvenli(state) && state.yil >= is.hirsizlik_sonraki_yil && stokPik >= 5) {
    is.hirsizlik_son_yil = state.yil;
    is.hirsizlik_sonraki_yil = hirsizlikSonrakiYil(state.yil);
    const olas = hirsizlikOlasiliklari(korumaHesapla(state).toplam);
    let zar = Math.random();
    let sonuc: HirsizlikSonucu = "sans";
    for (const k of HIRSIZLIK_SONUCLARI) {
      zar -= olas[k];
      if (zar <= 0) {
        sonuc = k;
        break;
      }
    }
    const kayip = HIRSIZLIK_KAYIPLARI[sonuc];
    const urunYuzde = araliktaOnd(kayip.urun);
    const nakitYuzde = araliktaOnd(kayip.nakit);
    if (urunYuzde > 0) stokAzalt(is, urunYuzde / 100);
    const tutar = r2(gelirTaban * (nakitYuzde / 100));
    nakitHasar += tutar;
    uyarilar.push({ kod: "hirsizlik", sonuc, urunYuzde: Math.round(urunYuzde), nakitYuzde: Math.round(nakitYuzde), tutar });
  }

  // 4. Rakip saldırısı (v8.2): zar yok, takvim — bir sonraki saldırı yılı 4–9 yıl sonraya konur; kademe sabit pay aralığından.
  const pay = pazarPayiHesapla(state);
  const kademe = rakipSaldiriKademesi(pay);
  const aktifler = aktifRakipler(state);
  if (kademe >= 2 && rakip) {
    rakip.husumet = clamp(rakip.husumet + 3, 0, 100);
  }
  const otoriteKoruma = (state.yonetim_iliski ?? 0) >= OTORITE_KORUMA_ESIGI;
  if (state.rakip_sonraki_saldiri_yili == null) state.rakip_sonraki_saldiri_yili = rastgeleSaldiriYili(state.yil, otoriteKoruma);
  if (!ilkYillarGuvenli(state) && state.yil >= state.rakip_sonraki_saldiri_yili) {
    state.rakip_sonraki_saldiri_yili = rastgeleSaldiriYili(state.yil, otoriteKoruma);
    if (aktifler.length > 0) {
      const buyuk = rakip!;
      const kucukler = aktifler.filter((r) => r !== buyuk);
      const saldiran = kucukler.length > 0 && Math.random() >= RAKIP_BUYUK_SALDIRI_ORANI ? kucukler[Math.floor(Math.random() * kucukler.length)] : buyuk;
      state.rakip_saldiri_son_yil = state.yil;
      const tur = saldiriTuruSec(kademe);
      // İçerden sızma: sadakati düşük bir çalışan rakibe satılır → hasar artar, güvenlik devre dışı.
      const sizan = state.ekip
        .filter((u) => u.rol_turu && u.sadakat < SADAKAT_RISK_ESIGI)
        .sort((x, y) => x.sadakat - y.sadakat)[0];
      const carpan = (saldiran === buyuk ? 1 : RAKIP_IKINCI_HASAR_CARPANI) * (sizan ? SIZMA_HASAR_CARPANI : 1);
      const uyari: IsletmeUyari = { kod: "rakip_saldiri", sonuc: tur, rakip: saldiran.ad, ...(sizan ? { sizma: true, isim: sizan.isim } : {}) };
      const engel = clamp(korumaHesapla(state).toplam, 0, 0.9);
      if (FIZIKSEL_SALDIRILAR.includes(tur) && !sizan && Math.random() < engel) {
        uyari.engellendi = true;
      } else {
        const i = kademe - 1;
        if (sizan) sizan.sadakat = Math.max(0, sizan.sadakat - SIZMA_SADAKAT_KAYBI);
        let nakitYuzde = 0;
        let musteriYuzde = 0;
        if (tur === "baskin") nakitYuzde = SALDIRI_HASARLARI.baskin.nakit[i];
        if (tur === "sabotaj") {
          const [mn, mx] = SALDIRI_HASARLARI.sabotaj.stok;
          const urunYuzde = (mn + Math.random() * (mx - mn)) * carpan;
          stokAzalt(is, Math.min(1, urunYuzde / 100));
          uyari.urunYuzde = Math.round(urunYuzde);
          nakitYuzde = SALDIRI_HASARLARI.sabotaj.nakit[i];
        }
        if (tur === "iftira") {
          const sohret = SALDIRI_HASARLARI.iftira.sohret[i] * carpan;
          state.un = Math.max(0, state.un - sohret);
          uyari.sohretKaybi = Math.round(sohret * 10) / 10;
          musteriYuzde = SALDIRI_HASARLARI.iftira.musteri[i];
        }
        if (tur === "musteri_calma") musteriYuzde = SALDIRI_HASARLARI.musteri_calma.musteri[i];
        if (nakitYuzde > 0) {
          const yuzde = nakitYuzde * carpan;
          const tutar = r2(gelirTaban * (yuzde / 100));
          nakitHasar += tutar;
          uyari.nakitYuzde = Math.round(yuzde);
          uyari.tutar = tutar;
        }
        if (musteriYuzde > 0) {
          // Hedefli: kaybedilen müşteri (ondalıklı) tamamen saldıran rakibe geçer.
          const kayip = musteriAktar(state, "oyuncu", rakipGrubu(saldiran.ad), state.meslek_musteri * (musteriYuzde * carpan / 100));
          uyari.musteriKaybi = Math.round(kayip * 10) / 10;
        }
      }
      uyarilar.push(uyari);
    }
  }

  // 5. Satış (stok hedefe göre alınmış; hırsızlık sonrası kalanı satılır).
  let satis = 0;
  let toplamTalep = 0;
  let toplamKarsilanamayan = 0;
  const satirlar: IsletmeDokum["hatlar"] = [];
  // Üretim modunda (Zanaatkâr) yıllık üretim tavanı toplam satışı sınırlar; tavan aşılırsa tüm hatlar orantılı kısılır.
  const satisHakki = planlar.map((p) => Math.min(p.hat.stok, Math.round(p.talep)));
  const toplamHak = satisHakki.reduce((t, x) => t + x, 0);
  let tavanOlcek = 1;
  if (tavan !== null && toplamHak > tavan) {
    tavanOlcek = tavan / toplamHak;
    uyarilar.push({ kod: "uretim_tavani" });
  }
  let satilanToplam = 0;
  planlar.forEach((p, i) => {
    const talepAdet = Math.round(p.talep);
    const satilan = Math.floor(satisHakki[i] * tavanOlcek);
    satilanToplam += satilan;
    p.hat.stok -= satilan;
    satis += satilan * p.hs.birimFiyat;
    toplamTalep += talepAdet;
    const karsilanamayan = Math.max(0, talepAdet - satilan);
    toplamKarsilanamayan += karsilanamayan;
    if (talepAdet > 0 && karsilanamayan > 0) {
      uyarilar.push({ kod: "stok_bitti", hat: p.hat.id });
    }
    satirlar.push({ id: p.hat.id, talep: talepAdet, satilan, alinan: alinanlar[p.hat.id] ?? 0, stokSonu: p.hat.stok, birimMaliyet: r2(p.hs.birimMaliyet), birimFiyat: r2(p.hs.birimFiyat) });
    p.hat.son_talep = talepAdet;
    p.hat.son_satis = satilan;
  });

  // 6. Depo: çürüme (kademeye göre, kapalı hatlar dahil) + yalnız kademeye bağlı sabit bakım.
  const sehirGider = sehirCarpani(state, "gider"); // şehir "gider" etkisi dükkân giderini de kapsar (dukkanGideri ile aynı)
  const yatirimMasrafi = yatirimYillikMasrafi(state, b.giderEnflasyon) * sehirGider;
  const depoMasrafi = r2(depoBakimMasrafi(is, b.giderEnflasyon) * sehirGider + yatirimMasrafi); // dükkân gideri
  const curume = curumeOrani(is);
  let curumeKaybi = 0;
  for (const hat of is.hatlar) {
    const tanim = hatTanimiGetir(profil, hat.id);
    if (!tanim) continue;
    const once = hat.stok;
    hat.stok = Math.round(hat.stok * (1 - curume * (anaUrunBonusu(state, hat.id)?.curumeCarpani ?? 1)));
    const plan = planlar.find((p) => p.hat.id === hat.id);
    curumeKaybi += (once - hat.stok) * (plan ? plan.hs.birimMaliyet : tanim.birimMaliyet * b.giderEnflasyon);
    if (hat.stok > 0 && !hat.acik && hat.stok >= 20) uyarilar.push({ kod: "fazla_stok", hat: hat.id });
  }

  // 7. Müşteri sayısı: sabit +1 ve yüzdelik büyüme (şöhret + fiyat + tanıtım + müşteri çalışanları); mal biterse kayıp.
  //    Kazanç/kayıp diğer gruplardan büyüklükleriyle orantılı alınır/verilir (piyasa.ts).
  const musteriRolu = state.ekip.reduce((t, u) => {
    const bn = calisanBonusu(u);
    return t + (bn?.tur === "musteri" ? bn.deger : 0);
  }, 0);
  const karsilanamayanOrani = toplamTalep > 0 ? toplamKarsilanamayan / toplamTalep : 0;
  // Stok yetmediyse ve sebep kapasite değil paraysa (yıl başı alım nakit+veresiye ile tamamlanamadı), oyuncuya ayrıca söylenir.
  if (is.alim_yetersiz && karsilanamayanOrani > 0) uyarilar.push({ kod: "alim_yetersiz" });
  is.alim_yetersiz = false;
  // İlk yetmeme yalnız uyarıdır (hat bazlı "stok_bitti"). Hemen ardından ikinci yıl da karşılanamazsa — ve kayıp
  // sürdükçe sonraki yıllarda da — son iki yılın karşılanamayan oranlarının ortalamasının %30'u kadar müşteri gider.
  const oncekiOran = is.onceki_karsilanamayan_orani ?? 0;
  if (karsilanamayanOrani > 0 && oncekiOran > 0) {
    const ortalamaOran = (karsilanamayanOrani + oncekiOran) / 2;
    musteriKaydir(state, "oyuncu", -state.meslek_musteri * ortalamaOran * KITLE_KAYIP_KESRI);
    uyarilar.push({ kod: "kitle_kaybi" });
  }
  is.onceki_karsilanamayan_orani = karsilanamayanOrani;
  if (satis > 0) {
    const fiyatEtkisi =
      planlar.length > 0 ? planlar.reduce((t, p) => t + (FIYAT_POLITIKASI[p.hat.fiyat]?.pay ?? 0), 0) / planlar.length : 0;
    const cesitlilik = Math.max(0, planlar.length - 1) * HAT_CESITLILIK_MUSTERI; // her ek açık hat: ürün çeşitliliği
    // v27: tüm kaynaklar yıllık TAM müşteri sayısıdır (şöhret, fiyat, tanıtım, müşteri çalışanı, çeşitlilik, yatkınlık, eş).
    const ham = sohretMusteriSayisi(state.un) + fiyatEtkisi + tanitimBuyumesi(state) + musteriRolu + cesitlilik + yatkinlikMusteriBuyumesi(state) + esMusteriBuyumesi(state);
    const mevcutPay = pazarPayiHesapla(state);
    // Pay büyüdükçe pozitif artış doyar (pay %68'e yaklaşınca sıfır); eksi etkiler tam işler.
    // Veba sürerken pozitif artış %70 kısılır (v10). Kısılan değer olasılıklı yuvarlamayla yine tam sayıya iner.
    const vebaKisma = state.veba?.aktif ? VEBA_ARTIS_CARPANI : 1;
    const sayi = ham > 0 ? ham * Math.max(0, 1 - mevcutPay / PAY_DOYMA_ESIGI) * vebaKisma : ham;
    musteriKaydir(state, "oyuncu", olasilikliYuvarla(sayi));
  }

  // 7b. Aranma gölgesi (v10): gelir kısmak yerine yıllık müşteri/inanan ve ahlak kaybı (1★ %1·0.3 · 2★ %2.5·0.6 · 3★ %4·1.0).
  const aranmaKaybi = aranmaMusteriKaybi(state.suc_seviyesi);
  if (aranmaKaybi > 0) {
    musteriKaydir(state, "oyuncu", -state.meslek_musteri * aranmaKaybi);
    state.ahlak = Math.max(0, state.ahlak - aranmaAhlakKaybi(state.suc_seviyesi));
  }

  // 8. Brüt kâr, vergi, borç.
  const loncaAidati = r2(satis * loncaAidatiOrani(pazarPayiHesapla(state)));
  const brutKar = r2(satis - alim - depoMasrafi - loncaAidati);
  // v72: dükkândan vergi alınmaz; ortak vergi yıl sonunda Kazanç'tan (ele kalan) tek kalem olarak düşer (`hazinePayiKazanctan`).
  const vOran = vergiOrani(state);
  const vergi = 0;
  let borcOdeme = 0;
  const vergiSonrasi = brutKar - vergi;
  if (is.tedarikci_borcu > 0 && vergiSonrasi > 0) {
    borcOdeme = r2(Math.min(is.tedarikci_borcu, vergiSonrasi * BORC_ODEME_ORANI));
    is.tedarikci_borcu = r2(is.tedarikci_borcu - borcOdeme);
  }
  // v29: çalışan maaşları dükkân netinin İÇİNDEDİR.
  const calisanMaasi = r2(state.ekip.reduce((t, u) => t + u.maas, 0));
  const net = r2(brutKar - vergi - borcOdeme - nakitHasar - ekstraGider - calisanMaasi);

  // 9. Toplam pazar büyüklüğü (dönem/savaş/veba): herkesin müşterisi aynı oranda değişir.
  pazarOlcekle(state, 1 + pazarBuyumeOrani(state));
  const yeniMusteri = musteriSayisi(state);

  const dokum: IsletmeDokum = {
    yil: state.yil,
    satis: r2(satis),
    alim: r2(alim),
    depoMasrafi: r2(depoMasrafi),
    yatirimMasrafi,
    loncaAidati,
    calisanMaasi,
    nakitHasar: r2(nakitHasar),
    ekstraGider: r2(ekstraGider),
    curumeKaybi: r2(curumeKaybi),
    brutKar,
    borcOdeme,
    net,
    vergi,
    vergiOrani: vOran,
    pazarPayi: Math.round(pazarPayiHesapla(state) * 100),
    musteri: Math.round(yeniMusteri * 10) / 10,
    musteriDegisim: Math.round((yeniMusteri - eskiMusteri) * 10) / 10,
    pazarMusteri: state.pazar_musteri,
    hatlar: satirlar,
    ...(tavan !== null ? { uretim: { tavan, kullanilan: satilanToplam } } : {}),
    uyarilar,
  };
  is.son_dokum = dokum;
  is.yil_alim = 0;
  is.yil_alinan = {};
  adaylariGerekirseYenile(state);
  piyasaSapmasiniYenile(state); // bir sonraki yılın alış/satış sapması
  return { net, onOdenenAlim: r2(alim), dokum };
}
