/**
 * Kapsamlı hayat simülasyonu: gerçek gameEngine API'siyle (senaryoUret/secimUygula + konut, yaşam,
 * yatırım, çalışan, mülk, mağaza, sosyalleşme, evlilik …) "mantıklı oynayan" bir bot yüzlerce ömür
 * oynar. Her ömürde YAŞ ONLUKLARI (10-19, 20-29 …) bazında şunlar kaydedilir:
 *   - gelir ve gider kalemleri (bütçe ekranı kalemleri + olay + bot harcamaları) — yıl başına,
 *   - servet (nakit + gayrimenkul) ve para dengesi mutabakat farkı,
 *   - olay kaynakları (olay dosyası + kategori), kaç olay çıktı.
 *
 * Kullanım (bir çağ×meslek kombinasyonu, çıktı JSON):
 *   SIM_CAG="Orta Çağ" SIM_MESLEK="Tüccar" SIM_N=40 SIM_OUT=/tmp/x.json npx tsx scripts/simulateKapsamliHayat.ts
 * Hepsini paralel koşturmak ve raporlamak için: scripts/analizKapsamliHayat.py (aynı klasör).
 */
import "./_simPrismaStub";
import fs from "fs";
import path from "path";
import {
  yeniOyun,
  mesleğiAta,
  senaryoUret,
  secimUygula,
  stateGetir,
  finansGetir,
  konutDegistir,
  yasamSecimiDegistir,
  mulkConfigGetir,
  mulkSatinAl,
  sosyallesmeYerleriGetir,
  sosyallesmeYerineGit,
  sosyallesmeAksiyonConfigGetir,
  sosyallesmeAksiyonYap,
  magazaConfigGetir,
  magazadanSatinAl,
  envanterEsyasiKullan,
  aileDurumGetir,
  mantikTeklifEt,
  dugunYap,
  esEylemYap,
  aileTalebiKararlastir,
  yonetimTalebiKararlastir,
  yonetimDurumGetir,
  yonetimEtkilesimYap,
  isletmeOgretiSec,
  isletmeUrunSec,
  isletmeYatirimYap,
  isletmeCalisanAl,
  isletmeKararVer,
  birlikDoktrinSec,
  birlikSavasKarariGetir,
  birlikSavasKarariVer,
  birlikEsirKarariVer,
  birlikCatismaGetir,
  birlikCatismaVer,
  birlikTechizatSec,
  krediConfigGetir,
  krediAlEndpoint,
} from "../src/game/gameEngine";
import { MESLEKLER, BOLGELER_BY_CAG, hesaplaSkor, gayrimenkulDegeriHesapla, giderEnflasyonCarpani } from "../src/game/stateManager";
import { OLAY_BANKASI } from "../src/data/olaylar";
import { KONUTLAR, KonutTanimi } from "../src/data/konutlar";
import { YASAM_SECENEKLERI, YasamSecenegiTanimi } from "../src/data/yasamSecenekleri";
import { YERLESIMLER } from "../src/data/yerlesimler";
import { isletmeProfiliGetir, yatirimTanimiGetir } from "../src/data/meslekProfilleri";
import { esirSavasBekliyorMu, doktrinBekliyorMu, doktrinBekleyenSeviye, gucHesapla, erSayisi, komutaLimiti, gorevSlotSayisi } from "../src/game/birlik";
import { doktrinSecenekleri, GOREVLER } from "../src/data/birlik";
import { ogretiBekleyenSeviye, ogretiBekliyorMu } from "../src/game/cemaat";
import { ogretiSecenekleri } from "../src/data/ogretiler";
import { urunSecimiBekliyorMu, adaylariGerekirseYenile, calisanLimiti } from "../src/game/isletme";
import { savasKarariBekliyorMu } from "../src/game/birlikIslem";
import { catismaBekliyorMu } from "../src/game/birlikYil";
import { talepBekliyorMu } from "../src/data/ekstraVergi";
import type { CharacterState, Cag, Secenek, SonucEtkisi } from "../src/types";
import { enflasyonCarpani } from "../src/game/stateManager";
import { bagisGundemCarpani } from "../src/game/sehir";

/** SIM_KAZANC_OUT: her turda (yıl) Kazanç (ele kalan) ve enflasyon çarpanı kaydı — bağış Kazanç eşiği ölçümü için. */
const KAZANC_KAYDI: { cag: string; meslek: string; yas: number; yil: number; kazanc: number; enf: number; para: number; nufuz: number; bagis: number; id: string }[] = [];
/**
 * SIM_BAGIS: botun kral bağışı davranışı (varsayılan `yok` → davranış değişmez).
 *  - kucuk : ödenebiliyorsa bekleme açılınca küçük kademe;
 *  - buyuk : ödenebiliyorsa büyük, değilse küçük;
 *  - akilli: nüfuz < 35 iken ödenebilir olanı (büyük öncelikli), nüfuz ≥ 45'te durur, yasa gündemi çarpanlı yılları (×1,5/×1,25) bekler.
 * Ödenebilirlik (tüm kollarda aynı): tutar ≤ para × %20 ve para − tutar ≥ 1 yıllık yaşam+kira gideri (borca girerek bağış yok).
 */
const BAGIS = process.env.SIM_BAGIS ?? "yok";
const KAZANC_CIKTI = process.env.SIM_KAZANC_OUT;
import { SAVAS_SAGLIK_ZAFER, SAVAS_SAGLIK_YENILGI, BARIS_SAGLIK, GOREV_SAGLIK } from "../src/data/birlik";

// Deney anahtarı: Asker'in savaş/çatışma/görev sağlık bedellerini sıfırlar (katkılarını ölçmek için; normal koşuda KAPALI).
if (process.env.SIM_ASKER_SAGLIK_SIFIR) {
  for (const a of [SAVAS_SAGLIK_ZAFER, SAVAS_SAGLIK_YENILGI]) { a[0] = 0; a[1] = 0; }
  for (const t of ["haydut", "sinir"] as const) for (const k of ["zafer", "yenilgi"] as const) { BARIS_SAGLIK[t][k][0] = 0; BARIS_SAGLIK[t][k][1] = 0; }
  for (const g of Object.keys(GOREV_SAGLIK)) { GOREV_SAGLIK[g][0] = 0; GOREV_SAGLIK[g][1] = 0; }
}

// Deney anahtarı (yalnız Asker botu): botu "insan gibi" oynatır — moral/talim/ganimet payı yönetimi, teçhizat kalitesi, borçtan kaçınma. Normal koşuda KAPALI (eski bot davranışı aynen).
// Asker bot stratejisi: SIM_ASKER_STRATEJI = taban | insan | guc (ağır talim + hep yüksek teçhizat) | tasarruf (hafif talim, düşük teçhizat, yatırımsız, az pay).
// Eski bayrak: SIM_ASKER_INSAN=1 → insan. "0"/boş = taban bot.
const ASKER_STRATEJI = process.env.SIM_ASKER_STRATEJI ?? (process.env.SIM_ASKER_INSAN === "1" ? "insan" : "taban");
const ASKER_INSAN = ASKER_STRATEJI !== "taban";
const ESIR_KARARI: "sat" | "katil" = process.env.SIM_ESIR === "sat" ? "sat" : process.env.SIM_ESIR === "katil" ? "katil" : ASKER_INSAN ? "katil" : "sat";

