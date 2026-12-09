export type Cag = "Orta Çağ" | "Sanayi Devrimi";

/** Oyuncunun arayüz/anlatı dili. Karakterle birlikte kaydedilir; eski kayıtlarda eskiKayitGocu "tr" atar. */
export type Dil = "tr" | "en";

export type Kategori = "savas" | "ticaret" | "din" | "siyaset" | "saglik" | "sosyal" | "zanaat";

/** Bölge + çağa göre yaklaşık nüfus ve kısa "bilgin miydi" notları. */
export interface BolgeIstatistigi {
  nufusTahmini: string;
  notlar: string[];
}

export interface UlkeKrizi {
  tur: "kitlik" | "isyan" | "altin_cag";
  bitisYili: number;
}

/** Dünya dönemi (Faz A): her an bunlardan biri sürer; aynısı arka arkaya gelmez. */
export type DonemTuru = "bolluk" | "durgunluk" | "kitlik";

/**
 * Bir dönemin / savaşın / vebanın etkileri — hepsi çarpan (1 = etkisiz). Dönem
 * başında her biri kendi aralığından BİR KEZ zarla belirlenir (tam yüzde), dönem
 * boyunca sabit kalır. Talep/fiyat alanları meslek işletmesi (Faz D) için.
 */
export interface DonemEtkisi {
  temelTalep: number;
  temelFiyat: number;
  luksTalep: number;
  luksFiyat: number;
  yasamGideri: number;
  /** Eski maaş formülüyle kazanan meslekler için gelir çarpanı. */
  maas: number;
  /** Toplam pazar büyüklüğünün YILLIK değişimi (kesir: 0.035 = +%3,5; savaş/vebada negatif); dönem başında aralıktan zarlanır. Eski kayıtlarda yok → türden hesaplanır. */
  pazarBuyume?: number;
}

export interface DonemDurumu {
  tur: DonemTuru;
  baslangicYili: number;
  bitisYili: number;
  /** Önceden zarla belirlenen sonraki dönem (dedikodu sinyali için); savaş sürerse bolluk yerine diğeri gelir. */
  sonraki: DonemTuru;
  etki: DonemEtkisi;
}

/** Yaklaşan savaş/veba: bir yıl önceden belirlenir ki dedikodu haber verebilsin. */
export interface DunyaYaklasan {
  tur: "savas" | "veba";
  yil: number;
  dusman?: string;
  /** Savaş zarı tutunca belirlenen düşman baskın birliği ve güç oranı (savaş başlayınca aynen kullanılır; Keşif subayı önceden bilir). */
  dusmanTur?: string;
  dusmanOrani?: number;
}

/** Tekrarlayan büyük savaş mekaniği: state.ulke.savasta=true olduğunda aktif; süre/vergi/gıda çarpanı savaş başlarken bir kere rastgele belirlenir. */
export interface UlkeGecmisiKaydi {
  yil: number;
  tur: "savas_basladi" | "savas_bitti" | "veba_basladi" | "veba_bitti" | "kriz_basladi" | "kriz_bitti";
  /** Savaşta ham (TR) düşman adı; krizde kriz türü ("kitlik" | "isyan" | "altin_cag"). */
  ayrinti?: string;
}

/** Şehir politikası/bina durumu (§55, docs/referans/16-politika-bina-aile.md). */
export interface SehirPolitikasi {
  id: string;
  baslangic_yili: number;
}
export interface SehirBinasi {
  id: string;
  seviye: 1 | 2;
}
export interface SehirBinaProjesi {
  id: string;
  hedef_seviye: 1 | 2;
  baslangic_yili: number;
  /** Planlanan toplam süre (yıl) = planlama + yapım + tamamlama; yapım başlangıçta 10–12, etkilerle 6–25'e kısılır. */
  toplam_yil: number;
  /** Planlama / tamamlama aşama süreleri (yıl); eski kayıtlarda yok (toplamdan türetilir). */
  plan_yil?: number;
  son_yil?: number;
  /** Yapım aşamasındaki bir sonraki baskı (hızlandır/yavaşlat) için en erken yıl. */
  sonraki_mudahale_yili?: number;
  /** Bir sonraki rastgele inşaat olayının yılı (2–3 yılda bir) ve son olayın nedeni (`BINA_NEDENLERI` id'si). */
  sonraki_olay_yili?: number;
  neden?: { id: string; yil: number };
  /** Bu projede geçen yıl; `gecen_yil >= toplam_yil` olunca bina biter. */
  gecen_yil: number;
}
export interface SehirGundemi {
  tur: "yasa" | "kaldirma";
  /** Oylanan politika id'si (yasa: eklenecek, kaldirma: kaldırılacak). */
  id: string;
  /** Kabul olasılığı (%). */
  sans: number;
  geldi_yili: number;
  karar_yili: number;
  /** Teklif / Görüşme aşama süreleri (yıl); kalan son yıl Oylama. Eski kayıtlarda yok. */
  teklif_yil?: number;
  gorusme_yil?: number;
  /** Görüşme aşamasındaki tek kulis hakkı kullanıldı mı? */
  mudahale_yapildi?: boolean;
  /** Son yıllık dalgalanmanın nedeni (`GUNDEM_NEDENLERI` id'si) ve yılı; ekranda şansın yanında yazar. */
  neden?: { id: string; yil: number };
}
/** v84: Büyük Girişim ortak adayı (havuzda 6, ekranda 3 görünür). Yüzdeler oyuncuya olduğu gibi gösterilir. */
export interface GirisimOrtakAdayi {
  id: string;
  ad: string;
  profil: "zengin" | "standart" | "supheli";
  /** Profil unvan listesindeki sıra. */
  unvan_no: number;
  /** Oyuncunun sermaye ve kâr/zarar payı (0-1). */
  oyuncu_payi: number;
  /** Ortağın oyuncunun net kârından aldığı komisyon (yüzde). */
  prim: number;
  /** İhanet ihtimali (yüzde). */
  ihanet: number;
  /** Başarı şansına yüzde puanı (aday havuza girerken aralıktan çekilir). */
  basari: number;
  /** Ortaklığa girerken ahlak değişimi (aralıktan çekilir; eski kayıtlarda yok). */
  ahlak?: number;
}

export interface GirisimGunlukKaydi {
  yil: number;
  ikon: string;
  metin: string;
}

/** Aktif girişim (aynı anda en çok 1). */
export interface GirisimAktif {
  tur_id: string;
  seviye: 1 | 2;
  baslangic_yili: number;
  /** Toplam süre (yıl). */
  sure: number;
  /** Şimdiye dek işlenen yıl sayısı. */
  isleyen: number;
  /** Toplam operasyon sermayesi (oyuncu + ortak). */
  sermaye: number;
  /** Oyuncunun yatırdığı sermaye payı (başarıda iade edilir). */
  oyuncu_sermaye: number;
  /** Geri dönmeyen harcamalar (modüller + ulak maliyetleri). */
  harcanan: number;
  ortak: GirisimOrtakAdayi | null;
  moduller: string[];
  /** Başarı şansına eklenen puan toplamı (modül + ortak + ulak + ihanet + dönem). */
  basari_ek: number;
  kar_carpani: number;
  iade_carpani: number;
  /** v86: başlarken çekilen taban başarı (yüzde puanı); eski kayıtlarda seviye ortası kullanılır. */
  taban_basari?: number;
  /** v86: başlarken çekilen net kâr oranı (sermaye kesri); eski kayıtlarda seviye ortası kullanılır. */
  net_kar_orani?: number;
  /** v86: sigorta modülü — başarısızlıkta sermaye payının geri dönen kesri (0 = yok). */
  sigorta_iade?: number;
  /** v86: bilgi modülü — haber şıklarının parasal maliyetinden indirim kesri (0 = yok). */
  haber_indirim?: number;
  /** Ulakların çıkacağı girişim yılları (1 tabanlı). */
  ulak_yillari: number[];
  /** Her ulakın aşama sırası (0 tabanlı; `ulak_yillari` ile paralel). Eski kayıtlarda yok. */
  ulak_asamalari?: number[];
  /** Toplam aşama sayısı (meslek × seviye). Eski kayıtlarda yok. */
  asama_sayisi?: number;
  ulak_gecmisi: string[];
  /** Karar bekleyen ulak id'si; doluysa oyun ilerlemez. */
  bekleyen_ulak: string | null;
  /** İhanet zarının atılacağı yıl (ortaklı girişimde). */
  ihanet_yili: number | null;
  ihanet: { tur: string; yil: number } | null;
  kredi_ile: boolean;
  gunluk: GirisimGunlukKaydi[];
}

export interface GirisimSonuc {
  yil: number;
  tur_id: string;
  seviye: 1 | 2;
  basarili: boolean;
  /** Oyuncuya net kâr (başarıda >0). */
  kar: number;
  /** Oyuncunun yatırdığı sermaye. */
  sermaye: number;
  ortak_ad?: string;
  ihanet?: string;
  /** Kalıcı proje başarıldı mı (kalıcı bonus kazanıldı). */
  kalici?: boolean;
}

export interface GirisimDurumu {
  aktif: GirisimAktif | null;
  /** 6 adaylık havuz (2 yılda bir tamamen yenilenir). */
  ortak_havuzu: GirisimOrtakAdayi[];
  ortak_yili: number;
  /** Ekranda görünen 3 adayın id'si (havuzdan tamamen rastgele, yıl başına bir çekim; aynı kişi art arda gelebilir). */
  gorunen: string[];
  gorunen_yili: number;
  gecmis: GirisimSonuc[];
  /** Başarıyla tamamlanan KALICI projelerin kimlikleri (tekrar edilmez; kalıcı bonus verir). */
  tamamlanan?: string[];
  /** Proje kimliği → başarı sayısı (tekrarlanabilir projeler için). */
  basarilar?: Record<string, number>;
  /** Proje kimliği → biriken tecrübe PUANI (v86: her başarısızlıkta aralıktan çekilen puan eklenir; sonraki denemede şans artar). */
  tecrube?: Record<string, number>;
  /** Tamamlanan kalıcı projenin kalıcı bonusu (gelir kanalı, yüzde puanı; başarı anında aralıktan çekilip saklanır). */
  kalici_bonus?: Record<string, number>;
}

export interface SehirDurumu {
  binalar: SehirBinasi[];
  bina_proje: SehirBinaProjesi | null;
  politikalar: SehirPolitikasi[];
  gundem: SehirGundemi | null;
  /** Saray Nüfuzu (0–100): politika şansı ve bina hızlandırma/yavaşlatma verimini büyütür. */
  saray_nufuzu: number;
  /** Krala bağış tutarı çarpanı için: her Kazanç kademesinde ardışık yıl sayacı (eşiğin altında kalınca 0; eski kayıtlarda yok). */
  bagis_seri?: number[];
  sonraki_politika_yili: number;
  sonraki_bina_yili: number;
  /** Politika/bina müdahalesinin son yapıldığı yıl (yılda bir kilidi). */
  mudahale_yili: number;
  /** Gündemdeki yasaya bu yıl yatırılan net şans etkisi toplamı (bilgi/gösterim). */
  gundem_yatirim: number;
  /** Son görülen hükümdar (değişimi saptamak için; bilinmiyorsa null). */
  son_hukumdar: string | null;
  /** Saraydan bir sonraki istek olayının yılı (zamanı gelince `sehir_saray_istegi` etiketi açılır). */
  sonraki_saray_istegi_yili?: number;
}

export interface BuyukSavas {
  dusman: string;
  baslangicYili: number;
  bitisYili: number;
  /** Pasif gelirden ek olarak kesilen "savaş vergisi" oranı (0.07-0.10). */
  vergiOrani: number;
  /** Yaşam/gıda giderine uygulanan çarpan (1.12-1.18). */
  gidaCarpani: number;
  /** Talep/fiyat/maaş etkileri (eski kayıtlarda yok). */
  etki?: DonemEtkisi;
  /** Savaş zarında belirlenen düşman birliği/oranı (varsa `savasBaslat` bunu kullanır). */
  dusmanTur?: string;
  dusmanOrani?: number;
}

/** Ömürde bir kez tetiklenebilen veba: aktif fazda ölüm riski taşır, aktif+iz süresi boyunca kira/maaş etkisi kalıcıdır. */
export interface VebaDurumu {
  aktif: boolean;
  baslangicYili: number;
  /** Aktif salgının biteceği yıl. */
  bitisYili: number;
  /** Kira/maaş izinin tamamen sileceği yıl (bitisYili'den 10-15 yıl sonra). */
  etkiBitisYili: number;
  /** Konut kirasına uygulanan çarpan (0.60-0.70, boş evler yüzünden kira düşer). */
  konutKiraCarpani: number;
  /** Maaşa uygulanan çarpan (1.20-1.30, işçi kıtlığı yüzünden ücret artar). */
  gelirCarpani: number;
  /** Salgın başında seçilen korunma düzeyi: 0 = hiç, 1 = kısmi (evde tedbir), 2 = tam (kırsala çekil). Yıllık ölüm risklerini kademeli düşürür. */
  korumaSeviyesi: number;
  /** Talep/fiyat/maaş etkileri (eski kayıtlarda yok). */
  etki?: DonemEtkisi;
}

export interface UlkeDurumu {
  savasta: boolean;
  vebada: boolean;
  ekonomi: "iyi" | "normal" | "kotu";
  /** Zaman sınırlı global durum: kıtlık/isyan (olumsuz) ya da altın çağ (olumlu); her turda pasif etki uygular. */
  kriz: UlkeKrizi | null;
  /** Göç/doğum dengesi; mülk gelirlerini (özellikle han/meyhane) ve piyasa dedikodularını etkiler. */
  nufusDurumu: "artiyor" | "normal" | "azaliyor";
  /** Genel dönem (bolluk/durgunluk/kıtlık). `ekonomi` bundan türetilir. Eski kayıtlarda göçle atanır. */
  donem?: DonemDurumu;
  /** Dönem torbası (v10): sıradaki dönemlerin karışık sırası; torba bitince yeniden karıştırılır (bir ömürde üç dönemin gelme sayısı yakın kalır). */
  donem_torbasi?: DonemTuru[];
}

/** Piyasa mülkleri: her biri en fazla bir kez sahiplenilebilir, getirisi state.ulke'ye göre her tur yeniden hesaplanır. */
export type MulkTuru = "kucuk_tarla" | "ciftlik" | "han" | "demirci" | "kervan" | "karaborsa";

/** Evlilik yolu: "ask" = tanışma/sevgili üzerinden, "mantik" = aday listesinden (çeyizli). */
export type EvlilikTuru = "ask" | "mantik";

/** Düğün bütçesi: ilişki başlangıcını ve şöhreti belirler (bkz. data/aileSabitleri.ts). */
export type DugunButcesi = "ucuz" | "orta" | "pahali";

