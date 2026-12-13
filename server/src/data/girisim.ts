/**
 * Büyük Girişim (v84–v86): Tüccar / Zanaatkâr / Din Adamı için kısa 3–5 / uzun 6–9 yıllık, 2–4 aşamalı, oyuncunun kendi başlattığı yatırım aksiyonu.
 * Para yatırılır, süre sonunda tek zarla geri alınmaya çalışılır. Kurallar `game/girisim.ts`'te; burada yalnız SAYILAR ve METİN var.
 *
 * v86: HİÇBİR değer sabit değildir — taban başarı, kâr, risk profili, modül, ortak, haber şıkkı, tecrübe, kalıcı bonus hep bir ARALIKTIR
 * (`Aralik = [alt, üst]`). Aralıktan çekim, yıl + proje/modül/şık anahtarıyla TOHUMLANIR (`game/girisim.ts aralikCek`): ekranda görünen sayı
 * ile başlatılan sayı aynıdır, ertesi yıl yeniden çekilir. Ortak adayının değerleri havuz kurulurken çekilip adayda saklanır.
 * Tüm aralıklar simülasyonla (`scripts/simulateGirisim.ts`) ayarlanan taslak değerlerdir; mantığa dokunmadan buradan değişir.
 *
 * Baz mantık: ek donatı ve ortak primi kârı büyütmez (yalnız kalite kârı büyütür), başarı şansını/yükü değiştirir;
 * ortakla girince sermaye payın = kâr/zarar payındır (ortak aynı oranda yatırır), ihanet ve ortak primi ortağın bedelidir.
 */
import { GIRISIM_PROJELERI, type ProjeCifti } from "./girisimProjeleri";
import { girisimProjeHaberi } from "./girisimHaberleri";

/** [alt, üst] — iki uç da dahil. */
export type Aralik = [number, number];

export type GirisimMeslek = "Tüccar" | "Zanaatkâr" | "Din Adamı";
export const GIRISIM_MESLEKLERI: GirisimMeslek[] = ["Tüccar", "Zanaatkâr", "Din Adamı"];
export type GirisimSeviye = 1 | 2;

export interface GirisimMetin {
  tr: string;
  en: string;
}

export interface GirisimSeviyeTanimi {
  /** Süre aralığı (yıl, tam sayı). */
  sure: [number, number];
  /** Toplam operasyon sermayesi = mesleğin brüt yıllık geliri × bu oran. */
  sermayeOrani: number;
  /** Enflasyonsuz alt sınır (brüt gelir çok düşükse bile bu kadar sermaye gerekir). */
  sermayeTaban: number;
  /** Hiçbir etki yokken temel başarı şansı (yüzde puanı), her yıl/proje için aralıktan çekilir. */
  tabanBasari: Aralik;
  /** Başarıda, toplam sermayenin kesri olarak NET kâr (sermaye geri ayrıca iade edilir); aralıktan çekilir. */
  netKar: Aralik;
  /** Süre içinde planlanan ulak (haber) sayısı aralığı; her haber ayrı bir evrede çıkar. */
  ulakSayisi: [number, number];
  /** Ulak şıklarının başarı/kâr etkisi çarpanı (haber sayısı az olduğundan haber başı etki büyütülür). */
  ulakOlcek: number;
  /** Ulak şıklarının parasal maliyet oranı çarpanı (sermaye × oran × bu). */
  ulakMaliyetOlcek: number;
}

export const GIRISIM_SEVIYELERI: Record<GirisimSeviye, GirisimSeviyeTanimi> = {
  1: { sure: [3, 5], sermayeOrani: 0.5, sermayeTaban: 15, tabanBasari: [40, 45], netKar: [1.75, 2.05], ulakSayisi: [1, 2], ulakOlcek: 1.5, ulakMaliyetOlcek: 2.5 },
  2: { sure: [6, 9], sermayeOrani: 1.2, sermayeTaban: 40, tabanBasari: [35, 40], netKar: [3.0, 3.6], ulakSayisi: [2, 3], ulakOlcek: 1.2, ulakMaliyetOlcek: 2.0 },
};

/** Başarı şansı (yüzde) alt/üst sınırı: hiçbir girişim kesin ya da imkânsız olmaz. */
export const GIRISIM_BASARI_SINIRI: [number, number] = [5, 95];

/**
 * Proje risk karakteri (v87): her ülke×meslek×seviye çiftinde iki proje vardır — biri Güvenli, biri Riskli.
 * Güvenli = yüksek şans, düşük kâr; Riskli = düşük şans, yüksek kâr. İki profil arasındaki fark proje + yıl için
 * aralıktan çekilir (sabit değil): şans farkı `GIRISIM_PROFIL_FARKI` puan (güvenliye +yarısı, riskliye −yarısı),
 * kâr oranı `GIRISIM_PROFIL_KAR_ORANI` kat (güvenli ×1/√oran, riskli ×√oran; ortalama kazanç dengede kalır).
 */
