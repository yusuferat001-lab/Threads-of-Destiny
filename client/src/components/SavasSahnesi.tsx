import { useCallback, useEffect, useRef, useState } from 'react';
import { useDil } from '../DilContext';
import { savasSesiCal } from '../ses';
import { SavasMotoru, type SavasEvresi, type SavasGirdisi } from '../sahne/savasMotoru';

const ADIM = 1 / 60;

const M = {
  ordun: { tr: 'Ordun', en: 'Your army' },
  gec: { tr: 'Geç', en: 'Skip' },
  sonuc: { tr: 'Sonucu gör', en: 'See the result' },
  hiz: { tr: 'Hız', en: 'Speed' },
  moral: { tr: 'moral', en: 'morale' },
  saldiri: { tr: 'Taktik: Saldırı', en: 'Tactic: Attack' },
  savunma: { tr: 'Taktik: Savunma', en: 'Tactic: Defence' },
  baskin: { tr: 'Baskın: Savunma', en: 'Ambush: Defence' },
  onc: { tr: 'Öncü', en: 'Vanguard' },
  yedek: { tr: 'Yedek', en: 'Reserve' },
};
const DUSMAN = {
  haydut: { tr: 'Haydutlar', en: 'Bandits' },
  sinir: { tr: 'Akıncılar', en: 'Raiders' },
  savas: { tr: 'Düşman ordusu', en: 'Enemy army' },
  sefer: { tr: 'Kale garnizonu', en: 'Garrison' },
};
type Metin = { tr: string; en: string };

/** O anki evrenin alt yazısı: tür, taktik ve sonuca göre değişir. */
function altYazi(g: SavasGirdisi, evre: SavasEvresi): Metin {
  const saldiri = g.inisiyatif === 'saldiri';
  if (evre === 'dizilis') {
    if (g.baskin) return { tr: 'Baskın! Erler silahına koşuyor!', en: 'Ambush! The men run to arms!' };
    if (g.tur === 'haydut') return { tr: 'Haydutlar göründü.', en: 'Bandits in sight.' };
    if (g.tur === 'sinir') return { tr: 'Sınırda iki taraf karşı karşıya.', en: 'Two sides face off on the border.' };
    if (g.tur === 'sefer') return { tr: 'Ordu surların önünde diziliyor.', en: 'The army forms up before the walls.' };
    return { tr: 'Ordular savaş düzeni alıyor.', en: 'The armies form their lines.' };
  }
  if (evre === 'yuruyus') {
    if (saldiri) return g.tur === 'sefer' ? { tr: 'Surlara hücum!', en: 'Storm the walls!' } : { tr: 'İleri! Ordun hücuma kalktı.', en: 'Forward! Your army charges.' };
    return { tr: 'Hattı tut! Düşman üstüne geliyor.', en: 'Hold the line! The enemy is coming.' };
  }
  if (evre === 'carpisma') return saldiri ? { tr: 'Düşman hattına yüklendiniz!', en: 'You slam into their line!' } : { tr: 'Saflar kapandı, hat direniyor!', en: 'Ranks closed, the line holds on!' };
  if (g.zafer) {
    if (g.tur === 'haydut') return { tr: 'Haydutlar dağıldı, kaçıyorlar!', en: 'The bandits scatter and run!' };
    if (g.tur === 'sinir') return { tr: 'Akıncılar sınırın ötesine kaçıyor!', en: 'The raiders flee across the border!' };
    if (g.tur === 'sefer') return { tr: 'Garnizon bozuldu, kale düşüyor!', en: 'The garrison breaks, the fort falls!' };
    return { tr: 'Düşman ordusu bozguna uğradı!', en: 'The enemy army is routed!' };
  }
  return saldiri ? { tr: 'Hücum kırıldı, erlerin geri kaçıyor!', en: 'The charge breaks, your men flee!' } : { tr: 'Hat yarıldı, erlerin kaçıyor!', en: 'The line is broken, your men flee!' };
}

/** Dünya ölçüsü: PC'de geniş yatay alan; dikey telefonda dar ve derin alan (küçültülmüş yatay sahne değil). */
function dunya(w: number, h: number, buyuk: boolean): [number, number] {
  const oran = w / Math.max(1, h);
  if (oran >= 1.15) {
    // Haydut ve sınır çatışmasında ordu küçük: kamera yakın durur.
    const W = Math.min(1250, (buyuk ? 540 : 450) * oran);
    return [Math.round(W), Math.round(W / oran)];
  }
  const W = oran < 0.7 ? (buyuk ? 440 : 400) : 620;
  return [W, Math.round(W / oran)];
}