/** Teklifin yanındaki hediye kademesi: sade (hediyesiz) / ucuz / pahalı. */
export type TeklifHediyesi = "sade" | "ucuz" | "pahali";

/**
 * Eşin / adayın gizli huyu. Tanışma (Aşama 2) diyalog yaklaşımıyla eşleşir; evlilikten
 * sonra da hediye / zaman geçirme etkisini hafifçe değiştirir (bkz. aileSabitleri.HUY_ETKI).
 */
export type AileHuy = "mizahsever" | "parasever" | "ciddi" | "maceraci" | "sefkatli" | "gururlu";

/** Teklifi kabul edilmiş ama düğün bütçesi henüz seçilmemiş eş adayı (mantık ya da aşk). */
export type BekleyenDugun = MantikAday & { tur: EvlilikTuru };

/**
 * Mantık evliliği aday listesindeki bir kişi. State'te (`mantik_adaylar`) saklanır;
 * liste 5-6 yılda bir yenilenir. `grup`: genç (27-33) çocuk ihtimali yüksek, standart
 * çeyiz; olgun (38-43) çocuk ihtimali çok düşük ama çeyiz ve meslek bonusu 1.5×.
 */
export interface MantikAday {
  isim: string;
  meslek: string;
  rutbe: string;
  /** Adayın yaşı (listelendiği yıldaki). */
  yas: number;
  grup: "genc" | "olgun";
  /** Gizli huylar — kartta yalnız ilki görünür, ikincisi evlilikten sonra açılır. */
  huylar: [AileHuy, AileHuy];
  /** Peşin çeyiz parası (enflasyonlu, düğünde cebe girer). */
  ceyiz: number;
  /** Kalıcı "meslek bonusu" (yüzde) — evlenince `es_meslek_bonusu`na yazılır. */
  meslek_bonusu: number;
}

/** Tanışma diyaloğundaki yaklaşım tarzı; karşı tarafın gizli huyuyla eşleşirse adım başarı şansı artar. */
export type TanismaYaklasim = "komik" | "nazik" | "ovunme" | "mutevazi";

/** Tanışılan kişi (aşk evliliği yolu) — mantık adayından farklı olarak yalnız kimlik + gizli huylar taşır. */
export interface TanismaAdayi {
  isim: string;
  meslek: string;
  rutbe: string;
  yas: number;
  huylar: [AileHuy, AileHuy];
  /** Dış görünüş cümlesinin indeksi (data/tanismaDiyalog.ts GORUNUM). */
  gorunum: number;
}

/**
 * Süren tanışma: 0. adımda göz göze gelinir (yanına git / vazgeç), sonra 3-4 adımlık
 * diyalog. State'te saklanır (sayfa yenilense / sunucu yeniden başlasa bile sürer).
 */
export interface AktifTanisma {
  mekan: string;
  aday: TanismaAdayi;
  /** 0 = göz göze (karar), 1..toplam = diyalog adımı. */
  adim: number;
  toplam: number;
  /** Başarılı geçilen adım sayısı. */
  basari: number;
  /** Şu anki adımda sunulan 3 yaklaşım (sırayla seçenek 0..2). */
  yaklasimlar: TanismaYaklasim[];
  /** Son adımın tepkisi (metin diyaloğa göre sunucuda çözülür): hangi yaklaşım + ton + varyant. */
  son_tepki: { yaklasim: TanismaYaklasim; ton: "olumlu" | "notr" | "soguk"; varyant: number } | null;
}

/** Tanışmadan çıkan sevgili: 4 yıllık sayaç içinde evlilik teklifi yapılmazsa darılır. */
export interface Sevgili {
  isim: string;
  meslek: string;
  rutbe: string;
  /** Doğum yılı (yaş = yil − dogum_yili). */
  dogum_yili: number;
  huylar: [AileHuy, AileHuy];
  /** Sevgili ilişki barı (0-100); evlenince düğünle yeniden belirlenir. */
  iliski: number;
  baslangic_yili: number;
  /** Bu yıla kadar teklif yapılmazsa darılır; "gönül al" süreyi uzatır. */
  son_yil: number;
  darildi: boolean;
  darilma_yili: number | null;
  /** "Gönül al" bu yıldan önce tekrarlanamaz. */
  gonul_kilit_yili: number;
  /** Evlenirse eşin getireceği meslek bonusu (aşkta mantık-gencinin yarısı). */
  meslek_bonusu: number;
}

/**
 * Mağaza eşya türü: "sifa" sağlık/mutluluk verir ve zamanla bozulur; "luks" / "sanat" / "binek"
 * ün/statü (binekte biraz mutluluk) verir, kalıcı koleksiyon parçasıdır ve periyodik bakım masrafı çıkarır.
 */
export type MagazaEsyaKategori = "sifa" | "luks" | "sanat" | "binek" | "techizat";

/** Mağazanın "vitrini": lüks/sanat/binek kataloğunun o an satışta görünen alt kümesi; belirli aralıkla yenilenir. */
export interface MagazaVitrini {
  /** Bu yıl (dahil) geldiğinde vitrin yeniden karılır. */
  yenileme_yili: number;
  /** Görünen koleksiyon eşyalarının katalog id'leri (şifa her zaman tam görünür, burada tutulmaz). */
  idler: string[];
}

/**
 * Mağazadan satın alınıp state.magaza_envanteri'nde tutulan somut bir eşya
 * kopyası (gizemli eşyalardan farklı olarak etiket değil, ayrı bir dizi
 * elemanıdır — her satın alma kendi ömrünü/id'sini taşıyan yeni bir kayıt
 * doğurur). kalanYil'in anlamı kategoriye göre değişir (bkz. stateManager.ts
 * envanterBozulmasiUygula): "sifa" için 0'a inince eşya çürüyüp silinir;
 * "luks" için 0'a inince periyodik bir bakım masrafı çıkar ve sayaç yeniden
 * kurulur (eşya silinmez — kalıcıdır).
 */
export interface SahipOlunanEsya {
  id: string;
  katalogId: string;
  ad: string;
  simge: string;
  kategori: MagazaEsyaKategori;
  alisYili: number;
  kalanYil: number | null;
  /** Satın alırken ödenen tutar ve geri satış oranı (R1: alışta çekilir, [0,60–0,75]); eski kayıtlarda yok. */
  odenen?: number;
  satis_orani?: number;
}

/** ESKİ tekil hayat amacı (2026-09'a kadar). Artık kullanılmıyor — yerini `hayat_amaclari` aldı.
 * Alan geriye dönük uyum için tipte kalıyor (eski test/sim/istemci referansları + eski DB blob'ları). */
export interface HayatAmaci {
  id: string;
  ad: string;
  aciklama: string;
  hedefTuru: "para" | "un" | "ahlak" | "cocuk";
  hedefDeger: number;
  tamamlandi: boolean;
}

export type AmacZorluk = "normal" | "zor";
/** "herhangi" = bir an eşiğe dokunmak yeter, kalıcı kilitlenir. "olumde" = yalnız ölüm anındaki duruma bakılır. */
export type AmacKontrolAni = "herhangi" | "olumde";

/**
 * Karakterin 15 yaşında meslek seçince havuzdan çekilen 3 kişisel amacından biri
 * (2 normal + 1 zor). Her tamamlanan amaç nihai skor çarpanına `bonus` kadar
 * TOPLAMSAL katkı yapar: skorCarpani = max(1, Σ tamamlanan bonuslar). normal=1.5,
 * zor=2 → hepsi tamamlanırsa ×5 (eski tekil "amaç tamamlandı = ×5" tavanı korunur).
 */
export interface AmacIlerleme {
  id: string;
  zorluk: AmacZorluk;
  bonus: number;
  kontrolAni: AmacKontrolAni;
  tamamlandi: boolean;
  /** Tamamlandığı oyun yılı (yalnız tamamlandi=true iken). */
  tamamlanmaYili?: number;
}

export interface Durum {
  id: string;
  ad: string;
  tur: "gecici" | "kalici";
  /** Geçici durumun kalan süresi (oyun YILI). */
  kalan_yil?: number;
  /** Her oyun yılı uygulanan etkiler (turdaki yıl sayısıyla çarpılır). */
  yil_basi_saglik?: number;
  yil_basi_para?: number;
  yil_basi_mutluluk?: number;
  gelir_carpani?: number;
  /** Bu durum (kalan_yil 0'a inince) sona erdiğinde karaktere eklenecek etiket; gecikmeli olay zincirleri için kullanılır. */
  bitince_etiket?: string;
}

/** Kişilik veya aile geçmişinden gelen, bir kategoriye somut yatkınlık etkisi. */
export interface YatkinlikKaynagi {
  /** Etkinin kaynağı: kişilik özelliği adı veya aile mesleği. */
  kaynak: string;
  kategori: Kategori;
  deger: number;
}

export interface CharacterState {
  id: string;
  isim: string | null;
  /** Oyuncunun seçtiği dil; olay/anlatı metinleri ve arayüz bu dile göre sunulur. Eski kayıtlarda eskiKayitGocu "tr" atar. */
  dil: Dil;

  yil: number;
  /** Karakter yaratıldığındaki başlangıç yılı; enflasyonun gerçek geçen yıla göre (çağa özel oranla) hesaplanması için sabit referans. */
  baslangic_yili: number;
  yas: number;
  meslek: string;
  rutbe: string;
  /** 1-5. Yalnızca artar (ratchet) — kariyer_puani/stat düşse bile rütbe düşmez. */
  rutbe_seviye: number;
  /** Rütbe ilerlemesini besleyen tek monoton sayaç: yıllık kıdem + meslek-kategori başarıları + kendi işine yatırım. Asla azalmaz. */
  kariyer_puani: number;
  /** Son terfinin gerçekleştiği oyun yılı; bir sonraki terfinin cooldown'u bunu referans alır. Yaratılışta baslangic_yili. */
  son_terfi_yili: number;
  /**
   * Mesleğe yatkınlık kademesi (2026-09 sonu) — meslek seçilirken (`mesleğiSec`)
   * BİR KEZ, o mesleğin kendi kategorisindeki (savas/ticaret/din/zanaat) toplam
   * `yatkinliklar` puanından hesaplanır ve bir daha ASLA değişmez (doğuştan
   * gelen bir yetenek damgası). 1=kötü, 2=nötr, 3=iyi, 4=mükemmel — bkz.
   * data/meslekYatkinlik.ts. Meslek henüz seçilmediyse null.
   */
  meslek_yatkinlik_seviyesi: 1 | 2 | 3 | 4 | 5 | null;
  /** Kademeden türeyen kanonik (TÜRKÇE) unvan — ör. "Kılıca Yatkın"; client `kt()` ile çevirir. Meslek seçilmediyse null. */
  meslek_yatkinlik_unvani: string | null;
  /** Kademeden türeyen kalıcı oransal bonus/malus (ör. -0.15 → olay şansı ×0.85); nötr kademede 0. */
  meslek_zar_bonusu: number;
  /** Kademeden türeyen kalıcı maaş oransal katkısı (maasCarpanKalemleri "kariyer" grubuna eklenir); nötr kademede 0. */
  meslek_maas_carpani: number;
  /** Kademeden türeyen kalıcı kariyer_puani kazanç hızı oransal katkısı; nötr kademede 0. */
  meslek_tecrube_hizi: number;
  /** Kişilik özelliklerinden gelen kalıcı gayrimenkul (mülk getiri oranı) bonusu/malusu (§41, ör. ±0.02). Nötr karakterlerde 0. */
  gayrimenkul_getiri_bonusu: number;
  /** En üst rütbeye (4+) ulaştıktan sonra açılan, üst sınırı olmayan ikinci bir ilerleme ekseni: şehir ekonomisini yönetmek için rakiplerle rekabet. 0 = henüz başlamadı. */
  sehir_yonetim_seviyesi: number;
  /** sehir_yonetim_seviyesi'nden türetilen unvan; seviye 0'ken null. */
  sehir_yonetim_unvan: string | null;
  cag: Cag;
  bolge: string;
  yerlesim: string;
  din_kultur: string;
  konut_id: string;
  /**
   * Taş Ev ve üstü bir kademede KESİNTİSİZ yaşamaya başladığın oyun yılı; o bandın
   * dışına çıkınca (daha ucuz bir konuta taşınınca) null'a sıfırlanır. Bandın
   * içinde yükselmek (Taş Ev→Konak gibi) sayacı bozmaz. "konut_sahibi" hayat
   * amacının (§18) süreklilik şartı bunu kullanır — null iken henüz nitelikli
   * bir kademede değilsin demektir.
   */
  konut_surekli_yasadigi_yil: number | null;
  /** Yaşam tarzı seçimi (yasamSecenekleri.ts); yıllık yaşam giderini ve sağlık/mutluluk etkisini belirler. */
  yasam_secimi_id: string;
  /** Hazard (zar) mini-oyununda oynanan toplam el sayısı — "rakip bıçak çekti" periyodu için. */
  hazard_el_sayisi: number;
  /** Üç Kağıtçı mini-oyununda oynanan toplam oyun sayısı (istatistik/ileride aranma tırmanışı için). */
  uc_kagitci_oyun_sayisi: number;

  aile_meslegi: string;
  aile_mirasi_surduruldu: boolean;
  acilis_anlatimi: string;
  kisilik: [string, string];
  kisilik_eksenleri: KisilikEksenleri;
  hukumdar: string | null;
  bolge_bilgi: BolgeIstatistigi | null;
  haberler: string[];

  saglik: number;
  mutluluk: number;
  para: number;
  para_birimi: string;
  maas_yillik: number;
  un: number;
  ahlak: number;

  /** Meslek-özel derinlik metrikleri; ilgili olmayan mesleklerde 0 kalır. */
  ordu_mevcudu: number;
  ordu_techizat_seviyesi: number;
  ticaret_sermaye: number;
  nufuz: number;
  /** Zanaatkâr'a özel derinlik metriği (0-100). Şimdilik maaşa/oyun içi hiçbir etkisi yok — meslekMetrikCarpani için placeholder (dengelemesi sonraya bırakıldı). */
  uretim_kapasitesi: number;
  /**
   * Oyuncunun müşteri sayısı (bkz. data/pazar.ts, game/piyasa.ts). Pazar payı =
   * meslek_musteri / pazar_musteri; maaşı ve rütbeyi etkiler. Kesirli olabilir
   * (ekranda yuvarlanır). Meslek seçilmeden 0.
   */
  meslek_musteri: number;