export type GirisimProfil = "guvenli" | "riskli";
export const GIRISIM_PROFIL_FARKI: Aralik = [18, 26];
export const GIRISIM_PROFIL_KAR_ORANI: Aralik = [1.6, 2.1];
export const GIRISIM_PROFILLERI: Record<GirisimProfil, { ad: GirisimMetin }> = {
  guvenli: { ad: { tr: "Güvenli", en: "Safe" } },
  riskli: { ad: { tr: "Riskli", en: "Risky" } },
};

/**
 * Tecrübe: başarısız her denemeden sonra AYNI projede şans artar. Her başarısızlıkta eklenen puan aralıktan çekilir
 * (tekrarlanabilir [1,3], kalıcı/tekrar edilemeyen [4,6]); birikim tavanlıdır; tekrarlanabilir projede başarıyla sıfırlanır.
 */
export const GIRISIM_TECRUBE: { tekrar: Aralik; kalici: Aralik; tavanTekrar: number; tavanKalici: number } = {
  tekrar: [1, 3],
  kalici: [4, 6],
  tavanTekrar: 6,
  tavanKalici: 15,
};

/**
 * Kalıcı projeler (yalnız UZUN seviyede, tür "k") bir kez başarılınca kalıcı bonus verir: Kazanç'ı etkileyen "gelir" kanalına
 * (talep/bağış, şehir etkileriyle aynı merkezî çarpan) yüzde puanı olarak biner. Değer başarı anında aralıktan çekilip saklanır.
 */
export const GIRISIM_KALICI_BONUS: Aralik = [5, 6];

/** Aşama adları (meslek × seviye): sayısı aşama sayısıdır; haberler aşamaya göre başı/ortası/sonu temasında çıkar. */
export const GIRISIM_ASAMALARI: Record<GirisimMeslek, Record<GirisimSeviye, GirisimMetin[]>> = {
  "Tüccar": {
    1: [{ tr: "Yükleme", en: "Loading" }, { tr: "Yol", en: "The Road" }, { tr: "Satış", en: "Sale" }],
    2: [{ tr: "Finansman ve hazırlık", en: "Financing and Preparation" }, { tr: "Yola çıkış", en: "Setting Out" }, { tr: "Uzak pazar", en: "The Far Market" }, { tr: "Dönüş yolu", en: "The Return" }],
  },
  "Zanaatkâr": {
    1: [{ tr: "Deneme", en: "Trial" }, { tr: "Üretim", en: "Production" }, { tr: "Satış", en: "Sale" }],
    2: [{ tr: "Tasarım", en: "Design" }, { tr: "Prototip", en: "Prototype" }, { tr: "Kuruluş", en: "Setting Up" }, { tr: "Tanıtım ve onay", en: "Launch and Approval" }],
  },
  "Din Adamı": {
    1: [{ tr: "Bağış toplama", en: "Gathering Alms" }, { tr: "Kuruluş", en: "Founding" }],
    2: [{ tr: "Çağrı ve bağış", en: "Appeal and Alms" }, { tr: "Yapım ve yol", en: "Building and Travel" }, { tr: "Açılış", en: "Opening" }, { tr: "Kökleşme", en: "Taking Root" }],
  },
};

export type GirisimEvre = "basi" | "orta" | "son";
export const GIRISIM_EVRELERI: GirisimEvre[] = ["basi", "orta", "son"];
/** Aşama sırasına göre haber teması: ilk aşama = başı, son aşama = sonu, aradakiler = ortası. */
export function girisimAsamaEvresi(asamaNo: number, asamaSayisi: number): GirisimEvre {
  if (asamaNo <= 0) return "basi";
  if (asamaNo >= asamaSayisi - 1) return "son";
  return "orta";
}

export interface GirisimTuru {
  id: string;
  meslek: GirisimMeslek;
  seviye: GirisimSeviye;
  /** Seviye içindeki proje sırası (0/1). */
  proje: 0 | 1;
  profil: GirisimProfil;
  /** Kalıcı proje (yalnız uzun): bir kez başarılınca kalıcı bonus verir ve tekrar edilmez. */
  kalici: boolean;
  /** Yalnız ülkeye/çağa özgü türlerde dolu (v85); genel türde boş. */
  cag?: string;
  bolge?: string;
  simge: string;
  ad: GirisimMetin;
  aciklama: GirisimMetin;
}

