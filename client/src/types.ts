export interface Durum {
  id: string;
  ad: string;
  tur: 'gecici' | 'kalici';
  kalan_yil?: number;
  yil_basi_saglik?: number;
  yil_basi_para?: number;
  yil_basi_mutluluk?: number;
  gelir_carpani?: number;
  bitince_etiket?: string;
}

export interface UlkeKrizi {
  tur: 'kitlik' | 'isyan' | 'altin_cag';
  bitisYili: number;
}

/** Dünya dönemi (server data/dunyaDonemleri.ts): her an biri sürer, aynısı arka arkaya gelmez. */
export type DonemTuru = 'bolluk' | 'durgunluk' | 'kitlik';

/** Dönem/savaş/veba etkileri — hepsi çarpan (1 = etkisiz). */
export interface DonemEtkisi {
  temelTalep: number;
  temelFiyat: number;
  luksTalep: number;
  luksFiyat: number;
  yasamGideri: number;
  maas: number;
}

export interface DonemDurumu {
  tur: DonemTuru;
  baslangicYili: number;
  bitisYili: number;
  sonraki: DonemTuru;
  etki: DonemEtkisi;
}

export interface DunyaYaklasan {
  tur: 'savas' | 'veba';
  yil: number;
  dusman?: string;
}

/** Tekrarlayan büyük savaş mekaniğinin aktif parametreleri (bkz. server §27); savaş yokken CharacterState.buyuk_savas null'dur. */
export interface UlkeGecmisiKaydi {
  yil: number;
  tur: 'savas_basladi' | 'savas_bitti' | 'veba_basladi' | 'veba_bitti' | 'kriz_basladi' | 'kriz_bitti';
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
  plan_yil?: number;
  son_yil?: number;
  /** Yapım aşamasındaki bir sonraki baskı için en erken yıl. */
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
  teklif_yil?: number;
  gorusme_yil?: number;
  /** Görüşme aşamasındaki tek kulis hakkı kullanıldı mı? */
  mudahale_yapildi?: boolean;
  /** Son yıllık dalgalanmanın nedeni (`GUNDEM_NEDENLERI` id'si) ve yılı; ekranda şansın yanında yazar. */
  neden?: { id: string; yil: number };
}
export interface SehirDurumu {
  binalar: SehirBinasi[];
  bina_proje: SehirBinaProjesi | null;
  politikalar: SehirPolitikasi[];
  gundem: SehirGundemi | null;
  /** Saray Nüfuzu (0–100): politika şansı ve bina hızlandırma/yavaşlatma verimini büyütür. */
  saray_nufuzu: number;
  sonraki_politika_yili: number;
  sonraki_bina_yili: number;
  /** Politika/bina müdahalesinin son yapıldığı yıl (yılda bir kilidi). */
  mudahale_yili: number;
  /** Gündemdeki yasaya bu yıl yatırılan net şans etkisi toplamı (bilgi/gösterim). */
  gundem_yatirim: number;
  /** Son görülen hükümdar (değişimi saptamak için; bilinmiyorsa null). */
  son_hukumdar: string | null;
  sonraki_saray_istegi_yili?: number;
}

export type SehirKanal = 'gelir' | 'gider' | 'vergi' | 'suc' | 'mutluluk' | 'saglik' | 'veba';
export type SehirHedef = 'savas' | 'ticaret' | 'din' | 'zanaat' | 'herkes';
export interface SehirEtkisi {
  kanal: SehirKanal;
  hedef: SehirHedef;
  yuzde: number;
}
export type SehirSansEtiketi = 'dusuk' | 'orta' | 'yuksek';
/** `GET /:id/sehir` ve müdahale/öneri yanıtları (sunucu: game/sehir.ts SehirGorunumu). Müdahale seçeneklerinde önizleme (önce → sonra) ve nüfuz bedeli görünür. */
export type SehirKilit = 'rutbe' | 'nufuz' | 'yil' | 'yok' | 'asama' | 'bekle' | null;
export type SehirOneriKilidi = 'rutbe' | 'nufuz' | 'yil' | 'var' | null;
export interface SehirMudahaleSecenegi {
  kademe: number;
  /** Harcanacak saray nüfuzu (yasa kulisi / bina baskısı için ayrı). */
  bedel_politika: number;
  bedel_bina: number;
  yeterli_politika: boolean;
  yeterli_bina: boolean;
  /** Gündem varken: [şu anki şans %, yeni şans %]. */
  politika: { destekle: [number, number]; engelle: [number, number] } | null;
  /** İnşaat varken: tahmini kalan yıl aralığı (önce → sonra). */
  bina: { hizlandir: { once: [number, number]; sonra: [number, number] }; yavaslat: { once: [number, number]; sonra: [number, number] } } | null;
  /** İnşaat halka yararlı bir binaysa hızlandırmanın şöhreti (aksi 0). */
  bina_sohret: number;
}
export interface SehirOneriAdayi {
  id: string;
  ad: string;
  tur: 'yasa' | 'kaldirma' | 'yeni' | 'yukselt';
  aciklama: string;
  etkiler: SehirEtkisi[];
}
export interface SehirGorunumu {
  saray_nufuzu: number;
  /** Bu yıl mesleğin gücünden gelen ek nüfuz (aşınma hariç). */
  meslek_nufuzu: number;
  /** Oyuncunun rütbe adı (hedef dilde); yıllık ek nüfuz satırında gösterilir. */
  rutbe_adi: string;
  maks_politika: number;
  maks_bina: number;
  politikalar: { id: string; ad: string; aciklama: string; baslangic_yili: number; absurt: boolean; etkiler: SehirEtkisi[] }[];
  binalar: { id: string; ad: string; aciklama: string; seviye: 1 | 2; etkiler: SehirEtkisi[] }[];
  bina_proje: { id: string; ad: string; aciklama: string; hedef_seviye: 1 | 2; tahmini_kalan: [number, number]; tahmini_bitis: [number, number]; asama: 1 | 2 | 3 | 4; neden: string | null; neden_yon: 1 | -1 | null } | null;
  gundem: { tur: 'yasa' | 'kaldirma'; id: string; ad: string; aciklama: string; etkiler: SehirEtkisi[]; sans: number | null; sans_etiketi: SehirSansEtiketi | null; gecme_etiketi: 'kalir' | 'zor' | 'dengeli' | 'olasi' | 'guclu' | 'kesin' | null; neden: string | null; neden_yon: 1 | -1 | null; kalan_yil: number; asama: 1 | 2 | 3 } | null;
  etki_ozeti: { kanal: SehirKanal; yuzde: number }[];
  mudahale: {
    kilit_politika: SehirKilit;
    kilit_bina: SehirKilit;
    /** Kulis/baskıya katılmak için gereken asgari saray nüfuzu. */
    esik_nufuz: number;
    /** Bir sonraki bina baskısına kalan yıl (0 = hazır). */
    bina_bekleme: number;
    secenekler: SehirMudahaleSecenegi[];
  };
  oneri: {
    kilit_yasa: SehirOneriKilidi;
    kilit_bina: SehirOneriKilidi;
    esik_yasa: number;
    esik_bina: number;
    bedel_yasa: number;
    bedel_bina: number;
    yasa_adaylari: SehirOneriAdayi[];
    bina_adaylari: SehirOneriAdayi[];
  };
}
export interface SehirMudahaleSonucu {
  state: CharacterState;
  mesaj: string;
  /** Harcanan saray nüfuzu. */
  nufuz_bedeli: number;
  sehir: SehirGorunumu;
}

export interface BuyukSavas {
  dusman: string;
  baslangicYili: number;
  bitisYili: number;
  vergiOrani: number;
  gidaCarpani: number;
  etki?: DonemEtkisi;
}

/** Ömürde bir kez tetiklenebilen veba durumu (bkz. server §27); hiç yaşanmadıysa CharacterState.veba null'dur. */
export interface VebaDurumu {
  aktif: boolean;
  baslangicYili: number;
  bitisYili: number;
  etkiBitisYili: number;
  konutKiraCarpani: number;
  gelirCarpani: number;
  korumaSeviyesi: number;
  etki?: DonemEtkisi;
}

export interface UlkeDurumu {
  savasta: boolean;
  vebada: boolean;
  ekonomi: 'iyi' | 'normal' | 'kotu';
  kriz: UlkeKrizi | null;
  nufusDurumu: 'artiyor' | 'normal' | 'azaliyor';
  donem?: DonemDurumu;
  /** Dönem torbası (v10): sıradaki dönemlerin karışık sırası; torba bitince yeniden karıştırılır (bir ömürde üç dönemin gelme sayısı yakın kalır). */
  donem_torbasi?: DonemTuru[];
}

export type MulkTuru = 'kucuk_tarla' | 'ciftlik' | 'han' | 'demirci' | 'kervan' | 'karaborsa';

export type EvlilikTuru = 'ask' | 'mantik';
export type DugunButcesi = 'ucuz' | 'orta' | 'pahali';
export type TeklifHediyesi = 'sade' | 'ucuz' | 'pahali';
export type TanismaYaklasim = 'komik' | 'nazik' | 'ovunme' | 'mutevazi';
export type AileHuy = 'mizahsever' | 'parasever' | 'ciddi' | 'maceraci' | 'sefkatli' | 'gururlu';

/** Teklifi kabul edilmiş, düğün bütçesi bekleyen eş adayı (sunucuda `BekleyenDugun`). */
export interface MantikAday {
  isim: string;
  meslek: string;
  rutbe: string;
  yas: number;
  grup: 'genc' | 'olgun';
  huylar: [AileHuy, AileHuy];
  ceyiz: number;
  meslek_bonusu: number;
}

export type MagazaEsyaKategori = 'sifa' | 'luks' | 'sanat' | 'binek' | 'techizat';

/** Mağazadan satın alınıp envanterde tutulan somut bir eşya kopyası; her satın alma kendi id/ömrünü taşır. */
export interface SahipOlunanEsya {
  id: string;
  katalogId: string;
  ad: string;
  simge: string;
  kategori: MagazaEsyaKategori;
  alisYili: number;
  /** sifa: çürümeye kalan yıl. luks: bir sonraki bakım masrafına kalan yıl (0'a inince masraf çıkar, eşya silinmez). */
  kalanYil: number | null;
  /** Satın alırken ödenen tutar ve geri satış oranı (koleksiyon/teçhizat); eski kayıtlarda yok. */
  odenen?: number;
  satis_orani?: number;
}

/** ESKİ tekil hayat amacı — artık atanmıyor, geriye dönük uyum için duruyor. */
export interface HayatAmaci {
  id: string;
  ad: string;
  aciklama: string;
  hedefTuru: 'para' | 'un' | 'ahlak' | 'cocuk';
  hedefDeger: number;
  tamamlandi: boolean;
}

export type AmacZorluk = 'normal' | 'zor';
export type AmacKontrolAni = 'herhangi' | 'olumde';

