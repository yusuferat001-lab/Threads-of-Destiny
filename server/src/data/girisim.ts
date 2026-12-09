/**
 * Büyük Girişim (v84): Tüccar / Zanaatkâr / Din Adamı için kısa 3–5 / uzun 6–9 yıllık, 2–4 aşamalı, oyuncunun kendi başlattığı yatırım aksiyonu.
 * Para yatırılır, süre sonunda tek zarla geri alınmaya çalışılır. Kurallar `game/girisim.ts`'te; burada yalnız SAYILAR ve METİN var.
 * Tüm yüzdeler simülasyonla (`scripts/simulateGirisim.ts`) ayarlanacak taslak değerlerdir; mantığa dokunmadan buradan değişir.
 *
 * Baz mantık (her seviye/ortak/modül için aynı): ek donatı ve ortak primi kârı büyütmez, yalnız başarı şansını/yükü değiştirir;
 * ortakla girince sermaye payın = kâr/zarar payındır (ortak aynı oranda yatırır), ihanet ve ortak primi ortağın bedelidir.
 */
import { GIRISIM_PROJELERI, type ProjeCifti } from "./girisimProjeleri";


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
  /** Hiçbir etki yokken temel başarı şansı (yüzde puanı). */
  tabanBasari: number;
  /** Başarıda, toplam sermayenin kesri olarak NET kâr (sermaye geri ayrıca iade edilir). */
  netKar: number;
  /** Süre içinde planlanan ulak (haber) sayısı aralığı; her haber ayrı bir aşamada çıkar. */
  ulakSayisi: [number, number];
  /** Ulak şıklarının başarı/kâr/maliyet etkisi çarpanı (haber sayısı az olduğundan haber başı etki büyütülür). */
  ulakOlcek: number;
  /** Ulak şıklarının parasal maliyet oranı çarpanı (sermaye × oran × bu). */
  ulakMaliyetOlcek: number;
}

export const GIRISIM_SEVIYELERI: Record<GirisimSeviye, GirisimSeviyeTanimi> = {
  1: { sure: [3, 5], sermayeOrani: 0.5, sermayeTaban: 15, tabanBasari: 42, netKar: 1.9, ulakSayisi: [1, 2], ulakOlcek: 1.5, ulakMaliyetOlcek: 2.5 },
  2: { sure: [6, 9], sermayeOrani: 1.2, sermayeTaban: 40, tabanBasari: 38, netKar: 3.3, ulakSayisi: [2, 3], ulakOlcek: 1.2, ulakMaliyetOlcek: 2.0 },
};

/** Başarı şansı (yüzde) alt/üst sınırı: hiçbir girişim kesin ya da imkânsız olmaz. */
export const GIRISIM_BASARI_SINIRI: [number, number] = [5, 95];

/** Proje risk karakteri: taban başarıyı ve kâr çarpanını kaydırır (ortalama getiri yaklaşık eşit; riskli = daha büyük kazanç, daha düşük şans). */
export type GirisimProfil = "guvenli" | "dengeli" | "riskli";
export const GIRISIM_PROFILLERI: Record<GirisimProfil, { basari: number; kar: number; ad: GirisimMetin }> = {
  guvenli: { basari: 2, kar: 0.97, ad: { tr: "Güvenli", en: "Safe" } },
  dengeli: { basari: 0, kar: 1, ad: { tr: "Dengeli", en: "Balanced" } },
  riskli: { basari: -2, kar: 1.07, ad: { tr: "Riskli", en: "Risky" } },
};

/**
 * Tecrübe: başarısız her denemeden sonra AYNI projede şans artar (tekrarlanabilir +2, kalıcı/tekrar edilemeyen +5 puan, tavanlı);
 * tekrarlanabilir projede başarıyla sıfırlanır.
 */
export const GIRISIM_TECRUBE = { tekrar: 2, kalici: 5, tavanTekrar: 6, tavanKalici: 15 };

