import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type {
  CharacterState,
  SenaryoResponse,
  SonucEtkisi,
  ScoreKaydi,
  SiralamaTuru,
  SiralamaDonemi,
  KonutTanimi,
  YasamSecenegiTanimi,
  FinansOzeti,
  KotuIsKarti,
  AmaclarDurumu,
  KrediConfig,
  MulkKartBilgisi,
  MulkTuru,
  TepkiSonucu,
  SosyallesmeYeri,
  SosyalAksiyonConfig,
  MagazaEsyaKarti,
  AileDurumu,
  YonetimDurumu,
  PazarDurumu,
  IsletmeGorunumu,
  IsletmeKararGirdisi,
  CemaatKararGirdisi,
  BirlikKararGirdisi,
  BirlikTur,
  SavasKarariDurumu,
  BirlikArazi,
  CatismaKarariDurumu,
  CatismaSonucuGorunum,
  SavasGunuSonucu,
} from './types';
import {
  mesleklerGetir,
  bolgelerGetir,
  konutlarGetir,
  yasamSecenekleriGetir,
  ApiHatasi,
  yeniOyunBaslat,
  meslekAta,
  stateGetir,
  oyunDiliAyarla,
  senaryoGetir,
  yilGec,
  secimYap,
  skorKaydet,
  skorTablosuGetir,
  isimOnerisiGetir,
  finansGetir,
  kotuIsYap,
  kotuIsConfigGetir,
  amaclarGetir,
  hediyeEt,
  krediGetir,
  krediAl,
  krediPazarlik,
  mulkConfigGetir,
  mulkSatinAl,
  dedikoduGetir,
  zarKademeleriGetir,
  zarAt,
  ucKagitciOyna,
  bilekGuresiSonuc,
  konutDegistir,
  yasamSecimiDegistir,
  ekipCikar,
  sosyallesmeYerleriGetir,
  sosyallesmeYerineGit,
  sosyallesmeAksiyonConfigGetir,
  sosyallesmeAksiyonYap,
  sosyallesmeOlayCoz,
  magazaKatalogGetir,
  magazadanSatinAl,
  envanterEsyasiKullan,
  magazaEsyasiniSat,
  geriBildirimGonder,
  mantikTeklifEt,
  dugunYap,
  esEylemYap,
  tanismaGetir,
  tanismaYaklas,
  tanismaVazgec,
  tanismaSec,
  sevgiliTeklifEt,
  sevgiliGonulAl,
  sevgiliAyril,
  cocukIseAl,
  cocukRedTepkisi,
  aileDurumGetir,
  sehirGetir,
  sehirPolitikaMudahale,
  sehirBinaMudahale,
  sehirOner,
  aileEtkilesimYap,
  aileTalebiKararlastir,
  yonetimDurumGetir,
  pazarGetir,
  isletmeGetir,
  isletmeKararVer,
  isletmeOgretiSec,
  birlikDoktrinSec,
  birlikEsirKarariVer,
  birlikTechizatSec,
  birlikBirlikSec,
  birlikKusatma,
  birlikTerhis,
  birlikKiralik,
  birlikIkmalDegistir,
  birlikSavasKarariGetir,
  birlikSavasKarariVer,
  birlikCatismaGetir,
  birlikCatismaVer,
  isletmeYatirimYap,
  isletmeYatirimDusur,
  isletmeCalisanAl,
  yonetimEtkilesimYap,
  isletmeUrunSec,
  yonetimIstekYap,
  yonetimTalebiKararlastir,
} from './api';
import { UstSerit } from './components/UstSerit';
import { AileOzetPaneli } from './components/AileOzetPaneli';
import { SiyasetPaneli } from './components/SiyasetPaneli';
import { AmacPaneli } from './components/AmacPaneli';
import { EtkiCipleri } from './components/EtkiCipleri';
import { KisilikPaneli } from './components/KisilikPaneli';
import { AcilisEkrani } from './components/AcilisEkrani';
import { BolgeSahnesi } from './components/BolgeSahnesi';
import { OlayKutusu, type OlaySonucu } from './components/OlayKutusu';
import { KarakterAvatari } from './components/KarakterAvatari';
import { GecmisGrafik } from './components/GecmisGrafik';
import { HayatHikayesi } from './components/HayatHikayesi';
import { HaberlerPaneli } from './components/HaberlerPaneli';
import { BolgeBilgisiPaneli } from './components/BolgeBilgisiPaneli';
import { AileEkrani } from './components/AileEkrani';
import { createPortal } from 'react-dom';
import { StratejiSayfasi } from './components/StratejiSayfasi';
import { FinansOzetPaneli } from './components/FinansOzetPaneli';
import { KisayolKartlari, type KisayolId } from './components/KisayolKartlari';
import type { SehirEylem } from './components/SehirBolumu';
import { EnvanterPaneli } from './components/EnvanterPaneli';
import { FinansEkrani } from './components/FinansEkrani';
import { SosyallesmePaneli } from './components/SosyallesmePaneli';
import { MagazaPaneli } from './components/MagazaPaneli';
import { AltGezinme } from './components/AltGezinme';
import { TamEkranDugmesi } from './components/TamEkranDugmesi';
import { AnaEkranMobil, type AnaTusId } from './components/AnaEkranMobil';
import { bekleyenStokUyarisi, stokUyariGoruldu, stokUyariSenaryosu } from './stokUyari';
import { IsYatirimEkrani } from './components/IsYatirimEkrani';
import { AyarlarModal } from './components/AyarlarModal';
import { ayarlariGetir, ayarlariKaydet, type Dil } from './ayarlar';
import { bolgeOzetiGetir } from './bolgeOzellikleri';
import type { SehirGorunumu } from './types';
import type { GeriBildirimGirdi, GostergeStat, TeklifHediyesi, DugunButcesi, TanismaDurumu, TanismaYaniti } from './types';
import { sesKapaliMi, sesTercihiKaydet } from './ses';
import { muzikModunuAyarla, muzikDurdur, muzikSessizAyarla, type MuzikModu } from './muzik';
import { aktifOturumIdGetir, aktifOturumIdKaydet, aktifOturumIdSil } from './oturum';
import { ogretiBekliyor, talepBekliyor, doktrinBekliyor, savasKarariOlasi, catismaBekliyor, esirBekliyor } from './ogreti';
import { OgretiSecimi } from './components/OgretiSecimi';
import { DoktrinSecimi } from './components/DoktrinSecimi';
import { EsirKarari } from './components/EsirKarari';
import { TerfiPenceresi } from './components/TerfiPenceresi';
import { KapatX } from './components/KararKabuk';
import { SavasKararlari } from './components/SavasKararlari';
import { SavasSonucu } from './components/SavasSonucu';
import { SavasSahnesi } from './components/SavasSahnesi';
import type { SahneSonucu, SavasGirdisi } from './sahne/savasMotoru';
import { CatismaKarari, CatismaSonucu } from './components/CatismaKarari';
import { OtoriteTalebi } from './components/OtoriteTalebi';
import { UrunSecimi } from './components/UrunSecimi';
import { basarimlariKaydet, basarimlariGetir } from './basarimlar';
import { gecmisHayatKaydet, gecmisHayatlariGetir, gecmisHayatlariTemizle, gecmisHayatSil, type GecmisHayat, gecmisOlumNedeni } from './gecmisHayatlar';
import { YAPIMCI } from './yapimci';
import { basarimlariDegerlendir, type BasarimTanimi } from './basarimSistemi';
import { hesaplaSkorKirilimi } from './skor';
import { BasarimGaleri } from './components/BasarimGaleri';
import { KozmetikMagaza } from './components/KozmetikMagaza';
import { kozmetikGiyilenlerGetir, type GiyilenKozmetikler } from './kozmetikDolabi';
import { NasilOynanir } from './components/NasilOynanir';
import { YenilikModal } from './components/YenilikModal';
import { yenilikGosterilmeliMi, yenilikGorulduIsaretle } from './yenilikler';
import { istemciId, ziyaretBildir } from './istemci';
import { gunlukSeriKontrolEt, gunlukSeriGetir, type GunlukSeriSonuc } from './gunlukSeri';
import { goldBakiyeGetir, olumGoldHesapla, goldEkle, olumGoldOdendiMi, olumGoldOdendiIsaretle } from './gold';
import { sonucIkonuGetir, unUnvani } from './bolgeTema';
import { formatPara } from './format';
import { bic } from './i18n';
import { DilContext, dilCtxYap } from './DilContext';
import { aileKokAdi, enTanimlik } from './aileAdi';
import { SkorKirilimiPaneli } from './components/SkorKirilimiPaneli';
import { GostergeModal } from './components/GostergeModal';
import { AranmaBildirimModal } from './components/AranmaBildirimModal';
import { tanismaSenaryosu, tanismaOlaySonucu } from './tanismaOlay';
import { DunyaGecmisiModal } from './components/DunyaGecmisiModal';
import { CarkLogo, KoseTezhibi, MuhurAyrac, AdimGostergesi, KaderYollari } from './components/Suslemeler';
import { CagAmblemi, BolgeAmblemi } from './components/Amblemler';
import { useMobilEkran, useGecisDeltasi, useEscKapat } from './hooks';
import './App.css';
import './giris.css';
// Olay kutusu (kadife panel): ortak görünüm → mobil yerleşim → PC yerleşim. App.css'ten SONRA, bu sırayla
// import edilmeli (aynı özgüllükte sonraki dosya kazanır).
import './olay-kutusu.css';
import './mobil-oyun.css';
import './ana-ekran.css';
import './strateji.css';
import './pc-olay-kutusu.css';
import './pc-tema.css';
import './acilis.css';
import './renk-paleti.css';
import './strateji-panel.css';
import './karar-kabuk.css';
import './mobil-ana.css';
import './mobil-yan.css';
import './pc-yan.css';
import './pc-ana.css';
import './sehir-bolum.css';
import './sahne/sahne.css';
import './bordo-yazi.css';

// Geçici olarak kapatıldı (2026-09): günlük giriş serisi/ödülü, gold bakiyesi ve kozmetik dolabı
// oyuncuya gösterilmiyor. Alttaki mekanik/veri katmanına dokunulmadı — yeniden açmak için bunu
// `true` yap.
const GUNLUK_KOZMETIK_GOLD_GORUNUR = false;

type Ekran =
  | 'giris'
  | 'cag_sec'
  | 'isim_sec'
  | 'acilis'
  | 'oyun'
  | 'sonuc'
  | 'olum'
  | 'liderlik'
  | 'aile'
  | 'strateji'
  | 'finans'
  | 'yatirim'
  | 'sosyallesme'
  | 'magaza';

interface SonEtki {
  basarili: boolean;
  etki: SonucEtkisi;
  yasArtisi: number;
  kategori: string;
  sonucAnlatimi: string;
  zamanAnlatimi: string | null;
  paraBirimi: string;
  terfiOldu: boolean;
}

function cagAciklama(m: ReturnType<typeof dilCtxYap>['m'], cag: string): string {
  if (cag === 'Orta Çağ') return m.cagAciklamaOrtacag;
  if (cag === 'Sanayi Devrimi') return m.cagAciklamaSanayi;
  return '';
}

/** Gelir/Sosyalleş/Mağaza artık sahne üzerindeki tıklama noktalarından açılır ama tam
 * sayfa olarak (oyun HUD'unun yerini alarak) açılır — hepsi ana oyun ekranıyla aynı "sayfa
 * hiç kaymaz, sadece sütun/ızgara kendi içinde kayar" modelini kullanır (bkz.
 * .oyun-kapsayici-tam) — `aile` de (sol panelden "Aileni Gör →" ile açılır) artık bu gruba
 * dahildir: evin-içi arka planlı, eş/çocuk ilişkisi + etkileşim + talep ekranı (§33). */
const TAM_EKRAN_GRUBU: Ekran[] = [
  'giris',
  'cag_sec',
  'isim_sec',
  'acilis',
  'oyun',
  'sonuc',
  'yatirim',
  'finans',
  'sosyallesme',
  'magaza',
  'aile',
  'olum',
];

/** Mobil tek-ekran tasarımının sabit alt gezinme çubuğu (§ "Mobil Tek-Ekran (100vh) UI
 * Dönüşümü") bu ekranların hepsinde görünür — ana oyun ekranı + 6 alt ekranın hepsi
 * (Kariyer/Yatırım/Evin=finans/Sosyalleş/Mağaza/Aile) + Evlilik. `AltGezinme`
 * kendi başına ekranlar arası hızlı atlama sağlar; her alt ekranın kendi "Geri Dön"
 * butonu (mevcut `onGeriDon`) hâlâ Oyun'a dönüşü sağlıyor, kaldırılmadı. */
const ALT_GEZINME_EKRANLARI: Ekran[] = [
  'oyun',
  'sonuc',
  'yatirim',
  'finans',
  'sosyallesme',
  'magaza',
  'aile',
];

/** Alt gezinme çubuğundan (ya da "Diğer" sheet'inden) açılan 7 alt ekran — Oyun/Sonuç
 * hariç ALT_GEZINME_EKRANLARI. Sabit para rozeti ZATEN bu ekranlarda görünüyordu (aşağıda);
 * mobilde büyük ✕ kapatma butonu da (kullanıcı isteği: "ana ekrana dönüş kolay olsun")
 * aynı listeyi kullanıyor — her birinin "Geri Dön" butonuyla birebir aynı işi yapar. */
/** PC'de merkez panelde açılabilen yan ekranlar. */
const YAN_EKRANLAR: Ekran[] = ['finans', 'yatirim', 'magaza', 'sosyallesme', 'aile'];
const ALT_EKRAN_GRUBU: Ekran[] = ['yatirim', 'sosyallesme', 'magaza', 'aile', 'finans'];

/** Geri bildirim mesajlarına eklenen uygulama sürümü — bir hata raporunun hangi build'e
 * ait olduğunu ayırt etmek için. Yeni bir sürüm çıkınca elle güncelle. */
const APP_SURUM = '1.0.0';

/** Yakalanan hatayı kullanıcıya gösterilecek sade bir cümleye çevirir (çift "Error:" önekini kırpar). */
function temizHata(err: unknown): string {
  const ham = err instanceof Error ? err.message : String(err);
  return ham.replace(/^(Error:\s*)+/i, '');
}

/**
 * Oyun ekranının yan panelleri (sol: karakter, sağ: dünya & siyaset).
 * Masaüstünde her zaman açık bir kutu; telefonda başlığa dokununca açılıp kapanan bir
 * `<details>` — böylece olay + seçenekler ekrana sığar, ayrıntı isteyen açar (Paket 5).
 */
function YanPanel({
  className,
  baslik,
  mobil,
  children,
}: {
  className: string;
  baslik: string;
  mobil: boolean;
  children: ReactNode;
}) {
  // Başlık kaldırıldıysa (kullanıcı isteği) hiç kutu/summary çubuğu gösterme —
  // düz bir <div>. Katlama tutamacı yalnız gerçek başlığı olan panellerde.
  if (!baslik) {
    return <div className={className}>{children}</div>;
  }
  if (mobil) {
    // Varsayılan AÇIK — iki yan panel mobilde alt alta değil yan yana ve açık durur
    // (bkz. App.css mobil .oyun-govde 2 sütunlu grid). Başlığa dokunarak yine katlanabilir.
    return (
      <details open className={`${className} panel-katla`}>
        <summary className="panel-parsomen-baslik">{baslik}</summary>
        {children}
      </details>
    );
  }
  return (
    <div className={className}>
      <div className="panel-parsomen-baslik">{baslik}</div>
      {children}
    </div>
  );
}