const N = Number(process.env.SIM_N ?? 40);
const MAX_TUR = 400;
const CAGLAR: Cag[] = process.env.SIM_CAG ? [process.env.SIM_CAG as Cag] : ["Orta Çağ", "Sanayi Devrimi"];
const MESLEK_LISTESI: string[] = process.env.SIM_MESLEK ? process.env.SIM_MESLEK.split(",") : [...MESLEKLER];
const CIKTI = process.env.SIM_OUT ?? path.join(__dirname, "simulateKapsamliHayat.sonuc.json");

// ─────────────────────────── yardımcılar ───────────────────────────
const rastgele = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
const kirp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.15;
const yuvarla = (x: number) => Math.round(x * 100) / 100;

/** Olay id → olay dosyası adı (tüm `data/olaylar/*.ts` dışa aktarımlarından otomatik). */
const KAYNAK = new Map<string, string>();
(() => {
  const dir = path.join(__dirname, "../src/data/olaylar");
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith(".ts") || f === "index.ts" || f === "types.ts" || f.endsWith(".en.ts")) continue;
    let mod: Record<string, unknown>;
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      mod = require(path.join(dir, f));
    } catch {
      continue;
    }
    for (const v of Object.values(mod)) {
      if (!Array.isArray(v)) continue;
      for (const o of v as any[]) {
        if (o && typeof o.id === "string" && Array.isArray(o.secenekler) && !KAYNAK.has(o.id)) KAYNAK.set(o.id, f.replace(/\.ts$/, ""));
      }
    }
  }
})();

type Harita = Record<string, number>;
const ekle = (h: Harita, k: string, v: number) => {
  h[k] = (h[k] ?? 0) + v;
};

/** Bir yaş onluğunun (10-19, 20-29 …) birikimleri. */
interface Onluk {
  yil: number; // bu onlukta yaşanan toplam yıl
  gelir: Harita;
  gider: Harita;
  olay: Harita; // olay dosyası → adet
  kategori: Harita; // olay kategorisi → adet
  servetSon: number | null; // onluğun son turundaki servet (nakit + gayrimenkul)
  paraSon: number | null;
  mutabakat: number; // gerçek Δpara − (kayıtlı gelir − kayıtlı gider) (toplam, işaretli)
  mutabakatMutlak: number;
  borcluYil: number;
  hapisYil: number;
  /** Sağlık değişimi toplamları (turun başlangıç onluğuna yazılır): bot eylemleri / olay etkisi / yıl hattı (yaşlanma, savaş, pasif …). */
  saglikBot: number;
  saglikOlay: number;
  saglikSistem: number;
  saglikSon: number | null;
}
const bosOnluk = (): Onluk => ({ yil: 0, gelir: {}, gider: {}, olay: {}, kategori: {}, servetSon: null, paraSon: null, mutabakat: 0, mutabakatMutlak: 0, borcluYil: 0, hapisYil: 0, saglikBot: 0, saglikOlay: 0, saglikSistem: 0, saglikSon: null });

interface OmurKaydi {
  cag: Cag;
  meslek: string;
  bolge: string;
  baslangicYas: number;
  olumYasi: number;
  olumNedeni: string | null;
  skor: number;
  saglikSon: number;
  paraSon: number;
  servetSon: number;
  hata: string | null;
  evlendi: boolean;
  evlenmeYasi: number | null;
  cocuk: number;
  /** Ömür boyu doğan toplam çocuk (ölenler dahil) ve eşin doğum sayısı. */
  cocukDogan: number;
  esDogumSayisi: number;
  maksCalisan: number;
  maksEr: number;
  mulkSayisi: number;
  magazaAlim: number;
  sosyal: number;
  turSayisi: number;
  onluklar: Record<string, Onluk>;
  sayaclar: Harita;
}

// ─────────────────────────── bot karar parçaları ───────────────────────────
interface Agirlik {
  para: number;
  saglik: number;
  mutluluk: number;
  ahlak: number;
  un: number;
  suc: number;
}
function rastAgirlik(meslek: string): Agirlik {
  const c = () => 0.7 + Math.random() * 0.6;
  // Rütbe şartı: Asker/Tüccar şöhret, Din Adamı ahlak ister (stateManager "Kademe HAK ETME"); mantıklı oyuncu bunu kollar.
  const un = meslek === "Asker" || meslek === "Tüccar" ? 1.1 : 0.4;
  const ahlak = meslek === "Din Adamı" ? 1.0 : 0.3;
  return { para: 1 * c(), saglik: 1 * c(), mutluluk: 0.8 * c(), ahlak: ahlak * c(), un: un * c(), suc: 0.9 * c() };
}

/** Bir şıkkın beklenen değeri: başarı şansıyla ağırlıklı iki sonucun puanı; ölüm riski çok pahalı. */
function secenekPuani(s: Secenek, st: CharacterState, w: Agirlik, gelirRef: number): number {
  const p = kirp(s.basari_sansi, 0, 100) / 100;
  const puan = (e: SonucEtkisi): number => {
    if (e.olum) return -400;
    let v = 0;
    // para: bir yıllık gelir ≈ 20 puan; borçluyken para daha değerli
    v += w.para * ((e.para ?? 0) / Math.max(5, gelirRef)) * 20 * (st.para < 0 ? 1.4 : 1);
    const dusukCan = 1 + Math.max(0, 55 - st.saglik) / 25;
    v += w.saglik * (e.saglik ?? 0) * (e.saglik && e.saglik < 0 ? dusukCan : 1);
    v += w.mutluluk * (e.mutluluk ?? 0) * (st.mutluluk < 40 ? 1.4 : 1);
    v += w.ahlak * (e.ahlak ?? 0);
    v += w.un * (e.un ?? 0);
    v -= w.suc * Math.max(0, e.suc_artis ?? 0) * 0.8;
    if (e.olum_sansi) v -= e.olum_sansi * (1 + Math.max(0, 30 - st.saglik) / 40) * 2.2;
    return v;
  };
  return p * puan(s.basarili_sonuc) + (1 - p) * puan(s.basarisiz_sonuc);
}

function secenekSec(sec: Secenek[], st: CharacterState, w: Agirlik, gelirRef: number): number {
  let en = -1;
  let enPuan = -1e9;
  for (let i = 0; i < sec.length; i++) {
    if (sec[i].kilitli) continue;
    const pu = secenekPuani(sec[i], st, w, gelirRef) + gauss() * 4;
    if (pu > enPuan) {
      enPuan = pu;
      en = i;
    }
  }
  if (en >= 0) return en;
  const i = sec.findIndex((s) => !s.kilitli);
  return i >= 0 ? i : 0;
}

/** Yaşamak için ödenmesi mantıklı en pahalı kademe (kira ≤ %18, yemek ≤ %14 gelir). */
function enIyiKademe<T>(k: T[], gelir: number, oran: number, maliyet: (x: T) => number, taban: number): T {
  let sec = k[taban];
  for (let i = taban; i < k.length; i++) if (maliyet(k[i]) <= gelir * oran) sec = k[i];
  return sec;
}

interface Baglam {
  id: string;
  gider: Harita; // bu turdaki bot harcamaları (negatif Δpara) — mutabakata dahil
  gelir: Harita;
  sayac: Harita;
  agirlik: Agirlik;
  sonTasinmaYili: number;
  sonTechizatYili?: number;
  sonSosyalTur: number;
  sonMulkYili: number;
  sonLuksYili: number;
  sonKrediYili: number;
  evlendi: boolean;
  evlenmeYasi: number | null;
  maksCalisan: number;
  maksEr: number;
  sonDugun: number;
  /** Kalıcı gelirin yumuşatılmış tahmini (tek seferlik ganimet/olay gelirini kalıcı sanma). */
  gelirEma: number | null;
}

