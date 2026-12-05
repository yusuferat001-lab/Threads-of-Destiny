/**
 * Şehir politikaları, şehir binaları ve Saray Nüfuzu çekirdeği (§55, docs/referans/16-politika-bina-aile.md).
 *
 * Bu modül SAF tutulur: `stateManager`'dan içe aktarma yok (createCharacter bunu çağırır → döngü olmasın).
 * Etiketleri doğrudan `state.etiketler` üzerinde senkronlar; oyuncuya görünen mesajları `T()` ile üretir.
 * Etki yüzdeleri `data/sehir.ts`'te; burada yalnız toplama/tavan/zamanlama mantığı vardır.
 */
import type { CharacterState, Cag, SehirDurumu, SehirBinaProjesi, SehirGundemi } from "../types";
import { T } from "../i18n";
import {
  SEHIR_SABITLERI as S,
  HAYIR_BINALARI,
  GUNDEM_NEDENLERI,
  BINA_NEDENLERI,
  MESLEK_HEDEF,
  politikaGetir,
  politikaHavuzu,
  politikaAdi,
  binaGetir,
  binaHavuzu,
  binaAdi,
  type SehirKanal,
  type SehirEtkisi,
} from "../data/sehir";

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const aralik = ([a, b]: readonly [number, number]) => a + Math.floor(Math.random() * (b - a + 1));
const sec = <T>(liste: readonly T[]): T => liste[Math.floor(Math.random() * liste.length)];

/** Yıllık işlemden dönen, oyuncuya yazılacak olay (motor `hayatOlayiEkle` + `zamanAnlatimi` ile bağlar). */
export interface SehirOlayi {
  ikon: string;
  /** Hayat hikâyesine yazılan kısa başlık (TR kanonik; motor T() ile çevirir). */
  baslik: string;
  /** Yıl anlatımına eklenen cümle (zaten T() ile çevrilmiş). */
  mesaj: string;
}

// ── Başlangıç ────────────────────────────────────────────────────────────────
/** Boş durum (eski kayıt göçü için): politika/bina yok, nüfuz 0, zamanlayıcılar yakın gelecekte. */
export function bosSehirDurumu(yil: number): SehirDurumu {
  return {
    binalar: [],
    bina_proje: null,
    politikalar: [],
    gundem: null,
    saray_nufuzu: 0,
    sonraki_politika_yili: yil + aralik(S.POLITIKA_ARALIGI),
    sonraki_bina_yili: yil + aralik(S.BINA_ARALIGI),
    mudahale_yili: -9999,
    gundem_yatirim: 0,
    son_hukumdar: null,
    sonraki_saray_istegi_yili: yil + aralik(S.SARAY_ISTEGI_ARALIGI),
  };
}

/** Doğuşta her hayata farklı bir şehir dünyası: çağ+ülkeye göre 1 politika + 1 bina (seviye 1). */
export function sehirBaslat(cag: Cag, bolge: string, yil: number, hukumdar: string | null): SehirDurumu {
  const d = bosSehirDurumu(yil);
  const pHavuz = politikaHavuzu(cag, bolge);
  const bHavuz = binaHavuzu(cag);
  if (pHavuz.length) d.politikalar.push({ id: sec(pHavuz).id, baslangic_yili: yil });
  if (bHavuz.length) d.binalar.push({ id: sec(bHavuz).id, seviye: 1 });
  d.son_hukumdar = hukumdar;
  return d;
}

// ── Etkiler ──────────────────────────────────────────────────────────────────
function aktifEtkiler(state: CharacterState): SehirEtkisi[] {
  const sehir = state.sehir;
  if (!sehir) return [];
  const liste: SehirEtkisi[] = [];
  for (const p of sehir.politikalar) {
    const t = politikaGetir(p.id);
    if (t) liste.push(...t.etkiler);
  }
  for (const b of sehir.binalar) {
    const t = binaGetir(b.id);
    if (t) liste.push(...t.seviyeEtkileri[b.seviye - 1]);
  }
  return liste;
}

/**
 * Oyuncunun mesleği için bir kanaldaki NET şehir etkisi (%, politika + bina toplamı, ±KANAL_TAVANI).
 * Meslek yoksa yalnız "herkes" etkileri sayılır.
 */
export function sehirEtkiToplami(state: CharacterState, kanal: SehirKanal, meslek: string = state.meslek): number {
  const hedef = MESLEK_HEDEF[meslek];
  let toplam = 0;
  for (const e of aktifEtkiler(state)) {
    if (e.kanal !== kanal) continue;
    if (e.hedef === "herkes" || e.hedef === hedef) toplam += e.yuzde;
  }
  return clamp(toplam, -S.KANAL_TAVANI, S.KANAL_TAVANI);
}

/** Çarpan biçimi: 1 + yüzde/100 (gelir ×1,06; gider ×0,95 gibi). */
export function sehirCarpani(state: CharacterState, kanal: SehirKanal, meslek: string = state.meslek): number {
  return 1 + sehirEtkiToplami(state, kanal, meslek) / 100;
}

/** Ekran/döküm için: oyuncuya uygulanan her kanalın net yüzdesi (0 olanlar atlanır). */
export function sehirEtkiOzeti(state: CharacterState): { kanal: SehirKanal; yuzde: number }[] {
  const kanallar: SehirKanal[] = ["gelir", "gider", "vergi", "suc", "mutluluk", "saglik", "veba"];
  return kanallar
    .map((kanal) => ({ kanal, yuzde: sehirEtkiToplami(state, kanal) }))
    .filter((k) => k.yuzde !== 0);
}

// ── Etiketler ────────────────────────────────────────────────────────────────
/** `politika:<id>` / `bina:<id>:<seviye>` (+ seviyesiz `bina:<id>`), `sehir_gundem`, `sehir_insaat` etiketlerini durumla eşler (olay kapıları için). */
export function sehirEtiketleriniSenkronla(state: CharacterState): void {
  state.etiketler = state.etiketler.filter((e) => !e.startsWith("politika:") && !e.startsWith("bina:") && e !== "sehir_gundem" && e !== "sehir_insaat" && e !== "sehir_saray_istegi");
  for (const p of state.sehir.politikalar) state.etiketler.push(`politika:${p.id}`);
  for (const b of state.sehir.binalar) state.etiketler.push(`bina:${b.id}:${b.seviye}`, `bina:${b.id}`); // `bina:<id>` = her seviye
  if (state.sehir.gundem) state.etiketler.push("sehir_gundem"); // oylanan yasa var (olay kapısı)
  if (state.sehir.bina_proje) state.etiketler.push("sehir_insaat"); // süren inşaat var (olay kapısı)
  // Saraydan istek: zamanı geldi ve oyuncu sarayla ilişkili (rütbe ≥2) → istek olayları açılır.
  if (typeof state.sehir.sonraki_saray_istegi_yili === "number" && state.yil >= state.sehir.sonraki_saray_istegi_yili && (state.rutbe_seviye ?? 1) >= 2) {
    state.etiketler.push("sehir_saray_istegi");
  }
}

