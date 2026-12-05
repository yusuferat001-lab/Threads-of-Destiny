/**
 * Şehir bölümü (§55, docs/referans/16-politika-bina-aile.md): Çevre sayfasının ortasında; yürürlükteki yasalar, şehir yapıları,
 * gündemdeki yasa ve süren inşaat. Rütbe ≥ 3 ise yılda bir kulis/baskı (Hafif / Orta / Ağır — saray NÜFUZU harcar, para değil)
 * ve yeterli nüfuzla yasa / yapı önerme. Satırların kendi düğmesi var (tek dokunuş); güç tek bir seçiciden gelir.
 * Eski ayrı "Şehir" penceresinin (SehirPenceresi) yerini aldı. Saray Nüfuzu çubuğu yandaki kral/yönetici kartındadır.
 */
import { useState, type ReactNode } from 'react';
import { useDil } from '../DilContext';
import type { SehirEtkisi, SehirGorunumu, SehirHedef, SehirKanal, SehirKilit, SehirMudahaleSonucu, SehirOneriAdayi, SehirOneriKilidi } from '../types';

const M = {
  baslik: { tr: 'Şehir', en: 'City' },
  bilgi: {
    tr: 'Saraydaki sözün geçtikçe kulislerin daha çok işe yarar. Nüfuzu hükümdarla ilgilenerek (bağış, hizmet, yağcılık), saraydan gelen isteklere cevap vererek ve mesleğinin gücüyle artırırsın; kulislerde ve önerilerde harcarsın. Zamanla ve hükümdar değişince azalır.',
    en: 'The more weight your word carries at court, the better your lobbying works. You raise it by dealing with the ruler (gifts, service, flattery), by answering the court’s requests and through the strength of your profession; you spend it on lobbying and proposals. It fades with time and when the ruler changes.',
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
  tahminiBitis: { tr: 'Tahmini bitiş {0}–{1}', en: 'Estimated finish {0}–{1}' },
  sansGizli: { tr: 'Geçme şansı görüşme aşamasında belli olur.', en: 'The pass chance becomes clear during the debate.' },
  gecmeEtiket: {
    kalir: { tr: 'kesin kalır', en: 'certain to fail' },
    zor: { tr: 'zor', en: 'hard' },
    dengeli: { tr: 'dengeli', en: 'even' },
    olasi: { tr: 'olası', en: 'likely' },
    guclu: { tr: 'güçlü', en: 'strong' },
    kesin: { tr: 'kesin geçer', en: 'certain to pass' },
  },
  etkiOzet: { tr: 'Şehrin sana etkisi', en: "The city's effect on you" },
  yasalar: { tr: 'Yasalar', en: 'Laws' },
  yasaYok: { tr: 'Şu an yürürlükte bir yasa yok.', en: 'No laws are in force right now.' },
  binalar: { tr: 'Yapılar', en: 'Buildings' },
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
  kulis: { tr: 'Kulis gücü', en: 'Lobbying strength' },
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
  eylem: {
    destekle: { tr: 'Destekle', en: 'Back it' },
    engelle: { tr: 'Engelle', en: 'Block it' },
    hizlandir: { tr: 'Hızlandır', en: 'Speed up' },
    yavaslat: { tr: 'Yavaşlat', en: 'Slow down' },
  },
  guc: { 1: { tr: 'Küçük', en: 'Small' }, 2: { tr: 'Büyük', en: 'Large' } },
  sans: { tr: 'şans %{0} → %{1}', en: 'chance {0}% → {1}%' },
  kalan: { tr: 'kalan {0}–{1} → {2}–{3} yıl', en: 'time left {0}–{1} → {2}–{3} yrs' },
  bedel: { tr: '−{0} nüfuz', en: '−{0} influence' },
  yetmez: { tr: 'nüfuzun yetmiyor (bu güç için en az {0} nüfuz gerekir)', en: 'not enough influence (this strength needs at least {0})' },
  yukleniyor: { tr: 'Yükleniyor…', en: 'Loading…' },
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
  gider: { tr: 'Yaşam ve kira gideri', en: 'Living and rent costs', iyiArtis: false },
  vergi: { tr: 'Vergi', en: 'Tax', iyiArtis: false },
  suc: { tr: 'Suç', en: 'Crime', iyiArtis: false },
  mutluluk: { tr: 'Mutluluk', en: 'Happiness', iyiArtis: true },
  saglik: { tr: 'Sağlık', en: 'Health', iyiArtis: true },
  veba: { tr: 'Veba riski', en: 'Plague risk', iyiArtis: false },
};

const MESLEK_HEDEFI: Record<string, SehirHedef> = { Asker: 'savas', Tüccar: 'ticaret', 'Din Adamı': 'din', Zanaatkâr: 'zanaat' };

const doldur = (s: string, ...a: (string | number)[]) => a.reduce<string>((r, v, i) => r.replaceAll(`{${i}}`, String(v)), s);
/** Nüfuz tek ondalıkla yazılır (TR virgül, EN nokta); tam sayıysa ondalık yok. */
const nufuzYaz = (n: number, dil: string) => (Number.isInteger(n) ? String(n) : n.toFixed(1)).replace('.', dil === 'en' ? '.' : ',');

/** Aşama şeridi (yasa: teklif → görüşme → oylama; bina: planlama → temel → inşaat → tamamlama). */
function AsamaSeridi({ adlar, asama, dil }: { adlar: { tr: string; en: string }[]; asama: number; dil: 'tr' | 'en' }) {
  return (
    <span className="sehir-asama" role="list">
      {adlar.map((a, i) => {
        const durum = i + 1 < asama ? 'bitti' : i + 1 === asama ? 'simdi' : 'bekle';
        return (
          <span key={a.tr} role="listitem" className={`sehir-cip sehir-asama-adim ${durum}${durum === 'bitti' ? ' s-arti' : ''}`}>
            {durum === 'bitti' ? '✓' : i + 1} {a[dil]}
          </span>
        );
      })}
    </span>
  );
}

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
  const [guc, setGuc] = useState<1 | 2>(1);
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
          <span key={kanal} className={`sehir-cip ${iyi ? 's-arti' : 's-eksi'}`}>
            {KANAL[kanal][dil]} {yuzde > 0 ? '+' : '−'}
            {dil === 'en' ? '' : '%'}
            {Math.abs(yuzde)}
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
  const sec = m.secenekler.find((s) => s.kademe === guc) ?? m.secenekler[0];
  // Kulis (yasa) ve baskı (bina) ayrı kilitlenir; düğme yalnız kilidi olmayan satırda görünür.
  const yasaKulis = !!g && !m.kilit_politika;
  const binaBaski = !!p && !m.kilit_bina;
  const kulisVar = yasaKulis || binaBaski;
  const yasaYeterli = !!sec?.yeterli_politika;
  const binaYeterli = !!sec?.yeterli_bina;
  // Kilit notları: rütbe yoksa her şey kapalı; aksi halde yalnız var olan gündem/inşaat için neden kapalı olduğu yazılır.
  const kilitMetinleri: string[] = [];
  if (m.kilit_politika === 'rutbe') kilitMetinleri.push(M.kilit.rutbe[dil]);
  else {
    const metin = (k: Exclude<SehirKilit, null>, yasa: boolean): string =>
      k === 'asama'
        ? yasa ? M.kilit.asamaYasa[dil] : M.kilit.asamaBina[dil]
        : k === 'bekle'
          ? yasa ? M.kilit.bekleYasa[dil] : doldur(M.kilit.bekleBina[dil], m.bina_bekleme)
          : k === 'nufuz'
            ? doldur(M.kilit.nufuz[dil], m.esik_nufuz, nufuzYaz(gorunum.saray_nufuzu, dil))
            : M.kilit[k][dil];
    if (g && m.kilit_politika) kilitMetinleri.push(metin(m.kilit_politika, true));
    if (p && m.kilit_bina) kilitMetinleri.push(metin(m.kilit_bina, false));
    if (!g && !p) kilitMetinleri.push(M.kilit.yok[dil]);
  }
  const kilitNotlari = [...new Set(kilitMetinleri)];

  const calistir = (e: SehirEylem) => {
    void onMudahale(e, guc);
  };
  const bedelMetni = (bedel: number | undefined) => (bedel == null ? '' : doldur(M.bedel[dil], bedel));
  // Düğmenin altındaki önizleme: yeni şans / yeni süre ve bedel.
  const sansOnizleme = (eylem: 'destekle' | 'engelle') => {
    const [once, sonra] = sec?.politika?.[eylem] ?? [];
    return once == null || sonra == null ? '' : doldur(M.sans[dil], once, sonra);
  };
  const kalanOnizleme = (eylem: 'hizlandir' | 'yavaslat') => {
    const k = sec?.bina?.[eylem];
    return k ? doldur(M.kalan[dil], k.once[0], k.once[1], k.sonra[0], k.sonra[1]) : '';
  };
  const yasaDugmeKapali = yukleniyor || !yasaYeterli;
  const binaDugmeKapali = yukleniyor || !binaYeterli;

  const oneriKilitMetni = (k: SehirOneriKilidi, yasa: boolean): string | null => {
    if (!k) return null;
    if (k === 'nufuz') return doldur(M.oneriKilit.nufuz[dil], yasa ? o.esik_yasa : o.esik_bina, nufuzYaz(gorunum.saray_nufuzu, dil));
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
          {gorunum.meslek_nufuzu > 0 && <>{doldur(M.meslekNufuzu[dil], gorunum.rutbe_adi, nufuzYaz(gorunum.meslek_nufuzu, dil))}. </>}
          {gorunum.etki_ozeti.length > 0 && (
            <>
              {M.etkiOzet[dil]}: {gorunum.etki_ozeti.map((e) => `${KANAL[e.kanal][dil]} ${e.yuzde > 0 ? '+' : '−'}${Math.abs(e.yuzde)}%`).join(' · ')}
            </>
          )}
        </p>
      )}

      <h4 className="sehir-alt-baslik">{M.yasalar[dil]}</h4>
      {gorunum.politikalar.length >= gorunum.maks_politika && <p className="sehir-not">{M.yasaDolu[dil]}</p>}
      <div className="sehir-liste">
        {gorunum.politikalar.length === 0 && <p className="sehir-not">{M.yasaYok[dil]}</p>}
        {gorunum.politikalar.map((x) => (
          <Satir key={x.id} simge={x.absurt ? '🎭' : '📜'} ad={x.ad} cipler={cipler(x.etkiler)} detay={detay(x.etkiler, x.aciklama)} />
        ))}
      </div>

      <h4 className="sehir-alt-baslik">{M.binalar[dil]}</h4>
      {gorunum.binalar.length >= gorunum.maks_bina && <p className="sehir-not">{M.binaDolu[dil]}</p>}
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
            cipler={
              <>
                <AsamaSeridi adlar={M.asamaBina} asama={p.asama} dil={dil} />
                {p.neden && <span className={`sehir-cip ${p.neden_yon === -1 ? 's-arti' : 's-eksi'}`}>{p.neden}</span>}
                <span className="sehir-cip">{`${doldur(M.yaklasik[dil], p.tahmini_kalan[0], p.tahmini_kalan[1])}${p.hedef_seviye === 2 ? ` · ${M.yukselt[dil]}` : ''}`}</span>
              </>
            }
            detay={[
              doldur(M.tahminiBitis[dil], p.tahmini_bitis[0], p.tahmini_bitis[1]),
              binaBaski && `${M.eylem.hizlandir[dil]}: ${kalanOnizleme('hizlandir')} · ${bedelMetni(sec?.bedel_bina)}${sec && sec.bina_sohret > 0 ? ` · ${doldur(M.sohret[dil], sec.bina_sohret)}` : ''}`,
              binaBaski && `${M.eylem.yavaslat[dil]}: ${kalanOnizleme('yavaslat')}`,
            ]
              .filter(Boolean)
              .join(' · ')}
            dugmeler={
              binaBaski
                ? [
                    { etiket: M.eylem.hizlandir[dil], disabled: binaDugmeKapali, onClick: () => calistir({ tur: 'bina', eylem: 'hizlandir' }) },
                    { etiket: M.eylem.yavaslat[dil], disabled: binaDugmeKapali, onClick: () => calistir({ tur: 'bina', eylem: 'yavaslat' }) },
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
                  <AsamaSeridi adlar={M.asamaYasa} asama={g.asama} dil={dil} />
                  {g.neden && <span className={`sehir-cip ${g.neden_yon === 1 ? 's-arti' : 's-eksi'}`}>{g.neden}</span>}
                  {cipler(g.etkiler)}
                  <span className="sehir-cip">{g.kalan_yil > 0 ? doldur(M.karar[dil], g.kalan_yil) : M.kararBu[dil]}</span>
                  {g.sans != null && (
                    <span className="sehir-cip">
                      {doldur(M.gecmeSansi[dil], g.sans)}
                      {g.gecme_etiketi ? ` · ${M.gecmeEtiket[g.gecme_etiketi][dil]}` : ''}
                    </span>
                  )}
                </>
              }
              detay={
                [
                  g.sans == null && M.sansGizli[dil],
                  yasaKulis && `${M.eylem.destekle[dil]}: ${sansOnizleme('destekle')} · ${M.eylem.engelle[dil]}: ${sansOnizleme('engelle')} · ${bedelMetni(sec?.bedel_politika)}`,
                ]
                  .filter(Boolean)
                  .join(' · ') || undefined
              }
              dugmeler={
                yasaKulis
                  ? [
                      { etiket: M.eylem.destekle[dil], disabled: yasaDugmeKapali, onClick: () => calistir({ tur: 'politika', eylem: 'destekle' }) },
                      { etiket: M.eylem.engelle[dil], disabled: yasaDugmeKapali, onClick: () => calistir({ tur: 'politika', eylem: 'engelle' }) },
                    ]
                  : undefined
              }
            />
          </div>
        </>
      )}

      {kilitNotlari.map((n) => (
        <p key={n} className="sehir-not">
          {n}
        </p>
      ))}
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
              onClick={() => setGuc(s.kademe as 1 | 2)}
            >
              {M.guc[s.kademe as 1 | 2][dil]}
              <small>{[yasaKulis && bedelMetni(s.bedel_politika), binaBaski && bedelMetni(s.bedel_bina)].filter(Boolean).filter((x, i, a) => a.indexOf(x) === i).join(' / ')}</small>
            </button>
          ))}
        </div>
      )}
      {kulisVar && ((yasaKulis && !yasaYeterli) || (binaBaski && !binaYeterli)) && <p className="sehir-not">{doldur(M.yetmez[dil], sec?.esik ?? m.esik_nufuz)}</p>}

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