/**
 * Kalıcı projeler (tür "k") bir kez başarılınca kalıcı bonus verir: Kazanç'ı etkileyen "gelir" kanalına (talep/bağış, şehir etkileriyle aynı
 * merkezî çarpan) yüzde olarak biner. [kısa, uzun] — mesleğe göre.
 */
export const GIRISIM_KALICI_BONUS: Record<GirisimMeslek, [number, number]> = {
  "Tüccar": [2, 4],
  "Zanaatkâr": [2, 4],
  "Din Adamı": [2, 5],
};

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
  /** Kalıcı proje: bir kez başarılınca kalıcı bonus verir ve tekrar edilmez. */
  kalici: boolean;
  /** Kalıcı bonus (gelir kanalına yüzde puanı); kalıcı değilse 0. */
  kaliciBonus: number;
  /** Yalnız ülkeye/çağa özgü türlerde dolu (v85); genel türde boş. */
  cag?: string;
  bolge?: string;
  simge: string;
  ad: GirisimMetin;
  aciklama: GirisimMetin;
}

export const GIRISIM_TURLERI: GirisimTuru[] = [
  { id: "tuccar_kervan_1", meslek: "Tüccar", seviye: 1, proje: 0, profil: "dengeli", kalici: false, kaliciBonus: 0, simge: "🐫", ad: { tr: "Bölgesel Kervan", en: "Regional Caravan" }, aciklama: { tr: "Komşu şehirlere mal yolla; yolda şans ve pazar belirler.", en: "Send goods to neighbouring cities; the road and the market decide." } },
  { id: "tuccar_kervan_2", meslek: "Tüccar", seviye: 2, proje: 0, profil: "dengeli", kalici: false, kaliciBonus: 0, simge: "🧭", ad: { tr: "Uzak Diyar Seferi", en: "Far-Lands Expedition" }, aciklama: { tr: "Uzak ülkelere büyük kervan: yüksek sermaye, yüksek kazanç, uzun yol.", en: "A great caravan to distant lands: big capital, big reward, a long road." } },
  { id: "zanaatkar_urun_1", meslek: "Zanaatkâr", seviye: 1, proje: 0, profil: "dengeli", kalici: false, kaliciBonus: 0, simge: "🛠️", ad: { tr: "Yeni Ürün Denemesi", en: "New Product Trial" }, aciklama: { tr: "Atölyede yeni bir ürün geliştir ve çarşıya sür.", en: "Develop a new product in the workshop and bring it to market." } },
  { id: "zanaatkar_urun_2", meslek: "Zanaatkâr", seviye: 2, proje: 0, profil: "dengeli", kalici: false, kaliciBonus: 0, simge: "⚙️", ad: { tr: "Büyük İcat", en: "Great Invention" }, aciklama: { tr: "Çığır açacak bir icat için yıllarca çalış; tutarsa servet getirir.", en: "Work for years on a groundbreaking invention; if it catches on, it brings a fortune." } },
  { id: "din_misyon_1", meslek: "Din Adamı", seviye: 1, proje: 0, profil: "dengeli", kalici: false, kaliciBonus: 0, simge: "🕯️", ad: { tr: "Köy Misyonu", en: "Village Mission" }, aciklama: { tr: "Çevre köylerde vaaz ve yardımla yeni bir cemaat kur.", en: "Build a new congregation in nearby villages through sermons and aid." } },
  { id: "din_misyon_2", meslek: "Din Adamı", seviye: 2, proje: 0, profil: "dengeli", kalici: false, kaliciBonus: 0, simge: "⛪", ad: { tr: "Büyük Hac ve Tapınak", en: "Great Pilgrimage and Shrine" }, aciklama: { tr: "Büyük bir hac organize et ve yeni bir tapınak kur.", en: "Organise a great pilgrimage and found a new shrine." } },
];

