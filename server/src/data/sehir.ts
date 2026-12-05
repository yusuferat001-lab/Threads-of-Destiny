/**
 * Şehir politikaları ve şehir binaları kataloğu (§55, docs/referans/16-politika-bina-aile.md).
 *
 * Etki modeli: her politika/bina seviyesi, iki–dört `SehirEtkisi` taşır —
 * (kanal, hedef meslek kategorisi, yüzde). Yüzde kanalın DOĞAL yönündedir:
 *   gelir / mutluluk / saglik  → + iyi (oyuncu için artı)
 *   gider / vergi / suc / veba → + kötü (maliyet/risk artar; − iyi)
 * Hedef: `savas` (Asker) · `ticaret` (Tüccar) · `din` (Din Adamı) · `zanaat` (Zanaatkâr) · `herkes`.
 * Politikada 2–4 (genelde 3) etki, binada seviye başına 2–3 etki; her öğe en az 2 farklı hedefi etkiler (dört meslek artı/eksi, 2 artı 1 eksi,
 * 1 artı 2 eksi gibi desenler). Tek etki %2–15 (binalarda çoğunlukla `herkes` ve oyuncuya artı; kralı güçlendiren bazı politika/binalar `herkes` kanalına %10–15 eksi yazar — kralın kazancı yazılmaz; vergi artıran ve düşüren politikalar vardır); bir (kanal, hedef) çiftindeki NET toplam ±KANAL_TAVANI ile kısılır.
 * Oyuncuya görünen metinlere mekanik sayı yazılmaz; sayılar yalnız bu dosyada.
 */
import type { Cag } from "../types";

export type SehirHedef = "savas" | "ticaret" | "din" | "zanaat" | "herkes";
export type SehirKanal = "gelir" | "gider" | "vergi" | "suc" | "mutluluk" | "saglik" | "veba";

export interface SehirEtkisi {
  kanal: SehirKanal;
  hedef: SehirHedef;
  /** Kanalın doğal yönünde yüzde (bkz. dosya başı). */
  yuzde: number;
}

/** Meslek adı → hedef kategorisi (dört işletmeli meslek). */
export const MESLEK_HEDEF: Record<string, Exclude<SehirHedef, "herkes">> = {
  Asker: "savas",
  Tüccar: "ticaret",
  "Din Adamı": "din",
  Zanaatkâr: "zanaat",
};

/** Gündemin yıllık dalgalanma nedenleri (yön +: destek artar, −: azalır). Kısa, oyuncuya gösterilir. */
export const GUNDEM_NEDENLERI: { id: string; yon: 1 | -1; tr: string }[] = [
  { id: "kral_ister", yon: 1, tr: "Kral bu düzenlemeyi istiyor" },
  { id: "saray_hos", yon: 1, tr: "Sarayda hoş karşılandı" },
  { id: "esnaf_destek", yon: 1, tr: "Esnaf destek veriyor" },
  { id: "halk_olumlu", yon: 1, tr: "Halk olumlu karşıladı" },
  { id: "soylu_arkada", yon: 1, tr: "Soylular arkasında durdu" },
  { id: "danisman_ikna", yon: 1, tr: "Danışmanlar ikna oldu" },
  { id: "kral_istemez", yon: -1, tr: "Kral istemiyor" },
  { id: "saray_hos_degil", yon: -1, tr: "Sarayda hoş karşılanmadı" },
  { id: "karsi_grup", yon: -1, tr: "Karşı grup diretiyor" },
  { id: "halk_tepki", yon: -1, tr: "Halkın tepkisi büyüyor" },
  { id: "soylu_karsi", yon: -1, tr: "Soylular karşı çıktı" },
  { id: "hazine_kaygi", yon: -1, tr: "Hazine endişesi dile getirildi" },
];

/** İnşaat süresi olayları (yön −: süre kısalır, +: uzar). `donem` işaretliler yalnız gerçek dönem olayında (savaş/veba/kıtlık/durgunluk/bolluk) yazılır; rastgele olay havuzunda yoktur. */
export const BINA_NEDENLERI: { id: string; yon: 1 | -1; tr: string; donem?: true }[] = [
  { id: "kral_kaynak", yon: -1, tr: "Kral hızlı bitsin diye kaynak ayırdı" },
  { id: "soylu_bagis", yon: -1, tr: "Bir soylu bağış yaptı" },
  { id: "usta_iyi", yon: -1, tr: "Ustalar işi hızlandırdı" },
  { id: "bolluk_hiz", yon: -1, tr: "Bolluk işleri hızlandırdı", donem: true },
  { id: "malzeme_gecikti", yon: 1, tr: "Malzeme gecikti" },
  { id: "isci_kavga", yon: 1, tr: "İşçiler anlaşamadı" },
  { id: "yagmur", yon: 1, tr: "Aylarca süren yağmur işi aksattı" },
  { id: "ocak_gocuk", yon: 1, tr: "Taş ocağında göçük oldu" },
  { id: "kitlik_vurdu", yon: 1, tr: "Kıtlık vurdu, işçi azaldı", donem: true },
  { id: "savas_cikti", yon: 1, tr: "Savaş çıktı, inşaat yavaşladı", donem: true },
  { id: "veba_isci", yon: 1, tr: "Salgın yüzünden işçiler çekildi", donem: true },
  { id: "durgunluk", yon: 1, tr: "Durgunluk kasayı kuruttu", donem: true },
];