function App() {
  const [ekran, setEkran] = useState<Ekran>('giris');
  // Mobilde tam-sayfa ekranlar (Yatırım/Kariyer/Aile/...) sabit yükseklikte
  // değil, sayfa doğal olarak kayar (bkz. CLAUDE.md §19). Aynı belge içinde
  // ekran değiştirdiğimiz için (route yok) önceki ekrandan kalan scroll
  // pozisyonu korunuyordu — bir önceki ekranda aşağı kaydırılmışsa yeni
  // ekranın başlığı, sabit (position:fixed) para rozeti/ayar dişlisinin
  // ALTINDA gizli kalarak açılıyordu. Her ekran değişiminde tepeye sar.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [ekran]);
  const [meslekler, setMeslekler] = useState<string[]>([]);
  const [bolgeler, setBolgeler] = useState<Record<string, string[]>>({});
  const [konutlar, setKonutlar] = useState<KonutTanimi[]>([]);
  const [tasinmaMaliyeti, setTasinmaMaliyeti] = useState(10);
  const [yasamSecenekleri, setYasamSecenekleri] = useState<YasamSecenegiTanimi[]>([]);
  const [secilenCag, setSecilenCag] = useState<string | null>(null);
  const [secilenBolge, setSecilenBolge] = useState<string | null>(null);
  const [secilenYerlesim, setSecilenYerlesim] = useState<string | null>(null);
  const [oyuncuIsmi, setOyuncuIsmi] = useState('');
  const [karakter, setKarakter] = useState<CharacterState | null>(null);
  const [senaryo, setSenaryo] = useState<SenaryoResponse | null>(null);
  const [tepkiModu, setTepkiModu] = useState(false);
  const [sonEtki, setSonEtki] = useState<SonEtki | null>(null);
  // Sosyalleş ekranından çıkmadan çözülen mekân olayı (kullanıcı: "oranın içinde kalalım").
  const [sosyalOlay, setSosyalOlay] = useState<SenaryoResponse | null>(null);
  const [sosyalOlaySonuc, setSosyalOlaySonuc] = useState<SonEtki | null>(null);
  const [sosyalOlayTepkiModu, setSosyalOlayTepkiModu] = useState(false);
  const [yukleniyor, setYukleniyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);

  const [isim, setIsim] = useState('');
  const [kaydedildi, setKaydedildi] = useState(false);
  // Otomatik skor kaydı denendi ve başarısız oldu → ölüm ekranında elle kayıt formunu yedek olarak göster.
  const [otoKayitBasarisiz, setOtoKayitBasarisiz] = useState(false);
  // Ölüm ekranı: Skor Tablosu / Hayat Hikayesi sekmeleri arasında geçiş.

  const [liderlikTuru, setLiderlikTuru] = useState<SiralamaTuru>('genel');
  const [liderlikDonemi, setLiderlikDonemi] = useState<SiralamaDonemi>('tumZaman');
  const [liderlik, setLiderlik] = useState<ScoreKaydi[]>([]);

  const [finans, setFinans] = useState<FinansOzeti | null>(null);
  const [amaclar, setAmaclar] = useState<AmaclarDurumu | null>(null);
  // PC sol sütun: tuşla tamamen kapanır, yalnız küçük simgeler kalır (tıklayınca bilgi kutusu açılır).
  // Kullanıcı hiç seçmediyse alçak ekranda (yükseklik <800px) kendiliğinden kapalı başlar; seçim hatırlanır.
  const solTercih = (): boolean | null => {
    try {
      const v = localStorage.getItem('kc_sol_kapali');
      return v === '1' ? true : v === '0' ? false : null;
    } catch {
      return null;
    }
  };
  const [solKapali, setSolKapaliDurum] = useState<boolean>(() => solTercih() ?? window.innerHeight < 800);
  const setSolKapali = (deger: boolean | ((k: boolean) => boolean)) => {
    setSolKapaliDurum((onceki) => {
      const yeni = typeof deger === 'function' ? deger(onceki) : deger;
      try {
        localStorage.setItem('kc_sol_kapali', yeni ? '1' : '0');
      } catch {
        /* yok say */
      }
      return yeni;
    });
  };
  useEffect(() => {
    // Tercih yoksa pencere boyutu değişince alçak/yüksek ekrana göre uyum sağla.
    const uyum = () => {
      if (solTercih() === null) setSolKapaliDurum(window.innerHeight < 800);
    };
    window.addEventListener('resize', uyum);
    return () => window.removeEventListener('resize', uyum);
  }, []);
  const [solAcik, setSolAcik] = useState<string | null>(null);
  useEffect(() => {
    if (solAcik === null) return;
    const kapat = (e: Event) => {
      // Kutudan açılan ayrıntı penceresi (portal) içindeki tıklama kutuyu kapatmasın; yoksa pencere de kaybolur.
      if (!(e.target as Element | null)?.closest?.('.sol-simge-sarici, .kariyer-sonuc-katman')) setSolAcik(null);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('.kariyer-sonuc-katman')) setSolAcik(null);
    };
    document.addEventListener('pointerdown', kapat);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', kapat);
      document.removeEventListener('keydown', esc);
    };
  }, [solAcik]);
  useEffect(() => {
    if (!solKapali) setSolAcik(null);
  }, [solKapali]);
  const [aileDurum, setAileDurum] = useState<AileDurumu | null>(null);
  const [yonetimDurum, setYonetimDurum] = useState<YonetimDurumu | null>(null);
  const [pazarDurum, setPazarDurum] = useState<PazarDurumu | null>(null);
  const [isletme, setIsletme] = useState<IsletmeGorunumu | null>(null);
  /** Asker savaş yılında sıradaki zorunlu karar adımı (yoksa null). */
  const [savasKarari, setSavasKarari] = useState<SavasKarariDurumu | null>(null);
  const [catismaKarari, setCatismaKarari] = useState<CatismaKarariDurumu | null>(null);
  const [catismaSonucu, setCatismaSonucu] = useState<CatismaSonucuGorunum | null>(null);
  /** Oynayan savaş canlandırması; sonuç pencereleri bitene dek bekler. `sonSahne`: "Tekrar izle" için. */
  const [savasSahnesi, setSavasSahnesi] = useState<SavasGirdisi | null>(null);
  const [sonSahne, setSonSahne] = useState<SavasGirdisi | null>(null);
  /** Savaşın ortasındaki seçimi sunucuya gönderip sonucu getirir (tekrar izlemede ve seferde yok). */
  const anCevabi = useRef<((an: number) => Promise<SahneSonucu | null>) | null>(null);
  const [sahneAcik, setSahneAcik] = useState(() => ayarlariGetir().sahneler);
  const [savasGunuSonucu, setSavasGunuSonucu] = useState<SavasGunuSonucu | null>(null);
  const [kotuIsler, setKotuIsler] = useState<KotuIsKarti[]>([]);
  const [krediConfig, setKrediConfig] = useState<KrediConfig | null>(null);
  const [dedikodular, setDedikodular] = useState<string[]>([]);
  const [mulkler, setMulkler] = useState<MulkKartBilgisi[]>([]);
  const [zarKademeleri, setZarKademeleri] = useState<number[]>([]);
  const [islemMesaji, setIslemMesaji] = useState<string | null>(null);
  const [sosyallesmeYerleri, setSosyallesmeYerleri] = useState<SosyallesmeYeri[]>([]);
  const [sosyalAksiyonConfig, setSosyalAksiyonConfig] = useState<SosyalAksiyonConfig | null>(null);
  const [magazaKatalogu, setMagazaKatalogu] = useState<MagazaEsyaKarti[]>([]);

  const [sesKapali, setSesKapali] = useState(() => sesKapaliMi());
  const [muzikAcik, setMuzikAcik] = useState(() => ayarlariGetir().muzik);
  const [ayarlarAcik, setAyarlarAcik] = useState(false);
  const [ayarlarSekme, setAyarlarSekme] = useState<'genel' | 'geri_bildirim'>('genel');
  const [basarimGaleriAcik, setBasarimGaleriAcik] = useState(false);
  const [nasilOynanirAcik, setNasilOynanirAcik] = useState(false);
  const [yenilikAcik, setYenilikAcik] = useState(false);
  // "ilerle" modu: İLERLE'den dönen yıllık haber şeridi (ana ekranda kapatılabilir).
  const [yilNotu, setYilNotu] = useState<string[] | null>(null);
  const [bildirimTick, setBildirimTick] = useState(0);
  // Ana ekran tuşundan açılan strateji sayfası (null: eski tam ekran Kariyer).
  // Strateji sayfası: PC'de ana ekranın ortasında (ekran 'oyun' kalır), mobilde tam ekran ('strateji').
  const [stratejiSayfa, setStratejiSayfa] = useState<AnaTusId | null>(null);
  const [panelHedef, setPanelHedef] = useState<HTMLElement | null>(null);
  const [kariyerOdak, setKariyerOdak] = useState<'musteri' | 'butce' | null>(null);
  const [yeniBasarimlar, setYeniBasarimlar] = useState<BasarimTanimi[]>([]);
  const [dil, setDil] = useState<Dil>(() => ayarlariGetir().dil);
  const [basarimlar, setBasarimlar] = useState(() => basarimlariGetir());
  const [gecmisHayatlar, setGecmisHayatlar] = useState<GecmisHayat[]>(() => gecmisHayatlariGetir());
  const [secilenGecmisHayat, setSecilenGecmisHayat] = useState<GecmisHayat | null>(null);
  const [liderlikOnizleme, setLiderlikOnizleme] = useState<ScoreKaydi[]>([]);
  const [gunlukSeri, setGunlukSeri] = useState(() => gunlukSeriGetir());
  const [gunlukOdulBildirimi, setGunlukOdulBildirimi] = useState<GunlukSeriSonuc | null>(null);
  const [goldBakiye, setGoldBakiye] = useState(() => goldBakiyeGetir());
  const [kozmetikMagazaAcik, setKozmetikMagazaAcik] = useState(false);
  const [giyilenKozmetikler, setGiyilenKozmetikler] = useState<GiyilenKozmetikler>(() => kozmetikGiyilenlerGetir());
  // Gold/kozmetik dolabı arayüzü şu an gizli (GUNLUK_KOZMETIK_GOLD_GORUNUR=false) — daha önce
  // giyilmiş bir eşya kalmışsa bile oyuncuya avatarda GÖRÜNMESİN.
  const avatarKozmetikleri = GUNLUK_KOZMETIK_GOLD_GORUNUR ? giyilenKozmetikler : undefined;
  const [bolgeBilgiAcik, setBolgeBilgiAcik] = useState(false);
  // Kişilik & Miras artık sol panelde sabit değil — portreye/isme tıklayınca açılan pencere.
  const [kisilikModalAcik, setKisilikModalAcik] = useState(false);
  // Terfi penceresi: rütbe seviyesi yükselince (Asker/Din Adamı hariç: onlar Doktrin/Öğreti seçim ekranını görür).
  const oncekiRutbeRef = useRef<{ id: string; sv: number } | null>(null);
  const [terfiPenceresi, setTerfiPenceresi] = useState<{ sv: number; unvan: string } | null>(null);
  useEffect(() => {
    if (!karakter) {
      oncekiRutbeRef.current = null;
      return;
    }
    const onceki = oncekiRutbeRef.current;
    if (onceki && onceki.id === karakter.id && onceki.sv >= 1 && karakter.rutbe_seviye > onceki.sv && karakter.aktif && karakter.meslek && karakter.meslek !== 'Asker' && karakter.meslek !== 'Din Adamı') {
      setTerfiPenceresi({ sv: karakter.rutbe_seviye, unvan: karakter.rutbe });
    }
    oncekiRutbeRef.current = { id: karakter.id, sv: karakter.rutbe_seviye };
  }, [karakter]);

  const dilCtx = dilCtxYap(dil);
  const { m, kt, ktHukumdar } = dilCtx;

  // Mobil tek-ekran tasarımı: canlı skor rozetinin detay modalı (yalnız placeholder — §5).
  const [skorDetayAcik, setSkorDetayAcik] = useState(false);
  useEscKapat(bolgeBilgiAcik, () => setBolgeBilgiAcik(false));
  useEscKapat(kisilikModalAcik, () => setKisilikModalAcik(false));
  useEscKapat(skorDetayAcik, () => setSkorDetayAcik(false));
  const [gostergeAcik, setGostergeAcik] = useState<GostergeStat | null>(null);
  // Şehir (§55, Çevre sayfasında): politikalar, binalar, Saray Nüfuzu, kulis.
  const [sehirVeri, setSehirVeri] = useState<SehirGorunumu | null>(null);
  const [sehirMesaji, setSehirMesaji] = useState<string | null>(null);
  // Aşk evliliği: süren tanışma penceresi (durum sunucudan, karakter state'inde `aktif_tanisma`).
  const [tanisma, setTanisma] = useState<TanismaDurumu | null>(null);
  const [tanismaTepki, setTanismaTepki] = useState<string | null>(null);
  const [tanismaSonuc, setTanismaSonuc] = useState<{ mesaj: string; basarili: boolean } | null>(null);
  const [yilModalAcik, setYilModalAcik] = useState(false);
  // Ölümde skorun otomatik kaydedilmesi denendi mi (oturum id başına tek sefer) —
  // StrictMode çift-render'ında ve tekrar render'larda ikinci bir POST /api/scores atmamak için.
  const otoSkorKaydiRef = useRef<string | null>(null);
  // Şu an ekranda olan karakterin id'si: uçuştaki otomatik skor kaydı bittiğinde eski bir oyunun
  // sonucunu yeni oyuna yazmamak için (her render'da güncellenir).
  const karakterIdRef = useRef<string | null>(null);
  karakterIdRef.current = karakter?.id ?? null;
  const [olumGoldKazanci, setOlumGoldKazanci] = useState<number | null>(null);
  const mobil = useMobilEkran();
  // Mobil canlı skor rozeti (§6) — sunucudaki toplamsal formülün istemci aynası, ücretsiz/senkron.
  // Skor değiştikçe `skorGecisi.nonce` artar; rozet bunu React `key` olarak kullanıp kısa bir
  // altın parlama animasyonunu (bkz. App.css .canli-skor-rozeti) yeniden oynatır.
  const canliSkor = karakter ? hesaplaSkorKirilimi(karakter).skor : 0;
  const skorGecisi = useGecisDeltasi(canliSkor);

  function sesToggle() {
    setSesKapali((onceki) => {
      const yeni = !onceki;
      sesTercihiKaydet(yeni);
      return yeni;
    });
  }

  function muzikToggle() {
    setMuzikAcik((onceki) => {
      const yeni = !onceki;
      ayarlariKaydet({ muzik: yeni });
      muzikSessizAyarla(!yeni);
      return yeni;
    });
  }

  // Ekrana/çağa göre arka plan müziği modunu seç. Müzik kapalıysa hiç başlatma.
  useEffect(() => {
    if (!muzikAcik) {
      muzikDurdur();
      return;
    }
    let mod: MuzikModu;
    if (ekran === 'olum') {
      mod = 'olum';
    } else if (
      ekran === 'oyun' ||
      ekran === 'sonuc' ||
      ekran === 'aile' ||
      ekran === 'strateji' ||
      ekran === 'finans' ||
      ekran === 'yatirim' ||
      ekran === 'sosyallesme' ||
      ekran === 'magaza'
    ) {
      mod = karakter?.cag === 'Sanayi Devrimi' ? 'sanayi' : 'ortacag';
    } else {
      mod = 'menu';
    }
    muzikModunuAyarla(mod);
  }, [ekran, karakter?.cag, muzikAcik]);

  // Ana ekranda (envanterden Kullan/Hediye) gösterilen işlem sonucu da kendiliğinden kapanır.
  useEffect(() => {
    if (!islemMesaji || (ekran !== 'oyun' && ekran !== 'sonuc')) return;
    const t = window.setTimeout(() => setIslemMesaji(null), 7000);
    return () => window.clearTimeout(t);
  }, [islemMesaji, ekran]);

  // Hata bildirimi sabit (fixed) bir kutu; birkaç saniye sonra kendiliğinden kapanır.
  useEffect(() => {
    if (!hata) return;
    const t = window.setTimeout(() => setHata(null), 9000);
    return () => window.clearTimeout(t);
  }, [hata]);

  // Belge dili + sekme başlığı aktif dile göre: CSS `text-transform: uppercase`,
  // <html lang="en"> iken Türkçe "i"yi "I" yapıyordu ("GEÇMIŞ HAYATLAR").
  useEffect(() => {
    document.documentElement.lang = dil;
    document.title = m.oyunAdi;
  }, [dil, m.oyunAdi]);

  function dilDegistir(yeni: Dil) {
    setDil(yeni);
    ayarlariKaydet({ dil: yeni });
    // Oyun sürerken dil değişirse sunucudaki state.dil'i de güncelle; yoksa
    // arayüz çevrilse bile olay/anlatı metinleri eski dilde takılı kalır
    // (state.dil normalde yalnız yeni oyun açılışında yazılıyor). Değişiklik
    // bir sonraki senaryodan itibaren geçerli olur.
    if (karakter?.id && karakter.aktif) {
      oyunDiliAyarla(karakter.id, yeni)
        .then(({ state }) => setKarakter(state))
        .catch(() => {
          /* sessiz geç: sonraki denemede ya da yeni oyunda düzelir */
        });
    }
  }

  async function geriBildirimGonderHandler(girdi: GeriBildirimGirdi) {
    await geriBildirimGonder({
      ...girdi,
      baglam: {
        ekran,
        cag: karakter?.cag ?? secilenCag ?? null,
        bolge: karakter?.bolge ?? secilenBolge ?? null,
        yerlesim: karakter?.yerlesim ?? null,
        meslek: karakter?.meslek ?? null,
        yas: karakter?.yas ?? null,
        yil: karakter?.yil ?? null,
        surum: APP_SURUM,
        dil,
        userAgent: navigator.userAgent,
      },
    });
  }

  // Günde bir kez "ziyaret" istatistik ping'i (§32) — ateşle-unut.
  useEffect(() => {
    ziyaretBildir();
    const sonuc = gunlukSeriKontrolEt();
    setGunlukSeri({ seri: sonuc.seri, enUzunSeri: sonuc.enUzunSeri });
    setGoldBakiye(goldBakiyeGetir());
    if (sonuc.yeniOdulMu) setGunlukOdulBildirimi(sonuc);
    if (yenilikGosterilmeliMi()) setYenilikAcik(true);
  }, []);

  useEffect(() => {
    mesleklerGetir()
      .then(({ meslekler }) => setMeslekler(meslekler))
      .catch(() => setMeslekler(['Asker', 'Tüccar', 'Din Adamı', 'Zanaatkâr']));
    bolgelerGetir()
      .then(({ bolgeler }) => setBolgeler(bolgeler))
      .catch(() =>
        setBolgeler({
          'Orta Çağ': ['Fransa', 'Kutsal Roma', 'Bizans', 'Selçuklu'],
          'Sanayi Devrimi': ['İngiltere', 'Fransa', 'Osmanlı', 'Rusya'],
        })
      );
    konutlarGetir()
      .then(({ konutlar, tasinmaMaliyeti }) => {
        setKonutlar(konutlar);
        setTasinmaMaliyeti(tasinmaMaliyeti);
      })
      .catch(() => setKonutlar([]));
    yasamSecenekleriGetir()
      .then(({ yasamSecenekleri }) => setYasamSecenekleri(yasamSecenekleri))
      .catch(() => setYasamSecenekleri([]));
    skorTablosuGetir('genel')
      .then(({ tablo }) => setLiderlikOnizleme(tablo.slice(0, 3)))
      .catch(() => {});
  }, []);

  // Sol paneldeki gelir/gider özetini her tur (yaş/yıl ilerleyince) tazeler — daha önce sadece
  // Gelir & Gider ekranı açılınca veya konut/yaşam/ekip değişince çekiliyordu.
  useEffect(() => {
    if (!karakter || !karakter.meslek) return;
    let iptal = false;
    finansGetir(karakter.id)
      .then(({ finans }) => {
        if (!iptal) setFinans(finans);
      })
      .catch(() => {});
    return () => {
      iptal = true;
    };
  // v67 Madde 8: işletme eylemleri (subay/çalışan alma, görev, yatırım, ganimet payı…) yalnız `isletme` görünümünü yeniliyordu; finans eski kalıyordu → isletme değişince de tazele.
  }, [karakter?.id, karakter?.tur_sayisi, karakter?.meslek, isletme]);

  // "🎯 Amaçların" kartı (sağ panel + Görevin + ölüm ekranı) — her tur tazelenir.
  // Ekran değişiminde de tazelenir ama yalnız ekran GRUBU değişince (oyun↔sonuç
  // geçişi her turda iki fazladan istek atıp hız sınırını zorluyordu).
  const amacEkranGrubu = ekran === 'olum' ? 'olum' : ekran === 'oyun' || ekran === 'sonuc' ? 'oyun' : 'diger';
  useEffect(() => {
    if (!karakter || !karakter.meslek) {
      setAmaclar(null);
      return;
    }
    let iptal = false;
    amaclarGetir(karakter.id)
      .then((d) => {
        if (!iptal) setAmaclar(d);
      })
      .catch(() => {});
    return () => {
      iptal = true;
    };
  }, [karakter?.id, karakter?.tur_sayisi, karakter?.meslek, amacEkranGrubu]);

  // Not: eskiden burada mobilde "merkez-alt"ı ekrana kaydıran bir scrollIntoView
  // efekti vardı. Mobil artık masaüstüyle aynı kilitli-viewport modelini kullandığı
  // için (bkz. .oyun-kapsayici-tam mobil override'ının kaldırılması, App.css) sayfa
  // hiç kaymıyor — bu efekte gerek kalmadı, kaldırıldı.

  // Karakter öldüğünde kazandığı ünvanları/efsanevi ölümü tarayıcının kalıcı başarım koleksiyonuna ekler.
  useEffect(() => {
    if (ekran === 'olum' && karakter) {
      basarimlariKaydet(karakter.unvanlar, karakter.efsanevi_olum);
      setBasarimlar(basarimlariGetir());
      gecmisHayatKaydet(karakter);
      setGecmisHayatlar(gecmisHayatlariGetir());
      setIsim((mevcut) => mevcut || karakter.isim || '');
      const { yeniAcilanlar, skor } = basarimlariDegerlendir(karakter);
      // Efekt ekrana her dönüşte yeniden çalışır; ikinci çalışmada "yeni açılan" boş döner —
      // ilk listeyi ezmesin.
      if (yeniAcilanlar.length > 0) setYeniBasarimlar(yeniAcilanlar);
      // Gold — ölümde kazanılan skorun küçük bir oranı (amaç ×5 çarpanı zaten skora yansımış).
      // Ödenen oyun kimlikleri kalıcı tutulur: sayfa yenilenince ölü karakter yeniden yüklenir.
      if (!olumGoldOdendiMi(karakter.id)) {
        olumGoldOdendiIsaretle(karakter.id);
        const kazanc = olumGoldHesapla(skor);
        setGoldBakiye(goldEkle(kazanc));
        setOlumGoldKazanci(kazanc);
      }
    }
  }, [ekran, karakter]);

  // Oynanan her oyun ölünce liderlik tablosuna OTOMATİK eklenir — oyuncu artık
  // ölüm ekranında isim yazıp "kaydet" demek zorunda değil (isim zaten oyun
  // başında alınıyor; boşsa sunucu rastgele atamıştı). Elle kayıt formu yalnız
  // otomatik deneme başarısız olursa yedek olarak görünür kalır.
  useEffect(() => {
    if (ekran !== 'olum' || !karakter) return;
    if (kaydedildi) return;
    if (karakter.skoru_kaydedildi) {
      setKaydedildi(true);
      return;
    }
    if (otoSkorKaydiRef.current === karakter.id) return;
    otoSkorKaydiRef.current = karakter.id;
    const ad = (karakter.isim || '').trim() || (dil === 'en' ? 'Nameless' : 'İsimsiz');
    const oyunId = karakter.id;
    // Not: istek sürerken ekran/dil değişip efekt yeniden çalışsa bile sonuç YUTULMAZ (eskiden
    // cleanup bayrağı sonucu atıyor, ref yeniden denemeyi engelliyor ve ölüm ekranı sonsuza dek
    // "kaydediliyor" kalıyordu). Yalnız aradan başka bir oyun başladıysa sonuç yok sayılır.
    (async () => {
      try {
        await skorKaydet(oyunId, ad);
        if (karakterIdRef.current === oyunId) setKaydedildi(true);
      } catch {
        // Otomatik kayıt tutmadı (ağ/hız sınırı) → elle kayıt formunu yedek olarak aç.
        if (karakterIdRef.current === oyunId) setOtoKayitBasarisiz(true);
      }
    })();
  }, [ekran, karakter, kaydedildi, dil]);

  // Sayfa yenilenince (ya da sekme kapatılıp geri açılınca) kaldığı yerden devam etmeyi dener;
  // sunucudaki oyun kalıcı olduğu için sadece tarayıcıdaki bağlantı (state.id) unutuluyordu.
  useEffect(() => {
    const kayitliId = aktifOturumIdGetir();
    if (!kayitliId) return;
    let iptal = false;
    setYukleniyor(true);
    (async () => {
      try {
        const { state } = await stateGetir(kayitliId);
        if (iptal) return;
        setKarakter(state);
        if (!state.aktif) {
          setEkran('olum');
        } else if (!state.meslek) {
          setEkran('acilis');
        } else {
          // Süren bir tanışma varsa pencereyi ekran açılmadan önce hazırla: aksi halde oyun ekranı
          // (özellikle mobilde) tanışma durumu gelene kadar boş render oluyordu.
          let acikTanisma: TanismaDurumu | null = null;
          if (state.aktif_tanisma) {
            try {
              const d = await tanismaGetir(state.id);
              if (d.aktif) acikTanisma = d;
            } catch {
              /* efekt yedek olarak yeniden dener */
            }
          }
          const acilanSenaryo = acikTanisma ? null : await senaryoGerekirseCek(state);
          if (iptal) return;
          setSenaryo(acilanSenaryo);
          if (acikTanisma) {
            setTanisma(acikTanisma);
            setTanismaTepki(null);
            setTanismaSonuc(null);
          }
          setTepkiModu(false);
          setEkran('oyun');
        }
      } catch (err) {
        // Yalnız oturum gerçekten yoksa (404) kayıtlı bağlantıyı unut; geçici ağ/sunucu
        // hatasında (uyanan Render, kopuk bağlantı) oyun sunucuda duruyor — id kalsın,
        // oyuncu sayfayı yenileyip devam edebilsin.
        if (err instanceof ApiHatasi && err.durum === 404) {
          aktifOturumIdSil();
        } else if (!iptal) {
          setHata(temizHata(err));
        }
      } finally {
        if (!iptal) setYukleniyor(false);
      }
    })();
    return () => {
      iptal = true;
    };
  }, []);

  function cagSecildi(cag: string) {
    // Çağ ve bölge artık tek sayfada — çağa tıklamak sadece seçer, altta o çağın
    // bayrakları belirir. Çağ değişince önceki bölge seçimi düşer.
    setSecilenCag(cag);
    setSecilenBolge(null);
  }

  function bolgeSecildi(bolge: string) {
    // Yerleşim seçim ekranı kaldırıldı — yeni karakter her zaman nötr "kasaba"
    // yerleşimini alır; doğrudan isim adımına geç.
    setSecilenBolge(bolge);
    setSecilenYerlesim('kasaba');
    setOyuncuIsmi('');
    setHata(null);
    setEkran('isim_sec');
    // Her oyun başında ülkeye/çağa uygun rastgele bir isim öner (kutuya ön-doldur).
    void rastgeleIsimGetirIcin(secilenCag, bolge);
  }

  async function rastgeleIsimGetirIcin(cag: string | null, bolge: string | null) {
    if (!cag || !bolge) return;
    try {
      const { isim } = await isimOnerisiGetir(cag, bolge);
      setOyuncuIsmi(isim);
    } catch (err) {
      setHata(temizHata(err));
    }
  }

  async function rastgeleIsimGetir() {
    return rastgeleIsimGetirIcin(secilenCag, secilenBolge);
  }

  async function karakteriOlustur() {
    if (!secilenCag || !secilenBolge || !secilenYerlesim) return;
    setHata(null);
    setYukleniyor(true);
    try {
      let isim = oyuncuIsmi.trim();
      if (!isim) {
        try {
          isim = (await isimOnerisiGetir(secilenCag, secilenBolge)).isim;
        } catch {
          isim = '';
        }
      }
      const { state } = await yeniOyunBaslat(
        secilenCag,
        secilenBolge,
        secilenYerlesim,
        isim || undefined,
        dil,
        istemciId()
      );
      setKarakter(state);
      aktifOturumIdKaydet(state.id);
      setEkran('acilis');
    } catch (err) {
      setHata(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  async function meslekSecildi(meslek: string) {
    if (!karakter) return;
    setHata(null);
    setYukleniyor(true);
    try {
      const { state } = await meslekAta(karakter.id, meslek);
      setKarakter(state);
      setSenaryo(await senaryoGerekirseCek(state));
      setTepkiModu(false);
      setEkran('oyun');
    } catch (err) {
      setHata(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  function tepkiSonucundanSenaryoUret(t: TepkiSonucu): SenaryoResponse {
    return {
      olay_basligi: t.olay_basligi,
      olay_metni: t.olay_metni,
      kategori: senaryo?.kategori ?? 'sosyal',
      gorsel: '🤔',
      secenekler: t.secenekler.map((s) => ({
        metin: s.metin,
        basari_sansi: 100,
        belirsiz_aralik: { min: 100, max: 100 },
        basarili_sonuc: { mesaj: '' },
        basarisiz_sonuc: { mesaj: '' },
        kilitli: false,
      })),
    };
  }

  async function secenekSec(index: number) {
    if (!karakter || !senaryo) return;
    const paraBirimi = karakter.para_birimi;
    setHata(null);
    setYukleniyor(true);
    try {
      const sonuc = await secimYap(karakter.id, index);
      if ('ara_tepki' in sonuc) {
        setSenaryo(tepkiSonucundanSenaryoUret(sonuc));
        setTepkiModu(true);
        return;
      }
      setTepkiModu(false);
      setKarakter(sonuc.state);
      setSonEtki({
        basarili: sonuc.basarili,
        etki: sonuc.uygulananEtki,
        yasArtisi: sonuc.yasArtisi,
        kategori: senaryo.kategori,
        sonucAnlatimi: sonuc.sonucAnlatimi,
        zamanAnlatimi: sonuc.zamanAnlatimi,
        paraBirimi,
        terfiOldu: sonuc.terfiOldu,
      });
      // Asker seferi: kale önündeki savaş (müzakere şıkkında savaş yok). İkinci şık = geriden okçuları yönetmek.
      const kiyas = senaryo.sefer_savas;
      const sik = senaryo.secenekler[index]?.metin ?? '';
      if (kiyas && !/müzakere|negotiat/i.test(sik)) {
        sahneOynat({
          tur: 'sefer', arazi: 'ova', inisiyatif: 'saldiri', baskin: false, rol: /geride|okçu|archer/i.test(sik) ? 'yedek' : 'onc', dusmanTur: 'karma',
          oyuncuGuc: kiyas.oyuncuGuc, dusmanGuc: (kiyas.dusman[0] + kiyas.dusman[1]) / 2,
          sonuc: { zafer: sonuc.basarili, kayip: sonuc.basarili ? 0.1 : 0.22, dusmanKayip: sonuc.basarili ? 0.22 : 0.07 },
        });
      }
      setEkran(sonuc.state.aktif ? 'sonuc' : 'olum');
    } catch (err) {
      setHata(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  async function devamEt() {
    if (!karakter) return;
    setHata(null);
    setYukleniyor(true);
    try {
      if (karakter.aktif_tanisma) {
        // Bu olay bir tanışma başlattı: yeni senaryo çekmek yerine "göz göze" olayı açılır.
        const d = await tanismaGetir(karakter.id);
        if (d.aktif) {
          setTanisma(d);
          setTanismaTepki(null);
          setTanismaSonuc(null);
          setTepkiModu(false);
          setEkran('oyun');
          return;
        }
      }
      if (ogretiBekliyor(karakter) || doktrinBekliyor(karakter)) {
        // Terfi sonrası zorunlu öğreti / doktrin seçimi (üstteki OgretiSecimi penceresi); seçilince senaryo çekilir.
        setSenaryo(null);
        setTepkiModu(false);
        setEkran('oyun');
        return;
      }
      // "ilerle" modunda olay cevabından sonra yeni olay hemen çıkmaz: ana ekrana dönülür.
      setSenaryo(await senaryoGerekirseCek(karakter));
      setTepkiModu(false);
      setEkran('oyun');
    } catch (err) {
      setHata(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  /**
   * Olay çekilmesi gerekiyorsa senaryoyu getirir. Öğreti seçimi bekliyorsa ya da "ilerle" zaman
   * modunda henüz olay çıkmadıysa (ana ekran gösterilir) null döner.
   */
  async function senaryoGerekirseCek(state: CharacterState): Promise<SenaryoResponse | null> {
    if (ogretiBekliyor(state) || doktrinBekliyor(state) || state.urun_secim_bekliyor || talepBekliyor(state)) return null;
    if (catismaBekliyor(state)) {
      const { karar } = await birlikCatismaGetir(state.id);
      if (karar) {
        setCatismaKarari(karar);
        return null;
      }
    }
    if (savasKarariOlasi(state)) {
      const { karar } = await birlikSavasKarariGetir(state.id);
      if (karar) {
        setSavasKarari(karar);
        return null;
      }
    }
    if (state.zaman_modeli === 'ilerle' && !state.olay_bekliyor) return null;
    return (await senaryoGetir(state.id)).senaryo;
  }

  /** Ana ekran İLERLE: olaysız 1 yıl; 2 yıl dolunca olay hemen gelir. */
  async function ilerleHandler() {
    if (!karakter || yukleniyor) return;
    setHata(null);
    setYukleniyor(true);
    try {
      setYilNotu(null);
      const sonuc = await yilGec(karakter.id);
      setKarakter(sonuc.state);
      if (!sonuc.state.aktif) {
        setEkran('olum');
        return;
      }
      // Yıl geçerken olanların en kritik en çok 3'ü (veba, kervan, soygun, savaş, terfi…) kısa satırlarla gösterilir.
      const not = sonuc.yilHaberleri ?? [];
      setYilNotu(not.length > 0 ? not : null);
      if (sonuc.olayBekliyor) {
        setSenaryo(await senaryoGerekirseCek(sonuc.state));
        setTepkiModu(false);
      }
      setEkran('oyun');
    } catch (err) {
      setHata(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  async function skorunuKaydet() {
    if (!karakter || !isim.trim()) return;
    setYukleniyor(true);
    try {
      await skorKaydet(karakter.id, isim.trim());
      setKaydedildi(true);
    } catch (err) {
      setHata(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  async function liderligiAc(tur: SiralamaTuru = liderlikTuru, donem: SiralamaDonemi = liderlikDonemi) {
    setLiderlikTuru(tur);
    setLiderlikDonemi(donem);
    setHata(null);
    setYukleniyor(true);
    try {
      const { tablo } = await skorTablosuGetir(tur, donem);
      setLiderlik(tablo);
      setEkran('liderlik');
    } catch (err) {
      setHata(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  /** Haftalık liderlik tablosunun sıfırlanmasına kalan süreyi ("Xg Ys") döner (Pazartesi 00:00 UTC). */
  function haftaSonuKalan(): string {
    const simdi = new Date();
    const gun = simdi.getUTCDay();
    const pazartesiyeUzaklik = (gun + 6) % 7;
    const buHaftaBasi = Date.UTC(simdi.getUTCFullYear(), simdi.getUTCMonth(), simdi.getUTCDate() - pazartesiyeUzaklik);
    const sonrakiHaftaBasi = buHaftaBasi + 7 * 24 * 60 * 60 * 1000;
    const kalanMs = sonrakiHaftaBasi - simdi.getTime();
    const kalanSaat = Math.max(0, Math.floor(kalanMs / (60 * 60 * 1000)));
    const gunKalan = Math.floor(kalanSaat / 24);
    const saatKalan = kalanSaat % 24;
    return dil === 'en' ? `${gunKalan}d ${saatKalan}h left` : `${gunKalan}g ${saatKalan}s kaldı`;
  }

  async function finansEkraniniAc() {
    if (!karakter) return;
    setHata(null);
    setYukleniyor(true);
    try {
      const [{ finans }, { config: mulkConfig }] = await Promise.all([
        finansGetir(karakter.id),
        mulkConfigGetir(karakter.id),
      ]);
      setFinans(finans);
      setMulkler(mulkConfig);
      setIslemMesaji(null);
      setEkran('finans');
    } catch (err) {
      setHata(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  async function sehirMudahaleHandler(e: SehirEylem, kademe: number) {
    if (!karakter) return;
    setYukleniyor(true);
    try {
      const sonuc =
        e.tur === 'politika'
          ? await sehirPolitikaMudahale(karakter.id, e.eylem, kademe)
          : await sehirBinaMudahale(karakter.id, e.eylem, kademe);
      setKarakter(sonuc.state);
      setSehirVeri(sonuc.sehir);
      setSehirMesaji(sonuc.mesaj);
      return sonuc;
    } catch (err) {
      setSehirMesaji(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  async function sehirOneriHandler(tur: 'yasa' | 'bina', id: string) {
    if (!karakter) return;
    setYukleniyor(true);
    try {
      const sonuc = await sehirOner(karakter.id, tur, id);
      setKarakter(sonuc.state);
      setSehirVeri(sonuc.sehir);
      setSehirMesaji(sonuc.mesaj);
      return sonuc;
    } catch (err) {
      setSehirMesaji(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  async function aileEkraniniAc() {
    if (!karakter) return;
    setHata(null);
    setYukleniyor(true);
    try {
      const durum = await aileDurumGetir(karakter.id);
      setAileDurum(durum);
      setIslemMesaji(null);
      setEkran('aile');
    } catch (err) {
      setHata(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  async function aileEtkilesimHandler(etkilesimId: string, cocukIndex?: number) {
    if (!karakter) return;
    setHata(null);
    setIslemMesaji(null);
    setYukleniyor(true);
    try {
      const sonuc = await aileEtkilesimYap(karakter.id, etkilesimId, cocukIndex);
      setKarakter(sonuc.state);
      setIslemMesaji(sonuc.mesaj);
      try {
        setAileDurum(await aileDurumGetir(karakter.id));
      } catch {
        /* durum yenilenemezse eldeki kalır */
      }
    } catch (err) {
      setHata(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  async function aileTalepHandler(karar: 'kabul' | 'ret') {
    if (!karakter) return;
    setHata(null);
    setIslemMesaji(null);
    setYukleniyor(true);
    try {
      const sonuc = await aileTalebiKararlastir(karakter.id, karar);
      setKarakter(sonuc.state);
      setIslemMesaji(sonuc.mesaj);
      try {
        setAileDurum(await aileDurumGetir(karakter.id));
      } catch {
        /* durum yenilenemezse eldeki kalır */
      }
    } catch (err) {
      setHata(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  /** Eş/evlilik eylemlerinin ortak kalıbı: çağır → karakteri güncelle → mesajı göster → aile durumunu tazele. */
  async function aileIslemi(cagri: () => Promise<{ state: NonNullable<typeof karakter>; mesaj: string }>) {
    if (!karakter) return;
    setHata(null);
    setIslemMesaji(null);
    setYukleniyor(true);
    try {
      const sonuc = await cagri();
      setKarakter(sonuc.state);
      setIslemMesaji(sonuc.mesaj);
      try {
        setAileDurum(await aileDurumGetir(sonuc.state.id));
      } catch {
        /* durum yenilenemezse eldeki kalır */
      }
    } catch (err) {
      setHata(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  async function esEylemHandler(eylem: 'zaman_gecir' | 'hediye_ver', hediye?: 'ucuz' | 'pahali') {
    if (!karakter) return;
    await aileIslemi(() => esEylemYap(karakter.id, eylem, hediye));
  }

  async function mantikTeklifHandler(adayIndex: number, hediye: TeklifHediyesi) {
    if (!karakter) return;
    await aileIslemi(() => mantikTeklifEt(karakter.id, adayIndex, hediye));
  }

  async function dugunHandler(butce: DugunButcesi) {
    if (!karakter) return;
    await aileIslemi(() => dugunYap(karakter.id, butce));
  }

  async function cocukIseAlHandler(cocukIndex: number) {
    if (!karakter) return;
    await aileIslemi(() => cocukIseAl(karakter.id, cocukIndex));
  }

  async function cocukRedTepkisiHandler(cocukIndex: number, tepki: 'ofke' | 'sakin') {
    if (!karakter) return;
    await aileIslemi(() => cocukRedTepkisi(karakter.id, cocukIndex, tepki));
  }

  async function sevgiliHandler(eylem: 'teklif' | 'gonul_al' | 'ayril') {
    if (!karakter) return;
    await aileIslemi(() =>
      eylem === 'teklif'
        ? sevgiliTeklifEt(karakter.id)
        : eylem === 'gonul_al'
          ? sevgiliGonulAl(karakter.id)
          : sevgiliAyril(karakter.id),
    );
  }

  /** Tanışma adımlarının ortak kalıbı: çağır → durum/tepki/sonuç güncelle. */
  async function tanismaIslemi(cagri: () => Promise<TanismaYaniti>) {
    setHata(null);
    setYukleniyor(true);
    try {
      const yanit = await cagri();
      setKarakter(yanit.state);
      setTanismaTepki(yanit.tepki);
      if (yanit.bitti) {
        setTanisma(null);
        setTanismaSonuc({ mesaj: yanit.mesaj ?? '', basarili: yanit.basarili === true });
      } else {
        setTanisma(yanit.durum.aktif ? yanit.durum : null);
      }
    } catch (err) {
      setHata(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  /** Tanışma olayının şık seçimi: 0. adımda [yanına git, vazgeç], sonraki adımlarda [yaklaşımlar..., vazgeç]. */
  function tanismaSecenek(indeks: number) {
    if (!karakter || !tanisma) return;
    if (tanisma.adim === 0) {
      void tanismaIslemi(() => (indeks === 0 ? tanismaYaklas(karakter.id) : tanismaVazgec(karakter.id)));
    } else if (indeks < tanisma.secenekler.length) {
      void tanismaIslemi(() => tanismaSec(karakter.id, indeks));
    } else {
      void tanismaIslemi(() => tanismaVazgec(karakter.id));
    }
  }

  /** Tanışma sonucu okunduktan sonra "Devam Et": olay kapanır, oyun kaldığı yerden sürer. */
  async function tanismaKapat() {
    setTanisma(null);
    setTanismaTepki(null);
    setTanismaSonuc(null);
    await devamEt();
  }

  // ===== Kariyer sayfası: Yönetimle Bağlar (§35) =====
  async function stratejiVerisiYukle(tamEkran: boolean) {
    if (!karakter) return;
    setHata(null);
    setYukleniyor(true);
    try {
      const [durum, { config }, pazar, isletmeDurumu, seh, kr] = await Promise.all([
        yonetimDurumGetir(karakter.id),
        kotuIsConfigGetir(karakter.id),
        pazarGetir(karakter.id),
        isletmeGetir(karakter.id),
        sehirGetir(karakter.id).catch(() => null),
        krediGetir(karakter.id),
      ]);
      setSehirVeri(seh);
      setSehirMesaji(null);
      setIsletme(isletmeDurumu);
      setYonetimDurum(durum);
      setKotuIsler(config);
      setPazarDurum(pazar);
      setKrediConfig(kr);
      setIslemMesaji(null);
      if (tamEkran) setEkran('strateji');
    } catch (err) {
      setHata(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  async function yonetimTazele(id: string) {
    try {
      setYonetimDurum(await yonetimDurumGetir(id));
    } catch {
      /* durum yenilenemezse eldeki kalır */
    }
  }

  async function kariyerKaranlikIslerTazele(id: string) {
    try {
      const [{ config }, pazar] = await Promise.all([kotuIsConfigGetir(id), pazarGetir(id)]);
      setKotuIsler(config);
      setPazarDurum(pazar);
    } catch {
      /* durum yenilenemezse eldeki kalır */
    }
  }

  // Yönetim işlemlerinde hem sonuç hem hata Kariyer ekranındaki açılır pencerede
  // gösterilir (üstte sabit hata bandı yok) — bu yüzden catch'te setHata değil
  // setIslemMesaji kullanılır.
  async function yonetimEtkilesimHandler(etkilesimId: string, kademe?: number, varyant?: string) {
    if (!karakter) return;
    setHata(null);
    setIslemMesaji(null);
    setYukleniyor(true);
    try {
      const sonuc = await yonetimEtkilesimYap(karakter.id, etkilesimId, kademe, varyant);
      setKarakter(sonuc.state);
      setIslemMesaji(sonuc.mesaj);
      await yonetimTazele(karakter.id);
    } catch (err) {
      setIslemMesaji(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  async function yonetimIstekHandler(istekId: string, rusvet = false) {
    if (!karakter) return;
    setHata(null);
    setIslemMesaji(null);
    setYukleniyor(true);
    try {
      const sonuc = await yonetimIstekYap(karakter.id, istekId, rusvet);
      setKarakter(sonuc.state);
      setIslemMesaji(sonuc.mesaj);
      await yonetimTazele(karakter.id);
    } catch (err) {
      setIslemMesaji(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  async function yonetimTalepHandler(karar: 'kabul' | 'ret' | 'yalan' | 'rusvet') {
    if (!karakter) return;
    setHata(null);
    setIslemMesaji(null);
    setYukleniyor(true);
    try {
      const talepti = talepBekliyor(karakter);
      const sonuc = await yonetimTalebiKararlastir(karakter.id, karar);
      setKarakter(sonuc.state);
      setIslemMesaji(sonuc.mesaj);
      // Talep yüzünden çekilemeyen bekleyen olay varsa, talep yanıtlanınca şimdi çek.
      if (talepti && !senaryo && sonuc.state.olay_bekliyor) {
        const yeni = await senaryoGerekirseCek(sonuc.state);
        if (yeni) setSenaryo(yeni);
        setTepkiModu(false);
      }
      await yonetimTazele(karakter.id);
    } catch (err) {
      setIslemMesaji(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  async function yatirimEkraniniAc() {
    if (!karakter) return;
    setHata(null);
    setYukleniyor(true);
    try {
      const [{ config: mulkConfig }, { kademeler }, kr, dedi] = await Promise.all([
        mulkConfigGetir(karakter.id),
        zarKademeleriGetir(karakter.id),
        krediGetir(karakter.id),
        dedikoduGetir(karakter.id).catch(() => ({ dedikodular: [] as string[] })),
      ]);
      setDedikodular(dedi.dedikodular);
      setMulkler(mulkConfig);
      setZarKademeleri(kademeler);
      setKrediConfig(kr);
      setIslemMesaji(null);
      setEkran('yatirim');
    } catch (err) {
      setHata(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  async function yatirimEkraniniYenile(stateId: string) {
    const [{ config: mulkConfig }, kr] = await Promise.all([
      mulkConfigGetir(stateId),
      krediGetir(stateId),
    ]);
    setMulkler(mulkConfig);
    setKrediConfig(kr);
  }

  async function kotuIsHandler(tur: string, opts?: { hedefRakipAd?: string; ajanId?: string }) {
    if (!karakter) return;
    // Kullanıcı isteği: suç işlerken onay sorma; sonuç açılır pencerede gösterilir.
    setHata(null);
    setIslemMesaji(null);
    setYukleniyor(true);
    try {
      const sonuc = await kotuIsYap(karakter.id, tur, opts);
      setKarakter(sonuc.state);
      setIslemMesaji(sonuc.mesaj);
      const { finans } = await finansGetir(sonuc.state.id);
      setFinans(finans);
      await kariyerKaranlikIslerTazele(sonuc.state.id);
    } catch (err) {
      setHata(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  async function krediAlHandler(teklifId: string) {
    if (!karakter) return;
    setHata(null);
    setIslemMesaji(null);
    setYukleniyor(true);
    try {
      const sonuc = await krediAl(karakter.id, teklifId);
      setKarakter(sonuc.state);
      setIslemMesaji(sonuc.mesaj);
      const { finans } = await finansGetir(sonuc.state.id);
      setFinans(finans);
      await yatirimEkraniniYenile(sonuc.state.id);
    } catch (err) {
      setHata(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  async function krediPazarlikHandler() {
    if (!karakter) return;
    setHata(null);
    setIslemMesaji(null);
    setYukleniyor(true);
    try {
      const sonuc = await krediPazarlik(karakter.id);
      setKarakter(sonuc.state);
      setIslemMesaji(sonuc.mesaj);
      await yatirimEkraniniYenile(sonuc.state.id);
    } catch (err) {
      setHata(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  async function hediyeHandler(
    esyaId: string,
    hedef: 'es' | 'cocuk' | 'ekip' | 'dost',
    opts?: { cocukIndex?: number; ekipId?: string },
  ) {
    if (!karakter) return;
    setHata(null);
    setIslemMesaji(null);
    setYukleniyor(true);
    try {
      const sonuc = await hediyeEt(karakter.id, esyaId, hedef, opts);
      setKarakter(sonuc.state);
      setIslemMesaji(sonuc.mesaj);
    } catch (err) {
      setHata(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  async function mulkSatinAlHandler(tur: MulkTuru) {
    if (!karakter) return;
    setHata(null);
    setIslemMesaji(null);
    setYukleniyor(true);
    try {
      const sonuc = await mulkSatinAl(karakter.id, tur);
      setKarakter(sonuc.state);
      setIslemMesaji(sonuc.mesaj);
      await yatirimEkraniniYenile(sonuc.state.id);
    } catch (err) {
      setHata(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  async function zarAtHandler(tutar: number) {
    if (!karakter) return null;
    setHata(null);
    setIslemMesaji(null);
    setYukleniyor(true);
    try {
      const sonuc = await zarAt(karakter.id, tutar);
      setKarakter(sonuc.state);
      setIslemMesaji(sonuc.mesaj);
      return sonuc;
    } catch (err) {
      setHata(temizHata(err));
      return null;
    } finally {
      setYukleniyor(false);
    }
  }

  async function ucKagitciHandler(tutar: number, secim: number) {
    if (!karakter) return null;
    setHata(null);
    setIslemMesaji(null);
    setYukleniyor(true);
    try {
      const sonuc = await ucKagitciOyna(karakter.id, tutar, secim);
      setKarakter(sonuc.state);
      setIslemMesaji(sonuc.mesaj);
      return sonuc;
    } catch (err) {
      setHata(temizHata(err));
      return null;
    } finally {
      setYukleniyor(false);
    }
  }

  async function bilekGuresiHandler(basarili: boolean) {
    if (!karakter) return null;
    setHata(null);
    setIslemMesaji(null);
    setYukleniyor(true);
    try {
      const sonuc = await bilekGuresiSonuc(karakter.id, basarili);
      setKarakter(sonuc.state);
      setIslemMesaji(sonuc.mesaj);
      // Bilek güreşinin artık bir bekleme süresi var — paneldeki kilit göstergesi tazelensin.
      try {
        setSosyalAksiyonConfig(await sosyallesmeAksiyonConfigGetir(karakter.id));
      } catch {
        /* config yenilenemezse eldeki kalır */
      }
      return sonuc;
    } catch (err) {
      setHata(temizHata(err));
      return null;
    } finally {
      setYukleniyor(false);
    }
  }

  async function sosyallesmeEkraniniAc() {
    if (!karakter) return;
    setHata(null);
    setYukleniyor(true);
    try {
      const [{ yerler }, { kademeler }, aksiyonConfig] = await Promise.all([
        sosyallesmeYerleriGetir(karakter.id),
        zarKademeleriGetir(karakter.id),
        sosyallesmeAksiyonConfigGetir(karakter.id),
      ]);
      setSosyallesmeYerleri(yerler);
      setZarKademeleri(kademeler);
      setSosyalAksiyonConfig(aksiyonConfig);
      setSosyalOlay(null);
      setSosyalOlaySonuc(null);
      setSosyalOlayTepkiModu(false);
      setIslemMesaji(null);
      setEkran('sosyallesme');
    } catch (err) {
      setHata(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  async function sosyalAksiyonHandler(aksiyonId: string, varyant?: string) {
    if (!karakter) return null;
    setHata(null);
    try {
      const sonuc = await sosyallesmeAksiyonYap(karakter.id, aksiyonId, varyant);
      setKarakter(sonuc.state);
      try {
        const yeniConfig = await sosyallesmeAksiyonConfigGetir(karakter.id);
        setSosyalAksiyonConfig(yeniConfig);
      } catch {
        /* config yenilenemezse eldeki kalır */
      }
      return sonuc;
    } catch (err) {
      setHata(temizHata(err));
      return null;
    }
  }

  async function sosyallesmeYerineGitHandler(yerId: string) {
    if (!karakter) return;
    setHata(null);
    setYukleniyor(true);
    try {
      const sonuc = await sosyallesmeYerineGit(karakter.id, yerId);
      setKarakter(sonuc.state);
      if (sonuc.tanismaBasladi) {
        // Mekân olayı yerine biriyle göz göze gelindi: oyun ekranına dönülür, tanışma olay kutusunda (effect) açılır.
        setTanisma(null);
        setTanismaSonuc(null);
        setTepkiModu(false);
        setEkran('oyun');
        return;
      }
      const { senaryo: mekanOlayi } = await senaryoGetir(sonuc.state.id);
      // Ana oyun ekranına GEÇMEDEN, olayı Sosyalleş ekranının içinde göster.
      setSosyalOlay(mekanOlayi);
      setSosyalOlaySonuc(null);
      setSosyalOlayTepkiModu(false);
    } catch (err) {
      setHata(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  async function sosyalOlaySecim(index: number) {
    if (!karakter || !sosyalOlay) return;
    const paraBirimi = karakter.para_birimi;
    setHata(null);
    setYukleniyor(true);
    try {
      // TUR HARCAMAYAN çözüm: normal /choice pipeline'ı yerine sosyallesme-olay ucu.
      const sonuc = await sosyallesmeOlayCoz(karakter.id, index);
      setSosyalOlayTepkiModu(false);
      setKarakter(sonuc.state);
      const etki: SonEtki = {
        basarili: sonuc.basarili,
        etki: sonuc.uygulananEtki,
        yasArtisi: 0,
        kategori: sosyalOlay.kategori,
        sonucAnlatimi: '',
        zamanAnlatimi: null,
        paraBirimi,
        terfiOldu: false,
      };
      if (!sonuc.state.aktif) {
        // Mekân olayında öldü (ör. meyhanede bıçak) — ölüm ekranına geç.
        setSonEtki(etki);
        setSosyalOlay(null);
        setSosyalOlaySonuc(null);
        setEkran('olum');
        return;
      }
      setSosyalOlaySonuc(etki);
    } catch (err) {
      setHata(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  async function sosyalOlayKapat() {
    setSosyalOlay(null);
    setSosyalOlaySonuc(null);
    setSosyalOlayTepkiModu(false);
    if (!karakter) return;
    setYukleniyor(true);
    try {
      // Tur İLERLEMEDİ — yalnız Sosyalleş ekranının canlı verisini tazele
      // (mekân cooldown'ları + içki/aksiyon kilitleri değişmiş olabilir).
      const [{ yerler }, aksiyonConfig] = await Promise.all([
        sosyallesmeYerleriGetir(karakter.id),
        sosyallesmeAksiyonConfigGetir(karakter.id),
      ]);
      setSosyallesmeYerleri(yerler);
      setSosyalAksiyonConfig(aksiyonConfig);
    } catch (err) {
      setHata(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  async function magazaEkraniniAc() {
    if (!karakter) return;
    setHata(null);
    setYukleniyor(true);
    try {
      const { katalog } = await magazaKatalogGetir(karakter.id);
      setMagazaKatalogu(katalog);
      setIslemMesaji(null);
      setEkran('magaza');
    } catch (err) {
      setHata(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  async function magazaSatinAlHandler(katalogId: string) {
    if (!karakter) return;
    setHata(null);
    setIslemMesaji(null);
    setYukleniyor(true);
    try {
      const sonuc = await magazadanSatinAl(karakter.id, katalogId);
      setKarakter(sonuc.state);
      setIslemMesaji(sonuc.mesaj);
      const { katalog } = await magazaKatalogGetir(sonuc.state.id);
      setMagazaKatalogu(katalog);
    } catch (err) {
      setHata(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  async function envanterSatHandler(esyaId: string) {
    if (!karakter) return;
    setHata(null);
    setIslemMesaji(null);
    setYukleniyor(true);
    try {
      const sonuc = await magazaEsyasiniSat(karakter.id, esyaId);
      setKarakter(sonuc.state);
      setIslemMesaji(sonuc.mesaj);
      if (ekran === 'magaza') {
        const { katalog } = await magazaKatalogGetir(sonuc.state.id);
        setMagazaKatalogu(katalog);
      }
    } catch (err) {
      setHata(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  async function envanterKullanHandler(esyaId: string) {
    if (!karakter) return;
    setHata(null);
    setIslemMesaji(null);
    setYukleniyor(true);
    try {
      const sonuc = await envanterEsyasiKullan(karakter.id, esyaId);
      setKarakter(sonuc.state);
      setIslemMesaji(sonuc.mesaj);
    } catch (err) {
      setHata(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  async function konutDegistirHandler(konutId: string) {
    if (!karakter) return;
    setHata(null);
    setIslemMesaji(null);
    setYukleniyor(true);
    try {
      const sonuc = await konutDegistir(karakter.id, konutId);
      setKarakter(sonuc.state);
      setIslemMesaji(sonuc.mesaj);
      const { finans } = await finansGetir(sonuc.state.id);
      setFinans(finans);
    } catch (err) {
      setHata(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  async function yasamSecimiDegistirHandler(secimId: string) {
    if (!karakter) return;
    setHata(null);
    setIslemMesaji(null);
    setYukleniyor(true);
    try {
      const sonuc = await yasamSecimiDegistir(karakter.id, secimId);
      setKarakter(sonuc.state);
      setIslemMesaji(sonuc.mesaj);
      const { finans } = await finansGetir(sonuc.state.id);
      setFinans(finans);
    } catch (err) {
      setHata(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  // ===== Meslek işletmesi (§45) — hiçbiri turu tüketmez =====
  async function urunSecHandler(urunId: string) {
    if (!karakter) return;
    setHata(null);
    setYukleniyor(true);
    try {
      const sonuc = await isletmeUrunSec(karakter.id, urunId);
      setKarakter(sonuc.state);
      setIsletme(sonuc.durum);
      // Ürün seçilince ilk olay (varsa) çekilir; yoksa ana ekran açılır.
      if (!senaryo) {
        const yeni = await senaryoGerekirseCek(sonuc.state);
        if (yeni) setSenaryo(yeni);
        setTepkiModu(false);
        setEkran('oyun');
      }
    } catch (err) {
      setHata(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  async function ogretiSecHandler(ogretiId: string) {
    if (!karakter) return;
    setHata(null);
    setYukleniyor(true);
    try {
      const sonuc = await isletmeOgretiSec(karakter.id, ogretiId);
      setKarakter(sonuc.state);
      setIsletme(sonuc.durum);
      // Öğreti beklerken senaryo çekilemediyse (yeni oyun / yenilenen sayfa) şimdi çek.
      if (!senaryo && !ogretiBekliyor(sonuc.state) && !doktrinBekliyor(sonuc.state)) {
        const { senaryo: yeni } = await senaryoGetir(sonuc.state.id);
        setSenaryo(yeni);
        setTepkiModu(false);
        setEkran('oyun');
      }
    } catch (err) {
      setHata(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  /** Asker: büyük savaş sonrası esir kararı (seçilmeden oyun devam etmez). */
  async function esirKarariHandler(karar: 'sat' | 'katil') {
    if (!karakter) return;
    setHata(null);
    setYukleniyor(true);
    try {
      const sonuc = await birlikEsirKarariVer(karakter.id, karar);
      setKarakter(sonuc.state);
      setIsletme(sonuc.durum);
    } catch (err) {
      setHata(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  /** Asker: doktrin seçimi (rütbeyle gelir; seçilmeden oyun devam etmez). */
  async function doktrinSecHandler(doktrinId: string) {
    if (!karakter) return;
    setHata(null);
    setYukleniyor(true);
    try {
      const sonuc = await birlikDoktrinSec(karakter.id, doktrinId);
      setKarakter(sonuc.state);
      setIsletme(sonuc.durum);
      if (!senaryo && !doktrinBekliyor(sonuc.state) && !ogretiBekliyor(sonuc.state)) {
        const sonrakiSenaryo = await senaryoGerekirseCek(sonuc.state);
        if (sonrakiSenaryo) {
          setSenaryo(sonrakiSenaryo);
          setTepkiModu(false);
          setEkran('oyun');
        }
      }
    } catch (err) {
      setHata(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  /**
   * Asker: savaşı canlandırır (yalnız görsel; kurallar sunucuda). Eylemden ÖNCEKİ ordu durumu kullanılır. `cevap` verilirse savaş
   * ortada durur, oyuncunun seçimiyle çağrılır ve sonucu döndürür; sahneler kapalıysa yalnız seçim penceresi açılır.
   */
  function sahneOynat(g: Omit<SavasGirdisi, 'sanayi' | 'bolge' | 'oyuncuTurler' | 'tohum'>, cevap?: (an: number) => Promise<SahneSonucu | null>) {
    if (!karakter || (!sahneAcik && !cevap)) return;
    const girdi: SavasGirdisi = {
      ...g, sanayi: karakter.cag === 'Sanayi Devrimi', bolge: karakter.bolge, oyuncuTurler: isletme?.birlik?.birlik.seciliTurler ?? [], tohum: Math.floor(Math.random() * 1e6),
    };
    anCevabi.current = cevap
      ? async (an) => {
          const sonuc = await cevap(an);
          if (sonuc) setSonSahne({ ...girdi, sonuc, anSecim: an });
          return sonuc;
        }
      : null;
    if (!cevap) setSonSahne(girdi);
    setSavasSahnesi(girdi);
  }
  function sahneyiTekrarla() {
    anCevabi.current = null;
    setSavasSahnesi(sonSahne);
  }
  const sahneSonucu = (s: CatismaSonucuGorunum | SavasGunuSonucu): SahneSonucu => ({
    zafer: s.zafer, anDogru: s.anDogru, kayip: (s.olu + s.yarali) / Math.max(1, s.kalanEr + s.olu + s.firar), dusmanKayip: s.dusmanOlu / Math.max(1, s.dusmanGuc),
  });
  const orta = (a: [number, number]) => (a[0] + a[1]) / 2;

  /** Asker: haydut / sınır çatışmasında saldırı ya da savunma seçimi; savaşın ortasındaki seçimle birlikte gönderilir. */
  async function catismaKarariVerHandler(secim: 'saldiri' | 'savunma') {
    const k = catismaKarari;
    if (!karakter || !k) return;
    const inisiyatif = k.baskin ? 'savunma' : secim;
    const girdi = {
      tur: k.tur, senaryoId: k.senaryo?.id, arazi: k.senaryo?.arazi ?? ('ova' as const), inisiyatif, baskin: k.baskin, dusmanTur: k.dusmanTur,
      oyuncuGuc: k.oyuncu[inisiyatif], dusmanGuc: orta(inisiyatif === 'saldiri' ? k.dusman.savunma : k.dusman.saldiri),
    } as const;
    if (k.an) {
      sahneOynat({ ...girdi, an: k.an }, (an) => catismaGonder(secim, an));
      return;
    }
    const sonuc = await catismaGonder(secim);
    if (sonuc) sahneOynat({ ...girdi, sonuc });
  }
  async function catismaGonder(secim: 'saldiri' | 'savunma', an?: number): Promise<SahneSonucu | null> {
    if (!karakter) return null;
    setHata(null);
    setYukleniyor(true);
    try {
      const r = await birlikCatismaVer(karakter.id, secim, an);
      setKarakter(r.state);
      setIsletme(r.durum);
      setCatismaKarari(null);
      setCatismaSonucu(r.sonuc);
      // Çatışma bitti ve bekleyen bir olay varsa şimdi çek.
      if (!senaryo && r.state.olay_bekliyor) {
        const yeni = await senaryoGerekirseCek(r.state);
        if (yeni) {
          setSenaryo(yeni);
          setTepkiModu(false);
          setEkran('oyun');
        }
      }
      return sahneSonucu(r.sonuc);
    } catch (err) {
      setHata(temizHata(err));
      return null;
    } finally {
      setYukleniyor(false);
    }
  }

  /** Asker: savaş kararı penceresindeki seçimleri (plan / savaş günü / esir) sırayla sunucuya verir. */
  async function savasKarariVerHandler(secimler: string[]) {
    const k = savasKarari;
    if (!karakter || !k) return;
    if (k.grup !== 'gun' || !k.sahne) {
      await savasKarariGonder(secimler);
      return;
    }
    // Savaş Günü: seçimler, savaşın ortasındaki kararla birlikte gönderilir.
    const secilen = (adim: string) => secimler[k.adimlar.findIndex((a) => a.adim === adim)];
    const inisiyatif = k.sahne.baskin || (k.sahne.inisiyatif ?? secilen('inisiyatif')) === 'savunma' ? 'savunma' : 'saldiri';
    sahneOynat({
      tur: 'savas', arazi: k.sahne.arazi ?? (secilen('arazi') as BirlikArazi | undefined) ?? 'ova', inisiyatif, baskin: k.sahne.baskin, rol: secilen('rol'), dusmanTur: k.bilgi.dusmanTur ?? 'karma',
      oyuncuGuc: k.kiyas?.oyuncu[inisiyatif] ?? 100, dusmanGuc: k.kiyas ? orta(inisiyatif === 'saldiri' ? k.kiyas.dusman.savunma : k.kiyas.dusman.saldiri) : 100, an: k.sahne.an,
    }, (an) => savasKarariGonder(secimler, an));
  }
  async function savasKarariGonder(secimler: string[], an?: number): Promise<SahneSonucu | null> {
    if (!karakter) return null;
    setHata(null);
    setYukleniyor(true);
    try {
      let son: Awaited<ReturnType<typeof birlikSavasKarariVer>> | null = null;
      for (const [n, secim] of secimler.entries()) {
        son = await birlikSavasKarariVer(karakter.id, secim, n === secimler.length - 1 ? an : undefined);
        setKarakter(son.state);
        setIsletme(son.durum);
      }
      if (!son) return null;
      setSavasKarari(son.sonraki);
      const gun = son.gunSonucu ? sahneSonucu(son.gunSonucu) : null;
      if (son.gunSonucu) setSavasGunuSonucu(son.gunSonucu);
      // Karar zinciri bitti ve bekleyen bir olay varsa (savaş yılı olayla başladıysa) şimdi çek.
      if (!son.sonraki && !senaryo && son.state.olay_bekliyor) {
        const yeni = await senaryoGerekirseCek(son.state);
        if (yeni) {
          setSenaryo(yeni);
          setTepkiModu(false);
          setEkran('oyun');
        }
      }
      return gun;
    } catch (err) {
      setHata(temizHata(err));
      return null;
    } finally {
      setYukleniyor(false);
    }
  }

  /** Asker: savaş sürerken ikmali değiştirir (Ordu ekranındaki savaş kartı; pencere açmaz). */
  const birlikIkmalHandler = (id: string) => birlikEylemHandler(() => birlikIkmalDegistir(karakter!.id, id));

  /** Asker birlik eylemleri (görev/politika/kalite/birlik/kuşatma/terhis): sonuç mesajı Kariyer ekranında gösterilir. */
  async function birlikEylemHandler(calistir: () => Promise<{ state: CharacterState; durum: IsletmeGorunumu }>) {
    if (!karakter) return;
    setHata(null);
    setIslemMesaji(null);
    setYukleniyor(true);
    try {
      const sonuc = await calistir();
      setKarakter(sonuc.state);
      setIsletme(sonuc.durum);
    } catch (err) {
      setIslemMesaji(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }
  const birlikKararHandler = (k: BirlikKararGirdisi) => birlikEylemHandler(() => isletmeKararVer(karakter!.id, [], undefined, k));
  const birlikTechizatHandler = (seviye: 'dusuk' | 'orta' | 'yuksek') => birlikEylemHandler(() => birlikTechizatSec(karakter!.id, seviye));
  const birlikBirlikHandler = (turler: BirlikTur[]) => birlikEylemHandler(() => birlikBirlikSec(karakter!.id, turler));
  const birlikKusatmaHandler = (seviye: number) => birlikEylemHandler(() => birlikKusatma(karakter!.id, seviye));
  const birlikKiralikHandler = (seviye: 'kucuk' | 'buyuk') => birlikEylemHandler(() => birlikKiralik(karakter!.id, seviye));
  const birlikTerhisHandler = (adet: number) => birlikEylemHandler(() => birlikTerhis(karakter!.id, adet));

  async function isletmeKararHandler(hatlar: IsletmeKararGirdisi[], cemaat?: CemaatKararGirdisi) {
    if (!karakter) return;
    setHata(null);
    setIslemMesaji(null);
    setYukleniyor(true);
    try {
      const sonuc = await isletmeKararVer(karakter.id, hatlar, cemaat);
      setKarakter(sonuc.state);
      setIsletme(sonuc.durum);
    } catch (err) {
      setIslemMesaji(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  async function isletmeYatirimHandler(yatirimId: string) {
    if (!karakter) return;
    setHata(null);
    setIslemMesaji(null);
    setYukleniyor(true);
    try {
      const sonuc = await isletmeYatirimYap(karakter.id, yatirimId);
      setKarakter(sonuc.state);
      setIsletme(sonuc.durum);
      setIslemMesaji(sonuc.mesaj);
    } catch (err) {
      setIslemMesaji(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  async function isletmeYatirimDusurHandler(yatirimId: string) {
    if (!karakter) return;
    setHata(null);
    setIslemMesaji(null);
    setYukleniyor(true);
    try {
      const sonuc = await isletmeYatirimDusur(karakter.id, yatirimId);
      setKarakter(sonuc.state);
      setIsletme(sonuc.durum);
      setIslemMesaji(sonuc.mesaj);
    } catch (err) {
      setIslemMesaji(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  async function isletmeCalisanAlHandler(adayId: string) {
    if (!karakter) return;
    setHata(null);
    setIslemMesaji(null);
    setYukleniyor(true);
    try {
      const sonuc = await isletmeCalisanAl(karakter.id, adayId);
      setKarakter(sonuc.state);
      setIsletme(sonuc.durum);
      setIslemMesaji(sonuc.mesaj);
    } catch (err) {
      setIslemMesaji(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  async function ekipCikarHandler(ekipId: string) {
    if (!karakter) return;
    setHata(null);
    setIslemMesaji(null);
    setYukleniyor(true);
    try {
      const sonuc = await ekipCikar(karakter.id, ekipId);
      setKarakter(sonuc.state);
      setIslemMesaji(sonuc.mesaj);
      const { finans } = await finansGetir(sonuc.state.id);
      setFinans(finans);
      if (isletme?.aktif) setIsletme(await isletmeGetir(sonuc.state.id));
    } catch (err) {
      setHata(temizHata(err));
    } finally {
      setYukleniyor(false);
    }
  }

  function bastanBasla() {
    aktifOturumIdSil();
    setKarakter(null);
    setSenaryo(null);
    setSonEtki(null);
    setHata(null);
    setIsim('');
    setKaydedildi(false);
    setOtoKayitBasarisiz(false);
    otoSkorKaydiRef.current = null;
    setOlumGoldKazanci(null);
    setSecilenCag(null);
    setSecilenBolge(null);
    setSecilenYerlesim(null);
    setOyuncuIsmi('');
    setSecilenGecmisHayat(null);
    setYeniBasarimlar([]);
    setEkran('giris');
  }

  // Oyun ekranı yardımcıları (yalnız oyun/sonuç dalında kullanılır; `karakter` yoksa boş döner).
  // Olay kutusunun sonuç hâli: tek metin = olay mesajı + (varsa) turun tek durumsal cümlesi.
  const olaySonucu: OlaySonucu | null =
    ekran === 'sonuc' && sonEtki
      ? {
          etki: sonEtki.etki,
          basarili: sonEtki.basarili,
          kategori: sonEtki.kategori,
          paraBirimi: sonEtki.paraBirimi,
          terfiOldu: sonEtki.terfiOldu,
          ozet: [sonEtki.etki.mesaj, sonEtki.sonucAnlatimi, sonEtki.zamanAnlatimi]
            .filter((s): s is string => !!s && s.trim() !== '')
            .join(' '),
          ikon: sonEtki.terfiOldu ? '🎖️' : sonucIkonuGetir(sonEtki.basarili, false, sonEtki.kategori),
        }
      : null;
  // Süren tanışma ya da bitmiş tanışmanın sonucu: olay kutusunda normal bir olay gibi gösterilir.
  const tanismaSonucu: OlaySonucu | null = tanismaSonuc
    ? tanismaOlaySonucu(tanismaSonuc, tanismaTepki, karakter?.para_birimi ?? '')
    : null;
  const tanismaSenaryo: SenaryoResponse | null =
    ekran === 'oyun' && tanisma
      ? tanismaSenaryosu(tanisma, tanismaTepki, dil)
      : ekran === 'oyun' && tanismaSonuc && senaryo
        ? { ...senaryo, olay_basligi: '💞', olay_metni: '', kategori: 'sosyal', gorsel: '💞', resim: 'evlilik', secenekler: [] }
        : null;
  // Klavye kısayolları (1-4 / Enter) bir pencere açıkken devre dışı kalır.
  // Karakterin state'inde süren bir tanışma varsa (olay/mekân başlattı ya da sayfa yenilendi) penceresini aç.
  useEffect(() => {
    if (ekran !== 'oyun' || !karakter?.id || !karakter.aktif_tanisma || tanisma || tanismaSonuc) return;
    let iptal = false;
    tanismaGetir(karakter.id)
      .then((d) => {
        if (!iptal && d.aktif) setTanisma(d);
      })
      .catch(() => {});
    return () => {
      iptal = true;
    };
  }, [ekran, karakter?.id, karakter?.aktif_tanisma, tanisma, tanismaSonuc]);

  // "ilerle" zaman modu: olay yokken (iki olay arası) ana ekran gösterilir; olay çıkınca olay kutusu.
  const ilerleModu = karakter?.zaman_modeli === 'ilerle';
  const anaEkranModu =
    !!karakter &&
    ilerleModu &&
    ekran === 'oyun' &&
    !senaryo &&
    !tanisma &&
    !tanismaSonuc &&
    !!karakter.meslek &&
    !karakter.olay_bekliyor &&
    !karakter.urun_secim_bekliyor &&
    !ogretiBekliyor(karakter) &&
    !doktrinBekliyor(karakter) &&
    !savasKarari &&
    !catismaKarari;
  // Asker savaş yılında karar zinciri bekliyorsa pencere açılır (sunucu karar bitmeden zamanı ilerletmez).
  useEffect(() => {
    if (!karakter || !savasKarariOlasi(karakter) || doktrinBekliyor(karakter) || karakter.olay_bekliyor) {
      setSavasKarari(null);
      return;
    }
    let iptal = false;
    birlikSavasKarariGetir(karakter.id)
      .then((r) => {
        if (!iptal) setSavasKarari(r.karar);
      })
      .catch(() => {});
    return () => {
      iptal = true;
    };
  }, [karakter?.id, karakter?.yil, karakter?.ulke?.savasta, karakter?.rutbe_seviye, karakter?.aktif]); // eslint-disable-line react-hooks/exhaustive-deps
  // Asker'in karar bekleyen haydut/sınır çatışması varsa pencere açılır (sunucu karar bitmeden zamanı ilerletmez).
  useEffect(() => {
    if (!karakter || !catismaBekliyor(karakter)) {
      setCatismaKarari(null);
      return;
    }
    let iptal = false;
    birlikCatismaGetir(karakter.id)
      .then((r) => {
        if (!iptal) setCatismaKarari(r.karar);
      })
      .catch(() => {});
    return () => {
      iptal = true;
    };
  }, [karakter?.id, karakter?.yil, karakter?.aktif, (karakter?.isletme as { birlik?: { catisma_bekleyen?: unknown } } | null)?.birlik?.catisma_bekleyen]); // eslint-disable-line react-hooks/exhaustive-deps
  // Ana ekran tabloları işletme görünümünden beslenir; her yıl/para değişiminde tazelenir.
  useEffect(() => {
    if (!anaEkranModu || !karakter) return;
    let iptal = false;
    isletmeGetir(karakter.id)
      .then((d) => {
        if (!iptal) setIsletme(d);
      })
      .catch(() => {});
    return () => {
      iptal = true;
    };
  }, [anaEkranModu, karakter?.id, karakter?.yil, karakter?.para]);
  // Stok yetmedi: ayrı, zorunlu pencere (olay kutusunda); "Kapat"a basılmadan kapanmaz, bekleyen olay cevaplandıktan sonra çıkar.
  const stokUyarisi = useMemo(
    () => (anaEkranModu && karakter ? bekleyenStokUyarisi(isletme, karakter.id, dil) : null),
    [anaEkranModu, karakter?.id, isletme, dil, bildirimTick], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const stokUyariSen = stokUyarisi && karakter ? stokUyariSenaryosu(stokUyarisi, karakter.meslek, dil) : null;
  function anaTusHandler(tus: AnaTusId, odak: 'musteri' | 'butce' | null = null) {
    setKariyerOdak(odak);
    if (yanEkranPc) setEkran('oyun');
    // PC: aynı tuşa ikinci basış sayfayı kapatır; başka tuş sayfayı anında değiştirir (✕ gerekmez).
    if (!mobil && stratejiSayfa === tus && !odak) {
      setStratejiSayfa(null);
      return;
    }
    setStratejiSayfa(tus);
    void stratejiVerisiYukle(mobil);
  }
  // PC: olay/öğreti/doktrin/savaş kararı gibi bir pencere ya da başka bir ekran gelince orta sayfa kapanır.
  useEffect(() => {
    if (!mobil && stratejiSayfa && !anaEkranModu) setStratejiSayfa(null);
  }, [mobil, stratejiSayfa, anaEkranModu]);
  // PC: sayfa açıkken yıl ilerleyince (İLERLE) sayfanın verisi tazelenir.
  useEffect(() => {
    if (!mobil && stratejiSayfa && karakter) void stratejiVerisiYukle(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [karakter?.yil]);

  const pencereAcik = ayarlarAcik || bolgeBilgiAcik || kisilikModalAcik || skorDetayAcik || gostergeAcik !== null || !!savasSahnesi;
  // PC yan sütunlarındaki ahşap kısayol kartları (eskiden sahne üstündeki tıklama noktaları).
  function kisayolKartlari(ogeler: KisayolId[]) {
    if (!karakter) return null;
    return (
      <KisayolKartlari
        ogeler={ogeler}
        cag={karakter.cag}
        bolge={karakter.bolge}
        konutId={karakter.konut_id}
        konutlar={konutlar}
        devreDisi={yukleniyor}
        aileTalepVar={!!karakter.aile_talep}
        aileEvlilikRozeti={(!karakter.es_adi && karakter.yas >= 22) || !!karakter.bekleyen_dugun}
        onYatirim={yatirimEkraniniAc}
        onMagaza={magazaEkraniniAc}
        onEv={finansEkraniniAc}
        onSosyallesme={sosyallesmeEkraniniAc}
        onAile={aileEkraniniAc}
              />
    );
  }

  // PC: Evin / Mağaza / Sosyalleş / İlişkiler / Gayrimenkuller de strateji sayfaları gibi ana ekranın ortasında açılır
  // (sol-sağ panel ve alttaki meslek tuşları görünür kalır). Yalnız "ilerle" modunda ve bekleyen olay yokken.
  const yanEkranPc = !mobil && !!karakter && ilerleModu && !senaryo && !tanisma && !tanismaSonuc && YAN_EKRANLAR.includes(ekran);

  /**
   * ESC / ✕ ile "geri": açık ekranı bir üst düzeye döndürür. Pencere (modal) açıksa o önce kapanır; zorunlu karar
   * pencereleri (doktrin, öğreti, savaş planı, ürün seçimi…) ESC ile kapanmaz (Savaş kararında ESC bir önceki soruya döner).
   * Dönüş: bir şey yapıldıysa true.
   */
  function ekranGeri(): boolean {
    // 1) Açık, arka plana tıklayınca kapanan pencere: en üsttekini kapat (ayarlar, gösterge, kişilik, bildirim, sonuç…).
    const katmanlar = document.querySelectorAll<HTMLElement>('.ayarlar-katman, .skor-detay-katman, .gecmis-hayat-detay-katman, .kariyer-sonuc-katman');
    if (katmanlar.length > 0) {
      katmanlar[katmanlar.length - 1].click();
      return true;
    }
    // 2) Zorunlu karar penceresi açık: ESC yok.
    if (document.querySelector('.kk-katman, .ogreti-katman, .savas-sahne')) return false;
    // 3) Ekran geri.
    if (YAN_EKRANLAR.includes(ekran)) {
      setIslemMesaji(null);
      setEkran(karakter ? 'oyun' : 'giris');
      return true;
    }
    if (ekran === 'strateji') {
      setIslemMesaji(null);
      setStratejiSayfa(null);
      setEkran('oyun');
      return true;
    }
    if (!mobil && ekran === 'oyun' && stratejiSayfa) {
      setStratejiSayfa(null);
      return true;
    }
    if (ekran === 'liderlik') {
      setEkran(karakter?.aktif ? 'giris' : karakter ? 'olum' : 'giris');
      return true;
    }
    if (ekran === 'isim_sec') {
      setEkran('cag_sec');
      return true;
    }
    if (ekran === 'cag_sec') {
      setEkran('giris');
      return true;
    }
    return false;
  }
  const ekranGeriRef = useRef(ekranGeri);
  ekranGeriRef.current = ekranGeri;
  useEffect(() => {
    const dinle = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      if (ekranGeriRef.current()) e.preventDefault();
    };
    window.addEventListener('keydown', dinle);
    return () => window.removeEventListener('keydown', dinle);
  }, []);
  const yanEkranBasligi: Partial<Record<Ekran, string>> = {
    finans: m.shEv,
    yatirim: m.iyBaslik,
    magaza: m.mpBaslikTam,
    sosyallesme: m.spSosyallesBaslik,
    aile: m.aeBaslikTam,
  };
  const yanEkranSarmal = (jsx: ReactNode) =>
    !mobil && yanEkranPc
      ? panelHedef
        ? createPortal(
            <>
              <header className="strateji-baslik yan-baslik">
                <div>
                  <h1>{yanEkranBasligi[ekran] ?? ''}</h1>
                </div>
                <button
                  type="button"
                  className="strateji-kapat"
                  aria-label={m.agKapat}
                  onClick={() => {
                    setIslemMesaji(null);
                    setEkran('oyun');
                  }}
                >
                  ✕
                </button>
              </header>
              {jsx}
            </>,
            panelHedef
          )
        : null
      : jsx;

  // Strateji sayfası (İşletme/Yatırım/Çalışan/Çevre): PC'de merkez panelde ('panel'), mobilde tam ekran ('tam').
  function stratejiSayfasi(modu: 'panel' | 'tam') {
    if (!karakter || !stratejiSayfa) return null;
    return (
      <StratejiSayfasi
        meslek={karakter.meslek}
        rutbe={karakter.rutbe}
        rutbeSeviye={karakter.rutbe_seviye}
        cag={karakter.cag}
        dinKultur={karakter.din_kultur}
        bolge={karakter.bolge}
        kariyerPuani={karakter.kariyer_puani}
        un={karakter.un}
        ahlak={karakter.ahlak}
        yil={karakter.yil}
        sonTerfiYili={karakter.son_terfi_yili}
        ekip={karakter.ekip}
        rakipler={karakter.rakipler}
        orduMevcudu={karakter.ordu_mevcudu}
        orduTechizatSeviyesi={karakter.ordu_techizat_seviyesi}
        ticaretSermaye={karakter.ticaret_sermaye}
        nufuz={karakter.nufuz}
        hapiste={karakter.etiketler.includes('hapiste')}
        hapisCezaKalan={karakter.hapis_ceza_kalan}
        vebaHastasi={karakter.etiketler.includes('veba_hastasi')}
        vebaOlumRiski={karakter.veba_olum_riski}
        paraBirimi={karakter.para_birimi}
        kotuIsler={kotuIsler}
        sucSeviyesi={karakter.suc_seviyesi}
        yukleniyor={yukleniyor}
        islemMesaji={islemMesaji}
        yonetimDurum={yonetimDurum}
        pazarDurum={pazarDurum}
        onEtkilesim={yonetimEtkilesimHandler}
        onIstek={yonetimIstekHandler}
        onEkipCikar={ekipCikarHandler}
        onKotuIs={kotuIsHandler}
        sehir={sehirVeri}
        sehirMesaji={sehirMesaji}
        onSehirMudahale={sehirMudahaleHandler}
        onSehirOner={sehirOneriHandler}
        finans={finans}
        gecmis={karakter.gecmis}
        isletme={isletme}
        onIsletmeKarar={isletmeKararHandler}
        onBirlikKarar={birlikKararHandler}
        onBirlikTechizat={birlikTechizatHandler}
        onBirlikSec={birlikBirlikHandler}
        onBirlikKusatma={birlikKusatmaHandler}
        onBirlikTerhis={birlikTerhisHandler}
        onBirlikKiralik={birlikKiralikHandler}
        onBirlikIkmal={birlikIkmalHandler}
        onIsletmeYatirim={isletmeYatirimHandler}
        onIsletmeYatirimDusur={isletmeYatirimDusurHandler}
        onIsletmeCalisanAl={isletmeCalisanAlHandler}
        sayfa={stratejiSayfa}
        modu={modu}
        odak={kariyerOdak}
        krediConfig={krediConfig}
        onKrediAl={krediAlHandler}
        onKrediPazarlik={krediPazarlikHandler}
        onGeriDon={() => {
          setIslemMesaji(null);
          setStratejiSayfa(null);
          if (modu === 'tam') setEkran('oyun');
        }}
      />
    );
  }

  return (
    <DilContext.Provider value={dilCtx}>
    <div
      className={[
        'oyun-kapsayici',
        TAM_EKRAN_GRUBU.includes(ekran) ? 'oyun-kapsayici-tam' : null,
        // Yalnız Oyun/Sonuç tek-ekran (100vh, hiç kaymaz) kilidini kullanır. Diğer
        // TAM_EKRAN_GRUBU ekranları (Yatırım/Gelir&Gider/Sosyalleş/Mağaza/Aile/Evlilik)
        // mobilde DOĞAL sayfa kayması gerektiriyor — App.css'teki mobil override bu
        // sınıfa bakarak ikisini ayırıyor (aksi halde dıştaki kilit onların içindeki
        // "kendi içinde kay" gevşetmesini boşa çıkarıp aşağı kaymayı tamamen engelliyordu).
        ekran === 'oyun' || ekran === 'sonuc' || yanEkranPc ? 'oyun-kapsayici-tam-kilitli' : null,
        // Çağa göre vurgu rengi (§ CLAUDE.md "Seçenek 2"): Sanayi Devrimi'nde
        // vurgu paleti soğuk pirinç/turkuaza kayar (App.css `.tema-sanayi`).
        // Orta Çağ ve henüz çağ seçilmemiş ekranlar (giriş menüsü) varsayılan
        // amber/bronz paleti kullanır — hiçbir sınıf eklenmez.
        (karakter?.cag ?? secilenCag) === 'Sanayi Devrimi' ? 'tema-sanayi' : null,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <button
        className="ayar-ac-buton"
        onClick={() => setAyarlarAcik(true)}
        aria-label={m.ayarlarBaslik}
        title={m.ayarlarBaslik}
      >
        ⚙️
      </button>
      {/* Ses aç/kapa artık yalnızca Ayarlar modalında (sağ üstteki ayrı buton kaldırıldı). */}
      {/* Oyun-içi yan ekranlarda (Yatırım/Sosyalleş/Mağaza/Aile/Kariyer/Gelir&Gider/Evlilik)
         paranın her zaman görünür olması için sabit bir rozet. Ana oyun/sonuç ekranında
         zaten UstSerit'te para modülü var, orada tekrar göstermeyiz. */}
      {karakter && ALT_EKRAN_GRUBU.includes(ekran) && !yanEkranPc && (
        <div className="oyun-para-rozeti" aria-label={m.iyKendiParan}>
          💰 {formatPara(karakter.para)} {karakter.para_birimi}
        </div>
      )}
      {/* Alt gezinme çubuğundan açılan ekranlarda ana ekrana dönüş kolay olsun diye büyük
         bir ✕ (mobil, kullanıcı isteği) — her ekranın kendi "Geri Dön" butonuyla birebir
         aynı işi yapar, sadece her zaman aynı köşede ve tek dokunuşla erişilir. Bu köşeyi
         alması için ayar dişlisi + para rozeti aşağı kayar (App.css, aynı istek). */}
      {mobil && karakter && ALT_EKRAN_GRUBU.includes(ekran) && (
        <button
          type="button"
          className="ekran-kapat-buton"
          onClick={() => {
            setIslemMesaji(null);
            setEkran('oyun');
          }}
          aria-label={m.agKapat}
          title={m.agKapat}
        >
          ✕
        </button>
      )}
      {mobil && karakter && ALT_GEZINME_EKRANLARI.includes(ekran) && (
        <AltGezinme
          ekran={ekran}
          devreDisi={yukleniyor || (ilerleModu && !!karakter.olay_bekliyor)}
          olayBekliyor={ilerleModu && !!karakter.olay_bekliyor}
          aileTalepVar={!!karakter.aile_talep}
          aileEvlilikRozeti={(!karakter.es_adi && karakter.yas >= 22) || !!karakter.bekleyen_dugun}
          onEv={finansEkraniniAc}
          onSosyallesme={sosyallesmeEkraniniAc}
          onMagaza={magazaEkraniniAc}
          onAile={aileEkraniniAc}
          onMulk={yatirimEkraniniAc}
        />
      )}
      {islemMesaji && (ekran === 'oyun' || ekran === 'sonuc') && (
        <div className="bilgi-kutusu" role="status">
          <span className="hata-kutusu-metin">{islemMesaji}</span>
          <button type="button" className="hata-kutusu-kapat" onClick={() => setIslemMesaji(null)} aria-label={m.kapat} title={m.kapat}>
            ✕
          </button>
        </div>
      )}
      {hata && (
        <div className="hata-kutusu" role="alert">
          <span className="hata-kutusu-metin">{hata}</span>
          <button type="button" className="hata-kutusu-kapat" onClick={() => setHata(null)} aria-label={m.kapat} title={m.kapat}>
            ✕
          </button>
        </div>
      )}

      {karakter && karakter.urun_secim_bekliyor && ['oyun', 'sonuc'].includes(ekran) && (
        <UrunSecimi stateId={karakter.id} yukleniyor={yukleniyor} onSec={urunSecHandler} />
      )}

      {karakter && talepBekliyor(karakter) && karakter.yonetim_talep && ['oyun', 'sonuc', 'strateji', 'finans', 'yatirim', 'sosyallesme', 'magaza', 'aile'].includes(ekran) && (
        <OtoriteTalebi
          stateId={karakter.id}
          meslek={karakter.meslek}
          talep={karakter.yonetim_talep}
          para={karakter.para}
          paraBirimi={karakter.para_birimi}
          yukleniyor={yukleniyor}
          onKarar={yonetimTalepHandler}
        />
      )}

      {karakter && ogretiBekliyor(karakter) && ['oyun', 'sonuc', 'strateji', 'finans', 'yatirim', 'sosyallesme', 'magaza', 'aile'].includes(ekran) && (
        <OgretiSecimi
          stateId={karakter.id}
          ogretiSayisi={((karakter.isletme as { cemaat?: { ogretiler?: string[] } } | null)?.cemaat?.ogretiler ?? []).length}
          yukleniyor={yukleniyor}
          onSec={ogretiSecHandler}
        />
      )}

      {karakter && terfiPenceresi && karakter.aktif && !doktrinBekliyor(karakter) && ['oyun', 'sonuc', 'strateji', 'finans', 'yatirim', 'sosyallesme', 'magaza', 'aile'].includes(ekran) && (
        <TerfiPenceresi meslek={karakter.meslek ?? ''} cag={karakter.cag} seviye={terfiPenceresi.sv} unvan={terfiPenceresi.unvan} onKapat={() => setTerfiPenceresi(null)} />
      )}

      {karakter && doktrinBekliyor(karakter) && ['oyun', 'sonuc', 'strateji', 'finans', 'yatirim', 'sosyallesme', 'magaza', 'aile'].includes(ekran) && (
        <DoktrinSecimi
          stateId={karakter.id}
          doktrinSayisi={((karakter.isletme as { birlik?: { doktrinler?: string[] } } | null)?.birlik?.doktrinler ?? []).length}
          yukleniyor={yukleniyor}
          onSec={doktrinSecHandler}
        />
      )}

      {karakter && esirBekliyor(karakter) > 0 && !doktrinBekliyor(karakter) && ['oyun', 'sonuc', 'strateji', 'finans', 'yatirim', 'sosyallesme', 'magaza', 'aile'].includes(ekran) && (
        <EsirKarari esir={esirBekliyor(karakter)} yukleniyor={yukleniyor} onSec={esirKarariHandler} />
      )}

      {karakter && savasKarari && !savasSahnesi && !doktrinBekliyor(karakter) && ['oyun', 'sonuc', 'strateji', 'finans', 'yatirim', 'sosyallesme', 'magaza', 'aile'].includes(ekran) && (
        <SavasKararlari karar={savasKarari} yukleniyor={yukleniyor} onSec={savasKarariVerHandler} />
      )}

      {karakter && catismaKarari && !savasSahnesi && !doktrinBekliyor(karakter) && ['oyun', 'sonuc', 'strateji', 'finans', 'yatirim', 'sosyallesme', 'magaza', 'aile'].includes(ekran) && (
        <CatismaKarari karar={catismaKarari} yukleniyor={yukleniyor} onSec={catismaKarariVerHandler} />
      )}

      {savasSahnesi && <SavasSahnesi girdi={savasSahnesi} sessiz={sesKapali} goster={sahneAcik} onAn={anCevabi.current ?? undefined} onBitti={() => setSavasSahnesi(null)} />}

      {karakter && catismaSonucu && !savasSahnesi && (
        <CatismaSonucu sonuc={catismaSonucu} paraBirimi={karakter.para_birimi} onKapat={() => setCatismaSonucu(null)} onTekrar={sahneAcik && sonSahne ? sahneyiTekrarla : undefined} />
      )}

      {karakter && savasGunuSonucu && !savasSahnesi && (
        <SavasSonucu sonuc={savasGunuSonucu} paraBirimi={karakter.para_birimi} onKapat={() => setSavasGunuSonucu(null)} onTekrar={sahneAcik && sonSahne ? sahneyiTekrarla : undefined} />
      )}

      {ayarlarAcik && (
        <AyarlarModal
          dil={dil}
          sesKapali={sesKapali}
          muzikAcik={muzikAcik}
          onDilDegistir={dilDegistir}
          onSesToggle={sesToggle}
          onMuzikToggle={muzikToggle}
          sahneAcik={sahneAcik}
          onSahneToggle={() => setSahneAcik(ayarlariKaydet({ sahneler: !sahneAcik }).sahneler)}
          onGeriBildirimGonder={geriBildirimGonderHandler}
          onKapat={() => {
            setAyarlarAcik(false);
            setAyarlarSekme('genel');
          }}
          baslangicSekme={ayarlarSekme}
          onAnaMenu={
            ekran === 'giris'
              ? undefined
              : () => {
                  // Oyun kaydını SİLMEDEN ana menüye dön; "Oyuna Devam Et" ile geri gelinir.
                  setAyarlarAcik(false);
                  setAyarlarSekme('genel');
                  setEkran('giris');
                }
          }
        />
      )}

      {yenilikAcik && (
        <YenilikModal
          dil={dil}
          onKapat={() => {
            yenilikGorulduIsaretle();
            setYenilikAcik(false);
          }}
        />
      )}
      {basarimGaleriAcik && (
        <BasarimGaleri dil={dil} basarimlar={basarimlar} onKapat={() => setBasarimGaleriAcik(false)} />
      )}
      {GUNLUK_KOZMETIK_GOLD_GORUNUR && kozmetikMagazaAcik && (
        <KozmetikMagaza
          dil={dil}
          onKapat={() => setKozmetikMagazaAcik(false)}
          onDegisti={() => {
            setGoldBakiye(goldBakiyeGetir());
            setGiyilenKozmetikler(kozmetikGiyilenlerGetir());
          }}
        />
      )}

      {nasilOynanirAcik && <NasilOynanir dil={dil} onKapat={() => setNasilOynanirAcik(false)} />}

      {ekran === 'giris' && (
        <main className="ekran ekran-giris">
          <KoseTezhibi />
          <div className="giris-yollar" aria-hidden="true">
            <KaderYollari />
          </div>

          <div className="giris-hero">
            <h1>{m.oyunAdi}</h1>
            <p className="giris-slogan">{m.girisSlogan}</p>
            <div className="giris-cark-sar">
              <span className="giris-neon-tabela giris-neon-sol" aria-hidden="true">
                <span>{m.neonTabelaSol1}</span>
                <span>{m.neonTabelaSol2}</span>
              </span>
              <CarkLogo boyut={132} />
              <span className="giris-neon-tabela giris-neon-sag" aria-hidden="true">
                <span>{m.neonTabelaSag1}</span>
                <span>{m.neonTabelaSag2}</span>
              </span>
            </div>
            {GUNLUK_KOZMETIK_GOLD_GORUNUR && (
              <div className="giris-durum-rozetleri">
                {gunlukSeri.seri > 0 && (
                  <span className="giris-seri-rozet" title={bic(m.gunlukSeriTitle, gunlukSeri.enUzunSeri)}>
                    🔥 {bic(m.gunlukSeriEtiket, gunlukSeri.seri)}
                  </span>
                )}
                <span className="giris-gold-rozet" title={m.goldAciklama}>
                  🪙 {goldBakiye}
                </span>
              </div>
            )}
            {GUNLUK_KOZMETIK_GOLD_GORUNUR && gunlukOdulBildirimi && (
              <div className="giris-gunluk-odul-bildirim" role="status">
                <span>
                  🔥 {bic(m.gunlukOdulMesaji, gunlukOdulBildirimi.seri, gunlukOdulBildirimi.odulMiktari)}
                </span>
                <button className="ikincil" onClick={() => setGunlukOdulBildirimi(null)}>
                  ✕
                </button>
              </div>
            )}
            <div className="giris-hero-butonlar">
              {karakter?.aktif && (
                <button
                  className="giris-devam-buton"
                  disabled={yukleniyor}
                  onClick={devamEt}
                >
                  <span className="giris-devam-ana">{m.oyunaDevamEt}</span>
                  <span className="giris-devam-alt">
                    {bic(
                      m.girisDevamAlt,
                      karakter.isim || m.isimsiz,
                      karakter.yas,
                      karakter.meslek ? kt(karakter.rutbe || karakter.meslek) : kt(karakter.bolge),
                    )}
                  </span>
                </button>
              )}
              <button
                className={karakter?.aktif ? 'ikincil' : undefined}
                disabled={yukleniyor}
                onClick={() => setEkran('cag_sec')}
                title={karakter?.aktif ? m.girisYeniHayatUyari : undefined}
              >
                {m.btnYeniHayat}
              </button>
              <button className="ikincil" disabled={yukleniyor} onClick={() => setNasilOynanirAcik(true)}>
                {m.btnNasilOynanir}
              </button>
              <button className="ikincil" disabled={yukleniyor} onClick={() => setBasarimGaleriAcik(true)}>
                {m.bgAc}
              </button>
              {GUNLUK_KOZMETIK_GOLD_GORUNUR && (
                <button className="ikincil" disabled={yukleniyor} onClick={() => setKozmetikMagazaAcik(true)}>
                  {m.btnKozmetik}
                </button>
              )}
              <button className="ikincil" disabled={yukleniyor} onClick={() => setAyarlarAcik(true)}>
                {m.btnAyarlar}
              </button>
            </div>
          </div>

          <div className="giris-yan giris-yan-sol">
            <div className="giris-panel">
              <div className="giris-panel-baslik">
                <span>{m.panelGecmisHayatlar} ({gecmisHayatlar.length})</span>
                {gecmisHayatlar.length > 0 && (
                  <button
                    className="ikincil giris-panel-temizle"
                    onClick={() => {
                      gecmisHayatlariTemizle();
                      setGecmisHayatlar([]);
                    }}
                  >
                    {m.temizle}
                  </button>
                )}
              </div>
              {gecmisHayatlar.length === 0 ? (
                <p className="giris-panel-bos">{m.gecmisHayatBos}</p>
              ) : (
                <ul className="gecmis-hayat-liste">
                  {gecmisHayatlar.map((h) => (
                    <li key={h.id} className="gecmis-hayat-satir-kapsayici">
                      <button className="gecmis-hayat-satiri" onClick={() => setSecilenGecmisHayat(h)}>
                        <span className="gecmis-hayat-ust">
                          <strong>💀 {h.isim ?? m.isimsiz}</strong>
                          <span className="gecmis-hayat-skor">{h.skor.toLocaleString(dil === 'en' ? 'en-US' : 'tr-TR')} {m.puan}</span>
                        </span>
                        <span className="gecmis-hayat-alt">
                          {h.yas} {m.yasinda} · {kt(h.meslek)} · {kt(h.bolge)} · {gecmisOlumNedeni(h, dil)}
                        </span>
                      </button>
                      <button
                        className="gecmis-hayat-sil"
                        title={m.temizle}
                        aria-label={m.temizle}
                        onClick={() => {
                          gecmisHayatSil(h.id);
                          setGecmisHayatlar(gecmisHayatlariGetir());
                          if (secilenGecmisHayat?.id === h.id) setSecilenGecmisHayat(null);
                        }}
                      >
                        ✕
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

          </div>

          <div className="giris-yan giris-yan-sag">
            <div className="giris-panel">
              <div className="giris-panel-baslik">
                <span>{m.panelLiderlik}</span>
                <button className="ikincil giris-panel-temizle" onClick={() => liderligiAc('genel')}>
                  {m.tumunuGor}
                </button>
              </div>
              {liderlikOnizleme.length === 0 ? (
                <p className="giris-panel-bos">{m.skorKaydiYok}</p>
              ) : (
                <ol className="giris-liderlik-liste">
                  {liderlikOnizleme.map((k, i) => (
                    <li key={k.id}>
                      <span className="giris-liderlik-sira">{i + 1}.</span>
                      <strong>{k.isim}</strong>
                      <span className="giris-liderlik-skor">{k.skor.toLocaleString(dil === 'en' ? 'en-US' : 'tr-TR')}</span>
                    </li>
                  ))}
                </ol>
              )}
            </div>

          </div>

          <div className="giris-imza">
            {YAPIMCI.linkedin ? (
              <a
                className="giris-imza-isim"
                href={YAPIMCI.linkedin}
                target="_blank"
                rel="noopener noreferrer"
              >
                {YAPIMCI.isim}
              </a>
            ) : (
              <span className="giris-imza-isim">{YAPIMCI.isim}</span>
            )}
            <button
              className="giris-imza-gorus"
              disabled={yukleniyor}
              onClick={() => {
                setAyarlarSekme('geri_bildirim');
                setAyarlarAcik(true);
              }}
            >
              {m.girisGorusCta}
            </button>
          </div>

          {secilenGecmisHayat && (
            <div
              className="gecmis-hayat-detay-katman"
              onClick={() => setSecilenGecmisHayat(null)}
            >
              <div className="gecmis-hayat-detay" onClick={(e) => e.stopPropagation()}>
                <button
                  className="ikincil gecmis-hayat-kapat"
                  onClick={() => setSecilenGecmisHayat(null)}
                >
                  {m.kapatX}
                </button>
                <h3>{secilenGecmisHayat.isim ?? m.isimsiz}</h3>
                <p className="olum-ozet">
                  {bic(m.yilSonek ? '{0} {1}' : '{0}', secilenGecmisHayat.yil, m.yilSonek)} · {secilenGecmisHayat.yas} {m.yasinda} ·{' '}
                  {kt(secilenGecmisHayat.rutbe)} ({kt(secilenGecmisHayat.meslek)}) · {kt(secilenGecmisHayat.bolge)}
                </p>
                <p className="olum-ozet">
                  {formatPara(secilenGecmisHayat.para)} {secilenGecmisHayat.paraBirimi} · {m.sohret}:{' '}
                  {unUnvani(secilenGecmisHayat.un, dil)} ·{' '}
                  {secilenGecmisHayat.skor.toLocaleString(dil === 'en' ? 'en-US' : 'tr-TR')} {m.puan}
                  {(secilenGecmisHayat.amacCarpani ?? (secilenGecmisHayat.amacTamamlandi ? 5 : 1)) > 1 &&
                    ` · 🎯 ×${(secilenGecmisHayat.amacCarpani ?? 5).toLocaleString(dil === 'en' ? 'en-US' : 'tr-TR')}`}
                </p>
                <p className="sonuc-hikaye">{gecmisOlumNedeni(secilenGecmisHayat, dil)}</p>
                {(secilenGecmisHayat.unvanlar.length > 0 || secilenGecmisHayat.efsaneviOlum) && (
                  <div className="basarimlar-listesi">
                    {secilenGecmisHayat.unvanlar.map((u) => (
                      <span key={u} className="liderlik-rozet liderlik-rozet-unvan">
                        🏵️ {kt(u)}
                      </span>
                    ))}
                    {secilenGecmisHayat.efsaneviOlum && (
                      <span className="liderlik-rozet liderlik-rozet-olum">
                        💀 {kt(secilenGecmisHayat.efsaneviOlum)}
                      </span>
                    )}
                  </div>
                )}
                <GecmisGrafik
                  gecmis={secilenGecmisHayat.gecmis}
                  paraBirimi={secilenGecmisHayat.paraBirimi}
                />
                <HayatHikayesi hikaye={secilenGecmisHayat.hayatHikayesi} />
              </div>
            </div>
          )}
        </main>
      )}

      {ekran === 'cag_sec' && (
        <main className="ekran ekran-meslek ekran-kurulum ekran-adim-cag">
          <KoseTezhibi />
          <div className="giris-yollar" aria-hidden="true">
            <KaderYollari />
          </div>
          <AdimGostergesi adim={1} toplam={2} etiket={bic(m.adimEtiketi, 1, 2)} />
          <h2>{m.cagSecBaslik}</h2>
          <MuhurAyrac />
          <p className="giris-aciklama">{m.cagSecAlt}</p>
          <div className="cag-bolge-grid">
            <div className="meslek-kartlari cag-kartlari cag-kartlari-sutun">
              {Object.keys(bolgeler).map((cag) => (
                <button
                  key={cag}
                  className={`meslek-kart${secilenCag === cag ? ' meslek-kart-secili' : ''}`}
                  disabled={yukleniyor}
                  onClick={() => cagSecildi(cag)}
                >
                  <CagAmblemi cag={cag} />
                  <strong>{kt(cag)}</strong>
                  <span className="meslek-aciklama">{cagAciklama(m, cag)}</span>
                </button>
              ))}
            </div>

            {/* Sağ sütun: çağ seçilince o çağın ülke/bayrak kartları burada çıkar. */}
            <div className="bolge-secim-blok">
              {secilenCag ? (
                <>
                  <p className="giris-aciklama">{bic(m.bolgeSecAlt, kt(secilenCag))}</p>
                  <div className="meslek-kartlari bolge-bayrak-kartlari">
                    {(bolgeler[secilenCag] ?? []).map((bolge) => (
                      <button
                        key={bolge}
                        className="meslek-kart bolge-bayrak-kart"
                        disabled={yukleniyor}
                        onClick={() => bolgeSecildi(bolge)}
                        title={bolgeOzetiGetir(dil, secilenCag, bolge) ?? undefined}
                      >
                        <BolgeAmblemi bolge={bolge} cag={secilenCag ?? undefined} />
                        <strong>{kt(bolge)}</strong>
                        {bolgeOzetiGetir(dil, secilenCag, bolge) && (
                          <span className="meslek-aciklama bolge-bayrak-ozet">
                            {bolgeOzetiGetir(dil, secilenCag, bolge)}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <p className="giris-aciklama bolge-secim-bos">{m.cagSecBolgeBos}</p>
              )}
            </div>
          </div>

          <button className="ikincil" onClick={() => setEkran('giris')}>
            {m.geri}
          </button>
        </main>
      )}

      {ekran === 'isim_sec' && (
        <main className="ekran ekran-isim ekran-kurulum ekran-adim-isim">
          <KoseTezhibi />
          <div className="giris-yollar" aria-hidden="true">
            <KaderYollari />
          </div>
          <AdimGostergesi adim={2} toplam={2} etiket={bic(m.adimEtiketi, 2, 2)} />
          <h2>{m.isimSecBaslik}</h2>
          <MuhurAyrac />
          <p className="giris-aciklama">{bic(m.isimSecAlt, kt(secilenBolge))}</p>
          <div className="isim-sec-form">
            <input
              className="isim-sec-input"
              value={oyuncuIsmi}
              onChange={(e) => setOyuncuIsmi(e.target.value)}
              placeholder={m.isimYer}
              maxLength={40}
              autoFocus
            />
            <button className="ikincil" type="button" disabled={yukleniyor} onClick={rastgeleIsimGetir}>
              {m.btnRastgeleIsim}
            </button>
          </div>
          <button disabled={yukleniyor} onClick={karakteriOlustur}>
            {yukleniyor ? m.yukleniyor : oyuncuIsmi.trim() ? m.btnBuIsimleBasla : m.btnRastgeleIsimleBasla}
          </button>
          <button className="ikincil" disabled={yukleniyor} onClick={() => setEkran('cag_sec')}>
            {m.geri}
          </button>
        </main>
      )}

      {ekran === 'acilis' && karakter && (
        <AcilisEkrani
          karakter={karakter}
          meslekler={meslekler}
          yukleniyor={yukleniyor}
          avatarKozmetikleri={avatarKozmetikleri}
          onMeslekSec={meslekSecildi}
        />
      )}

      {(((ekran === 'oyun' || ekran === 'sonuc') && (senaryo || anaEkranModu)) || yanEkranPc) && karakter && (
        <>
        {/* Sahne artık bir şerit değil, TÜM sayfanın arkasını kaplayan katman (mobil: portre, PC: yatay;
            PC'de yan sütunların da arkasında durur). `.oyun-ekrani`nın dışında durur — onun `ekranBelir`
            transform animasyonu `fixed` çocuğu kaydırırdı (bkz. mobil-oyun.css / pc-olay-kutusu.css). */}
        <div className="oyun-arka-sahne" aria-hidden="true">
          <BolgeSahnesi
            mod="sayfa"
            yatay={!mobil}
            cag={karakter.cag}
            bolge={karakter.bolge}
            yerlesim={karakter.yerlesim}
            ulke={karakter.ulke}
            un={karakter.un}
          />
        </div>
        <div
          className={`oyun-ekrani${mobil ? ' oyun-ekrani-mobil' : ' oyun-ekrani-pc'}${ekran === 'sonuc' && sonEtki?.terfiOldu ? ' buyuk-an-terfi' : ''}`}
        >
          <UstSerit
            bolge={karakter.bolge}
            yil={karakter.yil}
            yas={karakter.yas}
            saglik={karakter.saglik}
            mutluluk={karakter.mutluluk}
            ahlak={karakter.ahlak}
            para={karakter.para}
            paraBirimi={karakter.para_birimi}
            sucSeviyesi={karakter.suc_seviyesi}
            ulke={karakter.ulke}
            hukumdar={karakter.hukumdar}
            un={karakter.un}
            mobil={mobil}
            onBolgeTikla={() => setBolgeBilgiAcik(true)}
            onGostergeTikla={setGostergeAcik}
          />
          {mobil && (
            // Mobil tek-ekran tasarımı: sol/sağ panel kaldırılınca kaybolan iki tek-butonluk
            // erişimin (Kişilik & Miras modalı, canlı skor) yerini alan üst şerit-altı satır.
            // Amaç şeridi de buraya taşındı (eskiden sahnenin üstünde bir overlay'di).
            <div className="ust-mobil-rozet-satiri">
              <button
                type="button"
                className="ust-avatar-rozeti"
                onClick={() => setKisilikModalAcik(true)}
                aria-haspopup="dialog"
                title={kt(karakter.rutbe)}
              >
                <KarakterAvatari
                  meslek={karakter.meslek}
                  kisilik={karakter.kisilik}
                  rutbeSeviye={karakter.rutbe_seviye}
                  giyilenKozmetikler={avatarKozmetikleri}
                />
              </button>
              <div className="ust-amac-serit-satiri">
                <AmacPaneli durum={amaclar} varyant="serit" />
              </div>
              <button
                key={skorGecisi.nonce}
                type="button"
                className="canli-skor-rozeti"
                onClick={() => setSkorDetayAcik(true)}
                title={m.skorDetayBaslik}
                aria-label={`${m.skorDetayBaslik}: ${canliSkor.toLocaleString(dil === 'en' ? 'en-US' : 'tr-TR')}`}
              >
                {/* Kupa üstte, sayı altında: rozet yatayda dar, amaç çipleri genişler. */}
                <span className="canli-skor-kupa" aria-hidden="true">🏆</span>
                <span className="canli-skor-sayi">{canliSkor.toLocaleString(dil === 'en' ? 'en-US' : 'tr-TR')}</span>
              </button>
            </div>
          )}
          {mobil && (
            // Yıl artık üst şeritte değil: amaç satırının altında, dokununca son yıllarda ülkende ve
            // dünyada olanları (savaş/veba/kriz/hükümdar/tarih) gösteren pencereyi açar.
            <div className="ust-yil-kap">
            <button
              type="button"
              className="ust-yil-satiri"
              onClick={() => setYilModalAcik(true)}
              aria-haspopup="dialog"
              title={m.dgDokun}
            >
              <span className="ust-yil-satiri-yil">📅 {karakter.yil}</span>
              <span className="ust-yil-satiri-bolge">
                {kt(karakter.bolge)}
                {karakter.hukumdar ? ` · 👑 ${ktHukumdar(karakter.hukumdar)}` : ''}
              </span>
              <span className="ust-yil-satiri-ipucu" aria-hidden="true">
                ›
              </span>
            </button>
            <TamEkranDugmesi />
            </div>
          )}
          <h1 className="sr-only">{m.oyunAdi}</h1>
          <main className={`oyun-govde${!mobil && solKapali ? ' sol-kapali' : ''}`}>
            {!mobil && (
            <YanPanel className={`sol-panel pc-kadife${solKapali ? ' sol-panel-simge' : ''}`} baslik="" mobil={mobil}>
              {solKapali ? (
              <div className="sol-simge-serit">
                <div className="sol-simge-sarici">
                  <button
                    type="button"
                    className="sol-simge sol-simge-kimlik"
                    onClick={() => {
                      setSolAcik(null);
                      setKisilikModalAcik(true);
                    }}
                    aria-haspopup="dialog"
                    title={karakter.isim || kt(karakter.meslek)}
                  >
                    <KarakterAvatari
                      meslek={karakter.meslek}
                      kisilik={karakter.kisilik}
                      rutbeSeviye={karakter.rutbe_seviye}
                      giyilenKozmetikler={avatarKozmetikleri}
                    />
                  </button>
                </div>
                <div className="sol-simge-sarici">
                  <button
                    type="button"
                    className="sol-simge sol-simge-skor"
                    onClick={() => {
                      setSolAcik(null);
                      setSkorDetayAcik(true);
                    }}
                    title={`${m.skorDetayBaslik}: ${canliSkor.toLocaleString(dil === 'en' ? 'en-US' : 'tr-TR')}`}
                  >
                    🏆
                  </button>
                </div>
                {([
                  ['finans', '💰', dil === 'en' ? 'Finances' : 'Finans'],
                  ['donem', '⏳', dil === 'en' ? 'Era' : 'Dönem'],
                  ...(karakter.haberler.length > 0 ? [['haber', '📰', dil === 'en' ? 'Regional news' : 'Bölgeden haberler']] : []),
                  ['amac', '🎯', dil === 'en' ? 'Your goals' : 'Amaçların'],
                  ['envanter', '🎒', dil === 'en' ? 'Inventory' : 'Envanter'],
                  ['aile', '👪', dil === 'en' ? 'Family' : 'Aile'],
                ] as [string, string, string][]).map(([id, ikon, ad]) => (
                  <div key={id} className="sol-simge-sarici">
                    <button
                      type="button"
                      className={`sol-simge${solAcik === id ? ' sol-simge-aktif' : ''}`}
                      aria-expanded={solAcik === id}
                      title={ad}
                      onClick={() => setSolAcik((a) => (a === id ? null : id))}
                    >
                      {ikon}
                    </button>
                    {solAcik === id && (
                      <div className="sol-simge-kutu" role="dialog" aria-label={ad}>
                        {id === 'finans' && (
                          <FinansOzetPaneli finans={finans} maasYillikYedek={karakter.maas_yillik} paraBirimi={karakter.para_birimi} />
                        )}
                        {id === 'donem' && <SiyasetPaneli cag={karakter.cag} hizip={karakter.hizip} />}
                        {id === 'haber' && <HaberlerPaneli haberler={karakter.haberler} />}
                        {id === 'amac' && (
                          <section className="pc-bolum pc-bolum-amac">
                            <AmacPaneli durum={amaclar} varyant="panel" />
                          </section>
                        )}
                        {id === 'envanter' && (
                          <EnvanterPaneli
                            etiketler={karakter.etiketler}
                            magazaEnvanteri={karakter.magaza_envanteri}
                            evli={!!karakter.es_adi}
                            yasayanCocuklar={karakter.cocuklar.filter((c) => c.yasiyor).map((c) => c.isim)}
                            ekip={karakter.ekip.map((u) => ({ id: u.id, isim: u.isim, rol: u.rol }))}
                            dostAdi={karakter.dost_adi}
                            yukleniyor={yukleniyor}
                            onKullan={envanterKullanHandler}
                            onHediye={hediyeHandler}
                          />
                        )}
                        {id === 'aile' && (
                          <div className="aile-blok">
                            <AileOzetPaneli
                              esAdi={karakter.es_adi}
                              esMeslek={karakter.es_meslek}
                              esRutbe={karakter.es_rutbe}
                              cocuklar={karakter.cocuklar}
                              evcilHayvanlar={karakter.evcil_hayvanlar}
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
              ) : (
              <>
              {/* Portre ya da isme dokununca Kişilik & Miras penceresi açılır (default kapalı). */}
              <button
                type="button"
                className="sol-panel-kimlik sol-panel-kimlik-buton"
                onClick={() => setKisilikModalAcik(true)}
                aria-haspopup="dialog"
              >
                <KarakterAvatari
                  meslek={karakter.meslek}
                  kisilik={karakter.kisilik}
                  rutbeSeviye={karakter.rutbe_seviye}
                  giyilenKozmetikler={avatarKozmetikleri}
                />
                <div className="sol-panel-baslik">
                  {karakter.isim && (
                    <span className="sol-panel-isim" title={karakter.isim}>
                      {karakter.isim}
                    </span>
                  )}
                  <strong>
                    {kt(karakter.rutbe)}
                    {karakter.unvanlar.length > 0 && ` "${kt(karakter.unvanlar[karakter.unvanlar.length - 1])}"`}
                  </strong>
                  <span>
                    {kt(karakter.meslek)} · {bic(m.yasSonek, karakter.yas)}
                  </span>
                </div>
              </button>

              <div className="sol-panel-mini-barlar">
                {/* Masaüstü canlı skor — mobildeki üst şerit rozetinin karşılığı; aynı döküm penceresini açar. */}
                <button
                  key={skorGecisi.nonce}
                  type="button"
                  className="canli-skor-rozeti canli-skor-rozeti-panel"
                  onClick={() => setSkorDetayAcik(true)}
                  title={m.skorDetayBaslik}
                >
                  <span className="canli-skor-etiket">🏆 {m.skorDetayBaslik}</span>
                  <strong>{canliSkor.toLocaleString(dil === 'en' ? 'en-US' : 'tr-TR')}</strong>
                </button>
              </div>

              <FinansOzetPaneli finans={finans} maasYillikYedek={karakter.maas_yillik} paraBirimi={karakter.para_birimi} />

              <EnvanterPaneli
                etiketler={karakter.etiketler}
                magazaEnvanteri={karakter.magaza_envanteri}
                evli={!!karakter.es_adi}
                yasayanCocuklar={karakter.cocuklar.filter((c) => c.yasiyor).map((c) => c.isim)}
                ekip={karakter.ekip.map((u) => ({ id: u.id, isim: u.isim, rol: u.rol }))}
                dostAdi={karakter.dost_adi}
                yukleniyor={yukleniyor}
                onKullan={envanterKullanHandler}
                onSat={envanterSatHandler}
                onHediye={hediyeHandler}
              />

              <SiyasetPaneli cag={karakter.cag} hizip={karakter.hizip} />
              <HaberlerPaneli haberler={karakter.haberler} />

              <div className="aile-blok">
                <AileOzetPaneli
                  esAdi={karakter.es_adi}
                  esMeslek={karakter.es_meslek}
                  esRutbe={karakter.es_rutbe}
                  cocuklar={karakter.cocuklar}
                  evcilHayvanlar={karakter.evcil_hayvanlar}
                />
              </div>

              {/* Amaçlar sol sütunun en altında (sağ sütun yalnız 5 karo kalsın, orta alan büyüsün). */}
              <section className="pc-bolum pc-bolum-amac">
                <AmacPaneli durum={amaclar} varyant="panel" />
              </section>
              </>
              )}
            </YanPanel>
            )}
            {!mobil && (
              <button
                type="button"
                className="sol-genislet-tus"
                onClick={() => setSolKapali((k) => !k)}
                aria-pressed={solKapali}
                aria-label={solKapali ? (dil === 'en' ? 'Open the left column' : 'Sol sütunu aç') : (dil === 'en' ? 'Collapse the left column to icons' : 'Sol sütunu simgeye küçült')}
                title={solKapali ? (dil === 'en' ? 'Open the left column' : 'Sol sütunu aç') : (dil === 'en' ? 'Collapse the left column to icons' : 'Sol sütunu simgeye küçült')}
              >
                {solKapali ? '›' : '‹'}
              </button>
            )}

            <div className={`${mobil ? 'merkez-panel merkez-panel-mobil' : 'merkez-panel'}${anaEkranModu && !stokUyarisi ? ' merkez-panel-ana' : ''}${!mobil && ((stratejiSayfa && anaEkranModu) || yanEkranPc) ? ' merkez-panel-sayfa' : ''}`}>
              {!mobil && (
                // PC: sahne artık sayfa-düzeyi arka plan (yukarıda `.oyun-arka-sahne`); bu boş alan resmi
                // gösterir, amaç şeridi üstüne biner, olay kutusu altta durur.
                <div className="merkez-sahne" />
              )}
              {!mobil && stratejiSayfa && anaEkranModu && !stokUyarisi && (
                <div className="strateji-panel-kabuk">{stratejiSayfasi('panel')}</div>
              )}
              {yanEkranPc && <div className="strateji-panel-kabuk yan-ekran-kabuk" ref={setPanelHedef} />}
              {(anaEkranModu || yanEkranPc) && !stokUyarisi && (
                <AnaEkranMobil
                  sayfaAcik={!mobil ? stratejiSayfa : null}
                  kompakt={yanEkranPc}
                  karakter={karakter}
                  isletme={isletme?.aktif ? isletme : null}
                  finans={finans}
                  yukleniyor={yukleniyor}
                  onTus={(t) => anaTusHandler(t)}
                  onMusteriTikla={() => anaTusHandler('isletme', 'musteri')}
                  onGelirTikla={() => anaTusHandler('isletme', 'butce')}
                  onIlerle={ilerleHandler}
                  yilNotu={yilNotu}
                  onNotKapat={() => setYilNotu(null)}
                  sahneAcik={sahneAcik && !savasSahnesi}
                />
              )}
              {stokUyariSen && stokUyarisi && (
                <OlayKutusu
                  cag={karakter.cag}
                  ulke={karakter.ulke}
                  senaryo={stokUyariSen}
                  sonuc={null}
                  tepkiModu={false}
                  yukleniyor={false}
                  sesKapali={sesKapali}
                  onSecenek={() => {
                    stokUyariGoruldu(karakter.id, stokUyarisi.yil);
                    setBildirimTick((n) => n + 1);
                  }}
                  onDevam={() => {}}
                  genis={!mobil}
                  etiketGoster={mobil}
                  klavye={false}
                />
              )}
              {/* Mobil ve PC ortak kadife olay kutusu (soru + sonuç aynı kutuda). */}
              {(tanismaSenaryo ?? senaryo) && (
              <OlayKutusu
                cag={karakter.cag}
                ulke={karakter.ulke}
                senaryo={(tanismaSenaryo ?? senaryo) as SenaryoResponse}
                sonuc={tanismaSenaryo ? tanismaSonucu : olaySonucu}
                tepkiModu={tanismaSenaryo ? false : tepkiModu}
                yukleniyor={yukleniyor}
                sesKapali={sesKapali}
                onSecenek={tanismaSenaryo ? tanismaSecenek : secenekSec}
                onDevam={tanismaSenaryo ? tanismaKapat : devamEt}
                genis={!mobil}
                etiketGoster={mobil}
                klavye={!mobil && !pencereAcik}
              />
              )}
            </div>

            {!mobil && (
            <YanPanel className="sag-panel pc-kadife" baslik="" mobil={mobil}>
              {/* Kariyer · Yatırım · Mağaza · Evin · Sosyalleş · Aile — başlıklı kadife karar paneli. */}
              <section className="pc-bolum">
                <h3 className="pc-bolum-baslik">{m.pcKararlar}</h3>
                {kisayolKartlari(['yatirim', 'magaza', 'ev', 'sosyallesme', 'aile'])}
              </section>
            </YanPanel>
            )}
          </main>

          {bolgeBilgiAcik && (
            <div className="gecmis-hayat-detay-katman" onClick={() => setBolgeBilgiAcik(false)}>
              <div
                className="gecmis-hayat-detay bolge-bilgi-modal"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  className="ikincil gecmis-hayat-kapat bolge-bilgi-modal-kapat"
                  onClick={() => setBolgeBilgiAcik(false)}
                >
                  {m.kapatX}
                </button>
                <BolgeBilgisiPaneli bolge={karakter.bolge} bilgi={karakter.bolge_bilgi} />
              </div>
            </div>
          )}

          {kisilikModalAcik && (
            <div className="gecmis-hayat-detay-katman" onClick={() => setKisilikModalAcik(false)}>
              <div className="gecmis-hayat-detay kisilik-modal" onClick={(e) => e.stopPropagation()}>
                <button
                  className="ikincil gecmis-hayat-kapat"
                  onClick={() => setKisilikModalAcik(false)}
                >
                  {m.kapatX}
                </button>
                <KisilikPaneli
                  kisilik={karakter.kisilik}
                  aileMeslegi={karakter.aile_meslegi}
                  bolge={karakter.bolge}
                  kaynaklar={karakter.yatkinlik_kaynaklari}
                  eksenler={karakter.kisilik_eksenleri}
                  meslekYatkinlikUnvani={karakter.meslek_yatkinlik_unvani}
                  meslekYatkinlikSeviyesi={karakter.meslek_yatkinlik_seviyesi}
                meslek={karakter.meslek}
                  meslekZarBonusu={karakter.meslek_zar_bonusu}
                  meslekMaasCarpani={karakter.meslek_maas_carpani}
                  meslekTecrubeHizi={karakter.meslek_tecrube_hizi}
                />
              </div>
            </div>
          )}

          {gostergeAcik && karakter && (
            <GostergeModal karakter={karakter} stat={gostergeAcik} onKapat={() => setGostergeAcik(null)} onState={setKarakter} />
          )}
          {karakter && karakter.aktif && karakter.aranma_bildirimleri?.length > 0 && (
            <AranmaBildirimModal
              key={karakter.aranma_bildirimleri[0].id}
              karakter={karakter}
              bildirim={karakter.aranma_bildirimleri[0]}
              onState={setKarakter}
            />
          )}
          {yilModalAcik && karakter && <DunyaGecmisiModal karakter={karakter} onKapat={() => setYilModalAcik(false)} />}

          {skorDetayAcik && (
            <div className="skor-detay-katman" onClick={() => setSkorDetayAcik(false)}>
              <div
                className="skor-detay-modal"
                role="dialog"
                aria-modal="true"
                aria-label={m.skorDetayBaslik}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="skor-detay-modal-ust">
                  <h2>🏆 {m.skorDetayBaslik}</h2>
                  <button className="ikincil skor-detay-kapat" onClick={() => setSkorDetayAcik(false)}>
                    {m.kapatX}
                  </button>
                </div>
                <div className="skor-detay-govde">
                  {karakter && <SkorKirilimiPaneli karakter={karakter} baslikGoster={false} />}
                </div>
              </div>
            </div>
          )}
        </div>
        </>
      )}

      {ekran === 'finans' && finans && karakter && yanEkranSarmal(
        <FinansEkrani
          finans={finans}
          paraBirimi={karakter.para_birimi}
          para={karakter.para}
          cag={karakter.cag}
          bolge={karakter.bolge}
          konutlar={konutlar}
          guncelKonutId={karakter.konut_id}
          tasinmaMaliyeti={tasinmaMaliyeti}
          yasamSecenekleri={yasamSecenekleri}
          guncelYasamSecimiId={karakter.yasam_secimi_id}
          yukleniyor={yukleniyor}
          islemMesaji={islemMesaji}
          onKonutDegistir={konutDegistirHandler}
          onYasamSecimiDegistir={yasamSecimiDegistirHandler}
          onGeriDon={() => {
            setIslemMesaji(null);
            setEkran('oyun');
          }}
        />
      )}

      {ekran === 'yatirim' && karakter && yanEkranSarmal(
        <IsYatirimEkrani
          paraBirimi={karakter.para_birimi}
          mulkler={mulkler}
          para={karakter.para}
          yukleniyor={yukleniyor}
          islemMesaji={islemMesaji}
          onMulkSatinAl={mulkSatinAlHandler}
          dedikodular={dedikodular}
          onGeriDon={() => {
            setIslemMesaji(null);
            setEkran('oyun');
          }}
        />
      )}

      {ekran === 'sosyallesme' && karakter && yanEkranSarmal(
        <SosyallesmePaneli
          yerler={sosyallesmeYerleri}
          yukleniyor={yukleniyor}
          para={karakter.para}
          paraBirimi={karakter.para_birimi}
          zarKademeleri={zarKademeleri}
          aksiyonConfig={sosyalAksiyonConfig}
          olayAcik={!!sosyalOlay}
          olayIcerik={
            sosyalOlay ? (
              <div className="sosyal-olay-karti">
                <span className="olay-gorseli" aria-hidden="true">
                  {sosyalOlay.gorsel}
                </span>
                <h3>{sosyalOlay.olay_basligi}</h3>
                {sosyalOlayTepkiModu && <p className="tepki-notu">{m.tepkiNotu}</p>}
                <p className="olay-metni">{sosyalOlay.olay_metni}</p>

                {sosyalOlaySonuc ? (
                  <div className="secenekler sonuc-detay-panel">
                    <EtkiCipleri etki={sosyalOlaySonuc.etki} paraBirimi={sosyalOlaySonuc.paraBirimi} />
                    {(() => {
                      const ozet = [
                        sosyalOlaySonuc.etki.mesaj,
                        sosyalOlaySonuc.sonucAnlatimi,
                        sosyalOlaySonuc.zamanAnlatimi,
                      ]
                        .filter((s): s is string => !!s && s.trim() !== '')
                        .join(' ');
                      return ozet ? (
                        <p className="tur-ozeti" title={ozet}>
                          {ozet}
                        </p>
                      ) : null;
                    })()}
                    <button disabled={yukleniyor} onClick={sosyalOlayKapat}>
                      {yukleniyor ? m.yukleniyor : m.devamEt}
                    </button>
                  </div>
                ) : (
                  <div className="secenekler">
                    {sosyalOlay.secenekler.map((secenek, i) => (
                      <button
                        key={i}
                        className={[
                          'secenek',
                          secenek.kilitli ? 'kilitli' : null,
                          secenek.hafif && !secenek.kilitli ? 'secenek-hafif' : null,
                        ]
                          .filter(Boolean)
                          .join(' ')}
                        disabled={yukleniyor || secenek.kilitli}
                        onClick={() => sosyalOlaySecim(i)}
                      >
                        <span className="secenek-metin">
                          {secenek.kilitli ? '🔒 ' : ''}
                          {secenek.metin}
                        </span>
                        {secenek.kilitli && <span className="secenek-kilit">{secenek.kilit_nedeni}</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : null
          }
          onGit={sosyallesmeYerineGitHandler}
          onAksiyon={sosyalAksiyonHandler}
          onZarAt={zarAtHandler}
          onUcKagitci={ucKagitciHandler}
          onBilekGuresi={bilekGuresiHandler}
          onGeriDon={() => {
            setIslemMesaji(null);
            // Sosyalleşme artık hiç tur harcamıyor — `senaryo` bayat değil, tazelemeye gerek yok.
            setEkran('oyun');
          }}
        />
      )}

      {ekran === 'magaza' && karakter && yanEkranSarmal(
        <MagazaPaneli
          para={karakter.para}
          paraBirimi={karakter.para_birimi}
          katalog={magazaKatalogu}
          yukleniyor={yukleniyor}
          islemMesaji={islemMesaji}
          onSatinAl={magazaSatinAlHandler}
          envanterEtiketler={karakter.etiketler}
          envanterMagazaEnvanteri={karakter.magaza_envanteri}
          envanterEvli={!!karakter.es_adi}
          envanterYasayanCocuklar={karakter.cocuklar.filter((c) => c.yasiyor).map((c) => c.isim)}
          envanterEkip={karakter.ekip.map((u) => ({ id: u.id, isim: u.isim, rol: u.rol }))}
          envanterDostAdi={karakter.dost_adi}
          onEnvanterKullan={envanterKullanHandler}
          onEnvanterSat={envanterSatHandler}
          onEnvanterHediye={hediyeHandler}
          onGeriDon={() => {
            setIslemMesaji(null);
            setEkran('oyun');
          }}
        />
      )}

      {ekran === 'aile' && karakter && yanEkranSarmal(
        <AileEkrani
          anneAdi={karakter.anne_adi}
          babaAdi={karakter.baba_adi}
          dostAdi={karakter.dost_adi}
          rakipAdi={karakter.rakip_adi}
          dostPuani={karakter.dost_puani}
          rakipPuani={karakter.rakip_puani}
          durum={aileDurum}
          evcilHayvanlar={karakter.evcil_hayvanlar}
          yukleniyor={yukleniyor}
          islemMesaji={islemMesaji}
          onEtkilesim={aileEtkilesimHandler}
          onTalep={aileTalepHandler}
          onEsEylem={esEylemHandler}
          onMantikTeklif={mantikTeklifHandler}
          onDugun={dugunHandler}
          onSevgili={sevgiliHandler}
          onCocukIseAl={cocukIseAlHandler}
          onCocukRedTepkisi={cocukRedTepkisiHandler}
                    onGeriDon={() => {
            setIslemMesaji(null);
            setEkran('oyun');
          }}
        />
      )}

      {ekran === 'strateji' && karakter && stratejiSayfa && stratejiSayfasi('tam')}

      {ekran === 'olum' && karakter && (() => {
        // Ölüm ekranının içeriği tek sette tanımlanır, masaüstü/mobil ikisi de
        // AYNI parçaları kullanır — yalnız DÜZENLERİ farklıdır (2026-09 denetim
        // düzeltmesi: eskiden mobilde bunu yapmaya çalışan CSS `order` kuralları
        // DOM'da var olmayan sınıfları hedefliyordu, hiç çalışmıyordu; gerçek
        // düzeltme, farklı sütunlardaki parçaları mobilde YENİDEN GRUPLAMAYI
        // gerektiriyor — bu CSS ile değil, JS ile yapılabilir).
        const ustSerit = (
          <div className="olum-ust-serit">
            <span className="sonuc-ikon">💀</span>
            <div className="olum-ust-metin">
              <h2>{m.oldun}</h2>
              <p className="sonuc-hikaye">{karakter.olum_nedeni_ceviri?.[dil] ?? karakter.olum_nedeni}</p>
              {karakter.olum_katkilari && karakter.olum_katkilari.length > 0 && (
                <p className="sonuc-hikaye olum-katkilar">
                  {m.olumKatkilar}: {karakter.olum_katkilari.map((k) => k[dil]).join(' · ')}
                </p>
              )}
            </div>
          </div>
        );

        const ozetBlok = (
          <>
            <BolgeSahnesi
              cag={karakter.cag}
              bolge={karakter.bolge}
              yerlesim={karakter.yerlesim}
              ulke={karakter.ulke}
              un={karakter.un}
            />
            <p className="olum-ozet">
              {bic(
                m.olumOzet,
                karakter.yil,
                karakter.yas,
                kt(karakter.rutbe),
                kt(karakter.meslek),
                kt(karakter.bolge),
                aileKokAdi(kt(karakter.aile_meslegi)),
                enTanimlik(aileKokAdi(kt(karakter.aile_meslegi)))
              )}
            </p>
            {GUNLUK_KOZMETIK_GOLD_GORUNUR && olumGoldKazanci !== null && (
              <p className="olum-gold-kazanc">🪙 {bic(m.olumGoldKazandi, olumGoldKazanci)}</p>
            )}
          </>
        );

        const kayitBlok = kaydedildi ? (
          <p>{m.skorKaydedildi}</p>
        ) : otoKayitBasarisiz ? (
          <div className="isim-form">
            <input value={isim} onChange={(e) => setIsim(e.target.value)} placeholder={m.isimGir} maxLength={40} />
            <button disabled={yukleniyor || !isim.trim()} onClick={skorunuKaydet}>
              {m.btnSkoruKaydet}
            </button>
          </div>
        ) : (
          <p className="olum-ozet">{m.skorKaydediliyor}</p>
        );

        const butonlar = (
          <div className="olum-butonlari">
            <button onClick={() => liderligiAc('genel')}>{m.btnLiderlikTablosu}</button>
            <button className="ikincil" onClick={bastanBasla}>
              {m.yenidenBasla}
            </button>
          </div>
        );

        const skorKirilimiBlok = <SkorKirilimiPaneli karakter={karakter} />;

        const amacBlok = <AmacPaneli durum={amaclar} varyant="olum" />;

        const grafikHikayeBlok = (
          <>
            <GecmisGrafik gecmis={karakter.gecmis} paraBirimi={karakter.para_birimi} />
            <HayatHikayesi hikaye={karakter.hayat_hikayesi} />
          </>
        );

        const kazanimBlok = (yeniBasarimlar.length > 0 || karakter.unvanlar.length > 0 || karakter.efsanevi_olum) && (
          <div className="olum-yeni-basarimlar olum-kazanim-alt">
            <h3 className="olum-kazanim-baslik">🏆 {m.olumKazanimBaslik}</h3>
            <div className="olum-kazanim-rozetler">
              {karakter.unvanlar.map((u) => (
                <span key={`u-${u}`} className="liderlik-rozet liderlik-rozet-unvan">
                  🏵️ {kt(u)}
                </span>
              ))}
              {karakter.efsanevi_olum && (
                <span className="liderlik-rozet liderlik-rozet-olum">💀 {kt(karakter.efsanevi_olum)}</span>
              )}
              {/* Sadece bu ölümde İLK KEZ açılan (daha önce hiç kazanılmamış) başarımlar gösterilir. */}
              {yeniBasarimlar.map((b) => (
                <span key={`b-${b.id}`} className="liderlik-rozet liderlik-rozet-unvan olum-rozet-yeni">
                  {b.ikon} {b.ad[dil]}
                  <em className="olum-rozet-yeni-etiket"> · {m.bgYeniRozet}</em>
                </span>
              ))}
            </div>
          </div>
        );

        if (mobil) {
          // Mobil sıra (kullanıcı isteği, PR #42'nin de amacıydı): ölüm metni →
          // özet → skor kırılımı → amaçlar → servet grafiği + hayat hikayesi →
          // kazanımlar → kayıt durumu → butonlar (en sonda — yanlışlıkla hemen
          // "Yeniden Başla"ya basılmasın).
          return (
            <div className="ekran ekran-olum ekran-tam-sayfa">
              {ustSerit}
              <div className="olum-mobil-govde">
                {ozetBlok}
                {skorKirilimiBlok}
                {amacBlok}
                {grafikHikayeBlok}
                {kazanimBlok}
                {kayitBlok}
                {butonlar}
              </div>
            </div>
          );
        }

        return (
          <div className="ekran ekran-olum ekran-tam-sayfa">
            {ustSerit}
            <div className="tam-govde-3col tam-govde-3col-olum">
              {/* Sol sütun: kimlik + özet + kaydet/butonlar */}
              <div className="tam-sutun olum-sutun-kimlik">
                {ozetBlok}
                {kayitBlok}
                {butonlar}
              </div>
              {/* Orta sütun: skor hesaplaması — her eksen + amaç çarpanı kırılımı */}
              <div className="tam-sutun olum-sutun-skor">
                {skorKirilimiBlok}
                {amacBlok}
              </div>
              {/* Sağ sütun: geçmiş önemli olaylar (hayat hikayesi), alt alta */}
              <div className="tam-sutun olum-sutun-hikaye">{grafikHikayeBlok}</div>
            </div>
            {/* En sonda: sadece bu hayatın kazanımları (kullanıcı isteği — daha
                büyük fontla, ekranın en altında ayrı bir bölüm olarak). */}
            {kazanimBlok}
          </div>
        );
      })()}

      {ekran === 'liderlik' && (
        <div className="ekran ekran-liderlik">
          <KapatX onClick={() => ekranGeri()} />
          <h2>{m.liderlikBaslik}</h2>
          <p className="liderlik-skor-ipucu">💡 {m.acilisSkorIpucu}</p>
          <div className="liderlik-donem-sekmeler">
            <button
              className={liderlikDonemi === 'tumZaman' ? 'aktif-sekme' : ''}
              onClick={() => liderligiAc(liderlikTuru, 'tumZaman')}
            >
              {m.donemTumZaman}
            </button>
            <button
              className={liderlikDonemi === 'hafta' ? 'aktif-sekme' : ''}
              onClick={() => liderligiAc(liderlikTuru, 'hafta')}
            >
              {m.donemBuHafta}
            </button>
          </div>
          {liderlikDonemi === 'hafta' && (
            <p className="liderlik-hafta-sayac">⏳ {m.haftaSifirlanma}: {haftaSonuKalan()}</p>
          )}
          <div className="liderlik-sekmeler">
            <button
              className={liderlikTuru === 'genel' ? 'aktif-sekme' : ''}
              onClick={() => liderligiAc('genel')}
            >
              {m.sekmeGenelLb}
            </button>
            <button
              className={liderlikTuru === 'en_zengin' ? 'aktif-sekme' : ''}
              onClick={() => liderligiAc('en_zengin')}
            >
              {m.sekmeEnZengin}
            </button>
            <button
              className={liderlikTuru === 'en_unlu' ? 'aktif-sekme' : ''}
              onClick={() => liderligiAc('en_unlu')}
            >
              {m.sekmeEnUnlu}
            </button>
            <button
              className={liderlikTuru === 'en_uzun_yasayan' ? 'aktif-sekme' : ''}
              onClick={() => liderligiAc('en_uzun_yasayan')}
            >
              {m.sekmeEnUzunYasayan}
            </button>
          </div>
          {liderlik.length === 0 ? (
            <p className="giris-panel-bos">{m.kayitYok}</p>
          ) : (
            <ol className="liderlik-liste">
              {liderlik.map((kayit) => (
                <li key={kayit.id}>
                  <div>
                    <strong>{kayit.isim}</strong>
                    {kayit.hayat_amaci_tamamlandi && (
                      <span className="liderlik-rozet liderlik-rozet-amac" title={m.amacTamamladiTitle}>
                        🎯{kayit.amac_carpani ? ` ×${kayit.amac_carpani % 1 === 0 ? kayit.amac_carpani : kayit.amac_carpani.toFixed(1)}` : ''}
                      </span>
                    )}
                    {' '}— {Math.round(kayit.skor).toLocaleString(dil === 'en' ? 'en-US' : 'tr-TR')} {m.puan} ({kayit.rutbe ? `${kt(kayit.rutbe)}, ` : ''}
                    {kt(kayit.cag)}, {bic(m.yasSonek, kayit.yas)}, {dil === 'en' && kayit.olum_nedeni_en ? kayit.olum_nedeni_en : kayit.olum_nedeni})
                  </div>
                  {(kayit.unvanlar || kayit.efsanevi_olum) && (
                    <div className="liderlik-detay">
                      {kayit.unvanlar &&
                        kayit.unvanlar.split(', ').map((unvan) => (
                          <span key={unvan} className="liderlik-rozet liderlik-rozet-unvan">
                            🏵️ {kt(unvan)}
                          </span>
                        ))}
                      {kayit.efsanevi_olum && (
                        <span className="liderlik-rozet liderlik-rozet-olum">💀 {kt(kayit.efsanevi_olum)}</span>
                      )}
                    </div>
                  )}
                </li>
              ))}
            </ol>
          )}
          {/* Oyun sürerken liderliğe bakıp dönen oyuncunun kaydı silinmesin: yalnız
              karakter öldüyse sıfırla, yaşıyorsa giriş ekranına dön ("Oyuna Devam Et" kalır). */}
          <button className="ikincil" onClick={() => (karakter?.aktif ? setEkran('giris') : bastanBasla())}>
            {m.anaMenu}
          </button>
        </div>
      )}
    </div>
    </DilContext.Provider>
  );
}

export default App;