export interface AmacIlerleme {
  id: string;
  zorluk: AmacZorluk;
  bonus: number;
  kontrolAni: AmacKontrolAni;
  tamamlandi: boolean;
  tamamlanmaYili?: number;
}

/** GET /:id/amaclar — sağ panel "🎯 Amaçların" kartı + Görevin ekranı + ölüm ekranı. */
export interface AmacKarti {
  id: string;
  baslik: string;
  aciklama: string;
  zorluk: AmacZorluk;
  bonus: number;
  kontrolAni: AmacKontrolAni;
  tamamlandi: boolean;
  tamamlanmaYili: number | null;
  mevcut: number | null;
  hedef: number | null;
}

export interface AmaclarDurumu {
  amaclar: AmacKarti[];
  carpan: number;
}

export interface BolgeIstatistigi {
  nufusTahmini: string;
  notlar: string[];
}

export interface YatkinlikKaynagi {
  kaynak: string;
  kategori: string;
  deger: number;
}

export interface CharacterState {
  id: string;
  isim: string | null;
  dil: "tr" | "en";

  yil: number;
  baslangic_yili: number;
  yas: number;
  meslek: string;
  rutbe: string;
  /** 1-5. Yalnızca artar; asla düşmez. */
  rutbe_seviye: number;
  /** Rütbe ilerlemesini besleyen monoton sayaç: yıllık kıdem + meslek-kategori başarıları + kendi işine yatırım. */
  kariyer_puani: number;
  /** Son terfinin oyun yılı (bir sonraki terfinin cooldown referansı). */
  son_terfi_yili: number;
  /** Mesleğe yatkınlık kademesi (2026-09 sonu) — meslek seçilince bir kez hesaplanır, bir daha değişmez. 1=kötü, 2=nötr, 3=iyi, 4=mükemmel. */
  meslek_yatkinlik_seviyesi: 1 | 2 | 3 | 4 | 5 | null;
  /** Kanonik (TR) unvan — `kt()` ile çevrilir. */
  meslek_yatkinlik_unvani: string | null;
  meslek_zar_bonusu: number;
  meslek_maas_carpani: number;
  meslek_tecrube_hizi: number;
  /** Kişilik özelliklerinden gelen kalıcı gayrimenkul bonusu/malusu (§41). */
  gayrimenkul_getiri_bonusu: number;
  sehir_yonetim_seviyesi: number;
  sehir_yonetim_unvan: string | null;
  cag: string;
  bolge: string;
  yerlesim: string;
  din_kultur: string;
  konut_id: string;
  konut_surekli_yasadigi_yil: number | null;
  yasam_secimi_id: string;
  hazard_el_sayisi: number;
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

  ordu_mevcudu: number;
  ordu_techizat_seviyesi: number;
  ticaret_sermaye: number;
  nufuz: number;
  uretim_kapasitesi: number;
  /** Oyuncunun müşteri sayısı; pazar payı = meslek_musteri / pazar_musteri (sunucu: data/pazar.ts). */
  meslek_musteri: number;

  suc_seviyesi: number;
  /** Hapiste kalan ceza süresi (yıl); 0'a inince otomatik serbest kalınır. Hapiste değilken 0. */
  hapis_ceza_kalan: number;
  /** Tutuklanma anında belirlenen TOPLAM hapis cezası (yıl); hapis_ceza_kalan'ın aksine azalmaz. Hapiste değilken 0. */
  hapis_ceza_toplam: number;
  /** Hapse en son girişten beri çözülen hapisOlayi:true olay sayısı. */
  hapis_tur_sayaci: number;
  /** Sağlık 10'un altında kalınan ardışık yıl sayısı (2'de mutluluk aşınır). */
  saglik_kritik_yil_sayaci: number;
  /**
   * Zaman modeli. "ilerle" (telefon ana ekranı): olaya cevap vermek yıl geçirmez, yıl yalnız
   * "İLERLE" (`POST /:id/yil-gec`, 1 yıl) ile geçer; son olaydan `yil_sayaci >= 2` yıl sonra olay çıkar.
   * Yoksa eski "klasik" akış (her seçim %60/%40 ile 1-2 yıl ilerletir).
   */
  urun_secim_bekliyor?: boolean;
  zaman_modeli?: "ilerle";
  /** Son olaydan beri geçen yıl ("ilerle" modu); olay üretilince 0'a döner, 2'de yeni olay çıkar. */
  yil_sayaci?: number;
  /** Sunucu her kayıtta hesaplar: şu an çözülmesi gereken bir olay var mı ("ilerle" modu; klasikte hep true). */
  olay_bekliyor?: boolean;
  mulkler: MulkTuru[];
  /** Her mülk için bir sonraki periyodik bakım/vergi masrafına kalan yıl (7-10 yılda bir). */
  mulk_bakim_kalan: Partial<Record<MulkTuru, number>>;
  /** Satın alındığı oyun yılı (mülk olayı garantisi referansı, §11 kural 14). */
  mulk_alis_yili: Partial<Record<MulkTuru, number>>;
  magaza_envanteri: SahipOlunanEsya[];
  /** v73: yıl içinde olay/şans/kötü iş vb. kaynaklardan gelen POZİTİF para; yıl sonunda Kazanç'a girer ve ortak vergiye tabi olur (ganimet birikimiyle aynı yol). */
  gelir_birikimi?: number;
  /** v84: Büyük Girişim durumu (Tüccar/Zanaatkâr/Din Adamı); sunucu tipinin aynası. */
  girisim?: GirisimDurumu;
  magaza_temel_kilit_bitis_yili: number | null;
  alkol_ziyaret_sayisi: number;
  /** Sosyalleşme ekranı tur-harcamayan aksiyonlarının son kullanıldığı oyun yılı (id → yıl). */
  sosyallesme_aksiyon_kilit: Record<string, number>;

  yatkinliklar: Record<string, number>;
  yatkinlik_kaynaklari: YatkinlikKaynagi[];

  dost_adi: string;
  rakip_adi: string;
  dost_puani: number;
  rakip_puani: number;
  rakipler: Rakip[];
  /** Yenilen rakibin yerine yenisinin geleceği oyun yılı (yoksa null). */
  rakip_yeni_yil: number | null;

  es_adi: string | null;
  es_puani: number;
  es_meslek: string | null;
  es_rutbe: string | null;
  cocuk_sayisi: number;
  cocuklar: Cocuk[];
  son_dogum_yili?: number;
  es_dogum_yili: number | null;
  es_evlilik_turu: EvlilikTuru | null;
  es_grup: 'genc' | 'olgun' | null;
  es_huylar: AileHuy[];
  es_meslek_bonusu: number;
  es_dugun_un: number;
  es_son_zaman_yili: number | null;
  es_dusuk_yil: number;
  es_terk_esigi: number;
  es_dogum_sayisi: number;
  es_sonraki_hamilelik_yili: number;
  es_ihmal_uyari_goruldu: boolean;
  mantik_adaylar: MantikAday[];
  mantik_yenileme_yili: number;
  mantik_kilit_yili: number;
  bekleyen_dugun: (MantikAday & { tur: EvlilikTuru }) | null;
  aktif_tanisma: AktifTanisma | null;
  sevgili: Sevgili | null;
  yas_bitis_yili: number;

  ekip: EkipUyesi[];
  hizip: string | null;
  /** Şehir politikaları, binaları ve Saray Nüfuzu (§55). */
  sehir: SehirDurumu;

  amir_adi: string | null;
  amir_rutbe: string | null;
  astlar: Ast[];

  anne_adi: string;
  baba_adi: string;

  evcil_hayvan: EvcilHayvan | null;
  evcil_hayvanlar: EvcilHayvan[];
  hayvan_karsilasma_sayisi: number;
  hayvan_karsilasma_turleri: string[];
  unvanlar: string[];
  hayat_amaci: HayatAmaci | null;
  hayat_amaclari: AmacIlerleme[];
  omur_zirve_suc: number;
  son_suc_yili: number;
  ifsa_kuyrugu: { yil: number; sinif: 'kucuk' | 'orta' | 'buyuk' | 'agir'; baslik: string }[];
  polis_uyari_yili: number | null;
  son_polis_uyari_yili: number | null;
  aranma_esik60_ustu: boolean;
  baskin_yili: number | null;
  aranma_esik75_ustu: boolean;
  aranma_bildirimleri: AranmaBildirimi[];
  omur_kumar_net: number;
  omur_sadaka_sayisi: number;
  omur_hediye_sayisi: number;
  omur_riskli_basari: number;
  /** komikOlumler.ts'in riskli şıkkını seçip hayatta kaldıysa true (bir kereliğine, skor bonusu). */
  komik_olum_basarili_risk: boolean;
  /** komikOlumler.ts'in riskli şıkkını seçip bu yüzden öldüyse true (bir kereliğine, skor bonusu). */
  komik_olum_ile_oldu: boolean;
  efsanevi_olum: string | null;
  /** Kutsal Emanet relik'i bu hayatta en az bir kez ölümü iptal ettiyse true (kalıcı). */
  relik_can_kurtardi: boolean;

  etiketler: string[];
  durumlar: Durum[];
  ulke: UlkeDurumu;

  son_zenginlik_sizinti_yili: number | null;
  son_rakip_soygun_yili: number | null;
  buyuk_savas: BuyukSavas | null;
  son_buyuk_savas_bitis_yili: number | null;
  veba: VebaDurumu | null;
  veba_gecirdi: boolean;
  son_veba_bitis_yili: number | null;
  /** Vebayı bizzat kaptıysa ("veba_hastasi" etiketi) o anki ölüm riski % (0-100). Hasta değilken 0. */
  veba_olum_riski: number;
  /** Bizzat kaptığı vebayı atlatıp iyileştiyse true (bir kereliğine, skor bonusu). */
  veba_hayatta_kaldi: boolean;
  /** Hapisten fiziksel bir kaçışla (rüşvet/af değil) çıktıysa true (bir kereliğine, skor bonusu). */
  hapis_basarili_kacis: boolean;
  dunya_yaklasan: DunyaYaklasan | null;
  ulke_gecmisi: UlkeGecmisiKaydi[];
  /** Ömürde bir kez borçtayken alınan kilise/eş dost yardımı kullanıldı mı. */
  borc_yardimi_alindi: boolean;
  /** Kalıcı salgından korunma yatırımı; yoksa null. */
  salgin_korunma_yatirimi: SalginKorunmaYatirimi | null;
  /** Aktif tefeci kredisi; yoksa null. */
  kredi: Kredi | null;
  kredi_teklifleri: { idler: string[]; yil: number } | null;