  /**
   * TEK suç/aranma ekseni (0-100, üst şeritteki yıldız göstergesi bunu okur).
   * Kumar/karaborsadan ve suç işleyerek para kazandıran seçimlerden birikir,
   * yılda -1 pasif azalır. Bantlar: 0-19 temiz, 20-39 kademe 1 (rutin çevirme/
   * rüşvet), 40-59 kademe 2 (ciddi ilgi; 45+ hapis riski), 60-79 kademe 3
   * (tutuklama ekibi + ev/iş yeri baskını), 80-100 kademe 4 (azami takip/ödül
   * avcıları). Olaylar minSucSeviyesi/maxSucSeviyesi ile bu bantlara kilitlenir.
   */
  suc_seviyesi: number;
  /**
   * "hapiste" etiketi eklendiğinde belirlenen ceza süresi (yıl); her turda geçen
   * yıl kadar azalır, 0'a inince karakter otomatik serbest kalır ("hapiste"
   * etiketi silinir). Riskli kaçış girişimleri başarısız olursa
   * SonucEtkisi.hapis_ceza_artis ile bu sayaç uzar. Hapiste değilken 0.
   */
  hapis_ceza_kalan: number;
  /**
   * Tutuklanma anında belirlenen TOPLAM hapis cezası (yıl) — hapis_ceza_kalan'ın
   * aksine azalmaz, ceza boyunca sabit kalır (hapis_ceza_artis ile birlikte uzar).
   * "Yıl yatılan" = hapis_ceza_toplam - hapis_ceza_kalan; ağır bantlarda (suc_seviyesi
   * ≥50) para/af ile erken çıkışı engelleyen minimum yatma süresi kuralı bunu
   * kullanır (§17). Tahliyede 0'a sıfırlanır. Hapiste değilken 0.
   */
  hapis_ceza_toplam: number;
  /**
   * "Az olay var" turu Faz 8: hapse her yeni girişte 0'a sıfırlanır, çözülen her
   * hapisOlayi:true olayında +1 artar. `hapisKacisBaslangici:true` olayları bu
   * sayaç 2'ye ulaşana kadar havuzdan çıkarılır — önce en az 2 "hapishane hayatı"
   * olayı yaşansın, kaçış fikri ondan sonra gelsin.
   */
  hapis_tur_sayaci: number;
  /**
   * Sağlık kritik (10'un altında) kalınan ARDIŞIK yıl sayısı; sağlık eşiğin üstüne çıkınca 0'a döner.
   * 2'ye ulaşınca her yıl mutluluk −1 (stateManager.capraletkiUygula).
   */
  saglik_kritik_yil_sayaci: number;
  /**
   * Zaman modeli. "ilerle" (telefon ana ekranı): olaya cevap vermek yıl geçirmez, yıl yalnız
   * "İLERLE" (`POST /:id/yil-gec`, 1 yıl) ile geçer; son olaydan `yil_sayaci >= 2` yıl sonra olay çıkar.
   * Yoksa eski "klasik" akış (her seçim %60/%40 ile 1-2 yıl ilerletir).
   */
  /** v11: Tüccar/Zanaatkâr oyun başında 3 ürün arasından birini seçmeden oyun devam etmez (yalnız "ilerle" oyunlarında). */
  urun_secim_bekliyor?: boolean;
  zaman_modeli?: "ilerle";
  /** Son olaydan beri geçen yıl ("ilerle" modu); olay üretilince 0'a döner, 2'de yeni olay çıkar. */
  yil_sayaci?: number;
  /** Sunucu her kayıtta hesaplar: şu an çözülmesi gereken bir olay var mı ("ilerle" modu; klasikte hep true). */
  olay_bekliyor?: boolean;
  /** Sahip olunan piyasa mülkleri (her türden en fazla bir tane). */
  mulkler: MulkTuru[];
  /**
   * Her sahip olunan mülk için, bir sonraki periyodik bakım/vergi masrafına kalan
   * yıl. Satın alınca 7-10 yıl arası başlar; her turda geçen yıl kadar azalır,
   * 0'a inince mülkün güncel değerinin ~%12'si masraf olarak çıkar ve sayaç
   * yenilenir (mülk SİLİNMEZ). Mülk elden çıkınca ilgili anahtar da silinir.
   */
  mulk_bakim_kalan: Partial<Record<MulkTuru, number>>;
  /**
   * Her sahip olunan mülk için satın alındığı oyun yılı — mülk olayı garantisinin
   * (satın alımdan 5-15 yıl içinde en az bir kez, §11 kural 14) referans noktası.
   * Mülk elden çıkınca ilgili anahtar silinir; eski kayıtlarda/legacy satın
   * almalarda bilinmiyorsa alan boş kalır ve eski fırsatçı (%12 şans) mekanik geçerli olur.
   */
  mulk_alis_yili: Partial<Record<MulkTuru, number>>;
  /** Mağazadan satın alınan eşyalar (gizemli eşyalardan ayrı, etiket değil dizi tabanlı envanter — bkz. SahipOlunanEsya). */
  magaza_envanteri: SahipOlunanEsya[];
  /** v84: Büyük Girişim (Tüccar/Zanaatkâr/Din Adamı); yoksa henüz hiç kurulmamış (eski kayıtlar). */
  girisim?: GirisimDurumu;
  /** v73: yıl içinde olay/şans/kötü iş vb. kaynaklardan gelen POZİTİF para; yıl sonunda Kazanç'a girer ve ortak vergiye tabi olur (ganimet birikimiyle aynı yol). */
  gelir_birikimi?: number;
  /** state.yil bu değere ulaşana kadar "sifa" mağaza alışverişi kilitlidir (herhangi bir sifa satın alımından sonra +3 yıl kilitlenir); null = kilit yok. */
  magaza_temel_kilit_bitis_yili: number | null;
  /** Dönen mağaza vitrini; null = henüz kurulmadı (ilk mağaza açılışında ya da yıl bloğunda kurulur). */
  magaza_vitrin: MagazaVitrini | null;
  /**
   * Alkollü bir sosyalleşme mekânına (meyhane/pub/ordugâh çadırı) kaç kez gidip
   * bir olay yaşandığı; AYYAS_ESIGI'ye ulaşınca bir kereliğine "bagimlilik:ayyas"
   * etiketi ve kalıcı bir Ayyaşlık durumu tetiklenir (bkz. gameEngine.ts).
   */
  alkol_ziyaret_sayisi: number;
  /**
   * Sosyalleşme ekranındaki tur-harcamayan aksiyonların (içki iç, deliyle konuş,
   * sadaka ver, kulak kabart, birine içki ısmarla, fal baktır) son kullanıldığı
   * oyun yılı — aksiyon id → yıl. Her aksiyon kendi cooldown'ı dolana kadar
   * yeniden yapılamaz (bkz. gameEngine.ts sosyallesmeAksiyonYap).
   */
  sosyallesme_aksiyon_kilit: Record<string, number>;

  yatkinliklar: Record<Kategori, number>;
  yatkinlik_kaynaklari: YatkinlikKaynagi[];

  dost_adi: string;
  rakip_adi: string;
  dost_puani: number;
  rakip_puani: number;
  /** Derin rakip ilişkileri (§13): isimli rakipler + güç/husumet. rakipler[0].ad === rakip_adi. Eski kayıtlarda eskiKayitGocu üretir. */
  rakipler: Rakip[];
  /** Bir rakip yenildiyse pazara yeni bir rakibin gireceği oyun yılı (yoksa null). Yenilen rakipler listede `yenildi:true` kalır. */
  rakip_yeni_yil: number | null;
  /**
   * Toplam pazar büyüklüğü (müşteri sayısı; işletme modeli, §45). Oyuncunun müşterisi
   * = pazar payı × pazar_musteri. Başlangıç 350–500 arası rastgele; dönemle büyür,
   * savaş/vebada küçülür (herkesin müşterisi aynı oranda). Eski kayıtlarda 400.
   */
  pazar_musteri: number;
  /** Piyasa haberleri (rakip hamleleri, küçük esnaf olayları, dönem etkileri) — son 6; oyuncuya gösterilir (§45 v8.1). */
  piyasa_gunlugu: PiyasaHaberi[];
  /** Süreli piyasa etkileri (rakibin hammadde hamlesi, kampanya): işletme maliyet/talep çarpanına biner. */
  piyasa_etkileri: PiyasaEtkisi[];
  /** Son rakip hamlesinin yılı (2 yıl cooldown). */
  rakip_hamle_son_yil: number | null;
  /** Yıl sonu müşteri dağılımı fotoğrafı (bir sonraki yılda değişimi göstermek için) ve son yıl değişimi. */
  musteri_ref: { oyuncu: number; rakip: number; kucuk: number } | null;
  son_musteri_degisim: { oyuncu: number; rakip: number; kucuk: number } | null;
  /** Bir sonraki rakip saldırısının yılı (her saldırıdan sonra bugünden 4–9 yıl sonrasına konur; zar yok). null = henüz planlanmadı. */
  rakip_sonraki_saldiri_yili: number | null;
  /** Şehir yöneticisinin bir sonraki ekstra vergi talebinin en erken yılı (işletmeli meslekler); null = henüz kurulmadı. */
  ekstra_vergi_sonraki_yil: number | null;
  /** Son rakip saldırısının yılı (bilgi). */
  rakip_saldiri_son_yil: number | null;
  /** Vergi çarpanı (1 = normal; <1 indirim, >1 zam) ve bitiş yılı (§45 vergi). */
  vergi_carpan: number;
  vergi_carpan_bitis_yili: number | null;

  es_adi: string | null;
  es_puani: number;
  es_meslek: string | null;
  es_rutbe: string | null;
  cocuk_sayisi: number;
  cocuklar: Cocuk[];
  /** Son çocuğun doğduğu oyun yılı — eşle ilişkiye bağlı doğum denemesinin cooldown'u (§33). */
  son_dogum_yili?: number;

  // ---- Eş modeli (Aile/Evlilik yeniden tasarımı, bkz. data/aileSabitleri.ts, game/aileSistemi.ts) ----
  // İlişki barı `es_puani`nın kendisidir (0-100); aşağıdakiler eşin kimliği ve sayaçlarıdır.
  /** Eşin doğum yılı (yaş = yil − es_dogum_yili); eş yoksa null. */
  es_dogum_yili: number | null;
  /** Evlilik yolu; eş yoksa null. */
  es_evlilik_turu: EvlilikTuru | null;
  /** Evlenilen eşin grubu (doğum şansı ve çeyiz/bonus için); eş yoksa null. */
  es_grup: "genc" | "olgun" | null;
  /** Eşin iki gizli huyu; eş yoksa []. */
  es_huylar: AileHuy[];
  /** Eşin getirdiği kalıcı "meslek bonusu" (maaş yüzdesi); eş gidince 0. Meslek sistemi değişince yeniden bağlanacak placeholder. */
  es_meslek_bonusu: number;
  /** Düğünle kazanılan şöhret (negatif de olabilir); eş terk ederse geri alınır. */
  es_dugun_un: number;
  /** Eşle son "zaman geçir" eyleminin yılı (ihmal sayacı bundan hesaplanır); eş yoksa null. */
  es_son_zaman_yili: number | null;
  /** İlişki barı 20'nin altında geçen toplam yıl; bar toparlanınca 0'lanır. */
  es_dusuk_yil: number;
  /** Bar <20 iken kaç yılda eş terk eder (2 ya da 3, evlilikte bir kez rastgele seçilir). */
  es_terk_esigi: number;
  /** Bu eşin doğurduğu çocuk sayısı (tavan 5). */
  es_dogum_sayisi: number;
  /** Eşin yeniden hamile kalabileceği en erken oyun yılı. */
  es_sonraki_hamilelik_yili: number;
  /** 7-8 yıllık ihmal uyarı olayı bu evlilikte gösterildi mi. */
  es_ihmal_uyari_goruldu: boolean;
  /** Bir olay turundan sonra tek bir sakin yıl ("Yıl Geç") bekleniyor; hapis/yolculuk/kaçak/veba hastalığında hiç kurulmaz. */
  /** Mantık evliliği aday listesi (3 kişi); boşsa ilk açılışta üretilir. */
  mantik_adaylar: MantikAday[];
  /** Aday listesinin yenileneceği oyun yılı. */
  mantik_yenileme_yili: number;
  /** Reddedilen teklif sonrası mantık sisteminin kilitli olduğu son yıl (bu yıl dahil değil: yil >= değer açar). */
  mantik_kilit_yili: number;
  /** Teklifi kabul edilmiş, düğün bütçesi bekleyen eş adayı; yoksa null. */
  bekleyen_dugun: BekleyenDugun | null;
  /** Aşk evliliği yolu: süren tanışma diyaloğu; yoksa null. */
  aktif_tanisma: AktifTanisma | null;
  /** Aşk evliliği yolu: sevgili; yoksa null. */
  sevgili: Sevgili | null;
  /** Eş ölümü/terk sonrası yas döneminin bittiği yıl; bu yıldan önce evlilik teklifi/tanışma kapalı. 0 = yas yok. */
  yas_bitis_yili: number;

  ekip: EkipUyesi[];
  hizip: string | null;
  /** Şehir politikaları, binaları ve Saray Nüfuzu (§55). Eski kayıtlarda yok → eskiKayitGocu doldurur. */
  sehir: SehirDurumu;

  amir_adi: string | null;
  amir_rutbe: string | null;
  /** Rütbe yükseldikçe (seviye 2'de 1, seviye 3'te 2 kişi) emrine giren astlar; rütbe ladder'ının kendinden düşük basamaklarını taşırlar. */
  astlar: Ast[];

  /** Doğuştan gelen, hayat boyu sabit kalan ebeveyn isimleri (bölgeye uygun, dost/rakipten farklı). */
  anne_adi: string;
  baba_adi: string;