export const SEHIR_SABITLERI = {
  MAKS_POLITIKA: 4,
  MAKS_BINA: 3,
  MAKS_BINA_SEVIYE: 2,
  /** Yeni yasa/kaldırma gündemi arası (yıl, iki uç dahil). */
  POLITIKA_ARALIGI: [5, 8] as [number, number],
  /** Yasa gündemi aşamaları (yıl): Teklif + Görüşme; ardından 1 yıl Oylama (karar yılı). Toplam 5–6 yıl. */
  GUNDEM_TEKLIF_SURESI: [1, 1] as [number, number],
  GUNDEM_GORUSME_SURESI: [3, 4] as [number, number],
  GUNDEM_OYLAMA_SURESI: 1,
  /** Gündeme gelen yasa / kaldırma oylamasının başlangıç geçme şansı (%, iki uç dahil; olaylar ve müdahaleyle kayar). */
  YASA_SANS_ARALIGI: [36, 51] as [number, number],
  KALDIRMA_SANS_ARALIGI: [36, 51] as [number, number],
  /** Kulis / baskıya katılmak için saraydaki asgari nüfuz, kademeye göre [Küçük, Büyük] (bedelden ayrı; bedel yetse bile bu eşik gerekir; hem yasa kulisi hem bina baskısı için). */
  MUDAHALE_NUFUZ_ESIGI: [25, 35] as [number, number],
  /** Yapım aşamasında bina müdahaleleri arası bekleme (yıl). */
  BINA_MUDAHALE_BEKLEME: 4,
  SANS_MIN: 5,
  SANS_MAX: 95,
  /**
   * Yasa gündeminin "destek" puanı (SANS_MIN–SANS_MAX) bantlara göre gerçek geçme ihtimaline çevrilir (`gecmeOlasiligi`):
   * 40 altı kesin kalır; ekranda gösterilen yüzde GERÇEK ihtimaldir. [destek alt sınırı, geçme %, etiket]
   */
  GECME_BANTLARI: [
    [0, 0, "kalir"],
    [40, 30, "zor"],
    [50, 50, "dengeli"],
    [60, 70, "olasi"],
    [70, 88, "guclu"],
    [85, 100, "kesin"],
  ] as [number, number, string][],
  /** Gündem sürerken (başladığı yıl hariç) her yıl bu ihtimalle destek ±büyüklük kayar; yanında kısa neden yazar. */
  GUNDEM_DALGALANMA_IHTIMALI: 0.8,
  GUNDEM_DALGALANMA: [5, 11] as [number, number],
  /** İnşaat sürerken bu aralıkla (yıl) bir olay çıkar; yapım süresi ±yıl kayar. */
  BINA_OLAY_ARALIGI: [2, 3] as [number, number],
  BINA_OLAY_SURESI: [2, 3] as [number, number],
  /** Bir bina projesi bitince bir sonraki proje teklifine kadar (yıl). */
  BINA_ARALIGI: [4, 7] as [number, number],
  /** Bina aşamaları (yıl): Planlama, Yapım (Temel + İnşaat; başlangıç aralığı), Tamamlama. Yapım süresi olaylar ve müdahaleyle kayar, SURE_MIN–SURE_MAX içinde kalır. */
  BINA_PLAN_SURESI: [2, 4] as [number, number],
  BINA_YAPIM_SURESI: [10, 12] as [number, number],
  BINA_TAMAMLAMA_SURESI: [1, 1] as [number, number],
  /** Yapım süresinin (Temel + İnşaat) mutlak sınırları. */
  SURE_MIN: 6,
  SURE_MAX: 25,
  /** Yapım aşamasının ilk bölümü (Temel) yapım süresinin bu oranıdır. */
  TEMEL_ORANI: 0.25,
  /** Bir (kanal, hedef) çiftinde politika + bina NET toplamının mutlak tavanı (%). */
  KANAL_TAVANI: 20,
  /** Müdahale (kulis/baskı) için asgari rütbe seviyesi; öneri (yasa/yapı) rütbe şartı aramaz. */
  MUDAHALE_RUTBE: 3,
  /** Öneri hakkı: yasa / bina önerebilmek için asgari saray nüfuzu ve Hafif sabit nüfuz bedeli. */
  ONERI_NUFUZ_YASA: 40,
  ONERI_NUFUZ_BINA: 50,
  ONERI_BEDEL_YASA: 20,
  ONERI_BEDEL_BINA: 30,
  /** Saraydan istek olayları arası (yıl, iki uç dahil). */
  SARAY_ISTEGI_ARALIGI: [6, 10] as [number, number],
  /** Saraya bağış (para → nüfuz): yasa gündeme geldiği yıl ve ertesi yıl bağış tutarı çarpanı. */
  BAGIS_GUNDEM_CARPANI: [1.5, 1.25] as [number, number],
  /** Krala bağış: iki kademe (küçük / büyük) için kazanılan saray nüfuzu (tam sonuçta; yarım sonuçta yarısı). */
  BAGIS_NUFUZ: [5, 10] as [number, number],
  /** Yıllık ek nüfuz = rütbe kademesi − 1 (0–4); ayrı güç/pazar payı bandı yoktur. */
  /** Krala bağış tutarı: ardışık `SERI_YIL` yıl Kazanç (ele kalan, enflasyonla ölçekli) `esik`'i aşarsa tutar `carpan` kat artar (kademeler çarpılır). */
  BAGIS_KAZANC_KADEMELERI: [
    { esik: 15, carpan: 1.05 },
    { esik: 25, carpan: 1.1 },
    ...[35, 45, 55, 65, 80].map((esik) => ({ esik, carpan: 1.15 })),
    ...[100, 150, 200].map((esik) => ({ esik, carpan: 1.35 })),
  ] as { esik: number; carpan: number }[],
  BAGIS_KAZANC_SERI_YIL: 3,
  /** Hayır binasında yapıma destek (hızlandır) şöhreti: Küçük / Büyük müdahale. */
  HAYIR_SOHRET: [1, 2] as [number, number],
  /** Saray nüfuzu yıllık aşınması: [nüfuz > eşik, aşınma] (en yüksek sağlanan eşik geçerli). */
  NUFUZ_ASINMA_KADEMELERI: [[0, 1], [50, 2], [75, 3]] as [number, number][],
  /** Saray nüfuzu: hükümdar değişiminde kalan oran. */
  NUFUZ_KRAL_DEGISIMI_KALAN: 0.5,
  /** Dönem olaylarının inşaat süresine tek seferlik etkisi (yıl). */
  SURE_SAVAS: 3,
  SURE_VEBA: 2,
  SURE_KITLIK: 2,
  SURE_DURGUNLUK: 1,
  SURE_BOLLUK: -1,
  /** Yılda bir mutluluk/sağlık kanalının oyuncuya yansıması: yüzde başına yıllık puan. */
  MUTLULUK_PUAN_PER_YUZDE: 0.1,
  SAGLIK_PUAN_PER_YUZDE: 0.1,
  /** Suç kanalı: yüzde başına suç seviyesinin yıllık göreli değişimi. */
  SUC_PER_YUZDE: 0.01,
} as const;

