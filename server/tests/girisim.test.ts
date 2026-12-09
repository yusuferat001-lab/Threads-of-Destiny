import { describe, it, expect, vi, afterEach } from "vitest";
import { createCharacter, mesleğiSec } from "../src/game/stateManager";
import {
  girisimBaslat,
  girisimBasariYuzdesi,
  girisimDonemPuani,
  girisimAsamaBitisleri,
  girisimAsamaNo,
  girisimAsamaSayisi,
  girisimKaliciYuzde,
  girisimTecrubeBonusu,
  girisimOnizle,
  girisimSermayesi,
  girisimUlakBekliyorMu,
  girisimUlakCevapla,
  girisimUlakGorunumu,
  girisimYillikUygula,
  gorunenOrtaklar,
  ortakHavuzunuHazirla,
} from "../src/game/girisim";
import { GIRISIM_ORTAK_GORUNEN, GIRISIM_ORTAK_HAVUZ_BOYU, GIRISIM_SEVIYELERI, GIRISIM_BOLGE_TURLERI, GIRISIM_PROFILLERI, GIRISIM_TECRUBE, GIRISIM_KALICI_BONUS, GIRISIM_ASAMALARI, girisimTuruBul, girisimTuruGetir } from "../src/data/girisim";
import { sehirCarpani } from "../src/game/sehir";
import { yeniOyun, mesleğiAta, stateGetir, girisimGetir, girisimBaslatEndpoint, girisimUlakEndpoint, girisimOnizleEndpoint } from "../src/game/gameEngine";
import type { CharacterState } from "../src/types";

afterEach(() => vi.restoreAllMocks());

function kur(meslek = "Tüccar"): CharacterState {
  const s = createCharacter("Orta Çağ", "Fransa", "kasaba");
  mesleğiSec(s, meslek);
  s.para = 1000;
  return s;
}

/** Sabit rastgele sayı üreteci (0-1). */
const sabit = (v: number) => () => v;

describe("v84 Büyük Girişim — sermaye ve önizleme", () => {
  it("sermaye = brüt gelir × oran; çok düşük gelirde enflasyonlu alt sınır", () => {
    expect(girisimSermayesi(1, 100, 1)).toBe(50);
    expect(girisimSermayesi(2, 100, 1)).toBe(120);
    expect(girisimSermayesi(1, 0, 1)).toBe(GIRISIM_SEVIYELERI[1].sermayeTaban);
    expect(girisimSermayesi(2, 0, 1.5)).toBe(Math.round(GIRISIM_SEVIYELERI[2].sermayeTaban * 1.5));
  });

  it("peşin önizleme: taban başarı, modül maliyeti kârı büyütmez ama kalite çarpanı büyütür", () => {
    const s = kur();
    const sade = girisimOnizle(s, { seviye: 1, ortakId: null, moduller: [] }, 200, 1);
    expect(sade.sermaye).toBe(100);
    expect(sade.oyuncu_sermaye).toBe(100);
    expect(sade.toplam_odeme).toBe(100);
    const profil = GIRISIM_PROFILLERI[girisimTuruBul("Tüccar", 1, "Orta Çağ", "Fransa", 0)!.profil];
    expect(sade.basari_yuzdesi).toBe(GIRISIM_SEVIYELERI[1].tabanBasari + profil.basari);
    expect(sade.net_kar).toBeCloseTo(100 * GIRISIM_SEVIYELERI[1].netKar * profil.kar, 1);
    const koruma = girisimOnizle(s, { seviye: 1, ortakId: null, moduller: ["koruma"] }, 200, 1);
    expect(koruma.toplam_odeme).toBe(112);
    expect(koruma.basari_yuzdesi).toBe(sade.basari_yuzdesi + 8);
    expect(koruma.net_kar).toBe(sade.net_kar);
    const kalite = girisimOnizle(s, { seviye: 1, ortakId: null, moduller: ["kalite"] }, 200, 1);
    expect(kalite.net_kar).toBeCloseTo(sade.net_kar * 1.35, 1);
  });

  it("geçersiz seviye / modül / ortak reddedilir", () => {
    const s = kur();
    expect(() => girisimOnizle(s, { seviye: 3 as never, ortakId: null, moduller: [] }, 100, 1)).toThrow();
    expect(() => girisimOnizle(s, { seviye: 1, ortakId: null, moduller: ["yok"] }, 100, 1)).toThrow();
    expect(() => girisimOnizle(s, { seviye: 1, ortakId: "yok", moduller: [] }, 100, 1)).toThrow();
  });
});

