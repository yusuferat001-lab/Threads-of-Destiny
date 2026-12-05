/**
 * Şehir sistemi (§55) bilgi amaçlı ölçümü: N hayat × 60 yıl, yalnız `sehirYillikUygula` döngüsü.
 * Hedef yüzde YOKTUR; ortalama politika/bina sayısı, yapım süresi ve kanal etkileri yalnız bilgi için yazılır.
 * Kullanım: npx tsx scripts/simulateSehir.ts [N=60]
 *          npx tsx scripts/simulateSehir.ts nufuz [N=200]   (Saray Nüfuzu ölçümü, §55.15 v5; hedef yüzde YOK)
 */
import { createCharacter, mesleğiSec, BOLGELER_BY_CAG } from "../src/game/stateManager";
import { sehirYillikUygula, sehirEtkiToplami } from "../src/game/sehir";
import type { Cag, CharacterState } from "../src/types";
import { sehirKralDegisti, sarayIstegiTamamlandi, oneriKilidi, yasaAdaylari, binaAdaylari, yasaOner, binaOner, mudahaleKilidi, politikaMudahaleUygula, nufuzDegistir } from "../src/game/sehir";
import { OLAY_SEHIR } from "../src/data/olaylar/sehirOlaylari";
import { liderGetir } from "../src/data/liderler";
import { SEHIR_SABITLERI } from "../src/data/sehir";

const NUFUZ_MODU = process.argv[2] === "nufuz";
const N = Number((NUFUZ_MODU ? process.argv[3] : process.argv[2]) ?? (NUFUZ_MODU ? 200 : 60));
const MESLEKLER = ["Asker", "Tüccar", "Zanaatkâr", "Din Adamı"];
const YIL = 60;

if (!NUFUZ_MODU) {
  for (const cag of Object.keys(BOLGELER_BY_CAG) as Cag[]) {
    let politikaToplam = 0, binaToplam = 0, tamam = 0, sureToplam = 0, gundem = 0, kaldirma = 0, yillar = 0;
    const kanal: Record<string, number> = {};
    for (let i = 0; i < N; i++) {
      const bolge = BOLGELER_BY_CAG[cag][i % BOLGELER_BY_CAG[cag].length];
      const st = createCharacter(cag, bolge, "kasaba");
      mesleğiSec(st, MESLEKLER[i % MESLEKLER.length]);
      let projeId = "";
      for (let y = 0; y < YIL; y++) {
        st.yil += 1;
        const once = st.sehir.bina_proje;
        if (once && projeId !== `${once.id}${once.baslangic_yili}`) {
          projeId = `${once.id}${once.baslangic_yili}`;
          sureToplam += once.toplam_yil;
        }
        const binaOnce = st.sehir.binalar.length + st.sehir.binalar.filter((b) => b.seviye === 2).length;
        sehirYillikUygula(st, 1);
        const binaSonra = st.sehir.binalar.length + st.sehir.binalar.filter((b) => b.seviye === 2).length;
        if (binaSonra > binaOnce) tamam++;
        if (st.sehir.gundem?.tur === "yasa") gundem++;
        if (st.sehir.gundem?.tur === "kaldirma") kaldirma++;
        politikaToplam += st.sehir.politikalar.length;
        binaToplam += st.sehir.binalar.length;
        for (const k of ["gelir", "gider", "vergi", "suc", "mutluluk", "saglik", "veba"] as const) kanal[k] = (kanal[k] ?? 0) + sehirEtkiToplami(st, k);
        yillar++;
      }
    }
    console.log(`\n== ${cag} (N=${N}, ${YIL} yıl) ==`);
    console.log(`ort. aktif politika: ${(politikaToplam / yillar).toFixed(2)} · ort. bina: ${(binaToplam / yillar).toFixed(2)}`);
    console.log(`bina tamamlanma/hayat: ${(tamam / N).toFixed(2)} · ort. proje taban süresi (yıl): ${(sureToplam / Math.max(1, tamam)).toFixed(1)}`);
    console.log(`yıl başına yasa gündemi: ${(gundem / yillar).toFixed(3)} · kaldırma oylaması: ${(kaldirma / yillar).toFixed(3)}`);
    console.log("ort. kanal etkisi (%): " + Object.entries(kanal).map(([k, v]) => `${k} ${(v / yillar).toFixed(2)}`).join(" · "));
  }
  
}