// ── Ülkeler ────────────────────────────────────────────────────────────────
export const SEHIR_ULKELERI: Record<Cag, string[]> = {
  "Orta Çağ": ["Fransa", "Kutsal Roma", "Bizans", "Selçuklu", "Eyyubiler"],
  "Sanayi Devrimi": ["İngiltere", "Fransa", "Osmanlı", "Rusya"],
};

// ── Politikalar ────────────────────────────────────────────────────────────
export interface PolitikaTanimi {
  id: string;
  /** Çağ/ülke varsayılan adı (TR kanonik). */
  ad: string;
  cag: Cag;
  /** Yalnız bu ülkede çıkar; yoksa çağın ortak politikası. */
  ulke?: string;
  absurt?: boolean;
  /** Kralı güçlendiren öğe: yalnız rastgele gündemle gelir, oyuncu öneremez (§55.15 v5). */
  kral?: boolean;
  /** Ülke → o ülkedeki görünen ad (yoksa `ad`). */
  adlar?: Record<string, string>;
  etkiler: SehirEtkisi[];
  /** Kısa, mekanik sayı içermeyen açıklama (TR). */
  aciklama: string;
}

type E = [SehirKanal, SehirHedef, number];
function pol(
  id: string,
  ad: string,
  cag: Cag,
  etkiler: E[],
  aciklama: string,
  secenek: { ulke?: string; absurt?: boolean; kral?: boolean; adlar?: Record<string, string> } = {}
): PolitikaTanimi {
  return { id, ad, cag, ...secenek, etkiler: etkiler.map(([kanal, hedef, yuzde]) => ({ kanal, hedef, yuzde })), aciklama };
}

const OC: Cag = "Orta Çağ";
const SD: Cag = "Sanayi Devrimi";

