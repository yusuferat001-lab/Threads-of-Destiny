import { useDil } from '../DilContext';
import { BilgiNotu } from './BilgiNotu';
import type { SenaryoResponse } from '../types';

const M = {
  baslik: { tr: 'Savaştan önce kıyas', en: 'Before the battle' },
  ordun: { tr: 'Ordun', en: 'Your army' },
  dusman: { tr: 'Düşman ordusu', en: 'Enemy army' },
  guc: { tr: 'Güç', en: 'Strength' },
  tahmin: { tr: 'tahmin', en: 'estimate' },
  sans: { tr: 'Zafer ihtimali', en: 'Chance of victory' },
  neden: { tr: 'Ordun düşmandan güçlüyse şansın artar, zayıfsa azalır.', en: 'If your army outweighs the enemy your chances rise; if it is weaker they fall.' },
  bilgi: {
    tr: 'Düşmanın gücü yaşa ve çağa göre büyür; ordun büyüdükçe karşına çıkan ordu da büyür. Gösterilen değer bir tahmindir: Keşif subayı tahmini netleştirir. Sonuç yine de zara bağlıdır.',
    en: "The enemy's strength grows with the era and your years, and a bigger army of yours meets a bigger army. The figure is an estimate: a scout officer sharpens it. The outcome still depends on the dice.",
  },
};

/**
 * Sefer savaşı olayında metnin altındaki kıyas: senin gücün, düşmanın tahmini gücü ve zafer ihtimali (aralık).
 * Yüzey: `kk-*` kartları (krem parşömen üstünde koyu çerçeve kartı) ve `sefer-sans-*` çubuğu (karar-kabuk.css); mekanik sayı/formül yazılmaz.
 */
export function SeferSavasPaneli({ veri }: { veri: NonNullable<SenaryoResponse['sefer_savas']> }) {
  const { dil } = useDil();
  const [dA, dU] = veri.dusman;
  const [sA, sU] = veri.zaferSansi;
  const renk = veri.oyuncuGuc > dU ? 's-arti' : veri.oyuncuGuc < dA ? 's-eksi' : 's-durum';
  const aralik = (a: number, b: number, ek = '') => (a === b ? `${a}${ek}` : `${a}–${b}${ek}`);
  return (
    <div className="sefer-savas" role="group" aria-label={M.baslik[dil]}>
      <div className="sefer-savas-baslik">
        <strong>{M.baslik[dil]}</strong>
        <BilgiNotu metin={M.bilgi[dil]} />
      </div>
      <div className="kk-vs sefer-savas-vs">
        <div className="kk-taraf kk-taraf-ben">
          <span className="kk-taraf-madalyon" aria-hidden="true">🪖</span>
          <strong className="kk-taraf-ad">{M.ordun[dil]}</strong>
          <div className="kk-guc">
            <span>⚔️ {M.guc[dil]}</span>
            <strong className={renk}>{veri.oyuncuGuc}</strong>
          </div>
        </div>
        <span className="kk-vs-orta" aria-hidden="true">VS</span>
        <div className="kk-taraf kk-taraf-dusman">
          <span className="kk-taraf-madalyon" aria-hidden="true">⚔️</span>
          <strong className="kk-taraf-ad">{M.dusman[dil]}</strong>
          <div className="kk-guc">
            <span>⚔️ {M.guc[dil]} ({M.tahmin[dil]})</span>
            <strong>{aralik(dA, dU)}</strong>
          </div>
        </div>
      </div>
      <div className="sefer-sans">
        <div className="sefer-sans-satir">
          <span>{M.sans[dil]}</span>
          <strong>%{aralik(sA, sU)}</strong>
        </div>
        <div className="sefer-sans-cubuk" aria-hidden="true">
          <span className="sefer-sans-dolu" style={{ width: `${sA}%` }} />
          <span className="sefer-sans-belirsiz" style={{ left: `${sA}%`, width: `${Math.max(0, sU - sA)}%` }} />
        </div>
        <p className="sefer-sans-not">{M.neden[dil]}</p>
      </div>
    </div>
  );
}
