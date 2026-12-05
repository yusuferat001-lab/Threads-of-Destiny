/**
 * Şehir penceresi (§55, docs/referans/16-politika-bina-aile.md): aktif politikalar, şehir binaları, Saray Nüfuzu,
 * gündemdeki yasa ve süren inşaat; rütbe ≥ 3 ise yılda bir kulis/baskı (Hafif / Orta / Ağır — saray NÜFUZU harcar, para değil)
 * ve yeterli nüfuzla yasa / yapı önerme. Her seçeneğin altında önizleme yazar: "Geçme şansı %30 → %45 · −12 nüfuz".
 * `/acilirekranred` şablonu: bordo sahne + koyu panel, kahveli latte (krem) satırlar.
 */
import { useState } from 'react';
import { useDil } from '../DilContext';
import { KararKatman, KararOnay, KararSatiri } from './KararKabuk';
import { BilgiNotu } from './BilgiNotu';
import type { SehirEtkisi, SehirGorunumu, SehirHedef, SehirKilit, SehirKanal, SehirMudahaleSonucu, SehirOneriAdayi, SehirOneriKilidi } from '../types';

const M = {
  baslik: { tr: 'Şehir', en: 'City' },
  alt: { tr: 'Şehrin yasaları ve yapıları; senin saraydaki sözün.', en: "The city's laws and buildings; your word at court." },
  nufuz: { tr: 'Saray Nüfuzu', en: 'Court Influence' },
  nufuzBilgi: {
    tr: 'Saraydaki nüfuzun, kulis ve önerilerin bedelini ödeyebilmeni sağlar. Nüfuzu hükümdarla ilgilenerek (bağış, hizmet, yağcılık), saraydan gelen isteklere cevap vererek ve mesleğinin gücüyle artırırsın; kulislerde ve önerilerde harcarsın. Zamanla ve hükümdar değişince azalır.',
    en: 'Your standing at court lets you pay the price of lobbying and proposals. You raise it by dealing with the ruler (gifts, service, flattery), by answering the court’s requests and through the strength of your profession; you spend it on lobbying and proposals. It fades with time and when the ruler changes.',
  },
  meslekNufuzu: { tr: 'Rütben ({0}) sarayda sözünü büyütüyor: yılda +{1}', en: 'Your rank ({0}) lifts your word at court: +{1} a year' },
  sohret: { tr: '+{0} şöhret', en: '+{0} fame' },
  asamaYasa: [
    { tr: 'Teklif', en: 'Proposal' },
    { tr: 'Görüşme', en: 'Debate' },
    { tr: 'Oylama', en: 'Vote' },
  ],
  asamaBina: [
    { tr: 'Planlama', en: 'Planning' },
    { tr: 'Temel', en: 'Groundwork' },
    { tr: 'İnşaat', en: 'Construction' },
    { tr: 'Tamamlama', en: 'Finishing' },
  ],
  yasaDolu: { tr: 'Daha fazla yasa yürürlüğe giremez; yenisi için mevcut bir yasayı kaldırtman gerekir.', en: 'No more laws can be enacted; to make room, a standing law has to be repealed.' },
  binaDolu: { tr: 'Şehir daha fazla yapı taşıyamaz; yenisi için mevcut bir yapıyı bırakman gerekir.', en: 'The city cannot hold more buildings; to make room, an existing one has to go.' },
  yasalar: { tr: 'Yürürlükteki yasalar', en: 'Laws in force' },
  yasaYok: { tr: 'Şu an yürürlükte bir yasa yok.', en: 'No laws are in force right now.' },
  binalar: { tr: 'Şehir yapıları', en: 'City buildings' },
  binaYok: { tr: 'Şehirde henüz önemli bir yapı yok.', en: 'The city has no notable building yet.' },
  seviye: { tr: 'Seviye', en: 'Level' },
  insaat: { tr: 'Süren inşaat', en: 'Construction' },
  yaklasik: { tr: 'yaklaşık {0}–{1} yıl kaldı', en: 'about {0}–{1} years left' },
  yukselt: { tr: 'yükseltiliyor', en: 'being upgraded' },
  gundem: { tr: 'Sarayın gündemi', en: "The court's agenda" },
  yasaTeklif: { tr: 'Yeni yasa oylanıyor', en: 'A new law is being voted' },
  kaldirma: { tr: 'Kaldırma oylaması', en: 'Repeal vote' },
  karar: { tr: 'Karar: {0} yıl sonra', en: 'Decision in {0} years' },
  kararBu: { tr: 'Karar bu yıl', en: 'Decision this year' },
  gecmeSansi: { tr: 'Geçme şansı %{0}', en: 'Pass chance {0}%' },
  gecmeEtiket: {
    kalir: { tr: 'kesin kalır', en: 'certain to fail' },
    zor: { tr: 'zor', en: 'hard' },
    dengeli: { tr: 'dengeli', en: 'even' },
    olasi: { tr: 'olası', en: 'likely' },
    guclu: { tr: 'güçlü', en: 'strong' },
    kesin: { tr: 'kesin geçer', en: 'certain to pass' },
  },
  mudahale: { tr: 'Kulis ve baskı', en: 'Lobbying' },
  kilit: {
    rutbe: { tr: 'Şehir işlerine karışmak için daha yüksek bir rütbe gerekir.', en: 'You need a higher rank to meddle in city affairs.' },
    nufuz: { tr: 'Kulis ve baskıya katılmak için saraydaki nüfuzun en az {0} olmalı (şu an {1}).', en: 'To join lobbying or pressure you need at least {0} standing at court (now {1}).' },
    yil: { tr: 'Bu yıl zaten bir girişimde bulundun.', en: 'You have already made a move this year.' },
    yok: { tr: 'Şu an müdahale edilecek bir şey yok.', en: 'There is nothing to act on right now.' },
    asamaYasa: { tr: 'Kulis yalnız görüşme aşamasında yapılabilir.', en: 'Lobbying is only possible during the debate stage.' },
    asamaBina: { tr: 'Baskı yalnız yapım aşamasında (temel ve inşaat) yapılabilir.', en: 'Pressure is only possible while the building is under construction.' },
    bekleYasa: { tr: 'Bu yasa için kulis hakkını zaten kullandın.', en: 'You have already used your lobbying chance for this law.' },
    bekleBina: { tr: 'Yeni bir baskı için {0} yıl beklemen gerekir.', en: 'You must wait {0} more years before pressing again.' },
  },
  sansGizli: { tr: 'Geçme şansı görüşme aşamasında belli olur.', en: 'The pass chance becomes clear during the debate.' },
  tahminiBitis: { tr: 'Tahmini bitiş {0}–{1}', en: 'Estimated finish {0}–{1}' },
  eylem: {
    destekle: { tr: 'Destekle', en: 'Back it' },
    engelle: { tr: 'Engelle', en: 'Block it' },
    hizlandir: { tr: 'Hızlandır', en: 'Speed up' },
    yavaslat: { tr: 'Yavaşlat', en: 'Slow down' },
  },
  guc: { 1: { tr: 'Küçük', en: 'Small' }, 2: { tr: 'Büyük', en: 'Large' } },
  sansOnizleme: { tr: 'Geçme şansı %{0} → %{1}', en: 'Pass chance {0}% → {1}%' },
  kalanOnizleme: { tr: 'Kalan süre {0}–{1} → {2}–{3} yıl', en: 'Time left {0}–{1} → {2}–{3} years' },
  bedel: { tr: '−{0} nüfuz', en: '−{0} influence' },
  yetmez: { tr: 'nüfuzun yetmiyor', en: 'not enough influence' },
  not: { tr: 'Bir eylem ve gücünü seç.', en: 'Pick an action and how hard to push.' },
  onayla: { tr: 'Uygula', en: 'Apply' },
  oner: { tr: 'Öner', en: 'Propose' },
  kapat: { tr: 'Kapat', en: 'Close' },
  etkiYok: { tr: 'Mesleğini doğrudan etkilemiyor.', en: 'Does not directly affect your profession.' },
  etkiOzet: { tr: 'Şehrin sana etkisi', en: "The city's effect on you" },
  yukleniyor: { tr: 'Yükleniyor…', en: 'Loading…' },
  yeni: { tr: 'Yeni', en: 'New' },
  oneri: { tr: 'Yasa ve yapı öner', en: 'Propose a law or building' },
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
  gider: { tr: 'Yaşam ve kira gideri', en: 'Living and rent costs', iyiArtis: false },
  vergi: { tr: 'Vergi', en: 'Tax', iyiArtis: false },
  suc: { tr: 'Suç', en: 'Crime', iyiArtis: false },
  mutluluk: { tr: 'Mutluluk', en: 'Happiness', iyiArtis: true },
  saglik: { tr: 'Sağlık', en: 'Health', iyiArtis: true },
  veba: { tr: 'Veba riski', en: 'Plague risk', iyiArtis: false },
};

