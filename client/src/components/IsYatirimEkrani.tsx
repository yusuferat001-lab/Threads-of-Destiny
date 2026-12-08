import { useEffect, useState, type ReactNode } from 'react';
import type { MulkKartBilgisi, MulkTuru } from '../types';
import { formatPara } from '../format';
import { bic } from '../i18n';
import { useDil } from '../DilContext';
import { useMobilEkran } from '../hooks';
import { KapatX, KararSatiri } from './KararKabuk';

interface IsYatirimEkraniProps {
  paraBirimi: string;
  para: number;
  mulkler: MulkKartBilgisi[];
  yukleniyor: boolean;
  islemMesaji: string | null;
  onMulkSatinAl: (tur: MulkTuru) => void;
  /** Piyasa dedikoduları (Çevre sayfasından buraya taşındı); boşsa kart çizilmez. */
  dedikodular?: string[];
  /** Mülklerin üstünde gösterilen ek bölüm (Büyük Girişim; yalnız Tüccar/Zanaatkâr/Din Adamı). */
  ustBolum?: ReactNode;
  onGeriDon: () => void;
}

const PIYASA_SINYAL_ETIKET: Record<string, { tr: string; en: string; sinif: string }> = {
  firsat: { tr: '🟢 Fırsat: şimdi al', en: '🟢 Opportunity: buy now', sinif: 'piyasa-firsat' },
  zirve: { tr: '🔴 Zirvede: beklemek daha iyi', en: '🔴 Peaking: better to wait', sinif: 'piyasa-zirve' },
  durgun: { tr: '⚪ Durgun', en: '⚪ Flat', sinif: 'piyasa-durgun' },
};

export function IsYatirimEkrani({
  paraBirimi,
  para,
  mulkler,
  yukleniyor,
  islemMesaji,
  onMulkSatinAl,
  dedikodular,
  ustBolum,
  onGeriDon,
}: IsYatirimEkraniProps) {
  const { m, kt, dil } = useDil();
  const en = dil === 'en';
  const mobil = useMobilEkran();
  const [dediAcik, setDediAcik] = useState(false);

  // İşlem sonucu / hata → ekrana açılır pencere (kullanıcı isteği: suç/işlem sonucu
  // sayfa başında sabit metin değil, kapatılabilir bir pencerede gelsin).
  const [modalMesaj, setModalMesaj] = useState<string | null>(null);
  useEffect(() => {
    if (islemMesaji) setModalMesaj(islemMesaji);
  }, [islemMesaji]);

  return (
    <div className="ekran ekran-tam-sayfa ekran-yan yan-kompakt">
      <h2>{m.iyBaslik}</h2>

      {modalMesaj && (
        <div className="kariyer-sonuc-katman" onClick={() => setModalMesaj(null)}>
          <div className="kariyer-sonuc-modal" onClick={(e) => e.stopPropagation()}>
            <KapatX onClick={() => setModalMesaj(null)} />
            <p>{modalMesaj}</p>
            <button onClick={() => setModalMesaj(null)}>{en ? 'OK' : 'Tamam'}</button>
          </div>
        </div>
      )}

      {dedikodular && dedikodular.length > 0 && (
        <div className={`mulk-soylenti${dediAcik ? ' acik' : ''}`} role="note">
          <span className="mulk-soylenti-etiket">🗞️ {en ? 'Market rumors' : 'Piyasa söylentileri'}</span>
          <ul>
            {(dediAcik ? dedikodular : dedikodular.slice(0, mobil ? 1 : 2)).map((d, i) => (
              <li key={i}>{d}</li>
            ))}
          </ul>
          <button type="button" className="sehir-bilgi" aria-expanded={dediAcik} aria-label={en ? 'More rumors' : 'Diğer söylentiler'} onClick={() => setDediAcik((a) => !a)}>
              !
            </button>
        </div>
      )}

      <div className="tam-sutun-tekli-sarici">
        <div className="tam-sutun">
          {ustBolum}
          <h3 className="tam-baslik">{m.iyYatirimlikGayrimenkuller}</h3>

          <div className="kk-liste kk-secimler kk-ikili">
            {mulkler.map((mulk) => {
              const sinyal = PIYASA_SINYAL_ETIKET[mulk.piyasaSinyali];
              const zararda = mulk.tahminiYillikGetiriYuzdesi < 0 || mulk.tahminiYillikGetiriMiktari < 0;
              const sinyalMetin = sinyal ? (en ? sinyal.en : sinyal.tr) : '';
              const yuzde = (mulk.tahminiYillikGetiriYuzdesi > 0 ? '+' : '') + mulk.tahminiYillikGetiriYuzdesi;
              const net = (mulk.tahminiYillikGetiriMiktari >= 0 ? '+' : '') + formatPara(mulk.tahminiYillikGetiriMiktari);
              return (
                <KararSatiri
                  key={mulk.tur}
                  kol={zararda ? 'sert' : mulk.sahipMi ? 'sadik' : 'evrensel'}
                  simge={mulk.simge}
                  dal={
                    mulk.sahipMi
                      ? en ? 'Owned' : 'Sahipsin'
                      : sinyal
                        ? mobil
                          ? sinyalMetin.split(' ')[0] // telefonda yalnız renkli simge; metin seçili satırın ayrıntısında
                          : sinyalMetin.replace(/^\S+\s/, '')
                        : undefined
                  }
                  ad={kt(mulk.ad)}
                  cipler={
                    <>
                      <span
                        className={`kk-cip ${zararda ? 's-eksi' : 's-arti'}`}
                        title={mobil ? bic(m.iyNetKisa, mulk.tahminiYillikGetiriMiktari >= 0 ? '+' : '', formatPara(mulk.tahminiYillikGetiriMiktari), paraBirimi, yuzde) : undefined}
                      >
                        {mobil
                          ? `💰 ${net}/${en ? 'yr' : 'yıl'} · ${yuzde}%`
                          : bic(m.iyNetKisa, mulk.tahminiYillikGetiriMiktari >= 0 ? '+' : '', formatPara(mulk.tahminiYillikGetiriMiktari), paraBirimi, yuzde)}
                      </span>
                      {!mulk.sahipMi && (
                        <span className="kk-cip s-gider">
                          {mobil ? `${formatPara(mulk.maliyet)} ${paraBirimi}` : bic(m.iyFiyatKisa, formatPara(mulk.maliyet), paraBirimi)}
                        </span>
                      )}
                    </>
                  }
                  detay={`${mobil && sinyalMetin && !mulk.sahipMi ? `${sinyalMetin}. ` : ''}▲ ${kt(mulk.avantajliDurum)} · ▼ ${kt(mulk.dezavantajliDurum)}`}
                  eylem={mulk.sahipMi ? undefined : { etiket: en ? 'Buy' : 'Satın al', disabled: yukleniyor || para < mulk.maliyet, onClick: () => onMulkSatinAl(mulk.tur) }}
                />
              );
            })}
          </div>
        </div>
      </div>

      <button className="ikincil tam-geri-buton" onClick={onGeriDon}>
        {m.geriDon}
      </button>
    </div>
  );
}