// ── Saray Nüfuzu ölçümü (§55.15 v5) ───────────────────────────────────────────
// Gerçek fonksiyonlar çağrılır (sehirYillikUygula, oneriKilidi/yasaOner/binaOner, politikaMudahaleUygula,
// sehirKralDegisti, sarayIstegiTamamlandi); saray istekleri `OLAY_SEHIR` verisinden okunur. Hedef YOK.
// Varsayımlar (rapora da yazılır): rütbe SABİT ve 0. yıldan itibaren (iyimser); saray isteği açıldığı yıl cevaplanır
// (üst sınır); bağışçı: kral hattında 4 yılda bir büyük kademe (SEHIR_SABITLERI.BAGIS_NUFUZ[1]), para maliyeti modellenmez.
if (NUFUZ_MODU) {
  type Davranis = "pasif" | "istek" | "oneri" | "mudahale" | "bagis";
  const DAVRANISLAR: Davranis[] = ["pasif", "istek", "oneri", "mudahale", "bagis"];
  const ACIKLAMA: Record<Davranis, string> = {
    pasif: "yalnız rütbe (istek/bağış/öneri yok)",
    istek: "+ saray istekleri (1. şık: kabul)",
    oneri: "+ istek, eşikte yasa/bina önerir",
    mudahale: "+ istek, gündemde Hafif destekle",
    bagis: `+ istek, 4 yılda bir bağış (+${SEHIR_SABITLERI.BAGIS_NUFUZ[1]})`,
  };
  const ISTEKLER = OLAY_SEHIR.filter((o) => o.id.startsWith("sehir_istek_"));
  const yuzdelik = (d: number[], p: number) => (d.length ? [...d].sort((a, b) => a - b)[Math.min(d.length - 1, Math.floor(p * d.length))] : NaN);
  const f = (v: number, k = 1) => (Number.isFinite(v) ? v.toFixed(k) : "–");

  function istekCevapla(st: CharacterState, sik: number): void {
    const adaylar = ISTEKLER.filter((o) => !o.cag || o.cag === st.cag);
    const o = adaylar[Math.floor(Math.random() * adaylar.length)];
    const sec = o.secenekler[Math.min(sik, o.secenekler.length - 1)];
    const ok = Math.random() * 100 < (sec.baseBasariSansi ?? 50);
    const sonuc = ok ? sec.basariliSonuc : sec.basarisizSonuc;
    const d = (sonuc as { saray_nufuzu_artis?: number }).saray_nufuzu_artis;
    if (d) nufuzDegistir(st, d);
    sarayIstegiTamamlandi(st);
  }

  const YILLAR_NOKTA = [10, 20, 30, 40, 50, 60];
  console.log(`# Saray Nüfuzu ölçümü (N=${N} hayat × ${YIL} yıl, her hücre)\n`);
  console.log(`Saray isteği olayı sayısı: ${ISTEKLER.length}. Hedef/yüzde yoktur; bilgi amaçlıdır.\n`);
  for (const cag of Object.keys(BOLGELER_BY_CAG) as Cag[]) {
    console.log(`\n## ${cag}\n`);
    console.log("| rütbe | davranış | nüfuz ort. y10/20/30/40/50/60 | ≥30 ilk yıl (medyan · %90) | ≥40 ilk yıl (medyan · %90) | hiç ≥40 (%) | kral değişimi/hayat | öneri/müdahale/bağış sayısı |");
    console.log("|---|---|---|---|---|---|---|---|");
    for (let rutbe = 1; rutbe <= 5; rutbe++) {
      for (const dav of DAVRANISLAR) {
        const nok: number[][] = YILLAR_NOKTA.map(() => []);
        const ilk30: number[] = [], ilk40: number[] = [];
        let kral = 0, oneri = 0, mud = 0, bagis = 0;
        for (let i = 0; i < N; i++) {
          const bolge = BOLGELER_BY_CAG[cag][i % BOLGELER_BY_CAG[cag].length];
          const st = createCharacter(cag, bolge, "kasaba");
          mesleğiSec(st, MESLEKLER[i % MESLEKLER.length]);
          st.rutbe_seviye = rutbe;
          st.hukumdar = liderGetir(st.bolge, st.yil, st.cag);
          let g30 = -1, g40 = -1;
          for (let y = 1; y <= YIL; y++) {
            st.yil += 1;
            const eski = st.hukumdar;
            st.hukumdar = liderGetir(st.bolge, st.yil, st.cag);
            if (eski && st.hukumdar && st.hukumdar !== eski) { sehirKralDegisti(st); kral++; }
            sehirYillikUygula(st, 1);
            if (dav !== "pasif" && st.etiketler.includes("sehir_saray_istegi")) istekCevapla(st, 0);
            if (dav === "bagis" && y % 4 === 0) { nufuzDegistir(st, SEHIR_SABITLERI.BAGIS_NUFUZ[1]); bagis++; }
            if (dav === "oneri") {
              if (oneriKilidi(st, true) === null) {
                const a = yasaAdaylari(st).filter((x) => x.tur === "yasa");
                if (a.length) { yasaOner(st, a[Math.floor(Math.random() * a.length)].id); oneri++; }
              } else if (oneriKilidi(st, false) === null) {
                const a = binaAdaylari(st);
                if (a.length) { binaOner(st, a[Math.floor(Math.random() * a.length)].id); oneri++; }
              }
            }
            if (dav === "mudahale" && mudahaleKilidi(st, true) === null && st.sehir.saray_nufuzu >= 6) {
              politikaMudahaleUygula(st, "destekle", 1); mud++;
            }
            const n = st.sehir.saray_nufuzu;
            if (g30 < 0 && n >= 30) g30 = y;
            if (g40 < 0 && n >= 40) g40 = y;
            const k = YILLAR_NOKTA.indexOf(y);
            if (k >= 0) nok[k].push(n);
          }
          if (g30 > 0) ilk30.push(g30);
          if (g40 > 0) ilk40.push(g40);
        }
        const ort = nok.map((d) => f(d.reduce((a, b) => a + b, 0) / Math.max(1, d.length), 0)).join("/");
        const medP = (d: number[]) => (d.length ? `${f(yuzdelik(d, 0.5), 0)} · ${f(yuzdelik(d, 0.9), 0)}` : "–");
        console.log(`| ${rutbe} | ${ACIKLAMA[dav]} | ${ort} | ${medP(ilk30)} (${f((100 * ilk30.length) / N, 0)}% ulaştı) | ${medP(ilk40)} | ${f(100 - (100 * ilk40.length) / N, 0)} | ${f(kral / N)} | ${f(oneri / N)}/${f(mud / N)}/${f(bagis / N)} |`);
      }
    }
  }
}