/** Bir engine çağrısını sarar: para farkını kalem olarak yazar (negatif → gider, pozitif → gelir). */
async function paraIzle<T>(b: Baglam, kalem: string, f: () => Promise<T>): Promise<T | undefined> {
  const once = (await stateGetir(b.id)).para;
  let r: T | undefined;
  try {
    r = await f();
  } catch (e) {
    if (process.env.SIM_DEBUG) console.log("  [paraIzle hata]", kalem, (e as Error).message);
    return undefined;
  } finally {
    const sonra = (await stateGetir(b.id)).para;
    const d = sonra - once;
    if (d < -0.0001) ekle(b.gider, kalem, -d);
    else if (d > 0.0001) ekle(b.gelir, kalem, d);
  }
  b.sayac[kalem] = (b.sayac[kalem] ?? 0) + 1;
  return r;
}

async function zorunluKararlar(b: Baglam): Promise<void> {
  for (let g = 0; g < 12; g++) {
    const st = await stateGetir(b.id);
    if (!st.aktif) return;
    if (talepBekliyorMu(st)) {
      // Mantıklı vatandaş: önce öder (kabul); para yoksa reddeder; olmazsa diğer yollar.
      let ok = false;
      for (const karar of ["kabul", "ret", "yalan", "rusvet"] as const) {
        const r = await paraIzle(b, "otorite_talebi", () => yonetimTalebiKararlastir(b.id, karar));
        if (r) {
          ok = true;
          break;
        }
      }
      if (!ok) return;
      continue;
    }
    if (urunSecimiBekliyorMu(st)) {
      const profil = isletmeProfiliGetir(st.meslek, st.cag)!;
      const u = profil.baslangicUrunleri?.[0];
      await isletmeUrunSec(b.id, u!.hat);
      continue;
    }
    if (ogretiBekliyorMu(st)) {
      const sev = ogretiBekleyenSeviye(st)!;
      const sec = ogretiSecenekleri(sev);
      const secilen = sec.find((o) => !o.fanatik) ?? sec[0];
      await isletmeOgretiSec(b.id, secilen.id);
      continue;
    }
    if (doktrinBekliyorMu(st)) {
      const sev = doktrinBekleyenSeviye(st)!;
      const sec = doktrinSecenekleri(sev, null);
      const secilen = sec.find((d) => d.kaynak === "evrensel" && d.etki.guc !== undefined) ?? sec[0];
      await birlikDoktrinSec(b.id, secilen.id);
      continue;
    }
    if (catismaBekliyorMu(st)) {
      // Haydut/sınır çatışması: baskınsa savunma; değilse gücü yeterince üstünse saldırı, yoksa savunma.
      const c = await birlikCatismaGetir(b.id);
      let secim = "savunma";
      if (c && !c.baskin) {
        const dusSav = (c.dusman.savunma[0] + c.dusman.savunma[1]) / 2;
        if (c.oyuncu.saldiri > dusSav * 1.25) secim = "saldiri";
      }
      b.sayac["catisma_karari"] = (b.sayac["catisma_karari"] ?? 0) + 1;
      await birlikCatismaVer(b.id, secim);
      continue;
    }
    if (esirSavasBekliyorMu(st)) {
      // v75 bot: insan modunda orduya kat (komuta limiti elverdiğince, kalanı satılır); aksi halde sat.
      await birlikEsirKarariVer(b.id, ESIR_KARARI);
      continue;
    }
    if (savasKarariBekliyorMu(st)) {
      const d = await birlikSavasKarariGetir(b.id);
      if (!d) return;
      let secim = d.secenekler[0].id;
      if (d.adim === "seferberlik") secim = d.secenekler.find((o) => o.id === "dengeli")?.id ?? secim;
      if (d.adim === "ikmal") secim = d.secenekler.find((o) => o.id === "yeterli")?.id ?? secim;
      await birlikSavasKarariVer(b.id, secim);
      continue;
    }
    return;
  }
}

async function evVeYemek(b: Baglam, st: CharacterState, gelir: number): Promise<void> {
  try {
    // Kademe 1 kalktı: taban = Mütevazı Yuva / Sade Sofra (borçta bile altına inilmez)
    if (st.para < 0) {
      if (st.para < -30) {
        if (st.konut_id !== "mutevazi_yuva" && st.yil - b.sonTasinmaYili >= 2) {
          await paraIzle(b, "konut_tasinma", () => konutDegistir(b.id, "mutevazi_yuva"));
          b.sonTasinmaYili = st.yil;
        }
        if (st.yasam_secimi_id !== "sade_sofra") await yasamSecimiDegistir(b.id, "sade_sofra");
      }
      return;
    }
    const hedefKonut = enIyiKademe<KonutTanimi>(KONUTLAR, gelir, 0.18, (k) => k.kiraYillik, 1);
    const hedefYasam = enIyiKademe<YasamSecenegiTanimi>(YASAM_SECENEKLERI, gelir, 0.14, (y) => y.maliyetYillik, 1);
    const kt = KONUTLAR.find((x) => x.id === st.konut_id);
    const zararli = (kt?.saglikEtkisiYillik ?? 0) < 0; // nemli baraka: sağlık kaybettirir → ilk fırsatta çık
    if (hedefKonut.id !== st.konut_id && (zararli || st.yil - b.sonTasinmaYili >= 4) && st.yil - b.sonTasinmaYili >= 2 && st.para > gelir * 0.6) {
      await paraIzle(b, "konut_tasinma", () => konutDegistir(b.id, hedefKonut.id));
      b.sonTasinmaYili = st.yil;
    }
    if (hedefYasam.id !== st.yasam_secimi_id) await yasamSecimiDegistir(b.id, hedefYasam.id);
  } catch {
    /* yok say */
  }
}

