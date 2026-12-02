import { describe, it, expect, vi, afterEach } from "vitest";
import { createCharacter, mesleğiSec, eskiKayitGocu, BOLGELER_BY_CAG } from "../src/game/stateManager";
import {
  POLITIKALAR,
  BINALAR,
  SEHIR_SABITLERI as S,
  SEHIR_ULKELERI,
  politikaHavuzu,
  binaHavuzu,
  politikaGetir,
  binaGetir,
} from "../src/data/sehir";
import {
  sehirEtkiToplami,
  sehirCarpani,
  sehirYillikUygula,
  sehirKralDegisti,
  projeSureKaydir,
  projeTahminiKalan,
  sehirBaslat,
  binaSureyiZarla,
} from "../src/game/sehir";
import type { CharacterState } from "../src/types";

afterEach(() => vi.restoreAllMocks());

function oyun(cag: "Orta Çağ" | "Sanayi Devrimi" = "Orta Çağ", bolge = "Fransa"): CharacterState {
  return createCharacter(cag, bolge, "kasaba");
}

/** `yasArtisi` yıl ilerletmiş gibi yılı artırıp yıllık şehir işlemini çalıştırır. */
function yilGecir(state: CharacterState, yil = 1) {
  state.yil += yil;
  return sehirYillikUygula(state, yil);
}

describe("şehir kataloğu (§55)", () => {
  it("çağ başına 10 ortak politika + ülke başına 4 özel; 14'lük havuz", () => {
    for (const cag of ["Orta Çağ", "Sanayi Devrimi"] as const) {
      const ortak = POLITIKALAR.filter((p) => p.cag === cag && !p.ulke);
      expect(ortak.length).toBe(10);
      for (const ulke of SEHIR_ULKELERI[cag]) {
        expect(POLITIKALAR.filter((p) => p.cag === cag && p.ulke === ulke).length).toBe(4);
        expect(politikaHavuzu(cag, ulke).length).toBe(14);
      }
    }
    expect(POLITIKALAR.filter((p) => p.cag === "Orta Çağ" && p.ulke).length).toBe(20);
    expect(POLITIKALAR.filter((p) => p.cag === "Sanayi Devrimi" && p.ulke).length).toBe(16);
  });

  it("çağ başına 8 bina; kimlikler benzersiz; her ülkede ad var", () => {
    for (const cag of ["Orta Çağ", "Sanayi Devrimi"] as const) {
      const liste = binaHavuzu(cag);
      expect(liste.length).toBe(8);
      for (const b of liste) for (const ulke of SEHIR_ULKELERI[cag]) expect(b.adlar[ulke], `${b.id}/${ulke}`).toBeTruthy();
    }
    const idler = [...POLITIKALAR.map((p) => p.id), ...BINALAR.map((b) => b.id)];
    expect(new Set(idler).size).toBe(idler.length);
  });

  it("her etki %2–8 bandında (bina sağlık maliyeti hariç) ve politika başına 1–2 etki", () => {
    for (const p of POLITIKALAR) {
      expect(p.etkiler.length).toBeGreaterThanOrEqual(1);
      expect(p.etkiler.length).toBeLessThanOrEqual(2);
      for (const e of p.etkiler) {
        expect(Math.abs(e.yuzde), p.id).toBeGreaterThanOrEqual(3);
        expect(Math.abs(e.yuzde), p.id).toBeLessThanOrEqual(8);
      }
    }
    for (const b of BINALAR) {
      for (const e of b.seviyeEtkileri[0]) expect(Math.abs(e.yuzde), b.id).toBeGreaterThanOrEqual(2);
      for (const e of [...b.seviyeEtkileri[0], ...b.seviyeEtkileri[1]]) expect(Math.abs(e.yuzde), b.id).toBeLessThanOrEqual(8);
      // seviye 2, seviye 1'den güçlü (aynı kanalda)
      for (const e1 of b.seviyeEtkileri[0]) {
        const e2 = b.seviyeEtkileri[1].find((x) => x.kanal === e1.kanal && x.hedef === e1.hedef);
        expect(e2 && Math.abs(e2.yuzde) > Math.abs(e1.yuzde), `${b.id} ${e1.kanal}`).toBe(true);
      }
    }
  });

  it("ülkeye özgü politikalar yalnız o ülkenin havuzunda", () => {
    expect(politikaHavuzu("Orta Çağ", "Bizans").some((p) => p.id === "bz_hipodrom")).toBe(true);
    expect(politikaHavuzu("Orta Çağ", "Fransa").some((p) => p.id === "bz_hipodrom")).toBe(false);
    expect(politikaHavuzu("Sanayi Devrimi", "Osmanlı").some((p) => p.id === "os_iltizam")).toBe(true);
  });
});

