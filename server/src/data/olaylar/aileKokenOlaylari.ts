import type { OlayTanimi } from "./types";
import type { SonucEtkisi, Kategori } from "../../types";

/**
 * Aile köken olayları (Faz 6, docs/referans/16-politika-bina-aile.md §55.10): 30 aile kökeninin her biri için 1 olay
 * (`aile:<etiket>` kapısı). 25-39 yaş; ~%75 şık komik/absürt; oyuncunun mesleğini etkiler (para, ün, kariyer puanı).
 * Mevcut `aile.ts` köken olaylarından ayrı, id öneki `aile_kok_`. Garanti: `gameEngine.aileKokenGarantisiSec`
 * (yaş 33+ hâlâ görülmediyse zorlanır). Metin sınırları: metin ≤110, şık ≤32, mesaj ≤55; mekanik sayı yazılmaz.
 * Her olay ömürde en çok bir kez çıkar (`gecmis_olaylar`).
 */

type Etki = SonucEtkisi & { mesaj: string };
/** [şık metni, başarı %, başarılı sonuç, başarısız sonuç, (ops.) şık kilidi: gerekli etiket] */
type Sec = [string, number, Etki, Etki, string?];

function olay(id: string, aileEtiketi: string, kategori: Kategori, gorsel: string, baslik: string, metin: string, secenekler: Sec[]): OlayTanimi {
  return {
    id,
    kategori,
    ton: "hafif",
    agirlik: 0.6,
    minYas: 25,
    maxYas: 39,
    gerekliEtiketler: [aileEtiketi],
    gorsel,
    baslik,
    metin,
    secenekler: secenekler.map(([m, sans, ok, kotu, kilit]) => ({
      metin: m,
      baseBasariSansi: sans,
      basariliSonuc: ok,
      basarisizSonuc: kotu,
      ...(kilit ? { gerekliEtiketler: [kilit], kilitAciklamasi: "Şehirde ilgili bina ayakta olmalı." } : {}),
    })),
  };
}