/** Çağ × ülke × meslek × (kısa A/B, uzun A/B) türleri (v85), `data/girisimProjeleri.ts`'ten üretilir. */
const PROFIL_HARF: Record<"g" | "d" | "r", GirisimProfil> = { g: "guvenli", d: "dengeli", r: "riskli" };
export const GIRISIM_BOLGE_TURLERI: GirisimTuru[] = Object.entries(GIRISIM_PROJELERI).flatMap(([anahtar, meslekler]) => {
  const [cag, bolge] = anahtar.split("|");
  return (Object.entries(meslekler) as [GirisimMeslek, ProjeCifti][]).flatMap(([meslek, dortlu]) =>
    dortlu.map(([simge, trAd, trAcik, enAd, enAcik, profil, tur], i): GirisimTuru => {
      const seviye = (i < 2 ? 1 : 2) as GirisimSeviye;
      const proje = (i % 2) as 0 | 1;
      const kalici = tur === "k";
      return {
        id: `${meslek}|${cag}|${bolge}|${seviye}|${proje}`,
        meslek, seviye, proje, cag, bolge, simge,
        profil: PROFIL_HARF[profil],
        kalici,
        kaliciBonus: kalici ? GIRISIM_KALICI_BONUS[meslek][seviye - 1] : 0,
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

// ── Maliyet modülleri (başlarken seçilir) ───────────────────────────────────────

export interface GirisimModulu {
  id: string;
  simge: string;
  /** Toplam sermayenin kesri olarak EK maliyet (geri dönmez). */
  maliyetOrani: number;
  /** Başarı şansına yüzde puanı. */
  basari: number;
  /** Başarıdaki net kârın çarpanı (kalite/gösteriş). */
  kar: number;
  /** Ahlak değişimi (rüşvet). */
  ahlak: number;
  ad: Record<GirisimMeslek, GirisimMetin>;
  not: GirisimMetin;
}

export const GIRISIM_MODULLERI: GirisimModulu[] = [
  {
    id: "koruma", simge: "🛡️", maliyetOrani: 0.12, basari: 8, kar: 1, ahlak: 0,
    ad: {
      "Tüccar": { tr: "Muhafız ve Lojistik", en: "Guards and Logistics" },
      "Zanaatkâr": { tr: "Usta Kadro ve Güvenlik", en: "Master Crew and Security" },
      "Din Adamı": { tr: "Koruma ve Erzak", en: "Escort and Provisions" },
    },
    not: { tr: "Başarı şansını artırır.", en: "Raises the chance of success." },
  },
  {
    id: "kalite", simge: "✨", maliyetOrani: 0.2, basari: 0, kar: 1.35, ahlak: 0,
    ad: {
      "Tüccar": { tr: "Seçme Mal ve Gösteriş", en: "Fine Goods and Display" },
      "Zanaatkâr": { tr: "Üstün Malzeme ve İşçilik", en: "Superior Materials and Craft" },
      "Din Adamı": { tr: "İhtişamlı Ayin ve Hediyeler", en: "Splendid Rites and Gifts" },
    },
    not: { tr: "Başarıda kârı büyütür.", en: "Raises the profit on success." },
  },
  {
    id: "rusvet", simge: "🤝", maliyetOrani: 0.08, basari: 6, kar: 1, ahlak: -10,
    ad: {
      "Tüccar": { tr: "Gümrük ve Yol Rüşveti", en: "Customs and Road Bribes" },
      "Zanaatkâr": { tr: "Ruhsat ve Lonca Rüşveti", en: "Permit and Guild Bribes" },
      "Din Adamı": { tr: "Makam ve Kadı Rüşveti", en: "Official and Judge Bribes" },
    },
    not: { tr: "Başarı şansını artırır; ahlakını bozar.", en: "Raises the chance of success; costs you morals." },
  },
];

export function girisimModuluBul(id: string): GirisimModulu | undefined {
  return GIRISIM_MODULLERI.find((m) => m.id === id);
}

// ── Ortaklar ────────────────────────────────────────────────────────────────────

export type GirisimOrtakProfili = "zengin" | "standart" | "supheli";

export interface GirisimOrtakProfilTanimi {
  id: GirisimOrtakProfili;
  /** Havuzda çıkma ağırlığı. */
  agirlik: number;
  /** Oyuncunun sermaye (ve kâr/zarar) payı, kesir; ±`payAcikligi` jitter. */
  oyuncuPayi: number;
  payAcikligi: number;
  /** Ortağın, oyuncunun net kârından aldığı komisyon (yüzde puanı), ±`primAcikligi`. */
  prim: number;
  primAcikligi: number;
  /** İhanet ihtimali (yüzde), ±`ihanetAcikligi` (en az 2). */
  ihanet: number;
  ihanetAcikligi: number;
  /** Başarı şansına yüzde puanı. */
  basari: number;
  /** Ortaklığa girerken ahlak değişimi. */
  ahlak: number;
  unvanlar: Record<GirisimMeslek, GirisimMetin[]>;
}

export const GIRISIM_ORTAK_PROFILLERI: GirisimOrtakProfilTanimi[] = [
  {
    id: "zengin", agirlik: 25, oyuncuPayi: 0.4, payAcikligi: 0.04, prim: 12, primAcikligi: 2, ihanet: 4, ihanetAcikligi: 2, basari: 4, ahlak: 0,
    unvanlar: {
      "Tüccar": [{ tr: "Saygın Lonca Reisi", en: "Esteemed Guild Master" }, { tr: "Soylu Sermayedar", en: "Noble Financier" }],
      "Zanaatkâr": [{ tr: "Lonca Ustabaşısı", en: "Guild Master Craftsman" }, { tr: "Soylu Hamisi", en: "Noble Patron" }],
      "Din Adamı": [{ tr: "Varlıklı Hayırsever", en: "Wealthy Benefactor" }, { tr: "Vakıf Mütevellisi", en: "Endowment Warden" }],
    },
  },
  {
    id: "standart", agirlik: 50, oyuncuPayi: 0.6, payAcikligi: 0.05, prim: 5, primAcikligi: 2, ihanet: 12, ihanetAcikligi: 3, basari: 0, ahlak: 0,
    unvanlar: {
      "Tüccar": [{ tr: "Yerel Tüccar", en: "Local Merchant" }, { tr: "Pazar Esnafı", en: "Market Trader" }],
      "Zanaatkâr": [{ tr: "Komşu Usta", en: "Neighbouring Master" }, { tr: "Yerel Atölye Sahibi", en: "Local Workshop Owner" }],
      "Din Adamı": [{ tr: "Mahalle Ağası", en: "Parish Elder" }, { tr: "Cemaat Ayanı", en: "Congregation Notable" }],
    },
  },
  {
    id: "supheli", agirlik: 25, oyuncuPayi: 0.5, payAcikligi: 0.05, prim: 0, primAcikligi: 0, ihanet: 28, ihanetAcikligi: 5, basari: 0, ahlak: -4,
    unvanlar: {
      "Tüccar": [{ tr: "Kaçakçı", en: "Smuggler" }, { tr: "Sabıkalı Simsar", en: "Convicted Broker" }],
      "Zanaatkâr": [{ tr: "Kaçak Hammaddeci", en: "Illicit Materials Dealer" }, { tr: "Sabıkalı Tüccar", en: "Convicted Merchant" }],
      "Din Adamı": [{ tr: "Şüpheli Bağışçı", en: "Dubious Donor" }, { tr: "Gizemli Mürit", en: "Mysterious Follower" }],
    },
  },
];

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
  /** Başarı şansına yüzde puanı (negatif). */
  basari: number;
  /** Net kâr çarpanı. */
  kar: number;
  /** Sermaye iadesi çarpanı (malı/parayı alıp kaçma). */
  iade: number;
  ahlak: number;
  /** `{ortak}` ve `{mal}` yer tutucuları. */
  metin: GirisimMetin;
}

export const GIRISIM_IHANET_TURLERI: GirisimIhanetTuru[] = [
  { id: "kacti", agirlik: 30, basari: -12, kar: 0.75, iade: 0.7, ahlak: 0, metin: { tr: "{ortak} {mal} alıp ortadan kayboldu.", en: "{ortak} took {mal} and vanished." } },
  { id: "sizdirdi", agirlik: 25, basari: 0, kar: 0.55, iade: 1, ahlak: 0, metin: { tr: "{ortak} kârın bir kısmını gizlice kendi cebine akıttı.", en: "{ortak} secretly siphoned a part of the profit into his own pocket." } },
  { id: "rakibe_satti", agirlik: 15, basari: -18, kar: 0.85, iade: 1, ahlak: 0, metin: { tr: "{ortak} planını rakibine sattı.", en: "{ortak} sold your plans to a rival." } },
  { id: "ihmal", agirlik: 20, basari: -10, kar: 0.8, iade: 1, ahlak: 0, metin: { tr: "{ortak} işi baştan savma yürüttü; her şey aksadı.", en: "{ortak} ran the venture carelessly; everything went wrong." } },
  { id: "dava", agirlik: 10, basari: -6, kar: 0.85, iade: 1, ahlak: -6, metin: { tr: "{ortak}'ın suçu sana da bulaştı; adın karıştı.", en: "{ortak}'s crime tainted you too; your name was dragged in." } },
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

// ── Ulak (süre içi olay) ─────────────────────────────────────────────────────────

export interface GirisimUlakSikki {
  metin: GirisimMetin;
  /** Toplam sermayenin kesri olarak ek maliyet (anında düşer). */
  maliyetOrani: number;
  /** Başarı şansına yüzde puanı. */
  basari: number;
  /** Net kâr çarpanı (yoksa 1). */
  kar?: number;
}

export interface GirisimUlak {
  id: string;
  /** Yoksa her mesleğe. */
  meslek?: GirisimMeslek;
  /** Yalnız bu dönem sürerken çıkabilir. */
  donem?: "kitlik" | "savas" | "veba";
  /** Girişimin hangi evresinde çıkar (aşama sırasına göre); dönem ulaklarında yok. */
  evre?: GirisimEvre;
  simge: string;
  metin: GirisimMetin;
  siklar: [GirisimUlakSikki, GirisimUlakSikki, GirisimUlakSikki];
}

const u = (tr: string, en: string): GirisimMetin => ({ tr, en });

export const GIRISIM_ULAKLARI: GirisimUlak[] = [
  // ── Tüccar ──
  {
    id: "tuccar_haydut", evre: "orta", meslek: "Tüccar", simge: "🗡️", metin: u("Kervan yolunda haydut söylentisi var.", "Rumours of bandits on the caravan road."),
    siklar: [
      { metin: u("Ek muhafız tut", "Hire extra guards"), maliyetOrani: 0.1, basari: 9 },
      { metin: u("Yolu değiştir", "Change the route"), maliyetOrani: 0.04, basari: 4 },
      { metin: u("Aynen devam et", "Press on as planned"), maliyetOrani: 0, basari: -6, kar: 1.1 },
    ],
  },
  {
    id: "tuccar_gumruk", evre: "son", meslek: "Tüccar", simge: "🛃", metin: u("Gümrük memuru yeni bir geçiş payı istiyor.", "A customs officer demands a new toll."),
    siklar: [
      { metin: u("Payı öde", "Pay the toll"), maliyetOrani: 0.08, basari: 7 },
      { metin: u("Pazarlık et", "Haggle"), maliyetOrani: 0.03, basari: 3 },
      { metin: u("Kaçak yoldan geç", "Slip through illegally"), maliyetOrani: 0, basari: -7, kar: 1.1 },
    ],
  },
  {
    id: "tuccar_pazar", evre: "son", meslek: "Tüccar", simge: "📈", metin: u("Hedef pazarda mal fiyatları oynuyor.", "Prices are swinging in the target market."),
    siklar: [
      { metin: u("Ek stokla güçlen", "Back it with extra stock"), maliyetOrani: 0.09, basari: 8 },
      { metin: u("Bekle ve izle", "Wait and watch"), maliyetOrani: 0.02, basari: 2 },
      { metin: u("Büyük riske gir", "Take a big gamble"), maliyetOrani: 0, basari: -6, kar: 1.12 },
    ],
  },
  {
    id: "tuccar_ekip", evre: "basi", meslek: "Tüccar", simge: "🧑‍🤝‍🧑", metin: u("Kervan ustabaşı zam istiyor, yoksa bırakacak.", "The caravan master wants a raise or he quits."),
    siklar: [
      { metin: u("Zam ver", "Grant the raise"), maliyetOrani: 0.07, basari: 6 },
      { metin: u("Prim vaat et", "Promise a bonus"), maliyetOrani: 0.03, basari: 2 },
      { metin: u("Reddet", "Refuse"), maliyetOrani: 0, basari: -5 },
    ],
  },
  // ── Zanaatkâr ──
  {
    id: "zan_malzeme", evre: "basi", meslek: "Zanaatkâr", simge: "🪵", metin: u("Aranan hammadde bir anda pahalandı.", "The needed material suddenly got expensive."),
    siklar: [
      { metin: u("Parayla stokla", "Stock up at any price"), maliyetOrani: 0.1, basari: 8 },
      { metin: u("İkame malzeme kullan", "Use a substitute material"), maliyetOrani: 0.04, basari: 3 },
      { metin: u("Beklemeye al", "Put it on hold"), maliyetOrani: 0, basari: -6 },
    ],
  },
  {
    id: "zan_usta", evre: "orta", meslek: "Zanaatkâr", simge: "🔨", metin: u("Başarısız denemeler çırakların moralini bozdu.", "Failed trials have crushed the apprentices' spirits."),
    siklar: [
      { metin: u("Usta getir", "Bring in a master"), maliyetOrani: 0.09, basari: 8 },
      { metin: u("Mesaiyi artır", "Push longer hours"), maliyetOrani: 0.03, basari: 3 },
      { metin: u("Üstüne git", "Push them hard"), maliyetOrani: 0, basari: -7, kar: 1.12 },
    ],
  },
  {
    id: "zan_lonca", evre: "son", meslek: "Zanaatkâr", simge: "📜", metin: u("Lonca yeni ürünü 'usulsüz' buldu.", "The guild calls the new product 'irregular'."),
    siklar: [
      { metin: u("Ruhsat harcı öde", "Pay the permit fee"), maliyetOrani: 0.08, basari: 7 },
      { metin: u("Lonca meclisine git", "Plead before the guild"), maliyetOrani: 0.03, basari: 3 },
      { metin: u("Görmezden gel", "Ignore it"), maliyetOrani: 0, basari: -7, kar: 1.1 },
    ],
  },
  {
    id: "zan_rakip", evre: "orta", meslek: "Zanaatkâr", simge: "🕵️", metin: u("Rakip atölye icadını kopyalamaya çalışıyor.", "A rival workshop is trying to copy your work."),
    siklar: [
      { metin: u("Tezgâhı gizle, nöbet tut", "Hide the bench, keep watch"), maliyetOrani: 0.08, basari: 7 },
      { metin: u("Resmî başvuru yap", "File a formal claim"), maliyetOrani: 0.03, basari: 3 },
      { metin: u("Acele pazara sür", "Rush it to market"), maliyetOrani: 0, basari: -6, kar: 1.12 },
    ],
  },
  // ── Din Adamı ──
  {
    id: "din_yol", evre: "orta", meslek: "Din Adamı", simge: "🛤️", metin: u("Misyonun yolunda yağma tehlikesi var.", "There is a danger of raiders on the mission's road."),
    siklar: [
      { metin: u("Koruma tut", "Hire an escort"), maliyetOrani: 0.09, basari: 8 },
      { metin: u("Kalabalık kafileyle git", "Travel with a large caravan"), maliyetOrani: 0.03, basari: 3 },
      { metin: u("Duaya güven", "Trust in prayer"), maliyetOrani: 0, basari: -6, kar: 1.1 },
    ],
  },
  {
    id: "din_rakip", evre: "orta", meslek: "Din Adamı", simge: "📢", metin: u("Rakip bir vaiz inananlarını çekmeye çalışıyor.", "A rival preacher is courting your followers."),
    siklar: [
      { metin: u("Büyük vaaz düzenle", "Hold a grand sermon"), maliyetOrani: 0.09, basari: 8 },
      { metin: u("Yerel ayanla görüş", "Meet the local notables"), maliyetOrani: 0.03, basari: 3 },
      { metin: u("Sessiz kal", "Stay silent"), maliyetOrani: 0, basari: -6 },
    ],
  },
  {
    id: "din_bagis", evre: "basi", meslek: "Din Adamı", simge: "🪙", metin: u("Bağış toplama tutuk gidiyor.", "Donations are coming in slowly."),
    siklar: [
      { metin: u("Ziyafet ver", "Throw a feast"), maliyetOrani: 0.08, basari: 7 },
      { metin: u("Kapı kapı dolaş", "Go door to door"), maliyetOrani: 0.02, basari: 3 },
      { metin: u("Beklemeye al", "Wait it out"), maliyetOrani: 0, basari: -5, kar: 1.08 },
    ],
  },
  {
    id: "din_sorgu", evre: "son", meslek: "Din Adamı", simge: "⚖️", metin: u("Din otoriteleri öğretini sorguluyor.", "Religious authorities are questioning your teaching."),
    siklar: [
      { metin: u("Hediye gönder, yatıştır", "Send gifts to placate"), maliyetOrani: 0.1, basari: 8 },
      { metin: u("Savunma yaz", "Write a defence"), maliyetOrani: 0.03, basari: 3 },
      { metin: u("Meydan oku", "Defy them"), maliyetOrani: 0, basari: -8, kar: 1.15 },
    ],
  },
  // ── v85: aşama temalı ek haberler ──
  {
    id: "tuccar_finans", evre: "basi", meslek: "Tüccar", simge: "🏦", metin: u("Sarraf, yükleme için gereken avansı kısmak istiyor.", "The banker wants to cut the advance needed for loading."),
    siklar: [
      { metin: u("Faizli ek avans al", "Take a costly extra advance"), maliyetOrani: 0.1, basari: 8 },
      { metin: u("Yükü hafiflet", "Lighten the load"), maliyetOrani: 0.03, basari: 3 },
      { metin: u("Eldekiyle çık", "Set out with what you have"), maliyetOrani: 0, basari: -6, kar: 1.1 },
    ],
  },
  {
    id: "tuccar_firtina", evre: "orta", meslek: "Tüccar", simge: "⛈️", metin: u("Yolda fırtına ve sel kervanı yavaşlatıyor.", "A storm and floods slow the caravan on the road."),
    siklar: [
      { metin: u("Rehber ve yedek hayvan tut", "Hire a guide and spare beasts"), maliyetOrani: 0.09, basari: 8 },
      { metin: u("Sığınıp bekle", "Shelter and wait"), maliyetOrani: 0.03, basari: 3 },
      { metin: u("Zorla ilerle", "Force the pace"), maliyetOrani: 0, basari: -7, kar: 1.1 },
    ],
  },
  {
    id: "zan_tasarim", evre: "basi", meslek: "Zanaatkâr", simge: "📐", metin: u("İlk tasarım beklediğin gibi çalışmadı.", "The first design did not work as hoped."),
    siklar: [
      { metin: u("Uzman çağır", "Call in an expert"), maliyetOrani: 0.09, basari: 8 },
      { metin: u("Baştan tasarla", "Redesign it"), maliyetOrani: 0.03, basari: 3 },
      { metin: u("Aynen devam et", "Carry on regardless"), maliyetOrani: 0, basari: -6, kar: 1.1 },
    ],
  },
  {
    id: "zan_musteri", evre: "son", meslek: "Zanaatkâr", simge: "🛒", metin: u("İlk müşteriler ürünü beğenmedi, fiyatı kırmaya çalışıyor.", "The first customers dislike the product and haggle hard."),
    siklar: [
      { metin: u("Tanıtım yap, kaliteyi vurgula", "Advertise and stress quality"), maliyetOrani: 0.09, basari: 8 },
      { metin: u("Fiyatı biraz kır", "Cut the price a little"), maliyetOrani: 0.02, basari: 3 },
      { metin: u("Fiyatta diren", "Hold the price"), maliyetOrani: 0, basari: -6, kar: 1.12 },
    ],
  },
  {
    id: "din_arsa", evre: "basi", meslek: "Din Adamı", simge: "🏞️", metin: u("Kuracağın yerin arsa sahibi izin vermekte nazlanıyor.", "The landowner hesitates to grant the site."),
    siklar: [
      { metin: u("Armağanla gönlünü al", "Win him over with gifts"), maliyetOrani: 0.09, basari: 8 },
      { metin: u("Aracı bul", "Find an intermediary"), maliyetOrani: 0.03, basari: 3 },
      { metin: u("Başka yer ara", "Look for another site"), maliyetOrani: 0, basari: -5 },
    ],
  },
  {
    id: "din_cemaat", evre: "son", meslek: "Din Adamı", simge: "🫂", metin: u("Yeni cemaatte huzursuzluk ve dedikodu başladı.", "Unrest and gossip have begun in the new flock."),
    siklar: [
      { metin: u("Ortak yemek ve yardım dağıt", "Hold a shared meal and give aid"), maliyetOrani: 0.09, basari: 8 },
      { metin: u("Ayanlarla konuş", "Talk to the notables"), maliyetOrani: 0.03, basari: 3 },
      { metin: u("Kendi hâline bırak", "Leave them be"), maliyetOrani: 0, basari: -6 },
    ],
  },
  // ── Dönem (her meslek; `{is}` meslek adıyla değişir) ──
  {
    id: "donem_kitlik", donem: "kitlik", simge: "🌾", metin: u("Kıtlık {is} yüküne ek maliyet bindiriyor.", "The famine adds cost to {is} burden."),
    siklar: [
      { metin: u("Erzak al", "Buy provisions"), maliyetOrani: 0.1, basari: 8 },
      { metin: u("Kısıtlı devam et", "Carry on lean"), maliyetOrani: 0.03, basari: 3 },
      { metin: u("Aynen devam et", "Carry on as is"), maliyetOrani: 0, basari: -6 },
    ],
  },
  {
    id: "donem_savas", donem: "savas", simge: "⚔️", metin: u("Savaş yüzünden {is} güvenliği tehlikede.", "The war endangers {is} safety."),
    siklar: [
      { metin: u("Güvenliğe harca", "Spend on security"), maliyetOrani: 0.1, basari: 8 },
      { metin: u("Yan yola sap", "Take a side route"), maliyetOrani: 0.04, basari: 3 },
      { metin: u("Fırsatı kovala", "Chase the opportunity"), maliyetOrani: 0, basari: -7, kar: 1.15 },
    ],
  },
  {
    id: "donem_veba", donem: "veba", simge: "☠️", metin: u("Veba {is} çevresine yayıldı.", "The plague has spread around {is} reach."),
    siklar: [
      { metin: u("Önlem al", "Take precautions"), maliyetOrani: 0.1, basari: 8 },
      { metin: u("Hareketi yavaşlat", "Slow things down"), maliyetOrani: 0.03, basari: 3 },
      { metin: u("Aldırma", "Pay it no mind"), maliyetOrani: 0, basari: -7 },
    ],
  },
];

/** Ulak şıkkının seviyeye göre ölçeklenmiş etkisi (başarı puanı, kâr çarpanı sapması, maliyet oranı). */
export function girisimUlakSikOlcekli(s: GirisimUlakSikki, seviye: GirisimSeviye): { maliyetOrani: number; basari: number; kar: number } {
  const o = GIRISIM_SEVIYELERI[seviye].ulakOlcek;
  return {
    maliyetOrani: Math.round(s.maliyetOrani * GIRISIM_SEVIYELERI[seviye].ulakMaliyetOlcek * 1000) / 1000,
    basari: Math.round(s.basari * o),
    kar: s.kar ? Math.round((1 + (s.kar - 1) * o) * 1000) / 1000 : 1,
  };
}

export function girisimUlakBul(id: string): GirisimUlak | undefined {
  return GIRISIM_ULAKLARI.find((x) => x.id === id);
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