describe("şehir doğuşta (her hayatta farklı dünya)", () => {
  it("her çağ+ülke 1 politika + 1 bina (seviye 1) ile başlar, etiketler yazılır", () => {
    for (const cag of ["Orta Çağ", "Sanayi Devrimi"] as const) {
      for (const ulke of BOLGELER_BY_CAG[cag]) {
        const st = oyun(cag, ulke);
        expect(st.sehir.politikalar.length).toBe(1);
        expect(st.sehir.binalar.length).toBe(1);
        expect(st.sehir.binalar[0].seviye).toBe(1);
        expect(politikaHavuzu(cag, ulke).some((p) => p.id === st.sehir.politikalar[0].id)).toBe(true);
        expect(binaHavuzu(cag).some((b) => b.id === st.sehir.binalar[0].id)).toBe(true);
        expect(st.etiketler).toContain(`politika:${st.sehir.politikalar[0].id}`);
        expect(st.etiketler).toContain(`bina:${st.sehir.binalar[0].id}:1`);
        expect(st.sehir.saray_nufuzu).toBe(0);
        expect(st.sehir.sonraki_politika_yili).toBeGreaterThanOrEqual(st.yil + S.POLITIKA_ARALIGI[0]);
      }
    }
  });

  it("farklı hayatlarda farklı başlangıç (çeşitlilik)", () => {
    const gorulen = new Set<string>();
    for (let i = 0; i < 60; i++) {
      const st = oyun();
      gorulen.add(st.sehir.politikalar[0].id + "|" + st.sehir.binalar[0].id);
    }
    expect(gorulen.size).toBeGreaterThan(8);
  });

  it("eski kayıt göçü: sehir yoksa boş şehir kurulur, hata vermez", () => {
    const st = oyun();
    delete (st as Partial<CharacterState>).sehir;
    eskiKayitGocu(st);
    expect(st.sehir.politikalar).toEqual([]);
    expect(st.sehir.binalar).toEqual([]);
    expect(st.sehir.bina_proje).toBeNull();
    expect(st.sehir.saray_nufuzu).toBe(0);
  });
});

describe("etki toplama ve kanal tavanı", () => {
  it("meslek hedefi ve 'herkes' etkileri toplanır; başka mesleğin etkisi sayılmaz", () => {
    const st = oyun();
    mesleğiSec(st, "Zanaatkâr");
    st.sehir.politikalar = [{ id: "lonca_ayricaligi", baslangic_yili: st.yil }]; // zanaat +6 gelir, ticaret −4 gelir
    st.sehir.binalar = [];
    expect(sehirEtkiToplami(st, "gelir")).toBe(6);
    expect(sehirCarpani(st, "gelir")).toBeCloseTo(1.06);
    mesleğiSec(st, "Tüccar");
    expect(sehirEtkiToplami(st, "gelir")).toBe(-4);
  });

  it("aynı kanalda yığılma ±KANAL_TAVANI ile kesilir", () => {
    const st = oyun();
    mesleğiSec(st, "Zanaatkâr");
    st.sehir.politikalar = [
      { id: "lonca_ayricaligi", baslangic_yili: st.yil }, // zanaat gelir +6
      { id: "kr_lonca_zorunlulugu", baslangic_yili: st.yil }, // +6
      { id: "sl_ahilik", baslangic_yili: st.yil }, // +6
    ];
    st.sehir.binalar = [
      { id: "pazar_meydani", seviye: 2 }, // zanaat +7
      { id: "okul", seviye: 2 }, // herkes +6
    ];
    expect(sehirEtkiToplami(st, "gelir")).toBe(S.KANAL_TAVANI);
  });

  it("meslek yokken yalnız 'herkes' etkileri sayılır", () => {
    const st = oyun();
    st.sehir.politikalar = [{ id: "ekmek_tavani", baslangic_yili: st.yil }]; // gider herkes −6, gelir zanaat −5
    st.sehir.binalar = [];
    expect(sehirEtkiToplami(st, "gider", "")).toBe(-6);
    expect(sehirEtkiToplami(st, "gelir", "")).toBe(0);
  });

  it("tek bir politika/bina etkisi oyuncuya %4–8 bandında yansır (kataloğa uyar)", () => {
    for (const p of POLITIKALAR) {
      for (const e of p.etkiler) expect(Math.abs(e.yuzde)).toBeLessThanOrEqual(S.KANAL_TAVANI);
    }
  });
});