export const POLITIKALAR: PolitikaTanimi[] = [
  // ── Orta Çağ — 10 ortak ──
  pol("lonca_ayricaligi", "Lonca Ayrıcalığı", OC, [["gelir", "zanaat", 8], ["gelir", "din", 4], ["gelir", "ticaret", -7]],
    "Loncalar kapıyı kapattı; usta ceketini çıkarmadan pazarlık yapıyor.",
    { adlar: { "Kutsal Roma": "Zunftrecht (Lonca Hakkı)", Selçuklu: "Ahi Ayrıcalığı" } }),
  pol("yol_parasi", "Yol Parası", OC, [["gelir", "savas", 8], ["gelir", "ticaret", -6], ["gelir", "zanaat", -4]],
    "Her köprüde bir kapıcı, her kapıcıda bir elini açan cebi var.",
    { adlar: { Fransa: "Péage (Geçiş Resmi)", "Kutsal Roma": "Geleit (Kervan Koruma Resmi)", Bizans: "Kommerkion Geçidi" } }),
  pol("can_yasagi", "Çan Yasağı", OC, [["mutluluk", "herkes", 6], ["gelir", "zanaat", 4], ["gelir", "din", -8]],
    "Çanlar sustu; horozlar şaşırdı, rahipler küstü, komşular uyudu.", { }),
  pol("kutsal_gun", "Kutsal Gün Çoğaltma", OC, [["gelir", "din", 10], ["gelir", "zanaat", -6], ["gelir", "ticaret", -5]],
    "Takvimde bir yılda yetmiş bayram var; atölyeler pazarlıkla kapanıyor.", { }),
  pol("ekmek_tavani", "Ekmek Fiyat Tavanı", OC, [["gider", "herkes", -8], ["gelir", "herkes", -4], ["gelir", "zanaat", -4]],
    "Ekmek ucuzladı, fırıncı ağlıyor; halk ağlayan fırıncıdan ekmek alıyor.", { }),
  pol("pazar_vergisi", "Pazar Vergisi", OC, [["vergi", "herkes", 10], ["gelir", "herkes", -4]],
    "Tezgâh başına bir vergi, vergi başına bir memur, memur başına bir kese.",
    { kral: true, adlar: { Fransa: "Octroi (Şehir Giriş Vergisi)", "Kutsal Roma": "Marktzoll (Pazar Resmi)", Bizans: "Kommerkion", Selçuklu: "Bac-ı Bazar", Eyyubiler: "Mükûs" } }),
  pol("agir_suc_cezasi", "Ağır Suç Cezaları", OC, [["suc", "herkes", -10], ["gelir", "savas", 4], ["mutluluk", "herkes", -4]],
    "Meydandaki kafes doldu; cüzdanlar sıkı tutuluyor, herkes gülmeyi bıraktı.", { }),
  pol("karantina", "Karantina Yasası", OC, [["veba", "herkes", -11], ["gelir", "herkes", -4], ["gelir", "ticaret", -4]],
    "Kapılar kapanır, kervanlar bekler; tek kurtulan hastalık kuyruğu.",
    { adlar: { Fransa: "Lazaret Düzeni", Bizans: "Hastalık Seti", Selçuklu: "Karantina-i Sıhhiye", Eyyubiler: "Karantina-i Sıhhiye" } }),
  pol("biyik_vergisi", "Bıyık Vergisi", OC, [["gider", "herkes", 12], ["mutluluk", "herkes", -4]],
    "Bıyık uzunluğuna göre vergi; herkes aynada kendini ölçüyor, kese ise tek başına küçülüyor.", { absurt: true, kral: true }),
  pol("tavuk_ruhsati", "Tavuk Yürüyüş Ruhsatı", OC, [["gelir", "herkes", 4], ["suc", "herkes", -6], ["gelir", "savas", -5]],
    "Tavuklar artık ruhsatsız yürüyemiyor; kümes hırsızları kâğıt işine boğuldu.", { absurt: true }),

  // ── Orta Çağ — ülkeye özgü (4 × 5) ──
  pol("fr_gabelle", "Tuz Vergisi (Gabelle)", OC, [["vergi", "herkes", 12], ["mutluluk", "herkes", -4]],
    "Tuz saraya, çorba sana; tadı acı.", { ulke: "Fransa", kral: true }),
  pol("fr_turnuva", "Turnuva Teşviki", OC, [["gelir", "savas", 8], ["gelir", "din", 4], ["gider", "herkes", 6]],
    "Şövalyeler meydanda boy gösteriyor; çiftlikler ise at yemi hesabıyla ağlıyor.", { ulke: "Fransa" }),
  pol("fr_kral_adaleti", "Kral Adaleti Fermanı", OC, [["mutluluk", "herkes", 7], ["suc", "herkes", -7], ["gelir", "ticaret", 4]],
    "Kralın adalet mührü her kapıda; haksızlık da mühürle geziyor.", { ulke: "Fransa" }),
  pol("fr_belediye_berati", "Şehir Hürriyet Beratı", OC, [["gelir", "ticaret", 8], ["gelir", "zanaat", 4], ["gelir", "savas", -6], ["vergi", "herkes", -9]],
    "Şehirliler özgür, şövalyeler öfkeli; berat kime yazıldıysa o gülüyor.", { ulke: "Fransa" }),
  pol("kr_serbest_sehir", "Serbest Şehir Hakkı", OC, [["gelir", "ticaret", 8], ["gelir", "zanaat", 4], ["gelir", "savas", -6], ["vergi", "herkes", -8]],
    "Şehir kendi kendini yönetiyor; prens uzaktan bıyık buruyor.", { ulke: "Kutsal Roma" }),
  pol("kr_hanse_resmi", "Liman Resmi", OC, [["gelir", "ticaret", 7], ["gider", "herkes", 5], ["gelir", "din", -4]],
    "Gemi başına resim, resim başına tören; ambarlar doluyor, kesen boşalıyor.", { ulke: "Kutsal Roma" }),
  pol("kr_ulke_baris", "Ülke Barışı (Landfrieden)", OC, [["suc", "herkes", -8], ["gelir", "ticaret", 5], ["gelir", "savas", -7]],
    "Yol haydutlarına ferman geldi: bu yıl barış var. Yırtık çuvallar bile sevinçli.", { ulke: "Kutsal Roma" }),
  pol("kr_lonca_zorunlulugu", "Lonca Zorunluluğu", OC, [["gelir", "zanaat", 8], ["gelir", "ticaret", -6], ["gelir", "din", -4]],
    "Lonca kartın yoksa ekmeğini ağzında çiğneyemezsin; usta kartlar ceplerde.", { ulke: "Kutsal Roma" }),
  pol("bz_ikona_fermani", "İkona Saygı Fermanı", OC, [["gelir", "din", 10], ["gelir", "zanaat", 4], ["gelir", "ticaret", -6]],
    "Her eve bir ikona; ressamlar bayramda, marangozlar çerçeve sırasında.", { ulke: "Bizans" }),
  pol("bz_fiyat_denetimi", "Eparkhos Fiyat Denetimi", OC, [["gider", "herkes", -7], ["gelir", "ticaret", -7], ["gelir", "zanaat", -5]],
    "Eparkhos fiyatı koydu, tüccar tezgâhın altına baktı; hiç iş yok gibi.", { ulke: "Bizans" }),
  pol("bz_ipek_tekeli", "İpek Devlet Tekeli", OC, [["gelir", "savas", 7], ["gelir", "ticaret", -8], ["gelir", "zanaat", -5]],
    "İpek saraya aittir; ipek böceği de, belki bir de rüyaları.", { ulke: "Bizans" }),
  pol("bz_hipodrom", "Hipodrom Şenlikleri", OC, [["mutluluk", "herkes", 7], ["gider", "herkes", 5], ["gelir", "ticaret", 4]],
    "Mavi takım mı yeşil mi? Kavga kaçınılmaz, harcamalar da öyle.", { ulke: "Bizans" }),
  pol("sl_han_guvenligi", "Han Güvenliği Vergisi", OC, [["suc", "herkes", -8], ["gelir", "ticaret", 6], ["gelir", "savas", -4]],
    "Kervansaraylarda bekçi çoğaldı, kervancılar bir daha soyulmadı. Ama keseyi bekçi soyuyor.", { ulke: "Selçuklu" }),
  pol("sl_ikta", "İkta Düzeni", OC, [["gelir", "savas", 10], ["gelir", "ticaret", -5], ["gelir", "zanaat", -5]],
    "Toprak sipahiye, hesap tüccara; kimse kimseden memnun ama herkes rahat.", { ulke: "Selçuklu" }),
  pol("sl_ahilik", "Ahilik Düzeni", OC, [["gelir", "zanaat", 8], ["mutluluk", "herkes", 4], ["gelir", "ticaret", -5]],
    "Esnaf kardeşlik kemerini bağladı; pazarlıkta bile edep.", { ulke: "Selçuklu" }),
  pol("sl_imaret", "İmaret Aşevleri", OC, [["gider", "herkes", -7], ["gelir", "zanaat", 4], ["gelir", "din", -6]],
    "Her sokakta bir kazan kaynıyor; cemaat yoksul doyurmaktan ödeme bekliyor.", { ulke: "Selçuklu" }),
  pol("ey_vakif_genisletme", "Vakıf Muafiyeti Genişletme", OC, [["gelir", "din", 8], ["gelir", "zanaat", 4], ["vergi", "herkes", 5]],
    "Vakıflar vergiden muaf, vergi yükü başkalarının omzunda; omuzlar tuhaf.", { ulke: "Eyyubiler" }),
  pol("ey_kale_harci", "Kale Harcı", OC, [["gider", "herkes", 12], ["mutluluk", "herkes", -4]],
    "Yeni kale kule mi dikiyor yoksa kuleye harç mı yazıyor; harç hep kule gibi yüksek.", { ulke: "Eyyubiler", kral: true }),
  pol("ey_karimi", "Kârimî Ticaret Muafiyeti", OC, [["gelir", "ticaret", 8], ["gelir", "din", 4], ["gelir", "savas", -5], ["vergi", "herkes", -8]],
    "Baharat kervanları vergiden muaf; sipahiler ise baharsız yemek yiyor.", { ulke: "Eyyubiler" }),
  pol("ey_su_nizami", "Su Hakkı Nizamı", OC, [["veba", "herkes", -7], ["gelir", "ticaret", 4], ["gelir", "zanaat", -6]],
    "Su nöbetçisi her çeşmede; boyacılar mavi akıtamıyor, bulaşıcılar azaldı.", { ulke: "Eyyubiler" }),

  // ── Sanayi Devrimi — 10 ortak ──
  pol("vardiya_yasasi", "Fabrika Vardiya Yasası", SD, [["gelir", "zanaat", 8], ["gelir", "ticaret", 4], ["mutluluk", "herkes", -5]],
    "Düdük çalınca iş biter; patronun saati hâlâ çalışıyor ama kimse dinlemiyor.", { }),
  pol("gumruk_tarifesi", "Gümrük Tarifesi", SD, [["gelir", "ticaret", 8], ["gelir", "savas", 4], ["gider", "herkes", 6]],
    "Dış mal pahalı, yerli mal gururlu; cep ise ikisinden de şikâyetçi.", { }),
  pol("cocuk_isci_yasagi", "Çocuk İşçi Yasağı", SD, [["mutluluk", "herkes", 7], ["gelir", "zanaat", -7], ["gelir", "ticaret", -4]],
    "Çocuklar okula, fabrikalar zamana karşı; mühendisler yetişkin arıyor.", { }),
  pol("pazar_tatili", "Pazar Günü Tatili", SD, [["mutluluk", "herkes", 8], ["gelir", "din", 5], ["gelir", "zanaat", -6]],
    "Pazar sessiz, pazartesi telaşlı; tezgâhlar iç çekiyor.", { }),
  pol("demiryolu_vergisi", "Demiryolu Vergisi", SD, [["gelir", "ticaret", 8], ["gelir", "savas", 4], ["gider", "herkes", 6]],
    "Raylar parlıyor, kervanlar küsüyor; bilet kasası kesenin yarısı.", { }),
  pol("karantina_s", "Karantina Yasası", SD, [["veba", "herkes", -11], ["gelir", "herkes", -4], ["gelir", "ticaret", -4]],
    "Liman kapıları kapalı, hastalık dışarıda, tüccar kapıda.",
    { adlar: { İngiltere: "Quarantine Act", Fransa: "Loi Sanitaire", Osmanlı: "Karantina Nizamnamesi", Rusya: "Karantinnyi Ustav" } }),
  pol("gelir_vergisi", "Gelir Vergisi Nizamnamesi", SD, [["gelir", "savas", 6], ["vergi", "ticaret", 8], ["vergi", "zanaat", 5]],
    "Defter tutan memurlar sevinçli, kazançlar saklanıyor.",
    { adlar: { İngiltere: "Income Tax", Fransa: "Impôt sur le Revenu", Osmanlı: "Temettü Vergisi", Rusya: "Podohodnıy Nalog" } }),
  pol("bekci_teskilati", "Bekçi Teşkilatı Yasası", SD, [["suc", "herkes", -8], ["gelir", "savas", 5], ["gider", "herkes", 5]],
    "Gece bekçisi her köşe başında; düdükleri gece yarısı konserine dönüşüyor.", { }),
  pol("baca_kotasi", "Baca Duman Kotası", SD, [["saglik", "herkes", 7], ["gelir", "zanaat", -7], ["gelir", "ticaret", -4]],
    "Bacalar kota dolunca duman çıkarmayı bırakıyor; kış gelince kota da bitiyor.", { absurt: true }),
  pol("sapka_zorunlulugu", "Şapka Zorunluluğu", SD, [["gelir", "ticaret", 6], ["gelir", "zanaat", 5], ["gider", "herkes", 5]],
    "Şapkasız çıkmak yasak; şapkacılar zengin, kafalar sıcak.", { absurt: true }),

  // ── Sanayi — ülkeye özgü (4 × 4) ──
  pol("en_fakirler_yasasi", "Fakirler Yasası", SD, [["mutluluk", "herkes", 7], ["vergi", "ticaret", 7], ["gelir", "din", 4]],
    "Yoksullar için bir yasa, zenginler için bir vergi; ikisi de birbirinden bıktı.", { ulke: "İngiltere" }),
  pol("en_tahil_tarifesi", "Tahıl Tarifesi", SD, [["gelir", "zanaat", 8], ["gider", "herkes", 7], ["gelir", "ticaret", -4]],
    "Ekmek pahalı, toprak sahipleri mutlu; fırıncı sevinçli, ithalatçı kapıda bekliyor.", { ulke: "İngiltere" }),
  pol("en_fabrika_denetimi", "Fabrika Müfettişliği", SD, [["saglik", "herkes", 7], ["gelir", "din", 4], ["gelir", "zanaat", -7]],
    "Müfettiş gelince fabrikalar bir saatliğine temiz; müfettiş gidince kömür de gitmiş.", { ulke: "İngiltere" }),
  pol("en_sendika", "Sendika Serbestisi", SD, [["gelir", "zanaat", 8], ["mutluluk", "herkes", 4], ["gelir", "ticaret", -6]],
    "İşçiler örgütlendi, patronlar mektup yazıyor; mektup cevapsız.", { ulke: "İngiltere" }),
  pol("fr_kanun_sicili", "Medeni Sicil Düzeni", SD, [["suc", "herkes", -7], ["mutluluk", "herkes", 4], ["gelir", "din", -5]],
    "Her doğum, ölüm ve vergi kâğıt; evraksız kimse kaçak sayılmıyor.", { ulke: "Fransa" }),
  pol("fr_ulusal_muhafiz", "Ulusal Muhafız Seferberliği", SD, [["gelir", "savas", 8], ["gider", "herkes", 6], ["gelir", "ticaret", -4]],
    "Her sokağın bir muhafızı var; hepsi emekli, ama hepsi ciddi.", { ulke: "Fransa" }),
  pol("fr_ferry_mektep", "Ferry Mektep Yasaları", SD, [["gelir", "herkes", 4], ["mutluluk", "herkes", 6], ["gelir", "din", -6]],
    "Çocuklar okula koşuyor, ustalar çırak arıyor.", { ulke: "Fransa" }),
  pol("fr_imar", "Büyük İmar Planı", SD, [["gelir", "ticaret", 8], ["gelir", "zanaat", 5], ["gider", "herkes", 6]],
    "Geniş bulvarlar, dar ceplerle bir arada; çekiç sesi kulağı delmiyor, kiralar deliyor.", { ulke: "Fransa" }),
  pol("os_tanzimat_vergi", "Tanzimat Vergi Düzeni", SD, [["gelir", "savas", 6], ["vergi", "herkes", -8], ["suc", "herkes", -4]],
    "Vergi artık nizamnameye göre alınıyor; kese hâlâ hesabı kaybediyor.", { ulke: "Osmanlı" }),
  pol("os_duyun_kesintisi", "Düyun-ı Umumiye Kesintisi", SD, [["vergi", "herkes", 13], ["gelir", "herkes", -4]],
    "Borç alacaklılarına her yıl bir kesinti; saray lokmasını sayıyor.", { ulke: "Osmanlı", kral: true }),
  pol("os_iltizam", "İltizam Düzeni", SD, [["vergi", "herkes", 11], ["mutluluk", "herkes", -4]],
    "Vergiyi artıran artırana; mültezim sevinçli, köylü öfkeli.", { ulke: "Osmanlı", kral: true }),
  pol("os_ticaret_mahkemesi", "Ticaret Mahkemeleri Nizamnamesi", SD, [["gelir", "ticaret", 8], ["suc", "herkes", -4], ["gelir", "zanaat", -6]],
    "Alacak dava edilir, dava kâğıt, kâğıt yorgun; tüccar rahat uyuyor.", { ulke: "Osmanlı" }),
  pol("ru_serflik_reformu", "Serflik Reformu", SD, [["gelir", "zanaat", 8], ["mutluluk", "herkes", 4], ["gelir", "savas", -6]],
    "Köylüler artık serbest, toprak soyluları artık sinirli.", { ulke: "Rusya" }),
  pol("ru_zemstvo", "Zemstvo Meclisi", SD, [["gider", "herkes", -7], ["gelir", "din", 4], ["gelir", "ticaret", -6]],
    "Yerel meclis yol yapıyor, tüccar toz yutuyor; ama yol var.", { ulke: "Rusya" }),
  pol("ru_sibirya_hatti", "Sibirya Demiryolu Hattı", SD, [["gelir", "ticaret", 8], ["gelir", "savas", 4], ["gider", "herkes", 6]],
    "Raylar sonsuza uzanıyor, bilet sonsuza kadar pahalı.", { ulke: "Rusya" }),
  pol("ru_mir_komunu", "Mir Köy Komünü", SD, [["gelir", "zanaat", 7], ["mutluluk", "herkes", 4], ["gelir", "ticaret", -7]],
    "Köy kendi toprağını bölüşüyor; ortak olanı pazarlıkla satan yok.", { ulke: "Rusya" }),
];

