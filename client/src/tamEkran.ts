import { useEffect, useState } from 'react';

/**
 * Tam ekran yetenek denetimi: tarayıcı/cihaz tahmini (user-agent) YOK, özellik denetimi var.
 * - Chrome (Android + masaüstü), Safari (Mac), iPad: `document.fullscreenEnabled` + `requestFullscreen` var → düğme çıkar.
 * - iPhone (Safari ve iOS'taki Chrome — ikisi de WebKit): Apple sayfa için Fullscreen API vermiyor → destek yok, düğme çıkmaz.
 */
export function tamEkranDestekli(): boolean {
  if (typeof document === 'undefined') return false;
  return document.fullscreenEnabled === true && typeof document.documentElement.requestFullscreen === 'function';
}

/** "Ana Ekrana Eklenmiş" (standalone) uygulama zaten çubuksuz açılır. */
export function ekranaEklenmisMi(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return !!nav.standalone || !!window.matchMedia?.('(display-mode: standalone)').matches;
}

/** Oyun zaten çubuksuz mu (Ana Ekrana Eklenmiş ya da şu an tam ekranda)? */
export function tamEkranMi(): boolean {
  if (typeof document === 'undefined') return false;
  return ekranaEklenmisMi() || !!document.fullscreenElement;
}

export function tamEkranDegistir(): void {
  try {
    if (document.fullscreenElement) void document.exitFullscreen?.().catch(() => undefined);
    else void document.documentElement.requestFullscreen?.().catch(() => undefined);
  } catch {
    /* tarayıcı izin vermediyse sessizce vazgeç */
  }
}

/** `destek`: düğme gösterilebilir mi; `acik`: şu an tam ekranda mı (fullscreenchange ile güncellenir). */
export function useTamEkran(): { destek: boolean; acik: boolean; degistir: () => void } {
  const [acik, setAcik] = useState(() => typeof document !== 'undefined' && !!document.fullscreenElement);
  useEffect(() => {
    const guncelle = () => setAcik(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', guncelle);
    return () => document.removeEventListener('fullscreenchange', guncelle);
  }, []);
  return { destek: tamEkranDestekli() && !ekranaEklenmisMi(), acik, degistir: tamEkranDegistir };
}
