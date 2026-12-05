import { describe, it, expect, vi, afterEach } from "vitest";
import { yeniOyun, mesleğiAta, finansGetir, isletmeDurumGetir, stateGetir } from "../src/game/gameEngine";
import { createCharacter, mesleğiSec, olayParasiUygula, pasifEkonomiUygula } from "../src/game/stateManager";

afterEach(() => vi.restoreAllMocks());

describe("v73 G1: olay/diğer gelir Kazanç'a girer ve vergilenir (gelir_birikimi)", () => {
  it("olayParasiUygula: pozitif para birikir (nakit değişmez), negatif para hemen düşer", () => {
    const s = createCharacter("Orta Çağ", "Fransa", "kasaba");
    mesleğiSec(s, "Tüccar");
    const para = s.para;
    olayParasiUygula(s, 40);
    expect(s.para).toBe(para);
    expect(s.gelir_birikimi).toBe(40);
    olayParasiUygula(s, -10);
    expect(s.para).toBe(para - 10);
    expect(s.gelir_birikimi).toBe(40);
  });

  it("yıl sonunda birikim nakde vergi SONRASI geçer ve sıfırlanır (her meslek)", () => {
    for (const meslek of ["Asker", "Tüccar", "Zanaatkâr", "Din Adamı"]) {
      const kur = () => {
        const s = createCharacter("Orta Çağ", "Fransa", "kasaba");
        mesleğiSec(s, meslek);
        s.para = 500;
        return s;
      };
      vi.spyOn(Math, "random").mockReturnValue(0.5);
      const a = kur();
      const b = kur();
      b.gelir_birikimi = 200;
      pasifEkonomiUygula(a, 1);
      pasifEkonomiUygula(b, 1);
      const fark = b.para - a.para;
      expect(b.gelir_birikimi).toBe(0);
      expect(fark).toBeGreaterThan(200 * 0.75); // en yüksek ortak vergi dilimi %20 → en az %80'i; ara dilimlerle kıyas payı
      expect(fark).toBeLessThan(200 + 1e-6); // vergi sonrası: hiç artmaz
      vi.restoreAllMocks();
    }
  });

  it("bütçe ekranı: 'Olay ve diğer gelir' satırı var ve Σgelir − Σgider = Kazanç korunur", async () => {
    for (const meslek of ["Asker", "Tüccar", "Zanaatkâr", "Din Adamı"]) {
      const st = await yeniOyun("Orta Çağ", "Fransa", "kasaba", "T", "tr", undefined, "ilerle");
      await mesleğiAta(st.id, meslek);
      const sifir = (await isletmeDurumGetir(st.id)).butce;
      const state = await stateGetir(st.id);
      state.gelir_birikimi = 120;
      const durum = await isletmeDurumGetir(st.id);
      const k = durum.butce.kalemler;
      const satir = k.gelir.find((x) => x.kod === "olay_geliri");
      expect(satir?.tutar).toBeCloseTo(120, 1);
      const gelir = k.gelir.reduce((t, x) => t + x.tutar, 0);
      const gider = k.gider.reduce((t, x) => t + x.tutar, 0);
      expect(gelir - gider).toBeCloseTo(durum.butce.kazanc, 1);
      // Kazanç artar ama vergi payı yüzünden 120'den az
      expect(durum.butce.kazanc - sifir.kazanc).toBeGreaterThan(120 * 0.7);
      expect(durum.butce.kazanc - sifir.kazanc).toBeLessThan(120 + 1e-6);
      const f = await finansGetir(st.id);
      expect(f.kazanc.net).toBeCloseTo(durum.butce.kazanc, 1); // ana ekran = bütçe ekranı
    }
  });
});