  /** Aile ekranı etkileşim cooldown'ları: anahtar → tekrar açılacağı oyun yılı (§33). */
  aile_etkilesim_kilit: Record<string, number>;
  /** Çalışanlara verilmiş, bir sonraki yıl ilerlemesinde çözülecek işler. */
  ajan_gorevleri: AjanGorevi[];
  /** Meslek işletmesi (Tüccar); diğer mesleklerde null. */
  isletme: unknown | null;
  /** Karanlık işlerin bekleme süreleri: iş id'si → yeniden çevrilebileceği yıl. */
  kotu_is_kilit: Record<string, number>;
  /** Eş/çocuğun bekleyen para talebi; yoksa null. */
  aile_talep: AileTalep | null;
  aile_talep_sonraki_yil: number;

  /** Kariyer sayfası — şehri yöneten kişiyle ilişki (0-100). §35. */
  yonetim_iliski: number;
  /** Kariyer sayfası — mesleğe göre patron (lonca reisi / fabrika patronu / yüksek ruhban) ilişkisi (0-100). §35. */
  patron_iliski: number;
  yonetim_etkilesim_kilit: Record<string, number>;
  /** Son turlarda yapılan yönetim etkileşimi sayısı; yüksekken ters tepme olasılığı artar. §35. */
  yonetim_yakin_etkilesim: number;
  /** Yönetimden gelen bekleyen dayatılan bağış / sadakat talebi; yoksa null. §35. */
  yonetim_talep: YonetimTalep | null;
  yonetim_talep_sonraki_yil: number;

  /** Bekleyen "gecikmiş takip" geri dönüşleri (bir seçimin 15-20 yıl sonraki karşılığı) — client mantığı kullanmaz, sunucu-içi zamanlama. */
  gecikmis_takipler: GecikmisTakip[];

  tur_sayisi: number;
  gecmis_olaylar: string[];
  /** Cihazın önceki hayatlarında görülen olaylar (sunucu-içi tekrar önleme için) — client mantığı kullanmaz. */
  istemci_gecmis_olaylar: string[];
  istemci_id: string | null;
  /** Son seçimlerin gösterge etkisi günlüğü (gösterge penceresi sunucudan okur). */
  etken_gunlugu?: { yil: number; kaynak: string; stat: GostergeStat; delta: number }[];
  gecmis: GecmisNoktasi[];
  hayat_hikayesi: HayatOlayi[];
  aktif: boolean;
  olum_nedeni: string | null;
  /** Ölüm nedeninin iki dildeki hâli (sunucu checkDeath'te yazar). */
  olum_nedeni_ceviri?: { tr: string; en: string } | null;
  /** Ölümde ana nedene ek en çok 2 katkı (yalnız sağlıkla ölümlerde). */
  olum_katkilari?: { kod: string; tr: string; en: string }[];
  skoru_kaydedildi: boolean;
}

export interface GecmisNoktasi {
  yil: number;
  para: number;
  saglik: number;
  un: number;
}

export interface HayatOlayi {
  yil: number;
  yas: number;
  ikon: string;
  baslik: string;
}

export interface EvcilHayvan {
  tur: string;
  isim: string;
  edinim_yili: number;
  edinim_yasi: number;
  /** Hayvanın ömrü (yıl); edinim_yili + omur'da doğal ölür. */
  omur: number;
  /** Kalıcı pasif bonus kimliği (hayvanBonus.ts). */
  bonus_id: string;
}

export interface Cocuk {
  isim: string;
  dogum_yili: number;
  yasiyor: boolean;
  /** Çocukla ilişki puanı (0-100); Aile ekranındaki etkileşimlerle artar, ilgilenilmezse yılda ~0.6 düşer (§33). */
  iliski: number;
  yatkinlik?: 'yatkin' | 'notr' | 'uyumsuz';
  erken_olum_yili?: number;
  is_durumu?: 'bekliyor' | 'red_tepkisi' | 'ise_alindi' | 'reddetti';
  ekip_id?: string;
}

/** Eş/çocuğun bekleyen para talebi (Aile ekranında "Kabul Et / Reddet" kartı). */
export interface AileTalep {
  id: string;
  kimden: 'es' | 'cocuk';
  kimAdi: string;
  cocukIndex: number | null;
  tutar: number;
  kalem: string;
  sonYil: number;
}

export interface MantikAdayGorunum {
  isim: string;
  meslek: string;
  rutbe: string;
  yas: number;
  grup: 'genc' | 'olgun';
  /** Yalnız ilk huy görünür; ikincisi evlilikten sonra açılır. */
  huy: AileHuy;
  ceyiz: number;
  meslekBonusu: number;
}

export interface MantikDurumu {
  acik: boolean;
  /** acik=false ise: evli | yas_dusuk | yas_donemi | kilit | hapis | bekleyen_dugun. */
  sebep: string | null;
  minYas: number;
  kilitKalanYil: number;
  yasKalanYil: number;
  yenilemeKalanYil: number;
  adaylar: MantikAdayGorunum[];
  teklifSecenekleri: { hediye: TeklifHediyesi; maliyet: number; sans: number }[];
}

export interface AktifTanisma {
  mekan: string;
  aday: { isim: string; meslek: string; rutbe: string; yas: number; huylar: [AileHuy, AileHuy]; gorunum: number };
  adim: number;
  toplam: number;
  basari: number;
  yaklasimlar: TanismaYaklasim[];
}

export interface Sevgili {
  isim: string;
  meslek: string;
  rutbe: string;
  dogum_yili: number;
  huylar: [AileHuy, AileHuy];
  iliski: number;
  baslangic_yili: number;
  son_yil: number;
  darildi: boolean;
  darilma_yili: number | null;
  gonul_kilit_yili: number;
  meslek_bonusu: number;
}

/** GET /:id/tanisma ve tanışma POST yanıtlarındaki durum. */
export interface TanismaDurumu {
  aktif: boolean;
  adim: number;
  toplam: number;
  mekan: string;
  giris: string;
  aday: { isim: string; meslek: string; rutbe: string; yas: number; gorunum: string } | null;
  istek: string | null;
  secenekler: { metin: string }[];
  sonTepki: string | null;
}

export interface TanismaYaniti {
  state: CharacterState;
  durum: TanismaDurumu;
  bitti: boolean;
  basarili: boolean | null;
  tepki: string | null;
  mesaj: string | null;
}

export interface CocukIseAlSonucu {
  state: CharacterState;
  kabul: boolean;
  mesaj: string;
}

export interface SevgiliSonucu {
  state: CharacterState;
  mesaj: string;
  kabul?: boolean;
}

/** GET /:id/aile yanıtı — Aile & İlişkiler ekranının ihtiyaç duyduğu her şey. */
export interface AileDurumu {
  es: {
    adi: string;
    meslek: string | null;
    rutbe: string | null;
    puan: number;
    yas: number | null;
    tur: EvlilikTuru | null;
    grup: 'genc' | 'olgun' | null;
    huylar: AileHuy[];
    meslekBonusu: number;
    /** Son "zaman geçir"den bu yana geçen yıl. */
    ihmalYili: number;
    dogumSayisi: number;
  } | null;
  cocuklar: {
    isim: string;
    dogumYili: number;
    yas: number;
    yasiyor: boolean;
    iliski: number;
    isDurumu: 'bekliyor' | 'red_tepkisi' | 'ise_alindi' | 'reddetti' | null;
  }[];
  etkilesimler: { id: string; ikon: string; hedef: 'es' | 'cocuk' | 'hepsi'; maliyet: number }[];
  kilitler: Record<string, number>;
  talep: AileTalep | null;
  guncelYil: number;
  para: number;
  paraBirimi: string;
  esEylem: { hediyeUcuz: number; hediyePahali: number };
  mantik: MantikDurumu;
  bekleyenDugun: { isim: string; meslek: string; rutbe: string; ceyiz: number; tur: EvlilikTuru } | null;
  sevgili: {
    isim: string;
    meslek: string;
    rutbe: string;
    yas: number;
    huy: AileHuy;
    bar: number;
    kalanYil: number;
    darildi: boolean;
    meslekBonusu: number;
    gonulMaliyet: number;
    gonulKilitKalanYil: number;
    teklifSansi: number;
  } | null;
  tanismaAktif: boolean;
  dugunSecenekleri: { butce: DugunButcesi; maliyet: number; iliski: number; un: number }[];
}

export interface MantikTeklifSonucu {
  state: CharacterState;
  kabul: boolean;
  mesaj: string;
}

/** Kariyer sayfası — yönetimden gelen dayatılan bağış / sadakat talebi. §35. */
export interface YonetimTalep {
  id: string;
  kimden: 'yonetici' | 'patron';
  kimAdi: string;
  tur: 'bagis' | 'sadakat' | 'aciklama' | 'vergi';
  tutar: number;
  kalem: string;
  sonYil: number;
}

export type YonetimHat = 'yonetici' | 'patron';

/** Bir seçimin 15-20 yıl sonraki geri dönüşünü bekleyen kayıt (bkz. SonucEtkisi.gecikmis_takip, server §36-benzeri). */
export interface GecikmisTakip {
  id: string;
  olayId: string;
  tetiklenmeYili: number;
}

/** GET /:id/yonetim yanıtı — Kariyer sayfasının "Yönetim" bölümü. §35. */
export interface YonetimDurumu {
  yonetici: { unvan: string; ad: string; iliski: number; bagisKademeleri: number[] };
  /** Saray Nüfuzu (0-100): kral hattı kartında kral ilişkisinin yanında gösterilir (§55). */
  sarayNufuzu: number;
  etkilesimler: { id: string; hat: YonetimHat; ikon: string; varyantlar: string[] }[];
  istekler: {
    id: string;
    hat: YonetimHat;
    minIliski: number;
    acik: boolean;
    iliskiBedeli: number;
    tahminiSans: number;
    /** Rüşvetle eklenen sabit şans (puan); rüşvet yoksa null. */
    rusvetBonus: number | null;
  }[];
  kilitler: Record<string, number>;
  /** "Çok sık üstüne gitme" sayacı; ≥3 iken etkileşimler ters tepebilir. */
  bikkinlik: number;
  talep: YonetimTalep | null;
  guncelYil: number;
  para: number;
  paraBirimi: string;
}

export interface KisilikEksenleri {
  fevrilik: number;
  merhamet: number;
}

/** Derin rakip ilişkileri (§13): isimli rakip + güç/husumet. rakipler[0].ad === rakip_adi. */
export interface Rakip {
  ad: string;
  meslek: string;
  /** Pazar payı (0-100 yüzde) ve müşteri sayısı. */
  pay: number;
  musteri: number;
  husumet: number;
  yenildi: boolean;
}

/** GorevEkrani "Rakiplerin" paneli + karanlık iş hedef seçimi için (yuvarlanmış). */
export interface RakipKarti {
  ad: string;
  meslek: string;
  /** Pazar payı (0-100 yüzde) ve müşteri sayısı. */
  pay: number;
  musteri: number;
  husumet: number;
  yenildi: boolean;
}

export interface PazarRakipSatiri {
  ad: string;
  /** 0-100 yüzde. */
  pay: number;
  musteri: number;
  husumet: number;
}