async function isletmeKararlari(b: Baglam, st: CharacterState): Promise<void> {
  const profil = isletmeProfiliGetir(st.meslek, st.cag);
  if (!profil || !st.isletme) return;
  const is = st.isletme;
  const enf = giderEnflasyonCarpani(st);
  // 1) Çalışan
  {
    try {
      adaylariGerekirseYenile(st);
      const limit = calisanLimiti(st);
      const birlikMi = profil.mod === "birlik";
      const rezervH = birlikMi ? (20 + erSayisi(st) * 0.25) * enf : 20 * enf;
      const oncelik = birlikMi ? ["musteri", "taarruz", "guvenlik", "savunma", "kesif"] : ["ana", "guvenlik", "musteri", "maliyet"];
      for (let g = 0; g < 4 && st.ekip.length < limit && is.adaylar.length > 0; g++) {
        const sirali = [...is.adaylar].sort((a, c) => {
          const o = oncelik.indexOf(a.rolTuru) - oncelik.indexOf(c.rolTuru);
          return o !== 0 ? o : c.yetenek + c.sadakat - (a.yetenek + a.sadakat);
        });
        const a = sirali[0];
        const net = is.son_dokum?.net ?? 0;
        const toplamMaas = st.ekip.reduce((t, u) => t + u.maas, 0);
        if (st.para < (a.maas_taban * enf) * 3 + rezervH) break;
        if (net - toplamMaas - a.maas_taban * enf < (birlikMi ? 6 : 15) * enf) break;
        const r = await paraIzle(b, "calisan_alimi", () => isletmeCalisanAl(b.id, a.id));
        if (!r) break;
        st = await stateGetir(b.id);
      }
      b.maksCalisan = Math.max(b.maksCalisan, st.ekip.length);
    } catch {
      /* yok say */
    }
  }
  // 2) Yatırımlar (sırayla; nakit fiyatın ~2,2 katını aşınca)
  const sira = profil.mod === "birlik" ? ["kisla", "devsirme", "revir", "talim"] : profil.yatirimlar.map((y) => y.id);
  for (const yid of sira) {
    const t = yatirimTanimiGetir(profil, yid);
    if (!t) continue;
    const k = is.yatirimlar[yid] ?? 0;
    if (k >= t.fiyatlar.length) continue;
    const fiyat = t.fiyatlar[k] * enf;
    if (profil.mod === "birlik" && yid === "kisla" && erSayisi(st) < komutaLimiti(st) * 0.75) continue; // limit dolmadan kışla alma
    const rezervY = profil.mod === "birlik" ? (20 + erSayisi(st) * 0.25) * enf * (ASKER_INSAN ? 2 : 1) + fiyat : fiyat * 2.2 + 25 * enf;
    // İnsan modu: yıllık net eksideyken (borç sarmalı) ordu yatırımı yapma.
    if (ASKER_INSAN && profil.mod === "birlik" && ((is.son_dokum?.net ?? 0) < 0 || ASKER_STRATEJI === "tasarruf")) continue;
    if (st.para > rezervY) {
      const r = await paraIzle(b, "isletme_yatirimi", () => isletmeYatirimYap(b.id, yid));
      if (r) st = await stateGetir(b.id);
    }
  }
  // 3) Hatlar / görevler
  try {
    if (profil.mod === "uretim" || profil.mod === "ticaret") {
      const slot = Math.max(1, st.ekip.length + 1);
      const adaylar = profil.hatlar
        .filter((h) => h.minRutbe <= st.rutbe_seviye)
        .sort((x, y) => y.talepTabani * (y.birimFiyat - y.birimMaliyet) - x.talepTabani * (x.birimFiyat - x.birimMaliyet));
      const acik = new Set(adaylar.slice(0, slot).map((h) => h.id));
      const mevcutAcik = new Set(is.hatlar.filter((h) => h.acik).map((h) => h.id));
      const ayni = acik.size === mevcutAcik.size && [...acik].every((x) => mevcutAcik.has(x));
      if (!ayni) await isletmeKararVer(b.id, is.hatlar.map((h) => ({ id: h.id, acik: acik.has(h.id), fiyat: "normal" as const })));
    } else if (profil.mod === "birlik") {
      const slot = gorevSlotSayisi(st);
      const guc = gucHesapla(st).guc;
      const adaylar = GOREVLER.filter((g) => !g.yalnizSavas || st.ulke.savasta)
        .filter((g) => guc / Math.max(1, slot) >= g.minGuc)
        .sort((x, y) => y.erBasi - x.erBasi);
      const secilen = adaylar.slice(0, slot).map((g) => g.id);
      const bb = st.isletme?.birlik as any;
      let talimSec: "hafif" | "orta" | "agir" = "orta";
      let ganimetSec: "az" | "dengeli" | "comert" | undefined = st.rutbe_seviye >= 2 ? "dengeli" : undefined;
      if (ASKER_INSAN) {
        // Moral < 45: hafif talim + cömert ganimet payı; > 65: dengeye dön; arada mevcut politika korunur. Ganimet payı 5 yılda bir değişebilir (kilit).
        const moral = bb?.moral ?? 50;
        talimSec = moral < 45 ? "hafif" : moral > 65 ? "orta" : bb?.talim_politikasi === "hafif" ? "hafif" : "orta";
        if (ASKER_STRATEJI === "guc") talimSec = moral < 40 ? "orta" : "agir";
        if (ASKER_STRATEJI === "tasarruf") talimSec = "hafif";
        if (st.rutbe_seviye >= 2) {
          let hedefPay = moral < 45 ? "comert" : moral > 65 ? "dengeli" : (bb?.ganimet_payi ?? "dengeli");
          if (ASKER_STRATEJI === "guc") hedefPay = "comert";
          if (ASKER_STRATEJI === "tasarruf") hedefPay = moral < 50 ? "dengeli" : "az";
          ganimetSec = hedefPay !== bb?.ganimet_payi && (bb?.ganimet_kilit_bitis ?? 0) <= st.yil ? hedefPay : undefined;
        }
      }
      await isletmeKararVer(b.id, [], undefined, {
        gorevler: secilen.length ? secilen : ["devriye"],
        talim: talimSec,
        ...(ganimetSec ? { ganimet_payi: ganimetSec } : {}),
      });
      const rezervT = (20 + erSayisi(st) * 0.25) * enf;
      const hedefKalite = bb?.hedef_kalite;
      if (ASKER_INSAN) {
        // İnsan modu: parası varsa orta, çok varsa yüksek kalite; para kıtsa bakım borca sokmasın diye düşük kaliteye in.
        const er = erSayisi(st);
        if (ASKER_STRATEJI === "tasarruf") {
          if (hedefKalite !== "dusuk") await birlikTechizatSec(b.id, "dusuk");
        } else if (ASKER_STRATEJI === "guc") {
          if (hedefKalite !== "yuksek" && st.para > rezervT * 3 + er * 0.6 * enf) await birlikTechizatSec(b.id, "yuksek");
          else if (hedefKalite === "dusuk" && st.para > rezervT * 1.5) await birlikTechizatSec(b.id, "orta");
        } else if (hedefKalite === "dusuk" && st.para > rezervT * 2 + er * 0.35 * enf) await birlikTechizatSec(b.id, "orta");
        else if (hedefKalite === "orta" && st.para > rezervT * 6 + er * 1.0 * enf) await birlikTechizatSec(b.id, "yuksek");
        else if (hedefKalite !== "dusuk" && st.para < rezervT * 0.5) await birlikTechizatSec(b.id, "dusuk");
      } else if (hedefKalite === "dusuk" && st.para > rezervT * 4 + erSayisi(st) * 0.7 * enf) await birlikTechizatSec(b.id, "orta");
    }
  } catch {
    /* yok say */
  }
}

async function mulkAl(b: Baglam, st: CharacterState, gelir: number): Promise<void> {
  if (st.yil - b.sonMulkYili < 3 || st.mulkler.length >= 8 || st.para < gelir * 2) return;
  try {
    const mulkler = await mulkConfigGetir(b.id);
    const adaylar = mulkler.filter((m) => !m.sahipMi && m.maliyet <= st.para * 0.5 && m.tahminiYillikGetiriYuzdesi > 0);
    if (adaylar.length === 0) return;
    adaylar.sort((x, y) => y.tahminiYillikGetiriYuzdesi - x.tahminiYillikGetiriYuzdesi);
    const m = adaylar[0];
    const r = await paraIzle(b, "mulk_alimi", () => mulkSatinAl(b.id, m.tur));
    if (r) b.sonMulkYili = st.yil;
  } catch {
    /* yok say */
  }
}