export const GIRISIM_TURLERI: GirisimTuru[] = [
  { id: "tuccar_kervan_1", meslek: "Tüccar", seviye: 1, proje: 0, profil: "guvenli", kalici: false, simge: "🐫", ad: { tr: "Bölgesel Kervan", en: "Regional Caravan" }, aciklama: { tr: "Komşu şehirlere mal yolla; yolda şans ve pazar belirler.", en: "Send goods to neighbouring cities; the road and the market decide." } },
  { id: "tuccar_kervan_2", meslek: "Tüccar", seviye: 2, proje: 0, profil: "guvenli", kalici: false, simge: "🧭", ad: { tr: "Uzak Diyar Seferi", en: "Far-Lands Expedition" }, aciklama: { tr: "Uzak ülkelere büyük kervan: yüksek sermaye, yüksek kazanç, uzun yol.", en: "A great caravan to distant lands: big capital, big reward, a long road." } },
  { id: "zanaatkar_urun_1", meslek: "Zanaatkâr", seviye: 1, proje: 0, profil: "guvenli", kalici: false, simge: "🛠️", ad: { tr: "Yeni Ürün Denemesi", en: "New Product Trial" }, aciklama: { tr: "Atölyede yeni bir ürün geliştir ve çarşıya sür.", en: "Develop a new product in the workshop and bring it to market." } },
  { id: "zanaatkar_urun_2", meslek: "Zanaatkâr", seviye: 2, proje: 0, profil: "guvenli", kalici: false, simge: "⚙️", ad: { tr: "Büyük İcat", en: "Great Invention" }, aciklama: { tr: "Çığır açacak bir icat için yıllarca çalış; tutarsa servet getirir.", en: "Work for years on a groundbreaking invention; if it catches on, it brings a fortune." } },
  { id: "din_misyon_1", meslek: "Din Adamı", seviye: 1, proje: 0, profil: "guvenli", kalici: false, simge: "🕯️", ad: { tr: "Köy Misyonu", en: "Village Mission" }, aciklama: { tr: "Çevre köylerde vaaz ve yardımla yeni bir cemaat kur.", en: "Build a new congregation in nearby villages through sermons and aid." } },
  { id: "din_misyon_2", meslek: "Din Adamı", seviye: 2, proje: 0, profil: "guvenli", kalici: false, simge: "⛪", ad: { tr: "Büyük Hac ve Tapınak", en: "Great Pilgrimage and Shrine" }, aciklama: { tr: "Büyük bir hac organize et ve yeni bir tapınak kur.", en: "Organise a great pilgrimage and found a new shrine." } },
];

/** Çağ × ülke × meslek × (kısa A/B, uzun A/B) türleri (v85), `data/girisimProjeleri.ts`'ten üretilir. */
const PROFIL_HARF: Record<"g" | "r", GirisimProfil> = { g: "guvenli", r: "riskli" };
export const GIRISIM_BOLGE_TURLERI: GirisimTuru[] = Object.entries(GIRISIM_PROJELERI).flatMap(([anahtar, meslekler]) => {
  const [cag, bolge] = anahtar.split("|");
  return (Object.entries(meslekler) as [GirisimMeslek, ProjeCifti][]).flatMap(([meslek, dortlu]) =>
    dortlu.map(([simge, trAd, trAcik, enAd, enAcik, profil, tur], i): GirisimTuru => {
      const seviye = (i < 2 ? 1 : 2) as GirisimSeviye;
      const proje = (i % 2) as 0 | 1;
      return {
        id: `${meslek}|${cag}|${bolge}|${seviye}|${proje}`,
        meslek, seviye, proje, cag, bolge, simge,
        profil: PROFIL_HARF[profil],
        kalici: tur === "k" && seviye === 2, // v86: kalıcı bonus yalnız uzun projelerde
        ad: { tr: trAd, en: enAd },
        aciklama: { tr: trAcik, en: enAcik },
      };
    })
  );
});

/** Oynanan çağ/ülkeye özgü proje varsa o, yoksa genel tür. */
export function girisimTuruBul(meslek: string, seviye: number, cag?: string, bolge?: string, proje = 0): GirisimTuru | undefined {
  if (cag && bolge) {
    const ozel = GIRISIM_BOLGE_TURLERI.find((t) => t.meslek === meslek && t.seviye === seviye && t.cag === cag && t.bolge === bolge && t.proje === proje);
    if (ozel) return ozel;
  }
  return proje === 0 ? GIRISIM_TURLERI.find((t) => t.meslek === meslek && t.seviye === seviye) : undefined;
}
export function girisimTuruGetir(id: string): GirisimTuru | undefined {
  return GIRISIM_BOLGE_TURLERI.find((t) => t.id === id) ?? GIRISIM_TURLERI.find((t) => t.id === id);
}

// ── Maliyet modülleri (başlarken seçilir; çağ × mesleğe göre 4 seçenek) ─────────────

export type GirisimCagGrubu = "orta" | "sanayi";
export function girisimCagGrubu(cag?: string): GirisimCagGrubu {
  return cag && cag.startsWith("Orta") ? "orta" : "sanayi";
}