const POLITIKA_HARITA: Record<string, PolitikaTanimi> = Object.fromEntries(POLITIKALAR.map((p) => [p.id, p]));

export function politikaGetir(id: string): PolitikaTanimi | undefined {
  return POLITIKA_HARITA[id];
}

/** Bir çağ+ülkede çıkabilecek politikalar (ortak + ülkeye özgü). */
export function politikaHavuzu(cag: Cag, ulke: string): PolitikaTanimi[] {
  return POLITIKALAR.filter((p) => p.cag === cag && (!p.ulke || p.ulke === ulke));
}

/** Politikanın o ülkedeki görünen adı (TR kanonik). */
export function politikaAdi(p: PolitikaTanimi, ulke: string): string {
  return p.adlar?.[ulke] ?? p.ad;
}

// ── Binalar ────────────────────────────────────────────────────────────────
export interface BinaTanimi {
  id: string;
  ad: string;
  cag: Cag;
  /** Ülke → görünen ad (yoksa `ad`). */
  adlar: Record<string, string>;
  /** Seviye 1 ve seviye 2 toplam etkileri (birikmez; seviye 2 seviye 1'in yerini alır). */
  seviyeEtkileri: [SehirEtkisi[], SehirEtkisi[]];
  aciklama: string;
  /** Kralı güçlendiren yapı: yalnız rastgele inşaatla gelir, oyuncu öneremez/yükseltemez (§55.15 v5). */
  kral?: boolean;
}

