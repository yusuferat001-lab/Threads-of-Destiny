/**
 * Şehir sistemi (§55) bilgi amaçlı ölçümü: N hayat × 60 yıl, yalnız `sehirYillikUygula` döngüsü.
 * Hedef yüzde YOKTUR; ortalama politika/bina sayısı, yapım süresi ve kanal etkileri yalnız bilgi için yazılır.
 * Kullanım: npx tsx scripts/simulateSehir.ts [N=60]
 */
import { createCharacter, mesleğiSec, BOLGELER_BY_CAG } from "../src/game/stateManager";
import { sehirYillikUygula, sehirEtkiToplami } from "../src/game/sehir";
import type { Cag } from "../src/types";

const N = Number(process.argv[2] ?? 60);
const MESLEKLER = ["Asker", "Tüccar", "Zanaatkâr", "Din Adamı"];
const YIL = 60;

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
