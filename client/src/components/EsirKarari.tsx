import { useState } from 'react';
import { useDil } from '../DilContext';
import { KararKatman, KararOnay, KararSatiri } from './KararKabuk';

export type EsirKarar = 'sat' | 'idam' | 'katil';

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
      detay: { tr: 'Esirler pazarda satılır; gelir yıl sonunda kazancına girer ve vergilenir. Vicdanın biraz ağırlaşır.', en: 'They are sold at market; the income joins your yearly earnings and is taxed. Your conscience weighs a little.' },
    },
    {
      id: 'idam' as EsirKarar,
      simge: '⚔️',
      ad: { tr: 'İdam et', en: 'Execute them' },
      detay: { tr: 'Korku ve şöhret kazanırsın, ordu moral bulur; ama ahlakın ve huzurun ağır darbe alır. Para gelmez.', en: 'You gain fame and the army takes heart, but your morals and peace of mind suffer heavily. No income.' },
    },
    {
      id: 'katil' as EsirKarar,
      simge: '🛡️',
      ad: { tr: 'Orduya kat', en: 'Enlist them' },
      detay: { tr: 'Esirler orta eğitimli, düşük kaliteli er olarak saflara katılır; komuta sınırına sığmayanlar satılır. Ordunun morali düşer.', en: 'They join as moderately trained, low-quality soldiers; those beyond your command limit are sold. Army morale drops.' },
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
