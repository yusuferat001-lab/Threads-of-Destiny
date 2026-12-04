import { describe, it, expect } from "vitest";
import { AILELER, ESKI_AILE_ADLARI, aileAdiniGuncelle, aileGetir } from "../src/data/aileler";
import { OLAY_AILE_KOKEN } from "../src/data/olaylar/aileKokenOlaylari";
import { OLAY_BANKASI } from "../src/data/olaylar";
import { OLAYLAR_AILE_KOKEN_EN } from "../src/i18n/olaylar/aileKokenOlaylari.en";
import { createCharacter, eskiKayitGocu } from "../src/game/stateManager";

const KATEGORILER = ["savas", "ticaret", "din", "zanaat"] as const;

describe("aile kökenleri (§55.10, Faz 6)", () => {
  it("toplam 30 aile; id'ler ve aile: etiketleri benzersiz", () => {
    expect(AILELER).toHaveLength(30);
    expect(new Set(AILELER.map((a) => a.id)).size).toBe(30);
    const etiketler = AILELER.map((a) => (a.etiketler ?? []).find((e) => e.startsWith("aile:")));
    expect(etiketler.every(Boolean)).toBe(true);
    expect(new Set(etiketler).size).toBe(30);
    expect(new Set(AILELER.map((a) => a.ad)).size).toBe(30);
  });

  it("yeni iki aile var; profil mevcut bantlarda, yatkınlık 8/4/2/-3", () => {
    for (const id of ["hamamci", "yalanci_sahit"]) {
      const a = aileGetir(id)!;
      expect(a).toBeTruthy();
      expect(Math.abs(a.para ?? 0)).toBeLessThanOrEqual(20);
      expect(Math.abs(a.un ?? 0)).toBeLessThanOrEqual(20);
      expect(Math.abs(a.ahlak ?? 0)).toBeLessThanOrEqual(20);
      expect(Math.abs(a.saglik ?? 0)).toBeLessThanOrEqual(10);
      expect(Math.abs(a.mutluluk ?? 0)).toBeLessThanOrEqual(12);
    }
    for (const a of AILELER) {
      expect(Object.keys(a.yatkinlikEtkisi ?? {}).sort()).toEqual([...KATEGORILER].sort());
      expect(Object.values(a.yatkinlikEtkisi!).sort((x, y) => y - x)).toEqual([8, 4, 2, -3]);
    }
  });

  it("adlar kısa (açılış/yatkınlık listesine sığar), anlatılar 1-2 cümle ve mekanik sayı içermez", () => {
    for (const a of AILELER) {
      expect(a.ad.length, a.ad).toBeLessThanOrEqual(36);
      expect(a.anlati.length, a.id).toBeLessThanOrEqual(130);
      expect(a.anlati, a.id).not.toMatch(/%|\d/);
      expect(a.anlati.match(/[.!?](\s|$)/g)!.length, a.id).toBeLessThanOrEqual(2);
    }
  });

  it("çağ havuzu: her çağda en az 20 aile", () => {
    expect(AILELER.filter((a) => !a.cag || a.cag === "Orta Çağ").length).toBeGreaterThanOrEqual(20);
    expect(AILELER.filter((a) => !a.cag || a.cag === "Sanayi Devrimi").length).toBeGreaterThanOrEqual(20);
  });

  it("eski ad → güncel ad eşlemesi: eski kayıt göçü", () => {
    for (const [eski, id] of Object.entries(ESKI_AILE_ADLARI)) {
      const guncel = aileGetir(id)!;
      expect(guncel, id).toBeTruthy();
      expect(aileAdiniGuncelle(eski)).toBe(guncel.ad);
    }
    expect(aileAdiniGuncelle("Çiftçi")).toBe("Çiftçi"); // adı değişmeyen
    expect(aileAdiniGuncelle("Bilinmeyen Aile")).toBe("Bilinmeyen Aile");

    const s = createCharacter("Orta Çağ", "Fransa", "kasaba");
    s.aile_meslegi = "Kumarbaz Aile";
    s.yatkinlik_kaynaklari.push({ kaynak: "Kumarbaz Aile", kategori: "ticaret", deger: 8 });
    eskiKayitGocu(s);
    expect(s.aile_meslegi).toBe(aileGetir("kumarbaz")!.ad);
    expect(s.yatkinlik_kaynaklari.some((k) => k.kaynak === aileGetir("kumarbaz")!.ad)).toBe(true);
    expect(s.yatkinlik_kaynaklari.some((k) => k.kaynak === "Kumarbaz Aile")).toBe(false);
  });

  it("doğuşta aile_meslegi güncel bir aile adı; aile: etiketi karakterde", () => {
    for (let i = 0; i < 40; i++) {
      const s = createCharacter(i % 2 ? "Orta Çağ" : "Sanayi Devrimi", i % 2 ? "Fransa" : "İngiltere", "kasaba");
      const aile = AILELER.find((a) => a.ad === s.aile_meslegi);
      expect(aile, s.aile_meslegi).toBeTruthy();
      const etiket = (aile!.etiketler ?? []).find((e) => e.startsWith("aile:"))!;
      expect(s.etiketler).toContain(etiket);
    }
  });
});

