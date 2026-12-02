/**
 * Şehir penceresi (§55, docs/referans/16-politika-bina-aile.md): aktif politikalar, şehir binaları, Saray Nüfuzu,
 * gündemdeki yasa ve süren inşaat; rütbe ≥ 3 ise yılda bir kulis/baskı. `/acilirekranred` şablonu: bordo sahne + koyu panel,
 * kahveli latte (krem) satırlar. Kesin süre/şans sayısı gösterilmez: tahmini aralık ve nitel etiket.
 */
import { useState } from 'react';
import { useDil } from '../DilContext';
import { KararKatman, KararOnay, KararSatiri } from './KararKabuk';
import { BilgiNotu } from './BilgiNotu';
import type { SehirEtkisi, SehirGorunumu, SehirHedef, SehirKanal, SehirMudahaleSonucu } from '../types';

const M = {
  baslik: { tr: 'Şehir', en: 'City' },
  alt: { tr: 'Şehrin yasaları ve yapıları; senin saraydaki sözün.', en: "The city's laws and buildings; your word at court." },
  nufuz: { tr: 'Saray Nüfuzu', en: 'Court Influence' },
  nufuzBilgi: {
    tr: 'Saraydaki sözün geçtikçe kulislerin daha çok işe yarar. Hükümdarla ilgilenmek (bağış, hizmet, yağcılık) nüfuzunu artırır; zamanla ve hükümdar değişince azalır.',
    en: 'The more weight your word carries at court, the better your lobbying works. Dealing with the ruler (gifts, service, flattery) raises it; it fades with time and when the ruler changes.',
  },
  yasalar: { tr: 'Yürürlükteki yasalar', en: 'Laws in force' },
  yasaYok: { tr: 'Şu an yürürlükte bir yasa yok.', en: 'No laws are in force right now.' },
  binalar: { tr: 'Şehir yapıları', en: 'City buildings' },
  binaYok: { tr: 'Şehirde henüz önemli bir yapı yok.', en: 'The city has no notable building yet.' },
  seviye: { tr: 'Seviye', en: 'Level' },
  insaat: { tr: 'Süren inşaat', en: 'Construction' },
  yaklasik: { tr: 'yaklaşık {0}–{1} yıl', en: 'about {0}–{1} years' },
  yukselt: { tr: 'yükseltiliyor', en: 'being upgraded' },
  gundem: { tr: 'Sarayın gündemi', en: "The court's agenda" },
  yasaTeklif: { tr: 'Yeni yasa oylanıyor', en: 'A new law is being voted' },
  kaldirma: { tr: 'Kaldırma oylaması', en: 'Repeal vote' },
  karar: { tr: 'Karar: {0} yıl sonra', en: 'Decision in {0} years' },
  kararBu: { tr: 'Karar bu yıl', en: 'Decision this year' },
  sans: { dusuk: { tr: 'Geçme şansı düşük', en: 'Unlikely to pass' }, orta: { tr: 'Geçme şansı belirsiz', en: 'Could go either way' }, yuksek: { tr: 'Geçme şansı yüksek', en: 'Likely to pass' } },
  mudahale: { tr: 'Kulis ve baskı', en: 'Lobbying' },
  kilit: {
    rutbe: { tr: 'Şehir işlerine karışmak için daha yüksek bir rütbe gerekir.', en: 'You need a higher rank to meddle in city affairs.' },
    yil: { tr: 'Bu yıl zaten bir girişimde bulundun.', en: 'You have already made a move this year.' },
    yok: { tr: 'Şu an müdahale edilecek bir şey yok.', en: 'There is nothing to act on right now.' },
  },
  eylem: {
    destekle: { tr: 'Destekle', en: 'Back it' },
    engelle: { tr: 'Engelle', en: 'Block it' },
    hizlandir: { tr: 'Hızlandır', en: 'Speed up' },
    yavaslat: { tr: 'Yavaşlat', en: 'Slow down' },
  },
  kademe: { 1: { tr: 'Az', en: 'Small' }, 2: { tr: 'Orta', en: 'Medium' }, 3: { tr: 'Çok', en: 'Large' } },
  not: { tr: 'Bir eylem ve bütçe seç.', en: 'Pick an action and a budget.' },
  onayla: { tr: 'Uygula', en: 'Apply' },
  kapat: { tr: 'Kapat', en: 'Close' },
  etkiYok: { tr: 'Mesleğini doğrudan etkilemiyor.', en: 'Does not directly affect your profession.' },
  etkiOzet: { tr: 'Şehrin sana etkisi', en: "The city's effect on you" },
  yukleniyor: { tr: 'Yükleniyor…', en: 'Loading…' },
  yeni: { tr: 'Yeni', en: 'New' },
};