async function magaza(b: Baglam, st: CharacterState, gelir: number): Promise<void> {
  try {
    // Şifa
    if (st.saglik < 70) {
      const kat = await magazaConfigGetir(b.id);
      const sifa = kat.filter((e) => e.kategori === "sifa" && !e.kilitli && e.fiyat <= st.para * 0.4).sort((x, y) => x.fiyat - y.fiyat);
      if (sifa.length > 0) {
        const sec = st.para > gelir * 1.5 ? sifa[sifa.length - 1] : sifa[0];
        await paraIzle(b, "magaza_sifa", () => magazadanSatinAl(b.id, sec.id));
      }
    }
    // Envanterdeki şifayı kullan
    const stYeni = await stateGetir(b.id);
    if (stYeni.saglik < 65) {
      const s = stYeni.magaza_envanteri.find((e) => e.kategori === "sifa");
      if (s) await paraIzle(b, "envanter_kullan", () => envanterEsyasiKullan(b.id, s.id));
    }
    // Teçhizat (v73): meslek+çağ uygun vitrin eşyası, zenginse ve son teçhizat alımından ≥ 4 yıl sonra
    if (st.yil - (b.sonTechizatYili ?? -99) >= 4 && st.para > gelir * 2) {
      const kat = await magazaConfigGetir(b.id);
      const tz = kat.filter((e) => e.kategori === "techizat" && !e.sahipMi && e.fiyat <= st.para * 0.3).sort((x, y) => x.fiyat - y.fiyat);
      if (tz.length > 0) {
        const r = await paraIzle(b, "magaza_techizat", () => magazadanSatinAl(b.id, tz[0].id));
        if (r) b.sonTechizatYili = st.yil;
      }
    }
    // Lüks / sanat / binek: zenginse ve son alımdan ≥ 3 yıl sonra
    if (st.yil - b.sonLuksYili >= 3 && st.para > gelir * 2.5) {
      const kat = await magazaConfigGetir(b.id);
      const adaylar = kat.filter((e) => e.kategori !== "sifa" && e.kategori !== "techizat" && !e.sahipMi && e.fiyat <= st.para * 0.3);
      if (adaylar.length > 0) {
        const sec = adaylar.sort((x, y) => (y.unEtkisi ?? 0) - (x.unEtkisi ?? 0))[0];
        const r = await paraIzle(b, "magaza_" + sec.kategori, () => magazadanSatinAl(b.id, sec.id));
        if (r) b.sonLuksYili = st.yil;
      }
    }
  } catch {
    /* yok say */
  }
}

async function sosyal(b: Baglam, st: CharacterState, tur: number): Promise<void> {
  try {
    // Aksiyonlar (sade seçenekler): hazırsa ve para varsa bir tane
    if (Math.random() < 0.5) {
      const cfg = await sosyallesmeAksiyonConfigGetir(b.id);
      const uygun = cfg.aksiyonlar.filter((a) => !a.kilitli && a.fiyat <= st.para * 0.1);
      if (uygun.length > 0) {
        const a = rastgele(uygun);
        await paraIzle(b, "sosyal_aksiyon", () => sosyallesmeAksiyonYap(b.id, a.id));
      }
    }
    // Mekâna git (mutluluk düşükse sık, değilse ara sıra)
    const aralik = st.mutluluk < 55 ? 2 : 4;
    if (tur - b.sonSosyalTur >= aralik) {
      const yerler = await sosyallesmeYerleriGetir(b.id);
      const uygun = yerler.filter((y) => !(y as any).kilitli);
      if (uygun.length > 0) {
        const y = rastgele(uygun);
        const r = await paraIzle(b, "sosyal_mekan", () => sosyallesmeYerineGit(b.id, y.id));
        if (r) {
          b.sonSosyalTur = tur;
          b.sayac["sosyal_mekan_ziyaret"] = (b.sayac["sosyal_mekan_ziyaret"] ?? 0) + 1;
        }
      }
    }
  } catch {
    /* yok say */
  }
}

async function evlilik(b: Baglam, st: CharacterState): Promise<void> {
  try {
    if (!st.es_adi && !st.bekleyen_dugun && st.yas >= 22 && st.yas <= 48 && st.para >= 25) {
      const d = await aileDurumGetir(b.id);
      if (d.mantik.acik && d.mantik.adaylar.length > 0) {
        const hedef = Math.max(0, d.mantik.adaylar.findIndex((a) => a.grup === "genc"));
        const hediye = st.para >= 90 ? "ucuz" : "sade";
        const r = await paraIzle(b, "evlilik_teklif", () => mantikTeklifEt(b.id, hedef, hediye));
        if (r && r.kabul) {
          const butce = st.para >= 140 ? "orta" : "ucuz";
          const dr = await paraIzle(b, "dugun", () => dugunYap(b.id, butce));
          if (dr) {
            const s2 = await stateGetir(b.id);
            if (!b.evlendi) {
              b.evlendi = true;
              b.evlenmeYasi = s2.yas;
            }
          }
        }
      }
    }
    if (st.es_adi) {
      await paraIzle(b, "es_zaman", () => esEylemYap(b.id, "zaman_gecir"));
      if (st.para > 60) await paraIzle(b, "es_hediye", () => esEylemYap(b.id, "hediye_ver", "ucuz"));
    }
    if (st.aile_talep) {
      await paraIzle(b, "aile_talebi", () => aileTalebiKararlastir(b.id, st.para > 60 ? "kabul" : "ret"));
    }
  } catch {
    /* yok say */
  }
}

async function bagis(b: Baglam, st: CharacterState): Promise<void> {
  if (BAGIS === "yok" || !st.aktif) return;
  if (st.etiketler.includes("hapiste") || st.etiketler.includes("yolculukta") || talepBekliyorMu(st)) return;
  const kilit = st.yonetim_etkilesim_kilit?.["yonetici:bagis"];
  if (typeof kilit === "number" && st.yil < kilit) return; // bekleme sürüyor
  const nufuz = st.sehir?.saray_nufuzu ?? 0;
  if (BAGIS === "akilli") {
    if (nufuz >= 45) return;
    if (bagisGundemCarpani(st) > 1) {
      ekle(b.sayac, "bagis_gundem_bekle", 1);
      return;
    }
  }
  const [kucuk, buyuk] = (await yonetimDurumGetir(b.id)).yonetici.bagisKademeleri;
  const fin = await finansGetir(b.id);
  const yillikGider = (fin.giderKalemleri?.yasam ?? 0) + (fin.giderKalemleri?.konut ?? 0);
  const odenebilir = (t: number) => t <= st.para * 0.2 && st.para - t >= yillikGider;
  let tutar = 0;
  if (BAGIS === "kucuk") tutar = odenebilir(kucuk) ? kucuk : 0;
  else tutar = odenebilir(buyuk) ? buyuk : odenebilir(kucuk) ? kucuk : 0;
  if (tutar <= 0) {
    ekle(b.sayac, "bagis_atlanan_para", 1); // bekleme açık ama para yetmedi
    return;
  }
  const r = await paraIzle(b, "bagis", () => yonetimEtkilesimYap(b.id, "yonetici:bagis", tutar));
  if (!r) return;
  ekle(b.sayac, "bagis_adet", 1);
  ekle(b.sayac, tutar === buyuk ? "bagis_buyuk" : "bagis_kucuk", 1);
  const sonra = (await stateGetir(b.id)).sehir?.saray_nufuzu ?? nufuz;
  if (sonra < nufuz) ekle(b.sayac, "bagis_ters_tepme", 1);
  else if (!r.tam) ekle(b.sayac, "bagis_yarim", 1);
}