  /** İlk yaşayan evcil hayvan (eski tek-hayvan alanı; evcilHayvanSenkronla `evcil_hayvanlar[0]`'dan türetir). Gider, hayat amacı, başarım ve gösterim bu alanı okur. */
  evcil_hayvan: EvcilHayvan | null;
  /** Yaşayan tüm evcil hayvanlar (aynı anda en fazla 2). Pasif bonuslar hepsinden toplanır. */
  evcil_hayvanlar: EvcilHayvan[];
  /** Bir hayatta yaşanan evcil hayvan karşılaşması sayısı (kabul ya da ret fark etmez; tavan 2). */
  hayvan_karsilasma_sayisi: number;
  /** Karşılaşması yaşanan hayvan türleri; aynı tür bir daha çıkmaz (hayvan ölse bile). */
  hayvan_karsilasma_turleri: string[];
  /** Kazanılan lakaplar/ünvanlar (ör. "İpek Kralı", "Cesur Yürek"); kalıcı, birikimli. */
  unvanlar: string[];
  /** ESKİ tekil amaç — artık atanmıyor (yeni karakterde null). Geriye dönük uyum için duruyor. */
  hayat_amaci: HayatAmaci | null;
  /** Meslek seçilince atanan 3 kişisel amaç (2 normal + 1 zor). Skoru `amacSkorCarpani` ile çarpar. */
  hayat_amaclari: AmacIlerleme[];
  /** Suç seviyesinin ömür boyu ulaştığı en yüksek değer (amaç koşulları için — "hiç aranmadan yaşa"). */
  omur_zirve_suc: number;
  /** Aranmayı artıran en son olayın oyun yılı — pasif düşüş "4 yıl temiz kalırsan" şartı bunu kullanır (stateManager.sucArtisiKaydet). */
  son_suc_yili: number;
  /** Aranma II: başarılı (gizli kalan) suçların ifşa kuyruğu — yalnız ifşa olacaklar yazılır; `yil` gelince açılır pencere + aranma/ahlak artışı. */
  ifsa_kuyrugu: IfsaKaydi[];
  /** Polis uyarısının planlanan yılı (60 aşılınca 2-3 yıl sonrası); yoksa null. */
  polis_uyari_yili: number | null;
  /** Son polis uyarısının yılı — 10 yıllık cooldown referansı. */
  son_polis_uyari_yili: number | null;
  /** Önceki kontrolde aranma >60 muydu (yukarı geçişi yakalamak için). */
  aranma_esik60_ustu: boolean;
  /** 3★ baskının planlanan yılı (75 aşılınca 4-5 yıl sonrası); yoksa null. */
  baskin_yili: number | null;
  /** Önceki kontrolde aranma >=75 miydi. */
  aranma_esik75_ustu: boolean;
  /** Oyuncuya açılır pencereyle gösterilecek aranma bildirimleri (ifşa / polis uyarısı / baskın), en eski önce. */
  aranma_bildirimleri: AranmaBildirimi[];
  /** Zar/üç kâğıt/bilek güreşinden ömür boyu net kâr/zarar toplamı (kumar amaçları için). */
  omur_kumar_net: number;
  /** Ömür boyu verilen sadaka sayısı (sosyalleşme "sadaka" aksiyonu + bağış olayları). */
  omur_sadaka_sayisi: number;
  /** Ömür boyu eşe/çocuğa/ekibe/dosta verilen hediye sayısı (envanter hediye + aile hediye etkileşimi). */
  omur_hediye_sayisi: number;
  /** Başarısızlığında ölüm/`olum_sansi` ≥ 25 olan bir seçimi başarıyla atlatma sayısı ("korkusuz"/"ölümle dans" amaçları). */
  omur_riskli_basari: number;
  /** komikOlumler.ts'in riskli ("aptalca olanı yap") şıkkını seçip HAYATTA KALDIYSA true (bir kereliğine, skor bonusu — bkz. hesaplaSkorKirilimi). */
  komik_olum_basarili_risk: boolean;
  /** komikOlumler.ts'in riskli şıkkını seçip bu yüzden ÖLDÜYSE true (bir kereliğine, skor bonusu). */
  komik_olum_ile_oldu: boolean;
  /** Ölüm nadir/komik bir şekilde gerçekleştiyse (ör. "Kendi Kazdığı Kuyuya Düşen") burada saklanır; liderlik tablosunda rozet olarak gösterilir. */
  efsanevi_olum: string | null;
  /**
   * Kutsal Emanet relik'i (KORUYUCU_MUSKA_ETIKETI) bu hayatta EN AZ bir kez ölümü
   * iptal ettiyse true — kalıcı, ömür boyu geçerli (checkDeath'te bir kez set edilir,
   * bir daha değişmez). "Yedi Canlı" başarımı eskiden bunu `hayat_hikayesi`'nde
   * (en fazla 10 kayıtla sınırlı, FIFO) regex ile arıyordu — relik erken tetiklenip
   * karakter 10+ olay daha yaşarsa kayıt sessizce düşüyor, başarım kaçırılıyordu.
   */
  relik_can_kurtardi: boolean;

  etiketler: string[];
  durumlar: Durum[];
  ulke: UlkeDurumu;

  /** Zenginlik sızıntısının (hırsız/haraç/dolandırıcı vb. — net servet ≥ 350 & nakit ≥ 50) son tetiklendiği yıl; 6 yıllık cooldown takibi. Hiç olmadıysa null. */
  son_zenginlik_sizinti_yili: number | null;
  /** Rakip'in "parayı alıp kaçtığı" soygunun son yaşandığı yıl (nakit yüksekken düşük ihtimalli, 8 yıllık cooldown). Hiç olmadıysa null. */
  son_rakip_soygun_yili: number | null;
  /** Aktif büyük savaşın parametreleri; savaş yokken null. */
  buyuk_savas: BuyukSavas | null;
  /** En son büyük savaşın bittiği yıl (10 yıllık minimum cooldown takibi); hiç savaş olmadıysa null. */
  son_buyuk_savas_bitis_yili: number | null;
  /** Aktif ya da iz fazındaki veba; yoksa null. Artık ömürde bir kez değil — dalga bitince 20 yıl cooldown ile tekrarlanabilir. */
  veba: VebaDurumu | null;
  /** Karakter hayatında en az bir kez veba geçirdi mi (salt istatistik/flavor; tetiklemeyi artık bloklamaz). */
  veba_gecirdi: boolean;
  /** En son veba dalgasının (iz fazı dahil) tamamen bittiği yıl; 25 yıllık cooldown buradan sayılır. Hiç veba olmadıysa null. */
  son_veba_bitis_yili: number | null;
  /**
   * Karakter vebayı bizzat KAPTIYSA (etiket "veba_hastasi") o anki ölüm riski
   * yüzdesi (0-100). Bulaşma anında ~70 olur; her hastalık turunda `vebaHastasiOlayi`
   * olaylarının `veba_olum_riski_artis` etkisiyle ± değişir ve turda geçen zamanla
   * doğal olarak düşer; eşik altına inince iyileşilir (etiket silinir, alan 0'lanır).
   * Hasta değilken 0.
   */
  veba_olum_riski: number;
  /** Bizzat kaptığı vebayı (veba_hastasi) atlatıp iyileştiyse true (bir kereliğine, skor bonusu — bkz. hesaplaSkorKirilimi). */
  veba_hayatta_kaldi: boolean;
  /** Hapisten FİZİKSEL bir kaçışla (tünel/duvar/çamaşır arabası/gardiyan bayıltma vb. — rüşvet/af DEĞİL) çıktıysa true (bir kereliğine, skor bonusu). */
  hapis_basarili_kacis: boolean;
  /** Bir yıl sonra başlayacak savaş/veba (dedikodu sinyali için); yoksa null. */
  dunya_yaklasan: DunyaYaklasan | null;
  /** Ülkedeki savaş/veba/kriz başlangıç ve bitişlerinin kalıcı kaydı (en fazla 30, eskiden yeniye) — "Yıl" penceresindeki ülke geçmişini besler. */
  ulke_gecmisi: UlkeGecmisiKaydi[];
  /** Ömürde bir kez: borçtayken (para < 0, bütçe açığı sürerken) kilise/eş dost bir kereliğine borcun bir kısmını kapatır. true olunca bir daha tetiklenmez. */
  borc_yardimi_alindi: boolean;
  /** Kalıcı salgından korunma yatırımı; yoksa null. Bir sonraki veba dalgasında tüketilir. */
  salgin_korunma_yatirimi: SalginKorunmaYatirimi | null;
  /** Aktif tefeci kredisi; yoksa null. Aynı anda en fazla bir kredi. */
  kredi: Kredi | null;
  /** Tefecinin şu an sunduğu 2 teklifin havuz id'leri ve seçildikleri yıl (3 yılda bir ya da kredi alınınca yenilenir). */
  kredi_teklifleri: { idler: string[]; yil: number } | null;

  /** Aile ekranı etkileşim cooldown'ları: anahtar (ör. "es:hediye", "cocuk:2:oyna") → tekrar açılacağı oyun yılı. */
  aile_etkilesim_kilit: Record<string, number>;
  /** Ajanlara verilmiş, bir sonraki yıl ilerlemesinde çözülecek karanlık işler (§43 Faz 2). */
  ajan_gorevleri: AjanGorevi[];
  /** Meslek işletmesi (Tüccar); diğer mesleklerde null. */
  isletme: IsletmeDurumu | null;
  /** Karanlık işlerin bekleme süreleri: iş id'si → yeniden çevrilebileceği oyun yılı (§43 Faz 1). */
  kotu_is_kilit: Record<string, number>;
  /** Eş/çocuğun bekleyen para talebi; yoksa null (§33). */
  aile_talep: AileTalep | null;
  /** Bir sonraki aile talebinin üretilebileceği en erken yıl (yaratılışta baslangic_yili + 4). */
  aile_talep_sonraki_yil: number;

  /** Kariyer sayfası — şehri yöneten kişiyle (hükümdar/vali) ilişki (0-100, başlangıç 40). §35. */
  yonetim_iliski: number;
  /** Kariyer sayfası — mesleğe göre patron (lonca reisi / fabrika patronu / yüksek ruhban) ile ilişki (0-100, başlangıç 40). §35. */
  patron_iliski: number;
  /** Yönetim etkileşim/istek cooldown'ları: anahtar (ör. "yonetici:bagis", "patron:istek:zam") → tekrar açılacağı oyun yılı. */
  yonetim_etkilesim_kilit: Record<string, number>;
  /** Son turlarda yapılan yönetim etkileşimi sayısı (her etkileşimde +1, yılda ~2 azalır); yüksekken "çok üstüne gidiyorsun" ters tepmesi olasılığı artar. §35. */
  yonetim_yakin_etkilesim: number;
  /** Yönetimden gelen bekleyen dayatılan bağış / sadakat talebi; yoksa null. §35. */
  yonetim_talep: YonetimTalep | null;
  /** Bir sonraki yönetim talebinin üretilebileceği en erken yıl (yaratılışta baslangic_yili + 6). */
  yonetim_talep_sonraki_yil: number;

  /** Bekleyen "gecikmiş takip" geri dönüşleri (§36-benzeri) — bkz. GecikmisTakip. Boş dizi = bekleyen yok. */
  gecikmis_takipler: GecikmisTakip[];

  tur_sayisi: number;
  gecmis_olaylar: string[];
  /** Bu hayatı oluşturan cihazın (istemci_id) ÖNCEKİ hayatlarında görülen olay id'leri — yaratılışta bir kerelik doldurulur, hayat boyunca değişmez. Yalnız `olaySec`'teki tekrar-önleme penceresini (§12) genişletmek için kullanılır; "ömürde bir kez" milestone kontrolleri (§11) hâlâ yalnız `gecmis_olaylar`'a bakar, bundan etkilenmez. */
  istemci_gecmis_olaylar: string[];
  /** Bu hayatı yaratan tarayıcının rastgele istemci kimliği (varsa) — ölümde bu hayatın `gecmis_olaylar`'ını istemci geçmişine yazmak için kullanılır. Yoksa null. */
  istemci_id: string | null;
  /** Son seçimlerin göstergelere etkisi (yeni → eski değil, kronolojik; en fazla 40). Gösterge detay penceresindeki "Son seçimlerin etkisi" bölümünü besler. */
  etken_gunlugu: EtkenKaydi[];
  /**
   * Sunucu belleğinde tutulan oyun akışının (cevaplanmamış olay, zorunlu_sonraki
   * zinciri, bekleyen onTepki, Sosyalleş'e giderken kenara ayrılan ana olay) kalıcı
   * kopyası. Sunucu yeniden başlarsa (Render uykusu / deploy) bu olmadan oyuncu
   * ekrandaki olayda "Önce bir senaryo üretilmeli" hatasıyla kilitli kalıyor,
   * yolculuk/hapis zincirleri kopuyordu. Yalnız sunucu okur/yazar; istemci kullanmaz.
   * Eski kayıtlarda yok (undefined) — o durumda akış boş başlar.
   */
  oturum_akisi?: OturumAkisiKaydi | null;
  gecmis: GecmisNoktasi[];
  hayat_hikayesi: HayatOlayi[];
  aktif: boolean;
  olum_nedeni: string | null;
  /** Ölüm nedeninin iki dildeki hâli — liderlik tablosu oyuncunun o anki dilinden bağımsız
   * olarak her iki dilde gösterebilsin diye (olum_nedeni oyuncunun dilindeki kopyadır). */
  olum_nedeni_ceviri?: IkiDilMetin | null;
  /** Ölümde ana nedene ek en çok 2 katkı (sağlık kaybı kaynak sayacından; yalnız sağlıkla ölümlerde). */
  olum_katkilari?: { kod: SaglikKaynagi; tr: string; en: string }[];
  /** Son yıllarda sağlığı düşüren kaynakların yarılanan toplamı (yıl sonunda ×0,5); ölüm nedeni buradan türetilir. */
  saglik_kaybi_kaynaklari?: Partial<Record<SaglikKaynagi, number>>;
  /** true olduğunda bu oturum için liderlik tablosuna zaten bir skor kaydedildi; aynı oyunun tekrar tekrar (farklı isimlerle) gönderilmesini engeller. */
  skoru_kaydedildi: boolean;
}

export interface GecmisNoktasi {
  yil: number;
  para: number;
  saglik: number;
  un: number;
}

/** Ölüm ekranında gösterilen "hayat hikayesi" için kaydedilen önemli anlar. */
export interface HayatOlayi {
  yil: number;
  yas: number;
  ikon: string;
  baslik: string;
}

export interface EvcilHayvan {
  tur: string;
  isim: string;
  /** Edinildiği oyun yılı ve karakter yaşı. */
  edinim_yili: number;
  edinim_yasi: number;
  /** Bu hayvanın ömrü (yıl): türün ortalaması ±2 yıl rastgelelik. `edinim_yili + omur`'da doğal sebeplerle ölür. */
  omur: number;
  /** Edinirken rastgele atanan kalıcı pasif bonus (data/evcilHayvanlar.ts HAYVAN_BONUSLARI id'si). */
  bonus_id: string;
}

export interface Cocuk {
  isim: string;
  dogum_yili: number;
  yasiyor: boolean;
  /** Çocukla ilişki puanı (0-100); yeni doğan çocuk 65 ile başlar. Aile ekranındaki etkileşimlerle artar, ilgilenilmezse yılda ~0.6 düşer. Eski kayıtlarda eskiKayitGocu 60 backfill eder. */
  iliski: number;
  /** Baba mesleğine yatkınlık (Aşama 3: 15 yaşında işe alım): %70 yatkın / %20 uyumsuz / %10 nötr. Doğumda belirlenir. */
  yatkinlik?: "yatkin" | "notr" | "uyumsuz";
  /** Doğum komplikasyonunda bebek bu oyun yılında ölecek (ilk 3 yıl içinde); yoksa tanımsız. */
  erken_olum_yili?: number;
  /**
   * 15 yaşında yanında çalışma daveti: "bekliyor" (davet bekleniyor) → kabul "ise_alindi" ya da
   * red "red_tepkisi" (oyuncu öfke/sakin seçer) → "reddetti". Eski kayıtlarda tanımsız.
   */
  is_durumu?: "bekliyor" | "red_tepkisi" | "ise_alindi" | "reddetti";
  /** İşe alındıysa ekip üyesinin id'si. */
  ekip_id?: string;
}

