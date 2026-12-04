import { afterEach, describe, expect, it, vi } from "vitest";
import { createCharacter, mesleğiSec, isletmeBaglami } from "../src/game/stateManager";
import { birlikAl, erSayisi, esirSavasBekliyorMu } from "../src/game/birlik";
import { savasBaslat, savasiBitir, esirSavasKarariUygula } from "../src/game/birlikYil";
import { SAVAS_ESIR_ORAN, SAVAS_ESIR_KATIL, SAVAS_ESIR_IDAM, ESIR_SATIS_FIYATI } from "../src/data/birlik";
import { ogretileriTamamla } from "./_ogreti";
import type { CharacterState } from "../src/types";

afterEach(() => vi.restoreAllMocks());

function asker(): CharacterState {
  const s = createCharacter("Orta Çağ", "Fransa", "kasaba");
  s.yas = 30;
  mesleğiSec(s, "Asker");
  s.ulke.savasta = false;
  s.sehir.politikalar = []; s.sehir.binalar = [];
  s.para = 1000;
  ogretileriTamamla(s);
  return s;
}
const bg = (s: CharacterState) => isletmeBaglami(s);

/** Büyük savaşı zaferle bitirir; esir kararı beklenir halde döner. */
function zaferliSavas(er = 200) {
  const s = asker();
  s.rutbe_seviye = 3;
  s.isletme!.yatirimlar.kisla = 4;
  s.meslek_musteri = er;
  const b = birlikAl(s);
  b.kalite = { dusuk: 0, orta: 0, yuksek: er };
  b.guc = 400;
  s.ulke.savasta = true;
  const sv = savasBaslat(s);
  sv.genel_zafer = 3;
  sv.genel_yenilgi = 1;
  const sonuc = savasiBitir(s, b, bg(s), []);
  return { s, b, sonuc };
}

describe("v75 büyük savaş sonu esir kararı", () => {
  it("esir sayısı tam sayıdır ve ordunun %12–18'i kadardır; karar bekler", () => {
    for (let i = 0; i < 20; i++) {
      const { s, b, sonuc } = zaferliSavas(200);
      expect(sonuc.zafer).toBe(true);
      expect(Number.isInteger(sonuc.esir)).toBe(true);
      const er = erSayisi(s);
      expect(sonuc.esir).toBeGreaterThanOrEqual(Math.round(er * SAVAS_ESIR_ORAN[0]));
      expect(sonuc.esir).toBeLessThanOrEqual(Math.round(er * SAVAS_ESIR_ORAN[1]));
      expect(b.esir_bekleyen).toBe(sonuc.esir);
      expect(esirSavasBekliyorMu(s)).toBe(true);
    }
  });

  it("yenilgide esir yok", () => {
    const s = asker();
    s.meslek_musteri = 100;
    const b = birlikAl(s);
    s.ulke.savasta = true;
    const sv = savasBaslat(s);
    sv.genel_zafer = 0;
    sv.genel_yenilgi = 4;
    const sonuc = savasiBitir(s, b, bg(s), []);
    expect(sonuc.zafer).toBe(false);
    expect(esirSavasBekliyorMu(s)).toBe(false);
  });

  it("Sat: tam sayı esir × fiyat × enflasyon Kazanç'a (gelir_birikimi) girer, ahlak düşer", () => {
    const { s, b, sonuc } = zaferliSavas();
    const n = sonuc.esir!;
    const ahlak0 = s.ahlak;
    const gelir0 = s.gelir_birikimi ?? 0;
    const r = esirSavasKarariUygula(s, b, "sat", bg(s));
    expect(r.satilan).toBe(n);
    expect(Number.isInteger(r.satilan)).toBe(true);
    expect(r.para).toBeCloseTo(n * ESIR_SATIS_FIYATI * bg(s).enflasyon, 1);
    expect((s.gelir_birikimi ?? 0) - gelir0).toBeCloseTo(r.para, 2);
    expect(s.ahlak).toBeLessThan(ahlak0);
    expect(b.esir_bekleyen).toBe(0);
    expect(esirSavasBekliyorMu(s)).toBe(false);
  });

  it("İdam: şöhret ve ordu morali artar, ahlak ve mutluluk düşer; para yok (sertlik mekaniği yok)", () => {
    const { s, b } = zaferliSavas();
    b.moral = 50;
    s.un = 50; s.ahlak = 50; s.mutluluk = 50;
    const gelir0 = s.gelir_birikimi ?? 0;
    const r = esirSavasKarariUygula(s, b, "idam", bg(s));
    expect(r.para).toBe(0);
    expect(s.un).toBe(50 + SAVAS_ESIR_IDAM.sohret);
    expect(b.moral).toBeGreaterThanOrEqual(50 + SAVAS_ESIR_IDAM.moral - 1); // birlikSenkron hafif oynatabilir
    expect(s.ahlak).toBe(50 + SAVAS_ESIR_IDAM.ahlak);
    expect(s.mutluluk).toBe(50 + SAVAS_ESIR_IDAM.mutluluk);
    expect("sertlik" in b).toBe(false);
    expect(s.gelir_birikimi ?? 0).toBe(gelir0);
  });

  it("Orduya kat: esirler (komuta limiti elverdiğince) er olur, orta talim, moral −6; sığmayan kalan satılır", () => {
    const { s, b, sonuc } = zaferliSavas();
    b.moral = 60;
    const er0 = erSayisi(s);
    const r = esirSavasKarariUygula(s, b, "katil", bg(s));
    expect(r.katilan + r.satilan).toBe(sonuc.esir);
    expect(Number.isInteger(r.katilan)).toBe(true);
    expect(erSayisi(s)).toBe(er0 + r.katilan);
    if (r.katilan > 0) {
      expect(b.moral).toBeLessThan(60);
      expect(SAVAS_ESIR_KATIL.moral).toBe(-6);
      expect(SAVAS_ESIR_KATIL.talim).toBe(50);
    }
  });

  it("esir birim fiyatı 1,1 (enflasyonla çarpılır)", () => {
    expect(ESIR_SATIS_FIYATI).toBe(1.1);
  });

  it("Karar bekleyen esir yokken çağrı hata verir", () => {
    const s = asker();
    expect(() => esirSavasKarariUygula(s, birlikAl(s), "sat", bg(s))).toThrow();
  });
});