// ── Bina süresi ──────────────────────────────────────────────────────────────
/** Yeni bina projesi: Planlama + Yapım (başlangıç 10–12 yıl) + Tamamlama aşama süreleri zarlanır. */
export function binaProjesiOlustur(id: string, hedef: 1 | 2, yil: number): SehirBinaProjesi {
  const plan = aralik(S.BINA_PLAN_SURESI);
  const yapim = clamp(aralik(S.BINA_YAPIM_SURESI), S.SURE_MIN, S.SURE_MAX);
  const son = aralik(S.BINA_TAMAMLAMA_SURESI);
  return { id, hedef_seviye: hedef, baslangic_yili: yil, toplam_yil: plan + yapim + son, plan_yil: plan, son_yil: son, gecen_yil: 0, sonraki_olay_yili: yil + aralik(S.BINA_OLAY_ARALIGI) };
}

/** Projenin aşama süreleri (yıl). Eski kayıtlarda aşama alanları yoksa toplamdan türetilir. */
export function projeSureleri(p: SehirBinaProjesi): { plan: number; temel: number; insaat: number; son: number; yapim: number } {
  const plan = p.plan_yil ?? Math.round(p.toplam_yil * 0.2);
  const son = p.son_yil ?? 1;
  const yapim = Math.max(1, p.toplam_yil - plan - son);
  const temel = Math.max(1, Math.round(yapim * S.TEMEL_ORANI));
  return { plan, temel, insaat: Math.max(0, yapim - temel), son, yapim };
}

/** Yapım süresi ±yıl kaydığında projenin yeni toplamı: yapım 6–25 yıl, geçen yılın altına inmez. */
function kaydirilmisToplam(p: SehirBinaProjesi, yil: number): number {
  const { plan, son } = projeSureleri(p);
  const alt = Math.max(p.gecen_yil, Math.min(plan + son + S.SURE_MIN, p.toplam_yil));
  const ust = Math.max(alt, plan + son + S.SURE_MAX);
  return clamp(p.toplam_yil + yil, alt, ust);
}

/** Projenin yapım süresini ±yıl kaydırır (planlama ve tamamlama sabit); yapım 6–25 yıl, geçen yılın üstünde. */
export function projeSureKaydir(state: CharacterState, yil: number): void {
  const p = state.sehir.bina_proje;
  if (!p) return;
  p.toplam_yil = kaydirilmisToplam(p, yil);
}

/** Oyuncuya gösterilen tahmini kalan süre aralığı (yıl): kesin sayı değil; ±1…2 belirsizlik. */
export function projeTahminiKalan(state: CharacterState): [number, number] | null {
  const p = state.sehir?.bina_proje;
  if (!p) return null;
  const kalan = Math.max(1, Math.ceil(p.toplam_yil - p.gecen_yil));
  const sapma = kalan <= 3 ? 1 : 2;
  return [Math.max(1, kalan - sapma), kalan + sapma];
}

// ── Saray nüfuzu / politika şansı ───────────────────────────────────────────
export function nufuzDegistir(state: CharacterState, delta: number): void {
  state.sehir.saray_nufuzu = clamp(Math.round((state.sehir.saray_nufuzu + delta) * 10) / 10, 0, 100); // meslek gücü 0,5 adımlı; 1 ondalık
}

export function gundemSansiDegistir(state: CharacterState, delta: number): void {
  const g = state.sehir.gundem;
  if (!g) return;
  g.sans = clamp(Math.round(g.sans + delta), S.SANS_MIN, S.SANS_MAX);
}

/** Hükümdar değişti: nüfuz yarıya iner; bekleyen gündem %50 ihtimalle iptal olur. */
export function sehirKralDegisti(state: CharacterState): SehirOlayi[] {
  const olaylar: SehirOlayi[] = [];
  const d = state.sehir;
  d.saray_nufuzu = Math.floor(d.saray_nufuzu * S.NUFUZ_KRAL_DEGISIMI_KALAN);
  if (d.gundem && Math.random() < 0.5) {
    d.gundem = null;
    d.gundem_yatirim = 0;
    d.sonraki_politika_yili = state.yil + aralik(S.POLITIKA_ARALIGI);
    olaylar.push({
      ikon: "📜",
      baslik: "Yeni hükümdar bekleyen düzenlemeyi rafa kaldırdı",
      mesaj: T(state.dil, "📜 Yeni hükümdar, bekleyen düzenlemeyi rafa kaldırdı."),
    });
  }
  return olaylar;
}

// ── Yıllık işleme ────────────────────────────────────────────────────────────
function politikaAdiGetir(state: CharacterState, id: string): string {
  const t = politikaGetir(id);
  return t ? politikaAdi(t, state.bolge) : id;
}
function binaAdiGetir(state: CharacterState, id: string): string {
  const t = binaGetir(id);
  return t ? binaAdi(t, state.bolge) : id;
}

/**
 * Yıl sonu: aşınma, gündem/politika döngüsü, bina projesi, mutluluk/sağlık/suç yansıması.
 * `donemSureSinyali` olaylarını (savaş/veba/kıtlık başlangıcı) bu yılın durumundan okur; bu yüzden
 * `buyukSavasKontrolEt` / `vebaYillikKontrol` SONRASINDA çağrılmalıdır.
 */
export function sehirYillikUygula(state: CharacterState, yasArtisi: number): SehirOlayi[] {
  const olaylar: SehirOlayi[] = [];
  const d = state.sehir;
  if (!d) return olaylar;
  for (let i = 1; i <= Math.max(1, yasArtisi); i++) {
    const yil = state.yil - yasArtisi + i;
    nufuzAsin(d);
    nufuzDegistir(state, meslekGucuNufuzu(state)); // mesleğin gücü sarayda sözünü büyütür
    sarayIstegiZamanla(state, yil);
    politikaDongusu(state, yil, olaylar);
    binaDongusu(state, yil, olaylar);
  }
  yansimaUygula(state, yasArtisi);
  sehirEtiketleriniSenkronla(state);
  return olaylar;
}

/**
 * Saraydan istek zamanı: zamanı gelince `sehir_saray_istegi` etiketi açılır (olay kapısı); istek olayı seçilince
 * (`sehirOlayEtkisiUygula` değil, motor) zamanlayıcı yeniden kurulur. Yalnız rütbe ≥2 hayatlarda açılır.
 */
