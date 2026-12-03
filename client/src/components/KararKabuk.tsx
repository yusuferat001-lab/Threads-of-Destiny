import { useState, type ReactNode } from 'react';
import { useDil } from '../DilContext';
import type { Kol } from './kararKol';

/**
 * Karar pencereleri ortak şablonu (Doktrin, Öğreti, Savaş kararı; Ordu/Cemaat sayfalarındaki listeler).
 * Stil: karar-kabuk.css (bordo kadife sahne, espresso panel, kahveli latte satırlar, kol renkli madalyonlar).
 */
export function KararKatman({
  simge,
  baslik,
  alt,
  rozet,
  genis,
  sabit,
  onKapat,
  children,
}: {
  simge: string;
  baslik: string;
  alt?: string;
  rozet?: string;
  genis?: boolean;
  /** Çok adımlı pencerelerde çerçeve boyu sabit kalır; yalnız içindeki sorular değişir. */
  sabit?: boolean;
  /** Verilirse pencere kapatılabilirdir: sağ üstte ✕ çıkar (ESC App.tsx `ekranGeri` ile). */
  onKapat?: () => void;
  children: ReactNode;
}) {
  return (
    <div className="kk-katman zemin-koyu" role="dialog" aria-modal="true">
      <div className={`kk-panel${genis ? ' kk-genis' : ''}${sabit ? ' kk-sabit' : ''}${onKapat ? ' kk-kapatilir' : ''}`}>
        {onKapat && <KapatX onClick={onKapat} />}
        <div className="kk-ust">
          <div>
            <h2 className="kk-baslik">
              {simge} {baslik}
            </h2>
            {alt && <p className="kk-alt">{alt}</p>}
          </div>
          {rozet && <span className="kk-rozet">{rozet}</span>}
        </div>
        {children}
      </div>
    </div>
  );
}

/** Rütbe yolu: bitmiş basamaklar kol renkli madalyon, şimdiki basamak bordo halkalı, kalanlar sönük. */
export function RutbeYolu({ adimlar, simdi, toplam = 5 }: { adimlar: { seviye: number; simge: string; ad: string; kol: Kol }[]; simdi: number; toplam?: number }) {
  const { dil } = useDil();
  const dugumler = [];
  for (let sv = 1; sv <= toplam; sv++) {
    const a = adimlar.find((x) => x.seviye === sv);
    const durum = sv === simdi ? 'simdi' : sv < simdi && a ? 'bitti' : '';
    dugumler.push(
      <div key={sv} className={`kk-dugum ${durum}`} style={a ? { ['--kol' as string]: `var(--c-kol-${a.kol === 'kahraman' ? 'sadik' : a.kol})` } : undefined}>
        <span className="kk-dugum-top" aria-hidden="true">
          {durum === 'simdi' ? sv : durum === 'bitti' && a ? a.simge : '·'}
        </span>
        <span className="kk-dugum-ad">
          S{sv}
          {durum === 'bitti' && a ? ` · ${a.ad}` : durum === 'simdi' ? ` · ${a ? a.ad : dil === 'en' ? 'Now' : 'Şimdi'}` : ''}
        </span>
      </div>
    );
  }
  return <div className="kk-yol">{dugumler}</div>;
}

/** Tek seçenek satırı: `onClick` verilirse seçilebilir düğme, verilmezse salt liste satırı. */
export function KararSatiri({
  kol = 'evrensel',
  simge,
  dal,
  ad,
  cipler,
  detay,
  secili,
  onClick,
  disabled,
  eylem,
}: {
  kol?: Kol;
  simge?: string;
  dal?: string;
  ad: string;
  cipler?: ReactNode;
  detay?: ReactNode;
  secili?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  /**
   * Satırın kendi işlem düğmesi ("Satın al", "Taşın"…): seç-sonra-onayla yerine tek dokunuş.
   * Verilirse satır düğme değil bölümdür; sağdaki düğme işlemi yapar. Telefonda ayrıntı metni "!" ile açılır.
   */
  eylem?: { etiket: string; onClick: () => void; disabled?: boolean };
}) {
  const [ayrintiAcik, setAyrintiAcik] = useState(false);
  const ic = (
    <>
      <span className="kk-madalyon" aria-hidden="true">
        {simge ?? '•'}
      </span>
      <span className="kk-metin">
        {dal && <span className="kk-dal">{dal}</span>}
        <span className="kk-ad">{ad}</span>
        {eylem && detay && (
          <button type="button" className="kk-bilgi" aria-expanded={ayrintiAcik} aria-label="Bilgi" onClick={() => setAyrintiAcik((a) => !a)}>
            !
          </button>
        )}
      </span>
      {cipler && detay ? (
        <span className="kk-ek">
          <span className="kk-cipler">{cipler}</span>
          <span className="kk-detay">{detay}</span>
        </span>
      ) : cipler ? (
        <span className="kk-cipler">{cipler}</span>
      ) : detay ? (
        <span className="kk-detay kk-tam">{detay}</span>
      ) : (
        <span />
      )}
      {onClick && !eylem && (
        <span className="kk-tik" aria-hidden="true">
          ✓
        </span>
      )}
      {eylem && (
        <button type="button" className="kk-eylem-btn" disabled={eylem.disabled} onClick={eylem.onClick}>
          {eylem.etiket}
        </button>
      )}
    </>
  );
  const sinif = `kk-satir kol-${kol}${secili ? ' secili' : ''}${eylem ? ' kk-eylemli' : ''}${ayrintiAcik ? ' acik' : ''}`;
  if (eylem) return <div className={sinif}>{ic}</div>;
  return onClick ? (
    <button type="button" className={sinif} aria-pressed={!!secili} disabled={disabled} onClick={onClick}>
      {ic}
    </button>
  ) : (
    <div className={sinif}>{ic}</div>
  );
}

