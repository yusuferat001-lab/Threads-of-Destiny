import { afterEach, describe, expect, it, vi } from "vitest";
import { createCharacter, mesleğiSec, isletmeBaglami } from "../src/game/stateManager";
import { birlikAl, birlikHazirla } from "../src/game/birlik";
import { birlikYilIsle, savasBaslat, yeniErEkle } from "../src/game/birlikYil";
import { gelecekYilDegisimi } from "../src/game/birlikYil";
import * as D from "../src/data/birlik";
import { ogretileriTamamla } from "./_ogreti";
import type { CharacterState } from "../src/types";

afterEach(() => vi.restoreAllMocks());

function asker(): CharacterState {
  const s = createCharacter("Orta Çağ", "Fransa", "kasaba");
  s.yas = 30;
  mesleğiSec(s, "Asker");
  s.ulke.savasta = false;
  s.sehir.politikalar = []; s.sehir.binalar = [];
  s.para = 5000;
  s.rutbe_seviye = 3;
  s.isletme!.yatirimlar.kisla = 4;
  s.meslek_musteri = 100;
  ogretileriTamamla(s);
  const b = birlikAl(s);
  b.gorevler = [];
  b.baris_bekleme = 99;
  s.ulke.donem = undefined as never; // dönem etkisi karışmasın
  return s;
}
const bg = (s: CharacterState) => isletmeBaglami(s);

describe("v76 sabitleri", () => {
  it("moral/talim/esir/teçhizat sayıları", () => {
    expect(D.TALIM_TANIMLARI.agir.moral).toBe(-4);
    expect(D.MORAL_DOGAL_DUSUS_SAVAS).toBe(0);
    expect(D.MORAL_DOGAL_DUSUS_BARIS).toBe(-0.5);
    expect(D.MORAL_KITLIK_YILLIK).toBe(-1);
    expect(D.REVIR_MORAL_KADEME).toBe(0.27);
    expect(D.TALIM_DOGAL_DUSUS).toBe(1);
    expect(D.TALIM_YENI_ER_GIRIS).toBe(20);
    expect(D.ESIR_SATIS_FIYATI).toBe(1.1);
    expect(D.KALITE_BAKIM).toEqual({ dusuk: 0.07, orta: 0.15, yuksek: 0.25 });
  });
  it("sertlik mekaniği hiçbir yerde yok", () => {
    const s = asker();
    birlikHazirla(s);
    const b = birlikAl(s) as unknown as Record<string, unknown>;
    expect("sertlik" in b).toBe(false);
    expect("asiri_son_yil" in b).toBe(false);
    for (const g of D.GOREVLER) expect("sertlik" in g).toBe(false);
    for (const i of D.IKMAL_SIRASI) expect("sertlik" in D.IKMAL_TANIMLARI[i]).toBe(false);
    for (const d of D.DOKTRINLER) expect("sertlik" in d.etki).toBe(false);
  });
});

describe("v76 savaşta moral", () => {
  function kur(savasta: boolean) {
    const s = asker();
    const b = birlikAl(s);
    b.kalite = { dusuk: 0, orta: 0, yuksek: 100 };
    b.ganimet_payi = "comert"; // +4
    b.talim_politikasi = "agir"; // −4
    b.moral = 60;
    if (savasta) {
      s.ulke.savasta = true;
      const sv = savasBaslat(s);
      sv.ikmal = "yagma_orta"; // yağma morali 0
      sv.emir = null as never;
    }
    return s;
  }
  it("savaşta doğal moral düşüşü yok; barışta −0,5 sürer (aynı kurulumda savaş yılı barış yılından 0,5 iyi)", () => {
    const bar = gelecekYilDegisimi(kur(false), bg(kur(false))).moral;
    const sav0 = kur(true);
    const sav = gelecekYilDegisimi(sav0, bg(sav0)).moral;
    expect(D.MORAL_SAVAS_YILLIK).toBe(0);
    expect(sav - bar).toBeCloseTo(0.5, 1);
  });
  it("ganimet payı ve talim politikası savaşta da yıllık etkiler (cömert +4, ağır −4 → toplam ≈ 0 + kalite)", () => {
    const s = kur(true);
    const g = gelecekYilDegisimi(s, bg(s)).moral;
    // cömert +4 − ağır talim 4 + yüksek kalite +1 (revir yok) = +1
    expect(g).toBeCloseTo(1.0, 1);
  });
});

describe("v76 talim", () => {
  it("yıllık unutma −1: hafif net −1, orta +3, ağır +8", () => {
    for (const [p, bek] of [["hafif", -1], ["orta", 3], ["agir", 8]] as const) {
      const s = asker();
      const b = birlikAl(s);
      b.talim_politikasi = p;
      b.talim = 40;
      b.moral = 60;
      vi.spyOn(Math, "random").mockReturnValue(0.99);
      s.meslek_musteri = 100;
      const st = s.isletme!.yatirimlar;
      st.kisla = 0; // komuta limiti dolu: yeni er gelip seyreltmesin
      birlikYilIsle(s, bg(s));
      expect(Math.abs(b.talim - (40 + bek))).toBeLessThan(2);
    }
  });
  it("yeni er giriş talimi 20 ile seyrelir", () => {
    const s = asker();
    const b = birlikAl(s);
    b.talim = 60;
    const er0 = 100;
    const r = yeniErEkle(s, 10, bg(s), { kalite: "orta", bedava: true });
    expect(r.eklenen).toBeGreaterThan(0);
    expect(b.talim).toBeCloseTo((60 * er0 + 20 * r.eklenen) / (er0 + r.eklenen), 4);
  });
});
