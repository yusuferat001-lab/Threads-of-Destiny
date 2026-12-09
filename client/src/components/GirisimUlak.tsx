import { useEffect, useState } from 'react';
import type { GirisimUlakGorunumu } from '../types';
import { girisimGetir } from '../api';
import { useDil } from '../DilContext';
import { formatPara } from '../format';
import { KararKatman, KararOnay, KararSatiri } from './KararKabuk';

const M = {
  baslik: { tr: 'Mühürlü Haber', en: 'A Sealed Message' },
  alt: {
    tr: 'Girişiminle ilgili acil bir haber geldi. Karar vermeden oyun devam etmez.',
    en: 'Urgent news about your venture has arrived. The game waits until you decide.',
  },
  sec: { tr: 'Bir yol seç.', en: 'Pick a course.' },
  onayla: { tr: 'Kararı onayla', en: 'Confirm decision' },
  yukleniyor: { tr: 'Yükleniyor…', en: 'Loading…' },
  basari: { tr: 'başarı', en: 'success' },
  kar: { tr: 'kâr', en: 'profit' },
  bedava: { tr: 'bedava', en: 'free' },
  yetmez: { tr: 'Paran yetmiyor.', en: 'Not enough money.' },
  asama: { tr: 'Aşama', en: 'Stage' },
};

/** Kapatılamaz karar penceresi: girişim sürerken çıkan ulak (aşamaya bağlı haber). Şıklar başarı şansını değiştirir. */
export function GirisimUlak({ stateId, para, paraBirimi, yukleniyor, onSec }: { stateId: string; para: number; paraBirimi: string; yukleniyor: boolean; onSec: (sik: number) => void }) {
  const { dil } = useDil();
  const [ulak, setUlak] = useState<GirisimUlakGorunumu | null | undefined>(undefined);
  const [secim, setSecim] = useState<number | null>(null);
  useEffect(() => {
    let iptal = false;
    setUlak(undefined);
    setSecim(null);
    girisimGetir(stateId)
      .then((e) => {
        if (!iptal) setUlak(e.aktif?.ulak ?? null);
      })
      .catch(() => {
        if (!iptal) setUlak(null);
      });
    return () => {
      iptal = true;
    };
  }, [stateId]);

  if (ulak === undefined) {
    return <KararKatman simge="✉️" baslik={M.baslik[dil]} alt={M.yukleniyor[dil]}><div /></KararKatman>;
  }
  if (!ulak) return null;
  return (
    <KararKatman simge={ulak.ikon} baslik={M.baslik[dil]} alt={M.alt[dil]}>
      {ulak.asama && (
        <p className="kk-alt">
          {M.asama[dil]} {ulak.asama.no}/{ulak.asama.toplam}: {ulak.asama.ad}
        </p>
      )}
      <p className="kk-alt">{ulak.metin}</p>
      <div className="kk-liste kk-secimler">
        {ulak.siklar.map((s) => {
          const yetmez = s.maliyet > para;
          return (
            <KararSatiri
              key={s.no}
              kol={s.basari > 0 ? 'sadik' : s.basari < 0 ? 'sert' : 'evrensel'}
              simge={s.basari > 0 ? '🛡️' : s.basari < 0 ? '🎲' : '⚖️'}
              ad={s.metin}
              cipler={
                <>
                  <span className={`kk-cip ${s.basari >= 0 ? 's-arti' : 's-eksi'}`}>
                    {s.basari > 0 ? '+' : ''}
                    {s.basari} {M.basari[dil]}
                  </span>
                  {s.kar_yuzde !== 0 && (
                    <span className={`kk-cip ${s.kar_yuzde > 0 ? 's-arti' : 's-eksi'}`}>
                      {s.kar_yuzde > 0 ? '+' : ''}
                      {s.kar_yuzde}% {M.kar[dil]}
                    </span>
                  )}
                  <span className="kk-cip s-gider">{s.maliyet > 0 ? `${formatPara(s.maliyet)} ${paraBirimi}` : M.bedava[dil]}</span>
                </>
              }
              detay={yetmez ? M.yetmez[dil] : undefined}
              secili={secim === s.no}
              disabled={yukleniyor || yetmez}
              onClick={() => setSecim(s.no)}
            />
          );
        })}
      </div>
      <KararOnay not={secim === null ? M.sec[dil] : ''} etiket={M.onayla[dil]} disabled={yukleniyor || secim === null} onClick={() => secim !== null && onSec(secim)} />
    </KararKatman>
  );
}