const MESLEK_HEDEFI: Record<string, SehirHedef> = { Asker: 'savas', Tüccar: 'ticaret', 'Din Adamı': 'din', Zanaatkâr: 'zanaat' };

/** Aşama şeridi (yasa: teklif → görüşme → oylama; bina: planlama → temel → inşaat → tamamlama). */
function AsamaSeridi({ adlar, asama, dil }: { adlar: { tr: string; en: string }[]; asama: number; dil: 'tr' | 'en' }) {
  return (
    <span className="kk-asama" role="list">
      {adlar.map((a, i) => {
        const durum = i + 1 < asama ? 'bitti' : i + 1 === asama ? 'simdi' : 'bekle';
        return (
          <span key={a.tr} role="listitem" className={`kk-cip kk-asama-adim ${durum} ${durum === 'bitti' ? 's-arti' : durum === 'simdi' ? 's-durum' : ''}`}>
            {durum === 'bitti' ? '✓' : i + 1} {a[dil]}
          </span>
        );
      })}
    </span>
  );
}

const doldur = (s: string, ...a: (string | number)[]) => a.reduce<string>((r, v, i) => r.replaceAll(`{${i}}`, String(v)), s);
/** Nüfuz tek ondalıkla yazılır (TR virgül, EN nokta); tam sayıysa ondalık yok. */
const nufuzYaz = (n: number, dil: string) => (Number.isInteger(n) ? String(n) : n.toFixed(1)).replace('.', dil === 'en' ? '.' : ',');

