import type { OlayTanimi } from "./types";
import type { SonucEtkisi, Kategori, Cag } from "../../types";

/**
 * Şehir olayları (§55, docs/referans/16-politika-bina-aile.md): şehirde yürürlükteki bir politika ya da ayakta duran
 * bir bina (kapı: `politika:<id>` / `bina:<id>` etiketi) oyuncunun başına komik/absürt bir iş açar. ~%75 şık komik.
 * `sehir_gundem` / `sehir_insaat` etiketleri oylanan yasa / süren inşaat varken açılır (`game/sehir.ts`).
 * Hepsi `ton:"hafif"`, id öneki `sehir_`. Yasa dışı şıklar `suc_sinifi` taşır (başarısız dal bir üst sınıf).
 * Metin sınırları: metin ≤110, şık ≤32, mesaj ≤55. Mekanik sayı yazılmaz.
 */

type Etki = SonucEtkisi & { mesaj: string };
/** [şık metni, başarı %, başarılı sonuç, başarısız sonuç] */
type Sec = [string, number, Etki, Etki];

function olay(
  id: string,
  cag: Cag | null,
  kapi: string[],
  kategori: Kategori,
  gorsel: string,
  baslik: string,
  metin: string,
  secenekler: Sec[],
  ek: Partial<OlayTanimi> = {}
): OlayTanimi {
  return {
    id,
    kategori,
    ...(cag ? { cag } : {}),
    ton: "hafif",
    agirlik: 0.5,
    minYas: 16,
    gerekliEtiketler: kapi,
    gorsel,
    baslik,
    metin,
    secenekler: secenekler.map(([m, sans, ok, kotu]) => ({ metin: m, baseBasariSansi: sans, basariliSonuc: ok, basarisizSonuc: kotu })),
    ...ek,
  };
}

const OC: Cag = "Orta Çağ";
const SD: Cag = "Sanayi Devrimi";

