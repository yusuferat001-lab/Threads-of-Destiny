import { Cag, Durum, Kategori } from "../types";

export interface AileTanimi {
  id: string;
  /** Aile mesleği: "Çiftçi", "Soylu", "Fabrika İşçisi"... */
  ad: string;
  agirlik: number;
  cag?: Cag;
  /** {bolge}, {meslek}, {yil} yer tutucuları desteklenir. */
  anlati: string;
  /** Bu aile mesleğini "sürdürmüş" sayılmak için oyuncunun seçmesi gereken meslek. */
  devamMeslegi?: string;
  /** Olay filtrelemesi için eklenen etiketler (aile:xxx dahil). */
  etiketler?: string[];

  para?: number;
  saglik?: number;
  un?: number;
  ahlak?: number;
  mutluluk?: number;
  maasCarpani?: number;
  durumlar?: Durum[];
  /** Ailenin kategorilere verdiği somut yatkınlık etkisi (oyuncuya gösterilir). */
  yatkinlikEtkisi?: Partial<Record<Kategori, number>>;
}

/**
 * 2026-09 denge turu: her ailenin etkisi artık ortak, dar bir bant içinde
 * tutuluyor (kullanıcı isteği — eskiden bazı aileler +80/-25 gibi aşırı
 * uçlarda dururken bazıları etkisizdi): para/ahlak/ün ~±20, sağlık ~±10
 * (2026-09 ikinci tur: taban sağlık 80→85→90 yükseldikçe eski ~±16 bandı
 * orantılı olarak ~×0.625 küçültülüp ±10'a sıkıştırıldı, işaretler/sıralama
 * korundu), mutluluk ~±12. HER aile artık mutluluğu da etkiler (eskiden
 * hiçbiri etkilemiyordu). Net etki hâlâ kabaca dengeli: bir alanda
 * kazandıran aile başka bir alanda mutlaka bedel öder.
 *
 * 2026-09 sonu (kullanıcı isteği — "her bir ailenin her mesleğe yatkınlığını
 * düzenle"): `yatkinlikEtkisi` artık HER ailede TAM 4 meslek kategorisini
 * (savas/ticaret/din/zanaat — bölgelerdeki aynı desen, §40) kapsıyor; eski
 * karışık siyaset/sosyal/saglik etkileri kaldırıldı. Sabit bir kademe: en
 * güçlü uyum **8** (`AILE_YATKINLIK_LIMIT` tavanı — `devamMeslegi` olan
 * ailelerde bu her zaman o mesleğin kategorisidir), ikincil **4**, üçüncül/
 * taban **2** (kullanıcının "baz puan" önerisi), en zayıf uyum **-3** (hafif
 * bir ceza — hiçbir aile bir meslekte tamamen "etkisiz" bırakılmadı).
 */
