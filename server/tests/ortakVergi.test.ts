import { describe, it, expect } from "vitest";
import { yeniOyun, mesleğiAta, stateGetir, isletmeDurumGetir } from "../src/game/gameEngine";
import { eskiKayitGocu, yonetimYillikUygula } from "../src/game/stateManager";
import { hazinePayiKazanctan } from "../src/game/birlik";
import { hazinePayi, HAZINE_KADEMELERI, VERGI_TAVAN_ORANI } from "../src/data/birlik";
import { vergiOrani } from "../src/game/isletme";
import { talepBekliyorMu } from "../src/data/ekstraVergi";
import type { CharacterState } from "../src/types";

const MESLEKLER = ["Tüccar", "Zanaatkâr", "Din Adamı", "Asker"] as const;

async function meslekliOyun(meslek: (typeof MESLEKLER)[number]): Promise<CharacterState> {
  const st = await yeniOyun("Orta Çağ", "Fransa", "kasaba");
  await mesleğiAta(st.id, meslek);
  const s = await stateGetir(st.id);
  s.sehir.politikalar = []; // şehir politikaları vergi çarpanını değiştirir (§55); testte nötr
  s.sehir.binalar = [];
  return s;
}

describe("ortak vergi (v72): her meslekte aynı, Kazanç'tan, en çok %20", () => {
  it("kademeler 0–50 %5 · 50–150 %10 · 150–300 %15 · 300+ %20; 700 Kazanç → 115; zararda 0", () => {
    expect(HAZINE_KADEMELERI.map(([, , o]) => o)).toEqual([0.05, 0.1, 0.15, 0.2]);
    expect(VERGI_TAVAN_ORANI).toBe(0.2);
    expect(hazinePayi(700)).toBeCloseTo(2.5 + 10 + 22.5 + 80, 8);
    expect(hazinePayi(0)).toBe(0);
    expect(hazinePayi(-300)).toBe(0);
    expect(hazinePayi(1e6) / 1e6).toBeLessThanOrEqual(0.2);
  });

  it("dört meslekte aynı Kazanç aynı vergiyi doğurur", async () => {
    const sonuc: number[] = [];
    for (const m of MESLEKLER) {
      const s = await meslekliOyun(m);
      s.vergi_carpan = 1;
      s.vergi_carpan_bitis_yili = null;
      sonuc.push(hazinePayiKazanctan(s, 1, 700));
    }
    for (const v of sonuc) expect(v).toBeCloseTo(115, 6);
  });

  it("enflasyonlu yılda vergi, enflasyonsuz Kazanç üzerinden hesaplanıp geri ölçeklenir", async () => {
    const s = await meslekliOyun("Tüccar");
    expect(hazinePayiKazanctan(s, 2, 1400)).toBeCloseTo(115 * 2, 6);
  });

  it("vergi çarpanı (olay) dilim oranlarını değiştirir ama hiçbir dilim %20'yi geçmez", async () => {
    const s = await meslekliOyun("Zanaatkâr");
    s.vergi_carpan = 0.5;
    s.vergi_carpan_bitis_yili = s.yil + 5;
    expect(vergiOrani(s)).toBeCloseTo(0.1);
    expect(hazinePayiKazanctan(s, 1, 700)).toBeCloseTo(115 / 2, 6);
    s.vergi_carpan = 1.25;
    expect(vergiOrani(s)).toBeCloseTo(0.2);
    // 5/10/15/20 × 1,25 → 6,25/12,5/18,75/(25→20): 3,125 + 12,5 + 28,125 + 80
    expect(hazinePayi(700, 1.25)).toBeCloseTo(3.125 + 12.5 + 28.125 + 80, 6);
    // Süre dolmuşsa çarpan yok sayılır
    s.vergi_carpan_bitis_yili = s.yil - 1;
    expect(hazinePayiKazanctan(s, 1, 700)).toBeCloseTo(115, 6);
  });

  it("savaş ve kötü otorite ilişkisi vergiyi artırmaz", async () => {
    const s = await meslekliOyun("Tüccar");
    const taban = hazinePayiKazanctan(s, 1, 700);
    s.ulke.savasta = true;
    s.yonetim_iliski = 0;
    expect(hazinePayiKazanctan(s, 1, 700)).toBeCloseTo(taban, 8);
  });

  it("bütçe ekranı: Kazanç = vergisiz Kazanç − vergi; vergi kalemi tek ('hazine') ve dükkândan ayrıca Vergi kalemi yok", async () => {
    const s = await meslekliOyun("Tüccar");
    s.para = 5000;
    const d = await isletmeDurumGetir(s.id);
    const butce = d.butce;
    expect(butce.vergi).toBe(0);
    expect(butce.kalemler.gider.find((k) => k.kod === "vergi")).toBeUndefined();
    const toplamGelir = butce.kalemler.gelir.reduce((t, k) => t + k.tutar, 0);
    const toplamGider = butce.kalemler.gider.reduce((t, k) => t + k.tutar, 0);
    expect(toplamGelir - toplamGider).toBeCloseTo(butce.kazanc, 1);
  });
});

describe("kral/yönetici ekstra vergi isteği (v72'de kalktı, v74'te geri geldi; ortak Kazanç vergisiyle birlikte yaşar)", () => {
  it("Kazanç verilmezse (işletmesiz/0) yıllarca geçse de 'vergi' türünde talep doğmaz", async () => {
    for (const m of MESLEKLER) {
      const s = await meslekliOyun(m);
      s.yas = 34;
      for (let i = 0; i < 80; i++) {
        s.yas += 1;
        yonetimYillikUygula(s, 1);
        if (s.yonetim_talep) {
          expect((s.yonetim_talep.tur as string)).not.toBe("vergi");
          s.yonetim_talep = null;
        }
      }
    }
  });

  it("kayıttaki bekleyen vergi talebi yüklemede korunur (yanıtlanana dek oyun durur)", async () => {
    const s = await meslekliOyun("Tüccar");
    s.yonetim_talep = { id: "t1", tur: "vergi", kimden: "yonetici", kimAdi: "X", kalem: "y", tutar: 100 } as unknown as CharacterState["yonetim_talep"];
    expect(talepBekliyorMu(s)).toBe(true);
    eskiKayitGocu(s);
    expect(s.yonetim_talep?.tur).toBe("vergi");
    expect(talepBekliyorMu(s)).toBe(true);
  });
});