export function KararOnay({ not, acimasiz, etiket, disabled, onClick }: { not: string; acimasiz?: boolean; etiket: string; disabled: boolean; onClick: () => void }) {
  return (
    <div className="kk-onay">
      <small className={`kk-onay-not${acimasiz ? ' acimasiz' : ''}`}>{not}</small>
      <button type="button" className="kk-onay-btn" disabled={disabled} onClick={onClick}>
        {etiket}
      </button>
    </div>
  );
}

const DUSMAN_SIMGE: Record<string, string> = { okcu: '🏹', suvari: '🐎', mizrakli: '🔱', zirhli: '🤺', karma: '⚔️' };
const G = {
  ordun: { tr: 'Ordun', en: 'Your army' },
  dusman: { tr: 'Rakip', en: 'Enemy' },
  saldiri: { tr: 'Saldırı', en: 'Attack' },
  savunma: { tr: 'Savunma', en: 'Defence' },
};

/**
 * Savaş/çatışma karşılaştırması: solda "Ordun" (asker simgesi, altında saldırı ve savunma gücü),
 * sağda rakip (aynı düzen, güç aralığı olarak). Senin değerin rakibin karşı aralığına göre renklenir.
 */
export function GucKarsilastirma({
  ben,
  dusman,
  dusmanTur,
  dusmanAd,
  renk,
}: {
  ben: { saldiri: number; savunma: number };
  dusman: { saldiri: [number, number]; savunma: [number, number] };
  dusmanTur?: string | null;
  dusmanAd?: string;
  renk: (sen: number, aralik: [number, number]) => string;
}) {
  const { dil } = useDil();
  const aralik = (a: [number, number]) => (a[0] === a[1] ? `${a[0]}` : `${a[0]}–${a[1]}`);
  return (
    <div className="kk-vs">
      <div className="kk-taraf kk-taraf-ben">
        <span className="kk-taraf-madalyon" aria-hidden="true">
          🪖
        </span>
        <strong className="kk-taraf-ad">{G.ordun[dil]}</strong>
        <div className="kk-guc">
          <span>⚔️ {G.saldiri[dil]}</span>
          <strong className={renk(ben.saldiri, dusman.savunma)}>{ben.saldiri}</strong>
        </div>
        <div className="kk-guc">
          <span>🛡️ {G.savunma[dil]}</span>
          <strong className={renk(ben.savunma, dusman.saldiri)}>{ben.savunma}</strong>
        </div>
      </div>
      <span className="kk-vs-orta" aria-hidden="true">
        VS
      </span>
      <div className="kk-taraf kk-taraf-dusman">
        <span className="kk-taraf-madalyon" aria-hidden="true">
          {DUSMAN_SIMGE[dusmanTur ?? 'karma'] ?? '⚔️'}
        </span>
        <strong className="kk-taraf-ad">{dusmanAd ?? G.dusman[dil]}</strong>
        <div className="kk-guc">
          <span>⚔️ {G.saldiri[dil]}</span>
          <strong>{aralik(dusman.saldiri)}</strong>
        </div>
        <div className="kk-guc">
          <span>🛡️ {G.savunma[dil]}</span>
          <strong>{aralik(dusman.savunma)}</strong>
        </div>
      </div>
    </div>
  );
}

/** Pencerenin sağ üst köşesindeki ✕ (PC ve telefon): tüm kapatılabilir pencerelerde aynı yerde durur; ESC de aynı işi yapar. */
export function KapatX({ onClick }: { onClick: () => void }) {
  const { dil } = useDil();
  return (
    <button type="button" className="kapat-x" aria-label={dil === 'en' ? 'Close' : 'Kapat'} title={dil === 'en' ? 'Close (Esc)' : 'Kapat (Esc)'} onClick={onClick}>
      ✕
    </button>
  );
}