function sarayIstegiZamanla(state: CharacterState, yil: number): void {
  const d = state.sehir;
  if (typeof d.sonraki_saray_istegi_yili !== "number") d.sonraki_saray_istegi_yili = yil + aralik(S.SARAY_ISTEGI_ARALIGI);
}

/** Saray isteği olayı gösterildi/seçildi: bir sonraki isteğin zamanını kur. */
export function sarayIstegiTamamlandi(state: CharacterState): void {
  state.sehir.sonraki_saray_istegi_yili = state.yil + aralik(S.SARAY_ISTEGI_ARALIGI);
  sehirEtiketleriniSenkronla(state);
}

/** Yıllık aşınma nüfuza göre kademelidir (nüfuz > eşik → o kademenin aşınması; en yüksek sağlanan eşik geçerli). */
export function nufuzAsinmaMiktari(nufuz: number): number {
  let asinma = 0;
  for (const [esik, miktar] of S.NUFUZ_ASINMA_KADEMELERI) if (esik === 0 || nufuz > esik) asinma = miktar;
  return asinma;
}

function nufuzAsin(d: SehirDurumu): void {
  d.saray_nufuzu = Math.max(0, d.saray_nufuzu - nufuzAsinmaMiktari(d.saray_nufuzu));
}

/** Destek puanını (5–95) gerçek geçme ihtimaline (%) çevirir: bant tablosu `GECME_BANTLARI` (40 altı kesin kalır). */
export function gecmeOlasiligi(destek: number): number {
  let p = 0;
  for (const [alt, yuzde] of S.GECME_BANTLARI) if (destek >= alt) p = yuzde;
  return p;
}

/** Destek puanının bant etiketi (kalir · zor · dengeli · olasi · guclu · kesin). */
export function gecmeEtiketi(destek: number): string {
  let e = S.GECME_BANTLARI[0][2];
  for (const [alt, , etiket] of S.GECME_BANTLARI) if (destek >= alt) e = etiket;
  return e;
}

/** Her yıl (gündem başladığı yıl hariç) çoğunlukla destek ±4–10 kayar ve kısa bir neden kaydedilir. */
function gundemDalgalan(state: CharacterState, yil: number): void {
  const g = state.sehir.gundem;
  if (!g || yil <= g.geldi_yili || Math.random() >= S.GUNDEM_DALGALANMA_IHTIMALI) return;
  const yon: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
  const neden = sec(GUNDEM_NEDENLERI.filter((n) => n.yon === yon));
  gundemSansiDegistir(state, yon * aralik(S.GUNDEM_DALGALANMA));
  g.neden = { id: neden.id, yil };
}

/** Yeni yasa/kaldırma gündemi: Teklif + Görüşme (1–2 yıl'ar) + 1 yıl Oylama; karar son yılın sonunda (şans oylamada atılır). */
export function gundemOlustur(tur: "yasa" | "kaldirma", id: string, yil: number, sans = aralik(tur === "yasa" ? S.YASA_SANS_ARALIGI : S.KALDIRMA_SANS_ARALIGI)): SehirGundemi {
  const teklif = aralik(S.GUNDEM_TEKLIF_SURESI);
  const gorusme = aralik(S.GUNDEM_GORUSME_SURESI);
  return { tur, id, sans, geldi_yili: yil, karar_yili: yil + teklif + gorusme + S.GUNDEM_OYLAMA_SURESI, teklif_yil: teklif, gorusme_yil: gorusme };
}

function politikaDongusu(state: CharacterState, yil: number, olaylar: SehirOlayi[]): void {
  const d = state.sehir;
  // Karar zamanı geldi mi?
  if (d.gundem && yil >= d.gundem.karar_yili) {
    const g = d.gundem;
    const kabul = Math.random() * 100 < gecmeOlasiligi(g.sans);
    const ad = politikaAdiGetir(state, g.id);
    if (g.tur === "yasa") {
      if (kabul && d.politikalar.length < S.MAKS_POLITIKA && !d.politikalar.some((p) => p.id === g.id)) {
        d.politikalar.push({ id: g.id, baslangic_yili: yil });
        olaylar.push({
          ikon: "📜",
          baslik: T(state.dil, "Yasa çıktı: {0}", [ad]),
          mesaj: T(state.dil, "📜 Sarayda oylandı: {0} yürürlüğe girdi.", [ad]),
        });
      } else {
        olaylar.push({
          ikon: "📜",
          baslik: T(state.dil, "Yasa reddedildi: {0}", [ad]),
          mesaj: T(state.dil, "📜 {0} teklifi sarayda reddedildi.", [ad]),
        });
      }
    } else {
      if (kabul) {
        d.politikalar = d.politikalar.filter((p) => p.id !== g.id);
        olaylar.push({
          ikon: "📜",
          baslik: T(state.dil, "Yasa kalktı: {0}", [ad]),
          mesaj: T(state.dil, "📜 {0} kaldırıldı.", [ad]),
        });
      } else {
        olaylar.push({
          ikon: "📜",
          baslik: T(state.dil, "Yasa yürürlükte kaldı: {0}", [ad]),
          mesaj: T(state.dil, "📜 {0} kaldırılmak istendi; oylamayı geçmedi.", [ad]),
        });
      }
    }
    d.gundem = null;
    d.gundem_yatirim = 0;
    d.sonraki_politika_yili = yil + aralik(S.POLITIKA_ARALIGI);
    return;
  }
  gundemDalgalan(state, yil);
  // Yeni gündem zamanı mı?
  if (!d.gundem && yil >= d.sonraki_politika_yili) {
    if (d.politikalar.length < S.MAKS_POLITIKA) {
      const aday = politikaHavuzu(state.cag, state.bolge).filter((p) => !d.politikalar.some((a) => a.id === p.id));
      if (aday.length === 0) {
        d.sonraki_politika_yili = yil + aralik(S.POLITIKA_ARALIGI);
        return;
      }
      const secilen = sec(aday);
      d.gundem = gundemOlustur("yasa", secilen.id, yil);
      const ad = politikaAdi(secilen, state.bolge);
      olaylar.push({
        ikon: "📜",
        baslik: T(state.dil, "Sarayda yeni bir düzenleme konuşuluyor: {0}", [ad]),
        mesaj: T(state.dil, "📜 Sarayda yeni bir düzenleme konuşuluyor: {0}.", [ad]),
      });
    } else {
      const hedef = sec(d.politikalar);
      d.gundem = gundemOlustur("kaldirma", hedef.id, yil);
      const ad = politikaAdiGetir(state, hedef.id);
      olaylar.push({
        ikon: "📜",
        baslik: T(state.dil, "Bir yasanın kaldırılması konuşuluyor: {0}", [ad]),
        mesaj: T(state.dil, "📜 {0} için kaldırma oylaması gündemde.", [ad]),
      });
    }
    d.gundem_yatirim = 0;
  }
}

