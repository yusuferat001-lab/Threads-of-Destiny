import { afterEach, describe, expect, it, vi } from "vitest";
import { createCharacter, mesleğiSec, isletmeBaglami } from "../src/game/stateManager";
import { birlikAl } from "../src/game/birlik";
import { catismaKarariDurumu, catismaKarariVer, savasKarariDurumu, savasKarariHazirla, savasKarariVer, savasGunuSonucuAl } from "../src/game/birlikIslem";
import { barisCatismaKur, savasBaslat, seferberlikUygula } from "../src/game/birlikYil";
import { SAVAS_ANI_ETKI, SAVAS_ANLARI, savasAniCarpani, savasAniCek, savasAniGorunumu } from "../src/data/savasAni";
import { ogretileriTamamla } from "./_ogreti";
import type { CharacterState } from "../src/types";

afterEach(() => vi.restoreAllMocks());
const bg = (s: CharacterState) => isletmeBaglami(s);

function asker(): CharacterState {
  const s = createCharacter("Orta Çağ", "Fransa", "kasaba");
  s.yas = 30;
  mesleğiSec(s, "Asker");
  s.ulke.savasta = false;
  s.sehir.politikalar = []; s.sehir.binalar = [];
  s.para = 1000;
  ogretileriTamamla(s);
  s.meslek_musteri = 60;
  return s;
}

describe("savaş anı", () => {
  it("doğru seçim gücü %8 artırır, yanlış %8 azaltır; seçim ya da an yoksa nötr", () => {
    const an = { id: "kanat", ipucu: 1 as const, yan: "sol" as const };
    expect(SAVAS_ANI_ETKI).toBe(0.08);
    expect(savasAniCarpani(an, 1)).toBeCloseTo(1.08);
    expect(savasAniCarpani(an, 0)).toBeCloseTo(0.92);
    expect(savasAniCarpani(an, undefined)).toBe(1);
    expect(savasAniCarpani(undefined, 1)).toBe(1);
  });

  it("istemciye doğru seçenek yazılmaz; metinler dolu ve sayısızdır", () => {
    for (const t of SAVAS_ANLARI) for (const yan of ["sol", "sag"] as const) for (const ipucu of [0, 1] as const) {
      const g = savasAniGorunumu({ id: t.id, ipucu, yan })!;
      expect(Object.keys(g).sort()).toEqual(["baslik", "id", "ipucu", "secenekler", "yan"]);
      for (const m of [g.baslik, g.ipucu, ...g.secenekler]) for (const x of [m.tr, m.en]) {
        expect(x.length).toBeGreaterThan(3);
        expect(x).not.toMatch(/\d|%/);
      }
      for (const m of g.secenekler) expect(m.tr.length).toBeLessThanOrEqual(32);
    }
  });

  it("çadır anı yalnız baskında, kışkırtma yalnız sınır karşılaşmasında çıkar; aynı an arka arkaya gelmez", () => {
    for (let i = 0; i < 400; i++) {
      expect(["cadir", "kiskirtma"]).not.toContain(savasAniCek({ tur: "haydut", baskin: false }).id);
      expect(savasAniCek({ tur: "savas", baskin: true }).id).not.toBe("kiskirtma");
      expect(savasAniCek({ tur: "sinir", baskin: false }, "kanat").id).not.toBe("kanat");
    }
  });

  it("başa baş çatışmada doğru seçim kazandırır, yanlış seçim kaybettirir", () => {
    const coz = (secim?: number) => {
      vi.spyOn(Math, "random").mockReturnValue(0.5);
      const s = asker();
      const b = birlikAl(s);
      const k = barisCatismaKur(s, b);
      const d = catismaKarariDurumu(s, bg(s))!;
      expect(d.an).toEqual(savasAniGorunumu(k.an));
      // Düşman gücü oyuncunun etkin gücüyle eşitlenir (zarlar sabit, ikisi de aynı).
      const oran = d.oyuncu.savunma / ((d.dusman.saldiri[0] + d.dusman.saldiri[1]) / 2);
      k.dusmanGuc *= oran * (k.baskin ? 0.9 : 1);
      const sonuc = catismaKarariVer(s, "savunma", bg(s), secim === undefined ? undefined : secim ? k.an!.ipucu : 1 - k.an!.ipucu);
      vi.restoreAllMocks();
      expect(b.catisma_bekleyen).toBeNull();
      expect(b.son_savas_ani).toBe(k.an!.id);
      return sonuc;
    };
    const iyi = coz(1);
    const kotu = coz(0);
    expect([iyi.zafer, iyi.anDogru]).toEqual([true, true]);
    expect([kotu.zafer, kotu.anDogru]).toEqual([false, false]);
    expect(coz().anDogru).toBeUndefined();
  });

  it("Savaş Günü penceresi anı ve savaş alanını önceden verir; sonuç aynı alanda çözülür ve seçim işlenir", () => {
    for (let i = 0; i < 20; i++) {
      const s = asker();
      s.ulke.savasta = true;
      s.buyuk_savas = { dusman: "Test", baslangicYili: s.yil - 2, bitisYili: s.yil + 3, vergiOrani: 0.08, gidaCarpani: 1.1 };
      const sv = savasBaslat(s);
      seferberlikUygula(s, "secme", bg(s));
      Object.assign(sv, { emir: "hucum", ikmal: "yagma_orta", seferberlik: "secme", yil_sayac: 2 });
      const k = savasKarariHazirla(s)!;
      const d = savasKarariDurumu(s, bg(s))!;
      expect(d.grup).toBe("gun");
      expect(d.sahne?.an).toEqual(savasAniGorunumu(k.an));
      let arazi = d.sahne!.arazi;
      const secimler = d.adimlar.map((a) => (a.adim === "arazi" ? (arazi = "dag") : a.adim === "rol" ? "ana" : a.secenekler[0].id));
      secimler.forEach((x, n) => savasKarariVer(s, x, bg(s), n === secimler.length - 1 ? k.an!.ipucu : undefined));
      const g = savasGunuSonucuAl(s)!;
      expect(g.arazi).toBe(arazi);
      expect(g.anDogru).toBe(true);
    }
  });
});