/**
 * Eş ya da çocuğun ara sıra ilettiği, parayla karşılanan bir istek (Aile ekranında
 * "Kabul Et / Reddet" kartı olarak gösterilir). sonYil'e kadar cevaplanmazsa
 * görmezden gelinmiş sayılır: ilgili ilişki puanı ve mutluluk düşer.
 */
export interface AileTalep {
  id: string;
  kimden: "es" | "cocuk";
  kimAdi: string;
  /** kimden === "cocuk" ise cocuklar[] içindeki index; aksi halde null. */
  cocukIndex: number | null;
  tutar: number;
  /** İstenen şeyin insan-okunur adı (ör. "yeni bir at", "ipek elbise"). */
  kalem: string;
  sonYil: number;
}

/** Yönetimden (yönetici ya da patron) gelen dayatılan bağış / sadakat talebi. §35. */
export interface YonetimTalep {
  id: string;
  /** Talebi yapan hat. */
  kimden: "yonetici" | "patron";
  /** Talebi yapan kişinin adı (gösterim). */
  kimAdi: string;
  /** "bagis" = para ister; "sadakat" = para yok ama ret ilişkiyi çok düşürür. */
  tur: "bagis" | "sadakat" | "aciklama" | "vergi";
  /** İstenen para (tur === "sadakat" veya "aciklama" ise 0). "vergi" = ele kalan Kazanç'a bağlı ekstra vergi (öde / reddet / rüşvet). */
  tutar: number;
  /** Talebin insan-okunur gerekçesi (ör. "saray onarımı için bağış"). */
  kalem: string;
  sonYil: number;
}

/** 0-100 arası iki uçlu kişilik ekseni: fevrilik (0=planlayıcı, 100=fevri), merhamet (0=zalim, 100=barışçıl). */
export interface KisilikEksenleri {
  fevrilik: number;
  merhamet: number;
}

/**
 * "Derin rakip ilişkileri" (§13): meslek seçilince 2 isimli rakip üretilir
 * (rakipler[0].ad = eski tekil rakip_adi ile aynı — geriye dönük uyum).
 * `guc` = pazar payı / nüfuz (0-100, yıllar içinde yavaşça büyür); karanlık
 * işlerle kırılır, kırılan güç oyuncuya pazar payı (para + kariyer puanı)
 * olarak döner. `husumet` = rakibin oyuncuya kini (0-100); karanlık iş
 * çevirdikçe artar, yüksekken rakip misilleme yapabilir. `yenildi` olunca
 * rakip devre dışı: ne getirisi ne misillemesi kalır.
 */
export interface Rakip {
  ad: string;
  meslek: string;
  /** Rakibin müşteri sayısı (yenilmişse 0). Pay = musteri / pazar_musteri. */
  musteri: number;
  husumet: number;
  yenildi: boolean;
  /** Başlangıç payı (P'nin kesri): hamle ortalamaya dönüşünün referansı. */
  hedef_pay?: number;
  /** Bu rakibin son hamlesinin yılı (2 yıl cooldown). */
  hamle_son_yil?: number | null;
}

/**
 * Kalıcı salgından korunma yatırımı (§27): veba dalgası GELMEDEN önce para
 * harcayıp bir sonraki dalgada `vebaBaslat`'a aktarılacak taban korunma
 * kademesini (0/1/2) yükseltir. Dalga geldiğinde seçilen korunma ile bunun
 * MAX'ı kullanılır. Bir dalga bittikten sonra tüketilir (tekrar yatırım gerekir).
 */
export interface SalginKorunmaYatirimi {
  /** 0 = yok, 1 = kısmi (hekim anlaşması/temiz su), 2 = tam (karantina evi). */
  kademe: number;
  /** Bu yatırımın yapıldığı oyun yılı (flavor/gösterim). */
  yil: number;
}

/**
 * Tefeciden alınan kontrollü borç (§ "Kredi / tefeci"). Aktif tek bir kredi
 * olabilir. Anapara + faiz her yıl `kalanBorc`'a işler; ödeme oyuncunun elindeki
 * nakitten otomatik yapılır (yıllık taksit). Üst üste ödenemezse tefeci önce
 * uyarır, sonra bir mülke/servete el koyar.
 */
export interface Kredi {
  anapara: number;
  kalanBorc: number;
  /** Yıllık faiz oranı (ör. 0.12). Pazarlıkla düşebilir. */
  faizOrani: number;
  /** Yıllık taksit hedefi (kalanBorc buna göre erir). */
  yillikTaksit: number;
  alindigiYil: number;
  /** Vade (yıl); eşit yıllık taksit bu sürede bitecek şekilde hesaplanır. */
  vadeYil: number;
  /** Üst üste ödenemeyen taksit sayısı; 2'de uyarı, 3'te el koyma. */
  odenmeyenTaksit: number;
  /** Bu kredi için faiz pazarlığı yapıldı mı (kredi başına bir kez). */
  pazarlikYapildi: boolean;
}

/** Rütbe yükseldikçe emrine giren, isim ve unvanı sabit kalan bir ast; işe alınmaz/maaşı yok, salt rütbenin doğal sonucu. */
export interface Ast {
  isim: string;
  rutbe: string;
}

/** Yanına aldığın (satın aldığın/işe aldığın) yardımcı; gerçek kalitesi gizli, sadece tahmini bir aralık gösterilir. */
/** Bir ajana verilmiş, henüz çözülmemiş karanlık iş (§43 Faz 2). */
export interface AjanGorevi {
  ajanId: string;
  isId: string;
  hedefRakipAd: string | null;
  verilisYili: number;
}

export interface EkipUyesi {
  id: string;
  isim: string;
  rol: string;
  gercekKalite: number;
  tahminiMin: number;
  tahminiMax: number;
  /** Yıllık maaş gideri; her turda pasifEkonomiUygula içinde yıllık gidere eklenir. */
  maas: number;
  /** Sana olan bağlılığı (0-100); işe alınırken belirlenir, oyuncuya açıkça gösterilir. */
  sadakat: number;
  /** Kısa bir kişilik etiketi (ör. "Sadık", "Hırslı", "Korkak"); tamamen kozmetik/flavor. */
  kisilik: string;
  /** Bu üye oyuncunun çocuğuysa çocuğun adı (cocuklar[].isim ile eşleşir). */
  cocuk_isim?: string;
  /** İşletme rolü türü (aday havuzundan alınanlarda): ana = satış/üretim, maliyet = alış/hammadde, musteri = pazar payı büyümesi, guvenlik = koruma. */
  rol_turu?: IsletmeRolTuru;
  /**
   * Giriş (işe alım) yeteneği/sadakati: maaş buna göre sabittir (yalnız enflasyonla artar, §45).
   * `gercekKalite` (güncel yetenek) ve `sadakat` (güncel sadakat) çalıştıkça artar.
   */
  y_giris?: number;
  s_giris?: number;
  /** Giriş seviyesine göre enflasyonsuz yıllık maaş tabanı; güncel `maas` = maas_taban × enflasyon (yıllık güncellenir). */
  maas_taban?: number;
  /** Son bilgi sızdırma / iç hırsızlık olayı yılları (3 yıl cooldown). */
  sizdirma_son_yil?: number;
  ic_hirsizlik_son_yil?: number;
}

/** İşletme motorunda çalışanın rolü (meslek×çağ'a göre ad değişir, etkisi aynı). */
export type IsletmeRolTuru = "ana" | "maliyet" | "musteri" | "guvenlik" | "taarruz" | "savunma" | "kesif";

/** Aday tipi: Yetenek/Sadakat aralığını ve maaş bandını belirler (data/meslekProfilleri.ts ADAY_TIP_ARALIKLARI). */
export type IsletmeAdayTipi = "serseri" | "sadik_cirak" | "siradan" | "usta_guvenilmez" | "usta_sadik";

/** Hat fiyat politikası: piyasa fiyatının %20/%10 altı/üstü (5 aralık). */
export type IsletmeFiyat = "eksi20" | "eksi10" | "normal" | "arti10" | "arti20";

/** Stok hedefi (işletme geneli): beklenen talebe göre ne kadar stok tutulacağı. */
export type IsletmeStokHedefi = "az" | "normal" | "fazla";

/** İşletmedeki bir ürün hattı (Tüccar: sektör, Zanaatkâr: hedef pazar…). */
export interface IsletmeHat {
  id: string;
  acik: boolean;
  stok: number;
  /** ESKİ alanlar (sipariş sistemi kaldırıldı, motor yok sayar; eski kayıt uyumu için tipte kalır). */
  otomatik: boolean;
  siparis: number;
  fiyat: IsletmeFiyat;
  /** Geçen yılki talep / satış (otomatik sipariş + ekran gösterimi). */
  son_talep: number;
  son_satis: number;
}

/** Piyasada olup biten bir şey (oyuncuya haber olarak gösterilir). Metin sunucudan iki dilli gelir. */
export interface PiyasaHaberi {
  yil: number;
  simge: string;
  /** OYUNCU için yönü: müşterilerine artı / eksi / belirgin etkisi yok. */
  yon: "olumlu" | "olumsuz" | "notr";
  grup: "rakip" | "kucuk" | "dunya";
  kod: string;
  metin: { tr: string; en: string };
  /** Oyuncunun müşteri sayısındaki işaretli (yuvarlanmış) değişim. */
  musteri: number;
}

/** Süreli piyasa etkisi: alış maliyeti ya da talep çarpanı (1 + deger). */
export interface PiyasaEtkisi {
  tur: "alis_maliyeti" | "talep";
  deger: number;
  bitis: number;
}

/** Yıl sonu dökümündeki uyarı: kod + isteğe bağlı hat/isim; metin istemcide çevrilir. */
export interface IsletmeUyari {
  kod:
    | "stok_bitti"
    | "alim_yetersiz"
    | "fazla_stok"
    | "calisan_ayrildi"
    | "kitle_kaybi"
    | "uretim_tavani"
    | "hirsizlik"
    | "sizdirma"
    | "ic_hirsizlik"
    | "rakip_saldiri"
    | "vergi_indirimi_bitti"
    | "imtiyaz_bitti"
    | "bina_tasti"
    | "asiri_olay"
    | "mezun"
    | "firar"
    | "savas_sonu"
    | "esir"
    | "seferberlik_terhis"
    | "kiralik_cekildi"
    | "limit_asimi_seferber"
    | "baris_catisma"
    | "savas_ganimet"
    | "kale"
    | "madalya"
    | "yagma"
    | "savas_kayip"
    | "savas_catisma"
    | "kazanc_ozet"
    | "kesif_savas"
    | "yarali_iyilesti"
    | "limit_asimi"
    | "savas_saglik";
  hat?: string;
  isim?: string;
  /** hırsızlık sonucu / rakip saldırı türü (istemci metni bunlardan kurar). */
  sonuc?: "agir" | "rahat" | "kismi" | "engellendi" | "sans" | "musteri_calma" | "iftira" | "sabotaj" | "baskin" | "nakit" | "kumbara" | "muridcalma" | "bidat" | "aforoz" | "yangin" | "engizisyon" | "er_ayartma" | "entrika" | "firar";
  /** Rakip saldırısı: saldıran rakibin adı, güvenlik engelledi mi, içerden sızma var mı, kaybedilen müşteri (ondalık), şöhret ve stok kaybı. */
  rakip?: string;
  engellendi?: boolean;
  sizma?: boolean;
  musteriKaybi?: number;
  sohretKaybi?: number;
  /** Dini saldırılarda ahlak ve otorite kaybı (puan). */
  ahlakKaybi?: number;
  otoriteKaybi?: number;
  /** Çalınan/azalan ürün oranı (%) ve nakit hasarı (%, geçen yıl brüt kârına göre); tutar olarak da `tutar`. */
  urunYuzde?: number;
  nakitYuzde?: number;
  tutar?: number;
  /** `savas_ganimet`: toplam (brüt) ganimet, askerlere pay ve oranı (%). `tutar` = size kalan. */
  brut?: number;
  erPayi?: number;
  oran?: number;
  /** Birlik (Asker) uyarıları: sayı (firar eden/ölen/terhis olan er, esir) ve savaş sonucu ("zafer" | "yenilgi"). */
  sayi?: number;
  /** savas_kayip: aynı olayda yaralanan er sayısı. */
  yaralanan?: number;
  /** kesif_savas: düşmanın baskın birliği ve tahmini güç aralığı (rakip = düşman adı, sayi = savaşın başlayacağı yıl). */
  dusmanTur?: string;
  gucAralik?: [number, number];
  /** baris_catisma: baskın (savunmada) mı av mı; düşmanın tahmini ölüsü. */
  baskin?: boolean;
  dusmanOlu?: number;
  /** savas_kayip: kaybın kaynağı (görev / çatışma / savaş) ve görev adları. */
  kaynak?: "gorev" | "catisma" | "savas";
  kaynakAd?: { tr: string; en: string };
  savasSonucu?: "zafer" | "yenilgi";
  /** savas_sonu: sonuca göre şöhret değişimi (işaretli). */
  sohretDegisim?: number;
  /** Barış çatışması (haydut / sınır) türü. */
  catismaTur?: "haydut" | "sinir";
  /** kazanc_ozet: yıl başında beklenen net ve fark nedeni (gerçekleşen `tutar`). */
  beklenen?: number;
  sebep?: "ganimet" | "kayip" | "piyasa";
  /** savas_catisma: karar savaşının kıyas dökümü (kıyaslanan güçler ve iki tarafın zarı, %). */
  catisma?: { yil: number; inisiyatif: "saldiri" | "savunma"; oyuncuGuc: number; dusmanGuc: number; oyuncuZar: number; dusmanZar: number; kanatZafer: boolean; genelZafer: boolean };
}

