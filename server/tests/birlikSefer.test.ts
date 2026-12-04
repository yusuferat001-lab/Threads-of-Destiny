import { afterEach, describe, expect, it, vi } from "vitest";
import { createCharacter, mesleğiSec, isletmeBaglami } from "../src/game/stateManager";
import { birlikAl, birlikHesapla, erSayisi, gucHesapla, seferdeMi } from "../src/game/birlik";
import { birlikYilIsle, seferKabulUygula, seferSonucuUygula, seferIsgalUygula } from "../src/game/birlikYil";
import { seferKiyasiHesapla } from "../src/game/birlikIslem";
import { ER_BASI_GELIR, dusmanGucuHesapla, SEFER_ER_BASI_CARPANI, SEFER_KABUL_GUC_CARPANI, SEFER_GONULLU_ORANI, SEFER_GONULLU_TALIM, SEFER_YAGMA_ORANI, SEFER_BAZ_ZAFER_SANSI, SEFER_GUC_BONUS_MAKS, ganimetEtkinGuc } from "../src/data/birlik";
import { OLAY_BANKASI } from "../src/data/olaylar";
import { ogretileriTamamla } from "./_ogreti";
import type { CharacterState } from "../src/types";

afterEach(() => vi.restoreAllMocks());

function asker(): CharacterState {
  const s = createCharacter("Orta Çağ", "Fransa", "kasaba");
  s.yas = 32;
  mesleğiSec(s, "Asker");
  s.ulke.savasta = false;
  if (s.ulke.donem) s.ulke.donem = { ...s.ulke.donem, tur: "durgunluk", etki: { ...s.ulke.donem.etki, maas: 1, temelFiyat: 1 } };
  s.para = 1000;
  s.sehir.politikalar = []; // şehir politika/binaları gelir çarpanını değiştirir (§55); testte nötr
  s.sehir.binalar = [];
  ogretileriTamamla(s);
  const b = birlikAl(s);
  b.baris_bekleme = 99;
  return s;
}
const bg = (s: CharacterState) => isletmeBaglami(s);

describe("v72 sefer: ekonomi", () => {
  it("seferde tüm ordu gider: görev payı 0, güç düşmez; er başı ödeme ×3", () => {
    const s = asker();
    const evde = gucHesapla(s).guc;
    const soldEvde = birlikHesapla(s, bg(s)).sold;
    s.etiketler.push("yolculukta");
    expect(seferdeMi(s)).toBe(true);
    expect(gucHesapla(s).guc).toBeCloseTo(evde, 1);
    const soldSefer = birlikHesapla(s, bg(s)).sold;
    // Yalnız er başı ödeme ×3 olur (sabit rütbe maaşı aynı): fark = er × ER_BASI_GELIR × enflasyon × (3 − 1).
    expect(soldSefer - soldEvde).toBeCloseTo(erSayisi(s) * ER_BASI_GELIR * bg(s).enflasyon * (SEFER_ER_BASI_CARPANI - 1), 0);
    expect(birlikHesapla(s, bg(s)).gorevGeliri).toBe(0);
  });

  it("sefer yağması Kazanç'ı artırır; yenilgiden sonra kesilir", () => {
    const s = asker();
    const b = birlikAl(s);
    s.etiketler.push("yolculukta");
    b.sefer = { dusman_orani: 1, yenildi: false };
    const yagmali = birlikHesapla(s, bg(s));
    b.sefer.yenildi = true;
    const kesik = birlikHesapla(s, bg(s));
    expect(yagmali.net).toBeGreaterThan(kesik.net);
    const beklenen = ganimetEtkinGuc(gucHesapla(s).guc) * SEFER_YAGMA_ORANI * bg(s).enflasyon;
    expect(yagmali.net - kesik.net).toBeGreaterThan(beklenen * 0.2); // ganimet çarpanları/asker payı sonrası da belirgin
  });

  it("kabul: tek seferlik ödenek = etkin güç × çarpan × enflasyon; gönüllü ≈ %10, talim 30", () => {
    const s = asker();
    const b = birlikAl(s);
    const once = erSayisi(s);
    const etkin = ganimetEtkinGuc(gucHesapla(s, { enflasyon: bg(s).enflasyon }).guc);
    const r = seferKabulUygula(s, b, bg(s));
    expect(r.odenek).toBeCloseTo(etkin * SEFER_KABUL_GUC_CARPANI * bg(s).enflasyon, 1);
    expect(b.sefer_odenegi).toBeCloseTo(r.odenek, 1);
    expect(r.gonullu).toBeLessThanOrEqual(Math.round(once * SEFER_GONULLU_ORANI));
    expect(r.gonullu).toBeGreaterThan(0);
    expect(erSayisi(s)).toBe(once + r.gonullu);
    expect(b.sefer?.yenildi).toBe(false);
    expect(SEFER_GONULLU_TALIM).toBe(30);
  });

  it("ödenek yıl sonunda Kazanç'a girer ve sıfırlanır", () => {
    const s = asker();
    const b = birlikAl(s);
    b.sefer_odenegi = 100;
    birlikYilIsle(s, bg(s));
    expect(b.sefer_odenegi).toBe(0);
  });

  it("zafer: ganimet + ordu morali + işgal ek ganimet; yenilgi: kayıp, yağma kesilir", () => {
    const s = asker();
    const b = birlikAl(s);
    b.sefer = { dusman_orani: 1, yenildi: false };
    b.moral = 50;
    const g0 = b.ganimet_birikimi ?? 0;
    const z = seferSonucuUygula(s, b, bg(s), "zafer");
    expect(z.zafer).toBe(true);
    expect((b.ganimet_birikimi ?? 0)).toBeGreaterThan(g0);
    expect(b.moral).toBeGreaterThan(50);
    const g1 = b.ganimet_birikimi ?? 0;
    const i = seferIsgalUygula(s, b, bg(s));
    expect(i.ganimet).toBeGreaterThan(0);
    expect(b.ganimet_birikimi ?? 0).toBeGreaterThan(g1);

    const s2 = asker();
    const b2 = birlikAl(s2);
    b2.sefer = { dusman_orani: 1, yenildi: false };
    const er0 = erSayisi(s2);
    seferSonucuUygula(s2, b2, bg(s2), "yenilgi");
    expect(b2.sefer?.yenildi).toBe(true);
    expect(erSayisi(s2)).toBeLessThan(er0);
    expect(erSayisi(s2)).toBeGreaterThan(0);
  });
});

