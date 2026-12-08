import { useState } from 'react';
import type { MagazaEsyaKarti, MagazaEsyaKategori, SahipOlunanEsya } from '../types';
import { formatPara, formatYuzdeAralik } from '../format';
import { bic } from '../i18n';
import { useDil } from '../DilContext';
import { useMobilEkran } from '../hooks';
import { EnvanterPaneli } from './EnvanterPaneli';
import { KararSatiri } from './KararKabuk';

/** Şifa/Lüks sekmelerinin yanına, SADECE mobilde eklenen 3. sekme — sol panel
 * kaldırılınca EnvanterPaneli'nin (envanter/hediye) yeni evi (§4). Masaüstünde
 * bu sekme hiç render edilmez, EnvanterPaneli hâlâ sol panelde. */
type MagazaSekme = MagazaEsyaKategori | 'envanter';

interface MagazaPaneliProps {
  para: number;
  paraBirimi: string;
  katalog: MagazaEsyaKarti[];
  yukleniyor: boolean;
  islemMesaji: string | null;
  onSatinAl: (katalogId: string) => void;
  onEnvanterSat?: (esyaId: string) => void;
  onGeriDon: () => void;
  // Mobilde 3. sekme olarak EnvanterPaneli'yi mount etmek için — hepsi opsiyonel,
  // verilmezse (masaüstünde onEnvanterKullan/onEnvanterHediye geçirilmez) sekme
  // hiç görünmez.
  envanterEtiketler?: string[];
  envanterMagazaEnvanteri?: SahipOlunanEsya[];
  envanterEvli?: boolean;
  envanterYasayanCocuklar?: string[];
  envanterEkip?: { id: string; isim: string; rol: string }[];
  envanterDostAdi?: string;
  onEnvanterKullan?: (esyaId: string) => void;
  onEnvanterHediye?: (
    esyaId: string,
    hedef: 'es' | 'cocuk' | 'ekip' | 'dost',
    opts?: { cocukIndex?: number; ekipId?: string },
  ) => void;
}