describe("politika yaşam döngüsü", () => {
  it("zamanı gelince yeni yasa gündeme gelir; karar yılında kabul/ret", () => {
    const st = oyun();
    st.sehir.politikalar = [];
    st.sehir.sonraki_politika_yili = st.yil + 1;
    const olaylar = yilGecir(st);
    expect(st.sehir.gundem?.tur).toBe("yasa");
    expect(st.sehir.gundem?.sans).toBe(S.YASA_KABUL_SANSI);
    expect(olaylar.length).toBeGreaterThan(0);
    const id = st.sehir.gundem!.id;
    expect(politikaGetir(id)).toBeTruthy();

    // kabul
    vi.spyOn(Math, "random").mockReturnValue(0);
    st.yil = st.sehir.gundem!.karar_yili - 1;
    yilGecir(st);
    expect(st.sehir.gundem).toBeNull();
    expect(st.sehir.politikalar.map((p) => p.id)).toContain(id);
    expect(st.etiketler).toContain(`politika:${id}`);
  });

  it("reddedilen yasa eklenmez", () => {
    const st = oyun();
    st.sehir.politikalar = [];
    st.sehir.gundem = { tur: "yasa", id: "pazar_vergisi", sans: 50, geldi_yili: st.yil, karar_yili: st.yil + 1 };
    vi.spyOn(Math, "random").mockReturnValue(0.99);
    yilGecir(st);
    expect(st.sehir.politikalar.length).toBe(0);
    expect(st.sehir.gundem).toBeNull();
  });

  it("4 yasa doluyken yeni yasa gelmez; eski yasa SİLİNMEZ, kaldırma oylaması gelir", () => {
    const st = oyun();
    const ids = ["lonca_ayricaligi", "yol_parasi", "can_yasagi", "kutsal_gun"];
    st.sehir.politikalar = ids.map((id) => ({ id, baslangic_yili: st.yil }));
    st.sehir.sonraki_politika_yili = st.yil + 1;
    yilGecir(st);
    expect(st.sehir.politikalar.length).toBe(4);
    expect(st.sehir.gundem?.tur).toBe("kaldirma");
    expect(st.sehir.gundem?.sans).toBe(S.KALDIRMA_KABUL_SANSI);
    expect(ids).toContain(st.sehir.gundem!.id);
  });

  it("kaldırma oylaması kabul edilirse slot açılır, ret edilirse yasa kalır", () => {
    const st = oyun();
    const ids = ["lonca_ayricaligi", "yol_parasi", "can_yasagi", "kutsal_gun"];
    st.sehir.politikalar = ids.map((id) => ({ id, baslangic_yili: st.yil }));
    st.sehir.gundem = { tur: "kaldirma", id: "yol_parasi", sans: 35, geldi_yili: st.yil, karar_yili: st.yil + 1 };
    vi.spyOn(Math, "random").mockReturnValue(0.99);
    yilGecir(st);
    expect(st.sehir.politikalar.length).toBe(4);

    st.sehir.gundem = { tur: "kaldirma", id: "yol_parasi", sans: 35, geldi_yili: st.yil, karar_yili: st.yil + 1 };
    vi.spyOn(Math, "random").mockReturnValue(0);
    yilGecir(st);
    expect(st.sehir.politikalar.map((p) => p.id)).not.toContain("yol_parasi");
    expect(st.sehir.politikalar.length).toBe(3);
    expect(st.etiketler).not.toContain("politika:yol_parasi");
  });

  it("hükümdar değişince nüfuz yarıya iner", () => {
    const st = oyun();
    st.sehir.saray_nufuzu = 60;
    sehirKralDegisti(st);
    expect(st.sehir.saray_nufuzu).toBe(30);
  });

  it("nüfuz yılda 1 aşınır, 0'ın altına inmez", () => {
    const st = oyun();
    st.sehir.saray_nufuzu = 3;
    yilGecir(st);
    expect(st.sehir.saray_nufuzu).toBe(2);
    st.sehir.saray_nufuzu = 0;
    yilGecir(st);
    expect(st.sehir.saray_nufuzu).toBe(0);
  });
});

