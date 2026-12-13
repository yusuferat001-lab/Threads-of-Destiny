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
  aralikCek,
  tohumluRnd,
  turDegerleri,
  modulDegerleri,
} from "../src/game/girisim";
import {
  GIRISIM_ORTAK_GORUNEN,
  GIRISIM_ORTAK_HAVUZ_BOYU,
  GIRISIM_ORTAK_PROFILLERI,
  GIRISIM_SEVIYELERI,
  GIRISIM_BOLGE_TURLERI,
  GIRISIM_PROFILLERI,
  GIRISIM_PROFIL_FARKI,
  GIRISIM_PROFIL_KAR_ORANI,
  GIRISIM_TECRUBE,
  GIRISIM_KALICI_BONUS,
  GIRISIM_ASAMALARI,
  GIRISIM_HABER_TEMALARI,
  GIRISIM_MODULLERI,
  girisimHaberEvreleri,
  girisimHaberKimligi,
  girisimModulleri,
  girisimTuruBul,
  girisimTuruGetir,
  girisimUlakBul,
} from "../src/data/girisim";
import { girisimProjeHaberi } from "../src/data/girisimHaberleri";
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

  it("peşin önizleme: taban başarı/kâr aralıktan çekilir; modül maliyeti kârı büyütmez ama kalite çarpanı büyütür", () => {
    const s = kur();
    const sade = girisimOnizle(s, { seviye: 1, ortakId: null, moduller: [] }, 200, 1);
    expect(sade.sermaye).toBe(100);
    expect(sade.oyuncu_sermaye).toBe(100);
    expect(sade.toplam_odeme).toBe(100);
    const tur = girisimTuruBul("Tüccar", 1, "Orta Çağ", "Fransa", 0)!;
    const d = turDegerleri(s, tur);
    expect(sade.basari_yuzdesi).toBe(Math.round(d.taban + d.profilBasari));
    expect(sade.net_kar).toBeCloseTo(100 * d.netKar * d.profilKar, 1);
    const koruma = girisimOnizle(s, { seviye: 1, ortakId: null, moduller: ["koruma"] }, 200, 1);
    const vk = modulDegerleri(s, GIRISIM_MODULLERI.find((m) => m.id === "koruma")!);
    expect(koruma.toplam_odeme).toBe(100 + Math.round(100 * vk.maliyet));
    expect(koruma.basari_yuzdesi).toBe(Math.round(d.taban + d.profilBasari + vk.basari));
    expect(vk.basari).toBeGreaterThanOrEqual(6);
    expect(vk.basari).toBeLessThanOrEqual(10);
    expect(koruma.net_kar).toBe(sade.net_kar);
    const kalite = girisimOnizle(s, { seviye: 1, ortakId: null, moduller: ["kalite"] }, 200, 1);
    const vq = modulDegerleri(s, GIRISIM_MODULLERI.find((m) => m.id === "kalite")!);
    expect(kalite.net_kar).toBeCloseTo(sade.net_kar * vq.kar, 1);
    expect(vq.kar).toBeGreaterThanOrEqual(1.25);
    expect(vq.kar).toBeLessThanOrEqual(1.45);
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
    const on = girisimOnizle(s, { seviye: 1, ortakId: null, moduller: ["koruma"] }, 200, 1);
    expect(on.toplam_odeme).toBeGreaterThanOrEqual(100 + 11); // sermaye 100 + koruma %11–13
    expect(on.toplam_odeme).toBeLessThanOrEqual(100 + 13);
    girisimBaslat(s, { seviye: 1, ortakId: null, moduller: ["koruma"] }, 200, 1, sabit(0.5));
    const a = s.girisim!.aktif!;
    expect(s.para).toBe(para - on.toplam_odeme);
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
    expect(e.moduller).toHaveLength(4); // koruma, kalite, rüşvet + çağ × mesleğe özel dördüncü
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
    a.bekleyen_ulak = girisimHaberKimligi(a.tur_id, "orta");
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
    expect(GIRISIM_SEVIYELERI[2].netKar[0]).toBeGreaterThan(GIRISIM_SEVIYELERI[1].netKar[1]);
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

  it("taban başarı: kısa 40–45, uzun 35–40 aralığından çekilir, profil etkisi kendi aralığındadır; ulak maliyeti sermayeye göre anlamlı", () => {
    expect(GIRISIM_SEVIYELERI[1].tabanBasari).toEqual([40, 45]);
    expect(GIRISIM_SEVIYELERI[2].tabanBasari).toEqual([35, 40]);
    const hepsi = GIRISIM_BOLGE_TURLERI.filter((t) => t.meslek === "Tüccar");
    const k = kur();
    for (const t of hepsi) {
      for (let yil = 1; yil <= 12; yil++) {
        k.yil = yil;
        const d = turDegerleri(k, t);
        const [a, b] = GIRISIM_SEVIYELERI[t.seviye].tabanBasari;
        expect(d.taban, t.id).toBeGreaterThanOrEqual(a);
        expect(d.taban, t.id).toBeLessThanOrEqual(b);
        if (t.profil === "guvenli") {
          expect(d.profilBasari).toBeGreaterThanOrEqual(9);
          expect(d.profilBasari).toBeLessThanOrEqual(13);
          expect(d.profilKar).toBeLessThan(0.8);
          expect(d.profilKar).toBeGreaterThan(0.68);
        } else {
          expect(d.profilBasari).toBeLessThanOrEqual(-9);
          expect(d.profilBasari).toBeGreaterThanOrEqual(-13);
          expect(d.profilKar).toBeGreaterThan(1.25);
          expect(d.profilKar).toBeLessThan(1.46);
        }
      }
    }
    const s = kur();
    girisimBaslat(s, { seviye: 1, ortakId: null, moduller: [] }, 200, 1, sabit(0.0));
    s.yil += 1;
    girisimYillikUygula(s, 0, sabit(0.0));
    const pahali = girisimUlakGorunumu(s)!.siklar[0];
    expect(pahali.maliyet).toBeGreaterThanOrEqual(Math.round(s.girisim!.aktif!.sermaye * 0.15)); // pahalı şık sermayenin ≥%15'i
  });

  it("tecrübe: başarısızlık sonrası aynı projede şans artar (tekrarlanabilir [1,3], kalıcı [4,6] puan, tavanlı); tekrarlanabilirde başarı sıfırlar", () => {
    const s = kur();
    const tek = GIRISIM_BOLGE_TURLERI.find((t) => t.meslek === "Tüccar" && t.cag === "Orta Çağ" && t.bolge === "Fransa" && t.seviye === 1 && !t.kalici)!;
    const kal = GIRISIM_BOLGE_TURLERI.find((t) => t.meslek === "Tüccar" && t.cag === "Orta Çağ" && t.bolge === "Fransa" && t.seviye === 2 && t.kalici)!;
    expect(girisimTecrubeBonusu(s, tek)).toBe(0);
    // Başarısız bitir (rnd=0.99): tecrübe puanı aralıktan eklenir
    girisimBaslat(s, { seviye: 1, proje: tek.proje, ortakId: null, moduller: [] }, 200, 1, sabit(0.0));
    s.girisim!.aktif!.ulak_yillari = [];
    s.yil += s.girisim!.aktif!.sure;
    girisimYillikUygula(s, 0, sabit(0.99));
    expect(s.girisim!.gecmis.at(-1)!.basarili).toBe(false);
    const bonus = girisimTecrubeBonusu(s, tek);
    expect(bonus).toBeGreaterThanOrEqual(GIRISIM_TECRUBE.tekrar[0]);
    expect(bonus).toBeLessThanOrEqual(GIRISIM_TECRUBE.tekrar[1]);
    expect(girisimTecrubeBonusu(s, kal)).toBe(0); // başka proje etkilenmez
    // Önizleme tecrübeyi başarıya ekler
    const on = girisimOnizle(s, { seviye: 1, proje: tek.proje, ortakId: null, moduller: [] }, 200, 1);
    expect(on.tecrube_bonus).toBe(bonus);
    const d = turDegerleri(s, tek);
    expect(on.basari_yuzdesi).toBe(Math.round(d.taban + d.profilBasari + bonus));
    // Kalıcıda (uzun) puan [4,6], birikim tavanı 15
    s.girisim!.tecrube![kal.id] = 5;
    expect(girisimTecrubeBonusu(s, kal)).toBe(5);
    s.girisim!.tecrube![kal.id] = 99;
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

  it("kalıcı proje yalnız UZUNDA: başarı +5–6 kalıcı bonus verir (gelir kanalı), tekrar seçilemez; kısa projeler hep tekrarlanabilir", () => {
    expect(GIRISIM_BOLGE_TURLERI.filter((t) => t.seviye === 1 && t.kalici)).toHaveLength(0);
    expect(GIRISIM_BOLGE_TURLERI.filter((t) => t.seviye === 2 && t.kalici).length).toBeGreaterThan(0);
    expect(GIRISIM_KALICI_BONUS).toEqual([5, 6]);
    const s = kur();
    const kal = GIRISIM_BOLGE_TURLERI.find((t) => t.meslek === "Tüccar" && t.cag === "Orta Çağ" && t.bolge === "Fransa" && t.seviye === 2 && t.kalici)!;
    expect(girisimKaliciYuzde(s)).toBe(0);
    const once = sehirCarpani(s, "gelir");
    const giderOnce = sehirCarpani(s, "gider");
    girisimBaslat(s, { seviye: 2, proje: kal.proje, ortakId: null, moduller: [] }, 200, 1, sabit(0.0));
    s.girisim!.aktif!.ulak_yillari = [];
    s.yil += s.girisim!.aktif!.sure;
    girisimYillikUygula(s, 0, sabit(0.0));
    expect(s.girisim!.gecmis.at(-1)!.kalici).toBe(true);
    expect(s.girisim!.tamamlanan).toContain(kal.id);
    const bonus = girisimKaliciYuzde(s);
    expect(bonus).toBe(s.girisim!.kalici_bonus![kal.id]);
    expect(bonus).toBeGreaterThanOrEqual(5);
    expect(bonus).toBeLessThanOrEqual(6);
    expect(sehirCarpani(s, "gelir")).toBeCloseTo(once + bonus / 100, 6);
    expect(sehirCarpani(s, "gider")).toBe(giderOnce); // yalnız gelir kanalı
    expect(() => girisimOnizle(s, { seviye: 2, proje: kal.proje, ortakId: null, moduller: [] }, 200, 1)).toThrow("Bu proje zaten tamamlandı.");
    // tekrarlanabilir proje tekrar seçilebilir
    expect(() => girisimOnizle(s, { seviye: 1, proje: 0, ortakId: null, moduller: [] }, 200, 1)).not.toThrow();
    // başka mesleğin kalıcı bonusu bu oyuncuya geçmez
    expect(girisimKaliciYuzde(s, "Din Adamı")).toBe(0);
  });
});

describe("v86 Büyük Girişim — aralıklar, çağ × meslek modülleri, proje haberleri", () => {
  it("tohumlu çekim belirleyicidir; önizleme aynı yıl aynı sayıyı verir, yıl değişince çekim değişir", () => {
    expect(aralikCek([3, 9], tohumluRnd("a", 1))).toBe(aralikCek([3, 9], tohumluRnd("a", 1)));
    const s = kur();
    const a = girisimOnizle(s, { seviye: 2, ortakId: null, moduller: ["koruma", "kalite"] }, 200, 1);
    const b = girisimOnizle(s, { seviye: 2, ortakId: null, moduller: ["koruma", "kalite"] }, 200, 1);
    expect(a).toEqual(b);
    const tur = girisimTuruBul("Tüccar", 2, "Orta Çağ", "Fransa", 0)!;
    const tabanlar = new Set<number>();
    for (let yil = 1; yil <= 40; yil++) {
      s.yil = yil;
      tabanlar.add(turDegerleri(s, tur).taban);
    }
    expect(tabanlar.size).toBeGreaterThan(2); // sabit değil, aralıktan çekiliyor
    // başlatılan değer önizlemedeki değerdir
    s.yil = 5;
    const on = girisimOnizle(s, { seviye: 2, ortakId: null, moduller: ["koruma"] }, 200, 1);
    girisimBaslat(s, { seviye: 2, ortakId: null, moduller: ["koruma"] }, 200, 1, sabit(0.5));
    expect(girisimBasariYuzdesi(s.girisim!.aktif!)).toBe(on.basari_yuzdesi);
  });

  it("risk profili (v87): iki seçenek — şans farkı 18–26 puan, kâr oranı 1,6–2,1 kat; her çiftte biri güvenli biri riskli", () => {
    expect(GIRISIM_PROFIL_FARKI).toEqual([18, 26]);
    expect(GIRISIM_PROFIL_KAR_ORANI).toEqual([1.6, 2.1]);
    expect(Object.keys(GIRISIM_PROFILLERI).sort()).toEqual(["guvenli", "riskli"]);
    const gruplar = new Map<string, string[]>();
    for (const t of GIRISIM_BOLGE_TURLERI) {
      const anahtar = `${t.cag}|${t.bolge}|${t.meslek}|${t.seviye}`;
      gruplar.set(anahtar, [...(gruplar.get(anahtar) ?? []), t.profil]);
    }
    expect(gruplar.size).toBe(54);
    for (const [anahtar, profiller] of gruplar) expect([...profiller].sort(), anahtar).toEqual(["guvenli", "riskli"]);
    const k = kur();
    const gorulenFark = new Set<number>();
    const gorulenOran = new Set<number>();
    const g = { ...GIRISIM_BOLGE_TURLERI.find((t) => t.profil === "guvenli")! };
    const r = { ...g, profil: "riskli" as const };
    for (let yil = 1; yil <= 40; yil++) {
      k.yil = yil;
      const dg = turDegerleri(k, g);
      const dr = turDegerleri(k, r);
      const fark = dg.profilBasari - dr.profilBasari;
      expect(fark).toBeGreaterThanOrEqual(18);
      expect(fark).toBeLessThanOrEqual(26);
      const oran = dr.profilKar / dg.profilKar;
      expect(oran).toBeGreaterThan(1.55);
      expect(oran).toBeLessThan(2.15);
      gorulenFark.add(fark);
      gorulenOran.add(Math.round(oran * 20) / 20);
    }
    expect(gorulenFark.size).toBeGreaterThan(3); // sabit değil
    expect(gorulenOran.size).toBeGreaterThan(3);
  });

  it("ortak adayının her değeri kendi aralığında ve sabit değil (zengin ortak bazen +6 bazen +11)", () => {
    const basarilar = new Set<number>();
    for (let i = 0; i < 80; i++) {
      const s = kur();
      s.yil = 10 + i * 3;
      ortakHavuzunuHazirla(s);
      for (const o of s.girisim!.ortak_havuzu) {
        const p = GIRISIM_ORTAK_PROFILLERI.find((x) => x.id === o.profil)!;
        expect(o.oyuncu_payi).toBeGreaterThanOrEqual(p.oyuncuPayi[0]);
        expect(o.oyuncu_payi).toBeLessThanOrEqual(p.oyuncuPayi[1]);
        expect(o.prim).toBeGreaterThanOrEqual(p.prim[0]);
        expect(o.prim).toBeLessThanOrEqual(p.prim[1]);
        expect(o.ihanet).toBeGreaterThanOrEqual(Math.max(2, p.ihanet[0]));
        expect(o.ihanet).toBeLessThanOrEqual(p.ihanet[1]);
        expect(o.basari).toBeGreaterThanOrEqual(p.basari[0]);
        expect(o.basari).toBeLessThanOrEqual(p.basari[1]);
        expect(o.ahlak!).toBeGreaterThanOrEqual(p.ahlak[0]);
        expect(o.ahlak!).toBeLessThanOrEqual(p.ahlak[1]);
        if (o.profil === "zengin") basarilar.add(o.basari);
      }
    }
    expect(basarilar.size).toBeGreaterThan(3);
  });

  it("her çağ × meslek 4 modül sunar (koruma, kalite, rüşvet + özel); özel modül tabloya uyar, çağ dışı modül reddedilir", () => {
    const BEKLENEN: [string, string, string][] = [
      ["Orta Çağ", "Tüccar", "bilgi"], ["Orta Çağ", "Zanaatkâr", "bilgi"], ["Orta Çağ", "Din Adamı", "itibar"],
      ["Sanayi Devrimi", "Tüccar", "sigorta"], ["Sanayi Devrimi", "Zanaatkâr", "bilgi"], ["Sanayi Devrimi", "Din Adamı", "itibar"],
    ];
    for (const [cag, meslek, ozel] of BEKLENEN) {
      const liste = girisimModulleri(meslek, cag);
      expect(liste.map((m) => m.id), `${cag}|${meslek}`).toEqual(["koruma", "kalite", "rusvet", ozel]);
      for (const m of liste) {
        const ad = m.ad[`${meslek}|${cag === "Orta Çağ" ? "orta" : "sanayi"}`];
        expect(ad.tr.length).toBeGreaterThan(3);
        expect(ad.en.length).toBeGreaterThan(3);
      }
    }
    // Orta Çağ Tüccar'da sigorta sunulmaz
    const s = kur();
    expect(() => girisimOnizle(s, { seviye: 1, ortakId: null, moduller: ["sigorta"] }, 100, 1)).toThrow();
    expect(() => girisimOnizle(s, { seviye: 1, ortakId: null, moduller: ["bilgi"] }, 100, 1)).not.toThrow();
  });

  it("sigorta: başarısızlıkta sermaye payının bir kısmı geri döner; bilgi: haber şıkkı maliyetini düşürür; itibar ahlakı yükseltir", () => {
    const s = createCharacter("Sanayi Devrimi", "İngiltere", "kasaba");
    mesleğiSec(s, "Tüccar");
    s.para = 1000;
    const on = girisimOnizle(s, { seviye: 1, ortakId: null, moduller: ["sigorta"] }, 200, 1);
    expect(on.sigorta_yuzde).toBeGreaterThanOrEqual(35);
    expect(on.sigorta_yuzde).toBeLessThanOrEqual(45);
    girisimBaslat(s, { seviye: 1, ortakId: null, moduller: ["sigorta"] }, 200, 1, sabit(0.0));
    const a = s.girisim!.aktif!;
    const paraSonra = s.para;
    expect(paraSonra).toBe(1000 - on.toplam_odeme);
    a.ulak_yillari = [];
    s.yil += a.sure;
    girisimYillikUygula(s, 0, sabit(0.99)); // başarısız
    expect(s.girisim!.gecmis.at(-1)!.basarili).toBe(false);
    expect(s.para).toBe(Math.round((paraSonra + Math.round(a.oyuncu_sermaye * (a.sigorta_iade ?? 0))) * 100) / 100);
    expect(s.para).toBeGreaterThan(paraSonra);

    // bilgi → haber maliyeti indirimi
    const z = kur("Zanaatkâr");
    girisimBaslat(z, { seviye: 1, ortakId: null, moduller: ["bilgi"] }, 200, 1, sabit(0.0));
    const za = z.girisim!.aktif!;
    expect(za.haber_indirim).toBeGreaterThanOrEqual(0.25);
    expect(za.haber_indirim).toBeLessThanOrEqual(0.35);
    z.yil += 1;
    girisimYillikUygula(z, 0, sabit(0.0));
    const indirimli = girisimUlakGorunumu(z)!.siklar[0].maliyet;
    const kaydedilen = za.haber_indirim;
    za.haber_indirim = 0;
    const tam = girisimUlakGorunumu(z)!.siklar[0].maliyet;
    za.haber_indirim = kaydedilen;
    expect(indirimli).toBeLessThan(tam);

    // itibar → ahlak artar
    const d = kur("Din Adamı");
    d.ahlak = 50;
    const dOn = girisimOnizle(d, { seviye: 1, ortakId: null, moduller: ["itibar"] }, 200, 1);
    expect(dOn.ahlak).toBeGreaterThanOrEqual(4);
    expect(dOn.ahlak).toBeLessThanOrEqual(6);
    girisimBaslat(d, { seviye: 1, ortakId: null, moduller: ["itibar"] }, 200, 1, sabit(0.0));
    expect(d.ahlak).toBe(50 + dOn.ahlak);
  });

  it("her projenin her evresi için projeye özgü haber var (kısa Din Adamı'nda orta evre yok); temalar geçerli; haberler projede tekrar etmez", () => {
    for (const t of GIRISIM_BOLGE_TURLERI) {
      const asama = GIRISIM_ASAMALARI[t.meslek][t.seviye].length;
      const evreler = girisimHaberEvreleri(asama);
      const metinler = new Set<string>();
      for (const e of evreler) {
        const h = girisimProjeHaberi(t, e);
        expect(h, `${t.id}|${e}`).not.toBeNull();
        expect(h![1].length, `${t.id}|${e}`).toBeGreaterThan(15);
        expect(h![2].length, `${t.id}|${e}`).toBeGreaterThan(15);
        expect(GIRISIM_HABER_TEMALARI[h![0]], `${t.id}|${e}`).toBeDefined();
        metinler.add(h![1]);
        const u = girisimUlakBul(girisimHaberKimligi(t.id, e))!;
        expect(u.siklar).toHaveLength(3);
        expect(u.metin.tr).toBe(h![1]);
      }
      expect(metinler.size).toBe(evreler.length);
      if (asama === 2) expect(girisimProjeHaberi(t, "orta")).toBeNull();
    }
  });

  it("girişimin haberleri AYRI evrelerden gelir ve projenin kendi evre haberidir", () => {
    for (let i = 0; i < 40; i++) {
      const s = kur();
      s.ulke.savasta = false; // dünya dönemi haberi (kıtlık/savaş/veba) bu testin konusu değil
      s.ulke.vebada = false;
      s.ulke.donem = undefined as never;
      girisimBaslat(s, { seviye: 2, proje: (i % 2) as 0 | 1, ortakId: null, moduller: [] }, 200, 1, Math.random);
      const a = s.girisim!.aktif!;
      const gorulen: string[] = [];
      let guvenlik = 0;
      while (s.girisim!.aktif && guvenlik++ < 20) {
        s.yil += 1;
        girisimYillikUygula(s, 0, Math.random);
        while (s.girisim!.aktif?.bekleyen_ulak) {
          const id = s.girisim!.aktif!.bekleyen_ulak!;
          gorulen.push(id);
          expect(id.startsWith(`haber#${a.tur_id}#`)).toBe(true);
          girisimUlakCevapla(s, 1, Math.random);
        }
      }
      expect(new Set(gorulen).size).toBe(gorulen.length);
      expect(gorulen.length).toBeGreaterThanOrEqual(2);
      expect(gorulen.length).toBeLessThanOrEqual(3);
    }
  });

  it("haber şıkları aralıktan çekilir: önizleme ve uygulama aynı sayıyı kullanır", () => {
    const s = kur();
    girisimBaslat(s, { seviye: 1, ortakId: null, moduller: [] }, 200, 1, sabit(0.0));
    s.yil += 1;
    girisimYillikUygula(s, 0, sabit(0.0));
    const g = girisimUlakGorunumu(s)!;
    const sik = g.siklar[0];
    expect(girisimUlakGorunumu(s)!.siklar[0]).toEqual(sik); // görünüm kararlı
    const once = s.girisim!.aktif!.basari_ek;
    girisimUlakCevapla(s, 0, sabit(0.0));
    expect(s.girisim!.aktif ? s.girisim!.aktif.basari_ek - once : sik.basari).toBe(sik.basari);
  });
});