type Eylem = { tur: 'politika'; eylem: 'destekle' | 'engelle' } | { tur: 'bina'; eylem: 'hizlandir' | 'yavaslat' };
type Oneri = { tur: 'yasa' | 'bina'; id: string };

export function SehirPenceresi({
  gorunum,
  meslek,
  yukleniyor,
  mesaj,
  onMudahale,
  onOner,
  onKapat,
}: {
  gorunum: SehirGorunumu | null;
  meslek: string;
  yukleniyor: boolean;
  mesaj: string | null;
  onMudahale: (e: Eylem, kademe: number) => Promise<SehirMudahaleSonucu | void>;
  onOner: (tur: 'yasa' | 'bina', id: string) => Promise<SehirMudahaleSonucu | void>;
  onKapat: () => void;
}) {
  const { dil } = useDil();
  const [eylem, setEylem] = useState<Eylem | null>(null);
  const [kademe, setKademe] = useState<number | null>(null);
  const [oneri, setOneri] = useState<Oneri | null>(null);
  const hedef = MESLEK_HEDEFI[meslek];

  if (!gorunum) {
    return (
      <KararKatman simge="🏛️" baslik={M.baslik[dil]} alt={M.yukleniyor[dil]} onKapat={onKapat}>
        <div className="kk-liste kk-kucuk" />
      </KararKatman>
    );
  }

  // Yalnız oyuncuya uygulanan etkiler (herkes + kendi mesleği) çip olarak gösterilir; aynı kanal tek çipte toplanır
  // (ör. herkes +3 ve ticaret +6 → tek "Gelir +9").
  const cipler = (etkiler: SehirEtkisi[]) => {
    const uygun = etkiler.filter((e) => e.hedef === 'herkes' || e.hedef === hedef);
    if (uygun.length === 0) return undefined;
    const toplam = new Map<SehirKanal, number>();
    for (const e of uygun) toplam.set(e.kanal, (toplam.get(e.kanal) ?? 0) + e.yuzde);
    return [...toplam.entries()]
      .filter(([, yuzde]) => yuzde !== 0)
      .map(([kanal, yuzde]) => {
        const iyi = KANAL[kanal].iyiArtis ? yuzde > 0 : yuzde < 0;
        return (
          <span key={kanal} className={`kk-cip ${iyi ? 's-arti' : 's-eksi'}`}>
            {KANAL[kanal][dil]} {yuzde > 0 ? '+' : '−'}
            {dil === 'en' ? '' : '%'}
            {Math.abs(yuzde)}
            {dil === 'en' ? '%' : ''}
          </span>
        );
      });
  };
  const etkiYok = (etkiler: SehirEtkisi[]) => (cipler(etkiler) ? undefined : M.etkiYok[dil]);

  const g = gorunum.gundem;
  const p = gorunum.bina_proje;
  const m = gorunum.mudahale;
  const o = gorunum.oneri;
  const politikaMod = eylem?.tur === 'politika';
  const kilit = eylem ? (politikaMod ? m.kilit_politika : m.kilit_bina) : null;

  const eylemler: { e: Eylem; goster: boolean }[] = [
    { e: { tur: 'politika', eylem: 'destekle' }, goster: !!g && !m.kilit_politika },
    { e: { tur: 'politika', eylem: 'engelle' }, goster: !!g && !m.kilit_politika },
    { e: { tur: 'bina', eylem: 'hizlandir' }, goster: !!p && !m.kilit_bina },
    { e: { tur: 'bina', eylem: 'yavaslat' }, goster: !!p && !m.kilit_bina },
  ];
  const seciliEylemler = eylemler.filter((x) => x.goster);
  const ayniEylem = (a: Eylem | null, b: Eylem) => !!a && a.tur === b.tur && a.eylem === b.eylem;
  // Kilit notları: rütbe yoksa her şey kapalı; aksi halde yalnız var olan gündem/inşaat için neden kapalı olduğu yazılır.
  const kilitMetinleri: string[] = [];
  if (m.kilit_politika === 'rutbe') kilitMetinleri.push(M.kilit.rutbe[dil]);
  else {
    const metin = (k: Exclude<SehirKilit, null>, yasa: boolean): string =>
      k === 'asama' ? (yasa ? M.kilit.asamaYasa[dil] : M.kilit.asamaBina[dil]) : k === 'bekle' ? (yasa ? M.kilit.bekleYasa[dil] : doldur(M.kilit.bekleBina[dil], m.bina_bekleme)) : k === 'nufuz' ? doldur(M.kilit.nufuz[dil], m.esik_nufuz, nufuzYaz(gorunum.saray_nufuzu, dil)) : M.kilit[k][dil];
    if (g && m.kilit_politika) kilitMetinleri.push(metin(m.kilit_politika, true));
    if (p && m.kilit_bina) kilitMetinleri.push(metin(m.kilit_bina, false));
    if (!g && !p) kilitMetinleri.push(M.kilit.yok[dil]);
  }
  const kilitNotlari = [...new Set(kilitMetinleri)];

  // Seçeneğin altında yazan önizleme: yeni şans / yeni süre ve nüfuz bedeli.
  const onizleme = (s: (typeof m.secenekler)[number]): { cip: string; metin: string } | null => {
    if (!eylem) return null;
    if (eylem.tur === 'politika' && s.politika) {
      const [once, sonra] = s.politika[eylem.eylem];
      const fark = sonra - once;
      return { cip: `${fark >= 0 ? '+' : '−'}${dil === 'en' ? '' : '%'}${Math.abs(fark)}${dil === 'en' ? '%' : ''}`, metin: doldur(M.sansOnizleme[dil], once, sonra) };
    }
    if (eylem.tur === 'bina' && s.bina) {
      const { once, sonra } = s.bina[eylem.eylem];
      const fark = sonra[0] - once[0];
      return { cip: fark === 0 ? '' : `${fark > 0 ? '+' : '−'}${Math.abs(fark)} ${dil === 'en' ? 'yr' : 'yıl'}`, metin: doldur(M.kalanOnizleme[dil], once[0], once[1], sonra[0], sonra[1]) };
    }
    return null;
  };

  const oneriKilitMetni = (k: SehirOneriKilidi, yasa: boolean): string | null => {
    if (!k) return null;
    if (k === 'nufuz') return doldur(M.oneriKilit.nufuz[dil], yasa ? o.esik_yasa : o.esik_bina, nufuzYaz(gorunum.saray_nufuzu, dil));
    if (k === 'var') return yasa ? M.oneriKilit.yasaVar[dil] : M.oneriKilit.binaVar[dil];
    return M.oneriKilit[k][dil];
  };
  const oneriSatirlari = (liste: SehirOneriAdayi[], tur: 'yasa' | 'bina') =>
    liste.map((a) => (
      <KararSatiri
        key={`${tur}${a.id}`}
        simge={tur === 'yasa' ? '📜' : '🏛️'}
        dal={M.oneriTur[a.tur][dil]}
        ad={a.ad}
        cipler={cipler(a.etkiler)}
        detay={etkiYok(a.etkiler) ?? a.aciklama}
        secili={oneri?.tur === tur && oneri.id === a.id}
        disabled={yukleniyor}
        onClick={() => {
          setOneri({ tur, id: a.id });
          setEylem(null);
          setKademe(null);
        }}
      />
    ));

  const uygula = async () => {
    if (oneri) {
      await onOner(oneri.tur, oneri.id);
      setOneri(null);
      return;
    }
    if (!eylem || kademe == null || kilit) return;
    await onMudahale(eylem, kademe);
    setEylem(null);
    setKademe(null);
  };

  const yasaKilitMetni = oneriKilitMetni(o.kilit_yasa, true);
  const binaKilitMetni = oneriKilitMetni(o.kilit_bina, false);
  const secili = oneri ? true : eylem && kademe != null;
  const onayDisabled = yukleniyor || (oneri ? false : !eylem || kademe == null);

  return (
    <KararKatman simge="🏛️" baslik={M.baslik[dil]} alt={M.alt[dil]} rozet={`${M.nufuz[dil]} ${nufuzYaz(gorunum.saray_nufuzu, dil)}/100`} genis onKapat={onKapat}>
      <div className="kk-bolum">
        <h3>
          {M.nufuz[dil]} <BilgiNotu metin={M.nufuzBilgi[dil]} />
        </h3>
        {gorunum.meslek_nufuzu > 0 && <p className="kk-bolum-alt">{doldur(M.meslekNufuzu[dil], gorunum.rutbe_adi, nufuzYaz(gorunum.meslek_nufuzu, dil))}</p>}
        {gorunum.etki_ozeti.length > 0 && (
          <p className="kk-bolum-alt">
            {M.etkiOzet[dil]}:{' '}
            {gorunum.etki_ozeti.map((e) => `${KANAL[e.kanal][dil]} ${e.yuzde > 0 ? '+' : '−'}${Math.abs(e.yuzde)}%`).join(' · ')}
          </p>
        )}
      </div>

      <div className="kk-bolum">
        <h3>
          {M.yasalar[dil]}
        </h3>
        {gorunum.politikalar.length >= gorunum.maks_politika && <p className="kk-bolum-alt">{M.yasaDolu[dil]}</p>}
        <div className="kk-liste kk-kucuk">
          {gorunum.politikalar.length === 0 && <KararSatiri simge="📜" ad={M.yasaYok[dil]} />}
          {gorunum.politikalar.map((x) => (
            <KararSatiri key={x.id} simge={x.absurt ? '🎭' : '📜'} ad={x.ad} cipler={cipler(x.etkiler)} detay={etkiYok(x.etkiler) ?? x.aciklama} />
          ))}
        </div>
      </div>

      <div className="kk-bolum">
        <h3>
          {M.binalar[dil]}
        </h3>
        {gorunum.binalar.length >= gorunum.maks_bina && <p className="kk-bolum-alt">{M.binaDolu[dil]}</p>}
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
              cipler={
                <>
                  <AsamaSeridi adlar={M.asamaBina} asama={p.asama} dil={dil} />
                  {p.neden && <span className={`kk-cip ${p.neden_yon === -1 ? 's-arti' : 's-eksi'}`}>{p.neden}</span>}
                </>
              }
              detay={`${doldur(M.tahminiBitis[dil], p.tahmini_bitis[0], p.tahmini_bitis[1])} · ${doldur(M.yaklasik[dil], p.tahmini_kalan[0], p.tahmini_kalan[1])}${p.hedef_seviye === 2 ? ` · ${M.yukselt[dil]}` : ''}`}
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
              cipler={
                <>
                  <AsamaSeridi adlar={M.asamaYasa} asama={g.asama} dil={dil} />
                  {g.neden && <span className={`kk-cip ${g.neden_yon === 1 ? 's-arti' : 's-eksi'}`}>{g.neden}</span>}
                  {cipler(g.etkiler)}
                </>
              }
              detay={`${g.kalan_yil > 0 ? doldur(M.karar[dil], g.kalan_yil) : M.kararBu[dil]} · ${g.sans != null ? `${doldur(M.gecmeSansi[dil], g.sans)}${g.gecme_etiketi ? ` (${M.gecmeEtiket[g.gecme_etiketi][dil]})` : ''}` : M.sansGizli[dil]}`}
            />
          </div>
        </div>
      )}

      <div className="kk-bolum">
        <h3>{M.mudahale[dil]}</h3>
        {kilitNotlari.map((n) => (
          <p key={n} className="kk-bolum-alt">
            {n}
          </p>
        ))}
        {seciliEylemler.length > 0 && (
          <>
            <div className="kk-liste kk-secimler kk-ikili">
              {seciliEylemler.map(({ e }) => (
                <KararSatiri
                  key={`${e.tur}${e.eylem}`}
                  simge={e.eylem === 'destekle' ? '🤝' : e.eylem === 'engelle' ? '🛑' : e.eylem === 'hizlandir' ? '⏩' : '⏳'}
                  ad={M.eylem[e.eylem][dil]}
                  secili={ayniEylem(eylem, e)}
                  disabled={yukleniyor}
                  onClick={() => {
                    setEylem(e);
                    setOneri(null);
                  }}
                />
              ))}
            </div>
            {eylem && (
              <div className="kk-liste kk-secimler">
                {m.secenekler.map((s) => {
                  const on = onizleme(s);
                  const yeterli = eylem.tur === 'politika' ? s.yeterli_politika : s.yeterli_bina;
                  return (
                    <KararSatiri
                      key={s.kademe}
                      simge={s.kademe === 1 ? '🪶' : '🔨'}
                      ad={M.guc[s.kademe as 1 | 2][dil]}
                      cipler={
                        <>
                          {on?.cip && <span className="kk-cip s-arti">{on.cip}</span>}
                          {eylem.tur === 'bina' && eylem.eylem === 'hizlandir' && s.bina_sohret > 0 && (
                            <span className="kk-cip s-arti">{doldur(M.sohret[dil], s.bina_sohret)}</span>
                          )}
                          <span className="kk-cip s-eksi">{doldur(M.bedel[dil], eylem.tur === 'politika' ? s.bedel_politika : s.bedel_bina)}</span>
                        </>
                      }
                      detay={yeterli ? on?.metin : `${on?.metin ?? ''} · ${M.yetmez[dil]}`}
                      secili={kademe === s.kademe}
                      disabled={yukleniyor || !yeterli}
                      onClick={() => {
                        setKademe(s.kademe);
                        setOneri(null);
                      }}
                    />
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      <div className="kk-bolum">
        <h3>{M.oneri[dil]}</h3>
        <p className="kk-bolum-alt">
          📜 {M.oneriYasa[dil]}: {doldur(M.oneriAlt[dil], o.esik_yasa, o.bedel_yasa)}
        </p>
        {yasaKilitMetni ? (
          <p className="kk-bolum-alt">{yasaKilitMetni}</p>
        ) : (
          <div className="kk-liste kk-kucuk">{oneriSatirlari(o.yasa_adaylari, 'yasa')}</div>
        )}
        <p className="kk-bolum-alt">
          🏛️ {M.oneriBina[dil]}: {doldur(M.oneriAlt[dil], o.esik_bina, o.bedel_bina)}
        </p>
        {binaKilitMetni ? (
          <p className="kk-bolum-alt">{binaKilitMetni}</p>
        ) : (
          <div className="kk-liste kk-kucuk">{oneriSatirlari(o.bina_adaylari, 'bina')}</div>
        )}
      </div>

      {mesaj && <p className="kk-bolum-alt" role="status">{mesaj}</p>}
      <KararOnay
        not={secili ? '' : M.not[dil]}
        etiket={oneri ? M.oner[dil] : M.onayla[dil]}
        disabled={onayDisabled}
        onClick={() => void uygula()}
      />
    </KararKatman>
  );
}

export type SehirEylem = Eylem;