/** Kariyer ekranı "Pazar" bölümü (GET /:id/pazar). */
export interface PazarDurumu {
  aktif: boolean;
  pazarAdi: string;
  simge: string;
  /** 0-100 yüzde. */
  pazarPayi: number;
  /** Müşteri sayısı ve toplam pazar büyüklüğü (işletmeli mesleklerde). */
  musteri: number;
  pazarMusteri: number;
  rakipler: PazarRakipSatiri[];
  digerPay: number;
  /** Pazar payının maaşa etkisi (±yüzde). */
  maasEtkisi: number;
  yillikKariyerPuani: number;
  rutbeSarti: { seviye: number; gerekliPay: number; karsilaniyor: boolean } | null;
  /** Yalnız Asker: rütbe için gereken askerî güç (pazar payı yerine). */
  yeniRakipKalanYil: number | null;
  /** Müşteri dağılımı ve son yıl değişimleri; piyasa haberleri (en yeni önce). */
  dagilim: { oyuncu: number; rakip: number; kucuk: number; oyuncuDegisim: number; rakipDegisim: number; kucukDegisim: number };
  haberler: PiyasaHaberi[];
}

export interface DilliMetin {
  tr: string;
  en: string;
}

/** Piyasada olup biten bir şey (rakip hamlesi, küçük esnaf olayı...). Metin sunucudan iki dilli gelir. */
export interface PiyasaHaberi {
  yil: number;
  simge: string;
  yon: 'olumlu' | 'olumsuz' | 'notr';
  grup: 'rakip' | 'kucuk' | 'dunya';
  kod: string;
  metin: DilliMetin;
  musteri: number;
}

/** Kalıcı salgından korunma yatırımı (§27). */
export interface SalginKorunmaYatirimi {
  kademe: number;
  yil: number;
}

export interface SalginKorunmaKarti {
  kademe: number;
  ad: string;
  aciklama: string;
  maliyet: number;
  sahipMi: boolean;
  alinabilir: boolean;
}

/** Tefeciden alınan kontrollü borç. */
export interface Kredi {
  anapara: number;
  kalanBorc: number;
  faizOrani: number;
  yillikTaksit: number;
  /** Vade (yıl). */
  vadeYil: number;
  alindigiYil: number;
  odenmeyenTaksit: number;
  pazarlikYapildi: boolean;
}

/** Tefecinin sunduğu bir teklif (havuzdan, 3 yılda bir yenilenir): tutar enflasyonlu, faiz yıllık, vade yıl, eşit yıllık taksit. */
export interface KrediTeklifi {
  id: string;
  ad: { tr: string; en: string };
  tutar: number;
  faiz: number;
  vade: number;
  taksit: number;
}

export interface KrediConfig {
  aktifKredi: Kredi | null;
  maksTutar: number;
  minTutar: number;
  /** Tefecinin şu an sunduğu 2 teklif. */
  teklifler: KrediTeklifi[];
}

export interface EkipUyesi {
  id: string;
  isim: string;
  rol: string;
  tahminiMin: number;
  tahminiMax: number;
  maas: number;
  sadakat: number;
  kisilik: string;
  cocuk_isim?: string;
  rol_turu?: IsletmeRolTuru;
}

export type IsletmeRolTuru = 'ana' | 'maliyet' | 'musteri' | 'guvenlik' | 'taarruz' | 'savunma' | 'kesif';
export type IsletmeFiyat = 'eksi20' | 'eksi10' | 'normal' | 'arti10' | 'arti20';

export interface IsletmeUyari {
  kod:
    | 'stok_bitti'
    | 'alim_yetersiz'
    | 'fazla_stok'
    | 'calisan_ayrildi'
    | 'kitle_kaybi'
    | 'uretim_tavani'
    | 'hirsizlik'
    | 'sizdirma'
    | 'ic_hirsizlik'
    | 'rakip_saldiri'
    | 'vergi_indirimi_bitti'
    | 'imtiyaz_bitti'
    | 'bina_tasti'
    | 'asiri_olay'
    | 'mezun'
    | 'firar'
    | 'savas_sonu'
    | 'esir'
    | 'seferberlik_terhis'
    | 'kiralik_cekildi'
    | 'baris_catisma'
    | 'savas_ganimet'
    | 'kale'
    | 'madalya'
    | 'yagma'
    | 'savas_kayip'
    | 'savas_catisma'
    | 'kazanc_ozet'
    | 'kesif_savas'
    | 'yarali_iyilesti'
    | 'limit_asimi'
    | 'limit_asimi_seferber'
    | 'savas_saglik';
  hat?: string;
  isim?: string;
  sonuc?:
    | 'agir' | 'rahat' | 'kismi' | 'engellendi' | 'sans' | 'musteri_calma' | 'iftira' | 'sabotaj' | 'baskin' | 'nakit'
    | 'kumbara' | 'muridcalma' | 'bidat' | 'aforoz' | 'yangin' | 'engizisyon' | 'er_ayartma' | 'entrika' | 'firar';
  urunYuzde?: number;
  nakitYuzde?: number;
  tutar?: number;
  /** `savas_ganimet`: toplam (brüt) ganimet, askerlere pay ve oranı (%); `tutar` = size kalan. */
  brut?: number;
  erPayi?: number;
  oran?: number;
  /** Rakip saldırısı: saldıran, güvenlik engelledi mi, içerden sızma, kaybedilen müşteri (ondalık), şöhret kaybı. */
  rakip?: string;
  engellendi?: boolean;
  sizma?: boolean;
  musteriKaybi?: number;
  sohretKaybi?: number;
  ahlakKaybi?: number;
  otoriteKaybi?: number;
  /** Birlik (Asker) uyarıları: sayı (firar/ölen/terhis/esir), savaş ya da çatışma sonucu ve barış çatışması türü. */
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
  kaynak?: 'gorev' | 'catisma' | 'savas';
  kaynakAd?: { tr: string; en: string };
  savasSonucu?: 'zafer' | 'yenilgi';
  /** savas_sonu: sonuca göre şöhret değişimi (işaretli). */
  sohretDegisim?: number;
  catismaTur?: 'haydut' | 'sinir';
  /** kazanc_ozet: yıl başında beklenen net ve fark nedeni (gerçekleşen `tutar`). */
  beklenen?: number;
  sebep?: 'ganimet' | 'kayip' | 'piyasa';
  /** savas_catisma: karar savaşının kıyas dökümü (kıyaslanan güçler ve iki tarafın zarı, %). */
  catisma?: { yil: number; inisiyatif: 'saldiri' | 'savunma'; oyuncuGuc: number; dusmanGuc: number; oyuncuZar: number; dusmanZar: number; kanatZafer: boolean; genelZafer: boolean };
}

export interface IsletmeDokum {
  yil: number;
  satis: number;
  alim: number;
  depoMasrafi: number;
  loncaAidati: number;
  brutKar: number;
  borcOdeme: number;
  net: number;
  vergi: number;
  vergiOrani: number;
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
  /** Din Adamı (cemaat modu) yıl dökümü ayrıntıları. */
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
  /** Asker (birlik modu) yıl dökümü ayrıntıları. */
  birlik?: {
    sold: number;
    erBasiGelir: number;
    gorevGeliri: number;
    ganimetPara: number;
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
    yaralanan?: number;
    yarali?: number;
    iyilesen?: number;
    tedaviGideri?: number;
    limitAsimGideri?: number;
  };
  uyarilar: IsletmeUyari[];
}

export interface IsletmeHatGorunumu {
  id: string;
  simge: string;
  ad: DilliMetin;
  kesim: 'temel' | 'savas' | 'luks';
  acik: boolean;
  kilitli: boolean;
  minRutbe: number;
  stok: number;
  fiyat: IsletmeFiyat;
  birimFiyat: number;
  birimMaliyet: number;
  beklenenKar: number;
  talepMin: number;
  talepMax: number;
  sonTalep: number;
  sonSatis: number;
  dunyaTalepYuzde: number;
  dunyaFiyatYuzde: number;
  oncekiBirimMaliyet: number | null;
  /** v20: bu yılın piyasa sapması (alış ±%3, satış ±%2; yıl boyu sabit), yüzde. */
  alisSapmaYuzde: number;
  satisSapmaYuzde: number;
  maliyetDonemYuzde: number;
  maliyetIndirimYuzde: number;
  anaUrun: boolean;
  anaUrunBonus: DilliMetin | null;
  sicak: boolean;
  arti: DilliMetin;
  eksi: DilliMetin;
}

export interface IsletmeYatirimGorunumu {
  id: string;
  simge: string;
  ad: DilliMetin;
  aciklama: DilliMetin;
  kademe: number;
  maxKademe: number;
  sonrakiFiyat: number | null;
  etkiSimdi: DilliMetin;
  etkiSonraki: DilliMetin | null;
  /** v14: bu yatırımın şu anki yıllık masrafı ve bir sonraki kademenin ekleyeceği tutar. */
  yillikMasraf: number;
  sonrakiMasraf: number | null;
  /** Kapasite yatırımlarında (depo/bina/kışla) kademe düşürme: iade tutarı ve engel. */
  dusur?: { iade: number; engel: string | null } | null;
}

export interface IsletmeCalisanGorunumu {
  id: string;
  isim: string;
  rol: DilliMetin;
  rolTuru: string | null;
  rolAciklama: DilliMetin;
  yetenek: number;
  sadakat: number;
  maas: number;
  sadik: boolean;
  riskli: boolean;
  /** Çalışanın işletmeye etkisi: maliyet/ana/güvenlik kesir (0-1), müşteri yıllık sayı. */
  etki: { tur: 'ana' | 'maliyet' | 'musteri' | 'guvenlik' | 'taarruz' | 'savunma' | 'kesif'; deger: number } | null;
  /** Asker subayı: kısa artı/eksi satırları (iyi=yeşil, değilse kırmızı). */
  etkiSatirlari?: { tr: string; en: string; iyi: boolean }[];
}

export interface IsletmeAdayGorunumu {
  id: string;
  isim: string;
  rol: DilliMetin;
  rolTuru: string;
  rolAciklama: DilliMetin;
  tip: string;
  tipAdi: DilliMetin;
  gecmis: DilliMetin;
  yetenek: number;
  sadakat: number;
  maas: number;
  /** İşe alınırsa getireceği etki. */
  etki: { tur: 'ana' | 'maliyet' | 'musteri' | 'guvenlik' | 'taarruz' | 'savunma' | 'kesif'; deger: number } | null;
  /** Asker subayı: kısa artı/eksi satırları (iyi=yeşil, değilse kırmızı). */
  etkiSatirlari?: { tr: string; en: string; iyi: boolean }[];
}