export interface GirisimModulu {
  id: string;
  simge: string;
  /** Toplam sermayenin kesri olarak EK maliyet (geri dönmez). */
  maliyet: Aralik;
  /** Başarı şansına yüzde puanı. */
  basari: Aralik;
  /** Başarıdaki net kârın çarpanı (kalite/gösteriş). */
  kar: Aralik;
  /** Ahlak değişimi (rüşvet −, itibar +). */
  ahlak: Aralik;
  /** Sigorta: başarısızlıkta sermaye payının geri dönen kesri. */
  sigorta?: Aralik;
  /** Bilgi: haber (ulak) şıklarının parasal maliyetinden indirim kesri. */
  haber?: Aralik;
  /** Anahtar: `${meslek}|${cagGrubu}`; yalnız o çağ/meslekte sunulan modüllerde ilgili anahtarlar vardır. */
  ad: Record<string, GirisimMetin>;
  not: GirisimMetin;
}

const T = "Tüccar";
const Z = "Zanaatkâr";
const D = "Din Adamı";

export const GIRISIM_MODULLERI: GirisimModulu[] = [
  {
    id: "koruma", simge: "🛡️", maliyet: [0.11, 0.13], basari: [6, 10], kar: [1, 1], ahlak: [0, 0],
    ad: {
      [`${T}|orta`]: { tr: "Muhafız ve Zırhlı Eskort", en: "Guards and Armoured Escort" },
      [`${Z}|orta`]: { tr: "Usta Kadro ve Kilitli Atölye", en: "Master Crew and Locked Workshop" },
      [`${D}|orta`]: { tr: "Koruma ve Erzak", en: "Escort and Provisions" },
      [`${T}|sanayi`]: { tr: "Silahlı Muhafız", en: "Armed Guards" },
      [`${Z}|sanayi`]: { tr: "Usta Mühendis ve Güvenlik", en: "Master Engineer and Security" },
      [`${D}|sanayi`]: { tr: "Koruma ve Erzak", en: "Escort and Provisions" },
    },
    not: { tr: "Başarı şansını artırır.", en: "Raises the chance of success." },
  },
  {
    id: "kalite", simge: "✨", maliyet: [0.18, 0.22], basari: [0, 0], kar: [1.25, 1.45], ahlak: [0, 0],
    ad: {
      [`${T}|orta`]: { tr: "Seçme Mal ve Gösteriş", en: "Fine Goods and Display" },
      [`${Z}|orta`]: { tr: "Üstün Malzeme ve İşçilik", en: "Superior Materials and Craft" },
      [`${D}|orta`]: { tr: "İhtişamlı Ayin ve Hediyeler", en: "Splendid Rites and Gifts" },
      [`${T}|sanayi`]: { tr: "Seçme Mal ve Reklam", en: "Select Goods and Advertising" },
      [`${Z}|sanayi`]: { tr: "Üstün Malzeme ve Seri Kalite", en: "Superior Materials and Serial Quality" },
      [`${D}|sanayi`]: { tr: "Görkemli Tören ve Gazete İlanı", en: "Grand Ceremony and Newspaper Notice" },
    },
    not: { tr: "Başarıda kârı büyütür.", en: "Raises the profit on success." },
  },
  {
    id: "rusvet", simge: "🤝", maliyet: [0.07, 0.09], basari: [4, 8], kar: [1, 1], ahlak: [-12, -8],
    ad: {
      [`${T}|orta`]: { tr: "Derebeyi ve Gümrük Rüşveti", en: "Lord and Customs Bribes" },
      [`${Z}|orta`]: { tr: "Lonca Ruhsat Rüşveti", en: "Guild Licence Bribes" },
      [`${D}|orta`]: { tr: "Makam ve Kadı Rüşveti", en: "Official and Judge Bribes" },
      [`${T}|sanayi`]: { tr: "Gümrük Müfettişi Rüşveti", en: "Customs Inspector Bribes" },
      [`${Z}|sanayi`]: { tr: "Ruhsat ve Patent Dairesi Rüşveti", en: "Licence and Patent Office Bribes" },
      [`${D}|sanayi`]: { tr: "Memur ve Kadı Rüşveti", en: "Clerk and Judge Bribes" },
    },
    not: { tr: "Başarı şansını artırır; ahlakını bozar.", en: "Raises the chance of success; costs you morals." },
  },
  // ── Özel dördüncü seçenek (çağ × mesleğe göre biri) ──
  {
    id: "bilgi", simge: "🧭", maliyet: [0.09, 0.11], basari: [4, 6], kar: [1, 1], ahlak: [0, 0], haber: [0.25, 0.35],
    ad: {
      [`${T}|orta`]: { tr: "Rehber ve Yol Defteri", en: "Guide and Road Ledger" },
      [`${Z}|orta`]: { tr: "Lonca Danışmanı", en: "Guild Advisor" },
      [`${Z}|sanayi`]: { tr: "Patent Vekili", en: "Patent Agent" },
    },
    not: { tr: "Başarı şansını artırır; haber şıklarının masrafını düşürür.", en: "Raises the chance of success; cuts the cost of news decisions." },
  },
  {
    id: "itibar", simge: "🙏", maliyet: [0.09, 0.11], basari: [3, 5], kar: [1, 1], ahlak: [4, 6],
    ad: {
      [`${D}|orta`]: { tr: "Hayır Dağıtımı", en: "Alms Distribution" },
      [`${D}|sanayi`]: { tr: "Hayır Cemiyeti Kampanyası", en: "Charity Society Campaign" },
    },
    not: { tr: "Başarı şansını artırır; ahlakını yükseltir.", en: "Raises the chance of success; raises your morals." },
  },
  {
    id: "sigorta", simge: "🧾", maliyet: [0.13, 0.17], basari: [0, 0], kar: [1, 1], ahlak: [0, 0], sigorta: [0.35, 0.45],
    ad: {
      [`${T}|sanayi`]: { tr: "Nakliye Sigortası", en: "Freight Insurance" },
    },
    not: { tr: "Başarısız olursa sermayenin bir kısmı geri döner.", en: "If the venture fails, part of your capital comes back." },
  },
];