describe("v84 Büyük Girişim — ortak havuzu", () => {
  it("havuz 6 aday, ekranda 3 görünür; yıl içinde aynı 3 kalır", () => {
    const s = kur();
    const a = gorunenOrtaklar(s).map((o) => o.id);
    expect(s.girisim!.ortak_havuzu).toHaveLength(GIRISIM_ORTAK_HAVUZ_BOYU);
    expect(a).toHaveLength(GIRISIM_ORTAK_GORUNEN);
    expect(new Set(a).size).toBe(GIRISIM_ORTAK_GORUNEN);
    expect(gorunenOrtaklar(s).map((o) => o.id)).toEqual(a);
  });

  it("havuz 2 yılda bir tamamen yenilenir; arada kalıcıdır", () => {
    const s = kur();
    ortakHavuzunuHazirla(s);
    const ilk = s.girisim!.ortak_havuzu.map((o) => o.id);
    s.yil += 1;
    ortakHavuzunuHazirla(s);
    expect(s.girisim!.ortak_havuzu.map((o) => o.id)).toEqual(ilk);
    s.yil += 1;
    ortakHavuzunuHazirla(s);
    const yeni = s.girisim!.ortak_havuzu.map((o) => o.id);
    expect(yeni).toHaveLength(GIRISIM_ORTAK_HAVUZ_BOYU);
    expect(yeni.some((id) => ilk.includes(id))).toBe(false);
  });

  it("görünen 3 her yıl havuzdan bağımsız çekilir (aynı kişi art arda gelebilir)", () => {
    const s = kur();
    gorunenOrtaklar(s);
    let tekrar = false;
    let onceki = s.girisim!.gorunen.slice();
    for (let i = 0; i < 60 && !tekrar; i++) {
      s.yil += 1;
      s.girisim!.ortak_yili = s.yil; // havuz sabit kalsın; yalnız görünen çekimi sınanır
      const simdi = gorunenOrtaklar(s).map((o) => o.id);
      if (simdi.some((id) => onceki.includes(id))) tekrar = true;
      onceki = simdi;
    }
    expect(tekrar).toBe(true);
  });

  it("aday yüzdeleri ekranda yazılan gerçek değerlerdir (ihanet en az %2, pay 0,25–0,85)", () => {
    const s = kur();
    ortakHavuzunuHazirla(s);
    for (const o of s.girisim!.ortak_havuzu) {
      expect(o.ihanet).toBeGreaterThanOrEqual(2);
      expect(o.oyuncu_payi).toBeGreaterThanOrEqual(0.25);
      expect(o.oyuncu_payi).toBeLessThanOrEqual(0.85);
      expect(o.prim).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("v84 Büyük Girişim — başlatma, ulak ve sonuç", () => {
  it("peşin başlatma: nakit düşer, en çok 2 ulak, ihanet yılı yok", () => {
    const s = kur();
    const para = s.para;
    girisimBaslat(s, { seviye: 1, ortakId: null, moduller: ["koruma"] }, 200, 1, sabit(0.5));
    const a = s.girisim!.aktif!;
    expect(s.para).toBe(para - 112);
    expect(a.ulak_yillari.length).toBeGreaterThanOrEqual(1);
    expect(a.ulak_yillari.length).toBeLessThanOrEqual(2);
    expect(a.ulak_yillari.every((y) => y >= 1 && y < a.sure)).toBe(true);
    expect(a.ihanet_yili).toBeNull();
    expect(() => girisimBaslat(s, { seviye: 1, ortakId: null, moduller: [] }, 200, 1)).toThrow(); // 1 girişim
  });

  it("para yetmezse başlatılamaz", () => {
    const s = kur();
    s.para = 10;
    expect(() => girisimBaslat(s, { seviye: 1, ortakId: null, moduller: [] }, 200, 1)).toThrow();
    expect(s.girisim?.aktif ?? null).toBeNull();
  });

  it("ortaklı başlatma: sermaye payı ve ihanet yılı", () => {
    const s = kur();
    const ortak = gorunenOrtaklar(s)[0];
    girisimBaslat(s, { seviye: 2, ortakId: ortak.id, moduller: [] }, 200, 1, sabit(0.5));
    const a = s.girisim!.aktif!;
    expect(a.oyuncu_sermaye).toBe(Math.round(a.sermaye * ortak.oyuncu_payi));
    expect(a.ihanet_yili).not.toBeNull();
    expect(a.ulak_yillari.length).toBeGreaterThanOrEqual(2); // Seviye 2 (uzun): 2–3 ulak
    expect(a.ulak_yillari.length).toBeLessThanOrEqual(3);
  });

  it("ulak çıkınca oyun ilerlemez; şık başarıyı ve nakdi değiştirir; ardından süre sonunda tek zar", () => {
    const s = kur();
    girisimBaslat(s, { seviye: 1, ortakId: null, moduller: [] }, 200, 1, sabit(0.0)); // sure 3, 1 ulak (yıl 1)
    const a = s.girisim!.aktif!;
    expect(a.sure).toBe(3);
    expect(a.ulak_yillari).toEqual([1]);
    s.yil += 1;
    girisimYillikUygula(s, 0, sabit(0.0));
    expect(girisimUlakBekliyorMu(s)).toBe(true);
    const gor = girisimUlakGorunumu(s)!;
    expect(gor.siklar).toHaveLength(3);
    const para = s.para;
    const taban = girisimBasariYuzdesi(a);
    const pahali = gor.siklar[0];
    girisimUlakCevapla(s, 0, sabit(0.0));
    expect(s.para).toBe(para - pahali.maliyet);
    expect(girisimBasariYuzdesi(a)).toBe(taban + pahali.basari);
    expect(girisimUlakBekliyorMu(s)).toBe(false);
    // 2. ve 3. yıl: ulak yok; sonda zar. rnd=0 → başarılı.
    const nakit = s.para;
    s.yil += 2;
    girisimYillikUygula(s, 0, sabit(0.0));
    expect(s.girisim!.aktif).toBeNull();
    expect(s.girisim!.gecmis).toHaveLength(1);
    expect(s.girisim!.gecmis[0].basarili).toBe(true);
    expect(s.para).toBe(nakit + 100); // sermaye iadesi nakde; kâr gelir_birikimi'nde (Kazanç'a girip vergilenir)
    expect(s.gelir_birikimi).toBeGreaterThan(0);
  });

  it("başarısız sonuç: sermaye iade edilmez, kâr yok", () => {
    const s = kur();
    girisimBaslat(s, { seviye: 1, ortakId: null, moduller: [] }, 200, 1, sabit(0.99)); // sure 4
    const a = s.girisim!.aktif!;
    a.ulak_yillari = []; // ulaksız
    const nakit = s.para;
    s.yil += a.sure;
    girisimYillikUygula(s, 0, sabit(0.99)); // 0,99×100 ≥ başarı% → başarısız
    expect(s.girisim!.gecmis[0].basarili).toBe(false);
    expect(s.para).toBe(nakit);
    expect(s.gelir_birikimi ?? 0).toBe(0);
  });

  it("ulak bekliyorsa süre dolsa bile sonuç cevaba kadar bekler", () => {
    const s = kur();
    girisimBaslat(s, { seviye: 1, ortakId: null, moduller: [] }, 200, 1, sabit(0.0));
    const a = s.girisim!.aktif!;
    s.yil += a.sure; // hepsi bir anda
    girisimYillikUygula(s, 0, sabit(0.0));
    expect(girisimUlakBekliyorMu(s)).toBe(true);
    expect(s.girisim!.aktif).not.toBeNull();
    girisimUlakCevapla(s, 2, sabit(0.0)); // bedava şık → kalan yıllar işlenir, sonuç gelir
    expect(s.girisim!.aktif).toBeNull();
    expect(s.girisim!.gecmis).toHaveLength(1);
  });

  it("yetersiz nakitle pahalı ulak şıkkı seçilemez", () => {
    const s = kur();
    girisimBaslat(s, { seviye: 1, ortakId: null, moduller: [] }, 200, 1, sabit(0.0));
    s.yil += 1;
    girisimYillikUygula(s, 0, sabit(0.0));
    s.para = 0;
    expect(() => girisimUlakCevapla(s, 0, sabit(0.0))).toThrow();
    expect(girisimUlakBekliyorMu(s)).toBe(true);
    girisimUlakCevapla(s, 2, sabit(0.0)); // bedava şık seçilebilir
    expect(girisimUlakBekliyorMu(s)).toBe(false);
  });

  it("ihanet: zar tutarsa başarı/kâr/iade düşer ve günlüğe yazılır; tutmazsa hiçbir şey olmaz", () => {
    for (const [rnd, olmali] of [[0.0, true], [0.999, false]] as const) {
      const s = kur();
      const ortak = gorunenOrtaklar(s)[0];
      girisimBaslat(s, { seviye: 2, ortakId: ortak.id, moduller: [] }, 200, 1, sabit(0.5));
      const a = s.girisim!.aktif!;
      a.ulak_yillari = [];
      const once = { basari: a.basari_ek, kar: a.kar_carpani, iade: a.iade_carpani };
      s.yil += a.ihanet_yili!;
      girisimYillikUygula(s, 0, sabit(rnd));
      if (olmali) {
        expect(a.ihanet).not.toBeNull();
        expect(a.basari_ek <= once.basari && a.kar_carpani <= once.kar && a.iade_carpani <= once.iade).toBe(true);
        expect(a.basari_ek < once.basari || a.kar_carpani < once.kar || a.iade_carpani < once.iade).toBe(true);
        expect(a.gunluk.some((g) => g.ikon === "🗡️")).toBe(true);
      } else {
        expect(a.ihanet).toBeNull();
        expect(a.basari_ek).toBe(once.basari);
      }
    }
  });

  it("başarı yüzdesi %5–%95 ile sınırlı", () => {
    expect(girisimBasariYuzdesi({ seviye: 1, basari_ek: 500 })).toBe(95);
    expect(girisimBasariYuzdesi({ seviye: 2, basari_ek: -500 })).toBe(5);
  });

  it("dönem puanı: pazar büyümesinden türer, sınırlı; vebada en çok −2, Zanaatkâr savaşta artı", () => {
    const s = kur();
    expect(girisimDonemPuani(s, 0.045)).toBe(4);
    expect(girisimDonemPuani(s, 0.5)).toBe(4);
    expect(girisimDonemPuani(s, -0.025)).toBe(-2);
    s.ulke.vebada = true;
    expect(girisimDonemPuani(s, 0.045)).toBe(-2);
    s.ulke.vebada = false;
    const z = kur("Zanaatkâr");
    z.ulke.savasta = true;
    expect(girisimDonemPuani(z, -0.02)).toBe(2);
  });
});

describe("v84 Büyük Girişim — motor uçları (kredi ile giriş, Kazanç'a giriş)", () => {
  it("Asker ve işletmesiz hesap girişim başlatamaz; uygun meslekte ekran 2 seviye + 3 ortak + kredi teklifleri verir", async () => {
    const asker = await yeniOyun("Orta Çağ", "Fransa", "kasaba", "T", "tr", undefined, "ilerle");
    await mesleğiAta(asker.id, "Asker");
    const ea = await girisimGetir(asker.id);
    expect(ea.uygun).toBe(false);
    await expect(girisimBaslatEndpoint(asker.id, { seviye: 1, ortakId: null, moduller: [] })).rejects.toThrow();

    const t = await yeniOyun("Orta Çağ", "Fransa", "kasaba", "T", "tr", undefined, "ilerle");
    await mesleğiAta(t.id, "Tüccar");
    const e = await girisimGetir(t.id);
    expect(e.uygun).toBe(true);
    expect(e.seviyeler).toHaveLength(4); // kısa A/B + uzun A/B
    expect(e.ortaklar).toHaveLength(3);
    expect(e.moduller).toHaveLength(3);
    expect(e.brut_gelir).toBeGreaterThan(0);
    expect(e.kredi).toBeDefined();
  });

  it("brüt gelir tabanından önizleme ve peşin başlatma; ikinci girişim reddedilir", async () => {
    const t = await yeniOyun("Orta Çağ", "Fransa", "kasaba", "T", "tr", undefined, "ilerle");
    await mesleğiAta(t.id, "Tüccar");
    const state = await stateGetir(t.id);
    state.para = 5000;
    const on = await girisimOnizleEndpoint(t.id, { seviye: 1, ortakId: null, moduller: [] });
    expect(on.sermaye).toBeGreaterThan(0);
    const r = await girisimBaslatEndpoint(t.id, { seviye: 1, ortakId: null, moduller: [] });
    expect(r.state.girisim?.aktif?.sermaye).toBe(on.sermaye);
    expect(r.state.para).toBe(5000 - on.toplam_odeme);
    await expect(girisimBaslatEndpoint(t.id, { seviye: 1, ortakId: null, moduller: [] })).rejects.toThrow();
  });

  it("para yetmiyorsa krediyle girilir (kredi ekranda listelenir); kredi teklifi yoksa reddedilir", async () => {
    const t = await yeniOyun("Orta Çağ", "Fransa", "kasaba", "T", "tr", undefined, "ilerle");
    await mesleğiAta(t.id, "Tüccar");
    const state = await stateGetir(t.id);
    state.para = 1;
    const ekran = await girisimGetir(t.id);
    expect(ekran.kredi.teklifler.length).toBeGreaterThan(0);
    await expect(girisimBaslatEndpoint(t.id, { seviye: 1, ortakId: null, moduller: [] })).rejects.toThrow(/kredi/i);
    const on = await girisimOnizleEndpoint(t.id, { seviye: 1, ortakId: null, moduller: [] });
    const yeterli = ekran.kredi.teklifler.find((k) => 1 + k.tutar >= on.toplam_odeme);
    if (yeterli) {
      const r = await girisimBaslatEndpoint(t.id, { seviye: 1, ortakId: null, moduller: [] }, yeterli.id);
      expect(r.state.kredi?.anapara).toBe(yeterli.tutar);
      expect(r.state.girisim?.aktif?.kredi_ile).toBe(true);
      expect(r.state.para).toBeCloseTo(1 + yeterli.tutar - on.toplam_odeme, 1);
    } else {
      await expect(girisimBaslatEndpoint(t.id, { seviye: 1, ortakId: null, moduller: [] }, ekran.kredi.teklifler[0].id)).rejects.toThrow();
    }
  });

  it("ulak bekleyen girişimde zaman ilerleten uçlar kilitlenir; cevapla serbest kalır", async () => {
    const t = await yeniOyun("Orta Çağ", "Fransa", "kasaba", "T", "tr", undefined, "ilerle");
    await mesleğiAta(t.id, "Tüccar");
    const state = await stateGetir(t.id);
    state.para = 5000;
    await girisimBaslatEndpoint(t.id, { seviye: 2, ortakId: null, moduller: [] });
    const a = state.girisim!.aktif!;
    a.bekleyen_ulak = "tuccar_haydut";
    await expect(import("../src/game/gameEngine").then((m) => m.yilGec(t.id))).rejects.toThrow(/girişim/i);
    const r = await girisimUlakEndpoint(t.id, 2);
    expect(r.state.girisim?.aktif?.bekleyen_ulak).toBeNull();
  });
});

describe("v85 Büyük Girişim — süre ve çağ/ülke projeleri", () => {
  const BOLGELER: [string, string][] = [
    ["Orta Çağ", "Fransa"], ["Orta Çağ", "Kutsal Roma"], ["Orta Çağ", "Bizans"], ["Orta Çağ", "Selçuklu"], ["Orta Çağ", "Eyyubiler"],
    ["Sanayi Devrimi", "İngiltere"], ["Sanayi Devrimi", "Fransa"], ["Sanayi Devrimi", "Osmanlı"], ["Sanayi Devrimi", "Rusya"],
  ];
  const MESLEKLER = ["Tüccar", "Zanaatkâr", "Din Adamı"];

  it("kısa 3–5, uzun 6–9 yıl; uzun kâr çarpanı daha yüksek", () => {
    expect(GIRISIM_SEVIYELERI[1].sure).toEqual([3, 5]);
    expect(GIRISIM_SEVIYELERI[2].sure).toEqual([6, 9]);
    expect(GIRISIM_SEVIYELERI[2].netKar).toBeGreaterThan(GIRISIM_SEVIYELERI[1].netKar);
  });

  it("her çağ × ülke × meslek × seviye için özgü proje var; kimlikler benzersiz, TR/EN dolu", () => {
    for (const [cag, bolge] of BOLGELER)
      for (const meslek of MESLEKLER)
        for (const sv of [1, 2])
         for (const pr of [0, 1]) {
          const t = girisimTuruBul(meslek, sv, cag, bolge, pr);
          expect(t?.bolge, `${cag}|${bolge}|${meslek}|${sv}`).toBe(bolge);
          expect(t!.ad.tr.length).toBeGreaterThan(3);
          expect(t!.ad.en.length).toBeGreaterThan(3);
          expect(t!.aciklama.tr.length).toBeGreaterThan(10);
          expect(t!.aciklama.en.length).toBeGreaterThan(10);
          expect(girisimTuruGetir(t!.id)).toBe(t);
        }
    expect(GIRISIM_BOLGE_TURLERI.length).toBe(BOLGELER.length * MESLEKLER.length * 4);
    expect(new Set(GIRISIM_BOLGE_TURLERI.map((t) => t.id)).size).toBe(GIRISIM_BOLGE_TURLERI.length);
    expect(new Set(GIRISIM_BOLGE_TURLERI.map((t) => t.ad.tr)).size).toBe(GIRISIM_BOLGE_TURLERI.length);
  });

  it("bilinmeyen ülkede genel türe düşer; oyuncunun ülkesine göre önizleme türü değişir", () => {
    expect(girisimTuruBul("Tüccar", 1, "Orta Çağ", "Yok")?.id).toBe("tuccar_kervan_1");
    const a = createCharacter("Orta Çağ", "Selçuklu", "kasaba");
    mesleğiSec(a, "Tüccar");
    a.para = 1000;
    const b = createCharacter("Sanayi Devrimi", "Rusya", "kasaba");
    mesleğiSec(b, "Tüccar");
    b.para = 1000;
    const ta = girisimOnizle(a, { seviye: 2, ortakId: null, moduller: [] }, 100, 1).tur_id;
    const tb = girisimOnizle(b, { seviye: 2, ortakId: null, moduller: [] }, 100, 1).tur_id;
    expect(ta).not.toBe(tb);
    expect(ta).toContain("Selçuklu");
  });
});

describe("v85 Büyük Girişim — aşamalar, haber sayısı, risk profili, tecrübe ve kalıcı bonus", () => {
  it("aşama sınırları süreyi orantılı böler, sonuncusu süreye eşittir; haber sayısı kısa 1–2, uzun 2–3, her haber ayrı aşamada", () => {
    for (const [sure, n] of [[3, 3], [4, 3], [5, 3], [3, 2], [6, 4], [7, 4], [8, 4], [9, 4]] as const) {
      const b = girisimAsamaBitisleri(sure, n);
      expect(b[n - 1]).toBe(sure);
      expect(b.every((x, i) => i === 0 || x > b[i - 1])).toBe(true);
      expect(girisimAsamaNo(1, b)).toBe(0);
      expect(girisimAsamaNo(sure, b)).toBe(n - 1);
    }
    expect(girisimAsamaSayisi("Tüccar", 1)).toBe(3);
    expect(girisimAsamaSayisi("Din Adamı", 1)).toBe(2);
    expect(girisimAsamaSayisi("Zanaatkâr", 2)).toBe(4);
    for (let i = 0; i < 60; i++) {
      for (const seviye of [1, 2] as const) {
        const s = kur();
        girisimBaslat(s, { seviye, ortakId: null, moduller: [] }, 200, 1, Math.random);
        const a = s.girisim!.aktif!;
        const [mn, mx] = GIRISIM_SEVIYELERI[seviye].ulakSayisi;
        expect(a.ulak_yillari.length).toBeGreaterThanOrEqual(mn);
        expect(a.ulak_yillari.length).toBeLessThanOrEqual(mx);
        expect(new Set(a.ulak_asamalari).size).toBe(a.ulak_asamalari!.length);
        expect(a.ulak_yillari.every((y) => y >= 1 && y < a.sure)).toBe(true);
        expect(a.asama_sayisi).toBe(GIRISIM_ASAMALARI["Tüccar"][seviye].length);
      }
    }
  });

  it("taban başarı: kısa 40–45, uzun 35–40 aralığında (risk profili dahil); ulak maliyeti sermayeye göre anlamlı", () => {
    const hepsi = GIRISIM_BOLGE_TURLERI.filter((t) => t.meslek === "Tüccar");
    for (const t of hepsi) {
      const b = GIRISIM_SEVIYELERI[t.seviye].tabanBasari + GIRISIM_PROFILLERI[t.profil].basari;
      if (t.seviye === 1) expect(b >= 40 && b <= 45, t.id).toBe(true);
      else expect(b >= 35 && b <= 40, t.id).toBe(true);
    }
    const s = kur();
    girisimBaslat(s, { seviye: 1, ortakId: null, moduller: [] }, 200, 1, sabit(0.0));
    s.yil += 1;
    girisimYillikUygula(s, 0, sabit(0.0));
    const pahali = girisimUlakGorunumu(s)!.siklar[0];
    expect(pahali.maliyet).toBeGreaterThanOrEqual(Math.round(s.girisim!.aktif!.sermaye * 0.15)); // pahalı şık sermayenin ≥%15'i
  });

  it("tecrübe: başarısızlık sonrası aynı projede şans artar (tekrarlanabilir +2, kalıcı +5, tavanlı); tekrarlanabilirde başarı sıfırlar", () => {
    const s = kur();
    const tek = GIRISIM_BOLGE_TURLERI.find((t) => t.meslek === "Tüccar" && t.cag === "Orta Çağ" && t.bolge === "Fransa" && t.seviye === 1 && !t.kalici)!;
    const kal = GIRISIM_BOLGE_TURLERI.find((t) => t.meslek === "Tüccar" && t.cag === "Orta Çağ" && t.bolge === "Fransa" && t.seviye === 1 && t.kalici)!;
    expect(girisimTecrubeBonusu(s, tek)).toBe(0);
    // Başarısız bitir (rnd=0.99): tecrübe 1
    girisimBaslat(s, { seviye: 1, proje: tek.proje, ortakId: null, moduller: [] }, 200, 1, sabit(0.0));
    s.girisim!.aktif!.ulak_yillari = [];
    s.yil += s.girisim!.aktif!.sure;
    girisimYillikUygula(s, 0, sabit(0.99));
    expect(s.girisim!.gecmis.at(-1)!.basarili).toBe(false);
    expect(girisimTecrubeBonusu(s, tek)).toBe(GIRISIM_TECRUBE.tekrar);
    expect(girisimTecrubeBonusu(s, kal)).toBe(0); // başka proje etkilenmez
    // Önizleme tecrübeyi başarıya ekler
    const on = girisimOnizle(s, { seviye: 1, proje: tek.proje, ortakId: null, moduller: [] }, 200, 1);
    expect(on.tecrube_bonus).toBe(GIRISIM_TECRUBE.tekrar);
    expect(on.basari_yuzdesi).toBe(GIRISIM_SEVIYELERI[1].tabanBasari + GIRISIM_PROFILLERI[tek.profil].basari + GIRISIM_TECRUBE.tekrar);
    // Kalıcıda her başarısızlık +5, tavan 15
    s.girisim!.tecrube![kal.id] = 1;
    expect(girisimTecrubeBonusu(s, kal)).toBe(GIRISIM_TECRUBE.kalici);
    s.girisim!.tecrube![kal.id] = 9;
    expect(girisimTecrubeBonusu(s, kal)).toBe(GIRISIM_TECRUBE.tavanKalici);
    // Başarı tekrarlanabilirde sıfırlar
    s.para = 1000;
    girisimBaslat(s, { seviye: 1, proje: tek.proje, ortakId: null, moduller: [] }, 200, 1, sabit(0.0));
    s.girisim!.aktif!.ulak_yillari = [];
    s.yil += s.girisim!.aktif!.sure;
    girisimYillikUygula(s, 0, sabit(0.0));
    expect(s.girisim!.gecmis.at(-1)!.basarili).toBe(true);
    expect(girisimTecrubeBonusu(s, tek)).toBe(0);
    expect(s.girisim!.basarilar![tek.id]).toBe(1);
  });

  it("kalıcı proje: başarı kalıcı bonus verir (gelir kanalı), tekrar seçilemez; tekrarlanabilir tekrar edilebilir", () => {
    const s = kur();
    const kal = GIRISIM_BOLGE_TURLERI.find((t) => t.meslek === "Tüccar" && t.cag === "Orta Çağ" && t.bolge === "Fransa" && t.seviye === 1 && t.kalici)!;
    expect(kal.kaliciBonus).toBe(GIRISIM_KALICI_BONUS["Tüccar"][0]);
    expect(girisimKaliciYuzde(s)).toBe(0);
    const once = sehirCarpani(s, "gelir");
    girisimBaslat(s, { seviye: 1, proje: kal.proje, ortakId: null, moduller: [] }, 200, 1, sabit(0.0));
    s.girisim!.aktif!.ulak_yillari = [];
    s.yil += s.girisim!.aktif!.sure;
    girisimYillikUygula(s, 0, sabit(0.0));
    expect(s.girisim!.gecmis.at(-1)!.kalici).toBe(true);
    expect(s.girisim!.tamamlanan).toContain(kal.id);
    expect(girisimKaliciYuzde(s)).toBe(kal.kaliciBonus);
    expect(sehirCarpani(s, "gelir")).toBeCloseTo(once + kal.kaliciBonus / 100, 6);
    expect(sehirCarpani(s, "gider")).toBe(1); // yalnız gelir kanalı
    expect(() => girisimOnizle(s, { seviye: 1, proje: kal.proje, ortakId: null, moduller: [] }, 200, 1)).toThrow("Bu proje zaten tamamlandı.");
    // tekrarlanabilir proje tekrar seçilebilir
    expect(() => girisimOnizle(s, { seviye: 1, proje: 0, ortakId: null, moduller: [] }, 200, 1)).not.toThrow();
    // başka mesleğin kalıcı bonusu bu oyuncuya geçmez
    expect(girisimKaliciYuzde(s, "Din Adamı")).toBe(0);
  });
});