export interface IsletmeDokum {
  yil: number;
  satis: number;
  alim: number;
  /** Dükkân gideri: depo bakımı + yatırım kademelerinin yıllık masrafı (v14). */
  depoMasrafi: number;
  /** Dükkân giderinin yatırım kısmı (v14); eski kayıtlarda yok. */
  yatirimMasrafi?: number;
  /** Lonca aidatı: satışın %3'ü (v8.2). */
  loncaAidati: number;
  /** satış − alım − depo masrafı (çalışan maaşı ayrıca giderlerde). */
  brutKar: number;
  borcOdeme: number;
  /** brutKar − borcOdeme − vergi − (hırsızlık nakit hasarı) (oyuncunun cebine giren, eksi olabilir). */
  net: number;
  /** Yıllık vergi tutarı ve o yılki oran (0-1). */
  vergi: number;
  vergiOrani: number;
  /** Yıl sonu pazar payı (0-100 yüzde), müşteri sayısı ve bu yılki değişimi, toplam pazar büyüklüğü. */
  pazarPayi: number;
  musteri: number;
  musteriDegisim: number;
  pazarMusteri: number;
  /** v11: yıllık çalışan maaşları toplamı, hırsızlık/baskın nakit hasarı, tazminat vb. ek gider ve çürüyen malın alış değeri (eski kayıtlarda yok → 0). */
  calisanMaasi?: number;
  nakitHasar?: number;
  ekstraGider?: number;
  curumeKaybi?: number;
  hatlar: { id: string; talep: number; satilan: number; alinan: number; stokSonu: number; birimMaliyet?: number; birimFiyat?: number }[];
  /** Üretim modundaki mesleklerde (Zanaatkâr) o yılın üretim tavanı ve kullanılan miktar. */
  uretim?: { tavan: number; kullanilan: number };
  /** Din Adamı (cemaat modu) yıl dökümü: bağış/faaliyet ayrıntıları. `satis` toplam gelir, `alim` faaliyet+ayin masrafı, `depoMasrafi` bina bakımı, `loncaAidati` teşkilat aidatıdır. */
  cemaat?: {
    gelmeOrani: number;
    gelen: number;
    kapasite: number;
    bagis: number;
    faaliyetler: { id: string; gelir: number; masraf: number }[];
    ayinMasrafi: number;
    yardim: number;
    fanatiklik: number;
  };
  /** Asker (birlik modu) yıl dökümü. `satis` toplam gelir, `alim` görev+erzak+er masrafı, `depoMasrafi` kışla+teçhizat bakımı, `loncaAidati` 0'dır (Asker aidat/vergi ödemez). */
  birlik?: {
    sold: number;
    erBasiGelir: number;
    gorevGeliri: number;
    ganimetPara: number;
    /** Önceki yıl çözülen haydut/sınır çatışmalarının ganimeti (net; gelire dahildir, hazine payına tabidir). */
    catismaGanimeti?: number;
    savasOdenegi?: number;
    yagmaPara?: number;
    kiralikMasrafi?: number;
    kaleGeliri?: number;
    devletPayi: number;
    erPayi: number;
    erMasrafi: number;
    erzak: number;
    techizatBakimi: number;
    guc: number;
    moral: number;
    talim: number;
    firar: number;
    olen: number;
    /** Tam sayı: o yıl yaralanan, tedavi gören ve iyileşen er sayıları. */
    yaralanan?: number;
    yarali?: number;
    iyilesen?: number;
    tedaviGideri?: number;
    limitAsimGideri?: number;
  };
  uyarilar: IsletmeUyari[];
}

export interface IsletmeAday {
  id: string;
  isim: string;
  rol: string;
  rolTuru: IsletmeRolTuru;
  tip: IsletmeAdayTipi;
  gecmis: { tr: string; en: string };
  /** Kesin Yetenek (20–90) ve Sadakat (10–80); oyuncuya olduğu gibi gösterilir. */
  yetenek: number;
  sadakat: number;
  /** Enflasyonsuz yıllık maaş tabanı (giriş seviyesine göre sabit) — güncel maaş = maas_taban × enflasyon. */
  maas_taban: number;
}

/** Din Adamı cemaat işletmesi politikaları (v10). */
export type CemaatBagis = IsletmeFiyat;
export type CemaatKitle = "alt" | "genel" | "ust";
export type CemaatYardim = "dusuk" | "orta" | "yuksek";
export type CemaatTon = "ilimli" | "dengeli" | "atesli";

export interface CemaatDurumu {
  bagis: CemaatBagis;
  kitle: CemaatKitle;
  yardim: CemaatYardim;
  ton: CemaatTon;
  /** 0-100: yavaş artar, bağış oranını yükseltir ama inanan kaçışı, otorite kaybı ve aşırılık riski getirir. */
  fanatiklik: number;
  /** Seçilen öğreti id'leri (rütbe seviyesi başına bir). */
  ogretiler: string[];
  /** Seçilmeyi bekleyen öğreti seviyesi; doluysa oyun devam etmez. */
  bekleyen_ogreti: number | null;
  mezun_son_yil: number | null;
  asiri_son_yil: number | null;
}

// ── Asker "birlik" modu (2026-11) ─────────────────────────────────────────────
export type BirlikKalite = "dusuk" | "orta" | "yuksek";
/** Orduda pay alan özel birlik türleri (kuşatma ayrı bir seviyedir). */
export type BirlikTur = "okcu" | "suvari" | "mizrakli" | "zirhli" | "kusatma";
export type BirlikGanimetPayi = "az" | "dengeli" | "comert";
export type BirlikTalim = "hafif" | "orta" | "agir";
export type BirlikArazi = "ova" | "dag" | "orman";
export type BirlikRol = "onc" | "ana" | "yedek";
/** Savaş planındaki ikmal kararı: yalnız üç yağma türü. */
export type BirlikIkmal = "yagma_sert" | "yagma_orta" | "yagma_yumusak";
export type BirlikEsirKarari = "idam" | "serbest" | "sat" | "karma";
export type BirlikSeferberlik = "genel" | "secme";

/** Bir savaş yılının oyuncu kararları (Savaş Kararları penceresi). */
export interface BirlikSavasKarari {
  /** Kararın verildiği oyun yılı. */
  yil: number;
  /** Bu yılın karar adımları (sırayla): "seferberlik" | "arazi" | "rol" | "inisiyatif" | "ikmal" | "esir". */
  adimlar: string[];
  /** Tamamlanan adım sayısı (adimlar.length'e ulaşınca kararlar tamamdır). */
  adim: number;
  /** Zorunlu inisiyatif (oyuncu seçemiyorsa: emir saldırı / düşman saldırısı savunma); seçebiliyorsa null. */
  inisiyatif_zorunlu: "saldiri" | "savunma" | null;
  /** Düşman baskını: zorunlu savunma düşman saldırı tarafı üstünken geldi (pusu cezası uygulanır). */
  baskin?: boolean;
  seferberlik: BirlikSeferberlik | null;
  /** İstenen arazi (gerçekleşme ihtimali rütbeye bağlı); null = bölge zarına bırak. */
  arazi: BirlikArazi | null;
  rol: BirlikRol;
  /** Oyuncu seçebiliyorsa seçtiği, aksi halde null (zorunlu olanı motor yazar). */
  inisiyatif: "saldiri" | "savunma" | null;
  ikmal: BirlikIkmal;
  esir: BirlikEsirKarari;
}

/** Barış çatışması (haydut / sınır): çıktığında oyuncu karar verene dek zaman ilerlemez. */
export interface BirlikCatismaBekleyen {
  yil: number;
  tur: "haydut" | "sinir";
  /** Baskın: oyuncu savunmaya mecbur; değilse karşılaşma (saldırı ya da savunma seçilir). */
  baskin: boolean;
  dusmanTur: "okcu" | "suvari" | "mizrakli" | "zirhli" | "karma";
  /** Çatışma senaryosu (v67): tür × yön başına 4 senaryodan biri; eski kayıtta yok (arazisiz çözülür). */
  senaryoId?: string;
  /** Senaryonun arazisi (barış çatışmasında da arazi gücü etkiler). */
  arazi?: BirlikArazi;
  /** Düşmanın o çatışma için çekilmiş mutlak gücü (oyuncuya aralık olarak gösterilir). */
  dusmanGuc: number;
  /** Zafer serisi: bu karşılaşmada düşmana uygulanan güç çarpanı (>1; yoksa uygulanmadı). */
  hazirlik?: number;
}

/** Çatışma karar penceresi: iki tarafın saldırı/savunma gücü. */
export interface CatismaKarariDurumu {
  tur: "haydut" | "sinir";
  baskin: boolean;
  dusmanTur: string;
  ad: { tr: string; en: string };
  /** Senaryo adı/metni ve arazi (eski kayıtta null). */
  senaryo: { ad: { tr: string; en: string }; metin: { tr: string; en: string }; arazi: BirlikArazi; araziAd: { tr: string; en: string }; araziSimge: string } | null;
  /** Bu arazide açık özel birliklerinin saldırıda/savunmada güçlü (≥1,15) ve zayıf (≤0,90) olanları (ad listeleri). */
  birlikArazi: { saldiriGuclu: { tr: string; en: string }[]; saldiriZayif: { tr: string; en: string }[]; savunmaGuclu: { tr: string; en: string }[]; savunmaZayif: { tr: string; en: string }[] } | null;
  oyuncu: { saldiri: number; savunma: number };
  dusman: { saldiri: [number, number]; savunma: [number, number] };
  /** Zafer serisi: düşman seni tanıyor, bu sefer hazırlıklı (sayı gösterilmez). */
  hazirlikli?: boolean;
}

/** Çatışma sonuç ekranı. */
export interface CatismaSonucuGorunum {
  tur: "haydut" | "sinir";
  baskin: boolean;
  inisiyatif: "saldiri" | "savunma";
  zafer: boolean;
  oyuncuGuc: number;
  dusmanGuc: number;
  olu: number;
  yarali: number;
  firar: number;
  kalanEr: number;
  dusmanOlu: number;
  /** Size kalan ganimet (asker payı düşülmüş net + esir parası); yıl sonunda Kazanç'a eklenir ve vergilenir. */
  ganimet: number;
  /** Ganimetin toplamı (brüt), askerlere giden pay ve oranı (%). `ganimetBrut = ganimetErPayi + net`. */
  ganimetBrut: number;
  ganimetErPayi: number;
  ganimetPayOrani: number;
  esir: number;
  nakitHasar: number;
  talim: number;
  /** Çatışmada kaybedilen sağlık (rütbe/tabip/revir sonrası). */
  saglik?: number;
  /** Sonuca göre şöhret değişimi (işaretli). */
  sohret?: number;
}

/** Savaş Günü sonucu (Savaş Sonucu ekranı): güçler, zarlar, kayıplar, düşman kaybı tahmini, ganimet tahmini. */
export interface SavasGunuSonucu {
  yil: number;
  /** Düşman baskın yaptı: savunmaya zorlandın ve pusu cezası aldın. */
  baskin?: boolean;
  /** Genel savaş sonucu ve cephedeki kanat sonucu. */
  zafer: boolean;
  kanatZafer: boolean;
  arazi: BirlikArazi;
  inisiyatif: "saldiri" | "savunma";
  oyuncuGuc: number;
  dusmanGuc: number;
  /** Zarlar (%, ±8). */
  oyuncuZar: number;
  dusmanZar: number;
  /** Bizim kaybımız (tam sayı) ve kalan er. */
  olu: number;
  yarali: number;
  firar: number;
  /** Kiralık ordu (paralı) kaybı bu savaşta: ölü ve yaralı (firar yok). */
  kiralikOlu?: number;
  kiralikYarali?: number;
  kalanEr: number;
  /** Düşmanın tahmini kaybı ("~"). */
  dusmanOlu: number;
  /** Zaferde savaş sonunda tek seferde gelecek net ganimet tahmini ve beklenen esir (yenilgide 0). */
  ganimetTahmini: number;
  ganimetBrutTahmini: number;
  ganimetErPayiTahmini: number;
  ganimetPayOrani: number;
  esirTahmini: number;
  /** Talim değişimi (yıl sonunda işlenir). */
  talim: number;
}

/** Aktif savaştaki birlik durumu (savaş bitince null). */
export interface BirlikSavasDurumu {
  /** Savaş başlarken (seferberlikten önce) er sayısı; savaş sonu terhis bu sayının altına inmez. */
  er_once?: number;
  baslangic_yili: number;
  /** Savaş başında seçilen seferberlik türü (null = henüz seçilmedi). */
  seferberlik: BirlikSeferberlik | null;
  /** Seferberlikle gelen ve hâlâ hayatta olan erlerin sayısı (sağlam + yaralı); savaş sonunda zaferde %35–45'i, yenilgide %20–25'i kadroda kalır. */
  seferberlik_er: number;
  /** Seferberlik erlerinden yaralı olanlar (b.yarali'nin alt kümesi). */
  seferberlik_yarali?: number;
  /** Seferberlikle gelenlerin teçhizat kalitesi (seçilen kademeye göre). */
  seferberlik_kalite?: BirlikKalite;
  /** Savaşın kaçıncı yılı (1'den başlar); 3. yılda tek karar savaşı yapılır. */
  yil_sayac?: number;
  /** Karar savaşının sonucu (henüz yapılmadıysa null). */
  sonuc?: "zafer" | "yenilgi" | null;
  /** Savaş başı toplam er (savaş öncesi + seferberlik) ve savaş boyu birikmiş ölü/firar (tavan için). */
  baslangic_toplam?: number;
  olu_toplam?: number;
  firar_toplam?: number;
  /** Bu yıl gerçekleşen arazi ve inisiyatif. */
  arazi: BirlikArazi;
  inisiyatif: "saldiri" | "savunma";
  /** Düşmanın, ulusal ordu gücüne oranı (0,85-1,25). */
  dusman_orani: number;
  /** Düşmanın baskın birliği (taş-kağıt-makas bonusu için). */
  dusman_tur: BirlikTur | "karma";
  /** Son karar savaşının dökümü: kıyaslanan güçler (saldırıdaysan senin saldırın ↔ düşman savunması; savunmadaysan tersi) ve iki tarafın zarı (%, ±8). */
  son_catisma?: {
    yil: number;
    inisiyatif: "saldiri" | "savunma";
    oyuncuGuc: number;
    dusmanGuc: number;
    oyuncuZar: number;
    dusmanZar: number;
    kanatZafer: boolean;
    genelZafer: boolean;
  };
  /** Savaş Günü yıl içinde pencere onaylanınca hemen çözülür; yıl işleme aynı savaşı tekrar atmaz ve kaybı ikinci kez uygulamaz. */
  gun_cozuldu_yil?: number;
  gun_gosterildi?: boolean;
  gun_catisma?: { kanatZafer: boolean; genelZafer: boolean; oran: number; arazi: BirlikArazi; inisiyatif: "saldiri" | "savunma" };
  gun_sonucu?: SavasGunuSonucu;
  kanat_zafer: number;
  kanat_yenilgi: number;
  /** Genel savaş sonucu: şimdiye dek kazanılan / kaybedilen yıl sayısı. */
  genel_zafer: number;
  genel_yenilgi: number;
  /** Savaş başında seçilen komutan emri (savaş boyu sabit). */
  emir?: string | null;
  /** Kiralık ordu: savaş süresince tutulan eğitimli paralı sayısı. */
  kiralik_er?: number;
  /** Kiralık erlerden yaralı olanlar (savaş gücüne katılmaz, ordu yaralılarıyla aynı hızda iyileşir; ücret yine ödenir). */
  kiralik_yarali?: number;
  /** Savaşın ilk iki yılı için çekilmiş plan: yıl başına ölü/yaralı/firar % (ordunun yüzdesi; çarpanlar öncesi), iki yılın toplamı ≤ SAVAS_ON_YIL_TAVANI. */
  on_yil_plan?: { olu: [number, number]; yarali: [number, number]; firar: [number, number]; sefer?: [number, number] };
  /** Ön yıllarda şimdiye kadar uygulanan toplam kayıp % (çarpanlar sonrası). */
  on_yil_kullanilan?: number;
  /** Zafer serisi bonusu: bu savaşta düşmana uygulanan güç çarpanı (savaş başında çekilir; yoksa 1). */
  hazirlik?: number;
  /** Savaş başında çekilen toplam ham sağlık bedeli (5–20) ve şimdiye dek uygulanan ham kısmı. */
  saglik_plan?: number;
  saglik_uygulanan?: number;
  /** Savaş boyunca oyuncunun gerçekten kaybettiği sağlık (rütbe/tabip/revir sonrası). */
  saglik_kaybi?: number;
  /** Seferber erlerin giriş talimi (etkin talim ağırlıklı ortalaması için; ordunun gerçek talimi bozulmaz). */
  seferberlik_talim?: number;
  /** Savaş planında (ilk yıl) seçilen ikmal; savaş boyu geçerlidir, yalnız Ordu ekranından değiştirilebilir. */
  ikmal?: BirlikIkmal;
  /** Esirlerin kaderi (Rütbe 3+): ilk esir çıkınca bir kez sorulur, savaş boyu geçerlidir. Verilene dek "karma". */
  esir_karari?: BirlikEsirKarari | null;
  /** İlk esir alındı ve karar bekliyor (Rütbe 3+). */
  esir_bekliyor?: boolean;
}