export interface CemaatPolitikaSecenegi {
  id: string;
  ad: DilliMetin;
  aciklama: DilliMetin;
}
export interface CemaatPolitikaGorunumu {
  secili: string;
  secenekler: CemaatPolitikaSecenegi[];
}
export interface CemaatFaaliyetGorunumu {
  id: string;
  simge: string;
  ad: DilliMetin;
  aciklama: DilliMetin;
  acik: boolean;
  kilitli: boolean;
  minRutbe: number;
  gelir: number;
  masraf: number;
  dunyaYuzde: number;
  ahlak: number;
  inanan: number;
}
export interface CemaatOgretiGorunumu {
  id: string;
  seviye: number;
  simge: string;
  fanatik: boolean;
  ad: DilliMetin;
  aciklama: DilliMetin;
}
export interface CemaatKararGirdisi {
  bagis?: string;
  kitle?: string;
  yardim?: string;
  ton?: string;
}
export interface CemaatGorunumu {
  inanan: number;
  kapasite: number;
  binaKademesi: number;
  gelmeMin: number;
  gelmeMax: number;
  gelmeKaynagi: string;
  gelenTahmin: number;
  tasmaVar: boolean;
  bagis: number;
  faaliyetGelir: number;
  toplamGelir: number;
  giderler: { faaliyet: number; ayin: number; bina: number; yardim: number; aidat: number; vergi: number };
  beklenenBrut: number;
  beklenenNet: number;
  bagisOrani: number;
  bagisYapan: number;
  politikalar: { bagis: CemaatPolitikaGorunumu; kitle: CemaatPolitikaGorunumu; yardim: CemaatPolitikaGorunumu; ton: CemaatPolitikaGorunumu };
  fanatiklik: number;
  fanatiklikDegisim: number;
  fanatikEtkisi: { bagisCarpani: number; yillikKacis: number; yillikOtorite: number; asiriRisk: number };
  faaliyetler: CemaatFaaliyetGorunumu[];
  faaliyetSlot: { kullanilan: number; toplam: number };
  ogretiler: { secilen: CemaatOgretiGorunumu[]; bekleyen: { seviye: number; secenekler: CemaatOgretiGorunumu[] } | null };
  ahlak: { deger: number; bant: number; bantlar: { min: number; max: number; inanan: number }[] };
  inananKalemleri: { kod: string; deger: number }[];
  inananToplam: number;
  okul: { kademe: number; mezunSansi: number };
  asevi: { kademe: number; carpan: number };
  donem: {
    kaynak: string;
    yuzdeler: { bagis: number; tovbe: number; ritual: number; sifa: number; egitim: number; emanet: number; yardim: number };
    pazarBuyumeYuzde: number;
  };
}

/** Bu yılın tahmini işletme bütçesi + cebine kalan (yaşam, kira, hayvan, kredi taksidi, maaş düşülmüş). */
export interface IsletmeButcesi {
  satis: number;
  alim: number;
  curume: number;
  depo: number;
  aidat: number;
  brut: number;
  vergi: number;
  borcOdeme: number;
  net: number;
  maas: number;
  yasamKira: number;
  yasam: number;
  kira: number;
  evcilHayvan: number;
  krediTaksit: number;
  cebineKalan: number;
  /** Mülklerden gelen yıllık net gelir ve nihai "Kazanç" (= cebineKalan + mülk geliri; ana ekrandaki Kazanç ile aynı). */
  mulkGeliri: number;
  /** Ortak vergi (tüm meslekler, v72): KAZANÇ üzerinden alınan vergi; `kazanc` vergi sonrasıdır. */
  hazinePayi?: number;
  /** v70: bütçe tahminine giren eşya bakımı, borç faizi ve (ticaret/üretim) beklenen hırsızlık/baskın kaybı. */
  esyaBakim?: number;
  borcFaizi?: number;
  ongorulmeyen?: number;
  kazanc: number;
  /** İki sütunlu bütçe (v67 Madde 8): sol sütun gelir, sağ sütun gider; Σgelir − Σgider = kazanç. */
  kalemler: ButceKalemleri;
  /** Bu yıl çözülen çatışmaların ganimeti (asker payı düşülmüş); yıl sonunda Kazanç'a eklenir ve vergilenir. */
  ganimetBirikimi?: number;
  /** Meslek geliri ve net'in ± aralığı (yıllık rastgelelik payı). */
  gelir: number;
  netAlt: number;
  netUst: number;
}

// ── Asker (birlik modu) — sunucudaki game/birlikIslem.ts ile elle senkron ──
export type BirlikKalite = 'dusuk' | 'orta' | 'yuksek';
export type BirlikTur = 'okcu' | 'suvari' | 'mizrakli' | 'zirhli' | 'kusatma';
export type BirlikGanimetPayi = 'az' | 'dengeli' | 'comert';
export type BirlikTalim = 'hafif' | 'orta' | 'agir';
export type BirlikArazi = 'ova' | 'dag' | 'orman';
export type BirlikSeferberlik = 'genel' | 'secme';
interface DilMetni { tr: string; en: string }

/** Bütçe satırı (v67 Madde 8): sol sütun gelir, sağ sütun gider; tutarlar pozitif. */
export interface ButceKalemi { kod: string; ad: DilMetni; tutar: number; not?: DilMetni }
export interface ButceKalemleri {
  gelir: ButceKalemi[];
  gider: ButceKalemi[];
  /** Şehir politikaları + binalarının sana net etkisi (kanal başına %); bütçe ekranında kısa şerit. */
  sehir?: { kanal: SehirKanal; yuzde: number }[];
}

export interface BirlikKararGirdisi {
  gorevler?: string[];
  ganimet_payi?: string;
  talim?: string;
}

export interface BirlikGorunumu {
  er: number;
  limit: { komuta: number; kisla: number; kislaKademe: number; seferberlik: boolean; tavan: number; asim: number };
  yarali: { sayi: number; saglam: number; yillikIyilesme: number; sureYil: number };
  guc: {
    ham: number;
    kalite: { dusuk: number; orta: number; yuksek: number };
    kaliteCarpani: { dusuk: number; orta: number; yuksek: number };
    piyadePayi: number;
    saldiriCarpani: number;
    savunmaCarpani: number;
    bonuslar: { kod: string; ad: DilMetni; yuzde: number; taraf: string }[];
    saldiri: number;
    savunma: number;
    toplam: number;
  };
  /** Asker rütbesi: sıradaki kademe için askerî güç şartı ve yıllık kariyer puanı (pazar yok). */
  rutbe: { gucSarti: { seviye: number; gerekli: number; mevcut: number; karsilaniyor: boolean } | null; yillikKariyerPuani: number };
  kalite: {
    sayilar: { dusuk: number; orta: number; yuksek: number };
    hedef: BirlikKalite;
    kilitKalanYil: number;
    ad: DilMetni;
    adlar: Record<BirlikKalite, DilMetni>;
    techizat: DilMetni;
    seviyeler: { id: BirlikKalite; carpan: number; bakim: number; bakimToplam: number; moral: number; talim: number }[];
  };
  birlik: {
    seciliTurler: BirlikTur[];
    turPayi: number;
    kilitKalanYil: number;
    toplamPay: number;
    /** Rütbeye göre açık tutulabilecek özel birlik sayısı. */
    limit: number;
    turler: { id: BirlikTur; simge: string; ad: DilMetni; saldiri: number; savunma: number; ucret: number; bakim: number; arti: DilMetni; eksi: DilMetni; guclu: DilMetni[]; zayif: DilMetni[]; secili: boolean }[];
    /** Kuşatma birimi oyunda şimdilik gizli (false). */
    kusatmaAcik: boolean;
    kusatma: { seviye: number; ad: DilMetni; bonuslar: number[]; fiyatlar: number[] };
  };
  talim: {
    seviye: number;
    politika: BirlikTalim;
    gucYuzde: number;
    kayipYuzde: number;
    /** Yıl sonunda talimin kesin değişimi (rastgele olaylar hariç). */
    gelecek: number;
    /** Talim Alanı'nın belirlediği talim üst limiti ve binanın kademesi (0 = bina yok). */
    limit: number;
    alanKademe: number;
    politikalar: { id: BirlikTalim; ad: DilMetni; delta: number; masraf: number; moral: number; arti: DilMetni[]; eksi: DilMetni[] }[];
  };
  politikalar: {
    ganimetPayi: { secili: BirlikGanimetPayi; kilitKalanYil: number; secenekler: { id: BirlikGanimetPayi; ad: DilMetni; oran: number; moral: number; arti: DilMetni[]; eksi: DilMetni[] }[] };
  };
  moral: { deger: number; gucYuzde: number; gelecek: number };
  gorevler: {
    slot: { kullanilan: number; toplam: number };
    secili: string[];
    katalog: { id: string; simge: string; ad: DilMetni; aciklama: DilMetni; minGuc: number; erBasi: number; risk: number; yalnizSavas: boolean; kullanilabilir: boolean; aktif: boolean; erPayi: number; gelir: number; ganimet: number; bonuslar: { kod: 'moral' | 'sohret' | 'otorite' | 'ahlak' | 'ganimet'; yon: 1 | -1 }[] }[];
  };
  doktrin: {
    secilen: { id: string; simge: string; ad: DilMetni; seviye: number; kaynak: string; acimasiz: boolean; etki: Record<string, number> }[];
    bekleyen: { seviye: number; yol: string | null; secenekler: { id: string; simge: string; ad: DilMetni; kaynak: string; acimasiz: boolean; etki: Record<string, number> }[] } | null;
  };
  savas: {
    aktif: boolean;
    arazi: BirlikArazi | null;
    araziAd: DilMetni | null;
    dusmanTur: string | null;
    seferberlik: BirlikSeferberlik | null;
    kanatZafer: number;
    kanatYenilgi: number;
    kararBekliyor: boolean;
    araziIhtimali: number;
    kiyas: {
      /** Düşmanın tahmini gücü [alt, üst] (±%6,5; Keşif ±%2,5'e kadar); saldırı ve savunma ayrı. */
      dusman: { guc: [number, number]; saldiri: [number, number]; savunma: [number, number] };
      oyuncu: { saldiri: number; savunma: number };
      son: { yil: number; inisiyatif: 'saldiri' | 'savunma'; oyuncuGuc: number; dusmanGuc: number; oyuncuZar: number; dusmanZar: number; kanatZafer: boolean; genelZafer: boolean } | null;
      /** Zafer serisi: düşman seni tanıyor, bu sefer hazırlıklı (sayı gösterilmez). */
      hazirlikli?: boolean;
    };
    /** Savaş planı özeti (savaş boyu geçerli seçimler); savaş yoksa null. */
    plan: {
      yil: number;
      toplamYil: number;
      seferberlik: { ad: DilMetni; aciklama: DilMetni } | null;
      ikmal: { id: string; ad: DilMetni; aciklama: DilMetni } | null;
      ikmalSecenekleri: { id: string; ad: DilMetni; aciklama: DilMetni }[];
    } | null;
  };
  kale: number;
  emir: { ad: DilMetni; simge: string; aciklama: DilMetni } | null;
  kiralik: {
    aktif: boolean;
    er: number;
    ucret: number;
    mumkun: boolean;
    /** İki seviye: tam sayı er, peşin ve yıllık ücret, askerî güç (şimdiki → sonraki). */
    seviyeler: { id: 'kucuk' | 'buyuk'; ad: DilMetni; er: number; pesin: number; yillik: number; gucOnce: number; gucSonra: number }[];
  };
  hesap: {
    soldAdi: DilMetni;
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
    /** Özel birlik bakımı: birlikteki er sayısı × birliğin er başı sabit bakımı. */
    birlikBakim: number;
    techizatBakim: number;
    yaraliGideri: number;
    limitAsimGideri: number;
    kusatmaBakim: number;
    talimMasrafi: number;
    toplamGider: number;
    net: number;
    barisGanimetTahmini: number;
    barisGanimetBrut: number;
    barisGanimetErPayi: number;
    barisGanimetPayOrani: number;
  };
  yol: string | null;
}