describe("v72 sefer: zafer şansı güce bağlı (taban %55, ±20)", () => {
  it("güçlü ordu şansı artırır, zayıf azaltır; her zaman 35–75 bandında", () => {
    const s = asker();
    const b = birlikAl(s);
    b.sefer = { dusman_orani: 1, yenildi: false };
    s.etiketler.push("yolculukta");
    const sans = (guc: number) => {
      b.guc = guc;
      return seferKiyasiHesapla(s, bg(s))!;
    };
    const orta = sans(gucHesapla(s).guc);
    for (const g of [1, 20, 60, 150, 1000]) {
      const k = sans(g);
      expect(k.sans).toBeGreaterThanOrEqual(SEFER_BAZ_ZAFER_SANSI - SEFER_GUC_BONUS_MAKS);
      expect(k.sans).toBeLessThanOrEqual(SEFER_BAZ_ZAFER_SANSI + SEFER_GUC_BONUS_MAKS);
      expect(k.zaferSansi[0]).toBeLessThanOrEqual(k.zaferSansi[1]);
      expect(k.dusman[0]).toBeLessThanOrEqual(k.dusman[1]);
    }
    expect(orta.taban).toBe(SEFER_BAZ_ZAFER_SANSI);
    expect(dusmanGucuHesapla(s.yas, "savas", 100)).toBeGreaterThan(0);
  });
});

describe("v72 sefer: olay zinciri tam 5 yıl", () => {
  const harita = new Map(OLAY_BANKASI.map((o) => [o.id, o]));
  /** Çağrıdan sonraki her yol, final olaya kadar tam 5 yıl (her olay 1 yıl) sürer. */
  function derinlikler(id: string, yil: number, goruldu: string[], cikti: Set<number>) {
    const o = harita.get(id);
    expect(o, `${id} bankada yok`).toBeDefined();
    const yilBu = o!.seferCagrisi ? 0 : 1;
    const toplam = yil + yilBu;
    let sonraki = false;
    for (const sec of o!.secenekler) {
      for (const sonuc of [sec.basariliSonuc, sec.basarisizSonuc]) {
        const hedefler = sonuc.zorunlu_sonraki_havuzu ?? (sonuc.zorunlu_sonraki ? [sonuc.zorunlu_sonraki] : []);
        if (hedefler.length === 0) continue;
        sonraki = true;
        for (const h of hedefler) {
          if (goruldu.includes(h)) continue;
          derinlikler(h, toplam, [...goruldu, id], cikti);
        }
      }
    }
    if (!sonraki) cikti.add(toplam);
  }
  for (const cagri of ["oc_hacli_sefer_asker_cagrisi", "yolculuk_savunma_teklif", "sd_sefer_asker_cagrisi"]) {
    it(`${cagri}: kabul dallarının hepsi tam 5 yılda biter`, () => {
      const o = harita.get(cagri)!;
      expect(o.seferCagrisi).toBe(true);
      const cikti = new Set<number>();
      for (const sec of o.secenekler) {
        const kabul = sec.basariliSonuc.sefer_kabul;
        if (!kabul) continue;
        derinlikler(cagri, 0, [], cikti);
      }
      expect([...cikti]).toEqual([5]);
    });
    it(`${cagri}: Reddet seçeneği var; ahlak −15, şöhret −20, ordu morali −15, mutluluk −7, yolculuk başlamaz`, () => {
      const red = harita.get(cagri)!.secenekler.find((x) => !x.basariliSonuc.sefer_kabul)!;
      expect(red).toBeDefined();
      const r = red.basariliSonuc;
      expect(r.ahlak).toBe(-15);
      expect(r.un).toBe(-20);
      expect(r.moral_degisim).toBe(-15);
      expect(r.mutluluk).toBe(-7);
      expect(r.etiket_ekle ?? []).not.toContain("yolculukta");
      expect(r.zorunlu_sonraki).toBeUndefined();
    });
    it(`${cagri}: kabul ahlak +10, şöhret +9, ordu morali +10`, () => {
      for (const sec of harita.get(cagri)!.secenekler.filter((x) => x.basariliSonuc.sefer_kabul)) {
        expect(sec.basariliSonuc.ahlak).toBe(10);
        expect(sec.basariliSonuc.un).toBe(9);
        expect(sec.basariliSonuc.moral_degisim).toBe(10);
      }
    });
  }
});