describe("aile köken olayları (30)", () => {
  it("her aile: etiketi için tam bir olay; banka ve EN ayna kayıtlı", () => {
    expect(OLAY_AILE_KOKEN).toHaveLength(30);
    const etiketler = AILELER.map((a) => (a.etiketler ?? []).find((e) => e.startsWith("aile:"))!);
    for (const et of etiketler) {
      const olaylar = OLAY_AILE_KOKEN.filter((o) => (o.gerekliEtiketler ?? []).includes(et));
      expect(olaylar, et).toHaveLength(1);
    }
    for (const o of OLAY_AILE_KOKEN) {
      expect(OLAY_BANKASI.some((b) => b.id === o.id), o.id).toBe(true);
      const en = OLAYLAR_AILE_KOKEN_EN[o.id];
      expect(en, o.id).toBeTruthy();
      expect(en.secenekler?.length, o.id).toBe(o.secenekler.length);
    }
  });

  it("yaş 25-39, kısa metinler, her şıkta zorunlu mesaj, yasa dışı şık suç sınıfı taşır", () => {
    for (const o of OLAY_AILE_KOKEN) {
      expect(o.minYas, o.id).toBe(25);
      expect(o.maxYas, o.id).toBe(39);
      expect(o.metin.length, o.id).toBeLessThanOrEqual(140);
      expect(o.secenekler.length, o.id).toBeGreaterThanOrEqual(3);
      expect(o.metin, o.id).not.toMatch(/%|\d/);
      for (const s of o.secenekler) {
        expect(s.metin.length, o.id).toBeLessThanOrEqual(50);
        expect(s.basariliSonuc.mesaj.length, o.id).toBeLessThanOrEqual(80);
        expect(s.basarisizSonuc.mesaj.length, o.id).toBeLessThanOrEqual(80);
        expect(s.basariliSonuc.suc_artis ?? 0, o.id).toBeLessThanOrEqual(0);
        if (s.basariliSonuc.suc_sinifi) expect(s.basarisizSonuc.suc_sinifi, o.id).toBeTruthy();
      }
    }
  });

  it("denge: tek şıkta para etkisi ±12 içinde (aşırı tek-olay etkisi yok)", () => {
    for (const o of OLAY_AILE_KOKEN) {
      for (const s of o.secenekler) {
        for (const sonuc of [s.basariliSonuc, s.basarisizSonuc]) {
          expect(Math.abs(sonuc.para ?? 0), o.id).toBeLessThanOrEqual(12);
          expect(Math.abs(sonuc.kariyer_puani_artis ?? 0), o.id).toBeLessThanOrEqual(3);
        }
      }
    }
  });
});