export interface SavasAdimBolumu {
  adim: string;
  baslik: DilMetni;
  aciklama: DilMetni;
  secenekler: { id: string; simge?: string; ad: DilMetni; aciklama: DilMetni }[];
}

/** Barış çatışması (haydut / sınır): çıktığında oyuncu karar verene dek zaman ilerlemez. */
export interface BirlikCatismaBekleyen {
  yil: number;
  tur: "haydut" | "sinir";
  /** Baskın: oyuncu savunmaya mecbur; değilse karşılaşma (saldırı ya da savunma seçilir). */
  baskin: boolean;
  dusmanTur: "okcu" | "suvari" | "mizrakli" | "zirhli" | "karma";
  /** Düşmanın o çatışma için çekilmiş mutlak gücü (oyuncuya aralık olarak gösterilir). */
  dusmanGuc: number;
}

/** Çatışma karar penceresi: iki tarafın saldırı/savunma gücü. */
export interface CatismaKarariDurumu {
  tur: "haydut" | "sinir";
  baskin: boolean;
  dusmanTur: string;
  ad: { tr: string; en: string };
  /** Senaryo adı/metni ve arazi (eski kayıtta null). */
  senaryo: { ad: { tr: string; en: string }; metin: { tr: string; en: string }; arazi: BirlikArazi; araziAd: { tr: string; en: string }; araziSimge: string } | null;
  /** Bu arazide açık özel birliklerinin saldırıda/savunmada güçlü ve zayıf olanları (ad listeleri). */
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

/** Savaş Günü sonucu (Savaş Sonucu ekranı). */
export interface SavasGunuSonucu {
  yil: number;
  /** Düşman baskın yaptı: savunmaya zorlandın ve pusu cezası aldın. */
  baskin?: boolean;
  zafer: boolean;
  kanatZafer: boolean;
  arazi: BirlikArazi;
  inisiyatif: 'saldiri' | 'savunma';
  oyuncuGuc: number;
  dusmanGuc: number;
  oyuncuZar: number;
  dusmanZar: number;
  olu: number;
  yarali: number;
  firar: number;
  /** Kiralık ordu (paralı) kaybı bu savaşta: ölü ve yaralı (firar yok). */
  kiralikOlu?: number;
  kiralikYarali?: number;
  kalanEr: number;
  dusmanOlu: number;
  ganimetTahmini: number;
  ganimetBrutTahmini: number;
  ganimetErPayiTahmini: number;
  ganimetPayOrani: number;
  esirTahmini: number;
  talim: number;
}

export interface SavasKarariDurumu {
  adim: string;
  sira: number;
  toplam: number;
  baslik: DilMetni;
  aciklama: DilMetni;
  secenekler: { id: string; simge?: string; ad: DilMetni; aciklama: DilMetni }[];
  /** Kalan tüm adımlar (şu anki dahil): tek pencerede toplanıp sırayla gönderilir. */
  adimlar: SavasAdimBolumu[];
  /** "plan" (savaşın ilk yılı) | "gun" (karar savaşı) | "esir". */
  grup: 'plan' | 'gun' | 'esir';
  /** Savaş günü penceresinde düşmanın tahmini gücü ve senin gücün. */
  kiyas: BirlikGorunumu['savas']['kiyas'] | null;
  bilgi: { arazi: BirlikArazi | null; dusmanTur: string | null; yil: number };
}

export interface BirlikIslemSonucu {
  maliyet: number;
  iade: number;
  adet: number;
}

export interface IsletmeGorunumu {
  aktif: boolean;
  /** Asker'de birlik görünümü (güç dökümü, kalite, birlik, talim, görevler, doktrin, savaş); diğer mesleklerde null. */
  birlik: BirlikGorunumu | null;
  /** Din Adamı'nda cemaat görünümü; diğer mesleklerde null. */
  cemaat: CemaatGorunumu | null;
  meslek: string;
  /** Pazar payı (0-100, bir ondalık), müşteri sayısı ve toplam pazar büyüklüğü. */
  pazarPayi: number;
  musteri: number;
  pazarMusteri: number;
  slot: { kullanilan: number; toplam: number };
  depo: { kullanilan: number; kapasite: number; kademe: number; curumeYuzde: number; bakim: number; dukkanGideri: number; dolulukYuzde: number; doldurYuzdeleri: number[]; oto: { acik: boolean; yuzde: number } };
  /** Üretim modundaki mesleklerde (Zanaatkâr) yıllık üretim tavanı; ticaret modunda null. */
  uretim: { tavan: number } | null;
  urunSecimi: {
    bekliyor: boolean;
    secilen: string | null;
    secenekler: { id: string; simge: string; ad: DilliMetin; kesim: 'temel' | 'savas' | 'luks'; ozet: DilliMetin }[];
  };
  hatlar: IsletmeHatGorunumu[];
  yatirimlar: IsletmeYatirimGorunumu[];
  calisanlar: IsletmeCalisanGorunumu[];
  calisanTavani: number;
  adaylar: IsletmeAdayGorunumu[];
  adayYenilenmeKalanYil: number;
  tedarikciBorcu: number;
  sonDokum: IsletmeDokum | null;
  beklenenBrutKar: number;
  butce: IsletmeButcesi;
  vergi: { oran: number; indirimKalanYil: number };
  koruma: { toplam: number; calisan: number; yatirim: number; otorite: number; hirsizlikAralik: number };
  otorite: string | null;
  otoriteIliski: number;
  imtiyazlar: { id: string; kalanYil: number }[];
  dunya: { donem: string | null; savas: boolean; veba: boolean };
  para: number;
  paraBirimi: string;
}

/** v20: depoyu belirli bir yüzdeye doldurma planı (parayı çekmez); para yetmezse yalnız parası kadar alınır. */
export interface DepoDoldurPlani {
  hedefYuzde: number;
  mevcutYuzde: number;
  kapasite: number;
  adet: number;
  maliyet: number;
  hatlar: { hat: string; adet: number; birimMaliyet: number; tutar: number }[];
  tamAdet: number;
  tamMaliyet: number;
  yetersiz: boolean;
  elindekiPara: number;
  /** Nakit yetmeyip tedarikçiden veresiye alınan kısım (borç olur). */
  veresiye: number;
  ulasilacakYuzde: number;
}

export interface IsletmeKararGirdisi {
  id: string;
  acik?: boolean;
  fiyat?: IsletmeFiyat;
}

export interface Ast {
  isim: string;
  rutbe: string;
}

export interface SonucEtkisi {
  /** Hapisten FİZİKSEL kaçışı temsil eder (sunucu skor bonusu için kullanır). */
  hapis_basarili_kacis?: true;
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
  ulke_etkisi?: Partial<UlkeDurumu>;
  veba_koruma?: number;
  /** Veba hastasıyken veba_olum_riski'ni değiştirir (± ). */
  veba_olum_riski_artis?: number;
  maas_carpani?: number;
  es_ata?: boolean;
  es_puani?: number;
  es_kaybet?: boolean;
  cocuk_ekle?: number;
  cocuk_kaybet?: boolean;
  /** Yaşayan tüm çocukların ilişki puanına uygulanan delta (§33). */
  cocuk_iliski?: number;
  ekip_ekle?: { rol: string; tahminGenisligi: number };
  ekip_kaybi?: boolean;
  ekip_sil?: string;
  hizip_ata?: string;
  // --- server/src/types.ts ile senkron (istemci EtkiCipleri yalnız ilk grubu gösterir; gerisi tam senkron için) ---
  durum_sil?: string[];
  ordu_techizat_artis?: number;
  ticaret_sermaye_artis?: number;
  nufuz_artis?: number;
  /** Şehir (§55): Saray Nüfuzu'nu değiştirir (±). */
  saray_nufuzu_artis?: number;
  /** Şehir (§55): süren bina projesinin süresini ± yıl kaydırır (2–25 yıla sıkıştırılır); proje yoksa etkisiz. */
  bina_sure?: number;
  /** Şehir (§55): gündemdeki yasa/oylamanın kabul şansını ± puan kaydırır; gündem yoksa etkisiz. */
  politika_sans?: number;
  uretim_kapasitesi_artis?: number;
  suc_artis?: number;
  suc_sinifi?: 'kucuk' | 'orta' | 'buyuk' | 'agir';
  suc_seviyesi_ayarla?: number;
  /** Sunucunun yazdığı: bu seçimin aranma üzerindeki gerçek net değişimi (kelepçe sonrası). */
  suc_degisim?: number;
  /** Hapis ceza süresini yıl olarak uzatır (başarısız riskli kaçış girişimi). */
  hapis_ceza_artis?: number;
  para_sifirla?: boolean;
  un_sifirla?: boolean;
  para_yuzde_kaybet?: number;
  yerlesim_zorla?: string;
  dost_puani?: number;
  rakip_puani?: number;
  zorunlu_sonraki?: string;
  zorunlu_sonraki_havuzu?: string[];
  mulk_kaybet?: MulkTuru;
  evcil_hayvan_edin?: { tur?: string };
  evcil_hayvan_kaybet?: boolean;
  unvan_kazan?: string;
  hayat_amaci_ata?: { id: string; ad: string; aciklama: string; hedefTuru: HayatAmaci['hedefTuru']; hedefDeger: number };
  kriz_baslat?: { tur: UlkeKrizi['tur']; sureYil: number };
  efsanevi_olum?: string;
  sehir_yonetim_artis?: number;
  kariyer_puani_artis?: number;
  /** 15-20 yıl sonrasına bu id'deki geri dönüş olayını zamanlar (server §36-benzeri). Client bunu kullanmaz, salt tip aynası. */
  gecikmis_takip?: string;
}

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
  /** Sunucudaki OlaySecenegi.hafifSecenek — küçük/ikincil "vazgeç" bağlantısı olarak gösterilir. */
  hafif?: boolean;
  /** Olay tanımındaki ASIL şık sırası (kişilik filtresi sırayı kaydırabilir); sunucu kullanır, istemci yalnız taşır. */
  ham_index?: number;
}