const KANAL: Record<SehirKanal, { tr: string; en: string; iyiArtis: boolean }> = {
  gelir: { tr: 'Gelir', en: 'Income', iyiArtis: true },
  gider: { tr: 'Yaşam gideri', en: 'Living costs', iyiArtis: false },
  vergi: { tr: 'Vergi', en: 'Tax', iyiArtis: false },
  suc: { tr: 'Suç', en: 'Crime', iyiArtis: false },
  mutluluk: { tr: 'Mutluluk', en: 'Happiness', iyiArtis: true },
  saglik: { tr: 'Sağlık', en: 'Health', iyiArtis: true },
  veba: { tr: 'Veba riski', en: 'Plague risk', iyiArtis: false },
};

const MESLEK_HEDEFI: Record<string, SehirHedef> = { Asker: 'savas', Tüccar: 'ticaret', 'Din Adamı': 'din', Zanaatkâr: 'zanaat' };

const doldur = (s: string, ...a: (string | number)[]) => a.reduce<string>((r, v, i) => r.replace(`{${i}}`, String(v)), s);

type Eylem = { tur: 'politika'; eylem: 'destekle' | 'engelle' } | { tur: 'bina'; eylem: 'hizlandir' | 'yavaslat' };

export function SehirPenceresi({
  gorunum,
  meslek,
  paraBirimi,
  yukleniyor,
  mesaj,
  onMudahale,
  onKapat,
}: {
  gorunum: SehirGorunumu | null;
  meslek: string;
  paraBirimi: string;
  yukleniyor: boolean;
  mesaj: string | null;
  onMudahale: (e: Eylem, kademe: number) => Promise<SehirMudahaleSonucu | void>;
  onKapat: () => void;
}) {
  const { dil } = useDil();
  const [eylem, setEylem] = useState<Eylem | null>(null);
  const [kademe, setKademe] = useState<number | null>(null);
  const hedef = MESLEK_HEDEFI[meslek];

  if (!gorunum) {
    return (
      <KararKatman simge="🏛️" baslik={M.baslik[dil]} alt={M.yukleniyor[dil]} onKapat={onKapat}>
        <div className="kk-liste kk-kucuk" />
      </KararKatman>
    );
  }

  // Yalnız oyuncuya uygulanan etkiler (herkes + kendi mesleği) çip olarak gösterilir.
  const cipler = (etkiler: SehirEtkisi[]) => {
    const uygun = etkiler.filter((e) => e.hedef === 'herkes' || e.hedef === hedef);
    if (uygun.length === 0) return undefined;
    return uygun.map((e) => {
      const iyi = KANAL[e.kanal].iyiArtis ? e.yuzde > 0 : e.yuzde < 0;
      return (
        <span key={`${e.kanal}${e.hedef}`} className={`kk-cip ${iyi ? 's-arti' : 's-eksi'}`}>
          {KANAL[e.kanal][dil]} {e.yuzde > 0 ? '+' : '−'}
          {dil === 'en' ? '' : '%'}
          {Math.abs(e.yuzde)}
          {dil === 'en' ? '%' : ''}
        </span>
      );
    });
  };
  const etkiYok = (etkiler: SehirEtkisi[]) => (cipler(etkiler) ? undefined : M.etkiYok[dil]);

  const g = gorunum.gundem;
  const p = gorunum.bina_proje;
  const m = gorunum.mudahale;
  const politikaMod = eylem?.tur === 'politika';
  const kilit = eylem ? (politikaMod ? m.kilit_politika : m.kilit_bina) : null;
  const kademeMaliyeti = (k: number) => {
    const x = m.kademeler.find((q) => q.kademe === k);
    return x ? (politikaMod ? x.politika_maliyeti : x.bina_maliyeti) : 0;
  };
  const kademeVar = (k: number) => !!m.kademeler.find((q) => q.kademe === k);

  const eylemler: { e: Eylem; goster: boolean }[] = [
    { e: { tur: 'politika', eylem: 'destekle' }, goster: !!g },
    { e: { tur: 'politika', eylem: 'engelle' }, goster: !!g },
    { e: { tur: 'bina', eylem: 'hizlandir' }, goster: !!p },
    { e: { tur: 'bina', eylem: 'yavaslat' }, goster: !!p },
  ];
  const seciliEylemler = eylemler.filter((x) => x.goster);
  const ayniEylem = (a: Eylem | null, b: Eylem) => !!a && a.tur === b.tur && a.eylem === b.eylem;
  const genelKilit = m.kilit_politika === 'rutbe' ? 'rutbe' : m.kilit_politika === 'yil' || m.kilit_bina === 'yil' ? 'yil' : null;

  const uygula = async () => {
    if (!eylem || kademe == null || kilit) return;
    await onMudahale(eylem, kademe);
    setEylem(null);
    setKademe(null);
  };

  return (
    <KararKatman simge="🏛️" baslik={M.baslik[dil]} alt={M.alt[dil]} rozet={`${M.nufuz[dil]} ${gorunum.saray_nufuzu}/100`} genis onKapat={onKapat}>
      <div className="kk-bolum">
        <h3>
          {M.nufuz[dil]} <BilgiNotu metin={M.nufuzBilgi[dil]} />
        </h3>
        {gorunum.etki_ozeti.length > 0 && (
          <p className="kk-bolum-alt">
            {M.etkiOzet[dil]}:{' '}
            {gorunum.etki_ozeti.map((e) => `${KANAL[e.kanal][dil]} ${e.yuzde > 0 ? '+' : '−'}${Math.abs(e.yuzde)}%`).join(' · ')}
          </p>
        )}
      </div>

      <div className="kk-bolum">
        <h3>
          {M.yasalar[dil]} ({gorunum.politikalar.length}/{gorunum.maks_politika})
        </h3>
        <div className="kk-liste kk-kucuk">
          {gorunum.politikalar.length === 0 && <KararSatiri simge="📜" ad={M.yasaYok[dil]} />}
          {gorunum.politikalar.map((x) => (
            <KararSatiri key={x.id} simge={x.absurt ? '🎭' : '📜'} ad={x.ad} cipler={cipler(x.etkiler)} detay={etkiYok(x.etkiler) ?? x.aciklama} />
          ))}
        </div>
      </div>

      <div className="kk-bolum">
        <h3>
          {M.binalar[dil]} ({gorunum.binalar.length}/{gorunum.maks_bina})
        </h3>
        <div className="kk-liste kk-kucuk">
          {gorunum.binalar.length === 0 && <KararSatiri simge="🏛️" ad={M.binaYok[dil]} />}
          {gorunum.binalar.map((x) => (
            <KararSatiri key={x.id} simge="🏛️" dal={`${M.seviye[dil]} ${x.seviye}`} ad={x.ad} cipler={cipler(x.etkiler)} detay={etkiYok(x.etkiler) ?? x.aciklama} />
          ))}
          {p && (
            <KararSatiri
              simge="🏗️"
              dal={M.insaat[dil]}
              ad={p.ad}
              detay={`${doldur(M.yaklasik[dil], p.tahmini_kalan[0], p.tahmini_kalan[1])}${p.hedef_seviye === 2 ? ` · ${M.yukselt[dil]}` : ''}`}
            />
          )}
        </div>
      </div>

      {g && (
        <div className="kk-bolum">
          <h3>{M.gundem[dil]}</h3>
          <div className="kk-liste kk-kucuk">
            <KararSatiri
              simge="⚖️"
              dal={g.tur === 'yasa' ? M.yasaTeklif[dil] : M.kaldirma[dil]}
              ad={g.ad}
              cipler={cipler(g.etkiler)}
              detay={`${g.kalan_yil > 0 ? doldur(M.karar[dil], g.kalan_yil) : M.kararBu[dil]} · ${M.sans[g.sans_etiketi][dil]}`}
            />
          </div>
        </div>
      )}

      <div className="kk-bolum">
        <h3>{M.mudahale[dil]}</h3>
        {genelKilit && <p className="kk-bolum-alt">{M.kilit[genelKilit][dil]}</p>}
        {!genelKilit && seciliEylemler.length === 0 && <p className="kk-bolum-alt">{M.kilit.yok[dil]}</p>}
        {!genelKilit && seciliEylemler.length > 0 && (
          <>
            <div className="kk-liste kk-secimler kk-ikili">
              {seciliEylemler.map(({ e }) => (
                <KararSatiri
                  key={`${e.tur}${e.eylem}`}
                  simge={e.eylem === 'destekle' ? '🤝' : e.eylem === 'engelle' ? '🛑' : e.eylem === 'hizlandir' ? '⏩' : '⏳'}
                  ad={M.eylem[e.eylem][dil]}
                  secili={ayniEylem(eylem, e)}
                  disabled={yukleniyor}
                  onClick={() => setEylem(e)}
                />
              ))}
            </div>
            {eylem && (
              <div className="kk-liste kk-secimler kk-ikili">
                {[1, 2, 3].filter(kademeVar).map((k) => (
                  <KararSatiri
                    key={k}
                    simge={k === 1 ? '🪙' : k === 2 ? '💰' : '👑'}
                    ad={M.kademe[k as 1 | 2 | 3][dil]}
                    detay={`${kademeMaliyeti(k).toFixed(2).replace(/\.00$/, '')} ${paraBirimi}`}
                    secili={kademe === k}
                    disabled={yukleniyor}
                    onClick={() => setKademe(k)}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {mesaj && <p className="kk-bolum-alt" role="status">{mesaj}</p>}
      <KararOnay not={eylem && kademe != null ? '' : M.not[dil]} etiket={M.onayla[dil]} disabled={yukleniyor || !!genelKilit || !eylem || kademe == null} onClick={() => void uygula()} />
    </KararKatman>
  );
}

export type SehirEylem = Eylem;
