import { useState } from 'react';
import { useDil } from '../DilContext';
import { KararKatman, KararOnay, KararSatiri } from './KararKabuk';

export type EsirKarar = 'sat' | 'katil';

const M = {
  baslik: { tr: 'Esirlerin Kaderi', en: 'Fate of the Prisoners' },
  alt: {
    tr: 'Savaş kazanıldı; ordunun eline esirler düştü. Kaderlerini belirlemeden oyun devam etmez.',
    en: 'The war is won and prisoners are in your hands. The game waits until you decide their fate.',
  },
  esirSayisi: { tr: 'Esir', en: 'Prisoners' },
  sec: { tr: 'Bir karar seç.', en: 'Pick a decision.' },
  onayla: { tr: 'Kararı onayla', en: 'Confirm decision' },
  secenekler: [
    {
      id: 'sat' as EsirKarar,
      simge: '⛓️',
      ad: { tr: 'Köle olarak sat', en: 'Sell them' },
      detay: { tr: 'Esirlerin hepsi pazarda satılır; gelir yıl sonunda kazancına girer ve vergilenir. Vicdanın biraz ağırlaşır.', en: 'All of them are sold at market; the income joins your yearly earnings and is taxed. Your conscience weighs a little.' },
    },
    {
      id: 'katil' as EsirKarar,
      simge: '🛡️',
      ad: { tr: 'Orduya kat', en: 'Enlist them' },
      detay: { tr: 'Esirlerin hepsi eğitimli ama düşük kaliteli er olarak saflara katılır; kışla dar kalırsa fazlası masraf yapar. Ordunun morali düşer.', en: 'All of them join as trained but poorly equipped soldiers; if barracks are tight the surplus costs extra. Army morale drops.' },
    },
  ],
};

/** Kapatılamaz karar penceresi: büyük savaş zaferi sonrası esirlerin kaderi (Sat / İdam / Orduya kat). */
export function EsirKarari({ esir, yukleniyor, onSec }: { esir: number; yukleniyor: boolean; onSec: (k: EsirKarar) => void }) {
  const { dil } = useDil();
  const [secim, setSecim] = useState<EsirKarar | null>(null);
  return (
    <KararKatman simge="⛓️" baslik={M.baslik[dil]} alt={M.alt[dil]} rozet={`${M.esirSayisi[dil]}: ${esir}`}>
      <div className="kk-liste kk-secimler">
        {M.secenekler.map((o) => (
          <KararSatiri
            key={o.id}
            simge={o.simge}
            ad={o.ad[dil]}
            detay={o.detay[dil]}
            secili={secim === o.id}
            disabled={yukleniyor}
            onClick={() => setSecim(o.id)}
          />
        ))}
      </div>
      <KararOnay
        not={secim ? '' : M.sec[dil]}
        etiket={M.onayla[dil]}
        disabled={yukleniyor || !secim}
        onClick={() => secim && onSec(secim)}
      />
    </KararKatman>
  );
}
