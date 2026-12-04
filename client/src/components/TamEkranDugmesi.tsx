import { useDil } from '../DilContext';
import { useTamEkran } from '../tamEkran';

/** Küçük tam ekran aç/kapa düğmesi (yıl satırının yanında). Desteklemeyen cihazda (iPhone) hiç çizilmez. */
export function TamEkranDugmesi() {
  const { m } = useDil();
  const { destek, acik, degistir } = useTamEkran();
  if (!destek) return null;
  const etiket = acik ? m.tamEkranKapat : m.tamEkranAc;
  return (
    <button type="button" className="tam-ekran-dugme" onClick={degistir} aria-label={etiket} title={etiket} aria-pressed={acik}>
      <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {acik ? (
          <path d="M6 1.5v4.5H1.5M10 1.5v4.5h4.5M6 14.5V10H1.5M10 14.5V10h4.5" />
        ) : (
          <path d="M1.5 6V1.5H6M10 1.5h4.5V6M14.5 10v4.5H10M6 14.5H1.5V10" />
        )}
      </svg>
    </button>
  );
}