export function MagazaPaneli({
  para,
  paraBirimi,
  katalog,
  yukleniyor,
  islemMesaji,
  onSatinAl,
  onEnvanterSat,
  onGeriDon,
  envanterEtiketler,
  envanterMagazaEnvanteri,
  envanterEvli,
  envanterYasayanCocuklar,
  envanterEkip,
  envanterDostAdi,
  onEnvanterKullan,
  onEnvanterHediye,
}: MagazaPaneliProps) {
  const { m, kt, dil } = useDil();
  const mobil = useMobilEkran();
  const [sekme, setSekme] = useState<MagazaSekme>('sifa');
  const envanterSekmesiVar = mobil && !!envanterMagazaEnvanteri;
  // Sanat ve Binek artık "Lüks Tüketim" sekmesinin içinde (v70): aynı anda en çok 5 ürün, 3 yılda bir değişir.
  const LUKS_GRUBU: MagazaEsyaKategori[] = ['luks', 'sanat', 'binek'];
  // Telefonda 2 sekme: Mağaza (Şifa + Lüks birleşik liste) · Envanter. PC'de Şifa / Lüks ayrı sekmeler.
  const mobilTum = mobil && sekme !== 'envanter';
  const gosterilenler =
    sekme === 'envanter'
      ? []
      : mobilTum
        ? katalog.filter((esya) => esya.kategori === 'sifa').concat(katalog.filter((esya) => LUKS_GRUBU.includes(esya.kategori))).concat(katalog.filter((esya) => esya.kategori === 'techizat'))
        : katalog.filter((esya) => (sekme === 'luks' ? LUKS_GRUBU.includes(esya.kategori) : esya.kategori === sekme));
  const kilitAciklamasi = gosterilenler.find((e) => e.kilitli)?.kilitAciklamasi;

  const SEKME_BASLIK: Record<MagazaSekme, string> = {
    sifa: m.mpSekmeSifa,
    luks: m.mpSekmeLuks,
    sanat: m.mpSekmeSanat,
    binek: m.mpSekmeBinek,
    techizat: m.mpSekmeTechizat,
    envanter: m.enBaslikTam,
  };
  const SEKME_SIMGE: Record<MagazaSekme, string> = { sifa: '🌿', luks: '💎', sanat: '🖼️', binek: '🐎', techizat: '⚔️', envanter: '🎒' };
  const SEKME_ACIKLAMA: Record<MagazaSekme, string> = {
    sifa: m.mpSifaAciklama,
    luks: m.mpLuksAciklama,
    sanat: m.mpSanatAciklama,
    binek: m.mpBinekAciklama,
    techizat: m.mpTechizatAciklama,
    envanter: '',
  };
  const sekmeDegistir = (k: MagazaSekme) => {
    setSekme(k);
  };

  // Tek bir ürün satırı (telefon listesi ve PC sütunları ortak). Fayda/raf ömrü her iki düzende de "!" ayrıntısında.
  const urunSatiri = (esya: MagazaEsyaKarti) => {
    const satinAlinamaz = esya.kilitli || esya.sahipMi;
    const dalAdi = esya.sahipMi ? m.mpSahipsinTam.replace(/[()·]/g, '').trim() : esya.kategori === 'sifa' ? m.mpSekmeSifa.split(' & ')[0] : SEKME_BASLIK[esya.kategori];
    // PC'de sütun başlığı kategoriyi söyler: dal etiketi yalnız karışık Lüks sütununda ve "Sahipsin" için kalır.
    const dal = mobil ? (esya.sahipMi ? dalAdi : undefined) : esya.sahipMi || LUKS_GRUBU.includes(esya.kategori) ? dalAdi : undefined;
    return (
      <KararSatiri
        key={esya.id}
        kol={esya.kategori === 'sifa' ? 'evrensel' : 'sadik'}
        simge={esya.simge}
        dal={dal}
        ad={kt(esya.ad)}
        cipler={
          <>
            {esya.saglikEtkisi ? <span className="kk-cip s-arti">❤️ +{esya.saglikEtkisi}</span> : null}
            {esya.mutlulukEtkisi ? <span className="kk-cip s-arti">😊 +{esya.mutlulukEtkisi}</span> : null}
            {esya.unEtkisi ? <span className="kk-cip s-arti">⭐ +{esya.unEtkisi}</span> : null}
            {esya.etkiEtiketi ? <span className="kk-cip s-arti">{kt(esya.etkiEtiketi)}</span> : null}
            {!esya.sahipMi && <span className="kk-cip s-gider">{formatPara(esya.fiyat)} {paraBirimi}</span>}
          </>
        }
        detay={[kt(esya.aciklama), esya.sifaFaydaAralik ? `${formatYuzdeAralik(dil, esya.sifaFaydaAralik.min, esya.sifaFaydaAralik.max)} ${m.mpFayda}` : '', esya.omurYil && !esya.sahipMi ? bic(m.mpRafKisa, esya.omurYil) : ''].filter(Boolean).join(' · ')}
        eylem={esya.sahipMi ? undefined : { etiket: dil === 'en' ? 'Buy' : 'Satın al', disabled: yukleniyor || satinAlinamaz || para < esya.fiyat, onClick: () => onSatinAl(esya.id) }}
      />
    );
  };

  // PC: sekme yok — Şifa · Lüks · Teçhizat üç sütun yan yana (envanter PC'de zaten sol panelde).
  const PC_SUTUNLARI: MagazaSekme[] = ['sifa', 'luks', 'techizat'];
  const sutunUrunleri = (k: MagazaSekme) =>
    katalog.filter((esya) => (k === 'luks' ? LUKS_GRUBU.includes(esya.kategori) : esya.kategori === k));

  return (
    <div className={`ekran ekran-tam-sayfa ekran-yan ekran-magaza yan-kompakt${mobil ? ' ekran-magaza-mobil' : ''}`}>
      <h2>{m.mpBaslikTam}</h2>
      {!mobil && <p className="giris-aciklama">{bic(m.mpAciklama, formatPara(para), paraBirimi)}</p>}

      {mobil && (
        <div className="ekran-sekmeleri">
          {(['sifa', ...(envanterSekmesiVar ? (['envanter'] as const) : [])] as MagazaSekme[]).map((kategori) => (
            <button
              key={kategori}
              type="button"
              className={`ekran-sekme${(kategori === 'envanter' ? sekme === 'envanter' : sekme !== 'envanter') ? ' ekran-sekme-aktif' : ''}`}
              disabled={yukleniyor}
              onClick={() => sekmeDegistir(kategori)}
            >
              {kategori === 'envanter' ? `🎒 ${m.enBaslikTam}` : `🛒 ${m.mpSekmeMagaza}`}
            </button>
          ))}
        </div>
      )}

      {islemMesaji && <p className="yatirim-islem-mesaji">{islemMesaji}</p>}

      {!mobil ? (
        <div className="tam-kaydirilan yan-sutunlu yan-sutunlu-3">
          {PC_SUTUNLARI.map((k) => {
            const liste = sutunUrunleri(k);
            const kilit = liste.find((e) => e.kilitli)?.kilitAciklamasi;
            return (
              <section key={k} className="yan-sutun magaza-sutun">
                <h3 className="tam-baslik" title={SEKME_ACIKLAMA[k]}>
                  {SEKME_SIMGE[k]} {SEKME_BASLIK[k]}
                </h3>
                {kilit && <p className="yatirim-islem-mesaji magaza-kilit-mesaji">{bic(m.mpKilitli, kilit)}</p>}
                {liste.length === 0 ? <p className="yatirim-islem-mesaji">{m.mpKategoriBos}</p> : <div className="kk-liste">{liste.map(urunSatiri)}</div>}
              </section>
            );
          })}
        </div>
      ) : (
        <>
          {sekme !== 'envanter' && kilitAciklamasi && (
            <p className="yatirim-islem-mesaji magaza-kilit-mesaji">{bic(m.mpKilitli, kilitAciklamasi)}</p>
          )}
          {sekme !== 'envanter' && gosterilenler.length === 0 && <p className="yatirim-islem-mesaji">{m.mpKategoriBos}</p>}
          {sekme === 'envanter' ? (
            <div className="tam-kaydirilan">
              <EnvanterPaneli
                etiketler={envanterEtiketler ?? []}
                magazaEnvanteri={envanterMagazaEnvanteri ?? []}
                evli={envanterEvli}
                yasayanCocuklar={envanterYasayanCocuklar}
                ekip={envanterEkip}
                dostAdi={envanterDostAdi}
                yukleniyor={yukleniyor}
                onKullan={onEnvanterKullan}
                onSat={onEnvanterSat}
                onHediye={onEnvanterHediye}
                bosGoster={mobil}
              />
            </div>
          ) : (
            <div className="tam-kaydirilan">
              <div className="kk-liste kk-ikili">{gosterilenler.map(urunSatiri)}</div>
            </div>
          )}
        </>
      )}

      <button className="ikincil tam-geri-buton" disabled={yukleniyor} onClick={onGeriDon}>
        {m.geriDon}
      </button>
    </div>
  );
}