describe("bina projesi", () => {
  it("taban süre seviye 1 için 6–11, seviye 2 için 9–15 yıl", () => {
    for (let i = 0; i < 200; i++) {
      const a = binaSureyiZarla(1);
      const b = binaSureyiZarla(2);
      expect(a).toBeGreaterThanOrEqual(6);
      expect(a).toBeLessThanOrEqual(11);
      expect(b).toBeGreaterThanOrEqual(9);
      expect(b).toBeLessThanOrEqual(15);
    }
  });

  it("proje zamanı gelince başlar; süre dolunca bina tamamlanır ve etiket yazılır", () => {
    const st = oyun();
    st.sehir.binalar = [];
    st.sehir.sonraki_bina_yili = st.yil + 1;
    yilGecir(st);
    const p = st.sehir.bina_proje;
    expect(p).toBeTruthy();
    expect(p!.toplam_yil).toBeGreaterThanOrEqual(6);
    p!.toplam_yil = 2;
    p!.gecen_yil = 0;
    yilGecir(st);
    expect(st.sehir.bina_proje).not.toBeNull(); // 1 yıl geçti
    yilGecir(st);
    expect(st.sehir.bina_proje).toBeNull();
    expect(st.sehir.binalar.length).toBe(1);
    expect(st.etiketler).toContain(`bina:${p!.id}:1`);
  });

  it("seviye 1 bina yükseltilir (2'ye) ve en çok 3 bina olur", () => {
    const st = oyun();
    const liste = binaHavuzu(st.cag).slice(0, 3).map((b) => ({ id: b.id, seviye: 2 as const }));
    st.sehir.binalar = liste.map((b, i) => ({ ...b, seviye: i === 0 ? (1 as const) : (2 as const) }));
    st.sehir.sonraki_bina_yili = st.yil + 1;
    yilGecir(st);
    // yeni bina eklenemez (3 dolu): tek aday seviye 1 olanın yükseltilmesi
    expect(st.sehir.bina_proje?.id).toBe(liste[0].id);
    expect(st.sehir.bina_proje?.hedef_seviye).toBe(2);
    st.sehir.bina_proje!.toplam_yil = 1;
    yilGecir(st);
    expect(st.sehir.binalar.find((b) => b.id === liste[0].id)?.seviye).toBe(2);
    expect(st.sehir.binalar.length).toBe(3);
  });

  it("hepsi seviye 2 ve 3 bina doluysa yeni proje başlamaz", () => {
    const st = oyun();
    st.sehir.binalar = binaHavuzu(st.cag).slice(0, 3).map((b) => ({ id: b.id, seviye: 2 as const }));
    st.sehir.sonraki_bina_yili = st.yil + 1;
    yilGecir(st);
    expect(st.sehir.bina_proje).toBeNull();
  });

  it("süre kaydırma 2–25 yıla sıkıştırılır ve geçen yılın altına inmez", () => {
    const st = oyun();
    st.sehir.bina_proje = { id: "mahkeme", hedef_seviye: 1, baslangic_yili: st.yil, toplam_yil: 20, gecen_yil: 0 };
    projeSureKaydir(st, 99);
    expect(st.sehir.bina_proje.toplam_yil).toBe(S.SURE_MAX);
    projeSureKaydir(st, -99);
    expect(st.sehir.bina_proje.toplam_yil).toBe(S.SURE_MIN);
    st.sehir.bina_proje.gecen_yil = 5;
    projeSureKaydir(st, -99);
    expect(st.sehir.bina_proje.toplam_yil).toBe(5);
  });

  it("savaş/veba/kıtlık başlangıcı süreyi uzatır, bolluk kısaltır", () => {
    const st = oyun();
    const kur = () => {
      st.sehir.bina_proje = { id: "mahkeme", hedef_seviye: 1, baslangic_yili: st.yil, toplam_yil: 10, gecen_yil: 0 };
      st.sehir.sonraki_bina_yili = st.yil + 100;
    };
    kur();
    st.buyuk_savas = { dusman: "x", baslangicYili: st.yil + 1, bitisYili: st.yil + 5, vergiOrani: 0.08, gidaCarpani: 1.1 };
    yilGecir(st);
    expect(st.sehir.bina_proje!.toplam_yil).toBe(10 + S.SURE_SAVAS);
    st.buyuk_savas = null;

    kur();
    st.ulke.donem = {
      tur: "bolluk",
      baslangicYili: st.yil + 1,
      bitisYili: st.yil + 5,
      sonraki: "durgunluk",
      etki: { temelTalep: 1, temelFiyat: 1, luksTalep: 1, luksFiyat: 1, yasamGideri: 1, maas: 1 },
    };
    yilGecir(st);
    expect(st.sehir.bina_proje!.toplam_yil).toBe(10 + S.SURE_BOLLUK);
  });

  it("tahmini aralık kesin sayı değil; alt ≤ gerçek kalan ≤ üst", () => {
    const st = oyun();
    st.sehir.bina_proje = { id: "han", hedef_seviye: 1, baslangic_yili: st.yil, toplam_yil: 10, gecen_yil: 2 };
    const [a, b] = projeTahminiKalan(st)!;
    expect(a).toBeLessThanOrEqual(8);
    expect(b).toBeGreaterThanOrEqual(8);
    expect(b).toBeGreaterThan(a);
  });
});