function binaDongusu(state: CharacterState, yil: number, olaylar: SehirOlayi[]): void {
  const d = state.sehir;
  const proje = d.bina_proje;
  if (!proje) {
    if (yil < d.sonraki_bina_yili) return;
    const teklifler: { id: string; hedef: 1 | 2 }[] = [];
    if (d.binalar.length < S.MAKS_BINA) {
      for (const b of binaHavuzu(state.cag)) if (!d.binalar.some((x) => x.id === b.id)) teklifler.push({ id: b.id, hedef: 1 });
    }
    for (const b of d.binalar) if (b.seviye < S.MAKS_BINA_SEVIYE) teklifler.push({ id: b.id, hedef: 2 });
    if (teklifler.length === 0) {
      d.sonraki_bina_yili = yil + aralik(S.BINA_ARALIGI);
      return;
    }
    const t = sec(teklifler);
    d.bina_proje = binaProjesiOlustur(t.id, t.hedef, yil);
    const ad = binaAdiGetir(state, t.id);
    olaylar.push({
      ikon: "🏗️",
      baslik: T(state.dil, "İnşaat başladı: {0}", [ad]),
      mesaj: T(state.dil, "🏗️ {0} için inşaat başladı.", [ad]),
    });
    return;
  }
  proje.gecen_yil += 1;
  // Dönem olayları (bu yıl başlayanlar) toplam süreyi bir kez kaydırır; neden ekranda yazar.
  const donemEtki = (sure: number, neden: string) => {
    projeSureKaydir(state, sure);
    proje.neden = { id: neden, yil };
  };
  if (state.buyuk_savas?.baslangicYili === yil) donemEtki(S.SURE_SAVAS, "savas_cikti");
  if (state.veba?.aktif && state.veba.baslangicYili === yil) donemEtki(S.SURE_VEBA, "veba_isci");
  const donem = state.ulke.donem;
  if (donem && donem.baslangicYili === yil) {
    if (donem.tur === "kitlik") donemEtki(S.SURE_KITLIK, "kitlik_vurdu");
    else if (donem.tur === "durgunluk") donemEtki(S.SURE_DURGUNLUK, "durgunluk");
    else if (donem.tur === "bolluk") donemEtki(S.SURE_BOLLUK, "bolluk_hiz");
  }
  // Rastgele inşaat olayı (2–3 yılda bir): kral kaynak ayırdı / soylu bağış yaptı / malzeme gecikti …; yapım ±2–3 yıl kayar.
  if (proje.sonraki_olay_yili === undefined) proje.sonraki_olay_yili = yil + aralik(S.BINA_OLAY_ARALIGI);
  if (yil >= proje.sonraki_olay_yili && proje.gecen_yil < proje.toplam_yil) {
    const yon: 1 | -1 = Math.random() < 0.5 ? 1 : -1; // −: kısalır, +: uzar
    const neden = sec(BINA_NEDENLERI.filter((n) => n.yon === yon && !n.donem));
    projeSureKaydir(state, yon * aralik(S.BINA_OLAY_SURESI));
    proje.neden = { id: neden.id, yil };
    proje.sonraki_olay_yili = yil + aralik(S.BINA_OLAY_ARALIGI);
  }
  // Mevcut politikalar bina hızını ±1 yıl oynatabilir (zanaat/ticaret destekli politikalar süreyi kısaltır).
  if (proje.gecen_yil >= proje.toplam_yil) {
    const mevcut = d.binalar.find((b) => b.id === proje.id);
    if (mevcut) mevcut.seviye = proje.hedef_seviye;
    else if (d.binalar.length < S.MAKS_BINA) d.binalar.push({ id: proje.id, seviye: proje.hedef_seviye });
    const ad = binaAdiGetir(state, proje.id);
    olaylar.push({
      ikon: "🏛️",
      baslik: T(state.dil, "Tamamlandı: {0}", [ad]),
      mesaj: T(state.dil, "🏛️ {0} tamamlandı.", [ad]),
    });
    d.bina_proje = null;
    d.sonraki_bina_yili = yil + aralik(S.BINA_ARALIGI);
  }
}

/** Mutluluk/sağlık/suç kanallarının yıllık yansıması (gelir/gider/vergi/veba ayrı kancalardan gelir). */
function yansimaUygula(state: CharacterState, yasArtisi: number): void {
  const mut = sehirEtkiToplami(state, "mutluluk");
  if (mut) state.mutluluk = clamp(state.mutluluk + mut * S.MUTLULUK_PUAN_PER_YUZDE * yasArtisi, 0, 100);
  const sag = sehirEtkiToplami(state, "saglik");
  if (sag) state.saglik = clamp(state.saglik + sag * S.SAGLIK_PUAN_PER_YUZDE * yasArtisi, 0, 100);
  const suc = sehirEtkiToplami(state, "suc");
  if (suc && state.suc_seviyesi > 0) {
    const carpan = 1 + suc * S.SUC_PER_YUZDE;
    state.suc_seviyesi = Math.max(0, state.suc_seviyesi * Math.pow(Math.max(0, carpan), yasArtisi));
  }
}

/**
 * Olay sonucunun şehir alanları (saray_nufuzu_artis / bina_sure / politika_sans); alan yoksa hiçbir şey yapmaz.
 * Etkiler olay verisindeki sayıyla aynen uygulanır (nüfuz seviyesi etkiyi büyütmez); süre kayması en çok ±4.
 */
export function sehirOlayEtkisiUygula(
  state: CharacterState,
  etki: { saray_nufuzu_artis?: number; bina_sure?: number; politika_sans?: number }
): void {
  if (!state.sehir) return;
  const olcekle = (v: number, tavan: number) => clamp(Math.round(v), -tavan, tavan);
  if (etki.saray_nufuzu_artis) nufuzDegistir(state, etki.saray_nufuzu_artis);
  if (etki.bina_sure) projeSureKaydir(state, olcekle(etki.bina_sure, 4));
  if (etki.politika_sans) gundemSansiDegistir(state, olcekle(etki.politika_sans, 95));
}

// ── Meslek rütbesi → yıllık ek nüfuz ────────────────────────────────────────
/** Rütbe kademesi (0–4); `birlik.ts rutbeIndeksi` ile aynı formül (birlik.ts bu modülü içe aktardığı için burada yinelenir). */
export function meslekRutbeIndeksi(state: CharacterState): number {
  return clamp((state.rutbe_seviye ?? 1) - 1, 0, 4);
}

/** Yıllık ek nüfuz = rütbe seviyesi × 0,5 yani 0,5/1/1,5/2/2,5 (aşınma ayrıdır). Meslek dışı hayatta 0. */
export function meslekGucuNufuzu(state: CharacterState): number {
  return MESLEK_HEDEF[state.meslek] ? clamp(state.rutbe_seviye ?? 1, 1, 5) * 0.5 : 0;
}

