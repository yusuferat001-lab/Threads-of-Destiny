import { useEffect, useMemo, useState } from 'react';
import type { CharacterState, GirisimEkrani, GirisimOnizleme, GirisimOrtakGorunumu } from '../types';
import { girisimBaslat, girisimGetir, girisimOnizle } from '../api';
import { useDil } from '../DilContext';
import { formatPara } from '../format';
import { KararOnay, KararSatiri } from './KararKabuk';

const M = {
  baslik: { tr: '💼 Büyük Girişim', en: '💼 Great Venture' },
  aciklama: {
    tr: 'Para yatırıp birkaç yıl sonra geri almaya çalış. Girişim aşamalara bölünür; yol boyunca karar vermen gereken haberler gelir. Sonuç sürenin sonunda tek zarla belirlenir. Başarısız olursan tecrübe kazanırsın.',
    en: 'Put money in and try to get it back after a few years. The venture runs in stages, with messages on the way that need your decision. The outcome is rolled once at the end. If you fail, you gain experience.',
  },
  yil: { tr: 'yıl', en: 'yrs' },
  sermaye: { tr: 'Sermaye', en: 'Capital' },
  seviye: { tr: '1 · Girişimi seç', en: '1 · Choose the venture' },
  kisa: { tr: 'Kısa girişimler', en: 'Short ventures' },
  uzun: { tr: 'Uzun girişimler', en: 'Long ventures' },
  kalici: { tr: 'Kalıcı kazanç', en: 'Lasting gain' },
  tamamlandi: { tr: 'Tamamlandı', en: 'Completed' },
  tamamlandiDetay: { tr: 'Bu proje başarıyla tamamlandı; kazancı kalıcıdır.', en: 'This project is done; its gain is lasting.' },
  tecrube: { tr: 'tecrübe', en: 'experience' },
  kezBasarildi: { tr: 'kez başarıldı', en: 'times succeeded' },
  asamalar: { tr: 'Aşamalar', en: 'Stages' },
  asama: { tr: 'Aşama', en: 'Stage' },
  ortak: { tr: '2 · Ortak seç', en: '2 · Choose a partner' },
  modul: { tr: '3 · Ek harcamalar', en: '3 · Extra spending' },
  ozet: { tr: 'Özet', en: 'Summary' },
  pesin: { tr: 'Peşin (ortaksız)', en: 'Alone (no partner)' },
  pesinDetay: { tr: 'Tüm sermayeyi sen yatırırsın; kâr da zarar da senindir.', en: 'You put in all the capital; profit and loss are all yours.' },
  pay: { tr: 'payın', en: 'your share' },
  komisyon: { tr: 'komisyon', en: 'commission' },
  ihanet: { tr: 'ihanet', en: 'betrayal' },
  basari: { tr: 'başarı', en: 'success' },
  kar: { tr: 'kâr', en: 'profit' },
  ahlak: { tr: 'ahlak', en: 'morals' },
  sans: { tr: 'şans', en: 'chance' },
  degisir: { tr: 'Şans, kâr ve ek harcama etkileri her yıl koşullara göre yeniden belirlenir; gördüğün sayılar bu yılın sayılarıdır.', en: 'Chances, profits and the effects of extras are redrawn each year with conditions; the numbers you see are this year\'s.' },
  sigorta: { tr: 'başarısızlıkta geri döner', en: 'back on failure' },
  haberIndirim: { tr: 'haber masrafından', en: 'off news costs' },
  odeme: { tr: 'Peşin ödeme', en: 'Up-front payment' },
  basariSansi: { tr: 'Başarı şansı', en: 'Chance of success' },
  netKar: { tr: 'Başarıda net kâr', en: 'Net profit on success' },
  kayip: { tr: 'Başarısızlıkta kayıp', en: 'Loss on failure' },
  sure: { tr: 'Süre', en: 'Duration' },
  yetmiyor: { tr: 'Paran yetmiyor; bir kredi alarak girebilirsin.', en: 'You are short of money; you may enter with a loan.' },
  krediVar: { tr: 'Zaten ödenmemiş bir kredin var; yeni kredi alınamaz.', en: 'You already have an outstanding loan; you cannot take another.' },
  krediYok: { tr: 'Tefeci şu an teklif sunmuyor.', en: 'The moneylender has no offers right now.' },
  mevcutKrediler: { tr: 'Mevcut krediler', en: 'Available loans' },
  kalanBorc: { tr: 'Kalan borç', en: 'Outstanding debt' },
  faiz: { tr: 'faiz', en: 'interest' },
  taksit: { tr: 'taksit', en: 'instalment' },
  krediyleGir: { tr: 'Krediyle başlat', en: 'Start with loan' },
  baslat: { tr: 'Girişimi başlat', en: 'Start the venture' },
  baslatNot: { tr: 'Başlatınca peşin ödeme nakitten düşer.', en: 'The up-front payment leaves your cash when you start.' },
  suren: { tr: 'Sürüyor', en: 'Under way' },
  ilerleme: { tr: 'İlerleme', en: 'Progress' },
  gunluk: { tr: 'Gelişmeler', en: 'Developments' },
  son: { tr: 'Son girişim', en: 'Last venture' },
  basarili: { tr: 'Başarılı', en: 'Succeeded' },
  basarisiz: { tr: 'Başarısız', en: 'Failed' },
  yukleniyor: { tr: 'Yükleniyor…', en: 'Loading…' },
  ortaklikYok: { tr: 'Ortaksız', en: 'No partner' },
};