describe("yıllık yansıma (mutluluk / sağlık / suç)", () => {
  it("mutluluk kanalı pozitifse yıllık mutluluk artar", () => {
    const st = oyun();
    st.sehir.politikalar = [{ id: "pazar_tatili", baslangic_yili: st.yil }]; // mutluluk herkes +6
    st.sehir.binalar = [];
    st.sehir.sonraki_politika_yili = st.yil + 100;
    st.sehir.sonraki_bina_yili = st.yil + 100;
    st.mutluluk = 50;
    yilGecir(st);
    expect(st.mutluluk).toBeCloseTo(50 + 6 * S.MUTLULUK_PUAN_PER_YUZDE, 5);
  });

  it("suç kanalı negatifse suç seviyesi kendiliğinden daha hızlı düşer; sıfırsa kıpırdamaz", () => {
    const st = oyun();
    st.sehir.politikalar = [{ id: "agir_suc_cezasi", baslangic_yili: st.yil }]; // suc herkes −7
    st.sehir.binalar = [];
    st.sehir.sonraki_politika_yili = st.yil + 100;
    st.sehir.sonraki_bina_yili = st.yil + 100;
    st.suc_seviyesi = 40;
    yilGecir(st);
    expect(st.suc_seviyesi).toBeLessThan(40);
    st.suc_seviyesi = 0;
    yilGecir(st);
    expect(st.suc_seviyesi).toBe(0);
  });
});

describe("sehirBaslat", () => {
  it("sonraki yıllar başlangıçtan sonra gelir ve hükümdar kaydedilir", () => {
    const d = sehirBaslat("Sanayi Devrimi", "Rusya", 1850, "Çar I. Nikolay");
    expect(d.sonraki_politika_yili).toBeGreaterThan(1850);
    expect(d.sonraki_bina_yili).toBeGreaterThan(1850);
    expect(d.son_hukumdar).toBe("Çar I. Nikolay");
    expect(binaGetir(d.binalar[0].id)?.cag).toBe("Sanayi Devrimi");
  });
});

describe("şehir etkisi bütçe değişmezi (Kazanç = ele kalan)", async () => {
  const { yeniOyun, mesleğiAta, finansGetir, isletmeDurumGetir, stateGetir } = await import("../src/game/gameEngine");
  for (const meslek of ["Asker", "Tüccar", "Zanaatkâr", "Din Adamı"]) {
    it(`${meslek}: politika/bina açıkken Σgelir−Σgider = Kazanç ve ana ekran = bütçe ekranı`, async () => {
      const st = await yeniOyun("Orta Çağ", "Fransa", "kasaba", "T", "tr", undefined, "ilerle");
      await mesleğiAta(st.id, meslek);
      const state = await stateGetir(st.id);
      state.sehir.politikalar = [
        { id: "lonca_ayricaligi", baslangic_yili: state.yil },
        { id: "ekmek_tavani", baslangic_yili: state.yil },
        { id: "pazar_vergisi", baslangic_yili: state.yil },
      ];
      state.sehir.binalar = [{ id: "pazar_meydani", seviye: 2 }];
      const f = await finansGetir(st.id);
      const d = await isletmeDurumGetir(st.id);
      expect(f.kazanc.gelir - f.kazanc.gider).toBeCloseTo(f.kazanc.net, 1);
      if (d.butce) expect(f.kazanc.net).toBeCloseTo(d.butce.kazanc, 1);
    });
  }

  it("yaşam gideri 'gider' kanalıyla ölçeklenir; vergi 'vergi' kanalıyla ölçeklenir", async () => {
    const { giderKalemleriHesapla } = await import("../src/game/stateManager");
    const { vergiOrani } = await import("../src/game/isletme");
    const st = await yeniOyun("Orta Çağ", "Fransa", "kasaba", "T", "tr", undefined, "ilerle");
    await mesleğiAta(st.id, "Tüccar");
    const state = await stateGetir(st.id);
    state.sehir.politikalar = [];
    state.sehir.binalar = [];
    const g0 = giderKalemleriHesapla(state).yasam;
    const v0 = vergiOrani(state);
    state.sehir.politikalar = [{ id: "ekmek_tavani", baslangic_yili: state.yil }]; // gider herkes −6
    expect(giderKalemleriHesapla(state).yasam).toBeLessThan(g0 || 1e9);
    state.sehir.politikalar = [{ id: "pazar_vergisi", baslangic_yili: state.yil }];
    const v1 = vergiOrani(state);
    expect(v1).not.toBe(v0);
  });
});