export const AILELER: AileTanimi[] = [
  {
    id: "ciftci",
    ad: "Çiftçi",
    agirlik: 1,
    anlati:
      "Ailen kuşaklardır {bolge} toprağını eker. Hasat kötü geçse de horoz yine şafakta öter.",
    etiketler: ["aile:ciftci", "toprak_bilgisi"],
    para: -15,
    saglik: 8,
    un: -8,
    ahlak: 8,
    mutluluk: 6,
    yatkinlikEtkisi: { zanaat: 8, din: 4, savas: 2, ticaret: -3 },
  },
  {
    id: "asker",
    ad: "Asker",
    agirlik: 1,
    anlati:
      "Baban da deden de {bolge} ordusunda görev yaptı; evde çorba bile rütbe sırasıyla dağıtılır.",
    devamMeslegi: "Asker",
    etiketler: ["aile:asker", "asker_soyu"],
    para: 5,
    saglik: 6,
    un: 10,
    ahlak: -12,
    mutluluk: -4,
    yatkinlikEtkisi: { savas: 8, zanaat: 4, din: 2, ticaret: -3 },
  },
  {
    id: "kole",
    ad: "Köle",
    agirlik: 1,
    cag: "Orta Çağ",
    anlati:
      "Ailen {bolge}'de bir efendiye bağlıydı; özgürlük belgen elinde, adını bu kez kendin seçtin.",
    etiketler: ["aile:kole", "azat_edilmis"],
    para: -20,
    saglik: -5,
    un: -15,
    ahlak: 15,
    mutluluk: -10,
    yatkinlikEtkisi: { zanaat: 8, ticaret: 4, din: 2, savas: -3 },
  },
  {
    id: "soylu",
    ad: "Kesesi Delik Soylu Ailesi",
    agirlik: 1,
    anlati:
      "Armalar ihtişamlı, kasa boş; atalar şatoyu bile \"geçici olarak\" rehine verdi.",
    etiketler: ["aile:soylu", "soylu_kani"],
    para: 20,
    saglik: -3,
    un: 15,
    ahlak: -15,
    mutluluk: -8,
    yatkinlikEtkisi: { ticaret: 8, savas: 4, din: 2, zanaat: -3 },
  },
  {
    id: "sanatci",
    ad: "Aç Ama Sanatçı Ailesi",
    agirlik: 1,
    anlati:
      "Ailen {bolge}'de şiir yazar, sonra akşam yemeği için o şiiri satmaya çalışır.",
    etiketler: ["aile:sanatci", "sanatci_kani"],
    para: -14,
    saglik: -2,
    un: 14,
    ahlak: 5,
    mutluluk: 8,
    yatkinlikEtkisi: { zanaat: 8, ticaret: 4, din: 2, savas: -3 },
  },
  {
    id: "fabrika_iscisi",
    ad: "Düdüğe Bağlı İşçi Ailesi",
    agirlik: 1,
    cag: "Sanayi Devrimi",
    anlati:
      "Ailenin saati fabrika düdüğüdür; yemek, uyku ve düğün hep düdükten sonra.",
    etiketler: ["aile:isci", "isci_dayanismasi"],
    para: -12,
    saglik: -9,
    un: -6,
    ahlak: 14,
    mutluluk: -6,
    durumlar: [{ id: "fabrika_ciger", ad: "Tozlu Ciğerler", tur: "kalici", yil_basi_saglik: -0.7 }],
    yatkinlikEtkisi: { zanaat: 8, savas: 4, din: 2, ticaret: -3 },
  },
  {
    id: "tuccar",
    ad: "Tüccar",
    agirlik: 1,
    anlati:
      "Ailen {bolge} çarşısında alıp satmaktan başka iş bilmez; beşiğin bile pazarlıkla alındı.",
    devamMeslegi: "Tüccar",
    etiketler: ["aile:tuccar", "tuccar_agi"],
    para: 20,
    saglik: -2,
    un: 12,
    ahlak: -14,
    mutluluk: 4,
    yatkinlikEtkisi: { ticaret: 8, zanaat: 4, savas: 2, din: -3 },
  },
  {
    id: "din_adami",
    ad: "Din Adamı",
    agirlik: 1,
    anlati:
      "Ailen {bolge} cemaatine hizmet eder; sofrada dua uzundur, çorba hep soğuk.",
    devamMeslegi: "Din Adamı",
    etiketler: ["aile:din", "dindar_aile"],
    para: -10,
    saglik: -2,
    un: 14,
    ahlak: 15,
    mutluluk: 6,
    yatkinlikEtkisi: { din: 8, ticaret: 4, zanaat: 2, savas: -3 },
  },
  {
    id: "zanaatkar",
    ad: "Zanaatkâr",
    agirlik: 1,
    cag: "Orta Çağ",
    devamMeslegi: "Zanaatkâr",
    anlati:
      "Ailen {bolge}'de nesillerdir tezgâh başında; dedenin çekici evin en kıymetli eşyası.",
    etiketler: ["aile:zanaatkar", "zanaat_bilgisi"],
    para: 12,
    saglik: 5,
    un: -8,
    ahlak: 6,
    mutluluk: 4,
    yatkinlikEtkisi: { zanaat: 8, ticaret: 4, din: 2, savas: -3 },
  },
  {
    id: "hekim",
    ad: "Hekim",
    agirlik: 1,
    cag: "Orta Çağ",
    anlati:
      "Ailen {bolge} halkını iyileştirir; evde kimse hasta olmaya cesaret edemez, kan alınır.",
    etiketler: ["aile:hekim", "sifa_bilgisi"],
    para: -14,
    saglik: 9,
    un: 8,
    ahlak: 6,
    mutluluk: -2,
    yatkinlikEtkisi: { zanaat: 8, din: 4, ticaret: 2, savas: -3 },
  },
  {
    id: "denizci",
    ad: "Karaya Basamayan Denizci Ailesi",
    agirlik: 1,
    cag: "Sanayi Devrimi",
    anlati:
      "Ailen karada da yalpalar; \"denizde böyle değildi\" evin deyimidir.",
    etiketler: ["aile:denizci", "liman_asinasi"],
    para: 12,
    saglik: 6,
    un: -4,
    ahlak: -14,
    mutluluk: -2,
    yatkinlikEtkisi: { ticaret: 8, savas: 4, zanaat: 2, din: -3 },
  },
  {
    id: "madenci",
    ad: "Köstebek Madenci Ailesi",
    agirlik: 1,
    cag: "Sanayi Devrimi",
    anlati:
      "Ailen güneşi yılda bir görür ve kamaşır; ama kömür kokusunu her yerde bulur.",
    etiketler: ["aile:madenci", "yeralti_bilgisi"],
    para: 18,
    saglik: -10,
    un: -6,
    ahlak: 10,
    mutluluk: -8,
    yatkinlikEtkisi: { zanaat: 8, savas: 4, ticaret: 2, din: -3 },
  },
  {
    id: "kacakci",
    ad: "Yalan Beyan Ailesi",
    agirlik: 1,
    anlati:
      "Ailen {bolge} gümrüğünden hep \"sadece peynir\" diyerek geçti; peynirin içini sorma.",
    etiketler: ["aile:kacakci", "karanlik_baglantilar"],
    para: 18,
    saglik: 3,
    un: -15,
    ahlak: -15,
    mutluluk: -6,
    yatkinlikEtkisi: { ticaret: 8, savas: 4, zanaat: 2, din: -3 },
  },
  {
    id: "tefeci",
    ad: "Faizi Sevgiyle Hesaplayan Aile",
    agirlik: 1,
    anlati:
      "Evde doğum günü hediyesi bile vadeli gelir; sevgi faizle büyür.",
    etiketler: ["aile:tefeci", "borc_agi"],
    para: 20,
    saglik: -1,
    un: -15,
    ahlak: -15,
    mutluluk: -10,
    yatkinlikEtkisi: { ticaret: 8, zanaat: 4, savas: 2, din: -3 },
  },
  {
    id: "katip",
    ad: "Mürekkep Lekeli Kâtip Ailesi",
    agirlik: 1,
    cag: "Sanayi Devrimi",
    anlati:
      "Ailen {bolge}'nin bütün yazısını tutar; kimse okumaz ama herkes imza ister.",
    etiketler: ["aile:katip", "okur_yazar"],
    para: -10,
    saglik: -6,
    un: 14,
    ahlak: 12,
    mutluluk: -4,
    yatkinlikEtkisi: { ticaret: 8, din: 4, zanaat: 2, savas: -3 },
  },
  {
    id: "cellat",
    ad: "Mesai Bitmeyen Cellat Ailesi",
    agirlik: 1,
    anlati:
      "Adınız duyulunca komşu selam vermez ama bayramda herkes çorba getirir. Nedense.",
    etiketler: ["aile:cellat", "korkulan_soyad"],
    para: 14,
    saglik: 4,
    un: -15,
    ahlak: -14,
    mutluluk: -10,
    yatkinlikEtkisi: { savas: 8, zanaat: 4, ticaret: 2, din: -3 },
  },
  {
    id: "saray_hizmetkari",
    ad: "Kapı Dinleyen Hizmetkâr Ailesi",
    agirlik: 1,
    anlati:
      "Sarayın her sırrını bilir, kimseye söylemezsiniz; yalnız pazarda, fısıltıyla.",
    etiketler: ["aile:saray", "saray_asinasi"],
    para: 6,
    saglik: -2,
    un: 14,
    ahlak: -10,
    mutluluk: -2,
    yatkinlikEtkisi: { ticaret: 8, zanaat: 4, din: 2, savas: -3 },
  },
  {
    id: "surgun",
    ad: "Valizi Hazır Sürgün Ailesi",
    agirlik: 1,
    anlati:
      "{bolge}'ye sürülerek geldiniz ve valizleri hiç açmadınız; bir sonraki sürgün yakın.",
    etiketler: ["aile:surgun", "yabanci_sayilir"],
    para: -12,
    saglik: 4,
    un: -15,
    ahlak: 14,
    mutluluk: -8,
    yatkinlikEtkisi: { savas: 8, zanaat: 4, ticaret: 2, din: -3 },
  },
  // --- Orta Çağ'a özel aileler ---
  {
    id: "sovalye",
    ad: "Şövalye",
    agirlik: 1,
    cag: "Orta Çağ",
    anlati:
      "Ailen {bolge}'de zırh taşır; atın yemi ailenin yemeğinden pahalı.",
    devamMeslegi: "Asker",
    etiketler: ["aile:sovalye", "sovalye_kani"],
    para: 10,
    saglik: 4,
    un: 15,
    ahlak: 10,
    mutluluk: -4,
    yatkinlikEtkisi: { savas: 8, din: 4, ticaret: 2, zanaat: -3 },
  },
  {
    id: "haci",
    ad: "Yolda Kaybolan Hacı Ailesi",
    agirlik: 1,
    cag: "Orta Çağ",
    anlati:
      "Ailen hacca gitti, yol üç yıl sürdü; en çok yolu anlatır.",
    etiketler: ["aile:haci", "yol_bilgisi"],
    para: -12,
    saglik: -2,
    un: 6,
    ahlak: 14,
    mutluluk: 6,
    yatkinlikEtkisi: { din: 8, ticaret: 4, zanaat: 2, savas: -3 },
  },
  {
    id: "soytari",
    ad: "Krala Dil Çıkaran Soytarı Ailesi",
    agirlik: 1,
    cag: "Orta Çağ",
    anlati:
      "Ailen krallara şaka yapmayı meslek edindi; çoğu hâlâ başı yerinde.",
    etiketler: ["aile:soytari", "kahkaha_ustasi"],
    para: -14,
    saglik: 3,
    un: -6,
    ahlak: 6,
    mutluluk: 10,
    yatkinlikEtkisi: { ticaret: 8, zanaat: 4, savas: 2, din: -3 },
  },
  // --- Sanayi Devrimi'ne özel aileler ---
  {
    id: "muhendis",
    ad: "Çizimi Patlayan Mühendis Ailesi",
    agirlik: 1,
    cag: "Sanayi Devrimi",
    devamMeslegi: "Zanaatkâr",
    anlati:
      "Ailen her şeyi \"daha verimli\" yapar; son köprü de bu yüzden iki yana çıkmaz.",
    etiketler: ["aile:muhendis", "teknik_bilgi"],
    para: 16,
    saglik: -4,
    un: 8,
    ahlak: 6,
    mutluluk: 2,
    yatkinlikEtkisi: { zanaat: 8, ticaret: 4, din: 2, savas: -3 },
  },
  {
    id: "gazeteci",
    ad: "Dedikodu Gazetesi Ailesi",
    agirlik: 1,
    cag: "Sanayi Devrimi",
    anlati:
      "Ailen önce haberi yazar, sonra olup olmadığına bakar; doğrulama ertesi gün gelir.",
    etiketler: ["aile:gazeteci", "haber_agi"],
    para: -12,
    saglik: -2,
    un: 15,
    ahlak: 8,
    mutluluk: 2,
    yatkinlikEtkisi: { ticaret: 8, zanaat: 4, savas: 2, din: -3 },
  },
  {
    id: "sirk_ailesi",
    ad: "Aslan Kaçıran Sirk Ailesi",
    agirlik: 1,
    cag: "Sanayi Devrimi",
    anlati:
      "Ailen sirkte doğdu, aslan çoktan kaçtı; alkış hâlâ kulaklarında.",
    etiketler: ["aile:sirk", "gosteri_ustasi"],
    para: -16,
    saglik: 8,
    un: 12,
    ahlak: -6,
    mutluluk: 10,
    yatkinlikEtkisi: { zanaat: 8, ticaret: 4, din: 2, savas: -3 },
  },
  // --- Her iki çağda da görülebilen komik/absürt aileler ---
  {
    id: "define_avcisi",
    ad: "Haritası Ters Define Avcısı Ailesi",
    agirlik: 1,
    anlati:
      "{bolge}'de her çukurda altın arar, tek bulduğu komşunun kuyusudur.",
    etiketler: ["aile:define_avcisi", "hazine_avcisi"],
    para: -18,
    saglik: -2,
    un: -8,
    ahlak: 4,
    mutluluk: 6,
    yatkinlikEtkisi: { savas: 8, zanaat: 4, din: 2, ticaret: -3 },
  },
  {
    id: "falci",
    ad: "Hep Tutmayan Falcı Ailesi",
    agirlik: 1,
    anlati:
      "Ailen geleceği bilir; yarın ne olacağını hep dünden söyler.",
    etiketler: ["aile:falci", "kehanet_ailesi"],
    para: -10,
    saglik: 3,
    un: -4,
    ahlak: -6,
    mutluluk: 4,
    yatkinlikEtkisi: { ticaret: 8, zanaat: 4, savas: 2, din: -3 },
  },
  {
    id: "kumarbaz",
    ad: "Zarı Yanlış Atan Aile",
    agirlik: 1,
    anlati:
      "Servetini zarla kazandı, zarla yitirdi; evde sofra bile tura-yazı ile kurulur.",
    etiketler: ["aile:kumarbaz", "zar_kani"],
    para: -16,
    saglik: 3,
    un: -10,
    ahlak: -12,
    mutluluk: -6,
    yatkinlikEtkisi: { ticaret: 8, savas: 4, zanaat: 2, din: -3 },
  },
  {
    id: "tavuk_hirsizi",
    ad: "Tavuk Hırsızı Ailesi",
    agirlik: 1,
    anlati:
      "Ailen {bolge} kümesleri için bir efsanedir; horozlar bile adını bilir.",
    etiketler: ["aile:tavuk_hirsizi", "kumes_ustasi"],
    para: 8,
    saglik: 3,
    un: -14,
    ahlak: -8,
    mutluluk: 6,
    yatkinlikEtkisi: { ticaret: 8, savas: 4, zanaat: 2, din: -3 },
  },
  {
    id: "hamamci",
    ad: "Dedikoducu Hamamcı Ailesi",
    agirlik: 1,
    anlati:
      "Ailen {bolge}'de her sırrı buharda duyar; hamamdan çıkan herkes bir şey öğrenmiştir.",
    etiketler: ["aile:hamamci", "dedikodu_agi"],
    para: -6,
    saglik: 6,
    un: -6,
    ahlak: 0,
    mutluluk: 8,
    yatkinlikEtkisi: { zanaat: 8, ticaret: 4, din: 2, savas: -3 },
  },
  {
    id: "yalanci_sahit",
    ad: "Yalancı Şahit Ailesi",
    agirlik: 1,
    anlati:
      "Ailen mahkemede \"şahidim\" diyerek geçinir; kimin adına şahit olduğu hep karışır.",
    etiketler: ["aile:yalanci_sahit", "sahit_agi"],
    para: 10,
    saglik: 2,
    un: -12,
    ahlak: -14,
    mutluluk: 2,
    yatkinlikEtkisi: { ticaret: 8, savas: 4, zanaat: 2, din: -3 },
  },
];

