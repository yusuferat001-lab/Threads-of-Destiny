import { describe, it, expect, vi, afterEach } from "vitest";
import { yonetimYillikUygula, enflasyonCarpani } from "../src/game/stateManager";
import { yeniOyun, mesleğiAta, yonetimTalebiKararlastir, senaryoUret, secimUygula, yilGec } from "../src/game/gameEngine";
import {
  EKSTRA_VERGI_ARALIK_YIL,
  EKSTRA_VERGI_KAR_ESIGI,
  EKSTRA_VERGI_SONSUZ_YIL,
  EKSTRA_VERGI_ODEME_NUFUZ,
  EKSTRA_VERGI_RET_ILISKI,
  EKSTRA_VERGI_RET_NUFUZ,
  EKSTRA_VERGI_ILK_YAS,
  ekstraVergiCarpani,
  ekstraVergiIlkYil,
  ekstraVergiSonrakiYil,
} from "../src/data/ekstraVergi";
import type { CharacterState, YonetimTalep } from "../src/types";
import { doktrinleriTamamla } from "./_ogreti";

afterEach(() => vi.restoreAllMocks());

async function oturum(meslek = "Tüccar"): Promise<CharacterState> {
  const state = await yeniOyun("Orta Çağ", "Fransa", "kasaba");
  await mesleğiAta(state.id, meslek);
  state.para = 1000;
  state.yas = 40;
  return state;
}

/** Yıllık KAZANÇ (ele kalan; ana ekrandaki Kazanç) — `yonetimYillikUygula` 3. parametresi. Dükkân neti (`son_dokum.net`) ARTIK okunmaz. */
const kazanclar = new WeakMap<CharacterState, number>();
function karYaz(state: CharacterState, kazanc: number) {
  kazanclar.set(state, kazanc);
}
function uygula(state: CharacterState, yasArtisi = 1) {
  return yonetimYillikUygula(state, yasArtisi, kazanclar.get(state) ?? 0);
}

describe("ekstra vergi sabitleri", () => {
  it("takvim 9-13 yıl; ilk talep 32 yaşında; çarpan 1x", () => {
    for (let i = 0; i < 50; i++) {
      const y = ekstraVergiSonrakiYil(1200);
      expect(y).toBeGreaterThanOrEqual(1200 + EKSTRA_VERGI_ARALIK_YIL[0]);
      expect(y).toBeLessThanOrEqual(1200 + EKSTRA_VERGI_ARALIK_YIL[1]);
    }
    expect(EKSTRA_VERGI_ARALIK_YIL).toEqual([9, 13]);
    expect(EKSTRA_VERGI_ILK_YAS).toBe(32);
    expect(ekstraVergiCarpani(80)).toBe(1);
    expect(ekstraVergiCarpani(10)).toBe(1);
    expect(ekstraVergiCarpani(50, () => 0.5)).toBe(1);
    // 32'den küçükse tam 32. yılda; büyükse aralıkla.
    expect(ekstraVergiIlkYil(1200, 25)).toBe(1207);
    expect(ekstraVergiIlkYil(1200, 32)).toBeGreaterThanOrEqual(1209);
    expect(ekstraVergiIlkYil(1200, 40)).toBeLessThanOrEqual(1213);
  });
});