function bina(
  id: string,
  ad: string,
  cag: Cag,
  adlar: Record<string, string>,
  l1: E[],
  l2: E[],
  aciklama: string,
  kral = false
): BinaTanimi {
  const map = (liste: E[]): SehirEtkisi[] => liste.map(([kanal, hedef, yuzde]) => ({ kanal, hedef, yuzde }));
  return { id, ad, cag, adlar, seviyeEtkileri: [map(l1), map(l2)], aciklama, ...(kral ? { kral: true } : {}) };
}

/** Halka yararlı binalar: yapımına destek vermek (hızlandır) şöhret kazandırır (§55.15 v7). */
export const HAYIR_BINALARI: ReadonlySet<string> = new Set(["ibadethane", "ibadethane_s", "cesme", "su_sebekesi", "hamam", "okul", "mektep"]);

export const BINALAR: BinaTanimi[] = [
  // ── Orta Çağ ──
  bina("mahkeme", "Mahkeme", OC,
    { Fransa: "Prévôté Mahkemesi", "Kutsal Roma": "Schöffengericht", Bizans: "Praitorion", Selçuklu: "Divan-ı Mezalim", Eyyubiler: "Dâru'l-Adl" },
    [["suc", "herkes", -6], ["mutluluk", "herkes", 3], ["gelir", "herkes", 2]], [["suc", "herkes", -10], ["mutluluk", "herkes", 5], ["gelir", "herkes", 4]],
    "Hâkimin bıyığı uzadıkça davalar kısalıyor; kimse neden olduğunu bilmiyor."),
  bina("pazar_meydani", "Pazar Meydanı", OC,
    { Fransa: "Halle", "Kutsal Roma": "Marktplatz", Bizans: "Agora", Selçuklu: "Bedesten", Eyyubiler: "Suk" },
    [["gelir", "herkes", 3], ["gelir", "ticaret", 6], ["mutluluk", "herkes", 2]], [["gelir", "herkes", 5], ["gelir", "ticaret", 10], ["mutluluk", "herkes", 3]],
    "Taş döşeli meydanda artık pazarlık da taş gibi sert."),
  bina("ibadethane", "İbadethane", OC,
    { Fransa: "Katedral", "Kutsal Roma": "Münster", Bizans: "Bazilika", Selçuklu: "Ulu Camii", Eyyubiler: "Ulu Cami" },
    [["mutluluk", "herkes", 3], ["gelir", "din", 6], ["suc", "herkes", -2]], [["mutluluk", "herkes", 5], ["gelir", "din", 10], ["suc", "herkes", -3]],
    "Kubbe büyüdükçe bağış kutusu da büyüyor; ses yankısı da."),
  bina("sur_kulesi", "Sur / Nöbet Kulesi", OC,
    { Fransa: "Donjon", "Kutsal Roma": "Stadtmauer", Bizans: "Sur Kulesi", Selçuklu: "Burç", Eyyubiler: "Kale Burcu" },
    [["gider", "herkes", 10], ["mutluluk", "herkes", -2]], [["gider", "herkes", 15], ["mutluluk", "herkes", -3]],
    "Kule yükseldikçe nöbetçilerin hikâyeleri de yükseliyor.", true),
  bina("han", "Han / Kervansaray", OC,
    { Fransa: "Auberge", "Kutsal Roma": "Gasthaus", Bizans: "Pandokheion", Selçuklu: "Kervansaray", Eyyubiler: "Hân" },
    [["gider", "herkes", -6], ["gelir", "herkes", 2], ["gelir", "ticaret", 3]], [["gider", "herkes", -10], ["gelir", "herkes", 3], ["gelir", "ticaret", 5]],
    "Yolcular çorbalarını içiyor, kese yükü hafifliyor."),
  bina("cesme", "Çeşme / Su Yolu", OC,
    { Fransa: "Fontaine", "Kutsal Roma": "Brunnen", Bizans: "Sarnıç", Selçuklu: "Çeşme", Eyyubiler: "Sebil" },
    [["veba", "herkes", -6], ["saglik", "herkes", 3], ["mutluluk", "herkes", 2]], [["veba", "herkes", -10], ["saglik", "herkes", 5], ["mutluluk", "herkes", 3]],
    "Temiz su akıyor; fısıltıya göre ruhlar da arınıyor."),
  bina("okul", "Okul / Kütüphane", OC,
    { Fransa: "Katedral Okulu", "Kutsal Roma": "Manastır Okulu", Bizans: "Skriptorium", Selçuklu: "Medrese", Eyyubiler: "Dâru'l-Hadis" },
    [["gelir", "herkes", 4], ["mutluluk", "herkes", 2], ["gelir", "din", 3]], [["gelir", "herkes", 7], ["mutluluk", "herkes", 3], ["gelir", "din", 5]],
    "Okuyanlar çoğaldı; yazı bilen herkes kendini vezir sanıyor."),
  bina("hamam", "Hamam", OC,
    { Fransa: "Étuves", "Kutsal Roma": "Badestube", Bizans: "Balaneion", Selçuklu: "Hamam", Eyyubiler: "Hammâm" },
    [["mutluluk", "herkes", 6], ["saglik", "herkes", 3], ["veba", "herkes", -2]], [["mutluluk", "herkes", 10], ["saglik", "herkes", 5], ["veba", "herkes", -3]],
    "Buharda herkes kardeş; çıkınca yine komşu."),
  // ── Sanayi Devrimi ──
  bina("adliye", "Adliye", SD,
    { İngiltere: "Magistrate's Court", Fransa: "Palais de Justice", Osmanlı: "Nizamiye Mahkemesi", Rusya: "Mirovoy Sud" },
    [["suc", "herkes", -6], ["mutluluk", "herkes", 3], ["gelir", "herkes", 2]], [["suc", "herkes", -10], ["mutluluk", "herkes", 5], ["gelir", "herkes", 4]],
    "Merdivenler yüksek, bekleme koridoru daha da yüksek."),
  bina("hal_borsa", "Hal / Borsa", SD,
    { İngiltere: "Corn Exchange", Fransa: "Bourse", Osmanlı: "Esham ve Tahvilat Borsası", Rusya: "Birja" },
    [["gelir", "ticaret", 6], ["gider", "herkes", -3], ["gelir", "herkes", 2]], [["gelir", "ticaret", 10], ["gider", "herkes", -5], ["gelir", "herkes", 3]],
    "Hal sabahı başlıyor, söylentiler akşama kadar sürüyor."),
  bina("ibadethane_s", "Cami / Kilise", SD,
    { İngiltere: "Parish Church", Fransa: "Église", Osmanlı: "Cami", Rusya: "Pravoslav Kilisesi" },
    [["mutluluk", "herkes", 3], ["gelir", "din", 6], ["suc", "herkes", -2]], [["mutluluk", "herkes", 5], ["gelir", "din", 10], ["suc", "herkes", -3]],
    "Çan ya da ezan; kulak bir sessizlik özlüyor."),
  bina("karakol", "Karakol", SD,
    { İngiltere: "Constabulary", Fransa: "Gendarmerie", Osmanlı: "Zaptiye Karakolu", Rusya: "Gorodovoy Karakolu" },
    [["vergi", "herkes", 10], ["mutluluk", "herkes", -2]], [["vergi", "herkes", 15], ["mutluluk", "herkes", -3]],
    "Nöbetçi çay içerken şehir uyuyor; ya da öyle sanıyor.", true),
  bina("istasyon", "Tren İstasyonu", SD,
    { İngiltere: "Railway Station", Fransa: "Gare", Osmanlı: "Demiryolu İstasyonu", Rusya: "Vokzal" },
    [["gider", "herkes", -6], ["gelir", "herkes", 2], ["gelir", "ticaret", 3]], [["gider", "herkes", -10], ["gelir", "herkes", 4], ["gelir", "ticaret", 5]],
    "Düdük öttü, saat durdu; bilet kuyruğu yürümeye devam ediyor."),
  bina("su_sebekesi", "Su Şebekesi", SD,
    { İngiltere: "Waterworks", Fransa: "Château d'eau", Osmanlı: "Su Nezareti Şebekesi", Rusya: "Vodoprovod" },
    [["veba", "herkes", -6], ["saglik", "herkes", 3], ["mutluluk", "herkes", 2]], [["veba", "herkes", -10], ["saglik", "herkes", 5], ["mutluluk", "herkes", 3]],
    "Borular döşendi, musluklar şarkı söylüyor."),
  bina("mektep", "Mektep", SD,
    { İngiltere: "Board School", Fransa: "École Communale", Osmanlı: "İbtidai Mektep", Rusya: "Zemstvo Okulu" },
    [["gelir", "herkes", 4], ["mutluluk", "herkes", 2], ["gelir", "zanaat", 3]], [["gelir", "herkes", 7], ["mutluluk", "herkes", 3], ["gelir", "zanaat", 5]],
    "Çocuklar harf ezberliyor, anneler bunu kutluyor."),
  bina("baca", "Fabrika Bacası", SD,
    { İngiltere: "Mill Chimney", Fransa: "Cheminée d'Usine", Osmanlı: "Fabrika Bacası", Rusya: "Fabrikanın Bacası" },
    [["saglik", "herkes", -10], ["mutluluk", "herkes", -2]], [["saglik", "herkes", -15], ["mutluluk", "herkes", -3]],
    "Duman gökyüzünü boyadı; maaşlar da boyanmış gibi.", true),
];

const BINA_HARITA: Record<string, BinaTanimi> = Object.fromEntries(BINALAR.map((b) => [b.id, b]));

export function binaGetir(id: string): BinaTanimi | undefined {
  return BINA_HARITA[id];
}

export function binaHavuzu(cag: Cag): BinaTanimi[] {
  return BINALAR.filter((b) => b.cag === cag);
}

export function binaAdi(b: BinaTanimi, ulke: string): string {
  return b.adlar[ulke] ?? b.ad;
}
