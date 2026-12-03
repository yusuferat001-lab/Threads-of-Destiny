import { describe, it, expect } from "vitest";
import { yeniOyun, mesleğiAta, stateGetir, yilGec, senaryoUret, secimUygula } from "../src/game/gameEngine";
import { doktrinBekleyenSeviye } from "../src/game/birlik";
import { doktrinSecenekleri } from "../src/data/birlik";
import { catismaBekliyorMu } from "../src/game/birlikYil";
import { catismaKarariVer, doktrinSec, savasKarariBekliyorMu, savasKarariDurumu, savasKarariVer } from "../src/game/birlikIslem";
import { isletmeBaglami } from "../src/game/stateManager";
import { ogretiBekleyenSeviye, ogretiSec } from "../src/game/cemaat";
import { ogretiSecenekleri } from "../src/data/ogretiler";

const MESLEKLER = ["Tüccar", "Zanaatkâr", "Din Adamı", "Asker"] as const;
const N = Number(process.env.SIM_N ?? 2);
const YIL = Number(process.env.SIM_YIL ?? 25);

const hatalar0: Record<string, number> = {};
async function zorunlular(id: string) {
  const s = await stateGetir(id);
  s.urun_secim_bekliyor = false;
  for (let g = 0; g < 8 && s.meslek === "Asker" && doktrinBekleyenSeviye(s) !== null; g++) {
    doktrinSec(s, doktrinSecenekleri(doktrinBekleyenSeviye(s)!, null)[0].id);
  }
  if (s.meslek === "Asker" && catismaBekliyorMu(s)) catismaKarariVer(s, Math.random() < 0.5 ? "saldiri" : "savunma", isletmeBaglami(s));
  for (let g = 0; g < 10 && savasKarariBekliyorMu(s); g++) {
    const d = savasKarariDurumu(s, isletmeBaglami(s));
    if (!d) { hatalar0["durum null"] = (hatalar0["durum null"] ?? 0) + 1; break; }
    savasKarariVer(s, d.secenekler[Math.floor(Math.random() * d.secenekler.length)].id, isletmeBaglami(s));
  }
  if (s.meslek === "Din Adamı") {
    for (let g = 0; g < 5; g++) {
      const sev = ogretiBekleyenSeviye(s);
      if (sev === null) break;
      const sec = ogretiSecenekleri(sev);
      if (!sec[0]) break;
      ogretiSec(s, sec[0].id);
    }
  }
  s.yonetim_talep = null; // otorite talebi: yok say
  return s;
}

/**
 * Dört meslekte de (Tüccar, Zanaatkâr, Din Adamı, Asker) yıl yıl oynatıp yıl kutusu değişmezlerini denetler:
 * en çok 4 satır, tekrar yok, kısa, çözülmemiş {yer tutucu}/NaN yok, "beklenen/gerçekleşen" kazanç özeti yok.
 * Ayrıntılı dağılım için: SIM_N=14 SIM_YIL=45 SIM_OUT=/tmp/yil-haberleri.txt npx vitest run tests/yilHaberleriSim.test.ts
 */
describe("yıl kutusu simülasyonu (tüm meslekler)", () => {
  for (const meslek of MESLEKLER) {
    it(`${meslek}: ${N} hayat × ${YIL} yıl`, async () => {
      const sayac: Record<string, number> = {};
      let yilSayisi = 0, bosYil = 0, hataSayisi = 0;
      const dolu: Record<number, number> = {};
      const hatalar: Record<string, number> = {};
      for (let n = 0; n < N; n++) {
        const st = await yeniOyun(n % 2 ? "Sanayi Devrimi" : "Orta Çağ", n % 2 ? "İngiltere" : "Fransa", "kasaba");
        await mesleğiAta(st.id, meslek);
        let s = await zorunlular(st.id);
        s.zaman_modeli = "ilerle";
        s.para = 5000;
        if (n % 2 === 1 && s.isletme) s.isletme.yatirimlar.guvenlik = 5; // bazı hayatlarda yüksek güvenlik → 'engellendi' satırları da görülsün
        for (let y = 0; y < YIL; y++) {
          s = await zorunlular(st.id);
          if (!s.aktif) break;
          let sonuc;
          try {
            sonuc = await yilGec(st.id);
          } catch (e) {
            hatalar["yilGec: " + String((e as Error).message)] = (hatalar["yilGec: " + String((e as Error).message)] ?? 0) + 1;
            // bekleyen olay: çöz ve devam et
            try {
              const sn = await senaryoUret(st.id);
              await secimUygula(st.id, Math.max(0, sn.secenekler.findIndex((x) => !x.kilitli)));
            } catch (e2) { hataSayisi++; hatalar[String((e2 as Error).message)] = (hatalar[String((e2 as Error).message)] ?? 0) + 1; }
            continue;
          }
          if (sonuc.olayBekliyor) {
            try { const sn = await senaryoUret(st.id); await secimUygula(st.id, Math.max(0, sn.secenekler.findIndex((x) => !x.kilitli))); } catch { /* yoksay */ }
          }
          const h = sonuc.yilHaberleri ?? [];
          yilSayisi++;
          if (h.length === 0) bosYil++;
          dolu[h.length] = (dolu[h.length] ?? 0) + 1;
          expect(h.length).toBeLessThanOrEqual(4);
          expect(new Set(h).size).toBe(h.length);
          for (const x of h) {
            expect(x.length).toBeLessThan(48);
            expect(x).not.toMatch(/\{|undefined|NaN|beklenen|gerçekleşen/);
            sayac[x.replace(/[-+]?\d+(\.\d+)?/g, "N")] = (sayac[x.replace(/[-+]?\d+(\.\d+)?/g, "N")] ?? 0) + 1;
          }
        }
      }
      const satirlar = Object.entries(sayac).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${String(v).padStart(4)}  ${k}`);
      if (process.env.SIM_OUT) require("fs").appendFileSync(process.env.SIM_OUT, `\n=== ${meslek}: ${yilSayisi} yıl, boş ${bosYil}, dağılım ${JSON.stringify(dolu)}, hata ${hataSayisi} ${JSON.stringify(hatalar)} ${JSON.stringify(hatalar0)}\n${satirlar.join("\n")}` + "\n");
    }, 300000);
  }
});