export function girisimModuluBul(id: string): GirisimModulu | undefined {
  return GIRISIM_MODULLERI.find((m) => m.id === id);
}

/** Çağ × meslek için sunulan 4 modül (koruma, kalite, rüşvet + o sete özel). */
export function girisimModulleri(meslek: string, cag?: string): GirisimModulu[] {
  const anahtar = `${meslek}|${girisimCagGrubu(cag)}`;
  return GIRISIM_MODULLERI.filter((m) => !!m.ad[anahtar]);
}

/** Modülün oyuncuya görünen adı (çağ × meslek). */
export function girisimModulAdi(m: GirisimModulu, meslek: string, cag?: string): GirisimMetin {
  return m.ad[`${meslek}|${girisimCagGrubu(cag)}`] ?? m.ad[`${meslek}|orta`] ?? Object.values(m.ad)[0];
}

// ── Ortaklar ────────────────────────────────────────────────────────────────────

export type GirisimOrtakProfili = "zengin" | "standart" | "supheli";

export interface GirisimOrtakProfilTanimi {
  id: GirisimOrtakProfili;
  /** Havuzda çıkma ağırlığı. */
  agirlik: number;
  /** Aday havuza girerken her değer aralıktan çekilir ve adayda saklanır. */
  /** Oyuncunun sermaye (ve kâr/zarar) payı, kesir. */
  oyuncuPayi: Aralik;
  /** Ortağın, oyuncunun net kârından aldığı komisyon (yüzde puanı). */
  prim: Aralik;
  /** İhanet ihtimali (yüzde). */
  ihanet: Aralik;
  /** Başarı şansına yüzde puanı. */
  basari: Aralik;
  /** Ortaklığa girerken ahlak değişimi. */
  ahlak: Aralik;
  unvanlar: Record<GirisimMeslek, GirisimMetin[]>;
}

export const GIRISIM_ORTAK_PROFILLERI: GirisimOrtakProfilTanimi[] = [
  {
    id: "zengin", agirlik: 25, oyuncuPayi: [0.3, 0.5], prim: [8, 16], ihanet: [2, 8], basari: [6, 11], ahlak: [0, 0],
    unvanlar: {
      "Tüccar": [{ tr: "Saygın Lonca Reisi", en: "Esteemed Guild Master" }, { tr: "Soylu Sermayedar", en: "Noble Financier" }],
      "Zanaatkâr": [{ tr: "Lonca Ustabaşısı", en: "Guild Master Craftsman" }, { tr: "Soylu Hamisi", en: "Noble Patron" }],
      "Din Adamı": [{ tr: "Varlıklı Hayırsever", en: "Wealthy Benefactor" }, { tr: "Vakıf Mütevellisi", en: "Endowment Warden" }],
    },
  },
  {
    id: "standart", agirlik: 50, oyuncuPayi: [0.45, 0.7], prim: [2, 9], ihanet: [8, 18], basari: [-1, 3], ahlak: [0, 0],
    unvanlar: {
      "Tüccar": [{ tr: "Yerel Tüccar", en: "Local Merchant" }, { tr: "Pazar Esnafı", en: "Market Trader" }],
      "Zanaatkâr": [{ tr: "Komşu Usta", en: "Neighbouring Master" }, { tr: "Yerel Atölye Sahibi", en: "Local Workshop Owner" }],
      "Din Adamı": [{ tr: "Mahalle Ağası", en: "Parish Elder" }, { tr: "Cemaat Ayanı", en: "Congregation Notable" }],
    },
  },
  {
    id: "supheli", agirlik: 25, oyuncuPayi: [0.4, 0.65], prim: [0, 3], ihanet: [20, 38], basari: [-4, 3], ahlak: [-6, -2],
    unvanlar: {
      "Tüccar": [{ tr: "Kaçakçı", en: "Smuggler" }, { tr: "Sabıkalı Simsar", en: "Convicted Broker" }],
      "Zanaatkâr": [{ tr: "Kaçak Hammaddeci", en: "Illicit Materials Dealer" }, { tr: "Sabıkalı Tüccar", en: "Convicted Merchant" }],
      "Din Adamı": [{ tr: "Şüpheli Bağışçı", en: "Dubious Donor" }, { tr: "Gizemli Mürit", en: "Mysterious Follower" }],
    },
  },
];