// ── Oyuncu müdahalesi (rütbe ≥ 3, yılda bir): nüfuz HARCAR, para değil ───────
export type PolitikaEylem = "destekle" | "engelle";
export type BinaEylem = "hizlandir" | "yavaslat";

/**
 * Küçük / Büyük: harcanan nüfuz (yasa `bedel_yasa`, bina `bedel_bina`), şansa katkı (`puan`) ve inşaat süresine katkı (`yil`).
 * Etki SABİTTİR: nüfuz seviyesi etkiyi değiştirmez, yalnız bedeli ödeyebilmeyi belirler. Sonuç kesindir: ekranda önizleme görünür, zar yoktur.
 * Yasada yalnız Görüşme aşamasında ve gündem başına bir kez; binada yalnız yapım aşamasında (Temel/İnşaat) ve 4 yılda bir.
 */
export const MUDAHALE_SECENEKLERI = [
  { kademe: 1, bedel_yasa: 15, bedel_bina: 12, puan: 15, yil: 2.5 },
  { kademe: 2, bedel_yasa: 30, bedel_bina: 25, puan: 30, yil: 5 },
] as const;

/** Kademenin asgari saray nüfuzu (Küçük 25 / Büyük 35; bedelden ayrı şart). */
export function mudahaleEsigi(kademe: number): number {
  return S.MUDAHALE_NUFUZ_ESIGI[Math.min(Math.max(kademe, 1), S.MUDAHALE_NUFUZ_ESIGI.length) - 1];
}
/** Elindeki nüfuz bu kademeyi açar mı: hem eşik hem bedel karşılanmalı. */
function mudahaleYeterli(state: CharacterState, kademe: number, bedel: number): boolean {
  return state.sehir.saray_nufuzu >= Math.max(mudahaleEsigi(kademe), bedel);
}

/** `asama`: bu aşamada müdahale yok · `bekle`: yasada hak kullanıldı / binada bekleme sürüyor. */
export type MudahaleKilidi = "rutbe" | "nufuz" | "yil" | "yok" | "asama" | "bekle" | null;

/** Yasa gündeme geldiği yıl bağış tutarı ×1,5, ertesi yıl ×1,25 (oyuncu parayı bir anda nüfuza basmasın). */
export function bagisGundemCarpani(state: CharacterState): number {
  const g = state.sehir?.gundem;
  if (!g) return 1;
  const fark = state.yil - g.geldi_yili;
  return fark === 0 ? S.BAGIS_GUNDEM_CARPANI[0] : fark === 1 ? S.BAGIS_GUNDEM_CARPANI[1] : 1;
}

/**
 * Krala bağış tutarı: ardışık `BAGIS_KAZANC_SERI_YIL` yıl Kazanç (ele kalan) enflasyonla ölçeklenmiş kademe eşiğini aşarsa
 * o kademenin çarpanı uygulanır (kademeler çarpılır; 15 → ×1,05, 25 → ×1,10, 35…80 her biri ×1,15, 100/150/200 her biri ×1,35; hepsi → ×5,3).
 */
export function bagisKazancCarpani(state: CharacterState): number {
  const seri = state.sehir?.bagis_seri ?? [];
  let carpan = 1;
  S.BAGIS_KAZANC_KADEMELERI.forEach((k, i) => {
    if ((seri[i] ?? 0) >= S.BAGIS_KAZANC_SERI_YIL) carpan *= k.carpan;
  });
  return carpan;
}

/** Yıl sonunda ardışık yıl sayaçlarını günceller (`kazanc` = ele kalan; eşik `enflasyon` ile ölçeklenir). */
export function bagisKazancSerisiGuncelle(state: CharacterState, kazanc: number, enflasyon: number, yil = 1): void {
  const d = state.sehir;
  if (!d) return;
  const seri = d.bagis_seri ?? [];
  d.bagis_seri = S.BAGIS_KAZANC_KADEMELERI.map((k, i) => (kazanc > k.esik * enflasyon ? (seri[i] ?? 0) + yil : 0));
}

/** Şu an müdahale yapılabilir mi? `null` = evet. */
export function mudahaleKilidi(state: CharacterState, politika: boolean): MudahaleKilidi {
  if ((state.rutbe_seviye ?? 1) < S.MUDAHALE_RUTBE) return "rutbe";
  if (state.sehir.saray_nufuzu < mudahaleEsigi(1)) return "nufuz";
  if (state.sehir.mudahale_yili === state.yil) return "yil";
  if (politika ? !state.sehir.gundem : !state.sehir.bina_proje) return "yok";
  if (politika) {
    if (gundemAsamasi(state) !== 2) return "asama";
    if (state.sehir.gundem!.mudahale_yapildi) return "bekle";
  } else {
    const a = projeAsamasi(state);
    if (a !== 2 && a !== 3) return "asama";
    if (state.yil < (state.sehir.bina_proje!.sonraki_mudahale_yili ?? -9999)) return "bekle";
  }
  return null;
}

/** Bir sonraki bina baskısına kalan yıl (0 = hazır). */
export function binaMudahaleBeklemesi(state: CharacterState): number {
  const p = state.sehir.bina_proje;
  return p ? Math.max(0, (p.sonraki_mudahale_yili ?? -9999) - state.yil) : 0;
}

/** Seçeneğin şansa katkısı (sabit puan; yön eylemden gelir). */
export function mudahalePuani(_state: CharacterState, kademe: number): number {
  return MUDAHALE_SECENEKLERI.find((x) => x.kademe === kademe)?.puan ?? 0;
}

/** Seçeneğin inşaat süresine katkısı (sabit yıl). */
export function mudahaleSuresi(_state: CharacterState, kademe: number): number {
  return MUDAHALE_SECENEKLERI.find((x) => x.kademe === kademe)?.yil ?? 0;
}

export function mudahaleBedeli(kademe: number, politika: boolean): number {
  const k = MUDAHALE_SECENEKLERI.find((x) => x.kademe === kademe);
  return k ? (politika ? k.bedel_yasa : k.bedel_bina) : 0;
}

function tahminAraligi(kalan: number): [number, number] {
  const k = Math.max(1, Math.ceil(kalan)); // kesirli süre (2,5 yıllık baskı) yukarı yuvarlanır
  const sapma = k <= 3 ? 1 : 2;
  return [Math.max(1, k - sapma), k + sapma];
}

