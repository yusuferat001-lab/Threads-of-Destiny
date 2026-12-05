/**
 * Şehir sistemi (§55) bilgi amaçlı ölçümü: N hayat × 60 yıl, yalnız `sehirYillikUygula` döngüsü.
 * Hedef yüzde YOKTUR; ortalama politika/bina sayısı, yapım süresi ve kanal etkileri yalnız bilgi için yazılır.
 * Kullanım: npx tsx scripts/simulateSehir.ts [N=60]
 *          npx tsx scripts/simulateSehir.ts dongu [N=400]   (yasa/bina döngü süreleri: pasif oyuncu, 80 yıl, §55.15 v11)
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
const DONGU_MODU = process.argv[2] === "dongu";
const N = Number(((NUFUZ_MODU || DONGU_MODU) ? process.argv[3] : process.argv[2]) ?? (NUFUZ_MODU ? 200 : DONGU_MODU ? 400 : 60));
const MESLEKLER = ["Asker", "Tüccar", "Zanaatkâr", "Din Adamı"];
const YIL = 60;

if (!NUFUZ_MODU && !DONGU_MODU) {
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
// (üst sınır); bağışçı: kral hattında 2 yılda bir büyük kademe (SEHIR_SABITLERI.BAGIS_NUFUZ[1]), para maliyeti modellenmez.
if (NUFUZ_MODU) {
  type Davranis = "pasif" | "istek" | "oneri" | "mudahale" | "bagis";
  const DAVRANISLAR: Davranis[] = ["pasif", "istek", "oneri", "mudahale", "bagis"];
  const ACIKLAMA: Record<Davranis, string> = {
    pasif: "yalnız rütbe (istek/bağış/öneri yok)",
    istek: "+ saray istekleri (1. şık: kabul)",
    oneri: "+ istek, eşikte yasa/bina önerir",
    mudahale: "+ istek, gündemde Hafif destekle",
    bagis: `+ istek, 2 yılda bir bağış (+${SEHIR_SABITLERI.BAGIS_NUFUZ[1]})`,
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
            if (dav === "bagis" && y % 2 === 0) { nufuzDegistir(st, SEHIR_SABITLERI.BAGIS_NUFUZ[1]); bagis++; }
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


// ── Yasa / bina döngü süreleri (§55.15 v11): pasif oyuncu (müdahale/öneri yok), 80 yıl ─────────────────────────────────
if (DONGU_MODU) {
  const ort = (a: number[]) => (a.length ? a.reduce((t, v) => t + v, 0) / a.length : 0);
  const f = (v: number) => v.toFixed(1);
  for (const cag of Object.keys(BOLGELER_BY_CAG) as Cag[]) {
    const gBaslangicAraligi: number[] = [], gSure: number[] = [], gSonuctanSonra: number[] = [];
    const bBaslangicAraligi: number[] = [], bSure: number[] = [], bBitistenSonra: number[] = [], bYapim: number[] = [];
    let kabul = 0, oylama = 0, gundemSayisi = 0, binaBitti = 0, gundemOlay = 0, binaOlay = 0, kalirBaslangic = 0, gOylama40Alti = 0;
    const YILLAR = 80;
    for (let i = 0; i < N; i++) {
      const bolge = BOLGELER_BY_CAG[cag][i % BOLGELER_BY_CAG[cag].length];
      const st = createCharacter(cag, bolge, "kasaba");
      mesleğiSec(st, MESLEKLER[i % MESLEKLER.length]);
      let sonGundemBasi = -1, sonGundemSonu = -1, sonProjeBasi = -1, sonProjeSonu = -1;
      let bekleyen: { id: string; tur: string; geldi: number; politikalarOnce: string[] } | null = null;
      let proje: { id: string; basi: number; yapim: number } | null = null;
      for (let y = 0; y < YILLAR; y++) {
        st.yil += 1;
        const gOnce = st.sehir.gundem;
        const pOnce = st.sehir.bina_proje;
        const politikalarOnce = st.sehir.politikalar.map((p) => p.id);
        const gNedenOnce = gOnce?.neden?.yil;
        const pNedenOnce = pOnce?.neden?.yil;
        sehirYillikUygula(st, 1);
        const g = st.sehir.gundem;
        const p = st.sehir.bina_proje;
        if (g && gOnce && g.neden && g.neden.yil !== gNedenOnce && g.geldi_yili === gOnce.geldi_yili) gundemOlay++;
        if (p && pOnce && p.neden && p.neden.yil !== pNedenOnce && p.baslangic_yili === pOnce.baslangic_yili) binaOlay++;
        // yasa
        if (g && (!gOnce || gOnce.id !== g.id || gOnce.geldi_yili !== g.geldi_yili)) {
          if (sonGundemBasi >= 0) gBaslangicAraligi.push(g.geldi_yili - sonGundemBasi);
          if (sonGundemSonu >= 0) gSonuctanSonra.push(g.geldi_yili - sonGundemSonu);
          sonGundemBasi = g.geldi_yili;
          gundemSayisi++;
          if (g.sans < 40) kalirBaslangic++;
          bekleyen = { id: g.id, tur: g.tur, geldi: g.geldi_yili, politikalarOnce: [] };
        }
        if (gOnce && !g) {
          if (gOnce.sans < 40) gOylama40Alti++;
          const gecti = gOnce.tur === "yasa" ? st.sehir.politikalar.some((q) => q.id === gOnce.id) && !politikalarOnce.includes(gOnce.id) : !st.sehir.politikalar.some((q) => q.id === gOnce.id);
          oylama++;
          if (gecti) kabul++;
          gSure.push(st.yil - gOnce.geldi_yili);
          sonGundemSonu = st.yil;
          bekleyen = null;
        }
        // bina
        if (p && (!pOnce || pOnce.id !== p.id || pOnce.baslangic_yili !== p.baslangic_yili)) {
          if (sonProjeBasi >= 0) bBaslangicAraligi.push(p.baslangic_yili - sonProjeBasi);
          if (sonProjeSonu >= 0) bBitistenSonra.push(p.baslangic_yili - sonProjeSonu);
          sonProjeBasi = p.baslangic_yili;
          proje = { id: p.id, basi: p.baslangic_yili, yapim: p.toplam_yil - (p.plan_yil ?? 0) - (p.son_yil ?? 0) };
        }
        if (pOnce && !p && proje) {
          binaBitti++;
          bSure.push(st.yil - proje.basi);
          bYapim.push(proje.yapim);
          sonProjeSonu = st.yil;
          proje = null;
        }
      }
    }
    console.log(`\n== ${cag} (N=${N}, ${YILLAR} yıl, pasif oyuncu) ==`);
    console.log(`YASA gündemi: hayat başına ${f(gundemSayisi / N)} · başlangıçtan başlangıca ort. ${f(ort(gBaslangicAraligi))} yıl · oylama bitişinden yeni gündeme ort. ${f(ort(gSonuctanSonra))} yıl`);
    console.log(`  gündem süresi (Teklif→Oylama sonu) ort. ${f(ort(gSure))} yıl · kabul oranı %${f((kabul / Math.max(1, oylama)) * 100)} (${kabul}/${oylama})`);
    console.log(`  yasa başına rastgele neden/olay ort. ${f(gundemOlay / Math.max(1, gundemSayisi))} · başlangıç desteği <40 (kesin kalır) %${f((kalirBaslangic / Math.max(1, gundemSayisi)) * 100)} · oylamada <40 %${f((gOylama40Alti / Math.max(1, oylama)) * 100)}`);
    console.log(`BİNA: hayat başına tamamlanan ${f(binaBitti / N)} · başlangıçtan başlangıca ort. ${f(ort(bBaslangicAraligi))} yıl · bitişten yeni projeye ort. ${f(ort(bBitistenSonra))} yıl`);
    console.log(`  proje başına rastgele inşaat olayı ort. ${f(binaOlay / Math.max(1, binaBitti))}`);
    console.log(`  proje süresi (Planlama→Tamamlama) ort. ${f(ort(bSure))} yıl · yapım payı (Temel+İnşaat) ort. ${f(ort(bYapim))} yıl`);
  }
}