describe("yonetimYillikUygula — ekstra vergi talebi", () => {
  it("ilk çağrı yalnız takvimi kurar (32 yaşında), talep üretmez", async () => {
    const state = await oturum();
    state.yas = 25;
    expect(state.ekstra_vergi_sonraki_yil).toBeNull();
    karYaz(state, 1000);
    uygula(state, 1);
    expect(state.ekstra_vergi_sonraki_yil).toBe(state.yil + (EKSTRA_VERGI_ILK_YAS - 25));
    expect(state.yonetim_talep?.tur).not.toBe("vergi");
  });

  it("32'yi geçmiş karakterde ilk talep 9-13 yıl sonraya kurulur", async () => {
    const state = await oturum();
    karYaz(state, 1000);
    uygula(state, 1);
    expect(state.ekstra_vergi_sonraki_yil).toBeGreaterThanOrEqual(state.yil + EKSTRA_VERGI_ARALIK_YIL[0]);
    expect(state.ekstra_vergi_sonraki_yil).toBeLessThanOrEqual(state.yil + EKSTRA_VERGI_ARALIK_YIL[1]);
  });

  it("vadesi gelince, Kazanç eşiğin üstündeyse Kazanç'ın 1 katı vergi talebi üretir ve takvimi yeniler", async () => {
    const state = await oturum();
    state.yonetim_iliski = 50;
    karYaz(state, 200);
    state.ekstra_vergi_sonraki_yil = state.yil;
    uygula(state, 1);
    const t = state.yonetim_talep as YonetimTalep;
    expect(t.tur).toBe("vergi");
    expect(t.kimden).toBe("yonetici");
    expect(t.tutar).toBe(200);
    expect(t.sonYil).toBe(EKSTRA_VERGI_SONSUZ_YIL);
    expect(state.ekstra_vergi_sonraki_yil).toBeGreaterThanOrEqual(state.yil + EKSTRA_VERGI_ARALIK_YIL[0]);
  });

  it("Kazanç eşiğin (enflasyonlu) altındaysa talep çıkmaz ve vade korunur", async () => {
    const state = await oturum();
    const esik = EKSTRA_VERGI_KAR_ESIGI * enflasyonCarpani(state);
    karYaz(state, esik - 1);
    state.ekstra_vergi_sonraki_yil = state.yil;
    uygula(state, 1);
    expect(state.yonetim_talep?.tur).not.toBe("vergi");
    expect(state.ekstra_vergi_sonraki_yil).toBe(state.yil);
  });

  it("v70: Asker da ekstra vergi talebi görür (taban ele kalan Kazanç; talep eden komuta zincirinden otorite)", async () => {
    const state = await oturum("Asker");
    state.yonetim_iliski = 50;
    karYaz(state, 200);
    state.ekstra_vergi_sonraki_yil = state.yil;
    uygula(state, 1);
    const t = state.yonetim_talep as YonetimTalep;
    expect(t.tur).toBe("vergi");
    expect(t.tutar).toBe(200);
    expect(t.kimAdi).toBeTruthy();
    // Eşik altında Kazanç: talep çıkmaz.
    const d = await oturum("Asker");
    karYaz(d, 1);
    d.ekstra_vergi_sonraki_yil = d.yil;
    uygula(d, 1);
    expect(d.yonetim_talep?.tur).not.toBe("vergi");
  });

  it("Kazanç eşiği 60'tır: 60×enflasyon üstü talep üretir", async () => {
    expect(EKSTRA_VERGI_KAR_ESIGI).toBe(60);
    const state = await oturum();
    karYaz(state, EKSTRA_VERGI_KAR_ESIGI * enflasyonCarpani(state) + 1);
    state.ekstra_vergi_sonraki_yil = state.yil;
    uygula(state, 1);
    expect(state.yonetim_talep?.tur).toBe("vergi");
  });

  it("talebin süresi yoktur: yıllar geçse de tutar tahsil edilmez, talep yerinde kalır", async () => {
    const state = await oturum();
    state.yonetim_iliski = 60;
    karYaz(state, 200);
    state.ekstra_vergi_sonraki_yil = state.yil;
    uygula(state, 1);
    const talep = state.yonetim_talep as YonetimTalep;
    expect(talep.tur).toBe("vergi");
    const para = state.para;
    state.yil += 10;
    uygula(state, 2);
    expect(state.yonetim_talep).toEqual(talep);
    expect(state.para).toBe(para);
  });
});

describe("bekleyen otorite talebi (vergi / bağış / sadakat) oyunu durdurur", () => {
  const TALEPLER: Record<string, YonetimTalep> = {
    vergi: { id: "v3", kimden: "yonetici", kimAdi: "x", tur: "vergi", tutar: 300, kalem: "ekstra vergi", sonYil: EKSTRA_VERGI_SONSUZ_YIL },
    bagis: { id: "b3", kimden: "yonetici", kimAdi: "x", tur: "bagis", tutar: 40, kalem: "şehir surlarının onarımı için katkı", sonYil: 99999 },
    sadakat: { id: "s3", kimden: "yonetici", kimAdi: "x", tur: "sadakat", tutar: 0, kalem: "şehre sadakat yemini", sonYil: 99999 },
  };
  async function bekleyen(tur: string, meslek = "Tüccar") {
    const state = await oturum(meslek);
    state.zaman_modeli = "ilerle";
    state.yonetim_talep = { ...TALEPLER[tur] };
    return state;
  }

  for (const tur of ["vergi", "bagis", "sadakat"]) {
    it(`${tur}: senaryoUret, secimUygula ve yilGec reddedilir`, async () => {
      const state = await bekleyen(tur);
      await expect(yilGec(state.id)).rejects.toThrow("otorite talebini");
      delete state.zaman_modeli; // klasik mod: senaryo/seçim yolları
      await expect(senaryoUret(state.id)).rejects.toThrow("otorite talebini");
      await expect(secimUygula(state.id, 0)).rejects.toThrow("otorite talebini");
    });
  }

  it("Asker'de de bağış bekleyince yıl geçilemez; reddedince akış serbest kalır (kilitlenme yok)", async () => {
    const state = await bekleyen("bagis", "Asker");
    doktrinleriTamamla(state); // Asker'in bekleyen rütbe doktrini talepten önce kontrol edilir
    state.para = 0; // bağışı ödeyemez ama reddedebilir
    await expect(yilGec(state.id)).rejects.toThrow("otorite talebini");
    await expect(yonetimTalebiKararlastir(state.id, "ret")).resolves.toBeDefined();
    await expect(yilGec(state.id)).resolves.toBeDefined();
  });

  it("öde dedikten sonra akış serbest kalır", async () => {
    const state = await bekleyen("vergi");
    await yonetimTalebiKararlastir(state.id, "kabul");
    await expect(yilGec(state.id)).resolves.toBeDefined();
  });
});