export const OLAY_SEHIR: OlayTanimi[] = [
  // ───────────────────────── ORTA ÇAĞ · ORTAK POLİTİKALAR ─────────────────────────
  olay("sehir_lonca_muhru", OC, ["politika:lonca_ayricaligi"], "zanaat", "🛡️", "Lonca Mührü",
    "Loncanın mührü olmayan mala el konuyor. Mührünü iki katına çıkardılar; harcı da.", [
      ["Mührü ödeyip al.", 75, { para: -6, un: 3, mesaj: "Mührü bastılar; mal rahatça el değiştirdi." }, { para: -8, mutluluk: -2, mesaj: "Mühür yanlış basıldı; yine de ücret aldılar." }],
      ["Kendi mührünü kazı.", 45, { para: 8, ahlak: -3, suc_sinifi: "kucuk", mesaj: "Sahte mühür tuttu; kimse farkı anlamadı." }, { para: -10, un: -4, suc_sinifi: "orta", mesaj: "Mührün tavuk şeklinde çıktı; ele verdi." }],
      ["Malı mühürsüz sat, şansını dene.", 55, { para: 4, mutluluk: 3, mesaj: "Denetçi o gün 'hasta'ydı; mal gitti." }, { para: -7, un: -3, mesaj: "Denetçi iyileşmiş; mala el konuldu." }],
    ]),
  olay("sehir_yol_bekcisi", OC, ["politika:yol_parasi"], "ticaret", "🛣️", "Yol Parası Bekçisi",
    "Yol parası toplayan bekçi her virajda bekliyor. Bir tanesi 'viraj' kelimesini de ücretlendirmiş.", [
      ["Parayı öde, yola devam et.", 80, { para: -4, mutluluk: 1, mesaj: "Parayı saydın; bekçi el salladı, yol açıldı." }, { para: -6, mesaj: "Bekçi 'bu viraj sayılmaz' dedi; iki kez ödedin." }],
      ["Tarlalardan dolan.", 50, { para: 3, saglik: -3, mesaj: "Çamura bulandın ama bekçiyi atlattın." }, { para: -5, saglik: -4, mesaj: "Bataklığa girdin; at da, kese de ıslandı." }],
      ["Bekçiyle sohbet et, indirim iste.", 60, { para: 2, un: 3, mesaj: "Kuzenini sordun; bekçi 'dost' sayıp indirdi." }, { para: -4, mesaj: "Kuzeni yokmuş; sohbet bedelli çıktı." }],
    ], { meslekler: ["Tüccar", "Zanaatkâr"] }),
  olay("sehir_can_sessizligi", OC, ["politika:can_yasagi"], "din", "🔕", "Çan Susuyor",
    "Çanlar yasaklandı; cemaat ayine ne zaman geleceğini bilmiyor. Biri çan yerine tencere çalıyor.", [
      ["Tencereyi ayinin çanı yap.", 60, { un: 5, mutluluk: 4, mesaj: "Tencere sesi yayıldı; cemaat 'çok samimi' dedi." }, { un: -4, mutluluk: -2, mesaj: "Tencere çatladı; çorba da döküldü." }],
      ["Ayin saatini kuşlara bağla.", 65, { mutluluk: 3, un: 3, mesaj: "Kuşlar ötünce cemaat toplandı; herkes şaşkın." }, { un: -3, mesaj: "Kuşlar bir sabah gelmedi; ayin kaçtı." }],
      ["Sessizlik ayini ilan et.", 70, { mutluluk: 5, mesaj: "Cemaat sessizce toplandı; huzur doldu." }, { mutluluk: -3, mesaj: "Sessizlikte biri horladı; ayin dağıldı." }],
    ], { meslekler: ["Din Adamı"] }),
  olay("sehir_kutsal_gun", OC, ["politika:kutsal_gun"], "sosyal", "🎉", "Yeni Bir Bayram Daha",
    "Takvime yine kutsal bir gün eklendi. Kimse dükkânı açmıyor; herkes 'dua ediyorum' diyor ama uyuyor.", [
      ["Sen de tatil yap.", 75, { mutluluk: 7, para: -3, mesaj: "Bir gün uyudun; rüyanda koca bir pazar vardı." }, { mutluluk: 2, para: -6, mesaj: "Tatil yaptın; borç ödeme günü de bugündü." }],
      ["Kapıyı gizlice aç.", 50, { para: 7, un: -2, mesaj: "Tek açık dükkân sendin; müşteri kuyrukta." }, { para: -4, un: -4, mesaj: "Komşular gördü; 'dinsiz' dediler." }],
    ]),
  olay("sehir_ekmek_kuyrugu", OC, ["politika:ekmek_tavani"], "sosyal", "🍞", "Ekmek Kuyruğu",
    "Ekmek tavan fiyata indi, fırın raflar boşaldı. Kuyruk sokağın sonuna dönmüş; biri sıra satıyor.", [
      ["Sıra satan çocuktan yer al.", 70, { para: -3, mutluluk: 3, mesaj: "Öne geçtin; ekmek hâlâ sıcaktı." }, { para: -4, mesaj: "Çocuk iki kişiye aynı sırayı satmış." }],
      ["Fırıncıya kendi ununu götür.", 55, { para: 3, un: 4, mesaj: "Fırıncı 'özel parti' dedi, ekmeğin yarısı senin." }, { para: -5, mesaj: "Fırıncı unu aldı, ekmeği 'unuttu'." }],
      ["Ekmeksiz yaşa, bugün diyet.", 80, { mutluluk: -2, saglik: 2, mesaj: "Açlık bir gün sürdü; hayat devam etti." }, { saglik: -3, mutluluk: -4, mesaj: "Karnın yüksek sesle protesto etti." }],
    ]),
  olay("sehir_pazar_tezgah", OC, ["politika:pazar_vergisi"], "ticaret", "🧺", "Pazar Tezgâhı Vergisi",
    "Pazar vergisi artık tezgâh başına değil, tezgâhın gölgesi başına alınıyor. Memur cetvelle geziyor.", [
      ["Gölgeni küçült, kısa tezgâh kur.", 65, { para: 2, un: 2, mesaj: "Gölgen yarıya indi; vergi de." }, { para: -4, mesaj: "Güneş döndü, gölge uzadı; ceza yedin." }],
      ["Memura bir hediye sun.", 55, { para: -3, ahlak: -2, suc_sinifi: "kucuk", mesaj: "Memur cetveli bıraktı; gölge 'yuvarlandı'." }, { para: -8, un: -4, suc_sinifi: "orta", mesaj: "Hediye rüşvet sayıldı; tutanak tutuldu." }],
      ["Vergiyi tam öde, gönlün rahat.", 85, { para: -5, mutluluk: 2, mesaj: "Memur teşekkür etti; gölgene 'iyi' dedi." }, { para: -7, mesaj: "Memur tutanağı kaybetti; yeniden ödedin." }],
    ], { meslekler: ["Tüccar", "Zanaatkâr"] }),
  olay("sehir_infaz_meydani", OC, ["politika:agir_suc_cezasi"], "siyaset", "⚖️", "Meydanda Ceza Günü",
    "Ağır cezalar yürürlükte; meydanda kürsü kuruldu. Yanındaki, çaldığı simit için af dileyen biri.", [
      ["Simitçiye bir yastık uzat.", 70, { mutluluk: 4, un: 3, mesaj: "Simitçi sana dua etti; kalabalık alkışladı." }, { para: -3, un: -2, mesaj: "Yastık infazcının başına fırladı; kızdı." }],
      ["Kalabalıkla birlikte tezahürat yap.", 75, { un: 3, mutluluk: -2, mesaj: "Bağırdın; sesin kısıldı, adın duyuldu." }, { un: -3, mutluluk: -3, mesaj: "Yanlış tarafı alkışladın; ters baktılar." }],
      ["Sessizce sıvış.", 85, { mutluluk: 1, mesaj: "Kimse görmedi; öğle yemeği düşündün." }, { un: -2, mesaj: "Koşarken düştün; herkes güldü." }],
    ]),
  olay("sehir_karantina_kapisi", OC, ["politika:karantina"], "saglik", "🚪", "Karantina Kapısı",
    "Karantina için şehir kapısı kapatıldı. Kapıda koyun sürüsü 'insan değiliz' diye bekliyor.", [
      ["Koyunlara kapıyı aç.", 55, { mutluluk: 4, saglik: -2, mesaj: "Koyunlar geçti; nöbetçi omuz silkti." }, { para: -4, un: -3, mesaj: "Koyunlar kaçtı; nöbetçi seni suçladı." }],
      ["Nöbetçiye çorba götür.", 70, { un: 3, mutluluk: 3, mesaj: "Nöbetçi çorbayı içti; kapıyı 'biraz' araladı." }, { para: -3, mesaj: "Çorba soğuktu; nöbetçi küstü." }],
      ["Dışarıda bekle, kuralı uy.", 85, { saglik: 3, mutluluk: 1, mesaj: "Hasta olmadın; sabırlı çıktın." }, { saglik: -2, mutluluk: -2, mesaj: "Yağmur başladı; bekleyiş uzadı." }],
    ]),
  olay("sehir_biyik_olcusu", OC, ["politika:biyik_vergisi"], "siyaset", "🥸", "Bıyık Ölçümü",
    "Bıyık vergisi için memur cetvelle geziyor. Bıyığı uzun olanın cebi hafifliyor; sen de kıllıydın.", [
      ["Bıyığı sabaha kadar kısalt.", 70, { para: 2, mutluluk: -2, mesaj: "Ayna 'kim bu?' dedi ama vergiden kurtuldun." }, { para: -5, un: -2, mesaj: "Bir yanını fazla kestin; iki kat güldüler." }],
      ["Sahte bıyık takıp 'yok' de.", 45, { para: 4, un: 2, suc_sinifi: "kucuk", mesaj: "Memur kafa karıştırdı; kayda geçmedi." }, { para: -8, un: -5, suc_sinifi: "orta", mesaj: "Bıyık düştü; 'sahtekâr' dediler." }],
      ["Gururla öde, bıyığın şanı yüce.", 85, { para: -4, un: 4, mesaj: "Bıyığın şehrin efsanesi oldu." }, { para: -6, mesaj: "Vergi iki kez kesildi; bıyık yine yerinde." }],
    ]),
  olay("sehir_tavuk_gecidi", OC, ["politika:tavuk_ruhsati"], "sosyal", "🐔", "Tavuk Geçit Ruhsatı",
    "Sokakta tavuk yürütmek için ruhsat şart. Memur, tavuğunun yüzüne bakıp 'bu tavuk fotoğrafa uymuyor' diyor.", [
      ["Tavuğa kıyafet giydir.", 55, { mutluluk: 5, un: 3, mesaj: "Tavuk şahane görünüyordu; ruhsat çıktı." }, { para: -4, un: -3, mesaj: "Tavuk kıyafeti yedi; memur kıkırdadı." }],
      ["Kuzenin tavuğunu ödünç al.", 60, { para: 2, mutluluk: 2, mesaj: "Ruhsatlı tavukla geçtin; kimse bilmedi." }, { para: -5, mesaj: "Tavuk kuzenini görünce kaçtı." }],
      ["Tavuğu kucakta taşı, yürüme.", 80, { mutluluk: 3, mesaj: "Yürümedi; 'kucak ruhsatı' yok sayıldı." }, { saglik: -2, mesaj: "Tavuk gagaladı; kol morardı." }],
    ]),

  // ───────────────────────── SANAYİ DEVRİMİ · ORTAK POLİTİKALAR ─────────────────────────
  olay("sehir_vardiya_kapisi", SD, ["politika:vardiya_yasasi"], "zanaat", "🏭", "Vardiya Düdüğü",
    "Vardiya yasası geldi; düdük saatte çalıyor. Bir işçi düdük susunca 'yarın da yaşar mıyım?' diye soruyor.", [
      ["Düdüğü bir saat geciktir.", 55, { para: 5, ahlak: -2, suc_sinifi: "kucuk", mesaj: "Düdük geç öttü; üretim tuttu." }, { para: -6, un: -3, suc_sinifi: "orta", mesaj: "Müfettiş saatine baktı; ceza yazıldı." }],
      ["Vardiyayı kurala göre böl.", 80, { para: -2, mutluluk: 4, mesaj: "İşçiler dinlendi; üretim şaşırtıcı artış gösterdi." }, { para: -5, mutluluk: 1, mesaj: "Bölme karıştı; yarım parti ziyan oldu." }],
      ["Düdüğe 'sessiz mod' icat et.", 45, { un: 6, mutluluk: 3, mesaj: "Buhar kapağın yeni icadı konuşuldu." }, { para: -6, saglik: -2, mesaj: "Kapak fırladı; tavan delindi." }],
    ], { meslekler: ["Zanaatkâr", "Tüccar"] }),
  olay("sehir_gumruk_sandigi", SD, ["politika:gumruk_tarifesi"], "ticaret", "📦", "Gümrük Sandığı",
    "Gümrük tarifesi yükseldi; memur sandığın dibine bakıyor. Sandıkta senden başka kimsenin bilmediği bir sır var.", [
      ["Sandığı 'hediye' diye bildir.", 55, { para: 4, ahlak: -2, suc_sinifi: "kucuk", mesaj: "Memur 'hediye vergisiz' dedi; mal geçti." }, { para: -9, un: -4, suc_sinifi: "orta", mesaj: "Hediye kalemi çok pahalı çıktı; ceza yazıldı." }],
      ["Tarifeyi tam öde.", 85, { para: -5, un: 2, mesaj: "Mühür vuruldu; yükün temiz geçti." }, { para: -8, mesaj: "Tarife 'güncellendi'; fark istendi." }],
      ["Memura içindekini tahmin ettir.", 60, { para: 2, mutluluk: 4, mesaj: "Üç tahminde bildi; sır sır kaldı, gülüştünüz." }, { para: -3, mutluluk: -2, mesaj: "İlk tahmin doğruydu; güldü, ücret çıktı." }],
    ], { meslekler: ["Tüccar"] }),
  olay("sehir_cocuk_yasagi", SD, ["politika:cocuk_isci_yasagi"], "zanaat", "🧒", "Küçük Çırak Sorunu",
    "Çocuk işçi yasağı sonrası atölyeye gelen küçük çırak 'ben yaşlıyım' diye kimlik gösteriyor; kimlik ters.", [
      ["Çırağı okula götür.", 80, { para: -3, mutluluk: 5, un: 3, mesaj: "Okul kapısında el salladı; vicdanın rahatladı." }, { para: -5, mutluluk: 2, mesaj: "Okul kapalıydı; gün boşa geçti." }],
      ["Çırağa 'misafir' sıfatı ver.", 50, { para: 4, ahlak: -3, suc_sinifi: "kucuk", mesaj: "Misafir olarak çalıştı; kimse bakmadı." }, { para: -8, un: -4, suc_sinifi: "orta", mesaj: "Müfettiş 'misafir' kelimesini sevmedi." }],
    ], { meslekler: ["Zanaatkâr"] }),
  olay("sehir_pazar_tatili_sd", SD, ["politika:pazar_tatili"], "sosyal", "⛪", "Pazar Tatili",
    "Pazar günü tatil oldu; fabrika sustu, şehir uykuda. Bir tek sen uyanıksın; sokaklar yankı yapıyor.", [
      ["Piknik yap, şehrin tadını çıkar.", 80, { mutluluk: 7, para: -2, mesaj: "Çimlerde uzandın; hayat güzeldi." }, { mutluluk: 2, saglik: -2, mesaj: "Karıncalar sandviçi aldı; yağmur bastırdı." }],
      ["Boş dükkânda iş yap.", 55, { para: 6, mutluluk: -2, mesaj: "Sessizlikte işini bitirdin; pazartesi hazır." }, { para: -2, un: -3, mesaj: "Müfettiş seni görünce 'tatil bozmak' dedi." }],
      ["Ev ev dolaş, komşulara selam ver.", 75, { un: 4, mutluluk: 4, mesaj: "Herkesle çay içtin; adın tanındı." }, { un: -2, mutluluk: -2, mesaj: "Kapılar kapalıydı; yalnız yürüdün." }],
    ]),
  olay("sehir_demiryolu_resmi", SD, ["politika:demiryolu_vergisi"], "ticaret", "🚂", "Tren Resmi",
    "Demiryolu vergisi konuldu; bilet memuru 'yük ağırlığınızı' soruyor. Terazi senden hoşlanmıyor.", [
      ["Yükü hafif göster, yelek giy.", 50, { para: 4, un: -2, suc_sinifi: "kucuk", mesaj: "Terazi kanadı; fark sende kaldı." }, { para: -8, un: -4, suc_sinifi: "orta", mesaj: "Yelekten taş çıktı; ceza yazıldı." }],
      ["Resmi öde, yükü bırak.", 85, { para: -5, mutluluk: 1, mesaj: "Bilet mühürlendi; tren zamanında kalktı." }, { para: -7, mesaj: "Tren kalktı, sen kaldın; bilet yandı." }],
      ["Yürüyerek git, şehir yolunda.", 60, { saglik: 3, mutluluk: 3, mesaj: "Yolda manzara izledin; sağlık yerine geldi." }, { saglik: -3, para: -3, mesaj: "Çamura battın; mal geç kaldı." }],
    ], { meslekler: ["Tüccar", "Zanaatkâr"] }),
  olay("sehir_karantina_s", SD, ["politika:karantina_s"], "saglik", "🧪", "Karantina Beyannamesi",
    "Karantina için beyanname dolduruluyor. Soruların biri 'sağlıklı mısınız?'; kalemi tutan elin titriyor.", [
      ["Dürüstçe doldur.", 80, { saglik: 2, un: 3, mesaj: "Beyanname temiz çıktı; hızlı geçtin." }, { mutluluk: -3, mesaj: "Fazla dürüsttün; üç gün gözetim altındaydın." }],
      ["'Çok sağlıklıyım' yaz, geç.", 55, { mutluluk: 3, mesaj: "Kimse kontrol etmedi; hızla geçtin." }, { saglik: -4, un: -3, mesaj: "Öksürük ele verdi; karantinaya alındın." }],
    ]),
  olay("sehir_gelir_beyani", SD, ["politika:gelir_vergisi"], "siyaset", "📜", "Gelir Beyanı",
    "Gelir vergisi için beyan veriyorsun. Memur sorular sorarken parmağıyla masaya 'tık tık' vuruyor.", [
      ["Rakamları 'yuvarla'.", 55, { para: 5, ahlak: -2, suc_sinifi: "kucuk", mesaj: "Defter 'yuvarlak' çıktı; kimse hesap yapmadı." }, { para: -9, un: -4, suc_sinifi: "orta", mesaj: "Yuvarlama ters yöne gitti; ceza geldi." }],
      ["Her kuruşu defterle belgele.", 80, { para: -3, un: 4, mesaj: "Defterin kusursuzdu; memur imrendi." }, { para: -6, mesaj: "Defterde bir sayfa yoktu; sorgu uzadı." }],
      ["Memura çay ikram et.", 65, { para: 1, mutluluk: 3, mesaj: "Çay çok iyiydi; memur gevşedi." }, { para: -4, mesaj: "Çay döküldü; belge lekelendi." }],
    ]),
  olay("sehir_bekci_dugugu", SD, ["politika:bekci_teskilati"], "sosyal", "🚨", "Bekçi Düdüğü",
    "Bekçi teşkilatı yeni düdükleri aldı; her sokak başında biri öğreniyor. Gece uykunu 'şak şak' bölüyor.", [
      ["Bekçiye kulak tıkacı iste.", 60, { mutluluk: 4, para: -2, mesaj: "Tıkaç geldi; ilk kez sabaha kadar uyudun." }, { mutluluk: -2, para: -3, mesaj: "Tıkaç düdük kadar yüksek ses çıkardı." }],
      ["Düdük sanatını öğren.", 55, { un: 4, mutluluk: 3, mesaj: "Düdükle melodi çaldın; sokak seni seviyor." }, { mutluluk: -3, un: -2, mesaj: "Yanlış sinyal verdin; sokağı kalkırdın." }],
      ["Sessiz sokak talebi yaz.", 70, { un: 3, mesaj: "Dilekçe kabul; en azından bir tarafı sessiz." }, { mutluluk: -2, mesaj: "Dilekçe düdükle birlikte çöpe gitti." }],
    ]),
  olay("sehir_baca_kotasi", SD, ["politika:baca_kotasi"], "zanaat", "💨", "Baca Duman Kotası",
    "Baca duman kotası geldi; bacadan çıkan her duman sayılıyor. Memur bulutlara bakıp not alıyor.", [
      ["Duman kutusu icat et.", 45, { un: 6, mutluluk: 3, mesaj: "Kutuya sığdırdın; şehir 'harika' dedi." }, { para: -7, saglik: -3, mesaj: "Kutu patladı; kasaba dumana boğuldu." }],
      ["Bacayı gece çalıştır.", 55, { para: 4, ahlak: -2, suc_sinifi: "kucuk", mesaj: "Gece duman kimsenin gözüne çarpmadı." }, { para: -7, un: -4, suc_sinifi: "orta", mesaj: "Fener ışığında duman parladı; ceza yazıldı." }],
      ["Kotaya uy, daha az üret.", 80, { saglik: 3, para: -3, mesaj: "Hava berraklaştı; öksürük azaldı." }, { para: -5, mutluluk: -2, mesaj: "Üretim aksadı; müşteriler bekledi." }],
    ], { meslekler: ["Zanaatkâr"] }),
  olay("sehir_sapka_kontrolu", SD, ["politika:sapka_zorunlulugu"], "sosyal", "🎩", "Şapka Denetimi",
    "Şapka zorunlu oldu; denetçi sokakta kafa sayıyor. Kapıdaki komşun şapkası yerine tavayla çıkmış.", [
      ["Komşuya şapka ödünç ver.", 75, { un: 4, mutluluk: 4, mesaj: "Komşun şapkayla yakışıklı göründü; el sıkıştınız." }, { para: -3, mutluluk: -1, mesaj: "Şapka geri gelmedi; çatıda bulundu." }],
      ["Tavayı model olarak öner.", 45, { un: 6, mutluluk: 5, mesaj: "Tava moda oldu; sokak güldü, sen güldün." }, { un: -4, mutluluk: -2, mesaj: "Denetçi 'şapka değil' dedi; ceza yedin." }],
      ["Şapka satmaya başla.", 60, { para: 6, un: 2, mesaj: "Şapka satışı patladı; hazırlık yapmıştın." }, { para: -5, mesaj: "Stok kaldı; boyut hep yanlıştı." }],
    ], { meslekler: ["Tüccar", "Zanaatkâr"] }),

  // ───────────────────────── ORTA ÇAĞ · BİNALAR ─────────────────────────
  olay("sehir_mahkeme_ortak", OC, ["bina:mahkeme"], "siyaset", "🏛️", "Mahkemede Garip Dava",
    "Mahkemede bir keçi ile bir manav hakkında dava görülüyor. Hâkim keçiyi dinlemeyi reddediyor.", [
      ["Keçi lehine tanıklık et.", 50, { un: 6, mutluluk: 4, mesaj: "Keçi beraat etti; manav bile alkışladı." }, { un: -4, para: -3, mesaj: "Hâkim 'keçiye tanıklık edilmez' dedi." }],
      ["Manavı destekle.", 70, { para: 4, mesaj: "Manav kazandı; sana bir sepet elma düştü." }, { un: -2, mutluluk: -2, mesaj: "Keçi sana baktı; vicdan azabı geldi." }],
      ["Yargıç tahtına çık, yardım et.", 40, { un: 7, mesaj: "Cübbe sana yakıştı; herkes 'doğru' dedi." }, { un: -5, mutluluk: -3, mesaj: "Cübbe takıldı; düştün, herkes güldü." }],
    ]),
  olay("sehir_pazar_meydani_ortak", OC, ["bina:pazar_meydani"], "ticaret", "🏪", "Meydanda Pazarlık",
    "Pazar meydanı kalabalık; bir satıcı 'dünyanın en pahalı yumurtası' diye bağırıyor. Yumurta sarı.", [
      ["Yumurtayı pazarlıkla al.", 55, { para: -2, mutluluk: 4, mesaj: "Yumurta sıradandı ama hikâyesi paha biçilmezdi." }, { para: -5, mutluluk: -1, mesaj: "Yumurta çürük çıktı; koku şehre yayıldı." }],
      ["Yumurtayı sen sat, yenisini bul.", 50, { para: 6, un: 3, mesaj: "Sen 'en pahalı yumurtayı' iki katına sattın." }, { para: -4, un: -3, mesaj: "Müşteri kırdı; yumurta aslında çiğmiş." }],
      ["Meydanda şarkı söyleyip dikkat çek.", 60, { un: 5, mutluluk: 3, mesaj: "Kalabalık toplandı; müşteri geldi." }, { un: -3, mesaj: "Şarkın çirkin çıktı; kalabalık dağıldı." }],
    ]),
  olay("sehir_ibadethane_ortak", OC, ["bina:ibadethane"], "din", "⛪", "Çanların Yarışı",
    "İbadethanenin çanıyla komşu çan yarışıyor; kasaba hangisinin daha güzel çaldığına bahis tutmuş.", [
      ["Çana ağırlık ekle.", 50, { un: 5, mutluluk: 4, mesaj: "Çan derin bir sesle çaldı; kasaba sustu." }, { para: -5, mutluluk: -2, mesaj: "Ağırlık çanı çatlattı; yeni çan lazım." }],
      ["Komşu çanı sustur.", 40, { un: 3, ahlak: -3, suc_sinifi: "kucuk", mesaj: "Komşu çan tuhaf biçimde sustu; kimse bilmedi." }, { un: -5, para: -6, suc_sinifi: "orta", mesaj: "Çan ipi sende bulundu; ceza yazıldı." }],
      ["Bahis tut, tarafsız kal.", 70, { para: 4, mutluluk: 3, mesaj: "Kazanan tarafı bildin; keseye para girdi." }, { para: -4, mesaj: "İki çan aynı anda çaldı; bahis iptal." }],
    ]),
  olay("sehir_sur_kulesi", OC, ["bina:sur_kulesi"], "savas", "🗼", "Kulede Nöbet Garipliği",
    "Sur kulesindeki nöbetçi ufukta 'dev bir ördek sürüsü' görmüş; alarm zili çalınmış.", [
      ["Ördeklere karşı savunma kur.", 55, { un: 5, mutluluk: 3, mesaj: "Ördekler uzaklaştı; zafer ilan edildi." }, { un: -4, para: -4, mesaj: "Ördekler üzerine kondu; kule kirlendi." }],
      ["Nöbetçiyi sakinleştir.", 75, { un: 3, mutluluk: 3, mesaj: "Nöbetçi anlaştı; ördekler bile rahatladı." }, { mutluluk: -2, mesaj: "Nöbetçi 'kandırılıyorum' diye kızdı." }],
      ["Ördekleri avlayıp yemek yap.", 60, { para: 3, mutluluk: 5, mesaj: "Ziyafet verdin; kule sevinçle doldu." }, { para: -4, mutluluk: -2, mesaj: "Ördekler kaçtı; ziyafet duman oldu." }],
    ], { meslekler: ["Asker", "Tüccar", "Zanaatkâr"] }),
  olay("sehir_han_ortak", OC, ["bina:han"], "ticaret", "🐪", "Handaki Hayalet Yolcu",
    "Handa her gece biri aynı odada kalıp sabah yok oluyor; kimse yüzünü görmedi. Hancı 'ücreti peşin' diyor.", [
      ["Geceyi o odada geçir.", 50, { un: 5, mutluluk: 3, mesaj: "Sabaha kadar uyudun; yolcu 'pazarlık' bırakmış." }, { saglik: -3, mutluluk: -3, mesaj: "Gece ürkütücü sesler çıktı; gözün kapanmadı." }],
      ["Hancıya pazarlık öner.", 65, { para: 3, mesaj: "Hancı 'ücretsiz oda' dedi; hayaletle ortaksınız." }, { para: -3, mesaj: "Hancı gülüp ücreti iki kat yaptı." }],
      ["Odayı atla, ahırda yat.", 80, { mutluluk: 2, mesaj: "Ahırda at horladı; huzurla uyudun." }, { saglik: -2, mesaj: "Ahırda pire vardı; sabaha kadar kaşındın." }],
    ], { meslekler: ["Tüccar"] }),
  olay("sehir_cesme_ortak", OC, ["bina:cesme"], "sosyal", "⛲", "Çeşmeden Şarap Aktı",
    "Çeşmeden bir sabah su yerine şarap akıyor. Kuyruk beliriyor; biri kovasını getirmiş.", [
      ["Hemen kovanı doldur.", 65, { mutluluk: 5, para: 2, mesaj: "Kova doldu; komşular sana 'efendi' dedi." }, { mutluluk: -2, saglik: -3, mesaj: "Şarap çok sertti; baş döndü." }],
      ["Müfettişe haber ver.", 70, { un: 4, mesaj: "Müfettiş geldi; sen 'dürüst' oldun." }, { un: -2, mutluluk: -3, mesaj: "Müfettiş çoktan içmişti; seni gülerek dinledi." }],
      ["Şarabı satın, para yap.", 50, { para: 7, ahlak: -2, mesaj: "Köylülere sattın; kese doldu." }, { para: -4, un: -3, mesaj: "Şarap su çıktı; müşteriler kızdı." }],
    ]),
  olay("sehir_okul_ortak", OC, ["bina:okul"], "sosyal", "📚", "Kitaplıkta Sessizlik",
    "Okulun kütüphanesi bir sabah sessizlik kuralını yazmış; kimse konuşamıyor. Biri 'psst' diyor.", [
      ["Sessizlik ilkesini savun.", 70, { un: 4, mutluluk: 3, mesaj: "Kütüphaneci gözyaşlarıyla teşekkür etti." }, { un: -2, mutluluk: -2, mesaj: "Hapşurdun; herkes sana döndü." }],
      ["Kitabı yüksek sesle oku.", 40, { un: 6, mutluluk: 4, mesaj: "Herkes dinledi; seni 'ozan' ilan ettiler." }, { un: -5, para: -3, mesaj: "Kütüphaneci seni kapıya koydu." }],
      ["Kitap ödünç alıp hızla çık.", 75, { un: 2, mutluluk: 2, mesaj: "Kitabı aldın; bilgi çantanda." }, { para: -3, mesaj: "Kitap geç getirildi; ceza ödedin." }],
    ]),
  olay("sehir_hamam_ortak", OC, ["bina:hamam"], "sosyal", "🛁", "Hamam Dedikodusu",
    "Hamamda herkes bir şey fısıldıyor ama buhar yüzünden kimse kimseyi duymuyor. Sen yine de dinliyorsun.", [
      ["Dedikoduyu dikkatle dinle.", 55, { un: 4, mutluluk: 4, mesaj: "Önemli bir sır duydun; işine yaradı." }, { un: -3, mesaj: "Yanlış duydun; yanlış kişiyi suçladın." }],
      ["Sen bir dedikodu uydur.", 45, { un: 5, mutluluk: 3, ahlak: -2, mesaj: "Uydurman şehri dolaştı; herkes seni sordu." }, { un: -5, mutluluk: -3, mesaj: "Uydurma sana geri döndü; rezil oldun." }],
      ["Sessizce yıkan, kimseyi dinleme.", 85, { saglik: 3, mutluluk: 4, mesaj: "Temiz çıktın; ruhun da hafifledi." }, { saglik: -2, mesaj: "Sabun gözüne kaçtı; kör olacaksın sandın." }],
    ]),

  // ───────────────────────── SANAYİ DEVRİMİ · BİNALAR ─────────────────────────
  olay("sehir_adliye_sd", SD, ["bina:adliye"], "siyaset", "⚖️", "Adliyede Kayıp Dosya",
    "Adliyede dosyanız kaybolmuş; memur 'zaten hiç dosya yoktu' diyor. Üst katta dosya dağları var.", [
      ["Dosyayı kendin ara.", 50, { un: 4, mutluluk: 3, mesaj: "Dosyayı bir çay bardağı altında buldun." }, { un: -3, para: -3, mesaj: "Dosya dağı üzerine yıkıldı; toz yuttun." }],
      ["Memura küçük bir hediye ver.", 55, { para: -2, ahlak: -2, suc_sinifi: "kucuk", mesaj: "Dosya birdenbire bulundu." }, { para: -7, un: -4, suc_sinifi: "orta", mesaj: "Hediye 'rüşvet' sayıldı; tutanak." }],
      ["Yeni dosya aç, baştan başla.", 80, { para: -3, un: 2, mesaj: "Yeni dosyan hazır; evrak temizlendi." }, { para: -5, mutluluk: -2, mesaj: "İki dosya aynı numarayı almış; kargaşa." }],
    ]),
  olay("sehir_hal_borsa_sd", SD, ["bina:hal_borsa"], "ticaret", "📈", "Borsada Fısıltı",
    "Borsada bir tüccar 'patates yükselecek' diye fısıldıyor. Herkes aynı anda patates alıyor.", [
      ["Patates al, şansını dene.", 50, { para: 8, mutluluk: 3, mesaj: "Patates fiyatı uçtu; paranı kazandın." }, { para: -8, mutluluk: -3, mesaj: "Patates çürüdü; borsa seni çıplak bıraktı." }],
      ["Fısıltıyı yay, sen kazan.", 45, { para: 6, un: 3, ahlak: -2, suc_sinifi: "kucuk", mesaj: "Söylentin fiyatı çekti; kâr senindi." }, { para: -9, un: -4, suc_sinifi: "orta", mesaj: "Kaynağın sen çıktın; spekülasyon cezası." }],
      ["Temkinli ol, bekleyip gör.", 80, { para: 2, mesaj: "Panik geçti; küçük kâr ettin." }, { mutluluk: -2, mesaj: "Fırsat geçti; 'ya alsaydım' diye dönüp durdun." }],
    ], { meslekler: ["Tüccar"] }),
  olay("sehir_ibadethane_sd", SD, ["bina:ibadethane_s"], "din", "🔔", "Çan Kendi Kendine Çalıyor",
    "İbadethanenin çan kulesine yıldırım çarpmış; çan artık kendiliğinden çalıyor. Cemaat 'mucize' diyor.", [
      ["Mucizeyi duyur.", 55, { un: 6, mutluluk: 4, mesaj: "Herkes kulenin altında toplandı; bağışlar geldi." }, { un: -4, mutluluk: -2, mesaj: "Çan yanlış saatte çaldı; ayin yarım kaldı." }],
      ["Bir mühendisi çağır.", 70, { un: 3, para: -3, mesaj: "Mühendis 'kısa devre' dedi; mucize bitti ama sorun çözüldü." }, { para: -5, un: -2, mesaj: "Mühendis fazla soru sordu; ücret yüksek geldi." }],
      ["Çanı kendi haline bırak.", 75, { mutluluk: 2, mesaj: "Çan geceleri çalar oldu; kasaba alıştı." }, { mutluluk: -3, saglik: -2, mesaj: "Gece çan sesiyle uykusuz kaldın." }],
    ]),
  olay("sehir_karakol_sd", SD, ["bina:karakol"], "siyaset", "👮", "Karakolda Kayıp Ördek",
    "Karakola bir adam 'ördeğim kayboldu' diye geldi; memur 'kimlik göster' diyor. Ördek kimlik göstermemiş.", [
      ["Ördek ilanı yaz.", 70, { un: 4, mutluluk: 4, mesaj: "İlan işe yaradı; ördek bulundu." }, { un: -2, mutluluk: -2, mesaj: "Ördek hâlâ kayıp; ilan çöpe gitti." }],
      ["Memura yardım teklif et.", 60, { un: 3, mutluluk: 3, mesaj: "Ördeği gölde buldun; herkes minnettar." }, { saglik: -2, mesaj: "Gölde ördek yoktu; ayakların ıslandı." }],
      ["Ördeğin kimliğini düzenle.", 40, { para: 4, ahlak: -3, suc_sinifi: "kucuk", mesaj: "Ördeğe sahte kimlik çıkardın; dava kapandı." }, { para: -8, un: -4, suc_sinifi: "orta", mesaj: "Kimlik sahteydi; sen ceza aldın." }],
    ]),
  olay("sehir_istasyon_sd", SD, ["bina:istasyon"], "ticaret", "🚉", "İstasyonda Yanlış Peron",
    "Tren istasyonunda herkes yanlış perona gidiyor; tabelada sadece 'Peron ?' yazıyor. Biri 'sol' diyor.", [
      ["Peron tahmini yap.", 50, { para: 4, un: 3, mesaj: "Doğru perona çıktın; tren tam o an geldi." }, { para: -6, mutluluk: -3, mesaj: "Tren yanlış yöne gitti; bilet yandı." }],
      ["Gişeden doğru bilgiyi sor.", 75, { un: 3, mutluluk: 2, mesaj: "Memur nazikçe yönlendirdi; sorun çözüldü." }, { para: -3, mesaj: "Gişe kapalıydı; uzun kuyruk bekledin." }],
      ["Tabelayı düzelt, şehre hizmet et.", 55, { un: 6, mutluluk: 4, mesaj: "Tabela düzeldi; sana teşekkür edildi." }, { un: -4, para: -3, mesaj: "Tabelayı kırdın; hasar ödettiler." }],
    ], { meslekler: ["Tüccar", "Zanaatkâr"] }),
  olay("sehir_su_sebekesi_sd", SD, ["bina:su_sebekesi"], "sosyal", "🚰", "Musluktan Balık",
    "Su şebekesi çalışıyor ama musluktan bir sabah su yerine canlı balık çıkmış. Balık seni selamlıyor.", [
      ["Balığı yemeğe dönüştür.", 60, { mutluluk: 5, para: 2, mesaj: "Balık güzel pişti; komşularla paylaştın." }, { saglik: -3, mutluluk: -2, mesaj: "Balık fazla zayıftı; yarım porsiyon oldu." }],
      ["Balığı geri nehire bırak.", 75, { un: 4, mutluluk: 4, mesaj: "Balık suya atladı; çocuklar seni alkışladı." }, { mutluluk: 1, mesaj: "Balık nehir yerine kuyuya kaçtı." }],
      ["Balığı müzede sergile.", 50, { para: 5, un: 4, mesaj: "Müze balıkla ünlendi; bilet sattın." }, { para: -4, mesaj: "Balık gece kaçtı; müze boş." }],
    ]),
  olay("sehir_mektep_sd", SD, ["bina:mektep"], "sosyal", "🏫", "Mektepte Karne Günü",
    "Mektepte karne günü; hocalar 'bütün yıl ne yaptın?' diye soruyor. Bakışlar bir ara sana döndü.", [
      ["Dürüstçe cevap ver.", 65, { un: 3, mutluluk: 3, mesaj: "Hocalar gülümsedi; samimiyetin tuttu." }, { un: -3, mutluluk: -3, mesaj: "Dürüstlüğün fazla geldi; kızarıp bozardın." }],
      ["Hikâye uydur, parla.", 45, { un: 5, mutluluk: 4, ahlak: -2, mesaj: "Hikâyen herkesi büyüledi; alkış aldın." }, { un: -5, mutluluk: -3, mesaj: "Hikâye çelişti; hocalar şüphelendi." }],
      ["Karneye 'altın' yıldız yapıştır.", 50, { un: 4, mutluluk: 3, ahlak: -3, suc_sinifi: "kucuk", mesaj: "Altın yıldız parladı; kimse itiraz etmedi." }, { un: -5, para: -4, suc_sinifi: "orta", mesaj: "Yıldız boyaydı; elin kızardı." }],
    ]),
  olay("sehir_baca_sd", SD, ["bina:baca"], "zanaat", "🏭", "Bacanın Yeni Yüzü",
    "Fabrika bacası bulutlara değiyor; kuşlar rota değiştirmiş. Biri bacanın gövdesine şiir yazmış.", [
      ["Şiirin sahibini bul, işe al.", 60, { un: 4, mutluluk: 4, para: -2, mesaj: "Şair işe ilham kattı; üretim güçlendi." }, { para: -4, mesaj: "Şair maaş istedi; iş yapmadı." }],
      ["Bacaya reklam asarak gelir elde et.", 55, { para: 6, un: 3, mesaj: "Reklam tuttu; müşteri akın etti." }, { para: -4, un: -3, mesaj: "Rüzgâr reklamı uçurdu; komşu bahçesine düştü." }],
      ["Dumandan şikâyet dilekçesi yaz.", 70, { un: 2, saglik: 2, mesaj: "Dilekçe sonuç verdi; hava biraz temizlendi." }, { mutluluk: -2, mesaj: "Dilekçe bacanın içine atıldı." }],
    ], { meslekler: ["Zanaatkâr", "Tüccar"] }),

  // ───────────────────────── SARAY / GÜNDEM ─────────────────────────
  olay("sehir_kulis_daveti", null, ["sehir_gundem"], "siyaset", "🕯️", "Kulis Daveti",
    "Sarayda oylanan yasa için kulis yapılıyor. Biri seni koridorda çekip 'senin sözün geçer' diye fısıldıyor.", [
      ["Davete git, söz ver.", 55, { saray_nufuzu_artis: 5, un: 4, para: -3, mesaj: "Koridorda adın anıldı; kapılar açıldı." }, { saray_nufuzu_artis: -3, un: -3, mesaj: "Yanlış kişiye söz verdin; dedikodu çıktı." }],
      ["Kulisi görmezden gel.", 85, { mutluluk: 2, mesaj: "Sakince evde kaldın; işine baktın." }, { mutluluk: -2, mesaj: "Fırsatı kaçırdın; sonra pişman oldun." }],
      ["Sahte bir imza at.", 40, { politika_sans: 6, ahlak: -3, suc_sinifi: "kucuk", mesaj: "İmza geçti; oylama senin yönüne kaydı." }, { saray_nufuzu_artis: -5, un: -5, suc_sinifi: "orta", mesaj: "İmza sahteydi; saray seni not etti." }],
    ], { minRutbeSeviye: 2 }),
  olay("sehir_insaat_ustasi", null, ["sehir_insaat"], "zanaat", "🏗️", "İnşaat Ustası Gelişi",
    "Şehirde süren inşaatın ustası sana el sallıyor: 'İşler biraz yavaş, yardım eder misin?'", [
      ["Usta ile çalış, işi hızlandır.", 55, { bina_sure: -1, un: 4, para: -3, mesaj: "Usta sana güvendi; işler hız kazandı." }, { bina_sure: 1, un: -3, mesaj: "Yanlış tuğla getirdin; iş gecikti." }],
      ["Ustaya 'dinlen' de.", 65, { bina_sure: 1, mutluluk: 3, mesaj: "Usta dinlendi; inşaat biraz yavaşladı." }, { mutluluk: -2, mesaj: "Usta kızdı; hiçbir şey değişmedi." }],
      ["Yoldan geç, hiçbir şey yapma.", 90, { mutluluk: 1, mesaj: "Yoluna devam ettin; inşaat sürdü." }, { un: -2, mesaj: "Usta seni gördü; bakışı ağırdı." }],
    ], { minRutbeSeviye: 2 }),
  olay("sehir_saray_ziyafeti", null, ["sehir_gundem"], "sosyal", "🍷", "Saray Ziyafeti",
    "Saray ziyafet veriyor; davetli listesi birkaç kişiye açık. Hanedan sana göz kırpıyor.", [
      ["Ziyafete git, saygı göster.", 65, { saray_nufuzu_artis: 4, mutluluk: 4, para: -4, mesaj: "Sarayda kadeh kaldırdın; adın hatırlandı." }, { saray_nufuzu_artis: -2, mutluluk: -3, para: -4, mesaj: "Yanlış kadehi aldın; rezil oldun." }],
      ["Davetsiz içeri sız.", 35, { saray_nufuzu_artis: 6, un: 5, ahlak: -3, suc_sinifi: "kucuk", mesaj: "Fark edilmedin; hatta alkış aldın." }, { saray_nufuzu_artis: -4, un: -5, suc_sinifi: "orta", mesaj: "Muhafızlar seni dışarı attı." }],
      ["Evde kal, çorbanı iç.", 90, { mutluluk: 2, mesaj: "Çorba sıcaktı; dünya güzeldi." }, { mutluluk: -1, mesaj: "Çorba tuzluydu ama olsun." }],
    ], { minRutbeSeviye: 2 }),
  olay("sehir_oylama_dedikodusu", null, ["sehir_gundem"], "siyaset", "🗣️", "Oylama Dedikodusu",
    "Çarşıda yasanın oylamasıyla ilgili bin bir söylenti dolaşıyor. Biri 'kral vazgeçmiş' diyor; biri 'kabul' diyor.", [
      ["Yasayı destekleyen söylenti yay.", 50, { politika_sans: 4, un: 3, mesaj: "Söylenti yayıldı; hava yasadan yana döndü." }, { politika_sans: -3, un: -4, mesaj: "Söylentin ters etki yaptı; yasa zayıfladı." }],
      ["Yasaya karşı söylenti çıkar.", 50, { politika_sans: -4, un: 3, mesaj: "Söylenti tuttu; yasa sarsıldı." }, { politika_sans: 3, un: -4, mesaj: "Söylenti herkesi kızdırdı; yasa güçlendi." }],
      ["Dedikoduya kulak verme.", 90, { mutluluk: 2, mesaj: "Kafan rahat; dedikodu seni yormadı." }, { mutluluk: -1, mesaj: "Dedikodu rüyana girdi." }],
    ], { minRutbeSeviye: 2 }),

  // ───────────────────────── ÜLKEYE ÖZGÜ POLİTİKALAR + 2. OLAYLAR (Faz 8) ─────────────────────────
  olay("sehir_fr_gabelle", OC, ["politika:fr_gabelle"], "ticaret", "🧂", "Tuz Sayımı",
    "Gabelle memuru çorbandaki tuzu tartmak istiyor. 'Fazla tuz, kaçak tuzdur' diyor.", [
      ["Tuzu tarttır, resmini öde.", 75, { para: -5, un: 2, mesaj: "Terazi dengede; memur da tuzlanmış gibi gülümsedi." }, { para: -8, mesaj: "Terazi 'fazla' dedi; kesen hafifledi." }],
      ["Tuzu gizlice denizden getir.", 45, { para: 6, suc_sinifi: "kucuk", mesaj: "Kaçak tuz tuttu; çorban lezzetli, vicdanın sade." }, { para: -8, un: -4, suc_sinifi: "orta", mesaj: "Tuz çuvalı yırtıldı; iz sürüldü." }],
      ["Çorbayı tatsız iç.", 85, { mutluluk: -2, saglik: 2, mesaj: "Tuzsuz çorba hafif geldi; belki de iyidir." }, { mutluluk: -3, mesaj: "Tatsızlık bütün gün ağzında kaldı." }],
    ]),
  olay("sehir_fr_turnuva", OC, ["politika:fr_turnuva"], "savas", "🏇", "Turnuva Davetiyesi",
    "Şehirde turnuva var; şövalyeler zırhını parlatıyor, çiftlikler at yemi saklıyor. Sana davetiye geldi.", [
      ["Turnuvaya katıl.", 50, { un: 6, para: 4, mesaj: "Mızrağı ters tuttun ama kimse fark etmedi; alkış aldın." }, { un: -4, saglik: -3, mesaj: "Attan düştün; seyirci kahkahaya boğuldu." }],
      ["Seyirciye içecek sat.", 70, { para: 7, mutluluk: 3, mesaj: "Kalabalık susamıştı; kesen doldu." }, { para: -4, mesaj: "Güneş batınca kimse içecek istemedi." }],
      ["Atlara şapka dik.", 35, { para: 5, un: 4, mutluluk: 4, mesaj: "Şapkalı atlar turnuvanın yıldızı oldu." }, { para: -4, un: -3, mesaj: "Atlar şapkayı yedi; zarar sana yazıldı." }],
    ]),
  olay("sehir_fr_kral_adaleti", OC, ["politika:fr_kral_adaleti"], "siyaset", "📜", "Kralın Mührü",
    "Kral adalet fermanı gönderdi; herkes mühür istiyor. Bir komşu 'mühür bende' diyerek geziyor.", [
      ["Komşunun mührünü sorgula.", 60, { un: 5, ahlak: 3, mesaj: "Mühür sahte çıktı; yargıç sana teşekkür etti." }, { un: -4, mutluluk: -2, mesaj: "Mühür gerçekmiş; komşu bir hafta küstü." }],
      ["Kendi mührünü iste.", 70, { un: 4, para: -3, mesaj: "Mühür geldi; işlerin hepsi 'resmî' sayıldı." }, { para: -5, mesaj: "Mühür gecikti; kuyrukta bekledin." }],
      ["Mührü fıçıya bas, kutla.", 40, { mutluluk: 6, un: 2, mesaj: "Fıçıya basılan mühür köyün neşesi oldu." }, { un: -4, para: -3, mesaj: "Fıçı mühürlenmiş sanıldı; el konuldu." }],
    ]),
  olay("sehir_fr_belediye_berati", OC, ["politika:fr_belediye_berati"], "ticaret", "🏙️", "Hürriyet Beratı",
    "Şehir hürriyet beratını astı; şövalyeler homurdanıyor. Biri 'Berat kimin için?' diye soruyor.", [
      ["Beratı yüksek sesle oku.", 65, { un: 5, mutluluk: 4, mesaj: "Kalabalık alkışladı; şövalyeler yan yan baktı." }, { un: -3, mesaj: "Berattaki bir kelimeyi yanlış okudun; herkes güldü." }],
      ["Şövalyelere kadeh kaldır.", 60, { un: 3, para: -3, mesaj: "Şövalyeler yumuşadı; barış kadehi tuttu." }, { para: -5, un: -2, mesaj: "Kadeh gürültüyle düştü; bardak masrafı sende." }],
      ["Berat ile balık sar, sat.", 35, { para: 6, mutluluk: 3, mesaj: "Balıklar 'hürriyetli' diye satıldı." }, { un: -5, para: -3, mesaj: "Berata dalga geçtiğin için kovuldun." }],
    ]),
  olay("sehir_kr_serbest_sehir", OC, ["politika:kr_serbest_sehir"], "siyaset", "🏰", "Prensin Mektubu",
    "Prens serbest şehre mektup gönderdi: 'Yine mi özgürsünüz?' Şehir meclisi cevap tartışıyor.", [
      ["Cevap yazmayı öner.", 60, { un: 6, mesaj: "Cevabın zarifti; prens başka mektup yazmadı." }, { un: -4, mesaj: "Cevap fazla küstahtı; prens kaşlarını çattı." }],
      ["Mektubu kaybet.", 50, { mutluluk: 4, ahlak: -2, mesaj: "Mektup yok olunca tartışma da bitti." }, { un: -3, mutluluk: -2, mesaj: "Mektup çöpte bulundu; sorumlu sen oldun." }],
      ["Prense hediye gönder.", 65, { un: 4, para: -4, mesaj: "Prens hediyeyi sevdi; şehir hürriyetini korudu." }, { para: -6, mesaj: "Hediye geç ulaştı; prens küstü." }],
    ]),
  olay("sehir_kr_hanse_resmi", OC, ["politika:kr_hanse_resmi"], "ticaret", "⚓", "Liman Resmi Kuyruğu",
    "Liman resmi memuru her sandığı sayıyor. Kuyruktaki biri 'saymak da ücretli' diyor.", [
      ["Resmi ödeyip geç.", 80, { para: -4, un: 2, mesaj: "Sandıklar geçti; memur imzayı süsledi." }, { para: -7, mesaj: "Memur sayıyı şaşırdı; iki kez ödedin." }],
      ["Sandıkları sayma yarışına çevir.", 45, { para: 5, mutluluk: 4, mesaj: "Hamallar yarıştı; memur bahis oynadı, sen kazandın." }, { para: -5, un: -2, mesaj: "Yarış sırasında bir sandık denize düştü." }],
      ["Başka limana yönel.", 55, { para: 3, mutluluk: 2, mesaj: "Diğer liman daha ucuzdu; rüzgâr da arkadan." }, { para: -6, saglik: -2, mesaj: "Fırtına seni geri savurdu." }],
    ]),
  olay("sehir_kr_ulke_baris", OC, ["politika:kr_ulke_baris"], "savas", "🕊️", "Barış Yılı",
    "Ülke barışı ilan edildi; haydutlar işsiz, kılıçlar sandıkta. Bir şövalye 'sıkılıyorum' diyor.", [
      ["Barış ziyafeti ver.", 65, { mutluluk: 6, un: 4, para: -4, mesaj: "Eski düşmanlar aynı sofrada; ekmek paylaşıldı." }, { para: -6, mutluluk: -2, mesaj: "Ziyafette kavga çıktı; masraf kaldı." }],
      ["Haydutlara iş bul.", 50, { un: 5, ahlak: 4, mesaj: "Haydutlar yol bekçisi oldu; alışmak zor ama çalıştı." }, { para: -4, un: -3, mesaj: "Bekçiler yine soygun yaptı." }],
      ["Şövalyeyi güreşe davet et.", 40, { mutluluk: 6, un: 3, mesaj: "Güreş meydanda ilgi gördü; şövalye sıkılmadı." }, { saglik: -4, un: -2, mesaj: "Kaburgan çatladı; şövalye özür bile dilemedi." }],
    ]),
  olay("sehir_kr_lonca_zorunlulugu", OC, ["politika:kr_lonca_zorunlulugu"], "zanaat", "🪪", "Lonca Kartı Kontrolü",
    "Lonca kartı kontrolü başladı. Kartı olmayan 'çırak sayılır' ve masaya su taşır.", [
      ["Kartı al, harcı öde.", 75, { para: -5, un: 3, kariyer_puani_artis: 1, mesaj: "Kart cebinde; kimse sorgulamadı, bir de selam verdiler." }, { para: -7, mesaj: "Kart yanlış mesleğe yazıldı; yenisi için sıra bekledin." }],
      ["Çırak ol, öğren.", 60, { un: 4, ahlak: 2, mesaj: "Çıraklıkta yeni bir hile öğrendin." }, { mutluluk: -3, para: -2, mesaj: "Su taşımaktan sırtın tutuldu." }],
      ["Kendi lonca kartını boya.", 40, { para: 5, suc_sinifi: "kucuk", mesaj: "Boyalı kart tuttu; mühür tavuk gibi çıkmadı." }, { un: -5, para: -5, suc_sinifi: "orta", mesaj: "Boya yağmurda aktı; ortaya çıktın." }],
    ]),
  olay("sehir_bz_ikona_fermani", OC, ["politika:bz_ikona_fermani"], "din", "🖼️", "İkona Siparişi",
    "Her eve ikona şart oldu. Ressam sıra veriyor, ama ikonadaki azize benzeyen kimse yok.", [
      ["Ikonayı kendin boya.", 45, { un: 4, mutluluk: 4, mesaj: "Azizin gözleri hafif şaşı ama ruhu yerinde." }, { un: -4, mesaj: "Aziz komşuna benzedi; komşu gücendi." }],
      ["Ressama sipariş ver.", 75, { para: -5, un: 3, mesaj: "İkona geldi; evde bayram havası." }, { para: -7, mesaj: "İkona teslimde ters gelmişti; yeniden istedin." }],
      ["Çerçeveyi sat, resmi sakla.", 50, { para: 5, ahlak: -2, mesaj: "Çerçeve iyi para etti; resim sade ama güzel." }, { un: -4, ahlak: -2, mesaj: "Komşular 'saygısız' dedi." }],
    ]),
  olay("sehir_bz_fiyat_denetimi", OC, ["politika:bz_fiyat_denetimi"], "ticaret", "⚖️", "Eparkhos Etiketi",
    "Eparkhos her mala etiket yapıştırıyor. Bir etiket 'bu yumurta şüpheli' diyor.", [
      ["Etiketi çıkar, malı sat.", 50, { para: 6, suc_sinifi: "kucuk", mesaj: "Müşteri etiketi fark etmedi; yumurta gitti." }, { para: -6, un: -4, suc_sinifi: "orta", mesaj: "Etiket yapışık çıktı; mal ve yüz kaybı." }],
      ["Fiyatı tavana indir.", 80, { para: 1, un: 3, mesaj: "Mal hızla satıldı; kâr az ama huzur çok." }, { para: -4, mesaj: "Alıcılar 'bu da pahalı' dedi." }],
      ["Memura yumurta hediye et.", 55, { para: 3, un: 3, mesaj: "Memur yumurtayı sevdi; etiket yumuşadı." }, { para: -5, mesaj: "Yumurta kokmuştu; memur küstü." }],
    ]),
  olay("sehir_bz_ipek_tekeli", OC, ["politika:bz_ipek_tekeli"], "ticaret", "🪱", "İpek Böceği Sorunu",
    "Saray ipek tekelini sıkı tutuyor. Evindeki bir ipek böceği 'devlet malı' sayılabilir.", [
      ["Böceği saraya teslim et.", 80, { un: 4, ahlak: 3, para: -2, mesaj: "Saray teşekkür etti; böceğe unvan bile verdi." }, { un: -2, mesaj: "Böcek saraydan kaçtı; suçlu sen oldun." }],
      ["Böceği besle, sessiz kal.", 50, { para: 6, suc_sinifi: "kucuk", mesaj: "Küçük bir ipek yumağı çıktı; sessizce satıldı." }, { para: -6, un: -4, suc_sinifi: "orta", mesaj: "Gizli ipek ele geçirildi; böcek hâlâ sende." }],
      ["Böceğe ad ver, evcil yap.", 40, { mutluluk: 7, mesaj: "Böcek adını öğrendi gibi; evde şenlik." }, { mutluluk: -2, para: -3, mesaj: "Böcek kendi kozasını yedi." }],
    ]),
  olay("sehir_bz_hipodrom", OC, ["politika:bz_hipodrom"], "sosyal", "🏟️", "Mavi mi Yeşil mi?",
    "Hipodromda mavi takım yeşil takıma karşı. Mahalle ikiye bölündü; komşun yeşil boyalı gelmiş.", [
      ["Maviye bahis oyna.", 50, { para: 7, mutluluk: 4, mesaj: "Mavi kazandı; komşun yeşil gözyaşı döktü." }, { para: -6, mutluluk: -2, mesaj: "Mavi at sürücüsü yanlış yöne döndü." }],
      ["Tarafsız kal, içecek sat.", 70, { para: 5, un: 2, mesaj: "Her iki taraf da susuz kaldı; herkes müşterin oldu." }, { para: -3, mesaj: "Her iki taraf da sana kızdı; içecek dökülmüş." }],
      ["İki tarafı da barıştır.", 35, { un: 7, mutluluk: 4, mesaj: "Mavi-yeşil bayrak dikildi; seyirci şaşkın alkışladı." }, { un: -5, saglik: -3, mesaj: "İki taraf da sana vurdu." }],
    ]),
  olay("sehir_sl_han_guvenligi", OC, ["politika:sl_han_guvenligi"], "ticaret", "🐫", "Han Bekçisi",
    "Hanın bekçisi gece uyumuyor; dışarıdaki develeri sayıyor. 'Üç eksik' diyor.", [
      ["Develeri birlikte say.", 65, { un: 4, mutluluk: 3, mesaj: "Develer ağılda uyuyormuş; bekçi sevindi." }, { para: -3, un: -2, mesaj: "Sayarken bir deve seni çiğnedi." }],
      ["Vergiyi bekçiye bırak.", 75, { para: -3, un: 2, mesaj: "Bekçi minnettar; gece nöbeti daha sıkı." }, { para: -6, mesaj: "Bekçi parayı çorbaya yatırdı." }],
      ["Develeri 'kayıp' ilan et, sat.", 30, { para: 9, suc_sinifi: "kucuk", mesaj: "Develer başka han buldu; kâr senin." }, { para: -9, un: -5, suc_sinifi: "orta", mesaj: "Develer geri döndü; hepsi seni tanıdı." }],
    ]),
  olay("sehir_sl_ikta", OC, ["politika:sl_ikta"], "savas", "🌾", "Sipahinin Toprağı",
    "Sipahi ikta toprağını gezdiriyor; her taşı 'benim' diye sahipleniyor. Bir koyun kendi sınırını tanımıyor.", [
      ["Sipahiye hizmet teklif et.", 65, { para: 5, un: 4, kariyer_puani_artis: 1, mesaj: "Hizmetin iz bıraktı; sipahi sana gelir verdi." }, { para: -3, mesaj: "Sipahi hizmeti geç saydı; bir gün boşa gitti." }],
      ["Koyunu sınırdan çevir.", 75, { mutluluk: 3, un: 2, mesaj: "Koyun sınırı öğrendi; sipahi memnun." }, { saglik: -2, mesaj: "Koyun seni itti; çamurdasın." }],
      ["Taşlara 'benim' yaz.", 35, { mutluluk: 5, un: 3, mesaj: "Taşlar senin oldu; sipahi bile güldü." }, { un: -4, para: -3, mesaj: "Sipahi taşları geri çevirttirdi." }],
    ]),
  olay("sehir_sl_ahilik", OC, ["politika:sl_ahilik"], "zanaat", "🪢", "Ahi Kuşağı",
    "Ahi kardeşler kuşak kuşandırma töreni yapıyor. Kuşağı bağlayan usta sende bir düğüm eksik buluyor.", [
      ["Düğümü ustadan öğren.", 75, { un: 5, kariyer_puani_artis: 1, mesaj: "Düğüm tamam; ahi kardeşler seni 'kardeş' dedi." }, { un: -2, mesaj: "Düğüm çözüldü; tören yeniden başladı." }],
      ["Yeni bir düğüm uydur.", 40, { un: 5, mutluluk: 4, mesaj: "Yeni düğüm tuttu; çıraklar kopya çekiyor." }, { un: -4, mesaj: "Düğüm boğazını sıktı; gülüştüler." }],
      ["Kuşağı süslü yap.", 55, { para: 4, mutluluk: 3, mesaj: "Süslü kuşak kıskançlık topladı; kumaş sattın." }, { para: -5, mesaj: "Süs fazla geldi; usta 'gösteriş' dedi." }],
    ]),
  olay("sehir_sl_imaret", OC, ["politika:sl_imaret"], "din", "🍲", "İmaret Kazanı",
    "İmaretin kazanı taşıyor; yoksullar ve cemaat dirsek dirseğe. Biri 'tuz yetmiyor' diye bağırıyor.", [
      ["Tuz getir, kazana ekle.", 75, { un: 5, ahlak: 3, para: -2, mesaj: "Çorba düzeldi; kimse şikâyet etmedi." }, { para: -4, mesaj: "Tuz yerine şeker getirdin; çorba tuhaf." }],
      ["Kazanı karıştır, hikâye anlat.", 55, { mutluluk: 6, un: 3, mesaj: "Çorba hikâyeyle dolaştı; herkes ikinci kâseyi istedi." }, { un: -3, mesaj: "Hikâye uzadı; çorba soğudu." }],
      ["Kendi çorbanı sat.", 40, { para: 6, un: -2, mesaj: "Kendi çorban tuttu; imaret küstü." }, { para: -5, un: -4, mesaj: "Çorbanı kimse içmedi; imaret güldü." }],
    ]),
  olay("sehir_ey_vakif_genisletme", OC, ["politika:ey_vakif_genisletme"], "din", "🕌", "Vakıf Tabelası",
    "Bir vakıf, tarlanın yanına tabela dikti: 'Burası da vakıf'. Tarlan şüpheyle sınırı yokluyor.", [
      ["Tabelayı sorgula.", 60, { un: 4, ahlak: 2, mesaj: "Tabela yanlış tarlaya dikilmiş; düzeltildi." }, { un: -3, para: -3, mesaj: "Tabela doğru çıktı; senin tarlan komşuymuş." }],
      ["Vakfa bağış yap.", 75, { para: -4, un: 4, ahlak: 3, mesaj: "Vakıf teşekkür etti; tarla güvende." }, { para: -6, mesaj: "Bağış 'yetersiz' sayıldı." }],
      ["Tabelayı komşunun kapısına koy.", 35, { mutluluk: 4, ahlak: -2, mesaj: "Tabela komşuda duruyor; sessizlik sende." }, { un: -5, mesaj: "Komşu tabelayı geri getirdi; yüzünde ifade vardı." }],
    ]),
  olay("sehir_ey_kale_harci", OC, ["politika:ey_kale_harci"], "savas", "🏯", "Kule Harcı",
    "Kale harcı çıktı; kule yükseldikçe harç da yükseliyor. Bir bekçi 'harç taşı olsun' diye önerdi.", [
      ["Harcı taşla öde.", 55, { para: 3, un: 3, mesaj: "Taş kulede işe yaradı; yetkililer güldü." }, { para: -5, mesaj: "Taşlar eğri çıktı; kule eğildi." }],
      ["Kuleye katkı yap, onur kazan.", 65, { un: 5, para: -5, mesaj: "Adın kuleye kazındı; yıllarca okunacak." }, { para: -6, un: 1, mesaj: "Adın yanlış yazıldı." }],
      ["Harcı kervancıdan al.", 40, { para: 6, ahlak: -3, mesaj: "Kervancı ödedi; sana teşekkür etmedi." }, { un: -5, para: -4, mesaj: "Kervancı seni sultana şikâyet etti." }],
    ]),
  olay("sehir_ey_karimi", OC, ["politika:ey_karimi"], "ticaret", "🌶️", "Baharat Kervanı",
    "Kârimî tüccarları gelince çarşı baharat kokuyor; herkes aksırıyor. Bir tüccar 'kokuya vergi yok' diyor.", [
      ["Baharat al, yeniden sat.", 60, { para: 7, un: 2, mesaj: "Baharat tuttu; ağzın bir hafta yandı." }, { para: -5, mesaj: "Baharat nem aldı; çorbada çimento gibi." }],
      ["Kokuyu şişeye doldur.", 35, { para: 6, mutluluk: 4, mesaj: "Şişede koku tuttu; 'baharlı hava' diye satıldı." }, { para: -4, un: -2, mesaj: "Şişe patladı; ev günlerce kokmuş." }],
      ["Tüccarı dinle, hikâyeler öğren.", 80, { un: 4, mutluluk: 3, mesaj: "Yolların hikâyesini öğrendin; çok güldün." }, { mutluluk: -1, mesaj: "Hikâye bitmedi; gece uyuyakaldın." }],
    ]),
  olay("sehir_ey_su_nizami", OC, ["politika:ey_su_nizami"], "sosyal", "🚰", "Su Nöbetçisi",
    "Su nöbetçisi her çeşmenin başında; senin kovan 'bir damla fazla' dolmuş. Kova tartıya alınıyor.", [
      ["Damlayı geri dök.", 80, { un: 3, mutluluk: 2, mesaj: "Damla geri döndü; nöbetçi gülümsedi." }, { mutluluk: -2, mesaj: "Damla yere damladı; nöbetçi 'israf' dedi." }],
      ["Kovanı küçük yaptır.", 65, { para: -3, un: 3, mesaj: "Küçük kova ölçüye tam uydu; herkes sana baktı." }, { para: -5, mesaj: "Küçük kova da fazla çıktı." }],
      ["Nöbetçiye bir kova su hediye et.", 45, { un: 4, mutluluk: 3, mesaj: "Nöbetçi şaşırdı; seni 'su dostu' yazdı." }, { un: -4, mesaj: "Nöbetçi 'rüşvet' dedi; kova ele geçirildi." }],
    ]),
  olay("sehir_en_fakirler_yasasi", SD, ["politika:en_fakirler_yasasi"], "sosyal", "🏚️", "Fakir Evi Ziyareti",
    "Fakirler Yasası gereği biri sana 'yoksul evi' gezdiriyor. Rehber 'yatak sayısı çok' diye övünüyor.", [
      ["Ziyaret sırasında yardım et.", 75, { un: 4, ahlak: 4, para: -3, mesaj: "Yardımın fark edildi; bir iki dua aldın." }, { para: -5, mesaj: "Yardım 'bağış' diye kayda geçti; vergilendirildi." }],
      ["Evi iyileştirme planı yaz.", 50, { un: 6, kariyer_puani_artis: 1, mesaj: "Plan okundu; en azından yatak kuruldu." }, { un: -3, mesaj: "Plan çok pahalı bulundu; kimse okumadı." }],
      ["Rehberle dalga geçme.", 90, { mutluluk: 1, mesaj: "Rehber teşekkür etti; gülünç yatak hikâyesi bitti." }, { mutluluk: -1, mesaj: "Rehber yine yatak saymaya başladı." }],
    ]),
  olay("sehir_en_tahil_tarifesi", SD, ["politika:en_tahil_tarifesi"], "ticaret", "🌽", "Tahıl Ambarı",
    "Tahıl tarifesi ekmeği pahalılaştırdı; bir tüccar ambarı 'altın ambar' diye pazarlıyor.", [
      ["Ambardan tahıl al.", 65, { para: -4, mutluluk: 3, mesaj: "Tahıl kaliteliydi; ekmek lezzetli." }, { para: -7, mesaj: "Tahılın yarısı kurtlu çıktı." }],
      ["Ambarın hesabını denetle.", 50, { un: 5, ahlak: 3, mesaj: "Hesap tutmadı; ambarcı seni tutmaya çalıştı." }, { un: -4, para: -3, mesaj: "Hesap tuttu; ambarcı kırgın." }],
      ["Kendi tahılını ek, sat.", 40, { para: 7, saglik: -2, mesaj: "Ürün çıktı; bu yıl ekmek bedava gibi." }, { para: -5, saglik: -3, mesaj: "Kuraklık vurdu; tarla çatladı." }],
    ]),
  olay("sehir_en_fabrika_denetimi", SD, ["politika:en_fabrika_denetimi"], "zanaat", "🔍", "Müfettiş Günü",
    "Fabrika müfettişi geliyor; bütün fabrika bir saatliğine pırıl pırıl. Duman bile geçici izinli.", [
      ["Müfettişi gezdir.", 70, { un: 4, para: -2, mesaj: "Müfettiş memnun; ertesi gün her şey eskisi gibi." }, { un: -3, mesaj: "Müfettiş kömür tozuna aksırdı; rapor kötü." }],
      ["Fabrikayı gerçekten temizle.", 45, { saglik: 3, un: 5, para: -4, mesaj: "Fabrika bir hafta temiz kaldı; işçiler şaşırdı." }, { para: -6, mutluluk: -2, mesaj: "Temizlik makineyi bozdu." }],
      ["Müfettişe çay ısmarla.", 60, { un: 3, mutluluk: 3, mesaj: "Çay iyi geldi; rapor yumuşadı." }, { para: -4, ahlak: -2, mesaj: "Çay 'rüşvet' sayıldı." }],
    ]),
  olay("sehir_en_sendika", SD, ["politika:en_sendika"], "zanaat", "🪧", "Sendika Toplantısı",
    "Sendika toplantısı sabaha kadar sürdü; kimse karar alamadı ama herkes çay içti.", [
      ["Söz al, konuş.", 55, { un: 6, mutluluk: 3, mesaj: "Alkış aldın; karar çıkmadı ama moral yükseldi." }, { un: -4, mesaj: "Konuşman fazla uzadı; herkes uyuyakaldı." }],
      ["Patrona mektup yaz.", 60, { un: 4, para: 3, mesaj: "Mektup okundu; küçük bir zam çıktı." }, { para: -3, mesaj: "Mektup cevapsız kaldı; patron 'okumadım' dedi." }],
      ["Grev bayrağı dik, çay ısmarla.", 40, { mutluluk: 6, un: 4, mesaj: "Grev çay molasına döndü; herkes keyifli." }, { para: -6, un: -3, mesaj: "Patron çayı kesti; grev dağıldı." }],
    ]),
  olay("sehir_fr_kanun_sicili", SD, ["politika:fr_kanun_sicili"], "siyaset", "📓", "Sicil Memuru",
    "Sicil memuru adını üç farklı yazmış; sen 'ben kimim?' diye bakıyorsun. Memur 'zaten kayıtlısın' diyor.", [
      ["Adını düzelttir.", 70, { un: 3, para: -3, mesaj: "Ad düzeldi; kimlik kâğıdı artık sana benziyor." }, { para: -5, mesaj: "Memur öğle arasına çıktı; sıra yeniden." }],
      ["Üç adı da kullan.", 45, { mutluluk: 5, un: 2, mesaj: "Üç farklı ad üç farklı fırsat getirdi." }, { un: -4, para: -3, mesaj: "Üç ad karıştı; üçü de borçlandı." }],
      ["Memura şiir sun.", 40, { un: 4, mutluluk: 4, mesaj: "Memur şiire gülümsedi; adın baştan yazıldı." }, { un: -3, mesaj: "Şiir 'resmî evrak' diye damgalandı." }],
    ]),
  olay("sehir_fr_ulusal_muhafiz", SD, ["politika:fr_ulusal_muhafiz"], "savas", "💂", "Muhafız Geçidi",
    "Ulusal muhafızlar geçit töreni yapıyor; hepsi emekli, hepsi ciddi, biri yönü şaşırdı.", [
      ["Muhafızlara eşlik et.", 70, { un: 4, mutluluk: 3, mesaj: "Tören düzgün bitti; herkes seni muhafız sandı." }, { un: -2, saglik: -2, mesaj: "Yanlış yöne yürüdün; birlikte kayboldunuz." }],
      ["Yolu kaybeden muhafızı yönlendir.", 75, { un: 5, ahlak: 3, mesaj: "Muhafız yönünü buldu; teşekkür etti." }, { mutluluk: -2, mesaj: "Yönlendirdiğin sokak çıkmaz çıktı." }],
      ["Törende şapka sat.", 50, { para: 6, un: 2, mesaj: "Şapkalar muhafız şapkası sanıldı; tükendi." }, { para: -4, mesaj: "Şapkalar muhafızlara küçük geldi." }],
    ]),
  olay("sehir_fr_ferry_mektep", SD, ["politika:fr_ferry_mektep"], "sosyal", "🏫", "Mektep Sırası",
    "Ferry mektebine çocuklar akın ediyor; sıralar yetmiyor. Öğretmen 'ayakta öğren' diyor.", [
      ["Sıra yapmak için tahta bağışla.", 75, { para: -3, un: 4, ahlak: 3, mesaj: "Sıralar kuruldu; çocuklar oturunca bile heyecanlı." }, { para: -5, mesaj: "Tahta eğri çıktı; sıralar yalpaladı." }],
      ["Ders anlat.", 45, { un: 6, mutluluk: 3, mesaj: "Çocuklar sana 'hoca' dedi; sen bile şaşırdın." }, { un: -3, mesaj: "Çocuklar ters sorular sordu; cevap bilmiyordun." }],
      ["Çocukları çırak diye al.", 40, { para: 5, ahlak: -3, mesaj: "Çıraklar iş yaptı; öğretmen kızdı." }, { un: -5, mesaj: "Müfettiş seni 'mektep düşmanı' yazdı." }],
    ]),
  olay("sehir_fr_imar", SD, ["politika:fr_imar"], "ticaret", "🏗️", "Bulvar Planı",
    "Büyük imar planı evini ikiye bölüyor: bulvar bir yandan, kira diğer yandan.", [
      ["Yeni bulvardaki dükkâna taşın.", 55, { para: 6, un: 3, mesaj: "Bulvar kalabalıktı; işler açıldı." }, { para: -6, mesaj: "Bulvar yağmurda göle döndü." }],
      ["Planı itiraz dilekçesiyle boz.", 40, { un: 5, ahlak: 3, mesaj: "Dilekçe okundu; evin yarısı kurtuldu." }, { para: -4, un: -3, mesaj: "Dilekçe yanlış dairede kayboldu." }],
      ["Evi sergiye çevir.", 35, { para: 7, mutluluk: 4, mesaj: "'Bulvarın yarım evi' görenleri şaşırttı; bilet sattın." }, { para: -5, mesaj: "Evin çatısı sergi günü çöktü." }],
    ]),
  olay("sehir_os_tanzimat_vergi", SD, ["politika:os_tanzimat_vergi"], "siyaset", "🗂️", "Tanzimat Defteri",
    "Yeni vergi defteri geldi; tahsildar 'nizamnameye göre' diye her şeyi yeniden yazıyor.", [
      ["Defteri dikkatle oku.", 65, { un: 4, para: 2, mesaj: "Bir hata buldun; vergin biraz azaldı." }, { un: -3, mesaj: "Defter okuyamayacağın kadar süslüymüş." }],
      ["Tahsildara kahve ısmarla.", 55, { para: -2, un: 3, mesaj: "Kahve yumuşattı; tahsildar sayıları 'yuvarladı'." }, { para: -5, ahlak: -2, mesaj: "Kahve 'rüşvet' sayıldı." }],
      ["Defteri hamur işine sar.", 35, { mutluluk: 5, un: -2, mesaj: "Börekler defterin mürekkebini sevdi; vergin... yazıldı." }, { para: -6, un: -4, mesaj: "Defter yağlanınca tahsildar çok kızdı." }],
    ]),
  olay("sehir_os_duyun_kesintisi", SD, ["politika:os_duyun_kesintisi"], "siyaset", "💼", "Düyun Memuru",
    "Düyun-ı Umumiye memuru alacaklılar adına gelip cebini yokluyor. 'Sadece bakıyorum' diyor.", [
      ["Memura kahve ver, anlat.", 65, { un: 3, mutluluk: 2, mesaj: "Kahveyle sohbet etti; kesinti hafifledi." }, { para: -4, mesaj: "Kahve dökülünce tutanak 'şüpheli' yazıldı." }],
      ["Defterini aç, göster.", 50, { un: 5, ahlak: 3, mesaj: "Defter temizdi; memur şaşırdı ve gitti." }, { para: -6, mesaj: "Defterde eski bir lekeyi buldu." }],
      ["Memura yanlış kapıyı göster.", 40, { para: 5, mutluluk: 3, suc_sinifi: "kucuk", mesaj: "Memur komşuya gitti; sen çaylarını içtin." }, { para: -6, un: -4, suc_sinifi: "orta", mesaj: "Memur yanlış kapıdan çıkıp geri geldi." }],
    ]),
  olay("sehir_os_iltizam", SD, ["politika:os_iltizam"], "ticaret", "🔨", "İltizam İhalesi",
    "İltizam ihalesinde mültezim en yüksek fiyatı veriyor; salonda herkes sessiz, tek sen öksürdün.", [
      ["İhalede teklif ver.", 35, { para: 8, un: 4, mesaj: "Öksürük teklif sayıldı; mültezim sen oldun, şaşkınsın." }, { para: -9, un: -4, mesaj: "Teklif yüksek geldi; borca girdin." }],
      ["Mültezimi izle.", 85, { un: 2, mutluluk: 1, mesaj: "Mültezimin hileleri güzel bir ders oldu." }, { mutluluk: -1, mesaj: "Sıkıldın; salon çok sıcaktı." }],
      ["Köylülere haber ver.", 60, { un: 5, ahlak: 4, mesaj: "Köylüler hazırlandı; mültezim şaşkın." }, { un: -4, para: -3, mesaj: "Mültezim haberin sendeki kaynağını buldu." }],
    ]),
  olay("sehir_os_ticaret_mahkemesi", SD, ["politika:os_ticaret_mahkemesi"], "ticaret", "📚", "Alacak Davası",
    "Bir alacak davasında davalı 'ben senden borçlu değilim' diyor; mahkeme kâtibi uyuyor.", [
      ["Defterini göster.", 70, { para: 7, un: 4, mesaj: "Defter ikna etti; alacağın geri geldi." }, { para: -4, mesaj: "Defterde bir lekeyi herkes hatırladı." }],
      ["Davalıyla uzlaş.", 65, { para: 3, un: 3, mutluluk: 3, mesaj: "Uzlaştınız; kâtip hâlâ uyuyordu." }, { para: -3, mesaj: "Uzlaşma metni anlaşılmadı." }],
      ["Kâtibi uyandır.", 50, { un: 5, mutluluk: 4, mesaj: "Kâtip uyandı; davayı yeniden yazdı." }, { un: -3, para: -3, mesaj: "Kâtip kızdı; seni dava etti." }],
    ]),
  olay("sehir_ru_serflik_reformu", SD, ["politika:ru_serflik_reformu"], "sosyal", "🚜", "Özgür Köylü",
    "Serflik reformundan sonra eski serf kapına geldi: 'Ben artık özgürüm, iş ver.'", [
      ["İş ver, adil öde.", 70, { un: 4, ahlak: 4, para: -4, mesaj: "Köylü iyi çalıştı; mahalle seni konuştu." }, { para: -6, mesaj: "İşi yarım bıraktı; 'özgürüm' dedi." }],
      ["Toprağını kirala.", 60, { para: 5, un: 3, mesaj: "Kira geldi; toprak sahibi sayıldın." }, { para: -4, mesaj: "Kiracı toprağı bırakıp gitti." }],
      ["Hizmetçi diye çalıştır.", 35, { para: 6, ahlak: -4, suc_sinifi: "kucuk", mesaj: "Ucuz iş gördü; vicdan sızladı." }, { un: -6, para: -4, suc_sinifi: "orta", mesaj: "Köylü ihbar etti; belgeyle geldi." }],
    ]),
  olay("sehir_ru_zemstvo", SD, ["politika:ru_zemstvo"], "siyaset", "🛣️", "Zemstvo Yolu",
    "Zemstvo meclisi yol yapıyor; tüccar toz yutuyor, çocuklar çamurda hendek kazıyor.", [
      ["Yola taş getir.", 70, { un: 4, saglik: -2, mesaj: "Taş yerine oturdu; yol sağlamlaştı." }, { saglik: -4, mesaj: "Taş ayağına düştü; yolu ayağın çiğnedi." }],
      ["Meclise dilekçe ver.", 50, { un: 5, ahlak: 2, mesaj: "Dilekçe okundu; yol senin kapıdan geçecek." }, { un: -3, mesaj: "Dilekçe cevap bekliyor; sonsuza dek." }],
      ["Yolun yanına han aç.", 40, { para: 7, un: 3, mesaj: "Han yoldaşlarla doldu; çay iyi sattı." }, { para: -6, mesaj: "Yol han olmadan bitti; yolcular geçti." }],
    ]),
  olay("sehir_ru_sibirya_hatti", SD, ["politika:ru_sibirya_hatti"], "ticaret", "🚆", "Sonsuz Hat",
    "Sibirya hattında bilet kuyruğu sonsuz; biri 'bu bilet beni ay'a götürür mü?' diye soruyor.", [
      ["Bilet al, yolculuğa çık.", 55, { para: -4, un: 4, mutluluk: 3, mesaj: "Yolda pazarlar gördün; ticaret kapıları açıldı." }, { para: -6, saglik: -3, mesaj: "Yolculuk uzadı; sandviçler bitti." }],
      ["Kuyruğa yiyecek sat.", 70, { para: 7, mutluluk: 2, mesaj: "Kuyruk sonsuzdu; kâr da öyle." }, { para: -3, mesaj: "Kuyruk ilerledi; satıcı geride kaldı." }],
      ["Ay biletini sat.", 30, { para: 8, suc_sinifi: "kucuk", mesaj: "Biri aldı; bilet hâlâ bende diyor." }, { para: -8, un: -5, suc_sinifi: "orta", mesaj: "Müşteri ay yerine karakola gitti." }],
    ]),
  olay("sehir_ru_mir_komunu", SD, ["politika:ru_mir_komunu"], "zanaat", "🏘️", "Mir Toplantısı",
    "Mir köy komünü toprağı bölüştürüyor; senin parçan ortada, ama kimse yeri hatırlamıyor.", [
      ["Haritaya bakıp parselini bul.", 55, { un: 3, para: 4, mesaj: "Parselin bulundu; içinden bir kuyu çıktı." }, { un: -3, mesaj: "Parselin komşunun bahçesinde çıktı." }],
      ["Ortak toprağı birlikte ek.", 65, { un: 4, mutluluk: 4, mesaj: "Ortak ekim tuttu; hasat birlikte yenildi." }, { para: -3, mesaj: "Ortak ekim tartışmaya döndü." }],
      ["Parselini sat.", 40, { para: 7, un: -2, mesaj: "Parsel iyi para etti; mir kızdı." }, { para: -4, un: -4, mesaj: "Mir satışı geçersiz saydı." }],
    ]),
  olay("sehir_lonca_ayricaligi_2", OC, ["politika:lonca_ayricaligi"], "zanaat", "🧵", "Lonca Yemini",
    "Loncaya girmek için yemin gerek. Yemin metni üç sayfa; ikinci sayfada 'çorba bedava' yazıyor.", [
      ["Yemini ezberle.", 60, { un: 4, kariyer_puani_artis: 1, mesaj: "Yemini bitirdin; çorba gerçekten bedavaymış." }, { mutluluk: -2, mesaj: "Yemini üçüncü sayfada karıştırdın; baştan." }],
      ["Yeminde ince oyna.", 40, { un: 3, mutluluk: 4, mesaj: "Yemin 'şiir' sayıldı; herkes alkışladı." }, { un: -4, mesaj: "Lonca başkanı kaşını çattı." }],
      ["Çorbayı al, yemini bırak.", 75, { mutluluk: 4, para: 1, mesaj: "Çorba lezzetliydi; yemin yarım kaldı." }, { un: -3, mesaj: "Çorba bitti; yemin hâlâ bekliyor." }],
    ], { meslekler: ["Zanaatkâr"] }),
  olay("sehir_yol_parasi_2", OC, ["politika:yol_parasi"], "savas", "🐴", "Kapıcı Bahşişi",
    "Yol kapıcısı ücreti artırdı; bir atlı 'bunun yarısı kendisine' diye fısıldıyor.", [
      ["Atlıyla pazarlık et.", 55, { para: 4, un: 2, mesaj: "Pazarlık tuttu; kapı biraz açıldı." }, { para: -5, mesaj: "Atlı iki katı istedi; kızıştı." }],
      ["Başka yoldan dolan.", 60, { para: 3, saglik: -2, mesaj: "Yol uzundu ama cep dolu kaldı." }, { para: -4, saglik: -3, mesaj: "Yolda kayboldun; sabaha kadar gezdin." }],
      ["Ücreti peşin öde, şarkı söyle.", 65, { mutluluk: 4, un: 2, para: -3, mesaj: "Kapıcı şarkıya güldü; kapı hemen açıldı." }, { para: -5, mesaj: "Şarkı yanlış tutuldu; kapı sertçe kapandı." }],
    ]),
  olay("sehir_can_yasagi_2", OC, ["politika:can_yasagi"], "din", "🐓", "Çan Yerine Horoz",
    "Çan yasaklı; köy horozu ayin saatini kendi başına ilan ediyor. Kimse horozu susturamıyor.", [
      ["Horozu ayin saati ilan et.", 60, { un: 4, mutluluk: 5, mesaj: "Horoz öttü, cemaat toplandı; çan unutuldu." }, { un: -3, mesaj: "Horoz erken öttü; cemaat uykuda geldi." }],
      ["Horozu 'kutsal' ilan et.", 40, { un: 5, mutluluk: 3, ahlak: -1, mesaj: "Kutsal horoz bağış topladı; kendini beğenmiş." }, { un: -4, mesaj: "Rahip bunu 'dalga' sandı." }],
      ["Horoza peçe tak.", 50, { mutluluk: 5, mesaj: "Peçeli horoz sustu; ayin sessiz geçti." }, { mutluluk: -2, mesaj: "Horoz peçeyi yedi; daha da öttü." }],
    ], { meslekler: ["Din Adamı"] }),
  olay("sehir_kutsal_gun_2", OC, ["politika:kutsal_gun"], "zanaat", "🛠️", "Bayram Mesaisi",
    "Yine bayram; atölye kapalı ama sipariş sıkışık. Müşteri 'bayram çekicini' istiyor.", [
      ["Sessizce çalış.", 55, { para: 6, un: -1, mesaj: "Çekiç sessiz vuruldu; sipariş yetişti." }, { para: -5, un: -4, mesaj: "Komşu çekiç sesini duydu; ceza yedin." }],
      ["Bayram çekici adıyla sat.", 45, { para: 5, mutluluk: 3, mesaj: "'Bayram çekici' bayramlık oldu; çok sattın." }, { para: -3, mesaj: "Kimse bayramda çekiç almak istemedi." }],
      ["Siparişi bayram sonrasına bırak.", 80, { mutluluk: 4, mesaj: "Bayramı yaşadın; sipariş bir gün gecikti." }, { para: -3, mesaj: "Müşteri başka usta buldu." }],
    ], { meslekler: ["Zanaatkâr"] }),
  olay("sehir_ekmek_tavani_2", OC, ["politika:ekmek_tavani"], "ticaret", "🥖", "Fırıncının Dükkânı",
    "Fırıncı ekmeği 'ekmek yok' diye satıyor; tavanı geçmek için etiketi değiştirmiş.", [
      ["Fırıncıya ortak ol.", 50, { para: 5, ahlak: -2, mesaj: "Ortak iş çıktı; ekmek 'özel' diye satıldı." }, { para: -5, un: -3, mesaj: "Müfettiş geldi; ortaklık tutanak oldu." }],
      ["Fırıncıyı ihbar et.", 55, { un: 4, ahlak: 3, mutluluk: -2, mesaj: "Fırıncı ceza yedi; ekmeğin tavanı sende." }, { un: -4, mesaj: "Fırıncı seni 'kıskanç' diye anlattı." }],
      ["Kendi ekmeğini yap.", 60, { mutluluk: 3, para: 1, mesaj: "Ekmek yandı ama mutluydun." }, { saglik: -2, mesaj: "Ekmek taş gibi çıktı." }],
    ]),
  olay("sehir_pazar_vergisi_2", OC, ["politika:pazar_vergisi"], "ticaret", "📏", "Tezgâh Gölgesi",
    "Vergi memuru tezgâhının gölgesini cetvelle ölçüyor. Gölge sabah kısa, öğle uzun.", [
      ["Tezgâhı öğleden önce kapat.", 70, { para: 2, mutluluk: 2, mesaj: "Kısa gölge kısa vergi demek; erken eve gittin." }, { para: -4, mesaj: "Öğleden sonra müşteri hiç gelmedi." }],
      ["Gölgeyi şemsiyeyle sakla.", 45, { para: 5, un: 3, mesaj: "Şemsiye gölgeyi kısalttı; memur şaşkın." }, { para: -5, mesaj: "Şemsiyenin gölgesi de ölçüldü." }],
      ["Memurun gölgesini ölç.", 35, { un: 5, mutluluk: 4, mesaj: "Memur ilk kez gülümsedi; kendi gölgesi çok uzunmuş." }, { un: -4, mesaj: "Memur bunu 'saygısızlık' saydı." }],
    ]),
  olay("sehir_agir_suc_cezasi_2", OC, ["politika:agir_suc_cezasi"], "siyaset", "⚖️", "Kafes Önü",
    "Meydandaki kafesin önünden geçerken bekçi 'şüpheli görünüyorsun' diyor. Yüzün düz.", [
      ["Yüzünü eğ, gülümse.", 65, { mutluluk: 3, un: 2, mesaj: "Gülümseme şüpheyi dağıttı; bekçi gitti." }, { un: -3, mesaj: "Gülümseme 'sinsi' sayıldı." }],
      ["Bekçiye çorba ısmarla.", 55, { para: -3, un: 3, mesaj: "Çorba bekçiyi yumuşattı; mesele kapandı." }, { para: -5, mesaj: "Çorba 'rüşvet' sayıldı." }],
      ["Başka sokaktan yürü.", 85, { mutluluk: 1, mesaj: "Dolambaçlı sokaktan döndün; sorun yok." }, { mutluluk: -1, mesaj: "Dolanırken kayboldun." }],
    ]),
  olay("sehir_karantina_2", OC, ["politika:karantina"], "saglik", "🧴", "Kapıdaki Sirke",
    "Karantina kapısında herkes sirkeye batırılıyor; bir çocuk 'ben turşu olmak istemiyorum' diyor.", [
      ["Sirkeyi sen uygula.", 60, { un: 4, saglik: 2, mesaj: "Çocuklar sana güvendi; kimse turşu olmadı." }, { saglik: -2, mesaj: "Sirke gözüne kaçtı; ağladın." }],
      ["Çocuğa şarkı söyle.", 70, { mutluluk: 5, mesaj: "Çocuk gülerek sirkeye daldı." }, { mutluluk: -2, mesaj: "Şarkı fazla uzadı; kuyruk kızdı." }],
      ["Sirke satmaya başla.", 45, { para: 6, un: 2, mesaj: "Sirke tükenmişti; sen doldurdun." }, { para: -4, mesaj: "Sirke sulandı; müşteri kızdı." }],
    ]),
  olay("sehir_biyik_vergisi_2", OC, ["politika:biyik_vergisi"], "sosyal", "🪒", "Berber Kuyruğu",
    "Bıyık vergisinden kaçmak için herkes berberde; berber 'daha kısa daha ucuz' diye bağırıyor.", [
      ["Bıyığı kısalt.", 75, { para: 2, mutluluk: -2, mesaj: "Bıyık kısaldı; yüzün tuhaf ama keselik." }, { mutluluk: -3, mesaj: "Berber fazla kesti; bıyıksız kaldın." }],
      ["Sahte bıyık tak.", 40, { para: 5, mutluluk: 4, mesaj: "Sahte bıyık sayılmadı; herkes güldü." }, { un: -4, para: -4, mesaj: "Bıyık düştü; zabıt tutuldu." }],
      ["Bıyığını uzat, gururla öde.", 50, { un: 5, para: -4, mesaj: "Uzun bıyık ün getirdi; herkes sana baktı." }, { para: -6, mesaj: "Bıyık yemeğe girdi; çorba bıyıklı." }],
    ]),
  olay("sehir_tavuk_ruhsati_2", OC, ["politika:tavuk_ruhsati"], "sosyal", "🐥", "Ruhsatsız Civciv",
    "Evinde ruhsatsız bir civciv var. Bekçi 'yürüyorsa ruhsat ister' diyor.", [
      ["Civcive ruhsat çıkar.", 65, { para: -3, mutluluk: 4, mesaj: "Civciv ruhsat aldı; gururla civcivledi." }, { para: -5, mesaj: "Ruhsat 'tavuk' yazıldı; civciv küstü." }],
      ["Civcivi taşı, yürütme.", 75, { mutluluk: 3, mesaj: "Civciv ceplerde seyahat etti." }, { mutluluk: -2, saglik: -1, mesaj: "Civciv ceketine yaptı; leke kaldı." }],
      ["Civcivi sat.", 50, { para: 4, mesaj: "Alıcı mutlu; civciv bu kez yumurtadan çıktı sanıldı." }, { un: -3, mutluluk: -3, mesaj: "Civciv geri geldi; her seferinde." }],
    ]),
  olay("sehir_vardiya_yasasi_2", SD, ["politika:vardiya_yasasi"], "zanaat", "⏰", "Vardiya Saati",
    "Vardiya saati yeni yasayla değişti; fabrika duvarında iki farklı saat var, ikisi de haklı.", [
      ["Hangi saate uyacağını sor.", 70, { un: 3, mutluluk: 2, mesaj: "Ustabaşı 'ikisine de uy' dedi; anlaşıldı mı?" }, { mutluluk: -2, mesaj: "Ustabaşı 'saat kimin?' diye bağırdı." }],
      ["Üçüncü saati getir.", 40, { un: 4, para: -3, mesaj: "Üçüncü saat iki saati birbirine bağladı." }, { un: -4, mesaj: "Üç saat üç farklı vakit söyledi." }],
      ["Erken git, erken dön.", 65, { para: 3, mutluluk: 3, mesaj: "Erken gittin, öğle yemeği sıcaktı." }, { para: -4, mesaj: "Erken dönünce kimse yoktu." }],
    ], { meslekler: ["Zanaatkâr"] }),
  olay("sehir_gumruk_tarifesi_2", SD, ["politika:gumruk_tarifesi"], "ticaret", "🧳", "Gümrük Valizi",
    "Gümrük memuru valizini açıyor: 'Bu sabun ithal mi, yoksa sadece parfümlü mü?'", [
      ["Sabunu beyan et.", 75, { para: -3, un: 3, mesaj: "Sabun beyan edildi; memur burnunu çekti." }, { para: -6, mesaj: "Vergi sabunun fiyatını geçti." }],
      ["'Yerli' sabun de.", 45, { para: 5, mutluluk: 3, suc_sinifi: "kucuk", mesaj: "Memur sabunu kokladı; yerli saydı." }, { para: -6, un: -4, suc_sinifi: "orta", mesaj: "Etiket Fransızca çıktı." }],
      ["Sabunu memura hediye et.", 55, { un: 3, mutluluk: 3, mesaj: "Memur gülümsedi; sandığı geçirdi." }, { para: -4, mesaj: "Memur 'rüşvet' dedi; sabun el konuldu." }],
    ]),
  olay("sehir_cocuk_isci_yasagi_2", SD, ["politika:cocuk_isci_yasagi"], "sosyal", "📖", "Okul Kapısı",
    "Çocuk işçi yasağından sonra fabrika kapısında çocuklar 'şimdi ne yapacağız?' diye bekliyor.", [
      ["Çocukları okula götür.", 75, { un: 5, ahlak: 4, mesaj: "Okul kapısı açıldı; defterleri bile kokluyorlar." }, { para: -3, mesaj: "Okul dolu çıktı; kuyruk uzun." }],
      ["Çırak olarak al, ders ver.", 50, { para: 3, un: 3, mesaj: "Çıraklık ders gibi geçti; hem öğrendiler hem çalıştılar." }, { un: -4, ahlak: -2, mesaj: "Müfettiş 'çocuk işçi' dedi." }],
      ["Oyun oynat.", 85, { mutluluk: 5, mesaj: "Çocuklar oynadı; mahalle sevindi." }, { mutluluk: -1, mesaj: "Top camı kırdı." }],
    ]),
  olay("sehir_pazar_tatili_2", SD, ["politika:pazar_tatili"], "sosyal", "🛌", "Pazar Uykusu",
    "Pazar tatilinde tüm şehir uyuyor; yalnız sen uyanıksın. Bir horoz bile hâlâ 'pazartesi' diyor.", [
      ["Sen de uyu.", 85, { mutluluk: 6, saglik: 2, mesaj: "Güzel bir uyku çektin; pazartesi geldi, hâlâ uyuyorsun." }, { para: -2, mesaj: "Uyuyakaldın; ev sahibi kapıyı çaldı." }],
      ["Pazar yürüyüşü yap.", 70, { mutluluk: 4, saglik: 2, un: 2, mesaj: "Sokaklar sessizdi; yürüyüş huzurluydu." }, { saglik: -2, mesaj: "Yağmur bastı; şemsiye yoktu." }],
      ["Kapalı dükkânı gizli aç.", 40, { para: 6, un: -2, mesaj: "Tek açık dükkân sendin; herkes geldi." }, { para: -5, un: -4, mesaj: "Zabıta kapıdan geçti; ceza kesti." }],
    ]),
  olay("sehir_demiryolu_vergisi_2", SD, ["politika:demiryolu_vergisi"], "ticaret", "🚃", "Kaçak Yolcu",
    "Vagonda kaçak yolcu yakalandı: 'Ben yük değilim, ben fikirim' diyor.", [
      ["Biletini sen öde.", 60, { un: 4, ahlak: 3, para: -3, mesaj: "Yolcu teşekkür etti; yolculuk fikre döndü." }, { para: -5, mesaj: "Yolcu tren inince seni unuttu." }],
      ["Yük diye ucuza sat.", 30, { para: 5, ahlak: -3, suc_sinifi: "kucuk", mesaj: "Yük bile olunca ucuza gitti." }, { para: -6, un: -5, suc_sinifi: "orta", mesaj: "Yük bağırınca kimse yük saymadı." }],
      ["Biletçiye söyle.", 75, { un: 3, mesaj: "Biletçi yolcuyu aldı; yolculuk sessiz bitti." }, { mutluluk: -2, mesaj: "Yolcu 'ihbarcı' diye bağırdı." }],
    ]),
  olay("sehir_karantina_s_2", SD, ["politika:karantina_s"], "saglik", "🧼", "Sabun Kuyruğu",
    "Karantina için herkes sabuna hücum etti; bir tüccar 'bu sabun hastalığı bile temizler' diyor.", [
      ["Sabun al.", 65, { para: -3, saglik: 2, mesaj: "Sabun işe yaradı; en azından ellerin temiz." }, { para: -5, mesaj: "Sabun suya karıştı; köpük çıkmadı." }],
      ["Sabun kuyruğuna sıra sat.", 45, { para: 6, un: -2, mesaj: "Sıra satışı tuttu; kuyruk kâğıda döndü." }, { para: -4, un: -4, mesaj: "Zabıta sırayı sattığını gördü." }],
      ["Kendi sabununu yap.", 50, { para: 4, mutluluk: 3, mesaj: "Sabun kokulu çıktı; komşular istedi." }, { saglik: -2, mesaj: "Sabun kostik çıktı; elin kızardı." }],
    ]),
  olay("sehir_gelir_vergisi_2", SD, ["politika:gelir_vergisi"], "siyaset", "🖋️", "Beyan Kâğıdı",
    "Beyan kâğıdında 'toplam gelir' diye bir kutu var; sen kutuyu çok küçük buluyorsun.", [
      ["Gerçeği yaz.", 65, { un: 4, ahlak: 4, para: -3, mesaj: "Kutuya sığdı; memur teşekkür etti." }, { para: -6, mesaj: "Kutudan taştı; ikinci kâğıt istendi." }],
      ["Küçük yaz.", 40, { para: 5, suc_sinifi: "kucuk", mesaj: "Küçük yazı küçük vergi demekti." }, { para: -7, un: -4, suc_sinifi: "orta", mesaj: "Büyüteçle okundu; ceza geldi." }],
      ["Memura 'kutuyu büyüt' de.", 55, { un: 4, mutluluk: 3, mesaj: "Kutuyu büyüttüler; herkes sana teşekkür etti." }, { un: -3, mesaj: "Memur 'kural kuraldır' dedi." }],
    ]),
  olay("sehir_bekci_teskilati_2", SD, ["politika:bekci_teskilati"], "sosyal", "🔦", "Gece Bekçisi",
    "Gece bekçisi seni durdurdu: 'Bu saatte neden uyanıksın?' Sen 'uykusuzum' diyorsun.", [
      ["Çay ikram et.", 70, { un: 3, mutluluk: 3, mesaj: "Bekçi çayı sevdi; gece daha sessiz." }, { para: -3, mesaj: "Çay döküldü; bekçi ıslandı." }],
      ["Şarkı söyle, uykuyu getir.", 40, { mutluluk: 5, un: 2, mesaj: "Bekçi uyuyakaldı; sen sessizce eve girdin." }, { un: -4, mesaj: "Bekçi şarkıdan sinirlendi." }],
      ["Bekçiye eşlik et.", 60, { un: 4, ahlak: 3, mesaj: "İkiniz gece yürüyüşü yaptınız; hiçbir şey olmadı." }, { saglik: -2, mesaj: "Soğukta üşüdün; bekçi hiç üşümedi." }],
    ]),
  olay("sehir_baca_kotasi_2", SD, ["politika:baca_kotasi"], "zanaat", "🏭", "Duman Kotası Doldu",
    "Baca kotası doldu; fabrika dumansız çalışmak zorunda. Ustabaşı 'sis üfle' diyor.", [
      ["Dumansız çalış.", 55, { saglik: 3, para: -3, mesaj: "Hava temiz; kazan biraz soğuk." }, { para: -5, mesaj: "Üretim durdu; kimse ne yapacağını bilmedi." }],
      ["Sis üfle, duman say.", 35, { para: 5, ahlak: -2, mesaj: "Sis dumana sayıldı; kota korundu." }, { para: -5, un: -4, mesaj: "Müfettiş sisi kokladı: 'bu duman!'" }],
      ["Dumanı komşu bacaya yönlendir.", 40, { mutluluk: 3, para: 3, ahlak: -2, mesaj: "Komşu fark etmedi; hava rahat." }, { un: -4, mesaj: "Komşu fark etti; borular karıştı." }],
    ], { meslekler: ["Zanaatkâr"] }),
  olay("sehir_sapka_zorunlulugu_2", SD, ["politika:sapka_zorunlulugu"], "sosyal", "🧢", "Şapka Modası",
    "Şapka zorunlu olunca kıyafet yarışı başladı; biri tavuk kafalı şapka giymiş. Herkes tavuğa bakıyor.", [
      ["Tavuk şapka tak.", 50, { mutluluk: 6, un: 2, mesaj: "Şapka alkış aldı; çocuklar peşinden geldi." }, { un: -4, mesaj: "Şapka düştü; tavuk da gülmüş." }],
      ["Şapka kiralamaya başla.", 65, { para: 6, un: 2, mesaj: "Kiralık şapkalar kapışıldı." }, { para: -4, mesaj: "Şapkalar geri gelmedi." }],
      ["Şapka yerine tencere tak.", 40, { mutluluk: 5, para: 1, mesaj: "Tencere şapka sayıldı; yemek her an hazır." }, { un: -4, mesaj: "Tencere kaynadı; kafan ısındı." }],
    ]),
  olay("sehir_mahkeme_ortak_2", OC, ["bina:mahkeme"], "siyaset", "🔔", "Mahkeme Zili",
    "Mahkeme zili her çaldığında bir dava açılıyor; zil bu sabah kendi kendine çaldı.", [
      ["Zili dava konusu yap.", 45, { un: 5, mutluluk: 4, mesaj: "Zil 'sanık' oldu; davayı herkes izledi." }, { un: -4, mesaj: "Yargıç 'zil dava açamaz' dedi." }],
      ["Zilin ipini kes.", 60, { mutluluk: 3, ahlak: -1, mesaj: "Zil sustu; dava yağmuru dindi." }, { un: -3, para: -3, mesaj: "İp, hâkimin saçına dolanmıştı." }],
      ["Zili cilala.", 80, { un: 2, ahlak: 2, mesaj: "Zil parladı; kimse davacı olmadı." }, { mutluluk: -1, mesaj: "Zil çanı sana gönderdi." }],
    ]),
  olay("sehir_pazar_meydani_ortak_2", OC, ["bina:pazar_meydani"], "ticaret", "🧀", "Meydandaki Peynir",
    "Meydanda dev bir peynir tekerleği sergileniyor; biri 'bu peynir bana söz verdi' diyor.", [
      ["Peyniri bölüştürmeyi öner.", 65, { un: 5, mutluluk: 4, mesaj: "Bölüştünüz; herkes bir dilim, peynir de gülmüş." }, { para: -3, mesaj: "Dilimler farklı çıktı; kavga başladı." }],
      ["Peynirle fotoğraf çektir.", 50, { un: 3, mutluluk: 3, mesaj: "Peynirli portren çarşıda asıldı." }, { un: -3, mesaj: "Peynir kokusu bir hafta çıkmadı." }],
      ["Peyniri sahibine 'bildir'.", 75, { un: 4, ahlak: 3, mesaj: "Sahibi çıktı; seni ödüllendirdi." }, { para: -2, mesaj: "Sahibi 'peynir kimsenin' dedi." }],
    ]),
  olay("sehir_ibadethane_ortak_2", OC, ["bina:ibadethane"], "din", "🕊️", "Güvercin Baskını",
    "İbadethanenin kubbesini güvercinler işgal etti; vaazlar kuş sesine karışıyor.", [
      ["Güvercinlere dua oku.", 50, { un: 4, mutluluk: 4, mesaj: "Güvercinler sustu; ayin huzurla geçti." }, { un: -3, mesaj: "Güvercinler 'amin' dedi; kahkaha koptu." }],
      ["Güvercin yemi sat.", 70, { para: 5, mutluluk: 2, mesaj: "Yem hızla tükendi; kuşlar da müşteri." }, { para: -3, mesaj: "Kuşlar yemi aldı, parayı vermedi." }],
      ["Kubbeye hayalet heykel yap.", 35, { un: 4, mutluluk: 3, mesaj: "Güvercinler 'hayaletten' kaçtı." }, { un: -4, mesaj: "Hayalet yağmurla yıkandı." }],
    ], { meslekler: ["Din Adamı"] }),
  olay("sehir_sur_kulesi_2", OC, ["bina:sur_kulesi"], "savas", "🔭", "Kuledeki Dürbün",
    "Nöbet kulesinde yeni bir dürbün var; nöbetçi 'yarım şehri görüyorum' diyor. Yarısı yanlış şehir.", [
      ["Dürbünle nöbet tut.", 60, { un: 4, mutluluk: 2, mesaj: "Uzaktaki kervanı ilk sen gördün; şehir hazırlandı." }, { saglik: -2, mesaj: "Dürbünü ters tuttun; her şey uzaktı." }],
      ["Dürbünle komşuyu izle.", 35, { mutluluk: 4, ahlak: -2, mesaj: "Komşunun çiçeklerini gördün; bahçesi güzelmiş." }, { un: -4, mesaj: "Komşu seni dürbünde fark etti." }],
      ["Dürbünü sat.", 40, { para: 6, ahlak: -3, mesaj: "Dürbün iyi paraya gitti; nöbetçi küsmüş." }, { un: -5, para: -3, mesaj: "Dürbün 'şehir malı' çıktı." }],
    ]),
  olay("sehir_han_ortak_2", OC, ["bina:han"], "ticaret", "🛏️", "Handa Tek Yatak",
    "Handa tek yatak kalmış; üç yolcu kapıda tartışıyor. Biri 'sırayla yatarız' diyor.", [
      ["Yatağı sırayla paylaştır.", 70, { un: 4, mutluluk: 4, mesaj: "Sıra tuttu; sabaha kadar kimse horlamadı. Neredeyse." }, { para: -2, mesaj: "Kimse kalkmadı; sıra bitmedi." }],
      ["Yatağı açık artırmaya çıkar.", 45, { para: 6, un: 2, mesaj: "Yatak iyi para etti; kazanan hemen uyudu." }, { un: -3, ahlak: -2, mesaj: "Yatak tavan kirişinden asılı bulundu." }],
      ["Kendi yatağını ver.", 75, { un: 5, ahlak: 4, saglik: -2, mesaj: "Yolcular teşekkür etti; sen yerde uyudun." }, { saglik: -3, mesaj: "Yolcu yatağını sandık sandı." }],
    ]),
  olay("sehir_cesme_ortak_2", OC, ["bina:cesme"], "saglik", "💦", "Çeşme Başında",
    "Çeşme başında herkes sıraya girmiş; bir çocuk 'su bana gülümsedi' diyor.", [
      ["Çocuğu dinle.", 85, { mutluluk: 4, un: 2, mesaj: "Su gerçekten parlıyormuş; çocuğa ödül verdin." }, { mutluluk: -1, mesaj: "Çocuk bir sürü hikâye anlattı." }],
      ["Kuyruğa su sat.", 45, { para: 6, un: -2, mesaj: "Kuyruk susuzdu; kova kova sattın." }, { para: -4, un: -4, mesaj: "Çeşme zaten bedava; seni kovdular." }],
      ["Çeşmeye dilek tut.", 70, { mutluluk: 4, mesaj: "Dilek tuttu... ya da tuttu sandın." }, { mutluluk: -2, mesaj: "Dilek komşunu çıkardı." }],
    ]),
  olay("sehir_okul_ortak_2", OC, ["bina:okul"], "sosyal", "✒️", "Kitaplık Kokusu",
    "Kitaplıkta eski bir kitap 'koku çıkarıyor'; öğrenciler bunun 'bilgi kokusu' olduğunu söylüyor.", [
      ["Kitabı oku.", 60, { un: 5, mutluluk: 2, mesaj: "Kitap eski bir tarifmiş; yemek yapmayı öğrendin." }, { saglik: -2, mesaj: "Kitap tozdan aksırttı; sayfalar yırtıldı." }],
      ["Kitabı kütüphaneciye göster.", 80, { un: 3, mesaj: "Kütüphaneci kitabı hemen tanıdı; teşekkür etti." }, { mutluluk: -1, mesaj: "Kütüphaneci 'sessiz!' diye fısıldadı." }],
      ["Kokuyu şişeleyip sat.", 35, { para: 6, mutluluk: 3, mesaj: "'Bilgi kokusu' şişeleri tükendi." }, { para: -4, un: -3, mesaj: "Şişeler 'peynir kokusu' çıktı." }],
    ]),
  olay("sehir_hamam_ortak_2", OC, ["bina:hamam"], "sosyal", "🧖", "Hamamda Fısıltı",
    "Hamamda biri 'şehirde bir sır var' diye fısıldadı. Buhar fısıltıyı hemen yaydı.", [
      ["Sırrı sor.", 55, { un: 3, mutluluk: 4, mesaj: "Sır bir tarifmiş; köpük kokusu çıktı." }, { un: -3, mesaj: "Sır 'senin hakkında' çıktı; kızardın." }],
      ["Sırrı saklayacağına yemin et.", 70, { un: 4, ahlak: 3, mesaj: "Yemin tuttu; hamam seni sevdi." }, { mutluluk: -2, mesaj: "Buharda yemin eridi." }],
      ["Sırrı bahşişle sat.", 40, { para: 6, ahlak: -3, mesaj: "Bahşiş yağdı; sırrın kime ait olduğu karıştı." }, { un: -5, mesaj: "Sır sahibi hamamda seni buldu." }],
    ]),
  olay("sehir_adliye_sd_2", SD, ["bina:adliye"], "siyaset", "📂", "Dosya Dağı",
    "Adliyede dosyalar öyle yüksek ki merdiven yerine tırmanılıyor. Biri 'dosya mı dağ mı?' diye soruyor.", [
      ["Dosyanı bul.", 50, { un: 3, mutluluk: 2, mesaj: "Dosyanı üç saatte buldun; kâğıt kokusu burnunda." }, { mutluluk: -3, mesaj: "Dosyanı bulduğunda ters çıktı." }],
      ["Dosyaları sırala.", 60, { un: 5, ahlak: 3, mesaj: "Sıralama yararlı oldu; adliye sana teşekkür etti." }, { saglik: -2, mesaj: "Sırtın tutuldu; dosyalar yine karıştı." }],
      ["Dağdan dosya kaydır.", 30, { mutluluk: 6, mesaj: "Kaymak güzeldi; kâtip kızdı ama güldü." }, { un: -4, para: -3, mesaj: "Dosyalar çöktü; hasar sana yazıldı." }],
    ]),
  olay("sehir_hal_borsa_sd_2", SD, ["bina:hal_borsa"], "ticaret", "🔔", "Borsa Zili",
    "Borsa zili çaldı; herkes aynı anda bağırıyor. Bir tüccar 'ben ne sattım?' diye soruyor.", [
      ["Sakin kal, bir tek mal sat.", 75, { para: 4, un: 2, mesaj: "Tek bir işlemle fiyat yükseldi; herkes şaşırdı." }, { para: -3, mesaj: "Mal ters gitti; kâr düştü." }],
      ["Herkes gibi bağır.", 45, { para: 5, mutluluk: 3, mesaj: "Bağırdıkça fiyat arttı; sesin kısıldı." }, { para: -6, saglik: -2, mesaj: "Bağırırken yanlış mal sattın." }],
      ["Zili sen çal.", 35, { un: 5, mutluluk: 3, mesaj: "Zilin ucunu tuttun; borsa seni alkışladı." }, { un: -4, mesaj: "Zil koptu; borsa kapatıldı." }],
    ]),
  olay("sehir_ibadethane_sd_2", SD, ["bina:ibadethane_s"], "din", "🎶", "Org Sesi",
    "İbadethanenin yeni org/ezan hoparlörü hep aynı notayı çalıyor. Komşular nota tahmin ediyor.", [
      ["Notayı değiştirt.", 60, { un: 4, mutluluk: 3, mesaj: "Yeni nota herkesi neşelendirdi; ayin güzeldi." }, { para: -3, mesaj: "Yeni nota eskisinden kötüydü." }],
      ["Notayı övmeye başla.", 50, { un: 3, mutluluk: 4, mesaj: "Herkes 'tek nota, çok kalp' dedi." }, { un: -3, mesaj: "Kimse seni ciddiye almadı." }],
      ["Pamukla kulak tıka.", 80, { mutluluk: 3, mesaj: "Sessiz ayin; ruhun dinlendi." }, { mutluluk: -1, mesaj: "Pamuk kulakta kaldı; üç gün duymadın." }],
    ], { meslekler: ["Din Adamı"] }),
  olay("sehir_karakol_sd_2", SD, ["bina:karakol"], "siyaset", "📋", "Zabıt Defteri",
    "Karakolda zabıt tutan memur 'olay yok' yazıyor; çünkü bir olayı yazacak kalem yok.", [
      ["Kalem getir.", 75, { un: 4, mutluluk: 3, para: -1, mesaj: "Kalem geldi; memur ilk kez gülümsedi." }, { para: -2, mesaj: "Kalem de yazmadı; mürekkep bitmiş." }],
      ["Olayı kendin yaz.", 45, { un: 5, ahlak: 2, mesaj: "Zabıt dolu çıktı; memur şaşırdı." }, { un: -3, mesaj: "Zabıt yanlış kişiye yazıldı." }],
      ["Memura hikâye anlat.", 70, { mutluluk: 4, un: 2, mesaj: "Hikâye zabıta girdi; herkes okudu." }, { un: -3, mesaj: "Hikâye uzadı; memur uyudu." }],
    ]),
  olay("sehir_istasyon_sd_2", SD, ["bina:istasyon"], "ticaret", "🧭", "İstasyon Saati",
    "İstasyon saati her gün farklı vakti gösteriyor; yolcular trenin ne zaman gideceğini tahmin ediyor.", [
      ["Kendi saatini kullan.", 65, { un: 3, mutluluk: 3, mesaj: "Kendi saatin doğru; treni yakaladın." }, { para: -3, mesaj: "Saatin geri kalmıştı; tren gitti." }],
      ["İstasyon müdürüne sor.", 70, { un: 4, mesaj: "Müdür 'yaklaşık' dedi; yaklaşık doğruydu." }, { mutluluk: -1, mesaj: "Müdür de bilmiyormuş." }],
      ["Saate 'doğru' yaz.", 40, { mutluluk: 4, un: 3, mesaj: "Yazılı saat herkesi ikna etti; tren geldi." }, { un: -4, mesaj: "Tren yazıya aldırmadı." }],
    ]),
  olay("sehir_su_sebekesi_sd_2", SD, ["bina:su_sebekesi"], "saglik", "🛁", "Musluk Sırası",
    "Yeni musluklar mahallede; herkes ilk kovayı doldurmak için sırada. Bir musluk müzik yapıyor.", [
      ["İlk sırada ol.", 50, { mutluluk: 4, saglik: 2, mesaj: "İlk suyu sen içtin; çok soğuktu." }, { mutluluk: -2, mesaj: "Musluk kuruydu; sıra başa döndü." }],
      ["Musluğa şarkı söyle.", 45, { mutluluk: 6, un: 2, mesaj: "Musluk eşlik etti; mahalle neşelendi." }, { un: -3, mesaj: "Musluk sustu; herkes güldü." }],
      ["Su sayacı taktır.", 65, { para: -3, un: 3, mesaj: "Sayaç tıkır tıkır sayıyor; su israfı bitti." }, { para: -5, mesaj: "Sayaç ters çalıştı; su veriyor." }],
    ]),
  olay("sehir_mektep_sd_2", SD, ["bina:mektep"], "sosyal", "📏", "Mektepte Ölçü",
    "Mektepte öğretmen 'cetvelle ölçülmeyen bilgi bilgi değildir' diyor. Çocuklar cetveli ısırıyor.", [
      ["Cetvelle yardım et.", 70, { un: 4, mutluluk: 3, mesaj: "Ölçüler tuttu; çocuklar 'metre' diye bağırdı." }, { mutluluk: -2, mesaj: "Cetvel kırıldı; ölçü kayboldu." }],
      ["Cetveli yenisiyle değiştir.", 65, { para: -3, un: 3, mesaj: "Yeni cetvel parladı; çocuklar dokunmaya korktu." }, { para: -4, mesaj: "Yeni cetvel eskisinden kısa çıktı." }],
      ["Cetvelden kılıç yap.", 30, { mutluluk: 6, un: -2, mesaj: "Çocuklar kılıç dövüşü yaptı; öğretmen bile güldü." }, { un: -4, saglik: -2, mesaj: "Kılıç kırıldı; kimse ölçemedi." }],
    ]),
  olay("sehir_baca_sd_2", SD, ["bina:baca"], "zanaat", "☁️", "Bacadaki Bulut",
    "Fabrika bacası kendi bulutunu üretiyor; bulut mahallede gezip herkesin çamaşırını kirletiyor.", [
      ["Çamaşır yıkama hizmeti aç.", 70, { para: 6, un: 2, mesaj: "Çamaşırlar temiz; müşteri çoktu." }, { para: -3, mesaj: "Bulut tekrar geldi; çamaşırlar yine karardı." }],
      ["Bulutla konuş.", 30, { mutluluk: 6, un: 2, mesaj: "Bulut 'özür' diye gürledi; bir süre sessizlik." }, { mutluluk: -3, mesaj: "Bulut yağmur yağdırdı; hepsi ıslandı." }],
      ["Bacaya yan baca yapmayı öner.", 55, { un: 5, para: -2, mesaj: "Yan baca bulutu yönlendirdi; hava iyileşti." }, { para: -5, mesaj: "Yan baca iki bulut çıkardı." }],
    ], { meslekler: ["Zanaatkâr"] }),

  // ───────────────────────── SARAYDAN İSTEKLER (Faz 9) ─────────────────────────
  olay("sehir_istek_tutuklama", OC, ["sehir_saray_istegi"], "siyaset", "🕯️", "Kâtibin Fısıltısı",
    "Saray kâtibi fısıldıyor: bir komşunu 'sebepsiz' tutuklayacaklar; tanıklık etmesen iyi olur.", [
      ["Gözünü yum, tanıklık etme.", 70, { saray_nufuzu_artis: 15, ahlak: -6, un: -2, mesaj: "Kâtip başını salladı; sarayda adın iyi anıldı." }, { saray_nufuzu_artis: 6, ahlak: -8, un: -4, mesaj: "Komşun sana baktı; sarayda adın yine geçti." }],
      ["Yarım ağızla bir şeyler söyle.", 65, { saray_nufuzu_artis: 8, ahlak: -3, mesaj: "Kâtip yarım gülümsedi; yarım nüfuz geldi." }, { saray_nufuzu_artis: 2, ahlak: -4, un: -2, mesaj: "İki taraf da memnun kalmadı." }],
      ["Kâtibi kapıdan çevir.", 80, { saray_nufuzu_artis: -4, ahlak: 3, un: 2, mesaj: "Kâtip yüzünü buruşturdu; vicdanın rahat." }, { saray_nufuzu_artis: -6, un: -2, mesaj: "Kâtip not aldı; saray bunu unutmayacak." }],
    ], { minRutbeSeviye: 2, agirlik: 6 }),
  olay("sehir_istek_memur", OC, ["sehir_saray_istegi"], "siyaset", "💰", "Memurun Boş Cebi",
    "Saray, vergi memurunun cebinin kuru olduğunu duymuş: 'Ona bir yardım et, adın not edilir.'", [
      ["Memurun cebini doldur.", 70, { saray_nufuzu_artis: 14, para: -9, ahlak: -3, suc_sinifi: "kucuk", mesaj: "Memur cebini yokladı; adın sarayda parladı." }, { saray_nufuzu_artis: 5, para: -10, ahlak: -5, un: -3, suc_sinifi: "orta", mesaj: "Kese kayboldu; ama bir şahit seni gördü." }],
      ["Küçük bir hediye ver.", 75, { saray_nufuzu_artis: 8, para: -4, ahlak: -1, mesaj: "Hediye kabul gördü; memur seni hatırlayacak." }, { saray_nufuzu_artis: 2, para: -5, mesaj: "Hediye 'az' bulundu; yine de not alındı." }],
      ["Memura 'olmaz' de.", 85, { saray_nufuzu_artis: -4, ahlak: 3, mesaj: "Memur dudak büktü; cebin de vicdanın da rahat." }, { saray_nufuzu_artis: -6, un: -2, mesaj: "Memur seni 'cimri' diye yaydı." }],
    ], { minRutbeSeviye: 2, agirlik: 6 }),
  olay("sehir_istek_elci", OC, ["sehir_saray_istegi"], "siyaset", "🎭", "Elçinin Önünde",
    "Yabancı elçi geliyor; saray, ondan bir şey koparmak için senden 'şahit' olmanı istiyor.", [
      ["Saray lehine yalan söyle.", 60, { saray_nufuzu_artis: 18, ahlak: -7, un: -3, suc_sinifi: "kucuk", mesaj: "Elçi inandı; saray seni baş tacı yaptı." }, { saray_nufuzu_artis: 5, ahlak: -8, un: -6, suc_sinifi: "orta", mesaj: "Elçi yalanı fark etti; rezil oldun." }],
      ["Doğruyu biraz süsle.", 70, { saray_nufuzu_artis: 9, ahlak: -3, mesaj: "Süslü doğru işe yaradı; saray memnun." }, { saray_nufuzu_artis: 3, ahlak: -4, un: -2, mesaj: "Süs fazla geldi; elçi kaşını kaldırdı." }],
      ["Şahitlikten çekil.", 85, { saray_nufuzu_artis: -4, ahlak: 3, un: 2, mesaj: "Elçi gitti; sen de kimseyi kandırmadın." }, { saray_nufuzu_artis: -6, un: -2, mesaj: "Saray 'güvenilmez' diye not düştü." }],
    ], { minRutbeSeviye: 2, agirlik: 6 }),
  olay("sehir_istek_borc", OC, ["sehir_saray_istegi"], "siyaset", "🎲", "Kralın Kumar Borcu",
    "Kral zar atarken kaybetmiş; saray 'borcu bir dost üstlense' diye ima ediyor. Gözler sende.", [
      ["Borcu sen öde.", 80, { saray_nufuzu_artis: 20, para: -12, un: 2, mesaj: "Kral kadeh kaldırdı; adın 'dost' diye anıldı." }, { saray_nufuzu_artis: 8, para: -12, un: -2, mesaj: "Borç ödendi; kral unuttu, saray unutmadı." }],
      ["Yarısını öde, yarısına söz ver.", 70, { saray_nufuzu_artis: 9, para: -6, mesaj: "Yarı borçla yarı nüfuz aldın." }, { saray_nufuzu_artis: 2, para: -6, un: -3, mesaj: "Söz sayılmadı; hâlâ borçlusun." }],
      ["Krala zarı bırakmayı öner.", 35, { saray_nufuzu_artis: 2, ahlak: 4, un: 3, mesaj: "Kral güldü; zarlar bir hafta saklandı." }, { saray_nufuzu_artis: -8, un: -4, mesaj: "Kral kızdı; saray sırtını döndü." }],
    ], { minRutbeSeviye: 2, agirlik: 6 }),
  olay("sehir_istek_dedikodu", OC, ["sehir_saray_istegi"], "siyaset", "🗣️", "Dedikodu Siparişi",
    "Saray, bir soylunun 'isyan planladığı' söylentisini yaymanı istiyor. Kanıt yok; şüphe ucuz.", [
      ["Söylentiyi yay.", 65, { saray_nufuzu_artis: 15, ahlak: -5, un: -4, suc_sinifi: "kucuk", mesaj: "Söylenti uçtu; sarayın gözdesi oldun." }, { saray_nufuzu_artis: 5, ahlak: -7, un: -6, suc_sinifi: "orta", mesaj: "Soylu seni buldu; herkes kıssayı öğrendi." }],
      ["Söylentiyi biraz yumuşat.", 70, { saray_nufuzu_artis: 8, ahlak: -2, mesaj: "Söylenti 'merak' oldu; saray yine de sevindi." }, { saray_nufuzu_artis: 2, ahlak: -3, un: -2, mesaj: "Kimse inanmadı; kimse memnun olmadı." }],
      ["Söylentiyi çürüt.", 75, { saray_nufuzu_artis: -4, ahlak: 4, un: 3, mesaj: "Soylu teşekkür etti; saray surat astı." }, { saray_nufuzu_artis: -6, un: -2, mesaj: "Saray 'fazla dürüst' diye yazdı." }],
    ], { minRutbeSeviye: 2, agirlik: 6 }),
  olay("sehir_istek_av", OC, ["sehir_saray_istegi"], "siyaset", "🏹", "Av Partisi",
    "Kral ava çıkıyor; saray 'kralın okunu sen vurmuş gibi davran' diyor. Geyik de gülüyor.", [
      ["Geyiği sen vurmuş gibi yap.", 65, { saray_nufuzu_artis: 14, un: -6, mutluluk: -2, mesaj: "Kral övündü; sarayda kahkahalar sende kaldı." }, { saray_nufuzu_artis: 5, un: -8, mutluluk: -3, mesaj: "Okun kendi ayağına saplandı; kral güldü." }],
      ["Kralın şerefine kadeh kaldır.", 75, { saray_nufuzu_artis: 8, para: -3, mesaj: "Kadeh kalktı; sarayda adın duyuldu." }, { saray_nufuzu_artis: 2, para: -4, mesaj: "Kadeh devrildi; kralın tacına şarap döküldü." }],
      ["Ava hiç katılma.", 85, { saray_nufuzu_artis: -4, mutluluk: 2, mesaj: "Evde kaldın; geyik de rahat uyudu." }, { saray_nufuzu_artis: -6, un: -2, mesaj: "Saray seni listede boş gördü." }],
    ], { minRutbeSeviye: 2, agirlik: 6 }),
  olay("sehir_istek_gazete", SD, ["sehir_saray_istegi"], "siyaset", "📰", "Gazete Siparişi",
    "Saray, gazetede lehine bir 'haber' yazılmasını istiyor; senden bir tanık sözü ve biraz süs bekliyor.", [
      ["Sipariş haberi yaz.", 65, { saray_nufuzu_artis: 15, ahlak: -5, un: -4, suc_sinifi: "kucuk", mesaj: "Haber manşet oldu; saray seni tanıdı." }, { saray_nufuzu_artis: 5, ahlak: -7, un: -6, suc_sinifi: "orta", mesaj: "Haberin yalan olduğu ortaya çıktı." }],
      ["Haberi kısa tut.", 75, { saray_nufuzu_artis: 8, ahlak: -2, mesaj: "Kısa haber yine de iş gördü." }, { saray_nufuzu_artis: 2, un: -2, mesaj: "Haber köşede kaldı; kimse okumadı." }],
      ["Haberi yayınlama.", 80, { saray_nufuzu_artis: -4, ahlak: 3, un: 2, mesaj: "Mürekkep kurudu; vicdanın rahat." }, { saray_nufuzu_artis: -6, un: -2, mesaj: "Saray kalemini bir kenara not etti." }],
    ], { minRutbeSeviye: 2, agirlik: 6 }),
  olay("sehir_istek_ihale", SD, ["sehir_saray_istegi"], "siyaset", "🏗️", "Kuzenin İhalesi",
    "Saray, yeni bir yol ihalesini 'sarayın kuzeni'ne vermeni istiyor. Kuzenin elinde tek kürek var.", [
      ["İhaleyi kuzene ver.", 65, { saray_nufuzu_artis: 17, para: -7, ahlak: -6, suc_sinifi: "kucuk", mesaj: "Kuzen kürek salladı; saray seni sevdi." }, { saray_nufuzu_artis: 5, para: -9, ahlak: -7, un: -4, suc_sinifi: "orta", mesaj: "Yol çukur çıktı; suç sana yazıldı." }],
      ["Kuzeni ortak yap.", 70, { saray_nufuzu_artis: 9, para: -4, ahlak: -2, mesaj: "Ortaklık tuttu; saray dengeli bir sevinç duydu." }, { saray_nufuzu_artis: 2, para: -5, mesaj: "Kuzen ortaklığı yarıda bıraktı." }],
      ["İhaleyi açık artırmaya çıkar.", 80, { saray_nufuzu_artis: -4, un: 3, ahlak: 3, mesaj: "Artırma temiz geçti; saray kaşlarını çattı." }, { saray_nufuzu_artis: -6, un: -2, mesaj: "Artırma kızıştı; kimse memnun değil." }],
    ], { minRutbeSeviye: 2, agirlik: 6 }),
  olay("sehir_istek_grev", SD, ["sehir_saray_istegi"], "siyaset", "✊", "Grev Kırıcılar",
    "Fabrikada grev var; saray 'birkaç adam bulup işi bitirmeni' istiyor. Adamlar pahalı, grevciler kızgın.", [
      ["Adam topla, grevi kır.", 60, { saray_nufuzu_artis: 18, para: -8, ahlak: -5, un: -3, suc_sinifi: "kucuk", mesaj: "Grev dağıldı; saray 'değerli' dedi." }, { saray_nufuzu_artis: 5, para: -9, ahlak: -7, un: -6, suc_sinifi: "orta", mesaj: "Kavga çıktı; yaralılar senin hesabına yazıldı." }],
      ["Arabulucu ol.", 65, { saray_nufuzu_artis: 8, un: 3, ahlak: 1, mesaj: "İki taraf da yarım anlaştı; saray kısmen memnun." }, { saray_nufuzu_artis: 0, para: -3, mesaj: "Arabuluculuk uzadı; kimse bir şey kazanmadı." }],
      ["Saray'a 'karışmam' de.", 85, { saray_nufuzu_artis: -4, ahlak: 3, un: 2, mesaj: "Grevciler seni hatırlayacak; saray da." }, { saray_nufuzu_artis: -6, un: -2, mesaj: "Hem saray hem fabrika sana soğudu." }],
    ], { minRutbeSeviye: 2, agirlik: 6 }),
  olay("sehir_istek_bakan", SD, ["sehir_saray_istegi"], "siyaset", "🧾", "Bakanın Borcu",
    "Bir bakanın alacaklıları kapıda; saray 'dost' olarak borcu senin üstlenmeni ima ediyor.", [
      ["Borcu üstlen.", 80, { saray_nufuzu_artis: 20, para: -11, un: 2, mesaj: "Bakan sana teşekkür etti; sarayda kapılar açıldı." }, { saray_nufuzu_artis: 8, para: -12, un: -2, mesaj: "Borç büyüdü; bakan görevden alındı." }],
      ["Borcu taksitlendir.", 70, { saray_nufuzu_artis: 9, para: -5, mesaj: "Taksit kabul edildi; saray 'akıllı' dedi." }, { saray_nufuzu_artis: 2, para: -6, mesaj: "Alacaklılar taksiti reddetti." }],
      ["Bakana 'kendi çöz' de.", 80, { saray_nufuzu_artis: -4, ahlak: 2, mesaj: "Bakan surat astı; cebin korundu." }, { saray_nufuzu_artis: -6, un: -2, mesaj: "Bakan seni 'cimri' diye yaydı." }],
    ], { minRutbeSeviye: 2, agirlik: 6 }),
  olay("sehir_istek_denetim", SD, ["sehir_saray_istegi"], "siyaset", "🔍", "Denetimi Unutmak",
    "Saray bir fabrikanın denetimini 'unutmanı' istiyor; sahibi sarayın eski dostu. Baca yine tütüyor.", [
      ["Denetimi unut.", 70, { saray_nufuzu_artis: 14, ahlak: -6, un: -3, suc_sinifi: "kucuk", mesaj: "Denetim hiç olmadı; saray sana minnettar." }, { saray_nufuzu_artis: 5, ahlak: -7, un: -5, suc_sinifi: "orta", mesaj: "Bir işçi şikâyet etti; isim sende kaldı." }],
      ["Denetimi erteleyip not düş.", 75, { saray_nufuzu_artis: 6, ahlak: -2, mesaj: "Ertelendi; saray biraz sevindi." }, { saray_nufuzu_artis: 2, ahlak: -3, mesaj: "Defter karıştı; kimse hatırlamadı." }],
      ["Denetimi yap.", 80, { saray_nufuzu_artis: -4, ahlak: 4, un: 3, mesaj: "Fabrika cezalandı; saray yüzünü ekşitti." }, { saray_nufuzu_artis: -6, un: -2, mesaj: "Sahibi seni sarayda şikâyet etti." }],
    ], { minRutbeSeviye: 2, agirlik: 6 }),
  olay("sehir_istek_balo", SD, ["sehir_saray_istegi"], "siyaset", "🎩", "Saray Balosu",
    "Saray balo veriyor; sponsor aranıyor. Sponsorun şapkası komik, faturası daha komik.", [
      ["Baloya sponsor ol.", 75, { saray_nufuzu_artis: 15, para: -10, un: -4, mesaj: "Şapkanla herkes güldü; saray seni yazdı." }, { saray_nufuzu_artis: 6, para: -11, un: -5, mesaj: "Fatura şapkadan büyük çıktı; yine de alkışlandın." }],
      ["Yarım sponsor ol.", 70, { saray_nufuzu_artis: 8, para: -5, mesaj: "Yarım sponsorluk yarım teşekkür getirdi." }, { saray_nufuzu_artis: 2, para: -6, mesaj: "Salon boş kaldı; zarar sende." }],
      ["Davetiyeyi geri gönder.", 85, { saray_nufuzu_artis: -4, mutluluk: 2, mesaj: "Balo sensiz çaldı; evde dinlendin." }, { saray_nufuzu_artis: -6, un: -2, mesaj: "Saray 'ev kuşu' diye yazdı." }],
    ], { minRutbeSeviye: 2, agirlik: 6 }),
  olay("sehir_istek_basvuru", OC, ["sehir_saray_istegi"], "siyaset", "📜", "Sarayın Dileği",
    "Saray, bir soylunun arazisine el koymak için senden 'resmî bir mektup' bekliyor. Mektup sahte olacak.", [
      ["Mektubu yaz, imzala.", 60, { saray_nufuzu_artis: 18, ahlak: -7, un: -3, suc_sinifi: "kucuk", mesaj: "Mektup işe yaradı; saray seni baş köşeye koydu." }, { saray_nufuzu_artis: 5, ahlak: -8, un: -6, suc_sinifi: "orta", mesaj: "Sahtelik fark edildi; imzan sende kaldı." }],
      ["Mektubu yaz, imzalama.", 70, { saray_nufuzu_artis: 8, ahlak: -3, mesaj: "İmzasız mektup yine de iş gördü." }, { saray_nufuzu_artis: 2, ahlak: -4, mesaj: "Mektup 'geçersiz' sayıldı." }],
      ["Mektubu yırt.", 80, { saray_nufuzu_artis: -4, ahlak: 4, un: 3, mesaj: "Parçalar rüzgârda uçtu; vicdanın temiz." }, { saray_nufuzu_artis: -6, un: -2, mesaj: "Saray kâğıt parçalarını topladı; sinirliydi." }],
    ], { minRutbeSeviye: 2, agirlik: 6 }),
  olay("sehir_istek_hazine", OC, ["sehir_saray_istegi"], "siyaset", "🏦", "Hazinenin Açığı",
    "Hazinede bir açık var; saray 'gönüllü bir bağış' yağdırmanı bekliyor. Gönüllü kelimesinin altı çizili.", [
      ["Gönüllü bağış yap.", 80, { saray_nufuzu_artis: 17, para: -10, un: 2, mesaj: "Hazine nefes aldı; sarayda adın okundu." }, { saray_nufuzu_artis: 6, para: -11, mesaj: "Bağış yutuldu; teşekkür yarım geldi." }],
      ["Eşya bağışla.", 70, { saray_nufuzu_artis: 8, para: -4, mesaj: "Eşya sayıldı; saray hafifçe gülümsedi." }, { saray_nufuzu_artis: 2, para: -5, un: -2, mesaj: "Eşya 'çürük' bulundu." }],
      ["Bağışı reddet.", 80, { saray_nufuzu_artis: -4, ahlak: 2, mesaj: "Kesen sağlam; saray kaşını kaldırdı." }, { saray_nufuzu_artis: -6, un: -2, mesaj: "Saray bunu 'inatçılık' diye yazdı." }],
    ], { minRutbeSeviye: 2, agirlik: 6 }),
  olay("sehir_istek_oy", SD, ["sehir_saray_istegi"], "siyaset", "🗳️", "Seçim Mesaisi",
    "Seçim yaklaşıyor; saray, mahallenden kendi adayına oy toplamanı istiyor. Mahalle ise kendi derdinde.", [
      ["Oyları satın al.", 65, { saray_nufuzu_artis: 17, para: -9, ahlak: -6, suc_sinifi: "kucuk", mesaj: "Sandık doldu; saray seni baş tacı etti." }, { saray_nufuzu_artis: 5, para: -10, ahlak: -7, un: -5, suc_sinifi: "orta", mesaj: "Bir oy pusulası 'fiyat' etiketiyle çıktı." }],
      ["Mahalle toplantısı düzenle.", 70, { saray_nufuzu_artis: 8, para: -3, un: 2, mesaj: "Toplantıda çorba iyiydi; oylar yarı yarıya." }, { saray_nufuzu_artis: 2, para: -4, mesaj: "Toplantıda tartışma çıktı; kimse oy vermedi." }],
      ["Tarafsız kal.", 85, { saray_nufuzu_artis: -4, ahlak: 3, mesaj: "Oy kullandın, kimseye söylemedin." }, { saray_nufuzu_artis: -6, un: -2, mesaj: "Saray 'tarafsızlık' kelimesini sevmedi." }],
    ], { minRutbeSeviye: 2, agirlik: 6 }),
  olay("sehir_istek_hisse", SD, ["sehir_saray_istegi"], "siyaset", "📈", "Sarayın Hissesi",
    "Sarayın dostunun şirketi hisse satıyor; saray, senin de 'ilk alanlar' arasına girmeni önemsiyor.", [
      ["Hisseyi hemen al.", 70, { saray_nufuzu_artis: 15, para: -10, ahlak: -2, mesaj: "Hisse parladı; saray adını deftere yazdı." }, { saray_nufuzu_artis: 6, para: -11, un: -2, mesaj: "Hisse çöktü; saray yine de 'dost' dedi." }],
      ["Az bir miktar al.", 75, { saray_nufuzu_artis: 8, para: -4, mesaj: "Küçük hisse küçük bir teşekkür getirdi." }, { saray_nufuzu_artis: 2, para: -5, mesaj: "Hisse 'sembolik' bulundu." }],
      ["Hisseyi reddet.", 85, { saray_nufuzu_artis: -4, ahlak: 2, mesaj: "Kesen sağlam; kapı hafifçe kapandı." }, { saray_nufuzu_artis: -6, un: -2, mesaj: "Saray 'riskten kaçan' diye not aldı." }],
    ], { minRutbeSeviye: 2, agirlik: 6 }),
];