/** Tam ekran savaş canlandırması; bitince ya da geçilince `onBitti` (sonuç ekranı açılır). */
export function SavasSahnesi({ girdi, sessiz, onBitti }: { girdi: SavasGirdisi; sessiz: boolean; onBitti: () => void }) {
  const { dil } = useDil();
  const tuval = useRef<HTMLCanvasElement>(null);
  const bizCubuk = useRef<HTMLElement>(null);
  const dusmanCubuk = useRef<HTMLElement>(null);
  const [evre, setEvre] = useState<SavasEvresi>('dizilis');
  const [hizli, setHizli] = useState(false);
  const hizRef = useRef(1);
  hizRef.current = hizli ? 2 : 1;
  const sessizRef = useRef(sessiz);
  sessizRef.current = sessiz;
  const bittiRef = useRef(onBitti);
  bittiRef.current = onBitti;
  const cikti = useRef(false);
  const cik = useCallback(() => {
    if (cikti.current) return;
    cikti.current = true;
    bittiRef.current();
  }, []);

  useEffect(() => {
    const el = tuval.current;
    const c = el?.getContext('2d');
    if (!el || !c) {
      cik();
      return;
    }
    cikti.current = false;
    let motor: SavasMotoru | null = null;
    let olcek = 1;
    let dpr = 1;
    let kare = 0;
    let onceki = performance.now();
    let birikim = 0;
    let bekle = 0;
    let evreOnce: SavasEvresi | null = null;

    const boyutla = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      const [W, H] = dunya(w, h, girdi.tur === 'savas' || girdi.tur === 'sefer');
      // Ekran dönerse sahne yeni ölçüde kurulup aynı ana kadar ilerletilir (benzetim tohumlu).
      if (!motor || motor.W !== W || motor.H !== H) {
        const t = motor?.t ?? 0;
        motor = new SavasMotoru(girdi, W, H);
        while (motor.t < t) motor.adim(ADIM);
        motor.onSes = (s) => savasSesiCal(s, sessizRef.current);
      }
      olcek = (w * dpr) / motor.W;
    };
    boyutla();
    const ro = new ResizeObserver(boyutla);
    ro.observe(el);

    const dongu = (simdi: number) => {
      kare = requestAnimationFrame(dongu);
      const dt = Math.min(0.1, (simdi - onceki) / 1000);
      onceki = simdi;
      if (!motor) return;
      birikim += dt * hizRef.current;
      while (birikim >= ADIM) {
        motor.adim(ADIM);
        birikim -= ADIM;
      }
      c.setTransform(olcek, 0, 0, olcek, 0, 0);
      motor.ciz(c, olcek);
      if (bizCubuk.current) bizCubuk.current.style.transform = `scaleX(${motor.moral(0)})`;
      if (dusmanCubuk.current) dusmanCubuk.current.style.transform = `scaleX(${motor.moral(1)})`;
      if (motor.evre !== evreOnce) {
        evreOnce = motor.evre;
        setEvre(motor.evre);
      }
      if (motor.bitti) {
        bekle += dt;
        if (bekle > 1.2) cik();
      }
    };
    kare = requestAnimationFrame(dongu);
    return () => {
      cancelAnimationFrame(kare);
      ro.disconnect();
    };
  }, [girdi, cik]);

  // ESC / Enter / Boşluk: sahneyi geç.
  useEffect(() => {
    const tus = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' && e.key !== 'Enter' && e.key !== ' ') return;
      if (e.key !== 'Escape' && e.target instanceof HTMLElement && e.target.closest('button')) return;
      e.preventDefault();
      cik();
    };
    window.addEventListener('keydown', tus);
    return () => window.removeEventListener('keydown', tus);
  }, [cik]);

  const sonda = evre === 'bozgun' || evre === 'son';
  const taktik = girdi.baskin ? M.baskin : girdi.inisiyatif === 'saldiri' ? M.saldiri : M.savunma;
  const rol = girdi.rol === 'onc' ? M.onc : girdi.rol === 'yedek' ? M.yedek : null;
  return (
    <div className="savas-sahne" role="dialog" aria-modal="true" aria-label={taktik[dil]}>
      <canvas ref={tuval} className="savas-sahne-tuval" aria-hidden="true" />
      <div className="savas-sahne-ust" aria-hidden="true">
        <div className="savas-sahne-taraf">
          <b>{M.ordun[dil]}</b>
          <span className="savas-sahne-cubuk biz"><i ref={bizCubuk} /></span>
          <small>{M.moral[dil]}</small>
        </div>
        <span className="savas-sahne-taktik">
          {girdi.inisiyatif === 'saldiri' ? '⚔️' : '🛡️'} {taktik[dil]}
          {rol && ` · ${rol[dil]}`}
        </span>
        <div className="savas-sahne-taraf dusman">
          <b>{DUSMAN[girdi.tur][dil]}</b>
          <span className="savas-sahne-cubuk"><i ref={dusmanCubuk} /></span>
          <small>{M.moral[dil]}</small>
        </div>
      </div>
      <div className="savas-sahne-alt">
        <p key={`${evre === 'son' ? 'bozgun' : evre}`} className="savas-sahne-yazi" role="status">{altYazi(girdi, evre)[dil]}</p>
        <div className="savas-sahne-dugmeler">
          {!sonda && (
            <button type="button" className="savas-sahne-hiz" aria-pressed={hizli} onClick={() => setHizli((x) => !x)}>
              {M.hiz[dil]} {hizli ? '2×' : '1×'}
            </button>
          )}
          <button type="button" className="savas-sahne-gec" onClick={cik}>
            {sonda ? M.sonuc[dil] : M.gec[dil]} ›
          </button>
        </div>
      </div>
    </div>
  );
}
