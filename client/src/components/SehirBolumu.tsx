/**
 * Şehir bölümü (§55, docs/referans/16-politika-bina-aile.md): Çevre sayfasının ortasında; yürürlükteki yasalar, şehir yapıları,
 * gündemdeki yasa ve süren inşaat. Rütbe ≥ 3 ise yılda bir kulis/baskı (Hafif / Orta / Ağır — saray NÜFUZU harcar, para değil)
 * ve yeterli nüfuzla yasa / yapı önerme. Satırların kendi düğmesi var (tek dokunuş); güç tek bir seçiciden gelir.
 * Eski ayrı "Şehir" penceresinin (SehirPenceresi) yerini aldı. Saray Nüfuzu çubuğu yandaki kral/yönetici kartındadır.
 */
import { useState, type ReactNode } from 'react';
import { useDil } from '../DilContext';
import type { SehirEtkisi, SehirGorunumu, SehirHedef, SehirKanal, SehirMudahaleSonucu, SehirOneriAdayi, SehirOneriKilidi } from '../types';

const M = {
  baslik: { tr: 'Şehir', en: 'City' },
  bilgi: {
    tr: 'Saraydaki sözün geçtikçe kulislerin daha çok işe yarar. Nüfuzu hükümdarla ilgilenerek (bağış, hizmet, yağcılık), saraydan gelen isteklere cevap vererek ve mesleğinin gücüyle artırırsın; kulislerde ve önerilerde harcarsın. Zamanla ve hükümdar değişince azalır.',
    en: 'The more weight your word carries at court, the better your lobbying works. You raise it by dealing with the ruler (gifts, service, flattery), by answering the court’s requests and through the strength of your profession; you spend it on lobbying and proposals. It fades with time and when the ruler changes.',
  },
  meslekNufuzu: { tr: 'Rütben sarayda sözünü büyütüyor: yılda +{0}', en: 'Your rank lifts your word at court: +{0} a year' },
  etkiOzet: { tr: 'Şehrin sana etkisi', en: "The city's effect on you" },
  yasalar: { tr: 'Yasalar', en: 'Laws' },
  yasaYok: { tr: 'Şu an yürürlükte bir yasa yok.', en: 'No laws are in force right now.' },
  binalar: { tr: 'Yapılar', en: 'Buildings' },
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
  gecmeSansi: { tr: 'Geçme şansı %{0}', en: 'Pass chance {0}%' },
  kulis: { tr: 'Kulis gücü', en: 'Lobbying strength' },
  kilit: {
    rutbe: { tr: 'Şehir işlerine karışmak için daha yüksek bir rütbe gerekir.', en: 'You need a higher rank to meddle in city affairs.' },
    yil: { tr: 'Bu yıl zaten bir girişimde bulundun.', en: 'You have already made a move this year.' },
  },
  eylem: {
    destekle: { tr: 'Destekle', en: 'Back it' },
    engelle: { tr: 'Engelle', en: 'Block it' },
    hizlandir: { tr: 'Hızlandır', en: 'Speed up' },
    yavaslat: { tr: 'Yavaşlat', en: 'Slow down' },
  },
  guc: { 1: { tr: 'Hafif', en: 'Light' }, 2: { tr: 'Orta', en: 'Medium' }, 3: { tr: 'Ağır', en: 'Heavy' } },
  sans: { tr: 'şans %{0} → %{1}', en: 'chance {0}% → {1}%' },
  kalan: { tr: 'kalan {0}–{1} → {2}–{3} yıl', en: 'time left {0}–{1} → {2}–{3} yrs' },
  bedel: { tr: '−{0} nüfuz', en: '−{0} influence' },
  yetmez: { tr: 'nüfuzun yetmiyor', en: 'not enough influence' },
  etkiYok: { tr: 'Mesleğini doğrudan etkilemiyor.', en: 'Does not directly affect your profession.' },
  oneri: { tr: 'Öner', en: 'Propose' },
  oneriYasa: { tr: 'Yasa öner', en: 'Propose a law' },
  oneriBina: { tr: 'Yapı öner', en: 'Propose a building' },
  oneriAlt: { tr: 'En az {0} nüfuz gerekir · bedel −{1} nüfuz', en: 'Needs at least {0} influence · costs −{1} influence' },
  oneriTur: {
    yasa: { tr: 'Yeni yasa', en: 'New law' },
    kaldirma: { tr: 'Kaldırma', en: 'Repeal' },
    yeni: { tr: 'Yeni yapı', en: 'New building' },
    yukselt: { tr: 'Seviye 2', en: 'Level 2' },
  },
  oneriKilit: {
    rutbe: { tr: 'Şehir işlerine karışmak için daha yüksek bir rütbe gerekir.', en: 'You need a higher rank to meddle in city affairs.' },
    nufuz: { tr: 'Bunun için saraydaki nüfuzun en az {0} olmalı (şu an {1}).', en: 'You need at least {0} standing at court (now {1}).' },
    yil: { tr: 'Bu yıl zaten bir girişimde bulundun.', en: 'You have already made a move this year.' },
    yasaVar: { tr: 'Zaten oylanan bir düzenleme var.', en: 'A regulation is already being voted on.' },
    binaVar: { tr: 'Zaten süren bir inşaat var.', en: 'A construction is already under way.' },
  },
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

const doldur = (s: string, ...a: (string | number)[]) => a.reduce<string>((r, v, i) => r.replaceAll(`{${i}}`, String(v)), s);

export type SehirEylem = { tur: 'politika'; eylem: 'destekle' | 'engelle' } | { tur: 'bina'; eylem: 'hizlandir' | 'yavaslat' };

type Dugme = { etiket: string; onClick: () => void; disabled?: boolean };

/** Kompakt satır: madalyon · ad (+ çipler) · düğmeler; "!" ayrıntıyı satır içinde açar. */
function Satir({ simge, dal, ad, cipler, detay, dugmeler }: { simge: string; dal?: string; ad: string; cipler?: ReactNode; detay?: ReactNode; dugmeler?: Dugme[] }) {
  const [acik, setAcik] = useState(false);
  return (
    <div className={`sehir-satir${acik ? ' acik' : ''}`}>
      <span className="sehir-madalyon" aria-hidden="true">
        {simge}
      </span>
      <span className="sehir-metin">
        {dal && <span className="sehir-dal">{dal}</span>}
        <span className="sehir-ad">
          {ad}
          {detay && (
            <button type="button" className="sehir-bilgi" aria-expanded={acik} aria-label="Bilgi" onClick={() => setAcik((a) => !a)}>
              !
            </button>
          )}
        </span>
        {cipler && <span className="sehir-cipler">{cipler}</span>}
      </span>
      {dugmeler && dugmeler.length > 0 && (
        <span className="sehir-dugmeler">
          {dugmeler.map((d) => (
            <button key={d.etiket} type="button" className="sehir-dugme" disabled={d.disabled} onClick={d.onClick}>
              {d.etiket}
            </button>
          ))}
        </span>
      )}
      {detay && acik && <span className="sehir-detay">{detay}</span>}
    </div>
  );
}

export function SehirBolumu({
  gorunum,
  meslek,
  yukleniyor,
  mesaj,
  onMudahale,
  onOner,
}: {
  gorunum: SehirGorunumu | null;
  meslek: string;
  yukleniyor: boolean;
  mesaj: string | null;
  onMudahale: (e: SehirEylem, kademe: number) => Promise<SehirMudahaleSonucu | void>;
  onOner: (tur: 'yasa' | 'bina', id: string) => Promise<SehirMudahaleSonucu | void>;
}) {
  const { dil } = useDil();
  const [guc, setGuc] = useState<1 | 2 | 3>(1);
  const [oneriAcik, setOneriAcik] = useState<'yasa' | 'bina' | null>(null);
  const [bilgiAcik, setBilgiAcik] = useState(false);
  const hedef = MESLEK_HEDEFI[meslek];

  if (!gorunum) {
    return (
      <section className="kariyer-bolum cevre-sehir" aria-busy="true">
        <h3 className="sehir-baslik">🏛️ {M.baslik[dil]}</h3>
      </section>
    );
  }

  // Yalnız oyuncuya uygulanan etkiler (herkes + kendi mesleği) çip olarak gösterilir.
  const cipler = (etkiler: SehirEtkisi[]) => {
    const uygun = etkiler.filter((e) => e.hedef === 'herkes' || e.hedef === hedef);
    if (uygun.length === 0) return undefined;
    return uygun.map((e) => {
      const iyi = KANAL[e.kanal].iyiArtis ? e.yuzde > 0 : e.yuzde < 0;
      return (
        <span key={`${e.kanal}${e.hedef}`} className={`sehir-cip ${iyi ? 's-arti' : 's-eksi'}`}>
          {KANAL[e.kanal][dil]} {e.yuzde > 0 ? '+' : '−'}
          {dil === 'en' ? '' : '%'}
          {Math.abs(e.yuzde)}
          {dil === 'en' ? '%' : ''}
        </span>
      );
    });
  };
  const detay = (etkiler: SehirEtkisi[], aciklama: string) => (cipler(etkiler) ? aciklama : `${M.etkiYok[dil]} ${aciklama}`);

  const g = gorunum.gundem;
  const p = gorunum.bina_proje;
  const m = gorunum.mudahale;
  const o = gorunum.oneri;
  const genelKilit = m.kilit_politika === 'rutbe' ? 'rutbe' : m.kilit_politika === 'yil' || m.kilit_bina === 'yil' ? 'yil' : null;
  const sec = m.secenekler.find((s) => s.kademe === guc) ?? m.secenekler[0];
  const yeterli = !!sec?.yeterli;

  const calistir = (e: SehirEylem) => {
    void onMudahale(e, guc);
  };
  // Düğmenin altındaki önizleme: yeni şans / yeni süre.
  const sansOnizleme = (eylem: 'destekle' | 'engelle') => {
    const [once, sonra] = sec?.politika?.[eylem] ?? [];
    return once == null || sonra == null ? '' : doldur(M.sans[dil], once, sonra);
  };
  const kalanOnizleme = (eylem: 'hizlandir' | 'yavaslat') => {
    const k = sec?.bina?.[eylem];
    return k ? doldur(M.kalan[dil], k.once[0], k.once[1], k.sonra[0], k.sonra[1]) : '';
  };
  const dugmeKapali = yukleniyor || !!genelKilit || !yeterli;

  const oneriKilitMetni = (k: SehirOneriKilidi, yasa: boolean): string | null => {
    if (!k) return null;
    if (k === 'nufuz') return doldur(M.oneriKilit.nufuz[dil], yasa ? o.esik_yasa : o.esik_bina, gorunum.saray_nufuzu);
    if (k === 'var') return yasa ? M.oneriKilit.yasaVar[dil] : M.oneriKilit.binaVar[dil];
    return M.oneriKilit[k][dil];
  };
  const oneriBolumu = (tur: 'yasa' | 'bina') => {
    const yasa = tur === 'yasa';
    const liste: SehirOneriAdayi[] = yasa ? o.yasa_adaylari : o.bina_adaylari;
    const kilit = oneriKilitMetni(yasa ? o.kilit_yasa : o.kilit_bina, yasa);
    const acik = oneriAcik === tur;
    return (
      <div className="sehir-oneri" key={tur}>
        <button type="button" className="sehir-oneri-baslik" aria-expanded={acik} onClick={() => setOneriAcik(acik ? null : tur)}>
          <span aria-hidden="true">{yasa ? '📜' : '🏗️'}</span>
          <span>{yasa ? M.oneriYasa[dil] : M.oneriBina[dil]}</span>
          <span className="sehir-ok" aria-hidden="true">
            {acik ? '▴' : '▾'}
          </span>
        </button>
        {acik && (
          <div className="sehir-oneri-icerik">
            <p className="sehir-not">{kilit ?? doldur(M.oneriAlt[dil], yasa ? o.esik_yasa : o.esik_bina, yasa ? o.bedel_yasa : o.bedel_bina)}</p>
            {!kilit &&
              liste.map((a) => (
                <Satir
                  key={`${tur}${a.id}`}
                  simge={yasa ? '📜' : '🏛️'}
                  dal={M.oneriTur[a.tur][dil]}
                  ad={a.ad}
                  cipler={cipler(a.etkiler)}
                  detay={detay(a.etkiler, a.aciklama)}
                  dugmeler={[{ etiket: M.oneri[dil], disabled: yukleniyor, onClick: () => void onOner(tur, a.id) }]}
                />
              ))}
          </div>
        )}
      </div>
    );
  };

  const kulisVar = !genelKilit && (!!g || !!p);

  return (
    <section className="kariyer-bolum cevre-sehir">
      <h3 className="sehir-baslik">
        🏛️ {M.baslik[dil]}{' '}
        <button type="button" className="sehir-bilgi" aria-expanded={bilgiAcik} aria-label="Bilgi" onClick={() => setBilgiAcik((a) => !a)}>
          !
        </button>
      </h3>
      {bilgiAcik && <p className="sehir-not">{M.bilgi[dil]}</p>}
      {(gorunum.meslek_nufuzu > 0 || gorunum.etki_ozeti.length > 0) && (
        <p className="sehir-not sehir-etki">
          {gorunum.meslek_nufuzu > 0 && <>{doldur(M.meslekNufuzu[dil], gorunum.meslek_nufuzu)}. </>}
          {gorunum.etki_ozeti.length > 0 && (
            <>
              {M.etkiOzet[dil]}: {gorunum.etki_ozeti.map((e) => `${KANAL[e.kanal][dil]} ${e.yuzde > 0 ? '+' : '−'}${Math.abs(e.yuzde)}%`).join(' · ')}
            </>
          )}
        </p>
      )}

      <h4 className="sehir-alt-baslik">
        {M.yasalar[dil]} ({gorunum.politikalar.length}/{gorunum.maks_politika})
      </h4>
      <div className="sehir-liste">
        {gorunum.politikalar.length === 0 && <p className="sehir-not">{M.yasaYok[dil]}</p>}
        {gorunum.politikalar.map((x) => (
          <Satir key={x.id} simge={x.absurt ? '🎭' : '📜'} ad={x.ad} cipler={cipler(x.etkiler)} detay={detay(x.etkiler, x.aciklama)} />
        ))}
      </div>

      <h4 className="sehir-alt-baslik">
        {M.binalar[dil]} ({gorunum.binalar.length}/{gorunum.maks_bina})
      </h4>
      <div className="sehir-liste">
        {gorunum.binalar.length === 0 && !p && <p className="sehir-not">{M.binaYok[dil]}</p>}
        {gorunum.binalar.map((x) => (
          <Satir key={x.id} simge="🏛️" dal={`${M.seviye[dil]} ${x.seviye}`} ad={x.ad} cipler={cipler(x.etkiler)} detay={detay(x.etkiler, x.aciklama)} />
        ))}
        {p && (
          <Satir
            simge="🏗️"
            dal={M.insaat[dil]}
            ad={p.ad}
            cipler={<span className="sehir-cip">{`${doldur(M.yaklasik[dil], p.tahmini_kalan[0], p.tahmini_kalan[1])}${p.hedef_seviye === 2 ? ` · ${M.yukselt[dil]}` : ''}`}</span>}
            detay={kulisVar ? kalanOnizleme('hizlandir') : undefined}
            dugmeler={
              kulisVar
                ? [
                    { etiket: M.eylem.hizlandir[dil], disabled: dugmeKapali, onClick: () => calistir({ tur: 'bina', eylem: 'hizlandir' }) },
                    { etiket: M.eylem.yavaslat[dil], disabled: dugmeKapali, onClick: () => calistir({ tur: 'bina', eylem: 'yavaslat' }) },
                  ]
                : undefined
            }
          />
        )}
      </div>

      {g && (
        <>
          <h4 className="sehir-alt-baslik">{M.gundem[dil]}</h4>
          <div className="sehir-liste">
            <Satir
              simge="⚖️"
              dal={g.tur === 'yasa' ? M.yasaTeklif[dil] : M.kaldirma[dil]}
              ad={g.ad}
              cipler={
                <>
                  {cipler(g.etkiler)}
                  <span className="sehir-cip">{g.kalan_yil > 0 ? doldur(M.karar[dil], g.kalan_yil) : M.kararBu[dil]}</span>
                  <span className="sehir-cip">{doldur(M.gecmeSansi[dil], g.sans)}</span>
                </>
              }
              detay={kulisVar ? `${M.eylem.destekle[dil]}: ${sansOnizleme('destekle')} · ${M.eylem.engelle[dil]}: ${sansOnizleme('engelle')}` : undefined}
              dugmeler={
                kulisVar
                  ? [
                      { etiket: M.eylem.destekle[dil], disabled: dugmeKapali, onClick: () => calistir({ tur: 'politika', eylem: 'destekle' }) },
                      { etiket: M.eylem.engelle[dil], disabled: dugmeKapali, onClick: () => calistir({ tur: 'politika', eylem: 'engelle' }) },
                    ]
                  : undefined
              }
            />
          </div>
        </>
      )}

      {genelKilit && <p className="sehir-not">{M.kilit[genelKilit][dil]}</p>}
      {kulisVar && (
        <div className="sehir-guc" role="group" aria-label={M.kulis[dil]}>
          <span className="sehir-guc-ad">{M.kulis[dil]}</span>
          {m.secenekler.map((s) => (
            <button
              key={s.kademe}
              type="button"
              className={`sehir-guc-dugme${guc === s.kademe ? ' secili' : ''}`}
              aria-pressed={guc === s.kademe}
              disabled={yukleniyor}
              onClick={() => setGuc(s.kademe as 1 | 2 | 3)}
            >
              {M.guc[s.kademe as 1 | 2 | 3][dil]}
              <small>{doldur(M.bedel[dil], s.bedel)}</small>
            </button>
          ))}
        </div>
      )}
      {kulisVar && !yeterli && <p className="sehir-not">{M.yetmez[dil]}</p>}

      {oneriBolumu('yasa')}
      {oneriBolumu('bina')}

      {mesaj && (
        <p className="sehir-mesaj" role="status">
          {mesaj}
        </p>
      )}
    </section>
  );
}