async function kredi(b: Baglam, st: CharacterState, gelir: number): Promise<void> {
  // Yalnız gerçek nakit sıkışıklığında, gelir pozitifken küçük kredi (kredi para akışı gelir sayılmaz: ayrı kalem)
  try {
    const profil = isletmeProfiliGetir(st.meslek, st.cag);
    if (!profil || profil.mod === "birlik") return;
    if (st.kredi || st.para > 3 * Math.max(5, gelir * 0.2) || gelir <= 0 || st.yil - b.sonKrediYili < 6) return;
    const c = await krediConfigGetir(b.id);
    const t = [...c.teklifler].sort((x, y) => x.tutar - y.tutar)[0];
    if (t && t.taksit <= gelir * 0.35) {
      const once = st.para;
      const r = await krediAlEndpoint(b.id, t.id).catch(() => undefined);
      if (r) {
        const sonra = (await stateGetir(b.id)).para;
        ekle(b.gelir, "kredi_cekimi", sonra - once);
        b.sonKrediYili = st.yil;
        b.sayac["kredi_cekimi_adet"] = (b.sayac["kredi_cekimi_adet"] ?? 0) + 1;
      }
    }
  } catch {
    /* yok say */
  }
}

// ─────────────────────────── bir ömür ───────────────────────────
const onlukAdi = (yas: number) => `${Math.floor(yas / 10) * 10}`;