const PROFIL_KOL: Record<GirisimOrtakGorunumu['profil'], 'sadik' | 'evrensel' | 'sert'> = { zengin: 'sadik', standart: 'evrensel', supheli: 'sert' };
const PROFIL_SIMGE: Record<GirisimOrtakGorunumu['profil'], string> = { zengin: '👑', standart: '🤝', supheli: '🕶️' };

/**
 * İş & Yatırım ekranındaki Büyük Girişim bölümü (Tüccar / Zanaatkâr / Din Adamı): seviye + ortak (3 aday) + ek harcamalar seçilir,
 * gerçek başarı ve kâr yüzdeleri sunucu önizlemesinden gelir. Para yetmezse mevcut krediler listelenir.
 * `yenile` değişince (yıl/ilerleme) ekran sunucudan yeniden okunur.
 */
export function GirisimBolumu({
  stateId,
  paraBirimi,
  yenile,
  onState,
  onHata,
}: {
  stateId: string;
  paraBirimi: string;
  yenile: string;
  onState: (s: CharacterState) => void;
  onHata: (m: string) => void;
}) {
  const { dil } = useDil();
  const [ekran, setEkran] = useState<GirisimEkrani | null>(null);
  const [secim, setSecim] = useState<{ seviye: 1 | 2; proje: 0 | 1 }>({ seviye: 1, proje: 0 });
  const [ortakId, setOrtakId] = useState<string | null>(null);
  const [moduller, setModuller] = useState<string[]>([]);
  const [onizleme, setOnizleme] = useState<GirisimOnizleme | null>(null);
  const [mesgul, setMesgul] = useState(false);

  useEffect(() => {
    let iptal = false;
    girisimGetir(stateId)
      .then((e) => {
        if (iptal) return;
        setEkran(e);
        // Seçili proje tamamlanmışsa (kalıcı) ilk uygun projeye geç.
        setSecim((c) => {
          const s = e.seviyeler.find((x) => x.seviye === c.seviye && x.proje === c.proje);
          if (s && !s.tamamlandi) return c;
          const ilk = e.seviyeler.find((x) => !x.tamamlandi);
          return ilk ? { seviye: ilk.seviye, proje: ilk.proje } : c;
        });
        // Görünen aday listesi yıl değişince yenilenir; seçili ortak artık yoksa peşine dön.
        setOrtakId((o) => (o && e.ortaklar.some((x) => x.id === o) ? o : null));
      })
      .catch((err) => !iptal && onHata(String(err?.message ?? err)));
    return () => {
      iptal = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stateId, yenile]);

  const baslayabilir = !!ekran && ekran.uygun && !ekran.aktif;
  useEffect(() => {
    if (!baslayabilir) {
      setOnizleme(null);
      return;
    }
    let iptal = false;
    girisimOnizle(stateId, { seviye: secim.seviye, proje: secim.proje, ortak_id: ortakId, moduller })
      .then((o) => !iptal && setOnizleme(o))
      .catch(() => !iptal && setOnizleme(null));
    return () => {
      iptal = true;
    };
  }, [stateId, baslayabilir, secim, ortakId, moduller, yenile]);

  const secilenOrtak = useMemo(() => ekran?.ortaklar.find((o) => o.id === ortakId) ?? null, [ekran, ortakId]);
  const sv = ekran?.seviyeler.find((x) => x.seviye === secim.seviye && x.proje === secim.proje);

  async function baslat(krediId?: string) {
    setMesgul(true);
    try {
      const r = await girisimBaslat(stateId, { seviye: secim.seviye, proje: secim.proje, ortak_id: ortakId, moduller }, krediId ?? null);
      onState(r.state);
      setModuller([]);
      setOrtakId(null);
    } catch (err) {
      onHata(String((err as Error)?.message ?? err));
    } finally {
      setMesgul(false);
    }
  }

  if (!ekran) {
    return (
      <div className="girisim-bolum">
        <h3 className="tam-baslik">{M.baslik[dil]}</h3>
        <p className="kk-alt">{M.yukleniyor[dil]}</p>
      </div>
    );
  }

  const yuzde = (x: number) => `%${Math.round(x)}`;
  const isaretli = (x: number) => `${x > 0 ? '+' : ''}${x}`;
  const para = (x: number) => `${formatPara(x)} ${paraBirimi}`;
  const yetmiyor = !!onizleme && ekran.para < onizleme.toplam_odeme;
  const aktifKredi = ekran.kredi.aktifKredi;
  const son = ekran.gecmis.length > 0 ? ekran.gecmis[ekran.gecmis.length - 1] : null;

  // ── Sürmekte olan girişim ──
  if (ekran.aktif) {
    const a = ekran.aktif;
    return (
      <div className="girisim-bolum">
        <h3 className="tam-baslik">{M.baslik[dil]}</h3>
        <div className="kk-liste kk-secimler">
          <KararSatiri
            kol="sadik"
            simge={a.ikon}
            dal={M.suren[dil]}
            ad={a.ad}
            cipler={
              <>
                <span className="kk-cip">⏳ {a.isleyen}/{a.sure} {M.yil[dil]}</span>
                <span className={`kk-cip ${a.basari_yuzdesi >= 50 ? 's-arti' : 's-eksi'}`}>🎯 {yuzde(a.basari_yuzdesi)}</span>
                <span className="kk-cip s-gider">💰 {para(a.oyuncu_sermaye)}</span>
                <span className="kk-cip">{a.profil_ad}</span>
                {a.kalici && <span className="kk-cip s-arti">✨ {M.kalici[dil]}</span>}
              </>
            }
            detay={
              <>
                {M.netKar[dil]}: {para(a.net_kar)}
                {a.ortak ? ` · ${a.ortak.ad} (${a.ortak.unvan})` : ` · ${M.ortaklikYok[dil]}`}
              </>
            }
          />
          {a.asamalar.map((x, i) => (
            <KararSatiri
              key={`asama-${i}`}
              kol={x.durum === 'surer' ? 'sadik' : 'evrensel'}
              simge={x.durum === 'bitti' ? '✔️' : x.durum === 'surer' ? '▶️' : '○'}
              dal={`${M.asama[dil]} ${i + 1}/${a.asamalar.length} · ${x.yillar[0] === x.yillar[1] ? x.yillar[0] : `${x.yillar[0]}–${x.yillar[1]}`}. ${M.yil[dil]}`}
              ad={x.ad}
            />
          ))}
          {a.gunluk.slice(-5).reverse().map((g, i) => (
            <KararSatiri key={`${g.yil}-${i}`} simge={g.ikon} dal={`${M.gunluk[dil]} · ${g.yil}`} ad={g.metin} />
          ))}
        </div>
      </div>
    );
  }

  // ── Başlatılamıyorsa ──
  if (!ekran.uygun) {
    return (
      <div className="girisim-bolum">
        <h3 className="tam-baslik">{M.baslik[dil]}</h3>
        <p className="kk-alt">{ekran.neden}</p>
      </div>
    );
  }

  // ── Yeni girişim ──
  const pay = secilenOrtak ? secilenOrtak.oyuncu_payi : 1;
  return (
    <div className="girisim-bolum">
      <h3 className="tam-baslik">{M.baslik[dil]}</h3>
      <p className="kk-alt">{M.aciklama[dil]}</p>
      <p className="kk-alt">{M.degisir[dil]}</p>
      {son && (
        <div className="kk-liste kk-kucuk">
          <KararSatiri kol={son.basarili ? 'sadik' : 'sert'} simge={son.basarili ? '🏆' : '💥'} dal={`${M.son[dil]} · ${son.yil}`} ad={son.basarili ? `${M.basarili[dil]} · +${para(son.kar)}` : `${M.basarisiz[dil]} · −${para(son.sermaye)}`} />
        </div>
      )}

      <h4>{M.seviye[dil]}</h4>
      {([1, 2] as const).map((svNo) => (
        <div key={svNo}>
          <p className="kk-alt">{svNo === 1 ? M.kisa[dil] : M.uzun[dil]}</p>
          <div className="kk-liste kk-secimler kk-ikili">
            {ekran.seviyeler
              .filter((s) => s.seviye === svNo)
              .map((s) => (
                <KararSatiri
                  key={s.tur_id}
                  kol={s.profil === 'riskli' ? 'sert' : s.profil === 'guvenli' ? 'sadik' : 'evrensel'}
                  simge={s.ikon}
                  dal={`${s.sure[0]}–${s.sure[1]} ${M.yil[dil]} · ${s.profil_ad}`}
                  ad={s.ad}
                  cipler={
                    <>
                      <span className="kk-cip s-gider">{M.sermaye[dil]}: {para(s.sermaye)}</span>
                      <span className="kk-cip">🎯 {yuzde(s.taban_basari)}</span>
                      {s.profil_basari !== 0 && (
                        <span className={`kk-cip ${s.profil_basari > 0 ? 's-arti' : 's-eksi'}`}>
                          {isaretli(s.profil_basari)} {M.sans[dil]} · {isaretli(s.profil_kar_yuzde)}% {M.kar[dil]}
                        </span>
                      )}
                      {s.tecrube_bonus > 0 && <span className="kk-cip s-arti">+{s.tecrube_bonus} {M.tecrube[dil]}</span>}
                      {s.kalici && s.kalici_bonus && <span className="kk-cip s-arti">✨ {M.kalici[dil]} +%{s.kalici_bonus[0]}–{s.kalici_bonus[1]}</span>}
                      {!s.kalici && s.basari_sayisi > 0 && <span className="kk-cip">✔ {s.basari_sayisi} {M.kezBasarildi[dil]}</span>}
                      {s.tamamlandi && <span className="kk-cip s-arti">✔ {M.tamamlandi[dil]}</span>}
                    </>
                  }
                  detay={
                    <>
                      {s.tamamlandi ? M.tamamlandiDetay[dil] : s.aciklama}
                      {' '}
                      {M.asamalar[dil]}: {s.asamalar.join(' → ')}
                    </>
                  }
                  secili={secim.seviye === s.seviye && secim.proje === s.proje}
                  disabled={mesgul || s.tamamlandi}
                  onClick={() => setSecim({ seviye: s.seviye, proje: s.proje })}
                />
              ))}
          </div>
        </div>
      ))}

      <h4>{M.ortak[dil]}</h4>
      <div className="kk-liste kk-secimler kk-ikili">
        <KararSatiri kol="evrensel" simge="🧍" ad={M.pesin[dil]} detay={M.pesinDetay[dil]} secili={ortakId === null} disabled={mesgul} onClick={() => setOrtakId(null)} />
        {ekran.ortaklar.map((o) => (
          <KararSatiri
            key={o.id}
            kol={PROFIL_KOL[o.profil]}
            simge={PROFIL_SIMGE[o.profil]}
            dal={o.unvan}
            ad={o.ad}
            cipler={
              <>
                <span className="kk-cip">{M.pay[dil]} {yuzde(o.oyuncu_payi * 100)}</span>
                <span className="kk-cip s-gider">{M.komisyon[dil]} {yuzde(o.prim)}</span>
                <span className="kk-cip s-eksi">{M.ihanet[dil]} {yuzde(o.ihanet)}</span>
                {o.basari !== 0 && <span className={`kk-cip ${o.basari > 0 ? 's-arti' : 's-eksi'}`}>{isaretli(o.basari)} {M.basari[dil]}</span>}
              </>
            }
            secili={ortakId === o.id}
            disabled={mesgul}
            onClick={() => setOrtakId(o.id)}
          />
        ))}
      </div>

      <h4>{M.modul[dil]}</h4>
      <div className="kk-liste kk-secimler kk-ikili">
        {ekran.moduller.map((m) => {
          const secili = moduller.includes(m.id);
          const maliyet = sv ? Math.round(sv.sermaye * m.maliyet_orani * pay) : 0;
          return (
            <KararSatiri
              key={m.id}
              kol="evrensel"
              simge={m.ikon}
              ad={m.ad}
              cipler={
                <>
                  <span className="kk-cip s-gider">{para(maliyet)}</span>
                  {m.basari !== 0 && <span className="kk-cip s-arti">+{m.basari} {M.basari[dil]}</span>}
                  {m.kar_yuzde !== 0 && <span className="kk-cip s-arti">+{m.kar_yuzde}% {M.kar[dil]}</span>}
                  {m.ahlak !== 0 && <span className={`kk-cip ${m.ahlak > 0 ? 's-arti' : 's-eksi'}`}>{isaretli(m.ahlak)} {M.ahlak[dil]}</span>}
                  {m.sigorta_yuzde > 0 && <span className="kk-cip s-arti">↩ %{m.sigorta_yuzde} {M.sigorta[dil]}</span>}
                  {m.haber_indirim_yuzde > 0 && <span className="kk-cip s-arti">−%{m.haber_indirim_yuzde} {M.haberIndirim[dil]}</span>}
                </>
              }
              detay={m.not}
              secili={secili}
              disabled={mesgul}
              onClick={() => setModuller((l) => (secili ? l.filter((x) => x !== m.id) : [...l, m.id]))}
            />
          );
        })}
      </div>

      {onizleme && (
        <>
          <h4>{M.ozet[dil]}</h4>
          <div className="kk-liste kk-kucuk">
            <KararSatiri
              kol="sadik"
              simge="🧾"
              ad={`${M.odeme[dil]}: ${para(onizleme.toplam_odeme)}`}
              cipler={
                <>
                  <span className={`kk-cip ${onizleme.basari_yuzdesi >= 50 ? 's-arti' : 's-eksi'}`}>🎯 {M.basariSansi[dil]} {yuzde(onizleme.basari_yuzdesi)}</span>
                  <span className="kk-cip s-arti">{M.netKar[dil]} +{para(onizleme.net_kar)}</span>
                  <span className="kk-cip s-eksi">{M.kayip[dil]} −{para(onizleme.kayip)}</span>
                  {onizleme.sigorta_yuzde > 0 && <span className="kk-cip s-arti">↩ %{onizleme.sigorta_yuzde} {M.sigorta[dil]}</span>}
                  <span className="kk-cip">{M.sure[dil]} {onizleme.sure[0]}–{onizleme.sure[1]} {M.yil[dil]}</span>
                </>
              }
            />
          </div>
        </>
      )}

      {yetmiyor && (
        <>
          <h4>🏦 {M.mevcutKrediler[dil]}</h4>
          <p className="kk-alt">{M.yetmiyor[dil]}</p>
          {aktifKredi ? (
            <p className="kk-alt">
              {M.krediVar[dil]} {M.kalanBorc[dil]}: {para(aktifKredi.kalanBorc)}
            </p>
          ) : ekran.kredi.teklifler.length === 0 ? (
            <p className="kk-alt">{M.krediYok[dil]}</p>
          ) : (
            <div className="kk-liste kk-secimler">
              {ekran.kredi.teklifler.map((t) => {
                const yeter = ekran.para + t.tutar >= (onizleme?.toplam_odeme ?? 0);
                return (
                  <KararSatiri
                    key={t.id}
                    kol="sadik"
                    simge="💰"
                    dal={`${t.vade} ${M.yil[dil]}`}
                    ad={para(t.tutar)}
                    cipler={
                      <>
                        <span className="kk-cip">{M.faiz[dil]} {yuzde(t.faiz * 100)}</span>
                        <span className="kk-cip s-gider">{M.taksit[dil]} {para(t.taksit)}</span>
                      </>
                    }
                    eylem={{ etiket: M.krediyleGir[dil], disabled: mesgul || !yeter, onClick: () => baslat(t.id) }}
                  />
                );
              })}
            </div>
          )}
        </>
      )}

      <KararOnay not={M.baslatNot[dil]} etiket={M.baslat[dil]} disabled={mesgul || !onizleme || yetmiyor} onClick={() => baslat()} />
    </div>
  );
}