export interface SenaryoResponse {
  olay_basligi: string;
  olay_metni: string;
  kategori: string;
  gorsel: string;
  /** Özel havuz illüstrasyonu anahtarı (ör. "hapis", "yolculuk-hac"); yoksa kategori resmi kullanılır. */
  resim?: string;
  secenekler: Secenek[];
  /** v72 (yalnız Asker, sefer savaşı olayı): senin gücün, düşmanın tahmini gücü ve zafer ihtimali (aralık). */
  sefer_savas?: { oyuncuGuc: number; dusman: [number, number]; zaferSansi: [number, number]; sans: number; bonusPuan: number; taban: number };
}

export interface SecimSonucu {
  state: CharacterState;
  basarili: boolean;
  uygulananEtki: SonucEtkisi;
  yasArtisi: number;
  sonucAnlatimi: string;
  zamanAnlatimi: string | null;
  /** İLERLE sonrası ana ekran yıl kutusu: en kritik en çok 3 kısa haber (sunucu sıralar). */
  yilHaberleri?: string[];
  terfiOldu: boolean;
}

/** onTepki'li bir seçenek seçildiğinde /choice'un döndürdüğü, zaman ilerletmeyen ara-ekran. */
export interface TepkiSonucu {
  ara_tepki: true;
  olay_basligi: string;
  olay_metni: string;
  secenekler: [{ metin: string }, { metin: string }];
}

export interface YerlesimTanimi {
  id: string;
  ad: string;
  simge: string;
  artilar: string[];
  eksiler: string[];
}

export interface KonutTanimi {
  id: string;
  ad: string;
  simge: string;
  aciklama: string;
  kiraYillik: number;
  saglikEtkisiYillik?: number;
  mutlulukEtkisiYillik?: number;
  unEtkisiYillik?: number;
}

export interface YasamSecenegiTanimi {
  id: string;
  ad: string;
  simge: string;
  aciklama: string;
  maliyetYillik: number;
  saglikEtkisiYillik?: number;
  mutlulukEtkisiYillik?: number;
  unEtkisiYillik?: number;
}

export interface GiderKalemleri {
  yasam: number;
  konut: number;
  ekip: number;
  evcilHayvan: number;
  /** Aktif büyük savaş sırasında pasif gelirden ek olarak kesilen "savaş vergisi"; savaş yokken 0. */
  savasVergisi: number;
}

export interface MaasKirilimKalemi {
  ad: string;
  /** Yüzde katkı: +40 → maaşı ×1.40; −15 → ×0.85. */
  yuzde: number;
}

export interface MaasKirilim {
  tabanMaas: number;
  maasYillik: number;
  rutbeAd: string;
  rutbeSeviye: number;
  /** Rütbe priminin yüzdesi. Rütbe asla düşmediği için kalıcı. */
  rutbeYuzde: number;
  /** Kıdem + şehir yönetimi + kalıcı ödüllerin birleşik yüzdesi. Kalıcı. */
  kariyerYuzde: number;
  kariyerKalemler: MaasKirilimKalemi[];
  /** "İtibarın": mutluluk + şöhret + ahlak bant yüzdelerinin toplamı (±). Değişken. */
  itibarYuzde: number;
  itibarKalemler: MaasKirilimKalemi[];
  /** Meslek pazarı: pazar payının maaşa yüzde etkisi (±). Değişken. */
  pazarYuzde: number;
  /** Güncel pazar payı (0-100). */
  pazarPayiYuzde: number;
  /** Pazarın görünen adı (oyuncunun dilinde); meslek yoksa boş. */
  pazarAdi: string;
  /** Enflasyon + ekonomi + savaş + salgın + geçici durumların birleşik yüzdesi. Dönemsel — dünya değiştikçe değişir. */
  donemselYuzde: number;
  donemselKalemler: MaasKirilimKalemi[];
}

export interface DunyaFinansEtkisi {
  ikon: string;
  metin: string;
}

export interface FinansOzeti {
  maasYillik: number;
  giderKalemleri: GiderKalemleri;
  krediTaksit: number;
  isletmeli: boolean;
  /** İşletmeli mesleklerde çalışan (Asker'de subay) maaşları toplamı; maasYillik bunu zaten düşmüş içerir (bilgi satırı). */
  isletmeCalisanMaasi: number;
  /** "Kazanç" tek kaynak: bu yılın beklenen, her şey dahil durumu (gelir, gider, net ve net'in aralığı). */
  kazanc: { gelir: number; gider: number; net: number; alt: number; ust: number };
  /** İki sütunlu bütçe kalemleri (aynı kaynak: IsletmeGorunumu.butce.kalemler); işletme yoksa null. */
  kalemler: ButceKalemleri | null;
  /** Ortak vergi (tüm meslekler, v72): KAZANÇ üzerinden alınan vergi; `kazanc.net` vergi sonrasıdır. */
  hazinePayi?: number;
  netYillik: number;
  /** Gelir (maaş) enflasyonu yüzdesi — oyuncuya gösterilmez. */
  enflasyonYuzdesi: number;
  /** Yaşam + konut GİDER enflasyonu yüzdesi; Gelir&Gider ekranındaki seçim kartları bunu kullanır. */
  giderEnflasyonYuzdesi: number;
  gayrimenkulDegeri: number;
  maasKirilim: MaasKirilim;
  /** Mülklerden gelen yıllık tahmini net gelir — maaşın dışında ayrı akış. */
  gayrimenkulYillikGelir: number;
  /** Şu an bütçeyi/sağlığı etkileyen dünya durumları (ekonomi, savaş, salgın, kıtlık, enflasyon, vergi). */
  dunyaEtkileri: DunyaFinansEtkisi[];
}

export interface YatirimSonucu {
  state: CharacterState;
  mesaj: string;
}

/** İşin & Yatırımların ekranındaki "Karanlık İşler" listesinin bir kartı. */
export interface KotuIsKarti {
  id: string;
  simge: string;
  /** Yatkınlık eklendikten sonraki başarı şansı (5-95). */
  basariSansi: number;
  /** Başarılı dalın verebileceği yaklaşık para (enflasyonlu); 0 ise para getirisi yok. */
  tahminiKazanc: number;
  /** Peşin maliyet (enflasyonlu); 0 ise yok. */
  maliyet: number;
  rakibeYonelik: boolean;
  /** Başarıda isimli rakibin müşterisinden alınan yüzde (0-100; 100 = saf dışı bırakır). */
  rakipKirmaYuzde: number;
  /** Başarıda kazanılan müşteri sayısı (0 ise yok). */
  musteriKazanci: number;
  /** Mesleğe özel iş mi. */
  meslegeOzel: boolean;
  /** Tekrar çevrilebilmesine kalan oyun yılı (0 = hazır). */
  kalanYil: number;
  /** İşletmedeki herhangi bir çalışanın yapabildiği iş (§45). */
  calisanIsi: boolean;
}

/** Bir çalışana verilmiş, henüz çözülmemiş iş. */
export interface AjanGorevi {
  ajanId: string;
  isId: string;
  hedefRakipAd: string | null;
  verilisYili: number;
}

export interface KotuIsSonucu {
  state: CharacterState;
  kazandi: boolean;
  mesaj: string;
  /** İş bir ajana verildi, sonucu yıl dönerken. */
  beklemede?: boolean;
}

export interface KonutSonucu {
  state: CharacterState;
  mesaj: string;
}

export interface MulkKartBilgisi {
  tur: MulkTuru;
  ad: string;
  simge: string;
  aciklama: string;
  avantajliDurum: string;
  dezavantajliDurum: string;
  maliyet: number;
  sahipMi: boolean;
  tahminiYillikGetiriYuzdesi: number;
  /** BRÜT yıllık getiri (bakım hariç). */
  tahminiYillikGetiriMiktari: number;
  /** 7-11 yılda bir çıkan bakım/vergi masrafının yıllığa indirgenmiş yaklaşık tutarı. */
  yillikBakimTahmini: number;
  /** NET = brüt getiri − yıllık bakım = oyuncunun eline gerçekten kalan. */
  tahminiYillikNet: number;
  /** "Şimdi al / bekle" zamanlama sinyali. */
  piyasaSinyali: 'firsat' | 'zirve' | 'durgun';
  piyasaIpucu: string;
}

export interface MulkSatinAlSonucu {
  state: CharacterState;
  mesaj: string;
}

/** Hazard (zar) mini-oyununun sonucu. */
export interface ZarSonucu {
  state: CharacterState;
  kazandi: boolean;
  senZar: [number, number];
  rakipZar: [number, number];
  cift: boolean;
  bicakCekildi: boolean;
  mesaj: string;
}

export interface UcKagitciSonucu {
  state: CharacterState;
  kazandi: boolean;
  /** Paranın gerçekte altında olduğu bardak (0-2) — istemci animasyonu buna göre biter. */
  dogruBardak: number;
  mesaj: string;
}

export interface BilekGuresiSonucu {
  state: CharacterState;
  mesaj: string;
}

export interface SosyallesmeYeri {
  id: string;
  ad: string;
  simge: string;
  aciklama: string;
  alkolluMu: boolean;
  /** Sadece alkollü mekânlar için: şu ana kadarki ziyaret sayısı (3'e ulaşınca ayyaşlık damgası vurulur). */
  ziyaretSayisi?: number;
  /** Bu mekâna bu yıl zaten girildi mi (mekân olayı çözülünce ~2 yıl kilitlenir). */
  kilitli?: boolean;
  /** Kilidin açılmasına kalan oyun yılı. */
  kalanYil?: number;
  /** Mekâna girerken peşin düşülecek ücret (enflasyonla ölçekli). */
  girisUcreti?: number;
}

export interface SosyallesmeSonucu {
  state: CharacterState;
  /** Bu mekâna gitmek için düşülen peşin giriş ücreti. */
  girisUcreti: number;
  /** true ise mekân olayı yerine bir tanışma başladı — /scenario çekilmez. */
  tanismaBasladi?: boolean;
}

export interface SosyalAksiyonKarti {
  /** "icki:<icecekId>" ya da "deli"|"sadaka"|"kulak"|"ismarla"|"fal". */
  id: string;
  tur: 'icki' | 'aksiyon';
  simge: string;
  ad: string;
  aciklama: string;
  fiyat: number;
  alkollu?: boolean;
  gizli?: boolean;
  kilitli: boolean;
  kalanYil: number;
  neden?: string;
}

export interface SosyalAksiyonConfig {
  icecekler: SosyalAksiyonKarti[];
  aksiyonlar: SosyalAksiyonKarti[];
  alkolluMekanVar: boolean;
  /** Bilek güreşi (Kumar & Meydan) tekrar açılana kadar kalan oyun yılı (0 = hazır). */
  bilekGuresiKalanYil?: number;
}

export interface SosyalAksiyonSonucu {
  state: CharacterState;
  mesaj: string;
}