export interface BirlikDurumu {
  /** Kalite başına er sayısı; toplamı `meslek_musteri` ile aynıdır (motor senkron tutar). */
  kalite: Record<BirlikKalite, number>;
  /** Yeni gelen erlerin kalitesi (ücretli). */
  hedef_kalite: BirlikKalite;
  /** Teçhizat kalitesi değişimine kilit: bu yıla kadar değiştirilemez (5 yıl). */
  kalite_kilit_bitis: number | null;
  /** Özel birlik seviyesi (0-3): seviye arttıkça seçili tür sayısı artar (1/2/3), toplam pay %15/%20/%25. */
  birlik_seviye: number;
  birlik_turler: BirlikTur[];
  birlik_kilit_bitis: number | null;
  /** Kuşatma kolu / topçu bataryası seviyesi (0-2); pay almaz. */
  kusatma_seviye: number;
  /** Talim / savaş tecrübesi (0-100): ordunun ortalama eğitimi. */
  talim: number;
  talim_politikasi: BirlikTalim;
  /** v55 dengesi: moral/talim nötr 50, ±%25 etki (eski kayıtlarda talim en az 50'ye çekilir). */
  denge_v55?: boolean;
  ganimet_payi: BirlikGanimetPayi;
  /** Ganimet payı en erken bu oyun yılında yeniden değiştirilebilir (5 yılda bir); yoksa/null = serbest. */
  ganimet_kilit_bitis?: number | null;
  /** Çatışma ganimeti (asker payı düşülmüş net + esir parası): olay anında cebe yazılmaz, o yılın Kazanç'ına eklenir ve hazine payına tabi olur (v67 Madde 8). */
  ganimet_birikimi?: number;
  /** v72: sefer kabulünde tek seferlik ödenek; yıl sonunda Kazanç'a girer (vergilenir), ayrı bütçe kalemidir. */
  sefer_odenegi?: number;
  /** v72: aktif sefer (kabulde kurulur, sefer bitince silinir). `dusman_orani`: düşmanın gerçek gücünün referansa oranı (±%5, kabulde çekilir). */
  sefer?: { dusman_orani: number; yenildi: boolean; yer?: string } | null;
  moral: number;
  /** Açık görev id'leri (slot sayısı rütbeyle). */
  gorevler: string[];
  /** Seçilen doktrin id'leri (rütbe seviyesi başına bir). */
  doktrinler: string[];
  /** Seçilmeyi bekleyen doktrin seviyesi; doluysa oyun devam etmez. */
  bekleyen_doktrin: number | null;
  /** v75: büyük savaş zaferinden sonra Sat / İdam / Orduya kat kararını bekleyen esir sayısı (tam sayı). */
  esir_bekleyen: number;
  /** Son hesaplanan askerî güç (pazar payı bunu okur; her değişimde yenilenir). */
  guc: number;
  savas: BirlikSavasDurumu | null;
  /** Bu yılın savaş kararları (savaş yoksa null). */
  savas_karari: BirlikSavasKarari | null;
  /** Kuşatma/sefer sonrası kalıcı bonus için: ele geçirilen kale sayısı (ek sistem, şimdilik 0). */
  kale: number;
  /** Bir sonraki çatışmanın zarına eklenen geçici bonus (olay/karar etkisi; yıllık çözümde tüketilir). */
  zar_bonusu: number;
  /** Erzak karşılama oranı (0-1): 1 = yeterli. Savaş kararları/kıtlık düşürür, yıllık çözümde yeniden hesaplanır. */
  erzak_oran: number;
  /** Sonraki barış çatışmasına kalan bekleme (yıl); savaşta DURUR, çatışmadan sonra BARIS_BEKLEME yıl. */
  baris_bekleme?: number;
  /** Her tür için (haydut, sınır, büyük savaş) arka arkaya zafer sayısı; yenilgide sıfırlanır; ≥3 iken düşman +%10–15 güçlenir. */
  zafer_serisi?: { haydut: number; sinir: number; savas: number };
  /** Ömür boyu toplam zafer sayıları (seri sıfırlansa da kalır; 'Fatih' hayat amacı için, v67 Madde 7). */
  zafer_toplam?: { haydut: number; sinir: number; savas: number };
  /** Çıkmış ama oyuncunun henüz karar vermediği barış çatışması (karar verilene dek zaman ilerlemez). */
  catisma_bekleyen?: BirlikCatismaBekleyen | null;
  /** Son yıl işlemeden bu yana barış çatışması çözüldü mü (v70: barış sağlık toparlanması yalnız çatışmasız yılda). */
  catisma_cozuldu?: boolean;
  /** Ele geçirilen her kalenin yıllık net geliri (enflasyonsuz). */
  kale_gelir?: number[];
  /** Ordunun bir kısmı seferde (Haçlı/sefer yolculuğu) mi. */
  seferde?: boolean;
  /** Tedavi gören yaralı er sayısı (kadroda sayılır; görev ve savaş gücüne katılmaz). */
  yarali?: number;
  /** Yıllık iyileşen yaralı sayısı (yaralı eklenince ceil(yaralı ÷ süre) ile yenilenir). */
  yarali_hizi?: number;
}

/** Meslek işletmesi (şu an yalnız Tüccar; 2026-10 dikey dilim). Diğer meslekler null → eski maaş sistemi. */
export interface IsletmeDurumu {
  hatlar: IsletmeHat[];
  /** Kalıcı yatırım kademeleri (id → 0-3). */
  yatirimlar: Record<string, number>;
  /** Her yatırım kademesi için ÖDENEN tutar (id → kademe sırasıyla); kapasite kademesi düşürülürken iadenin %40'ı bundan hesaplanır. Eski kayıtlarda yoksa güncel fiyat varsayılır. */
  yatirim_odenen?: Record<string, number[]>;
  /** Tedarikçiye veresiye borç (faizsiz); kârdan %60'a kadar yıllık kapanır. */
  tedarikci_borcu: number;
  son_dokum: IsletmeDokum | null;
  adaylar: IsletmeAday[];
  /** Aday listesinin son yenilendiği yıl (3 yılda bir yenilenir). */
  aday_yili: number;
  /** Gümrük rüşveti etkisi: bu oyun yılına kadar alış maliyeti %15 düşük (§45). */
  gumruk_indirim_bitis?: number;
  /** @deprecated v12: stok hedefi kalktı (depo elle doldurulur); eski kayıtlarda göçte silinir. */
  stok_hedefi?: IsletmeStokHedefi;
  /** v12: bu yıl elle yapılan mal alımlarının toplam tutarı ve hat başına adetleri (yıl sonunda sıfırlanır). */
  yil_alim?: number;
  yil_alinan?: Record<string, number>;
  /** Geçen yıl toplam talebin karşılanamayan oranı (0-1). Üst üste iki yıl eşik aşılınca müşteri kaybı hesaplanır. */
  onceki_karsilanamayan_orani?: number;
  /** Yıl başı otomatik depo dolumu paranın (+veresiye hakkının) yetmemesi yüzünden eksik kaldı mı; yıl sonu uyarısı için. */
  alim_yetersiz?: boolean;
  /** Son dış hırsızlık yılı (bilgi). */
  hirsizlik_son_yil?: number | null;
  /** v20: bir sonraki dış hırsızlık yılı (takvim: önceki olaydan 9-11 yıl sonra; ilk 7 yıl yok). */
  hirsizlik_sonraki_yil?: number | null;
  /** v20: yıl başı piyasa sapması: hat başına alış ±%3, satış ±%2 (o yıl sabit). */
  piyasa_sapma?: Record<string, { alis: number; satis: number }>;
  piyasa_sapma_yili?: number;
  /** v20: otomatik depo doldurma — açıkken her yıl başı depo seçilen yüzdeye para yettiği kadar dolar. */
  depo_oto?: { acik: boolean; yuzde: number };
  /** v15: işletmenin kurulduğu çağ (depo kapasite tablosu çağa göre). */
  cag?: string;
  /** v24: işletmenin sahibi meslek (depo kapasite tablosu meslek × çağ). */
  meslek?: string;
  /** v11: oyun başında seçilen ana ürün (hat id); bonusu yalnız o hatta uygulanır. Seçim yapılmamış/eski oyunlarda yok. */
  ana_urun?: string | null;
  /** İşletmenin kurulduğu oyun yılı (ilk ISLETME_GUVENLI_YIL yıl dış hırsızlık ve rakip saldırısı yok; eski kayıtlarda yok → baslangic_yili). */
  baslangic_yili?: number;
  /** Otoriteden alınan süreli imtiyazlar: imtiyaz id → bitiş yılı (pazar_imtiyazi, gumruk_muafiyeti, tekel_ruhsati, hammadde_tahsisi, atolye_ruhsati, vakif_muafiyeti, kutsal_gun_imtiyazi). */
  imtiyazlar?: Record<string, number>;
  /** Tekel ruhsatı verilen hat (ruhsat süresince satış fiyatı +%10). */
  tekel_hat?: string | null;
  /** Yalnız Din Adamı (cemaat modu). */
  cemaat?: CemaatDurumu;
  /** Yalnız Asker (birlik modu). */
  birlik?: BirlikDurumu;
}

/** Dünya dönemi "sıcak ürün" bilgisi (deterministik) — kart etiketi için. */
export interface IsletmeSicakUrun {
  hatId: string;
}

/** Yasa dışı eylem büyüklük sınıfı (aranma artışı aralıkları: gameEngine.SUC_SINIFI_ARALIKLARI). "agir" = suçüstü yakalanma. */
export type SucSinifi = "kucuk" | "orta" | "buyuk" | "agir";

/** İfşa kuyruğu kaydı: `yil`'da, `sinif` büyüklüğündeki suç açığa çıkar. */
export interface IfsaKaydi {
  yil: number;
  sinif: SucSinifi;
  baslik: string;
}

/** Aranma bildirimi (açılır pencere). Polis uyarısı yanıtlanana dek kalır. */
export interface AranmaBildirimi {
  id: string;
  tur: "ifsa" | "polis_uyari" | "baskin";
  yil: number;
  /** ifsa: açığa çıkan olayın başlığı. */
  baslik?: string;
  /** ifsa: aranma/ahlak değişimi. */
  aranmaArtis?: number;
  ahlakDusus?: number;
  /** polis_uyari: indirimsiz tam / yarım kefaret tutarı. */
  tutar?: number;
  yarimTutar?: number;
  /** baskin: kaçıp kaçmadığı, hapse girdiyse ceza (yıl). */
  kacti?: boolean;
  ceza?: number;
}