/** Yapımı süren bina halka yararlıysa ve eylem destekse (hızlandır) kazanılacak şöhret (Hafif/Orta/Ağır). */
export function binaHayirSohreti(state: CharacterState, kademe: number): number {
  const p = state.sehir.bina_proje;
  if (!p || !HAYIR_BINALARI.has(p.id)) return 0;
  return S.HAYIR_SOHRET[clamp(kademe, 1, S.HAYIR_SOHRET.length) - 1];
}

/** Yasa gündeminin görsel aşaması: 1 Teklif · 2 Görüşme · 3 Oylama (süre ilerledikçe; yalnız gösterim, mekanik değil). */
export function gundemAsamasi(state: CharacterState): 1 | 2 | 3 {
  const g = state.sehir?.gundem;
  if (!g) return 1;
  if (typeof g.teklif_yil === "number" && typeof g.gorusme_yil === "number") {
    const gecen = state.yil - g.geldi_yili;
    return gecen < g.teklif_yil ? 1 : gecen < g.teklif_yil + g.gorusme_yil ? 2 : 3;
  }
  const toplam = Math.max(1, g.karar_yili - g.geldi_yili);
  const p = (state.yil - g.geldi_yili + 1) / toplam;
  return p <= 0.4 ? 1 : p <= 0.8 ? 2 : 3;
}

/** Bina projesinin aşaması: 1 Planlama · 2 Temel · 3 İnşaat · 4 Tamamlama (süreler `projeSureleri`; yapım olaylarla uzar/kısalır). */
export function projeAsamasi(state: CharacterState): 1 | 2 | 3 | 4 {
  const p = state.sehir?.bina_proje;
  if (!p) return 1;
  const { plan, temel, son } = projeSureleri(p);
  const g = p.gecen_yil;
  if (g < plan) return 1;
  if (g < plan + temel) return 2;
  return g < p.toplam_yil - son ? 3 : 4;
}

export interface MudahaleSonucu {
  mesaj: string;
  bedel: number;
}

/** Gündemdeki yasaya/oylamaya kulis: şans ± (seçeneğin puanı × nüfuz verimi); bedel nüfuzdan düşer. */
export function politikaMudahaleUygula(state: CharacterState, eylem: PolitikaEylem, kademe: number): MudahaleSonucu {
  const g = state.sehir.gundem;
  const bedel = mudahaleBedeli(kademe, true);
  if (!g || bedel <= 0) throw new Error("Geçersiz müdahale.");
  if (!mudahaleYeterli(state, kademe, bedel)) throw new Error("Saraydaki nüfuzun bunun için yetmiyor.");
  const puan = mudahalePuani(state, kademe) * (eylem === "destekle" ? 1 : -1); // verim, nüfuz düşmeden ÖNCE
  state.sehir.mudahale_yili = state.yil;
  nufuzDegistir(state, -bedel);
  gundemSansiDegistir(state, puan);
  state.sehir.gundem_yatirim += puan;
  g.mudahale_yapildi = true; // görüşme aşamasında tek kulis hakkı
  return {
    bedel,
    mesaj: T(state.dil, eylem === "destekle" ? "Koridorda fısıldaştın; meclisin havası lehine döndü." : "Koridorda fısıldaştın; meclisin havası aleyhine döndü."),
  };
}

/** Devam eden bina projesine baskı/yavaşlatma: süre ∓ (seçenek yılı × verim), 2–25 arasında; bedel nüfuzdan düşer. */
export function binaMudahaleUygula(state: CharacterState, eylem: BinaEylem, kademe: number): MudahaleSonucu {
  const p = state.sehir.bina_proje;
  const bedel = mudahaleBedeli(kademe, false);
  if (!p || bedel <= 0) throw new Error("Geçersiz müdahale.");
  if (!mudahaleYeterli(state, kademe, bedel)) throw new Error("Saraydaki nüfuzun bunun için yetmiyor.");
  const kayma = mudahaleSuresi(state, kademe); // verim, nüfuz düşmeden ÖNCE
  const sohret = eylem === "hizlandir" ? binaHayirSohreti(state, kademe) : 0;
  state.sehir.mudahale_yili = state.yil;
  nufuzDegistir(state, -bedel);
  projeSureKaydir(state, eylem === "hizlandir" ? -kayma : kayma);
  p.sonraki_mudahale_yili = state.yil + S.BINA_MUDAHALE_BEKLEME;
  if (sohret > 0) state.un = clamp(state.un + sohret, 0, 100); // halka yararlı yapıya destek: şöhret
  return {
    bedel,
    mesaj: T(state.dil, eylem === "hizlandir" ? "Ustalara baskı yaptın; işler hızlandı." : "Malzeme teslimatı \"aksadı\"; inşaat yavaşladı."),
  };
}

// ── Öneri hakkı: yeterli nüfuzla yasa / bina öner (rütbe şartı yok, yılda bir) ─────
export type OneriKilidi = "rutbe" | "nufuz" | "yil" | "var" | null;

export function oneriKilidi(state: CharacterState, yasa: boolean): OneriKilidi {
  if (state.sehir.saray_nufuzu < (yasa ? S.ONERI_NUFUZ_YASA : S.ONERI_NUFUZ_BINA)) return "nufuz";
  if (state.sehir.mudahale_yili === state.yil) return "yil";
  if (yasa ? !!state.sehir.gundem : !!state.sehir.bina_proje) return "var";
  return null;
}

export interface OneriAdayi {
  id: string;
  ad: string;
  /** yasa: yeni yasa | kaldirma: yürürlükteki yasanın kaldırılması | yeni: yeni bina | yukselt: seviye 2'ye çıkarma. */
  tur: "yasa" | "kaldirma" | "yeni" | "yukselt";
}

/**
 * Önerilebilecek yasalar (yürürlükte olmayanlar; yer varsa) ve kaldırılabilecek yürürlükteki yasalar.
 * Kralı güçlendiren yasalar (`kral`) oyuncunun kendi zararına önerisi olamaz: yalnız rastgele gündemle gelir;
 * yürürlükteyse kaldırma teklifi yine yapılabilir.
 */
export function yasaAdaylari(state: CharacterState): OneriAdayi[] {
  const d = state.sehir;
  const liste: OneriAdayi[] = [];
  if (d.politikalar.length < S.MAKS_POLITIKA) {
    for (const p of politikaHavuzu(state.cag, state.bolge)) {
      if (!p.kral && !d.politikalar.some((a) => a.id === p.id)) liste.push({ id: p.id, ad: politikaAdi(p, state.bolge), tur: "yasa" });
    }
  }
  for (const a of d.politikalar) {
    const t = politikaGetir(a.id);
    if (t) liste.push({ id: a.id, ad: politikaAdi(t, state.bolge), tur: "kaldirma" });
  }
  return liste;
}