export function aileGetir(id: string): AileTanimi | undefined {
  return AILELER.find((a) => a.id === id);
}

/**
 * Şehir sistemi Faz 6: aile adları baştan yazıldı. `state.aile_meslegi` eski
 * kayıtlarda eski adı taşır; eski ad → güncel aile `id`'si (göç için).
 */
export const ESKI_AILE_ADLARI: Record<string, string> = {
  "Soylu": "soylu",
  "Sanatçı": "sanatci",
  "Fabrika İşçisi": "fabrika_iscisi",
  "Denizci": "denizci",
  "Madenci": "madenci",
  "Kaçakçı": "kacakci",
  "Tefeci": "tefeci",
  "Kâtip": "katip",
  "Cellat": "cellat",
  "Saray Hizmetkârı": "saray_hizmetkari",
  "Sürgün": "surgun",
  "Hacı Ailesi": "haci",
  "Soytarı": "soytari",
  "Mühendis": "muhendis",
  "Gazeteci": "gazeteci",
  "Sirk Ailesi": "sirk_ailesi",
  "Define Avcısı": "define_avcisi",
  "Falcı Ailesi": "falci",
  "Kumarbaz Aile": "kumarbaz",
};

/** Eski kayıttaki aile adını güncel ada çevirir; zaten güncelse/bilinmiyorsa aynen döner. */
export function aileAdiniGuncelle(ad: string): string {
  const id = ESKI_AILE_ADLARI[ad];
  return id ? (aileGetir(id)?.ad ?? ad) : ad;
}