export const OLAY_AILE_KOKEN: OlayTanimi[] = [
  olay("aile_kok_ciftci", "aile:ciftci", "zanaat", "🌾", "Toprak Çağırıyor",
    "Ailenin tarlası ortağa kaldı. Amcan 'toprak seni bekler' diyor; horoz da tam ona katılıyor.", [
      ["Hasada elini ver.", 75, { para: 8, saglik: 2, kariyer_puani_artis: 1, mesaj: "Hasat bitti; ambar doldu, sırtın bayram etti." }, { para: -3, saglik: -3, mesaj: "Yağmur bastı; yarı ürünü sel aldı." }],
      ["Tarlayı kirala, şehre dön.", 65, { para: 6, un: 2, mesaj: "Kiracı düzgün çıktı; kira her yıl geliyor." }, { para: -5, un: -2, mesaj: "Kiracı hasadı alıp 'kuraklık' dedi." }],
      ["Tarlaya heykel dik, turist bekle.", 40, { para: 10, un: 4, mutluluk: 3, mesaj: "Korkuluğa kral dediler; yoldan geçen para bıraktı." }, { para: -6, un: -4, mesaj: "Korkuluğu kuşlar yedi; komşular güldü." }],
    ]),
  olay("aile_kok_asker", "aile:asker", "savas", "🎖️", "Dedenin Kılıcı",
    "Dedenin paslı kılıcı sandıktan çıktı. Akrabalar 'taşırsan miras, bırakırsan ayıp' diyor.", [
      ["Kılıcı kuşan, ocağı sürdür.", 70, { un: 6, kariyer_puani_artis: 2, mutluluk: 2, mesaj: "Kılıç parlatıldı; komutan bir an saygıyla baktı." }, { un: -3, saglik: -3, mesaj: "Kılıç kınından çıkmadı; herkes güldü." }],
      ["Müzeye bağışla.", 80, { para: 5, un: 4, mesaj: "Vitrine koydular; müdür sana çay ısmarladı." }, { para: -2, un: -2, mesaj: "Vitrin camı kırıldı; masrafı sana yazdılar." }],
      ["Kılıcı tavada kullan.", 45, { mutluluk: 6, para: 2, mesaj: "Yumurtalar harika oldu; dede mezarında güldü." }, { mutluluk: -3, un: -3, mesaj: "Aile 'saygısızlık' dedi; sofraya geçemedin." }],
    ]),
  olay("aile_kok_kole", "aile:kole", "sosyal", "⛓️", "Azat Kâğıdı",
    "Azat kâğıdını soran biri çıktı. Kâğıt kayıp, sen de 'ben özgür doğdum' demeye çalışıyorsun.", [
      ["Kâğıdı yeniden yazdır.", 70, { para: -4, un: 3, ahlak: 2, mesaj: "Kâtip yeniden yazdı; mühür sağlam, işin sağlam." }, { para: -6, un: -2, mesaj: "Kâtip eski mührü bulamadı; para gitti, kâğıt gelmedi." }],
      ["Tanık getir, doğru söyle.", 65, { un: 5, ahlak: 3, mesaj: "Komşular konuştu; kimse bir daha sormadı." }, { un: -3, mesaj: "Tanık 'sen kimsin ki' deyip çekildi." }],
      ["Kendine yeni bir soyadı uydur.", 40, { un: 4, mutluluk: 4, ahlak: -2, mesaj: "Yeni soyadın tuttu; 'Aslan' ağzında bal gibi." }, { un: -5, para: -3, mesaj: "Soyadın 'Kedi' çıktı; kasaba güldü." }],
    ]),
  olay("aile_kok_soylu", "aile:soylu", "sosyal", "🏰", "Gümüşler Rehinede",
    "Kesesi delik atalar gümüş takımı rehin vermiş. Rehinci 'senet senin adına' diyor.", [
      ["Senedi öde, onuru kurtar.", 70, { para: -9, un: 6, kariyer_puani_artis: 1, mesaj: "Gümüşler geri geldi; herkes yeni takımı konuştu." }, { para: -10, un: 1, mesaj: "Takım 'bakır' çıktı; bedeli yine sana yazıldı." }],
      ["Armayı sat, borcu kapat.", 60, { para: 8, un: -3, mesaj: "Zengin bir tüccar armanı astı; borç tamam." }, { para: 2, un: -6, mesaj: "Arma sahte sayıldı; soy ağacın tartışıldı." }],
      ["Rehinciyi baloya davet et.", 45, { para: 5, mutluluk: 4, un: 2, mesaj: "Rehinci eğlenceyi sevdi; borç 'unutuldu'." }, { para: -7, un: -3, mesaj: "Rehinci gümüş kaşığı da 'hatıra' diye aldı." }],
    ]),
  olay("aile_kok_sanatci", "aile:sanatci", "sosyal", "🎨", "Şiir Satış Günü",
    "Ailenin şiiri yine yayımlandı. Kimse okumadı ama biri 'bedava mı?' diye sordu.", [
      ["Şiiri pazarda bağır.", 60, { para: 5, un: 5, mutluluk: 3, mesaj: "Pazar şiire güldü ama hatır için aldı." }, { para: -2, un: -3, mesaj: "Pazar 'şiir nedir' diye sordu; çıktın." }],
      ["Şiiri reklâma çevir.", 65, { para: 7, ahlak: -1, mesaj: "Peynirci şiire 'kaymak gibi' yazdırdı; sattı." }, { para: -3, mesaj: "Peynir bayattı; şiir de onunla anıldı." }],
      ["Şiiri çeyiz yap, evlendir.", 35, { mutluluk: 6, un: 4, mesaj: "Şiir bir soylunun gönlünü fethetti." }, { mutluluk: -3, para: -4, mesaj: "Soylu şiiri okudu, sonra çeyizi geri istedi." }],
    ]),
  olay("aile_kok_fabrika_iscisi", "aile:isci", "zanaat", "🏭", "Düdük Erken Çaldı",
    "Fabrika düdüğü bu sabah erken çaldı. Herkes uyuyor; makineler de uyanmak üzere.", [
      ["Vardiyaya koş, ilk sen ol.", 70, { para: 6, un: 3, saglik: -2, kariyer_puani_artis: 1, mesaj: "Ustabaşı seni gördü; ek yevmiye çıktı." }, { saglik: -4, para: -2, mesaj: "Düdük yanlış çalmıştı; boş fabrikada kaldın." }],
      ["Dayanışma kur, düdüğe itiraz et.", 55, { un: 6, mutluluk: 3, mesaj: "İşçiler birleşti; düdük bir saat geç çalacak." }, { un: -4, para: -4, mesaj: "Patron düdüğü iki kat yüksek çaldırdı." }],
      ["Düdüğün tıkacını çal.", 40, { mutluluk: 6, suc_sinifi: "kucuk", mesaj: "Düdük çalmadı; fabrika öğlene dek uyudu." }, { un: -5, para: -5, suc_sinifi: "orta", mesaj: "Tıkaç sende bulundu; ceza yedin." }],
    ]),
  olay("aile_kok_tuccar", "aile:tuccar", "ticaret", "🧾", "Defter Kimde?",
    "Ailenin ticaret defteri ortadan kayboldu. Herkes 'ben görmedim' diyor ama defter kokuyor.", [
      ["Defteri bul, ortak ol.", 65, { para: 7, un: 4, kariyer_puani_artis: 2, mesaj: "Defter bulundu; borçlular listeye 'dostça' girdi." }, { para: -5, mesaj: "Defter bulundu ama sayfaları yenmişti." }],
      ["Yeni defter tut, eskiyi unut.", 75, { para: 3, un: 2, mesaj: "Temiz sayfa temiz kafa getirdi." }, { para: -3, mesaj: "Eski borçlular yeni deftere girmeyi reddetti." }],
      ["Defterin kayıp ilanını ver.", 50, { para: 4, un: 5, mutluluk: 3, mesaj: "İlan tuttu; defter 'bulundu' diye geri geldi." }, { para: -6, un: -2, mesaj: "İlanı okuyanlar defterin yerini satmaya kalktı." }],
    ]),
  olay("aile_kok_din_adami", "aile:din", "din", "🕯️", "Uzun Dua",
    "Ailenin duası bu yıl çok uzadı. Cemaat esniyor; çorba da soğuyor.", [
      ["Duayı kısalt, kalbi koru.", 75, { un: 4, mutluluk: 5, mesaj: "Cemaat sevindi; çorba sıcakken içildi." }, { un: -3, mesaj: "Kısaltma 'dindışı' sayıldı; kaşlar çatıldı." }],
      ["Duayı ilahiye çevir.", 60, { un: 6, para: 4, kariyer_puani_artis: 2, mesaj: "İlahi tuttu; cemaat sözleri ezberledi." }, { un: -4, mesaj: "İlahi fazla neşeli bulundu; sustular." }],
      ["Çorbayı duanın içine kat.", 40, { mutluluk: 7, un: 3, mesaj: "Çorba bereket sayıldı; herkes ikinci kâseyi istedi." }, { mutluluk: -3, un: -3, mesaj: "Çorba dökülünce 'işaret' dediler." }],
    ]),
  olay("aile_kok_zanaatkar", "aile:zanaatkar", "zanaat", "🔨", "Çekiç Miras",
    "Dedenin çekici kayboldu. Atölye 'çekiçsiz iş olmaz' diyor; komşunun çekici ise fazla parlak.", [
      ["Yeni çekiç döv, adını yaz.", 70, { para: 5, un: 4, kariyer_puani_artis: 1, mesaj: "Çekiç tuttu; usta 'bu soy devam eder' dedi." }, { para: -5, mesaj: "Çekiç ilk vuruşta eğildi; demirci güldü." }],
      ["Komşunun çekicini sorgula.", 45, { un: 3, ahlak: 2, mesaj: "Çekiç gerçekten dedenindi; komşu özür diledi." }, { un: -5, ahlak: -2, mesaj: "Komşu küstü; kasabanın yarısı ona katıldı." }],
      ["Çekicin ilanını davulla yap.", 55, { para: 3, mutluluk: 5, mesaj: "Çocuk çekici nehir kenarında buldu." }, { mutluluk: -2, para: -3, mesaj: "Davulcu da ücret istedi; çekiç yine yok." }],
    ]),
  olay("aile_kok_hekim", "aile:hekim", "din", "⚕️", "Sülük Sandığı",
    "Ailenin sülük sandığı açıldı. İçindeki sülükler 'iş saati bitti' der gibi bakıyor.", [
      ["Muayeneyi sürdür, kan al.", 70, { para: 6, un: 4, kariyer_puani_artis: 1, mesaj: "Hastalar iyileşti; sülükler tekrar sevildi." }, { para: -3, saglik: -3, mesaj: "Sülükler kaçıp hastanın yatağına girdi." }],
      ["Sülükleri emekli et.", 75, { mutluluk: 4, para: -2, mesaj: "Sülükler göletine döndü; herkes memnun." }, { mutluluk: -2, mesaj: "Hastalar 'kan almayan hekim' diye güvenmedi." }],
      ["Sülükleri eğit, gösteri yap.", 35, { para: 8, un: 5, mutluluk: 4, mesaj: "Sülükler sıraya girdi; pazar alkışladı." }, { para: -4, un: -4, mesaj: "Sülükler sahnede dağıldı; seyirci kaçtı." }],
    ]),
  olay("aile_kok_denizci", "aile:denizci", "ticaret", "⚓", "Karada Yalpa",
    "Karada yürürken hâlâ yalpalıyorsun. Hanın sahibi 'denizde böyle değildi' diye dalga geçiyor.", [
      ["Limana dön, gemiye bin.", 65, { para: 7, saglik: 2, kariyer_puani_artis: 1, mesaj: "Bir kaptan seni tanıdı; sefer payın hazır." }, { saglik: -4, para: -2, mesaj: "Gemi limanda battı; yalpan sürdü." }],
      ["Karada bir 'tekne' meyhanesi aç.", 50, { para: 6, un: 4, mutluluk: 3, mesaj: "Müşteriler yalpayarak girip çıkıyor; hasılat tamam." }, { para: -6, mesaj: "Meyhane yürüyüp gitti; kira borcu kaldı." }],
      ["Karada yelken aç, bakalım.", 35, { mutluluk: 6, un: 3, mesaj: "Rüzgâr esti; yarım köy arabanla gezdi." }, { para: -4, saglik: -3, mesaj: "Yelken sana çarptı; at bile utandı." }],
    ]),
  olay("aile_kok_madenci", "aile:madenci", "zanaat", "⛏️", "Köstebek Kuralı",
    "Ailenin 'yılda bir güneş' kuralı bu yıl bozuldu. Güneş çıktı; sen gözlerini kısıyorsun.", [
      ["Madene dön, kömür çıkar.", 70, { para: 8, saglik: -2, kariyer_puani_artis: 1, mesaj: "Damar zengin çıktı; el çabuk kazandı." }, { saglik: -5, para: -3, mesaj: "Tavan indi; sıkıştın ama çıktın." }],
      ["Güneş gözlüğü icat et.", 45, { para: 7, un: 5, mesaj: "Köstebek gözlüğü tuttu; tüccar sipariş verdi." }, { para: -5, un: -2, mesaj: "Gözlük çamurdan görünmedi; satılmadı." }],
      ["Kömüre peruk yap.", 35, { mutluluk: 6, para: 4, mesaj: "Siyah peruk moda oldu; soylular kuyrukta." }, { un: -4, mutluluk: -2, mesaj: "Peruklar leke bıraktı; müşteri küstü." }],
    ]),
  olay("aile_kok_kacakci", "aile:kacakci", "ticaret", "🧀", "Sadece Peynir",
    "Gümrük memuru 'içinde ne var?' diye soruyor. Ailenin cevabı hep aynıydı: 'sadece peynir'.", [
      ["'Sadece peynir' de, gülümse.", 55, { para: 9, suc_sinifi: "kucuk", mesaj: "Memur peyniri sevdi; mal geçti." }, { para: -9, un: -4, suc_sinifi: "orta", mesaj: "Peynirin içi açıldı; mal gitti, ceza geldi." }],
      ["Beyan et, vergisini öde.", 80, { para: 1, ahlak: 4, un: 3, mesaj: "Dürüst iş yaptın; memur şaşırdı." }, { para: -4, mesaj: "Vergi malın değerini geçti." }],
      ["Memura peynir hediye et.", 50, { para: 4, mutluluk: 3, suc_sinifi: "kucuk", mesaj: "Memur peynir yedi, torbayı gözden kaçırdı." }, { para: -6, suc_sinifi: "orta", mesaj: "Memur peynirden alerji kaptı; seni yazdı." }],
    ]),
  olay("aile_kok_tefeci", "aile:tefeci", "ticaret", "🪙", "Sevgi Faizi",
    "Teyzen sevgisini 'vadeli' gösterdi: borç verirken öpüyor, alırken ağlıyor.", [
      ["Borç ver, faizi sevgiyle al.", 65, { para: 8, ahlak: -3, kariyer_puani_artis: 1, mesaj: "Borçlular öpüşerek ödedi; kasa doldu." }, { para: -4, un: -3, mesaj: "Borçlu kaçtı; 'sevgi' de onunla gitti." }],
      ["Faizsiz borç ver, iyilik et.", 70, { un: 6, ahlak: 4, para: -2, mesaj: "Mahalle seni sevdi; çiçek bile aldılar." }, { para: -6, mesaj: "Borç hiç dönmedi; çiçekler de soldu." }],
      ["Defteri sevgi şiirine çevir.", 35, { mutluluk: 7, un: 4, mesaj: "Şiirli senet tuttu; herkes borcunu 'aşk' diye ödedi." }, { para: -4, un: -3, mesaj: "Şiiri kimse anlamadı; borçlar eridi." }],
    ]),
  olay("aile_kok_katip", "aile:katip", "ticaret", "🖋️", "İmza Kuyruğu",
    "Ailenin kâtiplik defteri tam doldu; herkes imza istiyor ama kimse okuyup anlamıyor.", [
      ["Hepsini imzala, ücret al.", 70, { para: 7, un: 3, kariyer_puani_artis: 1, mesaj: "İmzalar sırayla indi; elin yoruldu, kese doldu." }, { para: -4, saglik: -2, mesaj: "Bir imza yanlış yere denk geldi; borç çıktı." }],
      ["Okumadan imza atma.", 65, { un: 5, ahlak: 3, mesaj: "Sen okudun; hatalı kayıtlar bulundu." }, { un: -3, mesaj: "Kuyruk bıkıp başka kâtibe gitti." }],
      ["İmzanı süslü bir sanat yap.", 40, { para: 6, mutluluk: 5, mesaj: "İmzan 'eser' sayıldı; kopyaya bile para ödediler." }, { para: -5, un: -3, mesaj: "İmza öyle uzadı ki mürekkep bitti." }],
    ]),
  olay("aile_kok_cellat", "aile:cellat", "sosyal", "🪓", "Bayram Çorbası",
    "Komşular bayramda çorba getirdi. Sana değil, baltaya... 'bir kolaylık' diye fısıldıyorlar.", [
      ["Çorbayı al, söz verme.", 70, { mutluluk: 5, un: 3, mesaj: "Çorba lezzetliydi; kimse kırılmadı." }, { mutluluk: -2, para: -2, mesaj: "Çorba tuzluydu; 'imâ' diye kaldı." }],
      ["Mesleği bırak, meyhaneci ol.", 55, { para: 4, un: 4, ahlak: 3, kariyer_puani_artis: 1, mesaj: "Meyhane tuttu; 'kafa kesen' artık 'kafa dinleten'." }, { para: -6, mesaj: "Meyhane kapısına kimse uğramadı." }],
      ["Balta işine tarife çıkar.", 40, { para: 9, ahlak: -3, suc_sinifi: "kucuk", mesaj: "Tarife tuttu; mahalle sessizce uydu." }, { para: -6, un: -5, suc_sinifi: "orta", mesaj: "Tarife duvardan indirildi; ceza yağdı." }],
    ]),
  olay("aile_kok_saray_hizmetkari", "aile:saray", "sosyal", "👂", "Duvarın Kulağı",
    "Kapı arkasından bir sır duydun. Sarayın en büyük sırrı artık mutfak mum kokusuna karıştı.", [
      ["Sırrı kendine sakla.", 75, { un: 4, ahlak: 3, mesaj: "Sır sende kaldı; bir gün işine yarayacak." }, { un: -2, mesaj: "Sır karnında yanık gibi kaldı; huzur kaçtı." }],
      ["Sırrı pazarda fısılda.", 50, { para: 8, un: -2, ahlak: -3, mesaj: "Fısıltı yayıldı; kese para doldu." }, { para: -5, un: -5, mesaj: "Fısıltı duvara kulak çıktı; hizmetten kovuldun." }],
      ["Sırrı mektupla krala yolla.", 40, { un: 7, para: 4, kariyer_puani_artis: 1, mesaj: "Kral sırrı sevdi; sana 'sadık' dedi." }, { un: -6, para: -5, mesaj: "Mektup yanlış kapıya gitti; sen de peşinden." }],
    ]),
  olay("aile_kok_surgun", "aile:surgun", "sosyal", "🧳", "Valiz Açılıyor mu?",
    "Valizler yıllardır açılmamıştı. Bu yıl bir akraba 'artık yerleşelim' dedi; kimse inanmadı.", [
      ["Valizi aç, yerleş.", 65, { mutluluk: 6, un: 3, para: -3, mesaj: "Çamaşırlar asıldı; kasaba seni 'yerli' saydı." }, { mutluluk: -3, para: -4, mesaj: "Valiz açılınca 'yeni sürgün' haberi geldi." }],
      ["Hazır kal, yola çık.", 60, { para: 6, un: 3, kariyer_puani_artis: 1, mesaj: "Yeni şehirde yeni işin başladı." }, { para: -5, saglik: -2, mesaj: "Yeni şehir de seni sürdü; valiz yine hazır." }],
      ["Valizi satıp çadır kur.", 35, { para: 4, mutluluk: 5, mesaj: "Çadır turist çekti; sürgün tarzı 'moda' oldu." }, { para: -4, saglik: -3, mesaj: "Çadır rüzgârla uçtu; valiz de satılmıştı." }],
    ]),
  olay("aile_kok_sovalye", "aile:sovalye", "savas", "🛡️", "Zırh Dar Geldi",
    "Ailenin zırhı bu yıl dar geldi. Zırhçı 'zırh küçülmedi, sen büyüdün' diyor.", [
      ["Zırhı yeniden dövdür.", 70, { para: -6, un: 5, kariyer_puani_artis: 2, mesaj: "Zırh oturdu; at bile sana saygı duydu." }, { para: -8, un: 1, mesaj: "Zırhçı kolu yanlış yere koydu." }],
      ["Diyete gir, zırha sığ.", 55, { saglik: 3, mutluluk: -1, un: 3, mesaj: "Üç ay çorbayla geçti; zırh oturdu." }, { saglik: -3, mutluluk: -3, mesaj: "Diyet şövalyeyi güçsüz yaptı; kılıç düştü." }],
      ["Zırhı sandalye yap, otur.", 35, { mutluluk: 6, un: 2, mesaj: "Zırhlı sandalye misafirleri büyüledi." }, { un: -4, mutluluk: -2, mesaj: "Sandalye çöktü; aile gülmekten ağladı." }],
    ]),
  olay("aile_kok_haci", "aile:haci", "din", "🐪", "Yolu Kim Biliyor?",
    "Aile bu yıl da hacca çıktı; yol üç yıl sürdü. Hâlâ nereye vardıkları konuşuluyor.", [
      ["Yola katıl, yolu öğren.", 65, { un: 6, mutluluk: 4, kariyer_puani_artis: 1, mesaj: "Haritaların hepsini öğrendin; rehber oldun." }, { saglik: -4, para: -4, mesaj: "Kervan başka yöne gitti; sen kaldın." }],
      ["Evde kal, yolu sen anlat.", 75, { para: 4, un: 4, mesaj: "Hikâyelerin sattı; yolun çoğu abartıydı." }, { un: -3, mesaj: "Anlattığın yer haritada yoktu; güldüler." }],
      ["Yol için pusula icat et.", 35, { para: 7, un: 5, mesaj: "Pusula kuzeyi gösterdi; aile ilk kez doğru yere vardı." }, { para: -4, mutluluk: -2, mesaj: "Pusula hep kuzeybatıyı gösterdi." }],
    ]),
  olay("aile_kok_soytari", "aile:soytari", "sosyal", "🃏", "Şaka Saray Önünde",
    "Ailen krallara şaka yapmayı meslek edindi. Bu yıl saray 'espri yasak' ilan etti.", [
      ["Yine de şaka yap.", 50, { un: 7, para: 4, mutluluk: 5, mesaj: "Kral kahkahayı tutamadı; sana ödül verdi." }, { un: -6, para: -5, mesaj: "Kral gülmedi; zindan senin odan oldu." }],
      ["Pantomim yap, yasağı dolaş.", 65, { un: 4, para: 3, kariyer_puani_artis: 1, mesaj: "Sessiz şaka tuttu; saray sessizce kıkırdadı." }, { un: -2, mutluluk: -2, mesaj: "Pantomim 'siyasi imâ' sayıldı." }],
      ["Yasağı şakaya çevir, afiş yap.", 35, { un: 6, mutluluk: 4, mesaj: "Afiş kasabayı güldürdü; yasak eridi." }, { un: -4, para: -4, mesaj: "Afişi okuyan olmadı; boyası kuruyup döküldü." }],
    ]),
  olay("aile_kok_muhendis", "aile:muhendis", "zanaat", "📐", "Köprünün İki Ucu",
    "Ailenin köprüsü iki yana da çıkmıyor. Belediye 'bir ucu bile bağlanmadı' diyor.", [
      ["Hesabı yeniden yap, ucu bağla.", 70, { para: 6, un: 5, kariyer_puani_artis: 2, mesaj: "Hesap tuttu; köprü bir yakaya değdi." }, { para: -5, un: -2, mesaj: "Hesap yanlış çıktı; köprü bu kez ortadan kırıldı." }],
      ["Köprüyü fuar eseri yap.", 50, { para: 5, un: 6, mutluluk: 3, mesaj: "Ziyaretçi köprüye bakmak için bilet aldı." }, { para: -4, un: -3, mesaj: "Fuarda köprü yağmurda yıkıldı." }],
      ["Köprünün altını balıkhane yap.", 35, { para: 7, mutluluk: 4, mesaj: "Balık altında, insan üstünde; herkes memnun." }, { para: -4, saglik: -2, mesaj: "Balık da köprü gibi iki yana çıkmadı." }],
    ]),
  olay("aile_kok_gazeteci", "aile:gazeteci", "sosyal", "📰", "Önce Haber, Sonra Doğrulama",
    "Gazetede bir haber çıktı; sonra olayın yaşanmadığı anlaşıldı. Aile 'doğrulama yarın' diyor.", [
      ["Düzeltme yayımla.", 75, { un: 4, ahlak: 4, para: -2, mesaj: "Okur 'dürüst gazete' dedi; abone sayısı arttı." }, { un: -3, para: -4, mesaj: "Düzeltme ilk habere göre fazla sıkıcı bulundu." }],
      ["Haberi 'yarı doğru' yap.", 50, { para: 6, un: 3, ahlak: -3, mesaj: "Okur 'yarım haber' sevdi; satış sürdü." }, { para: -5, un: -5, mesaj: "Yarı yanlış çıktı; iki taraf da kızdı." }],
      ["Başka haberle gündemi kaydır.", 45, { para: 4, mutluluk: 4, mesaj: "Yeni haber her şeyi unutturdu." }, { un: -4, para: -3, mesaj: "Yeni haber da yanlış çıktı; kuyruk uzadı." }],
    ]),
  olay("aile_kok_sirk_ailesi", "aile:sirk", "sosyal", "🎪", "Aslan Yine Kayıp",
    "Sirkin aslanı yine kaçtı. Halk 'bu kez nerede?' diye sorarken aslan ekmek sırasında bekliyor.", [
      ["Aslanı sırada bul, ödülle.", 60, { un: 6, mutluluk: 4, kariyer_puani_artis: 1, mesaj: "Aslan sakin döndü; seyirci alkışladı." }, { saglik: -4, para: -3, mesaj: "Aslan ödülü kaptı, yine kaçtı." }],
      ["Sirk yerine tiyatro aç.", 55, { para: 6, un: 4, mesaj: "Aslansız tiyatro tuttu; oyuncular rahat." }, { para: -5, un: -2, mesaj: "Seyirci 'aslanı nerede?' diye bağırdı." }],
      ["Aslan kaçışını gösteri yap.", 45, { para: 8, un: 5, mutluluk: 4, mesaj: "Her akşam 'aslan kaçıyor' gösterisine bilet satıldı." }, { para: -6, un: -4, mesaj: "Aslan bu kez gerçekten kaçtı; seyirci de." }],
    ]),
  olay("aile_kok_define_avcisi", "aile:define_avcisi", "ticaret", "🗺️", "Kazılan Kuyu",
    "Aile bir kazıda 'altın' buldu; çıkan şey komşunun kuyusu. Komşu kuyusunu geri istiyor.", [
      ["Kuyuyu iade et, özür dile.", 75, { un: 4, ahlak: 3, para: -2, mesaj: "Komşu yumuşadı; kuyunun suyundan ikram etti." }, { para: -5, mesaj: "Komşu kuyuyu aldı, çukuru sana bıraktı." }],
      ["Kuyuyu satın al, ortak ol.", 55, { para: 5, un: 3, kariyer_puani_artis: 1, mesaj: "Kuyunun suyu tuttu; mahalle sıraya girdi." }, { para: -7, mesaj: "Kuyu kurudu; ortaklık da." }],
      ["Haritayı komşuya sat.", 40, { para: 8, mutluluk: 3, ahlak: -2, mesaj: "Komşu haritayla başka kuyu kazdı; yine sen kazandın." }, { para: -4, un: -4, mesaj: "Harita ters çıktı; komşu seni kovaladı." }],
    ]),
  olay("aile_kok_falci", "aile:falci", "din", "🔮", "Hep Tutmayan Kehanet",
    "Falcı ailen 'yarın yağmur yağacak' dedi; ama yağmur dün yağmıştı. Müşteri parasını geri istiyor.", [
      ["Parayı iade et, falı sil.", 75, { un: 4, para: -4, mesaj: "Müşteri şaşırdı; bir daha geldi." }, { para: -6, mesaj: "Müşteri iadeyi 'geçmişe iade' sandı." }],
      ["Fala 'dünkü yağmur' de.", 50, { para: 5, un: 3, mutluluk: 3, mesaj: "Müşteri 'doğru' dedi; ücret yine alındı." }, { un: -5, para: -3, mesaj: "Müşteri 'dün yağdı' diye bağırdı." }],
      ["Falı cam küreye çevir, ucuza sat.", 45, { para: 6, un: 4, mesaj: "Cam küre tuttu; herkes yarını 'görüyor'." }, { para: -4, mesaj: "Cam küre çatladı; yarın yine karanlık." }],
    ]),
  olay("aile_kok_kumarbaz", "aile:kumarbaz", "ticaret", "🎲", "Tura Mı Yazı Mı?",
    "Akşam yemeği tura-yazı ile belirleniyor. Bu akşam 'yemek yok' çıktı; sen de bahse girdin.", [
      ["Parayı at, şansı dene.", 50, { para: 9, mutluluk: 4, mesaj: "Tura geldi; ikram sana yazıldı." }, { para: -8, mutluluk: -3, mesaj: "Yazı geldi; borca girdin." }],
      ["Zarı bırak, yemek yap.", 75, { mutluluk: 5, saglik: 2, para: -1, mesaj: "Yemek güzel oldu; evde ilk kez kimse bahse girmedi." }, { mutluluk: -2, mesaj: "Yemek yandı; kumar daha güvenliydi." }],
      ["Zarı 'kutsal' ilan et.", 40, { un: 5, para: 3, mutluluk: 4, mesaj: "Cemaat zarı kutsal sandı; kumar 'ayin' oldu." }, { un: -5, para: -4, mesaj: "Rahip zarı atınca 'şeytanın işi' dedi." }],
    ]),
  olay("aile_kok_tavuk_hirsizi", "aile:tavuk_hirsizi", "ticaret", "🐓", "Horozun Hatırası",
    "Köyün horozu seni tanıyor; her kümese girişinde bağırıyor. Köylüler 'tavuk hırsızı geldi' diyor.", [
      ["Horozla barış, ona yem ver.", 65, { un: 3, mutluluk: 4, ahlak: 3, mesaj: "Horoz sustu; köylüler şaşkın." }, { para: -3, un: -2, mesaj: "Horoz yemi yedi, sonra yine bağırdı." }],
      ["Tavuk işini bırak, yumurta sat.", 70, { para: 5, un: 4, kariyer_puani_artis: 1, mesaj: "Yumurta işi tuttu; 'dürüst esnaf' denildi." }, { para: -3, mesaj: "Yumurtaların yarısı çatladı." }],
      ["Horozu eğit, hırsızlık yaptır.", 35, { para: 8, mutluluk: 4, suc_sinifi: "kucuk", mesaj: "Horoz tavukları ikna etti; köy şaşırdı." }, { para: -7, un: -4, suc_sinifi: "orta", mesaj: "Horoz tavuklarla kaçtı; tavuk çiftliği senin değil." }],
    ]),
  olay("aile_kok_hamamci", "aile:hamamci", "sosyal", "♨️", "Buharda Sır",
    "Hamamda biri sırrını fısıldadı. Buhar fısıltıyı taşıdı; yarım kasaba duydu.", [
      ["Sırrı saklayacağına yemin et.", 75, { un: 5, ahlak: 4, mesaj: "Hamam 'güvenilir' diye ün saldı." }, { un: -3, mesaj: "Yemin buharda eridi; ses yine yayıldı." }],
      ["Sırrı bahşişle sat.", 50, { para: 8, un: -2, ahlak: -3, mesaj: "Bahşiş yağdı; sırrın kime yaradığı karıştı." }, { para: -4, un: -5, mesaj: "Sırrın sahibi öğrendi; hamamdan kovuldun." }],
      ["Dedikodu için ayrı oda aç.", 45, { para: 6, un: 4, mutluluk: 4, mesaj: "Dedikodu odası kuyruk oldu; ücret alındı." }, { para: -5, un: -3, mesaj: "Dedikodu odasında herkes herkesi anlattı; kavga çıktı." }],
      ["Hamamın yeni camekânını kullan.", 60, { para: 6, un: 5, mutluluk: 4, mesaj: "Şehir hamamı sırları 'kayıt altına' aldı; sen başmüşterisin." }, { para: -3, un: -3, mesaj: "Hamam yeni sırrı eski sırra karıştırdı." }, "bina:hamam"],
    ]),
  olay("aile_kok_yalanci_sahit", "aile:yalanci_sahit", "ticaret", "⚖️", "Şahidim Kimin?",
    "Mahkemede 'şahidim' dedin ama kimin adına şahit olduğun karıştı. Yargıç sana gözlerini kısıyor.", [
      ["Gerçeği anlat, yeminini bozma.", 65, { un: 5, ahlak: 5, para: -2, mesaj: "Yargıç şaşırdı; ömür boyu ilk kez doğruydun." }, { un: -3, para: -4, mesaj: "Doğru söyledin ama kimse inanmadı." }],
      ["Yine 'şahidim' de.", 50, { para: 9, ahlak: -4, suc_sinifi: "kucuk", mesaj: "Taraflar memnun; kese doldu." }, { para: -8, un: -5, suc_sinifi: "orta", mesaj: "İki taraf aynı gün seni çağırdı; yalan ortaya çıktı." }],
      ["Şahitlik bürosu aç.", 40, { para: 7, un: 4, kariyer_puani_artis: 1, mesaj: "Büro tuttu; herkes 'tanık' kiralıyor." }, { para: -6, un: -4, mesaj: "Büro iki kez aynı olayı iki şekilde anlattı." }],
      ["Mahkemeyi mührünle kullan.", 60, { un: 6, para: 5, mesaj: "Şehir mahkemesi şahitlerini listeledi; sen başa yazıldın." }, { un: -3, para: -4, mesaj: "Mahkeme listeyi yeniledi; adın düştü." }, "bina:mahkeme"],
    ]),
];