/** Oyuncu payı için alt/üst mutlak sınır (aralıklar bunun içinde kalır). */
export const GIRISIM_ORTAK_PAY_SINIRI: Aralik = [0.25, 0.85];
export const GIRISIM_ORTAK_HAVUZ_BOYU = 6;
export const GIRISIM_ORTAK_GORUNEN = 3;
/** Havuz kaç yılda bir tamamen yenilenir. */
export const GIRISIM_ORTAK_YENILEME_YIL = 2;

export function girisimOrtakProfiliBul(id: string): GirisimOrtakProfilTanimi | undefined {
  return GIRISIM_ORTAK_PROFILLERI.find((p) => p.id === id);
}

// ── İhanet ──────────────────────────────────────────────────────────────────────

export interface GirisimIhanetTuru {
  id: string;
  agirlik: number;
  /** Başarı şansına yüzde puanı (negatif); ihanet anında aralıktan çekilir. */
  basari: Aralik;
  /** Net kâr çarpanı. */
  kar: Aralik;
  /** Sermaye iadesi çarpanı (malı/parayı alıp kaçma). */
  iade: Aralik;
  ahlak: Aralik;
  /** `{ortak}` ve `{mal}` yer tutucuları. */
  metin: GirisimMetin;
}

export const GIRISIM_IHANET_TURLERI: GirisimIhanetTuru[] = [
  { id: "kacti", agirlik: 30, basari: [-15, -9], kar: [0.7, 0.8], iade: [0.6, 0.8], ahlak: [0, 0], metin: { tr: "{ortak} {mal} alıp ortadan kayboldu.", en: "{ortak} took {mal} and vanished." } },
  { id: "sizdirdi", agirlik: 25, basari: [0, 0], kar: [0.45, 0.65], iade: [1, 1], ahlak: [0, 0], metin: { tr: "{ortak} kârın bir kısmını gizlice kendi cebine akıttı.", en: "{ortak} secretly siphoned a part of the profit into his own pocket." } },
  { id: "rakibe_satti", agirlik: 15, basari: [-22, -14], kar: [0.8, 0.9], iade: [1, 1], ahlak: [0, 0], metin: { tr: "{ortak} planını rakibine sattı.", en: "{ortak} sold your plans to a rival." } },
  { id: "ihmal", agirlik: 20, basari: [-13, -7], kar: [0.75, 0.85], iade: [1, 1], ahlak: [0, 0], metin: { tr: "{ortak} işi baştan savma yürüttü; her şey aksadı.", en: "{ortak} ran the venture carelessly; everything went wrong." } },
  { id: "dava", agirlik: 10, basari: [-8, -4], kar: [0.8, 0.9], iade: [1, 1], ahlak: [-8, -4], metin: { tr: "{ortak}'ın suçu sana da bulaştı; adın karıştı.", en: "{ortak}'s crime tainted you too; your name was dragged in." } },
];

export const GIRISIM_MAL_ADI: Record<GirisimMeslek, GirisimMetin> = {
  "Tüccar": { tr: "kervan malını", en: "the caravan's goods" },
  "Zanaatkâr": { tr: "ürünleri ve aletleri", en: "the products and tools" },
  "Din Adamı": { tr: "bağış kasasını", en: "the donation chest" },
};

/** Ulak metinlerindeki `{is}` yer tutucusu. */
export const GIRISIM_IS_ADI: Record<GirisimMeslek, GirisimMetin> = {
  "Tüccar": { tr: "kervanın", en: "your caravan's" },
  "Zanaatkâr": { tr: "atölyenin", en: "your workshop's" },
  "Din Adamı": { tr: "misyonun", en: "your mission's" },
};

// ── Ulak (süre içi haber) ────────────────────────────────────────────────────────

export interface GirisimUlakSikki {
  metin: GirisimMetin;
  /** Toplam sermayenin kesri olarak ek maliyet (anında düşer); seviye ölçeğiyle çarpılır. */
  maliyet: Aralik;
  /** Başarı şansına yüzde puanı. */
  basari: Aralik;
  /** Net kâr çarpanı (yoksa 1). */
  kar?: Aralik;
}

/**
 * Haber teması: şık seti. Her projenin her evresindeki haberi bu temalardan birine bağlanır (`data/girisimHaberleri.ts`);
 * metin projeye/evreye özeldir, şıklar temaya özgüdür.
 */
