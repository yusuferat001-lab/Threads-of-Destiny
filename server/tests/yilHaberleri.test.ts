import { describe, it, expect, vi, afterEach } from "vitest";
import { yeniOyun, mesleğiAta, stateGetir, yilGec } from "../src/game/gameEngine";

afterEach(() => vi.restoreAllMocks());

/** Ana ekran yıl kutusu: İLERLE sonucu `yilHaberleri` en çok 4 kısa haber (öncelik sırasıyla). */
async function hazirOyun() {
  const st = await yeniOyun("Orta Çağ", "Fransa", "kasaba");
  await mesleğiAta(st.id, "Tüccar");
  const s = await stateGetir(st.id);
  s.urun_secim_bekliyor = false;
  s.zaman_modeli = "ilerle";
  return s;
}

describe("yıl kutusu: yilHaberleri", () => {
  it("haber yoksa boş dizi; en çok 4 satır", async () => {
    const s = await hazirOyun();
    vi.spyOn(Math, "random").mockReturnValue(0.999);
    const sonuc = await yilGec(s.id);
    expect(Array.isArray(sonuc.yilHaberleri)).toBe(true);
    expect(sonuc.yilHaberleri!.length).toBeLessThanOrEqual(4);
  });

  it("terfi kısa tek satır olarak gelir ve uzun anlatıdan kısadır", async () => {
    const s = await hazirOyun();
    s.kariyer_puani = 1_000_000; // rütbe atlatır (şöhret/ahlak/pazar payı eşikleri de karşılanır)
    s.un = 10_000;
    s.ahlak = 100;
    s.pazar_musteri = 100;
    s.meslek_musteri = 100; // pazar payı %100
    vi.spyOn(Math, "random").mockReturnValue(0.999);
    const sonuc = await yilGec(s.id);
    const terfi = sonuc.yilHaberleri!.find((h) => h.startsWith("🎖️ Terfi:"));
    expect(terfi).toBeTruthy();
    expect(terfi!.length).toBeLessThan(40);
    expect(sonuc.terfiOldu).toBe(true);
  });

  it("sıralama öncelikle: terfi (5), hapisten çıkıştan (8) önce gelir; her satır kısa", async () => {
    const s = await hazirOyun();
    s.kariyer_puani = 1_000_000;
    s.un = 10_000;
    s.ahlak = 100;
    s.pazar_musteri = 100;
    s.meslek_musteri = 100;
    s.etiketler.push("hapiste");
    s.hapis_ceza_kalan = 1;
    s.hapis_ceza_toplam = 1;
    vi.spyOn(Math, "random").mockReturnValue(0.999);
    const sonuc = await yilGec(s.id);
    const h = sonuc.yilHaberleri!;
    const terfi = h.findIndex((x) => x.startsWith("🎖️ Terfi:"));
    const cikis = h.findIndex((x) => x.startsWith("⛓️"));
    expect(terfi).toBeGreaterThanOrEqual(0);
    if (cikis >= 0) expect(terfi).toBeLessThan(cikis);
    for (const x of h) expect(x.length).toBeLessThan(45);
  });

  it("işletme olayları (hırsızlık) yıl kutusuna girer; 'beklenen/gerçekleşen' kazanç özeti ASLA girmez; en çok 4 satır", async () => {
    const s = await hazirOyun();
    s.isletme!.baslangic_yili = s.yil - 30;
    s.isletme!.hirsizlik_sonraki_yil = s.yil + 1; // İLERLE bir yıl ilerletir → o yıl hırsızlık takvimde
    const hat = s.isletme!.hatlar?.[0] as { id: string } | undefined;
    if (hat) (s.isletme as any).stok = { ...(s.isletme as any).stok, [hat.id]: 100 };
    vi.spyOn(Math, "random").mockReturnValue(0.0001);
    const sonuc = await yilGec(s.id);
    const h = sonuc.yilHaberleri!;
    expect(h.length).toBeLessThanOrEqual(4);
    for (const x of h) {
      expect(x.length).toBeLessThan(45);
      expect(x).not.toMatch(/beklenen|gerçekleşen|expected|actual/i);
    }
  });

  it("yüksek güvenlikte engellenen hırsızlık ve saldırı da kısa 🛡️ satırı olarak çıkar", async () => {
    const gorulen = new Set<string>();
    for (let i = 0; i < 80 && gorulen.size < 2; i++) {
      const s = await hazirOyun();
      s.isletme!.yatirimlar.guvenlik = 5;
      s.isletme!.baslangic_yili = s.yil - 30;
      s.isletme!.hirsizlik_sonraki_yil = s.yil + 1;
      s.rakip_sonraki_saldiri_yili = s.yil + 1;
      const hat = s.isletme!.hatlar?.[0] as { id: string } | undefined;
      if (hat) (s.isletme as any).stok = { ...(s.isletme as any).stok, [hat.id]: 100 };
      const sonuc = await yilGec(s.id);
      for (const x of sonuc.yilHaberleri!) {
        expect(x.length).toBeLessThan(45);
        if (x.startsWith("🛡️ Hırsızlık engellendi")) gorulen.add("hirsizlik");
        if (x.startsWith("🛡️ Saldırı püskürtüldü: ")) gorulen.add("saldiri");
      }
    }
    expect(gorulen.has("hirsizlik")).toBe(true);
    expect(gorulen.has("saldiri")).toBe(true);
  });
});