export interface SonucEtkisi {
  para?: number;
  un?: number;
  ahlak?: number;
  saglik?: number;
  mutluluk?: number;
  yeni_meslek?: string;
  olum?: boolean;
  olum_sansi?: number;
  mesaj: string;
  detay?: string;
  etiket_ekle?: string[];
  etiket_sil?: string[];
  durum_ekle?: Durum;
  /** Belirtilen id'lere sahip aktif durumları (ör. bağımlılık) kaldırır. */
  durum_sil?: string[];
  ulke_etkisi?: Partial<UlkeDurumu>;
  /** Bir veba başlatan seçenekte (ulke_etkisi.vebada = true), o seçimin sağladığı korunma düzeyi: 0/1/2. vebaBaslat'a aktarılır. */
  veba_koruma?: number;
  /** Karakter veba hastasıyken (etiket "veba_hastasi") `veba_olum_riski`'ni değiştirir; ± olabilir (hekim/tedavi negatif, ihmal/şarlatan pozitif). Yalnız hastayken anlamlı, 0-100 clamp. */
  veba_olum_riski_artis?: number;
  maas_carpani?: number;
  dost_puani?: number;
  rakip_puani?: number;
  /** true ise bölgeye uygun rastgele bir isimle evlenilir (es_adi atanır). */
  es_ata?: boolean;
  es_puani?: number;
  /** true ise eşe vakit ayrıldı sayılır: ihmal sayacı (es_son_zaman_yili) bu yıla çekilir. */
  es_ilgi_gosterildi?: boolean;
  /** true ise bekar karakter için bir tanışma (göz göze gelme) başlar (`aktif_tanisma`). */
  tanisma_baslat?: boolean;
  /** true ise (göz göze fırsatından vazgeçildi): evliyse sadakat ödülü verilir. */
  tanisma_vazgec?: boolean;
  /** true ise eş kaybedilir (boşanma/ölüm): es_adi null'a döner, medeni:evli etiketi kaldırılır. */
  es_kaybet?: boolean;
  cocuk_ekle?: number;
  /** true ise yaşayan çocuklardan rastgele biri kaybedilir. */
  cocuk_kaybet?: boolean;
  /** Yaşayan TÜM çocukların ilişki puanına uygulanan delta (± olabilir); §33. */
  cocuk_iliski?: number;
  /** Belirtilirse bir sonraki olay havuzdan rastgele seçilmez, doğrudan bu id ile gelir. */
  zorunlu_sonraki?: string;
  /**
   * Belirtilirse `zorunlu_sonraki`'nin YERİNE geçer: bir sonraki olay bu id
   * listesinden rastgele seçilir (mümkünse `gecmis_olaylar`'da hiç görülmemiş
   * olan tercih edilir) — sabit, tek-id'li zincirlerin ("her seferinde aynı
   * yolculuk") aksine her oynanışta farklı bir dal izlenmesini sağlar (§17,
   * "az olay var" turu Yol A). İki alan birlikte varsa bu öncelikli.
   */
  zorunlu_sonraki_havuzu?: string[];
  /** Belirtilirse yeni bir ekip üyesi eklenir; gerçek kalitesi gizlice hesaplanır. */
  ekip_ekle?: { rol: string; tahminGenisligi: number };
  /** true ise ekipten rastgele biri kaybedilir (görevden dönmeme, ayrılma vb.). */
  ekip_kaybi?: boolean;
  /** Belirtilirse bu role sahip ekip üyesi kaybedilir (rastgele değil, hedefli). */
  ekip_sil?: string;
  /** Belirtilirse karakter bu hizbe katılır (state.hizip'e yazılır, ayrıca "hizip:X" etiketi eklenir). */
  hizip_ata?: string;
  /** Asker'e özel: ordu_techizat_seviyesi'ni artırır (0-100 aralığında kelepçelenir). */
  ordu_techizat_artis?: number;
  /** Asker (birlik modu): ordunun er sayısını değiştirir (+ gönüllü, − kayıp); tam sayıya yuvarlanır. */
  er_degisim?: number;
  /** Asker: esir ekler (kararı bekleyen esir sayısına). */
  esir_ekle?: number;
  /** Asker: moral değişimi (±). */
  moral_degisim?: number;
  /** v72 (yalnız Asker): sefer çağrısı kabul edildi — tek seferlik ödenek + gönüllüler + sefer durumu kurulur. */
  sefer_kabul?: boolean;
  /** v72 (yalnız Asker): sefer savaşı sonucu (zafer: ganimet + moral + şöhret; yenilgi: büyük savaş kaybı + yağma kesilir). */
  sefer_sonuc?: "zafer" | "yenilgi";
  /** v72 (yalnız Asker): zaferden sonra işgal ganimeti. */
  sefer_isgal?: boolean;
  /** Asker: bir sonraki çatışmanın zarına eklenen geçici bonus (± puan, yıllık çözümde tüketilir). */
  savas_zar_bonusu?: number;
  /** Asker: erzak karşılamasını (0-1) bu yıl için değiştirir (±). */
  erzak_degisim?: number;
  /** Tüccar'a özel: ticaret_sermaye'yi artırır. */
  ticaret_sermaye_artis?: number;
  /** Din Adamı'na özel: nufuz'u artırır. */
  nufuz_artis?: number;
  /** Şehir (§55): Saray Nüfuzu'nu değiştirir (±). */
  saray_nufuzu_artis?: number;
  /** Şehir (§55): süren bina projesinin süresini ± yıl kaydırır (2–25 yıla sıkıştırılır); proje yoksa etkisiz. */
  bina_sure?: number;
  /** Şehir (§55): gündemdeki yasa/oylamanın kabul şansını ± puan kaydırır; gündem yoksa etkisiz. */
  politika_sans?: number;
  /** Zanaatkâr'a özel: uretim_kapasitesi'ni artırır (0-100 aralığında kelepçelenir). Şimdilik oyun içi başka hiçbir etkisi yok. */
  uretim_kapasitesi_artis?: number;
  /** TEK suç/aranma eksenini (suc_seviyesi, 0-100 aralığında kelepçelenir) değiştirir; ± olabilir (rüşvet/kefaret şıkları negatif verir). Kumar/karaborsa ve suç-kazancı motor kuralı da bunu kullanır. */
  suc_artis?: number;
  /** Yasa dışı eylemin büyüklük sınıfı: motor bu sınıfın aralığından (kucuk 4-8 · orta 10-16 · buyuk 20-26 · agir 24-30) bir değer seçip `suc_artis`'e ekler; para > 0 ise ×1.6 uygular. Başarılı dala sınıf, başarısız dala (suçüstü) bir üst sınıf yazılır. Suç olmayan şıklarda ALAN YOKTUR. */
  suc_sinifi?: SucSinifi;
  /** suc_seviyesi'ni mevcut değerden bağımsız, doğrudan belirtilen değere (0-100) sabitler — ör. büyük baskın sonrası "temize çıkar / kademe 1'e in" gibi kesin hedefler için; genel yükseliş/düşüş için bunun yerine suc_artis kullanılmalı. */
  suc_seviyesi_ayarla?: number;
  /** SADECE motor yazar (uygulananEtki'de): bu seçimin aranma (suc_seviyesi) üzerindeki GERÇEK net değişimi — suc_artis, suç-kazancı motor kuralı ve suc_seviyesi_ayarla, 0-100 kelepçesi sonrası. Sonuç ekranı çipi bunu gösterir. */
  suc_degisim?: number;
  /** Hapiste kalan ceza süresini (state.hapis_ceza_kalan) yıl olarak uzatır — riskli kaçış girişimi başarısız olunca kullanılır. Yalnız "hapiste" etiketi varken anlamlıdır. */
  hapis_ceza_artis?: number;
  /** true ise, bu sonuç hapishaneden FİZİKSEL bir kaçışla (tünel/duvar/çamaşır arabası/gardiyan bayıltma vb.) çıkışı temsil eder — rüşvet/af ile parayla çıkış SAYILMAZ. Bir ömürde ilk kez gerçekleştiğinde skor formülüne tek seferlik bir bonus ekler (bkz. hesaplaSkorKirilimi). */
  hapis_basarili_kacis?: true;
  /** true ise para, mevcut değerden bağımsız kesin olarak sıfırlanır (el koyma/müsadere gibi durumlar için; normal para deltası yetmez çünkü paranın alt sınırı yoktur). */
  para_sifirla?: boolean;
  /** true ise şöhret (un), mevcut değerden bağımsız kesin olarak sıfırlanır (itibar kaybı/teşhir cezası gibi durumlar için). */
  un_sifirla?: boolean;
  /** Mevcut (pozitif) paranın belirtilen yüzdesini (0-100) kaybettirir; para negatifse hiçbir etkisi olmaz. Sabit bir rakam yerine servetle orantılı bir kayıp gerektiğinde (büyük rüşvet/kefaret) kullanılır. */
  para_yuzde_kaybet?: number;
  /** Belirtilen yerleşim id'sine (yerlesimler.ts) göre state.yerlesim'i (ad olarak) zorla değiştirir; büyük bir kaçış/sürgün sonucu kullanılır. */
  yerlesim_zorla?: string;
  /** Belirtilen türdeki mülk sahiplikten elden çıkar (baskın/el koyma gibi olaylarda kullanılır). */
  mulk_kaybet?: MulkTuru;
  /** Belirtilen türde bir evcil hayvan edinilir (aynı anda en fazla 2 hayvan; aynı türden zaten yaşayan varsa yok sayılır). */
  evcil_hayvan_edin?: { tur?: string };
  /** true ise evcil hayvan kaybedilir (olayın `hayvanTuru`'ndaki hayvan; belirtilmemişse en son edinilen). */
  evcil_hayvan_kaybet?: boolean;
  /** Belirtilirse ve karakter bu ünvanı henüz taşımıyorsa, unvanlar listesine eklenir. */
  unvan_kazan?: string;
  /** 15 yaşındaki hayat amacı seçim olayında kullanılır; state.hayat_amaci'ni atar. */
  hayat_amaci_ata?: { id: string; ad: string; aciklama: string; hedefTuru: HayatAmaci["hedefTuru"]; hedefDeger: number };
  /** Belirtilirse global bir kriz/altın çağ başlatır; bitisYili = o anki yıl + sureYil olarak hesaplanır. */
  kriz_baslat?: { tur: UlkeKrizi["tur"]; sureYil: number };
  /** Ölüm bu seçimden kaynaklanıyorsa, nadir/komik bir ölüm başlığı olarak kaydedilir (liderlik tablosunda rozet). */
  efsanevi_olum?: string;
  /** En üst rütbeye ulaşanlar için: sehir_yonetim_seviyesi'ni bu kadar artırır (üst sınır yok). */
  sehir_yonetim_artis?: number;
  /** Kilit taşı olaylar için: kariyer_puani'ni doğrudan artırır (rütbe ilerlemesini hızlandırır). */
  kariyer_puani_artis?: number;
  /**
   * Belirtilirse, bu seçimin bir "gecikmiş takip" (§36-benzeri yeni sistem)
   * geri dönüşünü olacağını zamanla — 15-20 yıl sonra (gecikmisTakip.ts,
   * `GECIKMIS_TAKIP_YIL_MIN/MAX`) bu id'deki olay zorlanan olay olarak
   * karşına çıkar. Değer, o an için ilgili "olumlu"/"olumsuz" sonuç olayının
   * id'sidir; hangi dal (başarılı/başarısız) hangi id'yi taşıdığı olayın
   * kendi tanımında belirlenir. Hedef olay `gecikmisSonucOlayi:true` taşımalı
   * (normal rastgele havuzdan dışlanır, olaySecici.ts uygunMu).
   */
  gecikmis_takip?: string;
  /**
   * Vergi oranı çarpanını `sureYil` yıl boyunca değiştirir (<1 indirim, >1 zam; §45 vergi).
   * Yalnız işletmesi olan mesleklerde (Tüccar/Zanaatkâr) vergi kesildiği için başka mesleklerde sessizce yok sayılır.
   */
  vergi_degisim?: { carpan: number; sureYil: number };
  /** Şehir yöneticisi (otorite) ilişkisine (state.yonetim_iliski) delta; ± olabilir, 0-100 clamp. */
  otorite_iliski?: number;
  /** Pazar payını (yüzde PUANI olarak, ör. +1 = %1 puan) değiştirir; yalnız işletmesi olan mesleklerde. Küçük değerler kullan (±0.5…±3). */
  pazar_payi_artis?: number;
}

/**
 * Bir seçimin 15-20 yıl sonraki geri dönüşünü bekleyen kayıt (bkz.
 * SonucEtkisi.gecikmis_takip). `senaryoUret`, `tetiklenmeYili`ye ulaşılmış en
 * eski kaydı zorlanan olay olarak kuyruğa alır ve listeden çıkarır.
 */
export interface GecikmisTakip {
  id: string;
  /** Zorlanacak olayın id'si (gecikmisSonucOlayi:true taşıyan bir OlayTanimi). */
  olayId: string;
  /** Bu yıla (veya sonrasına) ulaşılınca tetiklenir. */
  tetiklenmeYili: number;
}

/** Oyuncuya gösterilen bulanık şans aralığı; gerçek basari_sansi hep gizli kalır. */
export interface BelirsizAralik {
  min: number;
  max: number;
}

export interface Secenek {
  metin: string;
  basari_sansi: number;
  belirsiz_aralik: BelirsizAralik;
  basarili_sonuc: SonucEtkisi;
  basarisiz_sonuc: SonucEtkisi;
  kilitli: boolean;
  kilit_nedeni?: string;
  /** Bkz. OlaySecenegi.hafifSecenek — istemci bu şıkkı küçük/ikincil bir bağlantı olarak gösterir. */
  hafif?: boolean;
  /**
   * Bu şıkkın olay tanımındaki (OlayTanimi.secenekler) ASIL sırası. Kişilik/eksen
   * filtresi aradaki bir şıkkı gizlediğinde senaryo sırası ile ham sıra kayar;
   * sunucu onTepki/ölüm-riski gibi ham alanları bu index'le bulur.
   */
  ham_index?: number;
}

/** Bkz. CharacterState.oturum_akisi. */
export interface OturumAkisiKaydi {
  olayId: string | null;
  senaryo: SenaryoResponse | null;
  zorlananOlayId: string | null;
  sonTon: "agir" | "hafif" | null;
  /** Bekleyen onTepki: hangi ham seçenekten geldiği + o anki rütbe (terfi kutlaması için). */
  tepki: { hamIndex: number; eskiRutbeSeviye: number } | null;
  sakli: { olayId: string; senaryo: SenaryoResponse } | null;
}

export interface SenaryoResponse {
  olay_basligi: string;
  olay_metni: string;
  kategori: Kategori;
  gorsel: string;
  /** Özel havuz illüstrasyonu anahtarı (ör. "hapis", "yolculuk-hac"); yoksa kategori resmi kullanılır. */
  resim?: string;
  secenekler: Secenek[];
  /** v72 (yalnız Asker, sefer savaşı olayı): senin gücün, düşmanın tahmini gücü ve zafer ihtimali (aralık). */
  sefer_savas?: { oyuncuGuc: number; dusman: [number, number]; zaferSansi: [number, number]; sans: number; bonusPuan: number; taban: number };
}

/**
 * Bir seçeneğin onTepki'li olması durumunda /choice'un döndürdüğü ara-ekran: zaman
 * ilerlemez, sadece "geri çekil" / "ısrar et" arasında kesin (şanssız) bir seçim sunar.
 */
export interface TepkiSonucu {
  ara_tepki: true;
  olay_basligi: string;
  olay_metni: string;
  secenekler: [{ metin: string }, { metin: string }];
}

/** Aynı metnin Türkçe ve İngilizce hâli (ör. ölüm nedeni). */
/** Sağlığı düşüren kaynaklar (ölüm nedeni gerçek nedenden türetilir). */
export type SaglikKaynagi =
  | "yaslanma"
  | "konut"
  | "yasam"
  | "savas"
  | "catisma"
  | "gorev"
  | "hastalik"
  | "veba"
  | "durum"
  | "olay";

export interface IkiDilMetin {
  tr: string;
  en: string;
}

/** Bkz. CharacterState.etken_gunlugu. `kaynak` = etkiyi veren olayın o anki dildeki başlığı. */
export interface EtkenKaydi {
  yil: number;
  kaynak: string;
  stat: "saglik" | "para" | "mutluluk" | "ahlak" | "aranma" | "sohret";
  delta: number;
}

/** GET /:id/aranma yanıtı — Aranma ekranı verisi (client/types.ts aynası). */
export interface AranmaDurumu {
  puan: number;
  yildiz: number;
  debuffOrani: number;
  basariBonusu: number;
  tamTutar: number;
  yarimTutar: number;
  yarimMumkun: boolean;
  teslimCezasi: number | null;
  para: number;
  paraBirimi: string;
  hapiste: boolean;
  bekleyenBaskin: boolean;
  /** Aranmanın mesleğe etkisini anlatan hazır cümle (sunucu dilinde): müşteri/inanan kaybı ya da Asker'de firar. */
  debuffEtiketi: string;
}


/** Bütçe satırı (iki sütunlu bütçe ekranı; v67 Madde 8): sol sütun gelir, sağ sütun gider; tutarlar pozitif. */
export interface ButceKalemi {
  kod: string;
  ad: { tr: string; en: string };
  tutar: number;
  /** "!" bilgi notu (isteğe bağlı). */
  not?: { tr: string; en: string };
}
export interface ButceKalemleri {
  gelir: ButceKalemi[];
  gider: ButceKalemi[];
  /** Şehir politikaları + binalarının oyuncuya net etkisi (kanal başına %, 0 olanlar yok); bütçe ekranında kısa şerit (§55.15 v7). */
  sehir?: { kanal: string; yuzde: number }[];
}