export type GirisimHaberTemasi =
  | "haydut" | "hava" | "resmi" | "rakip" | "tedarik" | "ekip" | "finans"
  | "talep" | "salgin" | "savas" | "itibar" | "kaza" | "kitlik";

const sik = (tr: string, en: string, maliyet: Aralik, basari: Aralik, kar?: Aralik): GirisimUlakSikki => ({ metin: { tr, en }, maliyet, basari, ...(kar ? { kar } : {}) });
/** Üç şıkkın ortak kalıbı: pahalı-güçlü, ucuz-orta, bedava-riskli (isteğe bağlı kâr çarpanı). */
const SIKLAR = (a: [string, string], b: [string, string], c: [string, string], kar?: Aralik): [GirisimUlakSikki, GirisimUlakSikki, GirisimUlakSikki] => [
  sik(a[0], a[1], [0.08, 0.12], [7, 11]),
  sik(b[0], b[1], [0.02, 0.04], [2, 4]),
  sik(c[0], c[1], [0, 0], [-9, -4], kar),
];

export const GIRISIM_HABER_TEMALARI: Record<GirisimHaberTemasi, { simge: string; siklar: [GirisimUlakSikki, GirisimUlakSikki, GirisimUlakSikki] }> = {
  haydut: { simge: "🗡️", siklar: SIKLAR(["Ek muhafız tut", "Hire extra guards"], ["Yolu değiştir", "Change the route"], ["Aynen devam et", "Press on as planned"], [1.08, 1.14]) },
  hava: { simge: "⛈️", siklar: SIKLAR(["Rehber ve yedek tut", "Hire a guide and spares"], ["Sığınıp bekle", "Shelter and wait"], ["Zorla ilerle", "Force the pace"], [1.07, 1.12]) },
  resmi: { simge: "🛃", siklar: SIKLAR(["Harcı ve payı öde", "Pay the fee in full"], ["Pazarlık et", "Haggle"], ["Usulsüz yoldan geç", "Slip through irregularly"], [1.08, 1.14]) },
  rakip: { simge: "🕵️", siklar: SIKLAR(["Karşı hamle yap", "Make a counter-move"], ["Resmî başvuru yap", "File a formal claim"], ["Acele ilerle", "Rush ahead"], [1.08, 1.14]) },
  tedarik: { simge: "📦", siklar: SIKLAR(["Parayla stokla", "Stock up at any price"], ["İkame kullan", "Use a substitute"], ["Beklemeye al", "Put it on hold"]) },
  ekip: { simge: "🧑‍🤝‍🧑", siklar: SIKLAR(["Zam ver", "Grant the raise"], ["Prim vaat et", "Promise a bonus"], ["Reddet", "Refuse"]) },
  finans: { simge: "🏦", siklar: SIKLAR(["Faizli ek kaynak bul", "Borrow extra at a price"], ["Yükü hafiflet", "Lighten the load"], ["Eldekiyle devam et", "Carry on with what you have"], [1.07, 1.12]) },
  talep: { simge: "📈", siklar: SIKLAR(["Tanıtım ve gösteriş yap", "Advertise and show off"], ["Biraz taviz ver", "Give a little ground"], ["Dirençle bekle", "Hold firm and wait"], [1.08, 1.14]) },
  salgin: { simge: "☠️", siklar: SIKLAR(["Önlem al", "Take precautions"], ["Hareketi yavaşlat", "Slow things down"], ["Aldırma", "Pay it no mind"]) },
  savas: { simge: "⚔️", siklar: SIKLAR(["Güvenliğe harca", "Spend on security"], ["Yan yola sap", "Take a side route"], ["Fırsatı kovala", "Chase the opportunity"], [1.1, 1.16]) },
  itibar: { simge: "⚖️", siklar: SIKLAR(["Hediyeyle yatıştır", "Placate with gifts"], ["Savunma hazırla", "Prepare a defence"], ["Meydan oku", "Defy them"], [1.1, 1.16]) },
  kaza: { simge: "🔥", siklar: SIKLAR(["Onar ve güçlendir", "Repair and reinforce"], ["Geçici çözüm bul", "Find a stopgap"], ["Aynen sür", "Carry on regardless"], [1.07, 1.12]) },
  kitlik: { simge: "🌾", siklar: SIKLAR(["Erzak al", "Buy provisions"], ["Kısıtlı devam et", "Carry on lean"], ["Aynen devam et", "Carry on as is"]) },
};

export interface GirisimUlak {
  id: string;
  tema: GirisimHaberTemasi;
  simge: string;
  /** `{is}` yer tutucusu mesleğe göre doldurulur. */
  metin: GirisimMetin;
  siklar: [GirisimUlakSikki, GirisimUlakSikki, GirisimUlakSikki];
}

