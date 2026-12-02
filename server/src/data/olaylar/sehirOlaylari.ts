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
];
