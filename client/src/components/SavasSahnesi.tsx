import { useCallback, useEffect, useRef, useState } from 'react';
import { useDil } from '../DilContext';
import { savasSesiCal } from '../ses';
import { SavasMotoru, type SahneSonucu, type SavasEvresi, type SavasGirdisi } from '../sahne/savasMotoru';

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

/** O anki evrenin alt yazısı: tür, taktik, düzen ve sonuca göre değişir. */
function altYazi(g: SavasGirdisi, evre: SavasEvresi, secim: number | null, sonuc: SahneSonucu | null, yolda: boolean): Metin {
  const saldiri = g.inisiyatif === 'saldiri';
  if (evre === 'uyku') return { tr: 'Gece yarısı, ordugâh uykuda…', en: 'Midnight. The camp is asleep…' };
  if (evre === 'dizilis') {
    if (yolda) return { tr: 'Kolun gece yolunda, meşaleler yanıyor.', en: 'Your column marches by night, torches lit.' };
    if (g.tur === 'haydut') return { tr: 'Haydutlar göründü.', en: 'Bandits in sight.' };
    if (g.tur === 'sinir') return { tr: 'Sınırda iki ordu karşı karşıya.', en: 'Two armies face off on the border.' };
    if (g.tur === 'sefer') return { tr: 'Ordu surların önünde diziliyor.', en: 'The army forms up before the walls.' };
    return { tr: 'Ordular savaş düzeni alıyor.', en: 'The armies form their lines.' };
  }
  if (evre === 'tahrik') {
    return saldiri && g.an?.id !== 'kiskirtma'
      ? { tr: 'Birkaç erin öne çıkıp düşmanı kışkırtıyor.', en: 'A few of your men step out to bait the enemy.' }
      : { tr: 'Karşıdan birkaç kişi öne çıkıp naralar atıyor.', en: 'A few of them step out, shouting taunts.' };
  }
  if (evre === 'yuruyus') {
    if (g.baskin) return { tr: 'Baskın! Erler silahına koşuyor!', en: 'Ambush! The men run to arms!' };
    if (g.tur === 'sinir') return { tr: 'Öncüler birbirine giriyor!', en: 'The skirmishers clash!' };
    if (saldiri) return g.tur === 'sefer' ? { tr: 'Surlara hücum!', en: 'Storm the walls!' } : { tr: 'İleri! Ordun hücuma kalktı.', en: 'Forward! Your army charges.' };
    return { tr: 'Hattı tut! Düşman üstüne geliyor.', en: 'Hold the line! The enemy is coming.' };
  }
  if (evre === 'an' && g.an) return g.an.baslik;
  if (evre === 'hamle' && g.an && secim !== null) return { tr: `Emir verildi: ${g.an.secenekler[secim].tr}!`, en: `Orders given: ${g.an.secenekler[secim].en}!` };
  if (evre === 'carpisma') {
    if (sonuc?.anDogru !== undefined) return sonuc.anDogru ? { tr: 'Yerinde karar! Erlerin coştu.', en: 'A sound call! Your men surge.' } : { tr: 'Yanlış hamle! Erlerin bocalıyor.', en: 'A poor call! Your men waver.' };
    return saldiri ? { tr: 'Düşman hattına yüklendiniz!', en: 'You slam into their line!' } : { tr: 'Saflar kapandı, hat direniyor!', en: 'Ranks closed, the line holds on!' };
  }
  if (sonuc?.zafer) {
    if (g.tur === 'haydut') return { tr: 'Haydutlar dağıldı, kaçıyorlar!', en: 'The bandits scatter and run!' };
    if (g.tur === 'sinir') return { tr: 'Akıncılar sınırın ötesine çekiliyor!', en: 'The raiders pull back across the border!' };
    if (g.tur === 'sefer') return { tr: 'Garnizon bozuldu, kale düşüyor!', en: 'The garrison breaks, the fort falls!' };
    return { tr: 'Düşman ordusu bozguna uğradı!', en: 'The enemy army is routed!' };
  }
  if (g.tur === 'sinir') return { tr: 'Öncülerin bozuldu, ordun geri çekiliyor!', en: 'Your skirmishers broke, the army pulls back!' };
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

/** Zaman durduğunda çıkan pencere: ne oldu, ipucu ve iki emir. */
function AnPenceresi({ an, bekliyor, ustte, onSec }: { an: NonNullable<SavasGirdisi['an']>; bekliyor: boolean; ustte?: boolean; onSec: (i: number) => void }) {
  const { dil } = useDil();
  // "Geç"e çift dokunuş yanlışlıkla emir vermesin.
  const [hazir, setHazir] = useState(false);
  useEffect(() => {
    const z = setTimeout(() => setHazir(true), 450);
    return () => clearTimeout(z);
  }, []);
  return (
    <div className={`savas-an${ustte ? ' savas-an-ust' : ''}`} role="group" aria-label={an.baslik[dil]}>
      <h2 role="alert">⚠️ {an.baslik[dil]}</h2>
      <p>{an.ipucu[dil]}</p>
      <div className="savas-an-secenekler">
        {an.secenekler.map((s, i) => (
          <button key={s.tr} type="button" disabled={!hazir || bekliyor} onClick={() => onSec(i)}>
            {s[dil]}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Tam ekran savaş. `onAn` verilirse savaş ortada durur, seçim oraya gönderilir ve dönen sonuç oynar (null = hata, sahne kapanır);
 * verilmezse sonuç `girdi.sonuc`tan bilinir (sefer, tekrar izleme). `goster` kapalıysa yalnız seçim penceresi çıkar.
 */
export function SavasSahnesi({ girdi, sessiz, goster = true, onAn, onBitti }: {
  girdi: SavasGirdisi;
  sessiz: boolean;
  goster?: boolean;
  onAn?: (an: number) => Promise<SahneSonucu | null>;
  onBitti: () => void;
}) {
  const { dil } = useDil();
  const tuval = useRef<HTMLCanvasElement>(null);
  const bizCubuk = useRef<HTMLElement>(null);
  const dusmanCubuk = useRef<HTMLElement>(null);
  const motorRef = useRef<SavasMotoru | null>(null);
  const [evre, setEvre] = useState<SavasEvresi>('dizilis');
  const [hizli, setHizli] = useState(false);
  const [secim, setSecim] = useState<number | null>(null);
  const [sonuc, setSonuc] = useState<SahneSonucu | null>(onAn ? null : girdi.sonuc ?? null);
  const hizRef = useRef(1);
  hizRef.current = hizli ? 2 : 1;
  const sessizRef = useRef(sessiz);
  sessizRef.current = sessiz;
  const bittiRef = useRef(onBitti);
  bittiRef.current = onBitti;
  const cikti = useRef(false);
  /** Ekran dönünce sahneyi aynı ana getirmek için: verilen seçim, sonuç ve sonucun geldiği an. */
  const kayit = useRef<{ secim: number | null; sonuc: SahneSonucu | null; sonucT: number }>({ secim: null, sonuc: null, sonucT: 0 });
  const cik = useCallback(() => {
    if (cikti.current) return;
    cikti.current = true;
    bittiRef.current();
  }, []);
  const gecIste = useRef(false);

  const secildi = async (i: number) => {
    if (!onAn || kayit.current.secim !== null) return;
    kayit.current.secim = i;
    setSecim(i);
    motorRef.current?.anSec(i);
    const s = await onAn(i);
    if (!s || !goster || gecIste.current) {
      cik();
      return;
    }
    kayit.current.sonuc = s;
    kayit.current.sonucT = motorRef.current?.t ?? 0;
    setSonuc(s);
    motorRef.current?.sonucVer(s);
  };

  /** Geç: karar henüz verilmediyse karar anına sarar, verildiyse sonuca geçer. */
  const gec = useCallback(() => {
    const m = motorRef.current;
    if (m?.anBekliyor && onAn) return;
    if (onAn && m && !m.anGecti) m.sar();
    else if (onAn && !kayit.current.sonuc) gecIste.current = true;
    else cik();
  }, [cik, onAn]);

  useEffect(() => {
    if (!goster) return;
    const el = tuval.current;
    const c = el?.getContext('2d');
    if (!el || !c) return;
    cikti.current = false;
    let olcek = 1;
    let dpr = 1;
    let kare = 0;
    let onceki = performance.now();
    let birikim = 0;
    let bekle = 0;
    let durus = 0;
    let evreOnce: SavasEvresi | null = null;

    const boyutla = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      const [W, H] = dunya(w, h, girdi.tur === 'savas' || girdi.tur === 'sefer');
      const eski = motorRef.current;
      // Ekran dönerse sahne yeni ölçüde kurulup aynı ana kadar ilerletilir (benzetim tohumlu).
      if (!eski || eski.W !== W || eski.H !== H) {
        const motor = new SavasMotoru(girdi, W, H);
        const { secim: s, sonuc: so, sonucT } = kayit.current;
        while (eski && (motor.t < eski.t || (eski.anBekliyor && !motor.anBekliyor)) && !motor.bitti) {
          motor.adim(ADIM);
          if (motor.anBekliyor) {
            if (s === null) break;
            motor.anSec(s);
          }
          if (so && motor.t >= sonucT) motor.sonucVer(so);
        }
        motor.onSes = (x) => savasSesiCal(x, sessizRef.current);
        motorRef.current = motor;
      }
      olcek = (w * dpr) / motorRef.current!.W;
    };
    motorRef.current = null;
    boyutla();
    const ro = new ResizeObserver(boyutla);
    ro.observe(el);

    const dongu = (simdi: number) => {
      kare = requestAnimationFrame(dongu);
      const dt = Math.min(0.1, (simdi - onceki) / 1000);
      onceki = simdi;
      const motor = motorRef.current;
      if (!motor) return;
      birikim += dt * hizRef.current;
      while (birikim >= ADIM) {
        motor.adim(ADIM);
        birikim -= ADIM;
      }
      // Tekrar izleme: durak kısa sürer, verilmiş emir kendiliğinden uygulanır.
      if (motor.anBekliyor && !onAn && girdi.sonuc) {
        durus += dt;
        if (durus > 1.6) {
          kayit.current = { secim: girdi.anSecim ?? 0, sonuc: girdi.sonuc, sonucT: motor.t };
          setSecim(girdi.anSecim ?? 0);
          motor.anSec(girdi.anSecim ?? 0);
          motor.sonucVer(girdi.sonuc);
        }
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
  }, [girdi, goster, cik]); // eslint-disable-line react-hooks/exhaustive-deps

  // ESC / Enter / Boşluk: sahneyi geç.
  useEffect(() => {
    const tus = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' && e.key !== 'Enter' && e.key !== ' ') return;
      if (e.key !== 'Escape' && e.target instanceof HTMLElement && e.target.closest('button')) return;
      e.preventDefault();
      if (goster) gec();
    };
    window.addEventListener('keydown', tus);
    return () => window.removeEventListener('keydown', tus);
  }, [gec, goster]);

  const taktik = girdi.baskin ? M.baskin : girdi.inisiyatif === 'saldiri' ? M.saldiri : M.savunma;
  if (!goster) {
    return (
      <div className="savas-sahne savas-sahne-sade" role="dialog" aria-modal="true" aria-label={taktik[dil]}>
        {girdi.an && <AnPenceresi an={girdi.an} bekliyor={secim !== null} onSec={secildi} />}
      </div>
    );
  }
  const sonda = evre === 'bozgun' || evre === 'son';
  const soruluyor = evre === 'an' && !!girdi.an && !!onAn && secim === null;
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
      {soruluyor && <AnPenceresi an={girdi.an!} bekliyor={false} ustte={!!motorRef.current?.anAltta} onSec={secildi} />}
      {!soruluyor && <div className="savas-sahne-alt">
        <p key={`${evre === 'son' ? 'bozgun' : evre}`} className="savas-sahne-yazi" role="status">{altYazi(girdi, evre, secim, sonuc, !!motorRef.current?.yolda)[dil]}</p>
        <div className="savas-sahne-dugmeler">
          {!sonda && (
            <button type="button" className="savas-sahne-hiz" aria-pressed={hizli} onClick={() => setHizli((x) => !x)}>
              {M.hiz[dil]} {hizli ? '2×' : '1×'}
            </button>
          )}
          <button type="button" className="savas-sahne-gec" onClick={gec}>
            {sonda ? M.sonuc[dil] : M.gec[dil]} ›
          </button>
        </div>
      </div>}
    </div>
  );
}