/** Dünya dönemi haberleri (her meslek; proje haberi yerine %50 olasılıkla çıkar). */
export const GIRISIM_DONEM_ULAKLARI: { id: string; donem: "kitlik" | "savas" | "veba"; tema: GirisimHaberTemasi; metin: GirisimMetin }[] = [
  { id: "donem_kitlik", donem: "kitlik", tema: "kitlik", metin: { tr: "Kıtlık {is} yüküne ek maliyet bindiriyor.", en: "The famine adds cost to {is} burden." } },
  { id: "donem_savas", donem: "savas", tema: "savas", metin: { tr: "Savaş yüzünden {is} güvenliği tehlikede.", en: "The war endangers {is} safety." } },
  { id: "donem_veba", donem: "veba", tema: "salgin", metin: { tr: "Veba {is} çevresine yayıldı.", en: "The plague has spread around {is} reach." } },
];

/** Projeye özel haber yoksa (genel tür) mesleğe göre evre haberi. */
export const GIRISIM_GENEL_HABERLER: Record<GirisimMeslek, Record<GirisimEvre, [GirisimHaberTemasi, string, string]>> = {
  "Tüccar": {
    basi: ["finans", "Yükleme için gereken avans kısılmak isteniyor.", "The advance needed for loading is being cut."],
    orta: ["haydut", "Yolda haydut söylentisi dolaşıyor.", "Rumours of bandits are going round on the road."],
    son: ["talep", "Hedef pazarda fiyatlar oynuyor.", "Prices are swinging in the target market."],
  },
  "Zanaatkâr": {
    basi: ["tedarik", "Aranan hammadde bir anda pahalandı.", "The needed material suddenly got expensive."],
    orta: ["rakip", "Rakip atölye işini kopyalamaya çalışıyor.", "A rival workshop is trying to copy your work."],
    son: ["resmi", "Lonca yeni ürünü usulsüz buldu.", "The guild calls the new product irregular."],
  },
  "Din Adamı": {
    basi: ["finans", "Bağış toplama tutuk gidiyor.", "Donations are coming in slowly."],
    orta: ["rakip", "Rakip bir vaiz inananlarını çekmeye çalışıyor.", "A rival preacher is courting your followers."],
    son: ["itibar", "Din otoriteleri öğretini sorguluyor.", "Religious authorities are questioning your teaching."],
  },
};

/** Haber kimliği: proje haberi `haber#<tur_id>#<evre>`; dönem haberi `donem_*`. */
export function girisimHaberKimligi(turId: string, evre: GirisimEvre): string {
  return `haber#${turId}#${evre}`;
}

/** Kimlikten ulak (haber) üretir; bulunamazsa undefined. */
export function girisimUlakBul(id: string): GirisimUlak | undefined {
  if (id.startsWith("haber#")) {
    const [, turId, evre] = id.split("#");
    const tur = girisimTuruGetir(turId);
    if (!tur || !(GIRISIM_EVRELERI as string[]).includes(evre)) return undefined;
    const e = evre as GirisimEvre;
    const [tema, tr, en] = girisimProjeHaberi(tur, e) ?? GIRISIM_GENEL_HABERLER[tur.meslek][e];
    const t = GIRISIM_HABER_TEMALARI[tema as GirisimHaberTemasi];
    return { id, tema: tema as GirisimHaberTemasi, simge: t.simge, metin: { tr, en }, siklar: t.siklar };
  }
  const d = GIRISIM_DONEM_ULAKLARI.find((x) => x.id === id);
  if (!d) return undefined;
  const t = GIRISIM_HABER_TEMALARI[d.tema];
  return { id: d.id, tema: d.tema, simge: t.simge, metin: d.metin, siklar: t.siklar };
}

/** Bir projenin hangi evrelerinde (aşama yapısına uygun) haberi var: yalnız aşama sayısına göre evreler. */
export function girisimHaberEvreleri(asamaSayisi: number): GirisimEvre[] {
  const s = new Set<GirisimEvre>();
  for (let k = 0; k < asamaSayisi; k++) s.add(girisimAsamaEvresi(k, asamaSayisi));
  return GIRISIM_EVRELERI.filter((e) => s.has(e));
}

// ── Dönem etkisi ────────────────────────────────────────────────────────────────

/** Dünya pazar büyümesinin (yıllık kesir) yıllık başarı puanına çevrimi ve sınırı. */
export const GIRISIM_DONEM_KATSAYI = 0.8;
export const GIRISIM_DONEM_SINIRI = 4;
/** Zanaatkâr için savaş yılı sabit puanı (silah/zırh talebi); veba yılında en çok bu puan. */
export const GIRISIM_ZANAATKAR_SAVAS_PUANI = 2;
export const GIRISIM_VEBA_TAVAN_PUANI = -2;

// ── Sonuç etkileri ──────────────────────────────────────────────────────────────

export const GIRISIM_BASARI_UN = 4;
export const GIRISIM_BASARI_MUTLULUK = 5;
export const GIRISIM_BASARISIZ_MUTLULUK = -4;
