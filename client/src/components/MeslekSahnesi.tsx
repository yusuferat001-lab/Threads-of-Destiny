import { useEffect, useRef } from 'react';
import { MeslekMotoru, type MeslekGirdisi } from '../sahne/meslekSahneleri';

/** Ana ekranın ortasındaki canlı meslek sahnesi (dükkân, atölye, ibadethane, ordugâh); salt görsel. */
export function MeslekSahnesi({ girdi }: { girdi: MeslekGirdisi }) {
  const tuval = useRef<HTMLCanvasElement>(null);
  const anahtar = JSON.stringify(girdi);
  useEffect(() => {
    const el = tuval.current;
    const c = el?.getContext('2d');
    if (!el || !c) return;
    const g = JSON.parse(anahtar) as MeslekGirdisi;
    let motor: MeslekMotoru | null = null;
    let olcek = 1;
    let kare = 0;
    let onceki = 0;
    const boyutla = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      // Çok alçak alanda (yan yatmış telefon, uzun haber şeridi) sahne çizilmez.
      if (h < 110 || w < 200) {
        motor = null;
        el.width = el.width || 1;
        return;
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      const o = Math.min(h / 175, w / 330, 2.1);
      olcek = o * dpr;
      motor = new MeslekMotoru(g, w / o, h / o);
    };
    boyutla();
    const ro = new ResizeObserver(boyutla);
    ro.observe(el);
    const dongu = (simdi: number) => {
      kare = requestAnimationFrame(dongu);
      // Arka plan süsü: ~30 kare/sn yeter, telefon pilini yormaz.
      if (simdi - onceki < 30 || !motor) return;
      const dt = Math.min(0.06, (simdi - onceki) / 1000);
      onceki = simdi;
      motor.adim(dt);
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, el.width, el.height);
      c.setTransform(olcek, 0, 0, olcek, 0, 0);
      motor.ciz(c);
    };
    kare = requestAnimationFrame(dongu);
    return () => {
      cancelAnimationFrame(kare);
      ro.disconnect();
    };
  }, [anahtar]);
  return <canvas ref={tuval} className="meslek-sahne" data-meslek={girdi.meslek} aria-hidden="true" />;
}