describe("yonetimTalebiKararlastir — vergi talebi", () => {
  async function vergiliOturum(tutar = 300) {
    const state = await oturum();
    state.yonetim_iliski = 50;
    state.yonetim_talep = { id: "v2", kimden: "yonetici", kimAdi: "x", tur: "vergi", tutar, kalem: "ekstra vergi", sonYil: state.yil + 2 };
    return state;
  }

  it("kabul: tutar düşer, ilişki ve Saray Nüfuzu artar, talep temizlenir; para yetmese de borca girer", async () => {
    const state = await vergiliOturum(300);
    state.para = 100;
    state.sehir.saray_nufuzu = 20;
    const sonuc = await yonetimTalebiKararlastir(state.id, "kabul");
    expect(sonuc.state.para).toBe(-200);
    expect(sonuc.state.yonetim_iliski).toBeGreaterThan(50);
    expect(sonuc.state.sehir.saray_nufuzu).toBe(20 + EKSTRA_VERGI_ODEME_NUFUZ);
    expect(sonuc.state.yonetim_talep).toBeNull();
  });

  it("ret: vergi ödenmez, yönetici ilişkisi ve Saray Nüfuzu düşer, talep temizlenir", async () => {
    const state = await vergiliOturum(300);
    state.sehir.saray_nufuzu = 30;
    const para = state.para;
    const sonuc = await yonetimTalebiKararlastir(state.id, "ret");
    expect(sonuc.kabul).toBe(false);
    expect(sonuc.state.para).toBe(para);
    expect(sonuc.state.yonetim_iliski).toBe(50 - EKSTRA_VERGI_RET_ILISKI);
    expect(sonuc.state.sehir.saray_nufuzu).toBe(30 - EKSTRA_VERGI_RET_NUFUZ);
    expect(sonuc.state.yonetim_talep).toBeNull();
  });

  it("rüşvet başarılı: yalnız %35 peşin gider, ahlak −5", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0.1);
    const state = await vergiliOturum(300);
    const ahlak = state.ahlak;
    const sonuc = await yonetimTalebiKararlastir(state.id, "rusvet");
    expect(sonuc.state.para).toBe(1000 - 105);
    expect(sonuc.state.ahlak).toBe(ahlak - 5);
    expect(sonuc.state.yonetim_talep).toBeNull();
  });

  it("rüşvet tutmaz: peşin bedel + tam vergi gider, ilişki düşer", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0.99);
    const state = await vergiliOturum(300);
    const sonuc = await yonetimTalebiKararlastir(state.id, "rusvet");
    expect(sonuc.state.para).toBe(1000 - 105 - 300);
    expect(sonuc.state.yonetim_iliski).toBe(40);
  });

  it("yalan bu talepte kabul edilmez; talep yerinde kalır", async () => {
    const state = await vergiliOturum();
    await expect(yonetimTalebiKararlastir(state.id, "yalan")).rejects.toThrow();
    expect(state.yonetim_talep?.tur).toBe("vergi");
  });

  it("rüşvet vergi dışı taleplerde reddedilir", async () => {
    const state = await oturum();
    state.yonetim_talep = { id: "b1", kimden: "yonetici", kimAdi: "x", tur: "bagis", tutar: 40, kalem: "bağış", sonYil: state.yil + 3 };
    await expect(yonetimTalebiKararlastir(state.id, "rusvet")).rejects.toThrow();
  });
});

describe("ekstra vergi tabanı = ele kalan Kazanç (meslek neti değil)", () => {
  it("dükkân neti yüksek olsa da Kazanç eşiğin altındaysa talep çıkmaz; tutar Kazanç'tır", async () => {
    const state = await oturum();
    (state.isletme as unknown as { son_dokum: { net: number } }).son_dokum = { net: 5000 };
    state.ekstra_vergi_sonraki_yil = state.yil;
    yonetimYillikUygula(state, 1, 10);
    expect(state.yonetim_talep?.tur).not.toBe("vergi");
    state.yonetim_iliski = 50;
    yonetimYillikUygula(state, 1, 300);
    expect((state.yonetim_talep as YonetimTalep).tutar).toBe(300);
  });
});