/** Bir mekân olayının tur harcamadan çözülmesinin sonucu (POST /:id/sosyallesme-olay). */
export interface SosyalOlaySonucu {
  state: CharacterState;
  basarili: boolean;
  uygulananEtki: SonucEtkisi;
  mesaj: string;
}

export interface MagazaEsyaKarti {
  id: string;
  ad: string;
  simge: string;
  aciklama: string;
  kategori: MagazaEsyaKategori;
  saglikEtkisi?: number;
  mutlulukEtkisi?: number;
  unEtkisi?: number;
  omurYil?: number;
  /** Sadece teçhizat: etkinin kısa etiketi (TR; kt() ile çevrilir). */
  etkiEtiketi?: string;
  /** Sadece sifa: kullanınca tam olumlu etkiyi verme ihtimalinin bulanık bandı (%). */
  sifaFaydaAralik?: { min: number; max: number };
  /** Dünya durumuna ve enflasyona göre o anki güncel fiyat; sabit değildir. */
  fiyat: number;
  /** Sadece luks: bu eşyaya zaten sahip mi (bir daha satın alınamaz). */
  sahipMi: boolean;
  /** Sadece sifa: yakın zamanda bir sifa alımı yapıldığı için tüm kategori kilitli mi. */
  kilitli: boolean;
  kilitAciklamasi?: string;
}

export interface MagazaSatinAlSonucu {
  state: CharacterState;
  mesaj: string;
}

export interface MagazaSatSonucu {
  state: CharacterState;
  mesaj: string;
  gelir: number;
}

export interface EnvanterKullanSonucu {
  state: CharacterState;
  mesaj: string;
}

export type GeriBildirimKategori = 'hata' | 'oneri' | 'diger';

/** Ayarlar ekranındaki "Görüş & Öneri" formunun kullanıcı tarafından doldurulan kısmı;
 * oyun bağlamı (state.id, çağ, bölge vb.) App.tsx'te ayrıca eklenir. */
export interface GeriBildirimGirdi {
  kategori: GeriBildirimKategori;
  mesaj: string;
  iletisim?: string;
}

export type SiralamaTuru = 'genel' | 'en_zengin' | 'en_unlu' | 'en_uzun_yasayan';
export type SiralamaDonemi = 'tumZaman' | 'hafta';

export interface ScoreKaydi {
  id: number;
  isim: string;
  skor: number;
  meslek: string;
  rutbe: string;
  cag: string;
  bolge: string;
  yerlesim: string;
  kisilik: string;
  /** Türkçe ölüm nedeni (eski kayıtlarda oyuncunun o anki dilinde). */
  olum_nedeni: string;
  /** İngilizce ölüm nedeni — eski kayıtlarda boş. */
  olum_nedeni_en?: string;
  yas: number;
  para: number;
  un: number;
  unvanlar: string;
  efsanevi_olum: string;
  hayat_amaci_tamamlandi: boolean;
  /** Gerçek skor çarpanı (ör. 1.5/2/3/3.5/5) — eski kayıtlarda null. */
  amac_carpani: number | null;
  createdAt: string;
}

/** "Yıl" penceresi: son yıllarda ülkende ve dünyada olanlar (GET /:id/dunya-gecmisi). */
export interface DunyaMaddesi {
  yil: number;
  yilSon?: number;
  suruyor?: boolean;
  ikon: string;
  metin: string;
}

export interface DunyaGecmisi {
  yil: number;
  bolge: string;
  baslangicYili: number;
  ulke: DunyaMaddesi[];
  dunya: DunyaMaddesi[];
}

/** Üst şerit gösterge detay penceresi (GET /:id/gosterge/:stat). */
export type GostergeStat = 'saglik' | 'para' | 'mutluluk' | 'ahlak' | 'aranma' | 'sohret';

export interface GostergeEtken {
  ikon: string;
  metin: string;
  /** iyi = değeri yükseltir, kotu = düşürür, notr = bilgi. */
  yon: 'iyi' | 'kotu' | 'notr';
}

export interface GostergeDetayi {
  stat: GostergeStat;
  deger: number;
  etkenler: GostergeEtken[];
  yukselt: string[];
  dusur: string[];
  /** Son seçimlerin bu göstergeye etkisi, en yeni üstte. */
  gecmis: { yil: number; kaynak: string; delta: number }[];
}

/** Aranma bildirimi (açılır pencere): ifşa / polis uyarısı / baskın. */
export interface AranmaBildirimi {
  id: string;
  tur: 'ifsa' | 'polis_uyari' | 'baskin';
  yil: number;
  baslik?: string;
  aranmaArtis?: number;
  ahlakDusus?: number;
  tutar?: number;
  yarimTutar?: number;
  kacti?: boolean;
  ceza?: number;
}

/** GET /:id/aranma yanıtı — Aranma bölümü verisi. */
export interface AranmaDurumu {
  puan: number;
  yildiz: number;
  /** Mesleki gelir kaybı oranı (0..0.15). */
  debuffOrani: number;
  /** Suç şıklarına yıldız başına eklenen başarı bonusu (toplam puan). */
  basariBonusu: number;
  /** Gönüllü ödemede tam / yarım tutar (indirimli). 0 = ödenecek bir şey yok. */
  tamTutar: number;
  yarimTutar: number;
  yarimMumkun: boolean;
  /** Gönüllü teslimde tahmini ceza (yıl); teslim mümkün değilse null. */
  teslimCezasi: number | null;
  para: number;
  paraBirimi: string;
  hapiste: boolean;
  bekleyenBaskin: boolean;
  /** Aranmanın mesleğe etkisini anlatan hazır cümle (sunucu dilinde): müşteri/inanan kaybı ya da Asker'de firar. */
  debuffEtiketi: string;
}

// ── Büyük Girişim (v84): sunucudaki types.ts + game/girisim.ts tiplerinin elle senkron kopyası ──
export interface GirisimOrtakAdayi {
  id: string;
  ad: string;
  profil: 'zengin' | 'standart' | 'supheli';
  unvan_no: number;
  oyuncu_payi: number;
  prim: number;
  ihanet: number;
  basari: number;
  ahlak?: number;
}

export interface GirisimGunlukKaydi {
  yil: number;
  ikon: string;
  metin: string;
}

export interface GirisimAktif {
  tur_id: string;
  seviye: 1 | 2;
  baslangic_yili: number;
  sure: number;
  isleyen: number;
  sermaye: number;
  oyuncu_sermaye: number;
  harcanan: number;
  ortak: GirisimOrtakAdayi | null;
  moduller: string[];
  basari_ek: number;
  kar_carpani: number;
  iade_carpani: number;
  taban_basari?: number;
  net_kar_orani?: number;
  sigorta_iade?: number;
  haber_indirim?: number;
  ulak_yillari: number[];
  ulak_asamalari?: number[];
  asama_sayisi?: number;
  ulak_gecmisi: string[];
  bekleyen_ulak: string | null;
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
  kar: number;
  sermaye: number;
  ortak_ad?: string;
  ihanet?: string;
  kalici?: boolean;
}

export interface GirisimDurumu {
  aktif: GirisimAktif | null;
  ortak_havuzu: GirisimOrtakAdayi[];
  ortak_yili: number;
  gorunen: string[];
  gorunen_yili: number;
  gecmis: GirisimSonuc[];
  tamamlanan?: string[];
  basarilar?: Record<string, number>;
  tecrube?: Record<string, number>;
  kalici_bonus?: Record<string, number>;
}

export interface GirisimOrtakGorunumu {
  id: string;
  ad: string;
  unvan: string;
  profil: GirisimOrtakAdayi['profil'];
  oyuncu_payi: number;
  prim: number;
  ihanet: number;
  basari: number;
}

export type GirisimProfilKodu = 'guvenli' | 'dengeli' | 'riskli';

export interface GirisimSeviyeGorunumu {
  seviye: 1 | 2;
  proje: 0 | 1;
  tur_id: string;
  ikon: string;
  ad: string;
  aciklama: string;
  sure: [number, number];
  sermaye: number;
  taban_basari: number;
  profil_basari: number;
  profil_kar_yuzde: number;
  tecrube_bonus: number;
  profil: GirisimProfilKodu;
  profil_ad: string;
  kalici: boolean;
  kalici_bonus: [number, number] | null;
  tamamlandi: boolean;
  basari_sayisi: number;
  asamalar: string[];
  haber: [number, number];
}

export interface GirisimAsamaGorunumu {
  ad: string;
  durum: 'bitti' | 'surer' | 'bekler';
  yillar: [number, number];
}

export interface GirisimModulGorunumu {
  id: string;
  ikon: string;
  ad: string;
  not: string;
  maliyet_orani: number;
  basari: number;
  kar_yuzde: number;
  ahlak: number;
  sigorta_yuzde: number;
  haber_indirim_yuzde: number;
}

export interface GirisimUlakSikGorunumu {
  no: number;
  metin: string;
  maliyet: number;
  basari: number;
  kar_yuzde: number;
}

export interface GirisimUlakGorunumu {
  id: string;
  ikon: string;
  metin: string;
  asama: { no: number; toplam: number; ad: string } | null;
  siklar: GirisimUlakSikGorunumu[];
}

export interface GirisimAktifGorunumu {
  profil: GirisimProfilKodu;
  profil_ad: string;
  kalici: boolean;
  asamalar: GirisimAsamaGorunumu[];
  asama_no: number;
  tur_id: string;
  ikon: string;
  ad: string;
  seviye: 1 | 2;
  sure: number;
  isleyen: number;
  sermaye: number;
  oyuncu_sermaye: number;
  ortak: GirisimOrtakGorunumu | null;
  moduller: string[];
  basari_yuzdesi: number;
  net_kar: number;
  ulak: GirisimUlakGorunumu | null;
  gunluk: GirisimGunlukKaydi[];
}

export interface GirisimOnizleme {
  seviye: 1 | 2;
  tur_id: string;
  sermaye: number;
  oyuncu_payi: number;
  oyuncu_sermaye: number;
  modul_maliyeti: number;
  toplam_odeme: number;
  basari_yuzdesi: number;
  net_kar: number;
  tecrube_bonus: number;
  sigorta_yuzde: number;
  haber_indirim_yuzde: number;
  ahlak: number;
  kayip: number;
  ihanet_yuzdesi: number;
  ortak_primi: number;
  sure: [number, number];
}

export interface GirisimEkrani {
  uygun: boolean;
  neden: string | null;
  meslek: string;
  brut_gelir: number;
  para: number;
  seviyeler: GirisimSeviyeGorunumu[];
  moduller: GirisimModulGorunumu[];
  ortaklar: GirisimOrtakGorunumu[];
  aktif: GirisimAktifGorunumu | null;
  gecmis: GirisimSonuc[];
  kredi: KrediConfig | { aktifKredi: Kredi | null; maksTutar: number; teklifler: KrediTeklifi[] };
}