/** Yapılabilecek binalar (yer varsa) ve seviye 2'ye çıkarılabilecek mevcut binalar (kral binaları önerilemez/yükseltilemez). */
export function binaAdaylari(state: CharacterState): OneriAdayi[] {
  const d = state.sehir;
  const liste: OneriAdayi[] = [];
  if (d.binalar.length < S.MAKS_BINA) {
    for (const b of binaHavuzu(state.cag)) {
      if (!b.kral && !d.binalar.some((x) => x.id === b.id)) liste.push({ id: b.id, ad: binaAdi(b, state.bolge), tur: "yeni" });
    }
  }
  for (const x of d.binalar) {
    const t = binaGetir(x.id);
    if (t && !t.kral && x.seviye < S.MAKS_BINA_SEVIYE) liste.push({ id: x.id, ad: binaAdi(t, state.bolge), tur: "yukselt" });
  }
  return liste;
}

/** Yasa öner: gündeme taşır (başlangıç şansı normal); bedel nüfuzdan düşer. */
export function yasaOner(state: CharacterState, id: string): MudahaleSonucu {
  const kilit = oneriKilidi(state, true);
  if (kilit === "rutbe") throw new Error("Şehir işlerine karışmak için daha yüksek bir rütbe gerekir.");
  if (kilit === "nufuz") throw new Error("Bir yasa önermek için saraydaki nüfuzun yetmiyor.");
  if (kilit === "yil") throw new Error("Bu yıl zaten bir girişimde bulundun.");
  if (kilit === "var") throw new Error("Zaten oylanan bir düzenleme var.");
  const aday = yasaAdaylari(state).find((a) => a.id === id);
  if (!aday) throw new Error("Bu yasa şu an önerilemez.");
  const d = state.sehir;
  d.gundem = gundemOlustur(
    aday.tur === "kaldirma" ? "kaldirma" : "yasa",
    id,
    state.yil
  );
  d.gundem_yatirim = 0;
  d.mudahale_yili = state.yil;
  nufuzDegistir(state, -S.ONERI_BEDEL_YASA);
  sehirEtiketleriniSenkronla(state);
  return {
    bedel: S.ONERI_BEDEL_YASA,
    mesaj: T(state.dil, aday.tur === "kaldirma" ? "Kaldırma teklifini sarayın gündemine taşıdın." : "Teklifini sarayın gündemine taşıdın."),
  };
}

/** Bina öner: inşaatı başlatır (süre normal zarla); bedel nüfuzdan düşer. */
export function binaOner(state: CharacterState, id: string): MudahaleSonucu {
  const kilit = oneriKilidi(state, false);
  if (kilit === "rutbe") throw new Error("Şehir işlerine karışmak için daha yüksek bir rütbe gerekir.");
  if (kilit === "nufuz") throw new Error("Bir yapı önermek için saraydaki nüfuzun yetmiyor.");
  if (kilit === "yil") throw new Error("Bu yıl zaten bir girişimde bulundun.");
  if (kilit === "var") throw new Error("Zaten süren bir inşaat var.");
  const aday = binaAdaylari(state).find((a) => a.id === id);
  if (!aday) throw new Error("Bu yapı şu an önerilemez.");
  const d = state.sehir;
  const hedef: 1 | 2 = aday.tur === "yukselt" ? 2 : 1;
  d.bina_proje = binaProjesiOlustur(id, hedef, state.yil);
  d.mudahale_yili = state.yil;
  nufuzDegistir(state, -S.ONERI_BEDEL_BINA);
  sehirEtiketleriniSenkronla(state);
  return { bedel: S.ONERI_BEDEL_BINA, mesaj: T(state.dil, "Önerin kabul gördü; inşaat başladı.") };
}

// ── Ekran görünümü ───────────────────────────────────────────────────────────
export interface MudahaleOnizleme {
  kademe: number;
  /** Harcanacak saray nüfuzu (yasa kulisi / bina baskısı için ayrı). */
  bedel_politika: number;
  bedel_bina: number;
  /** Bu kademe için gereken asgari saray nüfuzu (bedelden ayrı şart). */
  esik: number;
  /** Elindeki nüfuz hem eşiği hem bedeli karşılıyor mu? */
  yeterli_politika: boolean;
  yeterli_bina: boolean;
  /** Gündem varken: eylem başına [şu anki şans %, yeni şans %]. */
  politika: { destekle: [number, number]; engelle: [number, number] } | null;
  /** İnşaat varken: eylem başına tahmini kalan yıl aralığı (önce → sonra). */
  bina: { hizlandir: { once: [number, number]; sonra: [number, number] }; yavaslat: { once: [number, number]; sonra: [number, number] } } | null;
  /** İnşaat halka yararlı bir binaysa hızlandırmanın şöhreti (aksi 0). */
  bina_sohret: number;
}

export function mudahaleOnizlemeleri(state: CharacterState): MudahaleOnizleme[] {
  const g = state.sehir.gundem;
  const p = state.sehir.bina_proje;
  return MUDAHALE_SECENEKLERI.map((k) => {
    const puan = mudahalePuani(state, k.kademe);
    const kayma = mudahaleSuresi(state, k.kademe);
    const sans = (d: number): [number, number] => [gecmeOlasiligi(g!.sans), gecmeOlasiligi(clamp(g!.sans + d, S.SANS_MIN, S.SANS_MAX))];
    const oncekiKalan = p ? p.toplam_yil - p.gecen_yil : 0;
    const once = tahminAraligi(oncekiKalan);
    const sonra = (yil: number) => tahminAraligi(p ? kaydirilmisToplam(p, yil) - p.gecen_yil : 0);
    return {
      kademe: k.kademe,
      bedel_politika: k.bedel_yasa,
      bedel_bina: k.bedel_bina,
      esik: mudahaleEsigi(k.kademe),
      yeterli_politika: mudahaleYeterli(state, k.kademe, k.bedel_yasa),
      yeterli_bina: mudahaleYeterli(state, k.kademe, k.bedel_bina),
      politika: g && gundemAsamasi(state) === 2 ? { destekle: sans(puan), engelle: sans(-puan) } : null,
      bina: p ? { hizlandir: { once, sonra: sonra(-kayma) }, yavaslat: { once, sonra: sonra(kayma) } } : null,
      bina_sohret: binaHayirSohreti(state, k.kademe),
    };
  });
}