async function omurOyna(cag: Cag, meslek: string): Promise<OmurKaydi> {
  const bolge = rastgele(BOLGELER_BY_CAG[cag]);
  const yerlesim = rastgele(YERLESIMLER).id;
  let st = await yeniOyun(cag, bolge, yerlesim);
  await mesleğiAta(st.id, meslek);
  const id = st.id;
  st = await stateGetir(id);
  const baslangicYas = st.yas;

  const b: Baglam = {
    id,
    gider: {},
    gelir: {},
    sayac: {},
    agirlik: rastAgirlik(meslek),
    sonTasinmaYili: -99,
    sonSosyalTur: -99,
    sonMulkYili: -99,
    sonLuksYili: -99,
    sonKrediYili: -99,
    evlendi: false,
    evlenmeYasi: null,
    maksCalisan: 0,
    maksEr: 0,
    sonDugun: -99,
    gelirEma: null,
  };
  const onluklar: Record<string, Onluk> = {};
  const ol = (yas: number) => (onluklar[onlukAdi(yas)] ??= bosOnluk());
  let hata: string | null = null;
  let tur = 0;

  try {
    while (tur < MAX_TUR) {
      tur++;
      st = await stateGetir(id);
      if (!st.aktif) break;
      b.gider = {};
      b.gelir = {};
      const sagTurBasi = st.saglik;

      // 1) Zorunlu kararlar + yan eylemler (turu tüketmeyenler)
      await zorunluKararlar(b);
      st = await stateGetir(id);
      if (!st.aktif) break;
      let fin = await finansGetir(id);
      const gelirRef = Math.max(5, fin.kazanc?.net ?? fin.maasYillik ?? 10);
      // Kalıcı gelir tahmini: ele kalan + yaşam/kira geri eklenir (ev/yemek kararı bundan bağımsız), EMA ile yumuşatılır.
      const ham = Math.max(0, (fin.kazanc?.net ?? 0) + fin.giderKalemleri.yasam + fin.giderKalemleri.konut);
      b.gelirEma = b.gelirEma === null ? ham : Math.min(ham * 1.25, 0.65 * b.gelirEma + 0.35 * ham);
      await evVeYemek(b, st, b.gelirEma);
      st = await stateGetir(id);
      await isletmeKararlari(b, st);
      st = await stateGetir(id);
      await mulkAl(b, st, gelirRef);
      st = await stateGetir(id);
      await magaza(b, st, gelirRef);
      st = await stateGetir(id);
      await evlilik(b, st);
      st = await stateGetir(id);
      await kredi(b, st, gelirRef);
      st = await stateGetir(id);
      await bagis(b, st);
      st = await stateGetir(id);
      if (Math.random() < 0.8) await sosyal(b, st, tur);
      st = await stateGetir(id);
      if (!st.aktif) break;
      await zorunluKararlar(b);
      st = await stateGetir(id);
      if (!st.aktif) break;

      // 2) Bütçe snapshot'ı (yıllık, bütçe ekranı) → turdan sonra yıl sayısıyla çarpılır
      fin = await finansGetir(id);
      if (KAZANC_CIKTI) KAZANC_KAYDI.push({ cag: st.cag, meslek: st.meslek, yas: st.yas, yil: st.yil, kazanc: fin.kazanc?.net ?? 0, enf: enflasyonCarpani(st), para: st.para, nufuz: st.sehir?.saray_nufuzu ?? 0, bagis: b.gider.bagis ?? 0, id });
      if (process.env.SIM_TRACE) {
        const bb = st.isletme?.birlik as any;
        console.log(`konut ${st.konut_id} (${KONUTLAR.find((x) => x.id === st.konut_id)?.saglikEtkisiYillik}) yasam ${st.yasam_secimi_id} (${YASAM_SECENEKLERI.find((x) => x.id === st.yasam_secimi_id)?.saglikEtkisiYillik})`);
        console.log(`yaş ${st.yas} sağlık ${st.saglik} para ${st.para.toFixed(1)} rütbe ${st.rutbe_seviye} kazanç ${fin.kazanc?.net} ekip ${st.ekip.length} gorev ${JSON.stringify(bb?.gorevler)} savasta ${st.ulke.savasta} er ${erSayisi(st)} guc ${Math.round(gucHesapla(st).guc)} kp ${Math.round(st.kariyer_puani)} un ${st.un} yat ${JSON.stringify(st.isletme?.yatirimlar)}`);
        console.log("   gelir", fin.kalemler?.gelir.map((k) => k.kod + ":" + k.tutar).join(" "), "| gider", fin.kalemler?.gider.map((k) => k.kod + ":" + k.tutar).join(" "));
      }
      const sagBotSonrasi = st.saglik;
      const yasOnce = st.yas;
      const paraOnce = st.para;
      const gecmisOnce = st.gecmis_olaylar.length;
      const botGelir = { ...b.gelir };
      const botGider = { ...b.gider };

      // 3) Olay
      const sen = await senaryoUret(id);
      let idx = secenekSec(sen.secenekler as unknown as Secenek[], st, b.agirlik, gelirRef);
      // v72 sefer ölçümü: çağrıda kabul zorlaması (SIM_SEFER_KABUL=1) ve sefer sayaçları.
      const seferOlay = OLAY_BANKASI.find((o) => o.baslik === sen.olay_basligi && o.meslekler?.includes("Asker"));
      if (st.meslek === "Asker" && seferOlay?.seferCagrisi) {
        const kabulIdx = seferOlay.secenekler.map((x, i) => (x.basariliSonuc.sefer_kabul ? i : -1)).filter((i) => i >= 0);
        ekle(b.sayac, "sefer_cagri", 1);
        if (process.env.SIM_SEFER_KABUL && kabulIdx.length > 0) idx = kabulIdx[Math.floor(Math.random() * kabulIdx.length)];
        ekle(b.sayac, kabulIdx.includes(idx) ? "sefer_kabul" : "sefer_red", 1);
      }
      const seferSavasi = st.meslek === "Asker" && seferOlay?.secenekler.some((x) => x.basariliSonuc.sefer_sonuc === "zafer") ? sen.sefer_savas : undefined;
      if (st.meslek === "Asker" && st.etiketler.includes("yolculukta")) {
        ekle(b.sayac, "sefer_yil", 1);
        ekle(b.sayac, "sefer_kazanc_toplam", fin.kazanc?.net ?? 0);
        if (st.para < 0) ekle(b.sayac, "sefer_borclu_yil", 1);
      } else if (st.meslek === "Asker" && !st.etiketler.includes("yolculuk_tamamlandi")) {
        ekle(b.sayac, "sefer_oncesi_yil", 1);
        ekle(b.sayac, "sefer_oncesi_kazanc_toplam", fin.kazanc?.net ?? 0);
      }
      const paraOlayOnce = (await stateGetir(id)).para;
      let sonuc: any = await secimUygula(id, idx);
      if (sonuc && sonuc.ara_tepki) {
        const fev = st.kisilik_eksenleri?.fevrilik ?? 50;
        sonuc = await secimUygula(id, Math.random() < 0.15 + (fev / 100) * 0.55 ? 1 : 0);
      }
      const st2 = await stateGetir(id);
      if (seferSavasi && sonuc && typeof sonuc.basarili === "boolean") {
        const o = seferSavasi.bonusPuan;
        const kova = o <= -15 ? "a_-20..-15" : o <= -5 ? "b_-15..-5" : o < 5 ? "c_-5..5" : o < 15 ? "d_5..15" : "e_15..20";
        ekle(b.sayac, "seferkova_" + kova + "_n", 1);
        if (sonuc.basarili) ekle(b.sayac, "seferkova_" + kova + "_zafer", 1);
        ekle(b.sayac, "seferguc_" + Math.floor(st.yas / 10) * 10 + "_guc", seferSavasi.oyuncuGuc);
        ekle(b.sayac, "seferguc_" + Math.floor(st.yas / 10) * 10 + "_dusman", (seferSavasi.dusman[0] + seferSavasi.dusman[1]) / 2);
        ekle(b.sayac, "seferguc_" + Math.floor(st.yas / 10) * 10 + "_n", 1);
      }
      const yilSayisi = Math.max(1, sonuc?.yasArtisi ?? st2.yas - yasOnce);
      const yasSon = st.yas;
      const sagOlay = sonuc?.uygulananEtki?.saglik ?? 0;

      // 4) Kayıt: yıllara dağıt (bütçe kalemleri), olay ve ekstra nakit kalemleri başlangıç onluğuna
      const o0 = ol(yasSon);
      const kalemGelir: Harita = {};
      const kalemGider: Harita = {};
      for (const k of fin.kalemler?.gelir ?? []) ekle(kalemGelir, k.kod, k.tutar * yilSayisi);
      for (const k of fin.kalemler?.gider ?? []) ekle(kalemGider, k.kod, k.tutar * yilSayisi);
      // kalemler yoksa (işletmesiz) maaş-giderler
      if (!fin.kalemler) {
        ekle(kalemGelir, "maas", Math.max(0, fin.maasYillik) * yilSayisi);
        ekle(kalemGider, "yasam", fin.giderKalemleri.yasam * yilSayisi);
        ekle(kalemGider, "kira", fin.giderKalemleri.konut * yilSayisi);
      }
      const nk = sonuc?.nakitAkisi;
      const ekstraGelir: Harita = {};
      const ekstraGider: Harita = {};
      if (nk) {
        if (nk.olayGeliri) ekle(ekstraGelir, "olay_geliri", nk.olayGeliri);
        if (nk.olayGideri) ekle(ekstraGider, "olay_gideri", nk.olayGideri);
        if (nk.envanterBakim) ekle(ekstraGider, "envanter_bakim", nk.envanterBakim);
        if (nk.zenginlikSizinti) ekle(ekstraGider, "zenginlik_sizintisi", nk.zenginlikSizinti);
        if (nk.rakipSoygun) ekle(ekstraGider, "rakip_soygun", nk.rakipSoygun);
        if (nk.faiz) ekle(ekstraGider, "borc_faizi", nk.faiz);
        if (nk.savasVergisi) ekle(ekstraGider, "savas_vergisi", nk.savasVergisi);
      }
      // Bot harcamaları + olay ve bütçe kalemlerini onluklara yaz (bütçe yıl yıl; ekstra başlangıç onluğuna)
      for (let y = 0; y < yilSayisi; y++) {
        const oy = ol(yasSon + y);
        oy.yil += 1;
        for (const [k, v] of Object.entries(kalemGelir)) ekle(oy.gelir, k, v / yilSayisi);
        for (const [k, v] of Object.entries(kalemGider)) ekle(oy.gider, k, v / yilSayisi);
        if (st2.para < 0) oy.borcluYil += 1;
        if (st2.etiketler.includes("hapiste")) oy.hapisYil += 1;
      }
      o0.saglikBot += sagBotSonrasi - sagTurBasi;
      o0.saglikOlay += sagOlay;
      o0.saglikSistem += st2.saglik - sagBotSonrasi - sagOlay;
      for (const [k, v] of Object.entries(ekstraGelir)) ekle(o0.gelir, k, v);
      for (const [k, v] of Object.entries(ekstraGider)) ekle(o0.gider, k, v);
      for (const [k, v] of Object.entries(botGelir)) ekle(o0.gelir, "bot:" + k, v);
      for (const [k, v] of Object.entries(botGider)) ekle(o0.gider, "bot:" + k, v);

      // 4b) Bütçe tahmini ↔ gerçek yıl işleme teşhisi (yalnız tek yıllık turlar; dükkân/atölye): sapma hangi kalemde?
      const dokum = st2.isletme?.son_dokum;
      if (dokum && yilSayisi === 1 && (st2.meslek === "Tüccar" || st2.meslek === "Zanaatkâr")) {
        const tk = (kod: string) => (fin.kalemler?.gelir.find((k) => k.kod === kod)?.tutar ?? 0) + (fin.kalemler?.gider.find((k) => k.kod === kod)?.tutar ?? 0);
        ekle(b.sayac, "tani_yil", 1);
        ekle(b.sayac, "tani_tahmin_satis", tk("satis"));
        ekle(b.sayac, "tani_gercek_satis", dokum.satis);
        ekle(b.sayac, "tani_tahmin_alim", tk("alim"));
        ekle(b.sayac, "tani_gercek_alim", dokum.alim);
        ekle(b.sayac, "tani_tahmin_depo", tk("depo"));
        ekle(b.sayac, "tani_gercek_depo", dokum.depoMasrafi);
        ekle(b.sayac, "tani_tahmin_aidat", tk("aidat"));
        ekle(b.sayac, "tani_gercek_aidat", dokum.loncaAidati);
        ekle(b.sayac, "tani_tahmin_vergi", tk("vergi"));
        ekle(b.sayac, "tani_gercek_vergi", dokum.vergi);
        ekle(b.sayac, "tani_tahmin_maas", tk("maas"));
        ekle(b.sayac, "tani_gercek_maas", dokum.calisanMaasi ?? 0);
        ekle(b.sayac, "tani_nakit_hasar", dokum.nakitHasar ?? 0);
        ekle(b.sayac, "tani_ekstra_gider", dokum.ekstraGider ?? 0);
        ekle(b.sayac, "tani_curume", dokum.curumeKaybi ?? 0);
        ekle(b.sayac, "tani_net_gercek", dokum.net);
        ekle(b.sayac, "tani_net_tahmin", (fin.kalemler?.gelir ?? []).filter((k) => ["satis"].includes(k.kod)).reduce((t, k) => t + k.tutar, 0) - (fin.kalemler?.gider ?? []).filter((k) => ["alim", "depo", "aidat", "vergi", "borc", "maas"].includes(k.kod)).reduce((t, k) => t + k.tutar, 0));
        if ((dokum.uyarilar ?? []).some((u: any) => u.kod === "stok_bitti")) ekle(b.sayac, "tani_stok_bitti_yil", 1);
        if ((dokum.uyarilar ?? []).some((u: any) => u.kod === "alim_yetersiz")) ekle(b.sayac, "tani_alim_yetersiz_yil", 1);
      }

      // 5) Mutabakat: gerçek Δpara (bot + tur) − kayıtlı net
      const topl = (h: Harita) => Object.values(h).reduce((a, c) => a + c, 0);
      const kayitliNet =
        topl(kalemGelir) + topl(ekstraGelir) - topl(kalemGider) - topl(ekstraGider) - 0;
      const turDelta = st2.para - paraOlayOnce; // olay çağrısı boyunca Δ (olay + yıllar)
      const fark = turDelta - kayitliNet;
      o0.mutabakat += fark;
      o0.mutabakatMutlak += Math.abs(fark);
      void paraOnce;
      void botGelir;

      // 6) Servet + olay kaynakları
      const oSon = ol(Math.min(st2.yas, yasSon + yilSayisi - 1));
      oSon.paraSon = st2.para;
      oSon.servetSon = st2.para + gayrimenkulDegeriHesapla(st2);
      oSon.saglikSon = st2.saglik;
      if (st2.es_adi) {
        ekle(b.sayac, "es_yil", 1);
        ekle(b.sayac, "es_puani_toplam", st2.es_puani);
        if (st2.es_puani >= 40) ekle(b.sayac, "es_puani_40_ustu_yil", 1);
      }
      if (st2.meslek === "Asker" && st2.isletme?.birlik) {
        // Tanı (Asker): onluk başına ordu büyüklüğü, güç, rütbe ve dünya durumu (yıl ağırlıklı).
        const dec = String(Math.floor(Math.min(st2.yas, 99) / 10) * 10);
        const w = Math.max(1, yilSayisi);
        ekle(b.sayac, "ask_yil_" + dec, w);
        ekle(b.sayac, "ask_er_" + dec, erSayisi(st2) * w);
        b.maksEr = Math.max(b.maksEr, erSayisi(st2));
        ekle(b.sayac, "ask_guc_" + dec, gucHesapla(st2).guc * w);
        ekle(b.sayac, "ask_rutbe_" + dec, (st2.rutbe_seviye ?? 1) * w);
        ekle(b.sayac, "ask_moral_" + dec, st2.isletme.birlik.moral * w);
        ekle(b.sayac, "ask_limit_" + dec, komutaLimiti(st2) * w);
        const kal = st2.isletme.birlik.kalite;
        ekle(b.sayac, "ask_kdus_" + dec, kal.dusuk * w);
        ekle(b.sayac, "ask_kort_" + dec, kal.orta * w);
        ekle(b.sayac, "ask_kyuk_" + dec, kal.yuksek * w);
        ekle(b.sayac, "ask_talim_" + dec, st2.isletme.birlik.talim * w);
        if (st2.para < 0) ekle(b.sayac, "ask_borclu_" + dec, w);
        const gd = gucHesapla(st2);
        ekle(b.sayac, "ask_ham_" + dec, gd.ham * w);
        ekle(b.sayac, "ask_sc_" + dec, gd.saldiriCarpani * w);
        for (const bn of gd.bonuslar) ekle(b.sayac, "ask_bn_" + bn.kod + "_" + dec, bn.deger * w);
        ekle(b.sayac, "ask_yarali_" + dec, (st2.isletme.birlik.yarali ?? 0) * w);
        ekle(b.sayac, "ask_yaralihiz_" + dec, (st2.isletme.birlik.yarali_hizi ?? 0) * w);
        ekle(b.sayac, "ask_erzakoran_" + dec, st2.isletme.birlik.erzak_oran * w);
        ekle(b.sayac, "ask_aktifgorev_" + dec, st2.isletme.birlik.gorevler.length * w);
        if (st2.ulke.savasta) ekle(b.sayac, "ask_savas_" + dec, w);
        if (st2.veba?.aktif) ekle(b.sayac, "ask_veba_" + dec, w);
        if (st2.etiketler.includes("yolculukta")) ekle(b.sayac, "ask_yolculuk_" + dec, w);
        if (st2.etiketler.includes("hapiste")) ekle(b.sayac, "ask_hapis_" + dec, w);
        const dt = st2.ulke.donem?.tur;
        if (dt) ekle(b.sayac, "ask_donem_" + dt + "_" + dec, w);
      }
      const yolSimdi = st2.etiketler.includes("yolculukta");
      if (st2.meslek === "Asker") {
        if (yolSimdi && !(b as any)._yolOnce) ekle(b.sayac, "yolbas_" + (st2.gecmis_olaylar.slice(gecmisOnce).join("|") || "?"), 1);
        (b as any)._yolOnce = yolSimdi;
      }
      const yeni = st2.gecmis_olaylar.slice(gecmisOnce);
      for (const oid of yeni) {
        const k = KAYNAK.get(oid) ?? "bankadisi:" + (oid.split("_")[0] || oid);
        ekle(o0.olay, k, 1);
      }
      if (yeni.length === 0) ekle(o0.olay, "kayitsiz", 1);
      ekle(o0.kategori, String(sen.kategori), 1);
    }
  } catch (e) {
    hata = (e as Error).message;
  }

  const son = await stateGetir(id);
  return {
    cag,
    meslek,
    bolge: son.bolge,
    baslangicYas,
    olumYasi: son.yas,
    olumNedeni: son.olum_nedeni ? String(typeof son.olum_nedeni === "string" ? son.olum_nedeni : (son.olum_nedeni as any).tr ?? son.olum_nedeni) : null,
    skor: Math.round(hesaplaSkor(son)),
    saglikSon: son.saglik,
    paraSon: yuvarla(son.para),
    servetSon: yuvarla(son.para + gayrimenkulDegeriHesapla(son)),
    hata,
    evlendi: b.evlendi || !!son.es_adi,
    evlenmeYasi: b.evlenmeYasi,
    cocuk: son.cocuk_sayisi,
    cocukDogan: son.cocuklar.length,
    esDogumSayisi: son.es_dogum_sayisi,
    maksCalisan: b.maksCalisan,
    maksEr: b.maksEr,
    mulkSayisi: son.mulkler.length,
    magazaAlim: Object.entries(b.sayac).filter(([k]) => k.startsWith("magaza_")).reduce((a, [, v]) => a + v, 0),
    sosyal: b.sayac["sosyal_mekan_ziyaret"] ?? 0,
    turSayisi: tur,
    onluklar,
    sayaclar: b.sayac,
  };
}

async function main() {
  const kayitlar: OmurKaydi[] = [];
  const t0 = Date.now();
  for (const cag of CAGLAR) {
    for (const meslek of MESLEK_LISTESI) {
      for (let i = 0; i < N; i++) {
        const k = await omurOyna(cag, meslek);
        kayitlar.push(k);
        if ((i + 1) % 10 === 0 || i === N - 1)
          console.log(`${cag}/${meslek} ${i + 1}/${N} (${((Date.now() - t0) / 1000).toFixed(0)}sn) son: yaş ${k.olumYasi} servet ${k.servetSon}${k.hata ? " HATA: " + k.hata : ""}`);
      }
    }
  }
  fs.writeFileSync(CIKTI, JSON.stringify(kayitlar));
  if (KAZANC_CIKTI) fs.writeFileSync(KAZANC_CIKTI, JSON.stringify(KAZANC_KAYDI));
  console.log("yazıldı:", CIKTI, kayitlar.length, "ömür");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