export interface SehirGorunumu {
  saray_nufuzu: number;
  /** Bu yıl mesleğin gücünden gelen ek nüfuz (aşınma hariç). */
  meslek_nufuzu: number;
  /** Oyuncunun rütbe adı (hedef dilde); yıllık ek nüfuz satırında gösterilir. */
  rutbe_adi: string;
  maks_politika: number;
  maks_bina: number;
  politikalar: { id: string; ad: string; aciklama: string; baslangic_yili: number; absurt: boolean; etkiler: SehirEtkisi[] }[];
  binalar: { id: string; ad: string; aciklama: string; seviye: 1 | 2; etkiler: SehirEtkisi[] }[];
  bina_proje: { id: string; ad: string; aciklama: string; hedef_seviye: 1 | 2; tahmini_kalan: [number, number]; tahmini_bitis: [number, number]; asama: 1 | 2 | 3 | 4; neden: string | null; neden_yon: 1 | -1 | null } | null;
  gundem: { tur: "yasa" | "kaldirma"; id: string; ad: string; aciklama: string; etkiler: SehirEtkisi[]; sans: number | null; sans_etiketi: "dusuk" | "orta" | "yuksek" | null; gecme_etiketi: string | null; neden: string | null; neden_yon: 1 | -1 | null; kalan_yil: number; asama: 1 | 2 | 3 } | null;
  etki_ozeti: { kanal: SehirKanal; yuzde: number }[];
  mudahale: {
    kilit_politika: MudahaleKilidi;
    kilit_bina: MudahaleKilidi;
    /** Kulis/baskıya katılmak için gereken asgari saray nüfuzu. */
    esik_nufuz: number;
    /** Bir sonraki bina baskısına kalan yıl (0 = hazır). */
    bina_bekleme: number;
    secenekler: MudahaleOnizleme[];
  };
  oneri: {
    kilit_yasa: OneriKilidi;
    kilit_bina: OneriKilidi;
    esik_yasa: number;
    esik_bina: number;
    bedel_yasa: number;
    bedel_bina: number;
    yasa_adaylari: (OneriAdayi & { etkiler: SehirEtkisi[]; aciklama: string })[];
    bina_adaylari: (OneriAdayi & { etkiler: SehirEtkisi[]; aciklama: string })[];
  };
}

/** Son dalgalanma/olay nedeni: hedef dilde metin ve yön (yoksa null). */
function nedenGorunumu(
  n: { id: string; yil: number } | undefined,
  tablo: { id: string; yon: 1 | -1; tr: string }[],
  kk: (tr: string) => string
): { neden: string | null; neden_yon: 1 | -1 | null } {
  const t = n ? tablo.find((x) => x.id === n.id) : undefined;
  return t ? { neden: kk(t.tr), neden_yon: t.yon } : { neden: null, neden_yon: null };
}

const sansEtiketi = (s: number): "dusuk" | "orta" | "yuksek" => (s < 35 ? "dusuk" : s < 65 ? "orta" : "yuksek");

/** Şehir ekranının görünümü. `kk` = TR→hedef dil katalog çevirisi. */
export function sehirGorunumuUret(state: CharacterState, kk: (tr: string) => string): SehirGorunumu {
  const d = state.sehir;
  const proje = d.bina_proje;
  const g = d.gundem;
  const pT = g ? politikaGetir(g.id) : undefined;
  const prT = proje ? binaGetir(proje.id) : undefined;
  const yasaKilit = oneriKilidi(state, true);
  const binaKilit = oneriKilidi(state, false);
  return {
    saray_nufuzu: Math.round(d.saray_nufuzu * 10) / 10,
    meslek_nufuzu: meslekGucuNufuzu(state),
    rutbe_adi: state.rutbe ? kk(state.rutbe) : "",
    maks_politika: S.MAKS_POLITIKA,
    maks_bina: S.MAKS_BINA,
    politikalar: d.politikalar.flatMap((p) => {
      const t = politikaGetir(p.id);
      return t
        ? [{ id: p.id, ad: kk(politikaAdi(t, state.bolge)), aciklama: kk(t.aciklama), baslangic_yili: p.baslangic_yili, absurt: !!t.absurt, etkiler: t.etkiler }]
        : [];
    }),
    binalar: d.binalar.flatMap((b) => {
      const t = binaGetir(b.id);
      return t ? [{ id: b.id, ad: kk(binaAdi(t, state.bolge)), aciklama: kk(t.aciklama), seviye: b.seviye, etkiler: t.seviyeEtkileri[b.seviye - 1] }] : [];
    }),
    bina_proje: proje && prT && projeTahminiKalan(state)
      ? { id: proje.id, ad: kk(binaAdi(prT, state.bolge)), aciklama: kk(prT.aciklama), hedef_seviye: proje.hedef_seviye, tahmini_kalan: projeTahminiKalan(state)!, tahmini_bitis: [state.yil + projeTahminiKalan(state)![0], state.yil + projeTahminiKalan(state)![1]], asama: projeAsamasi(state), ...nedenGorunumu(proje.neden, BINA_NEDENLERI, kk) }
      : null,
    gundem: g && pT
      ? { tur: g.tur, id: g.id, ad: kk(politikaAdi(pT, state.bolge)), aciklama: kk(pT.aciklama), etkiler: pT.etkiler, sans: gundemAsamasi(state) >= 2 ? gecmeOlasiligi(g.sans) : null, sans_etiketi: gundemAsamasi(state) >= 2 ? sansEtiketi(gecmeOlasiligi(g.sans)) : null, gecme_etiketi: gundemAsamasi(state) >= 2 ? gecmeEtiketi(g.sans) : null, ...nedenGorunumu(g.neden, GUNDEM_NEDENLERI, kk), kalan_yil: Math.max(0, g.karar_yili - state.yil), asama: gundemAsamasi(state) }
      : null,
    etki_ozeti: sehirEtkiOzeti(state),
    mudahale: {
      kilit_politika: mudahaleKilidi(state, true),
      kilit_bina: mudahaleKilidi(state, false),
      esik_nufuz: mudahaleEsigi(1),
      bina_bekleme: binaMudahaleBeklemesi(state),
      secenekler: mudahaleOnizlemeleri(state),
    },
    oneri: {
      kilit_yasa: yasaKilit,
      kilit_bina: binaKilit,
      esik_yasa: S.ONERI_NUFUZ_YASA,
      esik_bina: S.ONERI_NUFUZ_BINA,
      bedel_yasa: S.ONERI_BEDEL_YASA,
      bedel_bina: S.ONERI_BEDEL_BINA,
      // Aday listesi yalnız öneri açıkken doldurulur (ekran yükü hafif kalsın).
      yasa_adaylari: yasaKilit === null
        ? yasaAdaylari(state).map((a) => {
            const t = politikaGetir(a.id)!;
            return { ...a, ad: kk(a.ad), aciklama: kk(t.aciklama), etkiler: t.etkiler };
          })
        : [],
      bina_adaylari: binaKilit === null
        ? binaAdaylari(state).map((a) => {
            const t = binaGetir(a.id)!;
            return { ...a, ad: kk(a.ad), aciklama: kk(t.aciklama), etkiler: t.seviyeEtkileri[a.tur === "yukselt" ? 1 : 0] };
          })
        : [],
    },
  };
}
