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
  binaProjesiOlustur,
  projeSureleri,
} from "../src/game/sehir";
import type { CharacterState } from "../src/types";
import { K } from "../src/i18n";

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

  it("her politika 2–4 etkili ve tek bir meslek grubuna kilitli değildir (%4–15); her bina seviyede 2–3 etkili (en çok %15), seviye 2 daha güçlü", () => {
    for (const p of POLITIKALAR) {
      expect(p.etkiler.length, p.id).toBeGreaterThanOrEqual(2);
      expect(p.etkiler.length, p.id).toBeLessThanOrEqual(4);
      expect(new Set(p.etkiler.map((e) => e.hedef)).size === 1 && p.etkiler[0].hedef !== "herkes", p.id).toBe(false); // tek meslek grubuna kilitli politika yok (herkes = 4 grup)
      for (const e of p.etkiler) {
        expect(Math.abs(e.yuzde), p.id).toBeGreaterThanOrEqual(4);
        expect(Math.abs(e.yuzde), p.id).toBeLessThanOrEqual(15);
      }
    }
    for (const b of BINALAR) {
      for (const lv of [0, 1]) {
        expect(b.seviyeEtkileri[lv].length, b.id).toBeGreaterThanOrEqual(2);
        expect(b.seviyeEtkileri[lv].length, b.id).toBeLessThanOrEqual(3);
      }
      for (const e of b.seviyeEtkileri[0]) expect(Math.abs(e.yuzde), b.id).toBeGreaterThanOrEqual(2);
      for (const e of [...b.seviyeEtkileri[0], ...b.seviyeEtkileri[1]]) expect(Math.abs(e.yuzde), b.id).toBeLessThanOrEqual(15);
      // seviye 2, seviye 1'den güçlü (aynı kanalda)
      for (const e1 of b.seviyeEtkileri[0]) {
        const e2 = b.seviyeEtkileri[1].find((x) => x.kanal === e1.kanal && x.hedef === e1.hedef);
        expect(e2 && Math.abs(e2.yuzde) > Math.abs(e1.yuzde), `${b.id} ${e1.kanal}`).toBe(true);
      }
    }
  });

  const IYI = (e: { kanal: string; yuzde: number }) => (["gelir", "mutluluk", "saglik"].includes(e.kanal) ? e.yuzde > 0 : e.yuzde < 0);
  const KRAL_BEDELI = (e: { hedef: string; yuzde: number }) => e.hedef === "herkes" && Math.abs(e.yuzde) >= 10;

  // Ölçüt (kullanıcı onaylı, §55.15 v5): yalnız gelir/gider/vergi kanalları sayılır; `herkes` hedefi 4 meslek grubu demektir.
  // Güncel katalogda 38/56 ≈ %68. (Eski plandaki "22 × 2+1 / 16 × 1+2" tahmini yanlıştı; gerçek dağılım aşağıdaki testte.)
  it("politikaların en az %60'ı ekonomik kanallarda (gelir/gider/vergi) en az 3 meslek grubuna dokunur (herkes = 4)", () => {
    const grup = (p: (typeof POLITIKALAR)[number]) => {
      const h = new Set(p.etkiler.filter((e) => ["gelir", "gider", "vergi"].includes(e.kanal)).map((e) => e.hedef));
      return h.has("herkes") ? 4 : h.size;
    };
    expect(POLITIKALAR.filter((p) => grup(p) >= 3).length / POLITIKALAR.length).toBeGreaterThanOrEqual(0.6);
  });

  it("kralı güçlendiren politikalar herkese %10–15 eksi yazar (kralın artısı yazılmaz); vergi artıran ve düşüren politikalar vardır", () => {
    const kral = POLITIKALAR.filter((p) => p.etkiler.some((e) => KRAL_BEDELI(e) && !IYI(e)));
    expect(kral.length).toBeGreaterThanOrEqual(5);
    for (const p of kral.filter((x) => x.etkiler.length === 2)) expect(p.etkiler.every((e) => !IYI(e)), p.id).toBe(true);
    const vergiArtan = POLITIKALAR.filter((p) => p.etkiler.some((e) => e.kanal === "vergi" && e.hedef === "herkes" && e.yuzde > 0));
    const vergiDusen = POLITIKALAR.filter((p) => p.etkiler.some((e) => e.kanal === "vergi" && e.hedef === "herkes" && e.yuzde < 0));
    expect(vergiArtan.length).toBeGreaterThanOrEqual(3);
    expect(vergiDusen.length).toBeGreaterThanOrEqual(3);
  });

  it("binalar çoğunlukla herkesi etkiler ve oyuncuya artıdır; bazıları (kral binaları) herkese %10–15 eksi yazar", () => {
    const kral = BINALAR.filter((b) => b.seviyeEtkileri[1].some((e) => KRAL_BEDELI(e) && !IYI(e)));
    expect(kral.length).toBeGreaterThanOrEqual(2);
    expect(kral.length).toBeLessThanOrEqual(4);
    for (const b of kral) for (const lv of [0, 1]) expect(b.seviyeEtkileri[lv].every((e) => !IYI(e) && e.hedef === "herkes"), b.id).toBe(true);
    for (const b of BINALAR.filter((x) => !kral.includes(x))) {
      for (const lv of [0, 1]) {
        expect(b.seviyeEtkileri[lv].every(IYI), `${b.id} S${lv + 1} hepsi artı`).toBe(true);
        expect(b.seviyeEtkileri[lv].filter((e) => e.hedef === "herkes").length, `${b.id} S${lv + 1}`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("`kral` bayrağı tam olarak 'herkese %10–15 eksi' yazan 6 politika + 3 binadır", () => {
    const polKral = POLITIKALAR.filter((p) => p.kral).map((p) => p.id).sort();
    const polTurev = POLITIKALAR.filter((p) => p.etkiler.length === 2 && p.etkiler.some((e) => KRAL_BEDELI(e) && !IYI(e)) && p.etkiler.every((e) => !IYI(e))).map((p) => p.id).sort();
    expect(polKral).toEqual(polTurev);
    expect(polKral).toHaveLength(6);
    const binaKral = BINALAR.filter((b) => b.kral).map((b) => b.id).sort();
    const binaTurev = BINALAR.filter((b) => b.seviyeEtkileri[1].some((e) => KRAL_BEDELI(e) && !IYI(e))).map((b) => b.id).sort();
    expect(binaKral).toEqual(binaTurev);
    expect(binaKral).toEqual(["baca", "karakol", "sur_kulesi"]);
  });

  it("etki çeşitliliği: dört meslek artı, dört meslek eksi, 2 artı 1 eksi ve 1 artı 2 eksi desenleri bulunur", () => {
    const gelirler = (p: (typeof POLITIKALAR)[number]) => p.etkiler.filter((e) => e.kanal === "gelir");
    const herkesArti = POLITIKALAR.filter((p) => gelirler(p).some((e) => e.hedef === "herkes" && e.yuzde > 0));
    const herkesEksi = POLITIKALAR.filter((p) => gelirler(p).some((e) => e.hedef === "herkes" && e.yuzde < 0));
    const ikiArtiBirEksi = POLITIKALAR.filter((p) => {
      const g = gelirler(p).filter((e) => e.hedef !== "herkes");
      return g.filter((e) => e.yuzde > 0).length === 2 && g.filter((e) => e.yuzde < 0).length === 1;
    });
    const birArtiIkiEksi = POLITIKALAR.filter((p) => {
      const g = gelirler(p).filter((e) => e.hedef !== "herkes");
      return g.filter((e) => e.yuzde > 0).length === 1 && g.filter((e) => e.yuzde < 0).length === 2;
    });
    expect(herkesArti.length).toBeGreaterThanOrEqual(2);
    expect(herkesEksi.length).toBeGreaterThanOrEqual(3);
    expect(ikiArtiBirEksi.length).toBeGreaterThanOrEqual(5);
    expect(birArtiIkiEksi.length).toBeGreaterThanOrEqual(5);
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
    st.sehir.politikalar = [{ id: "lonca_ayricaligi", baslangic_yili: st.yil }]; // zanaat +8 gelir, din +4, ticaret −7 gelir
    st.sehir.binalar = [];
    expect(sehirEtkiToplami(st, "gelir")).toBe(8);
    expect(sehirCarpani(st, "gelir")).toBeCloseTo(1.08);
    mesleğiSec(st, "Tüccar");
    expect(sehirEtkiToplami(st, "gelir")).toBe(-7);
  });

  it("aynı kanalda yığılma ±KANAL_TAVANI ile kesilir", () => {
    const st = oyun();
    mesleğiSec(st, "Zanaatkâr");
    st.sehir.politikalar = [
      { id: "lonca_ayricaligi", baslangic_yili: st.yil }, // zanaat gelir +8
      { id: "kr_lonca_zorunlulugu", baslangic_yili: st.yil }, // +8
      { id: "sl_ahilik", baslangic_yili: st.yil }, // +8
    ];
    st.sehir.binalar = [
      { id: "pazar_meydani", seviye: 2 }, // zanaat +10
      { id: "okul", seviye: 2 }, // herkes +9
    ];
    expect(sehirEtkiToplami(st, "gelir")).toBe(S.KANAL_TAVANI);
  });

  it("meslek yokken yalnız 'herkes' etkileri sayılır", () => {
    const st = oyun();
    st.sehir.politikalar = [{ id: "ekmek_tavani", baslangic_yili: st.yil }]; // gider herkes −8, gelir herkes −4, gelir zanaat −4
    st.sehir.binalar = [];
    expect(sehirEtkiToplami(st, "gider", "")).toBe(-8);
    expect(sehirEtkiToplami(st, "gelir", "")).toBe(-4); // zanaat etkisi sayılmaz; yalnız herkes
  });

  it("tek bir politika/bina etkisi kanal tavanını aşmaz (kataloğa uyar)", () => {
    for (const p of POLITIKALAR) {
      for (const e of p.etkiler) expect(Math.abs(e.yuzde)).toBeLessThanOrEqual(S.KANAL_TAVANI);
    }
  });
});

describe("geçme bantları, yıllık dalgalanma ve inşaat olayları (§55.15 v13)", () => {
  it("destek puanı bantlara göre gerçek ihtimale çevrilir: 40 altı kesin kalır", async () => {
    const { gecmeOlasiligi, gecmeEtiketi } = await import("../src/game/sehir");
    expect([5, 39, 40, 49, 50, 59, 60, 69, 70, 84, 85, 95].map(gecmeOlasiligi)).toEqual([0, 0, 30, 30, 50, 50, 70, 70, 88, 88, 100, 100]);
    expect(gecmeEtiketi(30)).toBe("kalir");
    expect(gecmeEtiketi(45)).toBe("zor");
    expect(gecmeEtiketi(90)).toBe("kesin");
  });

  it("oylama: destek 39 hiç geçmez, 85+ hep geçer, 60'ta zar %70'e göre", () => {
    const sonuc = (sans: number, zar: number) => {
      const st = oyun();
      st.sehir.politikalar = [];
      st.sehir.gundem = { tur: "yasa", id: "pazar_vergisi", sans, geldi_yili: st.yil, karar_yili: st.yil + 1 };
      vi.spyOn(Math, "random").mockReturnValue(zar);
      yilGecir(st);
      return st.sehir.politikalar.length === 1;
    };
    expect(sonuc(39, 0)).toBe(false);
    expect(sonuc(85, 0.99)).toBe(true);
    expect(sonuc(60, 0.69)).toBe(true);
    expect(sonuc(60, 0.71)).toBe(false);
  });

  it("gündem sürerken (başlangıç yılı hariç) destek ±5–11 kayar ve neden kaydedilir; başladığı yıl kaymaz", () => {
    const st = oyun();
    st.sehir.politikalar = [];
    st.sehir.gundem = { tur: "yasa", id: "pazar_vergisi", sans: 50, geldi_yili: st.yil, karar_yili: st.yil + 6 };
    vi.spyOn(Math, "random").mockReturnValue(0); // dalgalanma var, yön +, en küçük büyüklük
    yilGecir(st);
    expect(st.sehir.gundem!.sans).toBe(50 + 5);
    expect(st.sehir.gundem!.neden?.id).toBeTruthy();
    vi.restoreAllMocks();
    // gerçek rastgelelikte hiçbir yıl ±11'i aşmaz ve sans 5–95'te kalır
    for (let i = 0; i < 300; i++) {
      const s2 = oyun();
      s2.sehir.politikalar = [];
      s2.sehir.gundem = { tur: "yasa", id: "pazar_vergisi", sans: 50, geldi_yili: s2.yil, karar_yili: s2.yil + 9 };
      yilGecir(s2);
      const fark = Math.abs(s2.sehir.gundem!.sans - 50);
      expect(fark === 0 || (fark >= 5 && fark <= 11)).toBe(true);
    }
  });

  it("inşaat sürerken 2–3 yılda bir olay: yapım ±2–3 yıl kayar, neden yazılır; sonraki olay 2–3 yıl sonra", () => {
    const st = oyun();
    st.sehir.sonraki_bina_yili = st.yil + 100;
    st.sehir.bina_proje = { id: "mahkeme", hedef_seviye: 1, baslangic_yili: st.yil, toplam_yil: 20, plan_yil: 3, son_yil: 1, gecen_yil: 4, sonraki_olay_yili: st.yil + 1 };
    vi.spyOn(Math, "random").mockReturnValue(0.1); // yön + (uzar), büyüklük 2 yıl
    yilGecir(st);
    const p = st.sehir.bina_proje!;
    expect(p.toplam_yil).toBe(20 + 2);
    expect(p.neden?.id).toBeTruthy();
    expect(p.sonraki_olay_yili! - st.yil).toBeGreaterThanOrEqual(2);
    expect(p.sonraki_olay_yili! - st.yil).toBeLessThanOrEqual(3);
  });

  it("neden tabloları: yön eşleşir; dönem nedenleri rastgele havuzda yok", async () => {
    const { GUNDEM_NEDENLERI, BINA_NEDENLERI } = await import("../src/data/sehir");
    expect(GUNDEM_NEDENLERI.some((n) => n.yon === 1)).toBe(true);
    expect(GUNDEM_NEDENLERI.some((n) => n.yon === -1)).toBe(true);
    expect(BINA_NEDENLERI.filter((n) => !n.donem && n.yon === -1).length).toBeGreaterThanOrEqual(2);
    expect(BINA_NEDENLERI.filter((n) => !n.donem && n.yon === 1).length).toBeGreaterThanOrEqual(2);
    expect(BINA_NEDENLERI.filter((n) => n.donem).map((n) => n.id).sort()).toEqual(["bolluk_hiz", "durgunluk", "kitlik_vurdu", "savas_cikti", "veba_isci"]);
  });
});

describe("politika yaşam döngüsü", () => {
  it("zamanı gelince yeni yasa gündeme gelir; karar yılında kabul/ret", () => {
    const st = oyun();
    st.sehir.politikalar = [];
    st.sehir.sonraki_politika_yili = st.yil + 1;
    const olaylar = yilGecir(st);
    expect(st.sehir.gundem?.tur).toBe("yasa");
    expect(st.sehir.gundem!.sans).toBeGreaterThanOrEqual(S.YASA_SANS_ARALIGI[0]);
    expect(st.sehir.gundem!.sans).toBeLessThanOrEqual(S.YASA_SANS_ARALIGI[1]);
    expect(olaylar.length).toBeGreaterThan(0);
    const id = st.sehir.gundem!.id;
    expect(politikaGetir(id)).toBeTruthy();

    // kabul (destek 60 → %70 geçme; zar 0)
    st.sehir.gundem!.sans = 60;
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
    expect(st.sehir.gundem!.sans).toBeGreaterThanOrEqual(S.KALDIRMA_SANS_ARALIGI[0]);
    expect(st.sehir.gundem!.sans).toBeLessThanOrEqual(S.KALDIRMA_SANS_ARALIGI[1]);
    expect(ids).toContain(st.sehir.gundem!.id);
  });

  it("kaldırma oylaması kabul edilirse slot açılır, ret edilirse yasa kalır", () => {
    const st = oyun();
    const ids = ["lonca_ayricaligi", "yol_parasi", "can_yasagi", "kutsal_gun"];
    st.sehir.politikalar = ids.map((id) => ({ id, baslangic_yili: st.yil }));
    st.sehir.gundem = { tur: "kaldirma", id: "yol_parasi", sans: 60, geldi_yili: st.yil, karar_yili: st.yil + 1 };
    vi.spyOn(Math, "random").mockReturnValue(0.99);
    yilGecir(st);
    expect(st.sehir.politikalar.length).toBe(4);

    st.sehir.gundem = { tur: "kaldirma", id: "yol_parasi", sans: 60, geldi_yili: st.yil, karar_yili: st.yil + 1 };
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
  it("yeni proje: planlama 2–4, yapım 10–12, tamamlama 1 yıl; toplam üçünün toplamı", () => {
    for (let i = 0; i < 200; i++) {
      const p = binaProjesiOlustur("mahkeme", i % 2 ? 2 : 1, 1500);
      const { plan, yapim, son } = projeSureleri(p);
      expect(plan).toBeGreaterThanOrEqual(2);
      expect(plan).toBeLessThanOrEqual(4);
      expect(yapim).toBeGreaterThanOrEqual(10);
      expect(yapim).toBeLessThanOrEqual(12);
      expect(son).toBe(1);
      expect(p.toplam_yil).toBe(plan + yapim + son);
    }
  });

  it("aralıklar: yasa gündemi bitişten 5–8 yıl sonra (Teklif 1 + Görüşme 3–4 + Oylama 1 yıl), bina 4–7 yıl sonra", () => {
    expect(S.POLITIKA_ARALIGI).toEqual([5, 8]);
    expect(S.BINA_ARALIGI).toEqual([4, 7]);
    expect(S.MUDAHALE_NUFUZ_ESIGI).toEqual([25, 35]);
    expect(S.GUNDEM_TEKLIF_SURESI).toEqual([1, 1]);
    expect(S.GUNDEM_GORUSME_SURESI).toEqual([3, 4]);
    expect(S.BINA_MUDAHALE_BEKLEME).toBe(4);
    expect(S.YASA_SANS_ARALIGI).toEqual([36, 51]);
    expect(S.KALDIRMA_SANS_ARALIGI).toEqual([36, 51]);
    expect(S.GUNDEM_OYLAMA_SURESI).toBe(1);
    expect(S.SURE_MIN).toBe(6);
    expect(S.SURE_MAX).toBe(25);
  });

  it("proje zamanı gelince başlar; süre dolunca bina tamamlanır ve etiket yazılır", () => {
    const st = oyun();
    st.sehir.binalar = [];
    st.sehir.sonraki_bina_yili = st.yil + 1;
    yilGecir(st);
    const p = st.sehir.bina_proje;
    expect(p).toBeTruthy();
    expect(p!.toplam_yil).toBeGreaterThanOrEqual(13);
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

  it("süre kaydırma yalnız yapımı etkiler: yapım 6–25 yıla sıkıştırılır, geçen yılın altına inmez", () => {
    const st = oyun();
    st.sehir.bina_proje = { id: "mahkeme", hedef_seviye: 1, baslangic_yili: st.yil, toplam_yil: 16, plan_yil: 4, son_yil: 2, gecen_yil: 0 };
    projeSureKaydir(st, 99);
    expect(st.sehir.bina_proje.toplam_yil).toBe(4 + 2 + S.SURE_MAX);
    projeSureKaydir(st, -99);
    expect(st.sehir.bina_proje.toplam_yil).toBe(4 + 2 + S.SURE_MIN);
    st.sehir.bina_proje.gecen_yil = 10;
    projeSureKaydir(st, -99);
    expect(st.sehir.bina_proje.toplam_yil).toBe(12 + 0); // 4+2+6 = 12 ≥ geçen yıl
    st.sehir.bina_proje.gecen_yil = 20;
    projeSureKaydir(st, -99);
    expect(st.sehir.bina_proje.toplam_yil).toBe(20);
    // eski kayıt (aşama alanı yok): toplamdan türetilir, bozulmaz
    st.sehir.bina_proje = { id: "mahkeme", hedef_seviye: 1, baslangic_yili: st.yil, toplam_yil: 8, gecen_yil: 0 };
    projeSureKaydir(st, 2);
    expect(st.sehir.bina_proje.toplam_yil).toBe(10);
  });

  it("savaş/veba/kıtlık başlangıcı süreyi uzatır, bolluk kısaltır", () => {
    const st = oyun();
    const kur = () => {
      st.sehir.bina_proje = { id: "mahkeme", hedef_seviye: 1, baslangic_yili: st.yil, toplam_yil: 16, plan_yil: 3, son_yil: 1, gecen_yil: 0 };
      st.sehir.sonraki_bina_yili = st.yil + 100;
    };
    kur();
    st.buyuk_savas = { dusman: "x", baslangicYili: st.yil + 1, bitisYili: st.yil + 5, vergiOrani: 0.08, gidaCarpani: 1.1 };
    yilGecir(st);
    expect(st.sehir.bina_proje!.toplam_yil).toBe(16 + S.SURE_SAVAS);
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
    expect(st.sehir.bina_proje!.toplam_yil).toBe(16 + S.SURE_BOLLUK);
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
    st.sehir.politikalar = [{ id: "pazar_tatili", baslangic_yili: st.yil }]; // mutluluk herkes +8
    st.sehir.binalar = [];
    st.sehir.sonraki_politika_yili = st.yil + 100;
    st.sehir.sonraki_bina_yili = st.yil + 100;
    st.mutluluk = 50;
    yilGecir(st);
    expect(st.mutluluk).toBeCloseTo(50 + 8 * S.MUTLULUK_PUAN_PER_YUZDE, 5);
  });

  it("suç kanalı negatifse suç seviyesi kendiliğinden daha hızlı düşer; sıfırsa kıpırdamaz", () => {
    const st = oyun();
    st.sehir.politikalar = [{ id: "agir_suc_cezasi", baslangic_yili: st.yil }]; // suc herkes −10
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
    const { vergiAyari } = await import("../src/game/isletme");
    const { hazinePayiKazanctan } = await import("../src/game/birlik");
    const st = await yeniOyun("Orta Çağ", "Fransa", "kasaba", "T", "tr", undefined, "ilerle");
    await mesleğiAta(st.id, "Tüccar");
    const state = await stateGetir(st.id);
    state.sehir.politikalar = [];
    state.sehir.binalar = [];
    const g0 = giderKalemleriHesapla(state).yasam;
    const v0 = vergiAyari(state).carpan;
    const p0 = hazinePayiKazanctan(state, 1, 40);
    state.sehir.politikalar = [{ id: "ekmek_tavani", baslangic_yili: state.yil }]; // gider herkes −6
    expect(giderKalemleriHesapla(state).yasam).toBeLessThan(g0 || 1e9);
    state.sehir.politikalar = [{ id: "pazar_vergisi", baslangic_yili: state.yil }];
    // v72: ortak vergi en yüksek dilimde %20'de tavanlıdır; bu yüzden etki çarpanda ve alt dilimde (ilk 50 Kazanç) ölçülür.
    expect(vergiAyari(state).carpan).toBeGreaterThan(v0);
    expect(hazinePayiKazanctan(state, 1, 40)).toBeGreaterThan(p0);
  });
});

describe("Saray Nüfuzu ve oyuncu müdahalesi (§55)", async () => {
  const eng = await import("../src/game/gameEngine");
  const { yeniOyun, mesleğiAta, stateGetir, yonetimEtkilesimYap, yonetimDurumGetir, sehirGetir, sehirPolitikaMudahale, sehirBinaMudahale, sehirYasaOner, sehirBinaOner } = eng;
  const {
    mudahaleKilidi,
    binaMudahaleBeklemesi,
    sehirOlayEtkisiUygula,
    MUDAHALE_SECENEKLERI,
    meslekGucuNufuzu,
    oneriKilidi,
    yasaAdaylari,
    binaAdaylari,
    projeTahminiKalan,
    sarayIstegiTamamlandi,
    sehirEtiketleriniSenkronla,
    sehirYillikUygula,
  } = await import("../src/game/sehir");

  async function kur(meslek = "Tüccar") {
    const st = await yeniOyun("Orta Çağ", "Fransa", "kasaba", "T", "tr", undefined, "ilerle");
    await mesleğiAta(st.id, meslek);
    const s = await stateGetir(st.id);
    s.sehir.politikalar = [];
    s.sehir.binalar = [];
    s.sehir.mudahale_yili = -9999;
    s.rutbe_seviye = 3;
    s.para = 100000;
    s.sehir.saray_nufuzu = 50;
    return s;
  }
  const gundemKoy = (s: Awaited<ReturnType<typeof kur>>, sans = 30, geldi = s_yil_once) => {
    s.sehir.gundem = { tur: "yasa", id: "pazar_vergisi", sans, geldi_yili: geldi(s), karar_yili: s.yil + 3 };
  };
  function s_yil_once(s: { yil: number }) {
    return s.yil - 5;
  }

  it("yönetici hattı hizmeti nüfuz kazandırır; patron hattı etkileşimi yok", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    const s = await kur();
    s.yonetim_iliski = 50;
    s.sehir.saray_nufuzu = 0;
    await yonetimEtkilesimYap(s.id, "yonetici:hizmet");
    expect(s.sehir.saray_nufuzu).toBeGreaterThan(0);
    const once = s.sehir.saray_nufuzu;
    await expect(yonetimEtkilesimYap(s.id, "patron:hizmet")).rejects.toThrow();
    expect(s.sehir.saray_nufuzu).toBe(once);
  });

  it("kral hattında bağış nüfuz kazandırır ve ahlak düşürür; yasa gündeme geldiği yıl tutar pahalı", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    const s = await kur();
    s.yonetim_iliski = 50;
    s.sehir.saray_nufuzu = 0;
    s.ahlak = 60;
    const kademeler = async () => (await yonetimDurumGetir(s.id)).yonetici.bagisKademeleri;
    const normal = await kademeler();
    s.sehir.gundem = { tur: "yasa", id: "pazar_vergisi", sans: 50, geldi_yili: s.yil, karar_yili: s.yil + 3 };
    expect((await kademeler())[0] / normal[0]).toBeCloseTo(1.5, 1); // geldiği yıl ×1,5
    s.yil += 1;
    const ertesiGundemli = (await kademeler())[0];
    s.sehir.gundem = null;
    expect(ertesiGundemli / (await kademeler())[0]).toBeCloseTo(1.25, 1); // ertesi yıl ×1,25
    s.sehir.gundem = { tur: "yasa", id: "pazar_vergisi", sans: 50, geldi_yili: s.yil - 2, karar_yili: s.yil + 3 };
    const sonraGundemli = await kademeler();
    s.sehir.gundem = null;
    expect(sonraGundemli).toEqual(await kademeler()); // 2 yıl sonra normal
    s.sehir.gundem = null;
    const para = s.para;
    expect(await kademeler()).toHaveLength(2); // iki kademe
    await yonetimEtkilesimYap(s.id, "yonetici:bagis", (await kademeler())[0]);
    expect(s.para).toBeLessThan(para);
    expect(s.ahlak).toBeLessThan(60);
    expect(s.sehir.saray_nufuzu).toBe(S.BAGIS_NUFUZ[0]); // tam sonuç
    s.yonetim_etkilesim_kilit = {};
    s.sehir.saray_nufuzu = 0;
    await yonetimEtkilesimYap(s.id, "yonetici:bagis", (await kademeler())[1]);
    expect(s.sehir.saray_nufuzu).toBe(S.BAGIS_NUFUZ[1]);
  });

  it("müdahale kilitleri: rütbe, yılda bir, gündem/proje yok", async () => {
    const s = await kur();
    s.rutbe_seviye = 2;
    gundemKoy(s, 50);
    expect(mudahaleKilidi(s, true)).toBe("rutbe");
    s.rutbe_seviye = 3;
    expect(mudahaleKilidi(s, true)).toBeNull();
    expect(mudahaleKilidi(s, false)).toBe("yok");
    s.sehir.mudahale_yili = s.yil;
    expect(mudahaleKilidi(s, true)).toBe("yil");
  });

  it("motor: rütbe 2'de politika ve bina müdahalesi reddedilir, nüfuz değişmez; rütbe 3'te nüfuz harcanır, para harcanmaz", async () => {
    const s = await kur();
    s.rutbe_seviye = 2;
    gundemKoy(s, 50);
    s.sehir.bina_proje = { id: "mahkeme", hedef_seviye: 1, toplam_yil: 10, gecen_yil: 0, baslangic_yili: s.yil };
    const para = s.para;
    await expect(sehirPolitikaMudahale(s.id, "destekle", 1)).rejects.toThrow("rütbe");
    await expect(sehirBinaMudahale(s.id, "hizlandir", 1)).rejects.toThrow("rütbe");
    expect(s.para).toBe(para);
    expect(s.sehir.saray_nufuzu).toBe(50);
    s.rutbe_seviye = 3;
    const r = await sehirPolitikaMudahale(s.id, "destekle", 1);
    expect(r.nufuz_bedeli).toBe(MUDAHALE_SECENEKLERI[0].bedel_yasa);
    expect(s.sehir.saray_nufuzu).toBe(50 - MUDAHALE_SECENEKLERI[0].bedel_yasa);
    expect(s.para).toBe(para); // PARA HARCANMAZ
  });

  it("görünüm: rütbe 2'de müdahale kilidi 'rutbe', rütbe 3'te açılır", async () => {
    const s = await kur();
    s.rutbe_seviye = 2;
    gundemKoy(s, 50);
    const g2 = await sehirGetir(s.id);
    expect(g2.mudahale.kilit_politika).toBe("rutbe");
    s.rutbe_seviye = 3;
    const g3 = await sehirGetir(s.id);
    expect(g3.mudahale.kilit_politika).toBeNull();
  });

  it("kulis/baskı için asgari nüfuz kademeye göre: Küçük 25, Büyük 35 (yasa ve bina); bedelden ayrı şart", async () => {
    const s = await kur();
    gundemKoy(s, 40);
    s.rutbe_seviye = 3;
    s.sehir.saray_nufuzu = 24;
    expect(mudahaleKilidi(s, true)).toBe("nufuz");
    expect(mudahaleKilidi(s, false)).toBe("nufuz");
    await expect(sehirPolitikaMudahale(s.id, "destekle", 1)).rejects.toThrow("yetmiyor");
    s.sehir.saray_nufuzu = 25;
    expect(mudahaleKilidi(s, true)).toBeNull();
    const g = await sehirGetir(s.id);
    expect(g.mudahale.esik_nufuz).toBe(25);
    expect(g.mudahale.secenekler.map((x) => x.esik)).toEqual([25, 35]);
    expect(g.mudahale.secenekler.map((x) => x.yeterli_politika)).toEqual([true, false]); // 25 nüfuz: Küçük evet, Büyük hayır
    expect(g.mudahale.secenekler.map((x) => x.yeterli_bina)).toEqual([true, false]);
    // Büyük kulis 34 nüfuzla reddedilir (bedel 30 yetse bile), 35'te geçer
    s.sehir.saray_nufuzu = 34;
    await expect(sehirPolitikaMudahale(s.id, "destekle", 2)).rejects.toThrow("yetmiyor");
    s.sehir.saray_nufuzu = 35;
    expect((await sehirGetir(s.id)).mudahale.secenekler.map((x) => x.yeterli_politika)).toEqual([true, true]);
    await sehirPolitikaMudahale(s.id, "destekle", 2); // bedel 30 → nüfuz 5
    expect(s.sehir.saray_nufuzu).toBe(5);
  });

  it("bina baskısı için de aynı alt sınır: Küçük 25, Büyük 35", async () => {
    const s = await kur();
    s.rutbe_seviye = 3;
    s.sehir.bina_proje = { id: "mahkeme", hedef_seviye: 1, baslangic_yili: s.yil, toplam_yil: 20, plan_yil: 4, son_yil: 2, gecen_yil: 5 };
    s.sehir.saray_nufuzu = 24;
    await expect(sehirBinaMudahale(s.id, "hizlandir", 1)).rejects.toThrow("yetmiyor");
    s.sehir.saray_nufuzu = 34;
    await expect(sehirBinaMudahale(s.id, "hizlandir", 2)).rejects.toThrow("yetmiyor"); // bedel 25 yetse bile eşik 35
    s.sehir.saray_nufuzu = 35;
    await sehirBinaMudahale(s.id, "hizlandir", 2); // bedel 25 → 10
    expect(s.sehir.saray_nufuzu).toBe(10);
    expect(s.sehir.bina_proje!.toplam_yil).toBe(15); // Büyük baskı süreyi 5 yıl kısaltır (20 → 15)
    s.sehir.saray_nufuzu = 40;
    s.sehir.mudahale_yili = -9999;
    s.sehir.bina_proje!.sonraki_mudahale_yili = -9999;
    await sehirBinaMudahale(s.id, "yavaslat", 1);
    expect(s.sehir.bina_proje!.toplam_yil).toBe(17.5); // Küçük baskı süreyi 2,5 yıl uzatır
  });

  it("önizleme uygulananla aynıdır: Küçük +15, Büyük +30 destek (nüfuz seviyesinden bağımsız); bedel nüfuzdan düşer; hak bir kez", async () => {
    const s = await kur();
    gundemKoy(s, 45);
    s.sehir.saray_nufuzu = 80;
    const g = await sehirGetir(s.id);
    expect(g).not.toHaveProperty("nufuz_verimi"); // etki nüfuz seviyesine göre değişmez
    expect(g.mudahale.secenekler.map((x) => x.bedel_politika)).toEqual([15, 30]);
    expect(g.mudahale.secenekler.map((x) => x.bedel_bina)).toEqual([12, 25]);
    // destek 45 → %30; +15 → 60 → %70; +30 → 75 → %88; −15 → 30 → %0; −30 → 15 → %0 (40 altı kesin kalır)
    expect(g.mudahale.secenekler[0].politika!.destekle).toEqual([30, 70]);
    expect(g.mudahale.secenekler[1].politika!.destekle).toEqual([30, 88]);
    expect(g.mudahale.secenekler[0].politika!.engelle).toEqual([30, 0]);
    expect(g.mudahale.secenekler[1].politika!.engelle).toEqual([30, 0]);
    const para = s.para;
    await sehirPolitikaMudahale(s.id, "destekle", 2);
    expect(s.sehir.gundem!.sans).toBe(75);
    expect(s.sehir.saray_nufuzu).toBe(50); // 80 − 30
    expect(s.para).toBe(para);
    await expect(sehirPolitikaMudahale(s.id, "engelle", 1)).rejects.toThrow("Bu yıl");
    s.sehir.mudahale_yili = -9999; // yıl kilidi kalksa bile gündem başına tek kulis hakkı
    expect(mudahaleKilidi(s, true)).toBe("bekle");
    await expect(sehirPolitikaMudahale(s.id, "engelle", 1)).rejects.toThrow("zaten kullandın");
  });

  it("etki nüfuz seviyesinden bağımsızdır; engelle şansı düşürür ve 5'in altına inmez", async () => {
    const s = await kur();
    gundemKoy(s, 8);
    s.sehir.saray_nufuzu = 0;
    await expect(sehirPolitikaMudahale(s.id, "engelle", 1)).rejects.toThrow("nüfuz");
    s.sehir.saray_nufuzu = 100;
    await sehirPolitikaMudahale(s.id, "engelle", 2); // 30 puan, nüfuz 100 olsa da değişmez: 8 − 30 → 5'e kıstırılır
    expect(s.sehir.gundem!.sans).toBe(5);
    expect(s.sehir.saray_nufuzu).toBe(70);
    gundemKoy(s, 50);
    s.sehir.mudahale_yili = -9999;
    s.sehir.saray_nufuzu = 30;
    await sehirPolitikaMudahale(s.id, "destekle", 1); // 30 nüfuzla da 100 nüfuzla da +15
    expect(s.sehir.gundem!.sans).toBe(65);
  });

  it("nüfuz bedele yetmezse reddedilir; para, nüfuz ve şans değişmez; görünümde 'yeterli: false'", async () => {
    const s = await kur();
    gundemKoy(s, 50);
    s.sehir.saray_nufuzu = 5;
    const para = s.para;
    const g = await sehirGetir(s.id);
    expect(g.mudahale.secenekler[0].yeterli_politika).toBe(false);
    await expect(sehirPolitikaMudahale(s.id, "destekle", 1)).rejects.toThrow("nüfuz");
    expect(s.sehir.saray_nufuzu).toBe(5);
    expect(s.sehir.gundem!.sans).toBe(50);
    expect(s.para).toBe(para);
    expect(s.sehir.mudahale_yili).not.toBe(s.yil);
  });

  it("bina müdahalesi: hızlandır süreyi kısaltır, yavaşlat uzatır; önizleme sonucu doğru tahmin eder; yapım 6–25 sınırı", async () => {
    const s = await kur();
    s.sehir.bina_proje = { id: "mahkeme", hedef_seviye: 1, baslangic_yili: s.yil, toplam_yil: 16, plan_yil: 4, son_yil: 2, gecen_yil: 5 };
    const onizleme = (await sehirGetir(s.id)).mudahale.secenekler[1].bina!.hizlandir.sonra;
    await sehirBinaMudahale(s.id, "hizlandir", 2); // 4 yıl kısalır (16 → 12; yapım alt sınırı 6)
    expect(s.sehir.bina_proje!.toplam_yil).toBe(12);
    expect(projeTahminiKalan(s)).toEqual(onizleme);
    s.sehir.mudahale_yili = -9999;
    expect(mudahaleKilidi(s, false)).toBe("bekle"); // 4 yılda bir
    expect(binaMudahaleBeklemesi(s)).toBe(4);
    s.yil += 4;
    s.sehir.saray_nufuzu = 100; // ilk büyük baskı nüfuzu düşürdü; ikincisi için yeniden yeterli nüfuz
    expect(mudahaleKilidi(s, false)).toBeNull();
    const sonra = s.sehir.bina_proje!.toplam_yil;
    await sehirBinaMudahale(s.id, "yavaslat", 2);
    expect(s.sehir.bina_proje!.toplam_yil).toBeGreaterThan(sonra);
    expect(s.sehir.bina_proje!.toplam_yil).toBeLessThanOrEqual(4 + 2 + 25);
  });

  it("hayır binasında yapıma destek (hızlandır) şöhret kazandırır; kral/ticari binada ve yavaşlatmada kazandırmaz", async () => {
    const s = await kur();
    s.sehir.bina_proje = { id: "cesme", hedef_seviye: 1, baslangic_yili: s.yil, toplam_yil: 16, plan_yil: 4, son_yil: 2, gecen_yil: 5 };
    s.un = 50;
    const onizleme = (await sehirGetir(s.id)).mudahale.secenekler.map((x) => x.bina_sohret);
    expect(onizleme).toEqual([...S.HAYIR_SOHRET]);
    await sehirBinaMudahale(s.id, "hizlandir", 2);
    expect(s.un).toBe(50 + S.HAYIR_SOHRET[1]);
    s.sehir.mudahale_yili = -9999;
    s.sehir.bina_proje!.sonraki_mudahale_yili = -9999;
    await sehirBinaMudahale(s.id, "yavaslat", 1);
    expect(s.un).toBe(50 + S.HAYIR_SOHRET[1]); // yavaşlatmak şöhret vermez
    s.sehir.mudahale_yili = -9999;
    s.sehir.saray_nufuzu = 50;
    s.sehir.bina_proje = { id: "han", hedef_seviye: 1, baslangic_yili: s.yil, toplam_yil: 16, plan_yil: 4, son_yil: 2, gecen_yil: 5 };
    expect((await sehirGetir(s.id)).mudahale.secenekler.every((x) => x.bina_sohret === 0)).toBe(true);
    await sehirBinaMudahale(s.id, "hizlandir", 1);
    expect(s.un).toBe(50 + S.HAYIR_SOHRET[1]);
  });

  it("aşamalar: bina planlama → temel → inşaat → tamamlama; yasa teklif → görüşme → oylama (süreleri kendi aralığında)", async () => {
    const { projeAsamasi, gundemAsamasi } = await import("../src/game/sehir");
    const s = await kur();
    // plan 3, yapım 10 (temel 3 + inşaat 7), tamamlama 2 → toplam 15
    s.sehir.bina_proje = { id: "cesme", hedef_seviye: 1, baslangic_yili: s.yil, toplam_yil: 15, plan_yil: 3, son_yil: 2, gecen_yil: 0 };
    const bina = [0, 2, 3, 5, 6, 12, 13, 14].map((g) => { s.sehir.bina_proje!.gecen_yil = g; return projeAsamasi(s); });
    expect(bina).toEqual([1, 1, 2, 2, 3, 3, 4, 4]);
    // yapım uzayınca (savaş vb.) yalnız İnşaat uzar; planlama ve tamamlama aynı kalır
    s.sehir.bina_proje.toplam_yil = 18;
    s.sehir.bina_proje.gecen_yil = 14;
    expect(projeAsamasi(s)).toBe(3);
    s.sehir.bina_proje.gecen_yil = 16;
    expect(projeAsamasi(s)).toBe(4);
    // teklif 2 yıl, görüşme 1 yıl, 1 yıl oylama
    s.sehir.gundem = { tur: "yasa", id: "pazar_vergisi", sans: 50, geldi_yili: s.yil, karar_yili: s.yil + 4, teklif_yil: 2, gorusme_yil: 1 };
    const yasa = [0, 1, 2, 3].map((k) => { s.yil += k === 0 ? 0 : 1; return gundemAsamasi(s); });
    expect(yasa).toEqual([1, 1, 2, 3]);
    // eski kayıt (aşama alanı yok): süreye oranla
    s.yil -= 3;
    s.sehir.gundem = { tur: "yasa", id: "pazar_vergisi", sans: 50, geldi_yili: s.yil, karar_yili: s.yil + 4 };
    const eski = [0, 1, 2, 3].map((k) => { s.yil += k === 0 ? 0 : 1; return gundemAsamasi(s); });
    expect(eski).toEqual([1, 2, 2, 3]);
    expect((await sehirGetir(s.id)).gundem?.asama).toBeDefined();
  });

  it("yeni gündem: karar yılı = teklif + görüşme + 1 yıl oylama (5–6 yıl)", async () => {
    const { gundemOlustur } = await import("../src/game/sehir");
    for (let i = 0; i < 100; i++) {
      const g = gundemOlustur("yasa", "pazar_vergisi", 1500);
      expect(g.teklif_yil).toBe(1);
      expect(g.gorusme_yil).toBeGreaterThanOrEqual(3);
      expect(g.gorusme_yil).toBeLessThanOrEqual(4);
      expect(g.karar_yili - g.geldi_yili).toBe(g.teklif_yil! + g.gorusme_yil! + 1);
    }
  });

  it("nüfuz aşınması kademeli: ≤50 → −1, >50 → −2, >75 → −3", async () => {
    const { nufuzAsinmaMiktari } = await import("../src/game/sehir");
    expect([0, 10, 50].map(nufuzAsinmaMiktari)).toEqual([1, 1, 1]);
    expect([51, 75].map(nufuzAsinmaMiktari)).toEqual([2, 2]);
    expect([76, 100].map(nufuzAsinmaMiktari)).toEqual([3, 3]);
    const s = await kur();
    s.sehir.saray_nufuzu = 80;
    s.rutbe_seviye = 1; // yıllık meslek nüfuzu +0,5
    s.yil += 1;
    sehirYillikUygula(s, 1);
    expect(s.sehir.saray_nufuzu).toBe(77.5);
  });

  it("şehir 'gider' etkisi yaşam giderinin yanında kirayı da değiştirir; bütçe şeridi etkiyi gösterir", async () => {
    const s = await kur("Asker");
    s.konut_id = "sicak_ocak";
    const { giderKalemleriHesapla } = await import("../src/game/stateManager");
    const bos = giderKalemleriHesapla(s);
    expect(bos.konut).toBeGreaterThan(0);
    s.sehir.binalar = [{ id: "han", seviye: 1 }]; // gider herkes −6
    sehirEtiketleriniSenkronla(s);
    const han = giderKalemleriHesapla(s);
    expect(han.konut / bos.konut).toBeCloseTo(0.94, 2);
    expect(han.yasam / bos.yasam).toBeCloseTo(0.94, 2);
    const f = await eng.finansGetir(s.id);
    expect(f.kalemler?.sehir?.some((x) => x.kanal === "gider" && x.yuzde === -6)).toBe(true);
  });

  it("bağış tutarı: ardışık 3 yıl Kazanç >15 ×1,05, >25 ×1,10, >35…80 her biri ×1,15, >100/150/200 eşiklerinde her biri ×1,35; bir yıl düşünce sıfırlanır; eşik enflasyonla ölçeklenir", async () => {
    const { bagisKazancSerisiGuncelle, bagisKazancCarpani } = await import("../src/game/sehir");
    expect(S.BAGIS_KAZANC_KADEMELERI.map((k) => k.esik)).toEqual([15, 25, 35, 45, 55, 65, 80, 100, 150, 200]);
    expect(S.BAGIS_KAZANC_KADEMELERI.map((k) => k.carpan)).toEqual([1.05, 1.1, 1.15, 1.15, 1.15, 1.15, 1.15, 1.35, 1.35, 1.35]);
    const s = await kur();
    s.sehir.gundem = null;
    const tutar = async () => (await yonetimDurumGetir(s.id)).yonetici.bagisKademeleri[0];
    const taban = await tutar();
    bagisKazancSerisiGuncelle(s, 20, 1);
    expect(bagisKazancCarpani(s)).toBe(1); // tek yıl yetmez
    bagisKazancSerisiGuncelle(s, 20, 1);
    expect(bagisKazancCarpani(s)).toBe(1); // iki yıl da yetmez
    bagisKazancSerisiGuncelle(s, 20, 1);
    expect(bagisKazancCarpani(s)).toBeCloseTo(1.05, 5); // 3. yıl: 15'i geçti
    expect(await tutar()).toBeCloseTo(taban * 1.05, 0);
    bagisKazancSerisiGuncelle(s, 30, 1, 3);
    expect(bagisKazancCarpani(s)).toBeCloseTo(1.05 * 1.1, 5); // 15 ve 25
    bagisKazancSerisiGuncelle(s, 90, 1, 3);
    expect(bagisKazancCarpani(s)).toBeCloseTo(1.05 * 1.1 * 1.15 ** 5, 5); // 15…80 hepsi (100 değil)
    bagisKazancSerisiGuncelle(s, 120, 1, 3);
    expect(bagisKazancCarpani(s)).toBeCloseTo(1.05 * 1.1 * 1.15 ** 5 * 1.35, 5); // + 100
    bagisKazancSerisiGuncelle(s, 500, 1, 3);
    expect(bagisKazancCarpani(s)).toBeCloseTo(1.05 * 1.1 * 1.15 ** 5 * 1.35 ** 3, 5); // hepsi
    bagisKazancSerisiGuncelle(s, 5, 1); // düştü → sıfırlanır
    expect(bagisKazancCarpani(s)).toBe(1);
    // enflasyon 2 ise ilk eşik 30'a çıkar: 25 artık yetmez
    bagisKazancSerisiGuncelle(s, 25, 2, 3);
    expect(bagisKazancCarpani(s)).toBe(1);
    bagisKazancSerisiGuncelle(s, 35, 2, 3); // 35 > 30
    expect(bagisKazancCarpani(s)).toBeCloseTo(1.05, 5);
  });

  it("gündem yoksa hata verir; geçersiz eylem reddedilir", async () => {
    const s = await kur();
    await expect(sehirPolitikaMudahale(s.id, "destekle", 1)).rejects.toThrow("oylanan");
    gundemKoy(s, 50);
    await expect(sehirPolitikaMudahale(s.id, "ilerle" as never, 1)).rejects.toThrow();
  });

  it("sehirGetir: şans yalnız görüşme aşamasından itibaren görünür; yalnız o aşamada kulis; bina tahmini bitiş yılı", async () => {
    const s = await kur();
    s.sehir.politikalar = [{ id: "lonca_ayricaligi", baslangic_yili: s.yil }];
    s.sehir.bina_proje = { id: "mahkeme", hedef_seviye: 1, baslangic_yili: s.yil, toplam_yil: 16, plan_yil: 4, son_yil: 2, gecen_yil: 0 };
    s.rutbe_seviye = 3;
    gundemKoy(s, 50, (x) => x.yil); // Teklif aşaması
    const t = await sehirGetir(s.id);
    expect(t.gundem!.asama).toBe(1);
    expect(t.gundem!.sans).toBeNull();
    expect(t.gundem!.sans_etiketi).toBeNull();
    expect(t.mudahale.kilit_politika).toBe("asama");
    expect(t.mudahale.kilit_bina).toBe("asama"); // planlama aşamasında baskı yok
    expect(t.mudahale.secenekler.every((x) => x.politika === null)).toBe(true);
    gundemKoy(s, 50); // Görüşme aşaması
    s.sehir.bina_proje.gecen_yil = 5; // Temel
    const g = await sehirGetir(s.id);
    expect(g.politikalar.length).toBe(1);
    expect(g.bina_proje!.tahmini_kalan[0]).toBeLessThan(g.bina_proje!.tahmini_kalan[1]);
    expect(g.bina_proje!.tahmini_bitis).toEqual([s.yil + g.bina_proje!.tahmini_kalan[0], s.yil + g.bina_proje!.tahmini_kalan[1]]);
    expect(g.gundem!.sans).toBe(50);
    expect(g.gundem!.sans_etiketi).toBe("orta");
    expect(g.mudahale.kilit_politika).toBeNull();
    expect(g.mudahale.kilit_bina).toBeNull();
    expect(g.mudahale.secenekler.length).toBe(2);
    expect(g.mudahale).not.toHaveProperty("kademeler");
    expect(g.mudahale.secenekler[1].bedel_politika).toBeGreaterThan(g.mudahale.secenekler[0].bedel_politika);
  });

  it("olay etkisi alanları: saray_nufuzu_artis, bina_sure, politika_sans (aynen uygulanır)", async () => {
    const s = await kur();
    s.sehir.saray_nufuzu = 10; // verim ×1,1
    s.sehir.bina_proje = { id: "mahkeme", hedef_seviye: 1, baslangic_yili: s.yil, toplam_yil: 16, plan_yil: 4, son_yil: 2, gecen_yil: 0 };
    gundemKoy(s, 50);
    sehirOlayEtkisiUygula(s, { saray_nufuzu_artis: 7, bina_sure: -2, politika_sans: 9 });
    expect(s.sehir.saray_nufuzu).toBe(17);
    expect(s.sehir.bina_proje!.toplam_yil).toBe(14);
    expect(s.sehir.gundem!.sans).toBe(59); // olay sayısı aynen
    sehirOlayEtkisiUygula(s, {}); // alan yoksa dokunmaz
    expect(s.sehir.saray_nufuzu).toBe(17);
    // nüfuz yüksek olsa da etki büyümez
    s.sehir.saray_nufuzu = 100;
    s.sehir.gundem!.sans = 30;
    sehirOlayEtkisiUygula(s, { politika_sans: 4 });
    expect(s.sehir.gundem!.sans).toBe(34);
  });

  it("öneri hakkı: nüfuz eşiği 40 (rütbe şartı yok), yılda bir; yasa önerisi gündeme taşır ve nüfuz harcar", async () => {
    const s = await kur();
    s.sehir.saray_nufuzu = 39;
    expect(oneriKilidi(s, true)).toBe("nufuz");
    s.sehir.saray_nufuzu = 40;
    expect(oneriKilidi(s, true)).toBeNull();
    s.rutbe_seviye = 1; // rütbe şartı yok
    expect(oneriKilidi(s, true)).toBeNull();
    const g = await sehirGetir(s.id);
    expect(g.oneri.kilit_yasa).toBeNull();
    expect(g.oneri.yasa_adaylari.length).toBeGreaterThan(5);
    expect(g.oneri.yasa_adaylari.every((a) => a.tur === "yasa")).toBe(true);
    await sehirYasaOner(s.id, "lonca_ayricaligi");
    expect(s.sehir.gundem?.id).toBe("lonca_ayricaligi");
    expect(s.sehir.gundem?.tur).toBe("yasa");
    expect(s.sehir.gundem!.sans).toBeGreaterThanOrEqual(36);
    expect(s.sehir.gundem!.sans).toBeLessThanOrEqual(51);
    expect(s.sehir.saray_nufuzu).toBe(40 - 20);
    expect(s.etiketler).toContain("sehir_gundem");
    await expect(sehirYasaOner(s.id, "yol_parasi")).rejects.toThrow();
  });

  it("öneri: yürürlükteki yasanın kaldırma teklifi; geçersiz yasa reddedilir; yasa dolu ise yalnız kaldırma adayı", async () => {
    const s = await kur();
    s.sehir.politikalar = [
      { id: "lonca_ayricaligi", baslangic_yili: s.yil },
      { id: "yol_parasi", baslangic_yili: s.yil },
      { id: "can_yasagi", baslangic_yili: s.yil },
      { id: "kutsal_gun", baslangic_yili: s.yil },
    ];
    expect(yasaAdaylari(s).every((a) => a.tur === "kaldirma")).toBe(true);
    await expect(sehirYasaOner(s.id, "sapka_zorunlulugu")).rejects.toThrow("önerilemez");
    await sehirYasaOner(s.id, "yol_parasi");
    expect(s.sehir.gundem?.tur).toBe("kaldirma");
    expect(s.sehir.gundem!.sans).toBeGreaterThanOrEqual(36);
    expect(s.sehir.gundem!.sans).toBeLessThanOrEqual(51);
  });

  it("bina önerisi: eşik 50, bedel 30, yeni bina ya da seviye 2 yükseltmesi; inşaat başlar, nüfuz harcanır", async () => {
    const s = await kur();
    s.sehir.saray_nufuzu = 49;
    expect(oneriKilidi(s, false)).toBe("nufuz");
    s.sehir.saray_nufuzu = 50;
    s.sehir.binalar = [{ id: "hamam", seviye: 1 }];
    expect(binaAdaylari(s).some((a) => a.id === "hamam" && a.tur === "yukselt")).toBe(true);
    await sehirBinaOner(s.id, "hamam");
    expect(s.sehir.bina_proje?.id).toBe("hamam");
    expect(s.sehir.bina_proje?.hedef_seviye).toBe(2);
    expect(s.sehir.saray_nufuzu).toBe(20); // 50 − 30
    s.sehir.mudahale_yili = -9999;
    s.sehir.saray_nufuzu = 50;
    await expect(sehirBinaOner(s.id, "mahkeme")).rejects.toThrow("inşaat");
    s.sehir.bina_proje = null;
    await sehirBinaOner(s.id, "mahkeme");
    expect(s.sehir.bina_proje?.hedef_seviye).toBe(1);
  });

  it("kral öğeleri oyuncunun önerisi olamaz: aday listesinde yok, sunucu reddeder; rastgele gündem yine seçebilir; kaldırma teklifi serbest", async () => {
    const s = await kur();
    s.sehir.saray_nufuzu = 100;
    s.bolge = "Fransa";
    const kralId = POLITIKALAR.filter((p) => p.kral).map((p) => p.id);
    const adaylar = yasaAdaylari(s).map((a) => a.id);
    for (const id of kralId) expect(adaylar, id).not.toContain(id);
    expect(adaylar).toContain("lonca_ayricaligi");
    await expect(sehirYasaOner(s.id, "fr_gabelle")).rejects.toThrow("önerilemez");
    await expect(sehirYasaOner(s.id, "pazar_vergisi")).rejects.toThrow("önerilemez");
    // görünümdeki öneri listesi de aynı kaynaktan
    s.rutbe_seviye = 3;
    const g = await sehirGetir(s.id);
    for (const id of kralId) expect(g.oneri.yasa_adaylari.map((a) => a.id), id).not.toContain(id);
    // yapılar: yeni ve yükseltme adaylarında kral binası yok
    s.sehir.binalar = [{ id: "sur_kulesi", seviye: 1 }];
    const bina = binaAdaylari(s);
    for (const id of ["sur_kulesi", "karakol", "baca"]) expect(bina.map((a) => a.id), id).not.toContain(id);
    await expect(sehirBinaOner(s.id, "sur_kulesi")).rejects.toThrow("önerilemez");
    // yürürlükteki kral yasası kaldırma adayıdır
    s.sehir.politikalar = [{ id: "fr_gabelle", baslangic_yili: s.yil }];
    expect(yasaAdaylari(s).some((a) => a.id === "fr_gabelle" && a.tur === "kaldirma")).toBe(true);
    // rastgele gündem (kral önerisi) kral yasayı seçebilir
    s.sehir.politikalar = [];
    s.sehir.gundem = null;
    s.sehir.sonraki_politika_yili = s.yil;
    const kralHavuzu = politikaHavuzu(s.cag, s.bolge).filter((p) => p.kral);
    expect(kralHavuzu.length).toBeGreaterThan(0);
    vi.spyOn(Math, "random").mockReturnValue(0.999999);
    s.yil += 1;
    sehirYillikUygula(s, 1);
    const havuz = politikaHavuzu(s.cag, s.bolge);
    expect(s.sehir.gundem?.id).toBe(havuz[havuz.length - 1].id);
  });

  it("görünüm rütbe adını taşır (TR kaynak, EN katalogdan çevrilir)", async () => {
    const s = await kur("Asker");
    s.rutbe = "Yüzbaşı";
    expect((await sehirGetir(s.id)).rutbe_adi).toBe("Yüzbaşı");
    s.dil = "en";
    expect((await sehirGetir(s.id)).rutbe_adi).toBe("Captain");
  });

  it("meslek rütbesi yıllık ek nüfuz verir: rütbe 1..5 → 0,5/1/1,5/2/2,5 (aşınma −1 ayrı)", async () => {
    for (const meslek of ["Asker", "Tüccar", "Din Adamı", "Zanaatkâr"] as const) {
      const m = await kur(meslek);
      [1, 2, 3, 4, 5].forEach((r, i) => {
        m.rutbe_seviye = r;
        expect(meslekGucuNufuzu(m), `${meslek} rütbe ${r}`).toBe((i + 1) * 0.5);
      });
    }
    const t = await kur("Tüccar");
    // yıllık: aşınma −1 + ek nüfuz (rütbe 3 → +1,5 → net +0,5)
    t.rutbe_seviye = 3;
    t.sehir.saray_nufuzu = 10;
    sehirYillikUygula(t, 1);
    expect(t.sehir.saray_nufuzu).toBe(10.5);
    expect((await sehirGetir(t.id)).saray_nufuzu).toBe(10.5); // ekranda tek ondalık
  });

  it("saraydan istek zamanlayıcısı: zamanı gelince etiket açılır (rütbe ≥2); cevaplanınca kapanır ve yeniden kurulur", async () => {
    const s = await kur();
    s.rutbe_seviye = 2;
    s.sehir.sonraki_saray_istegi_yili = s.yil + 3;
    sehirEtiketleriniSenkronla(s);
    expect(s.etiketler).not.toContain("sehir_saray_istegi");
    s.sehir.sonraki_saray_istegi_yili = s.yil;
    sehirEtiketleriniSenkronla(s);
    expect(s.etiketler).toContain("sehir_saray_istegi");
    s.rutbe_seviye = 1;
    sehirEtiketleriniSenkronla(s);
    expect(s.etiketler).not.toContain("sehir_saray_istegi");
    s.rutbe_seviye = 2;
    sarayIstegiTamamlandi(s);
    expect(s.etiketler).not.toContain("sehir_saray_istegi");
    expect(s.sehir.sonraki_saray_istegi_yili! - s.yil).toBeGreaterThanOrEqual(6);
    expect(s.sehir.sonraki_saray_istegi_yili! - s.yil).toBeLessThanOrEqual(10);
  });
});

describe("şehir olayları (§55)", async () => {
  const { OLAY_SEHIR } = await import("../src/data/olaylar/sehirOlaylari");
  const { OLAYLAR_SEHIR_EN } = await import("../src/i18n/olaylar/sehirOlaylari.en");
  const { OLAY_BANKASI } = await import("../src/data/olaylar");
  const { olaySec } = await import("../src/game/olaySecici");
  const { sehirEtiketleriniSenkronla } = await import("../src/game/sehir");

  it("her olay bankada, en az bir kapısı var ve kapısı gerçek bir politika/bina/gündem etiketi", () => {
    const geri = new Set(OLAY_BANKASI.map((o) => o.id));
    for (const o of OLAY_SEHIR) {
      expect(geri.has(o.id), o.id).toBe(true);
      expect(o.gerekliEtiketler?.length, o.id).toBeGreaterThan(0);
      for (const tag of o.gerekliEtiketler ?? []) {
        if (tag.startsWith("politika:")) {
          const p = politikaGetir(tag.slice(9));
          expect(p, `${o.id} ${tag}`).toBeTruthy();
          if (o.cag) expect(p!.cag, o.id).toBe(o.cag);
        } else if (tag.startsWith("bina:")) {
          const b = binaGetir(tag.slice(5));
          expect(b, `${o.id} ${tag}`).toBeTruthy();
          if (o.cag) expect(b!.cag, o.id).toBe(o.cag);
        } else {
          expect(["sehir_gundem", "sehir_insaat", "sehir_saray_istegi"], `${o.id} ${tag}`).toContain(tag);
        }
      }
    }
  });

  it("her politika ve her bina (ortak çekirdek) için en az bir olay var", () => {
    const kapilar = new Set(OLAY_SEHIR.flatMap((o) => o.gerekliEtiketler ?? []));
    for (const p of POLITIKALAR.filter((x) => !x.ulke)) expect(kapilar.has(`politika:${p.id}`), p.id).toBe(true);
    for (const b of BINALAR) expect(kapilar.has(`bina:${b.id}`), b.id).toBe(true);
  });

  it("İngilizce ayna: her olay için başlık/metin ve şık sayısı kaynakla birebir", () => {
    for (const o of OLAY_SEHIR) {
      const en = OLAYLAR_SEHIR_EN[o.id];
      expect(en, o.id).toBeTruthy();
      expect(en.secenekler?.length, o.id).toBe(o.secenekler.length);
    }
  });

  it("şık dengesi: komik/absürt ağırlık, yasa dışı şıkta suc_sinifi ve açık pozitif suc_artis yok", () => {
    for (const o of OLAY_SEHIR) {
      expect(o.ton).toBe("hafif");
      for (const s of o.secenekler) {
        expect(s.basariliSonuc.mesaj && s.basarisizSonuc.mesaj, o.id).toBeTruthy();
        expect(s.basariliSonuc.suc_artis ?? 0, o.id).toBeLessThanOrEqual(0);
        if (s.basariliSonuc.suc_sinifi) expect(s.basarisizSonuc.suc_sinifi, `${o.id}: ${s.metin}`).toBeTruthy();
        expect(s.baseBasariSansi, o.id).toBeLessThan(100);
      }
    }
  });

  it("etiket senkronu: politika/bina/gündem/inşaat kapıları yazılır ve kalkınca silinir", () => {
    const st = oyun();
    st.sehir.politikalar = [{ id: "lonca_ayricaligi", baslangic_yili: st.yil }];
    st.sehir.binalar = [{ id: "mahkeme", seviye: 2 }];
    st.sehir.gundem = { tur: "yasa", id: "yol_parasi", sans: 50, geldi_yili: st.yil, karar_yili: st.yil + 3 };
    st.sehir.bina_proje = { id: "han", hedef_seviye: 1, baslangic_yili: st.yil, toplam_yil: 8, gecen_yil: 0 };
    sehirEtiketleriniSenkronla(st);
    for (const t of ["politika:lonca_ayricaligi", "bina:mahkeme:2", "bina:mahkeme", "sehir_gundem", "sehir_insaat"]) expect(st.etiketler).toContain(t);
    st.sehir.gundem = null;
    st.sehir.bina_proje = null;
    st.sehir.politikalar = [];
    sehirEtiketleriniSenkronla(st);
    for (const t of ["politika:lonca_ayricaligi", "sehir_gundem", "sehir_insaat"]) expect(st.etiketler).not.toContain(t);
  });

  it("olaySec: politikası olan oyuncuya şehir olayı çıkabilir; politikası yokken o olay çıkmaz", () => {
    const st = oyun();
    mesleğiSec(st, "Zanaatkâr");
    st.yas = 30;
    st.sehir.politikalar = [{ id: "lonca_ayricaligi", baslangic_yili: st.yil }];
    st.sehir.binalar = [];
    sehirEtiketleriniSenkronla(st);
    let goruldu = false;
    for (let i = 0; i < 4000 && !goruldu; i++) goruldu = olaySec(st).olay.id === "sehir_lonca_muhru";
    expect(goruldu).toBe(true);
    st.sehir.politikalar = [];
    sehirEtiketleriniSenkronla(st);
    for (let i = 0; i < 1500; i++) expect(olaySec(st).olay.id).not.toBe("sehir_lonca_muhru");
  });
});

describe("şehir kataloğu İngilizce aynası", () => {
  it("her politika/bina adı ve açıklaması İngilizce çevrilmiştir", () => {
    const eksik: string[] = [];
    for (const t of [...POLITIKALAR, ...BINALAR]) {
      for (const metin of [t.ad, t.aciklama]) {
        if (K("en", metin) === metin) eksik.push(metin);
      }
    }
    expect(eksik).toEqual([]);
  });
  it("Türkçe ülke-ad varyantlarının çevirisi var (yabancı terimler aynen kalabilir)", () => {
    const yerel = ["Ahi Ayrıcalığı", "Lazaret Düzeni", "Karantina Nizamnamesi", "Nizamiye Mahkemesi", "Su Nezareti Şebekesi"];
    for (const ad of yerel) expect(K("en", ad), ad).not.toBe(ad);
  });
});

describe("saraydan istek olayları", async () => {
  const { OLAY_SEHIR } = await import("../src/data/olaylar/sehirOlaylari");
  const { OLAYLAR_SEHIR_EN } = await import("../src/i18n/olaylar/sehirOlaylari.en");
  const istekler = OLAY_SEHIR.filter((o) => o.id.startsWith("sehir_istek_"));

  it("16 istek (çağ başına 8): kapı sehir_saray_istegi, rütbe ≥2, EN ayna tam", () => {
    expect(istekler.length).toBe(16);
    expect(istekler.filter((o) => o.cag === "Orta Çağ").length).toBe(8);
    expect(istekler.filter((o) => o.cag === "Sanayi Devrimi").length).toBe(8);
    for (const o of istekler) {
      expect(o.gerekliEtiketler, o.id).toEqual(["sehir_saray_istegi"]);
      expect(o.minRutbeSeviye, o.id).toBe(2);
      expect(OLAYLAR_SEHIR_EN[o.id], o.id).toBeTruthy();
      expect(OLAYLAR_SEHIR_EN[o.id].secenekler?.length, o.id).toBe(o.secenekler.length);
    }
  });

  it("her istekte 3 şık: kabul (ahlak/para/şöhret bedeli + nüfuz artışı), pazarlık, ret (nüfuz kaybı)", () => {
    for (const o of istekler) {
      expect(o.secenekler.length, o.id).toBe(3);
      const [kabul, pazarlik, ret] = o.secenekler;
      const bedel = (e: { ahlak?: number; para?: number; un?: number }) => (e.ahlak ?? 0) < 0 || (e.para ?? 0) < 0 || (e.un ?? 0) < 0;
      expect(kabul.basariliSonuc.saray_nufuzu_artis ?? 0, o.id).toBeGreaterThanOrEqual(13);
      expect(kabul.basariliSonuc.saray_nufuzu_artis ?? 0, o.id).toBeLessThanOrEqual(18);
      expect(bedel(kabul.basariliSonuc), o.id).toBe(true);
      expect(pazarlik.basariliSonuc.saray_nufuzu_artis ?? 0, o.id).toBeGreaterThanOrEqual(6);
      expect(pazarlik.basariliSonuc.saray_nufuzu_artis ?? 0, o.id).toBeLessThanOrEqual(9);
      // Ret şıkkı nüfuzu düşürür; tek bilinçli istisna: "Krala zarı bırakmayı öner" (%35 şansla +2, nadir akıllı ret).
      expect(ret.basariliSonuc.saray_nufuzu_artis ?? 0, o.id).toBeLessThanOrEqual(o.id === "sehir_istek_borc" ? 2 : 0);
      expect(ret.basarisizSonuc.saray_nufuzu_artis ?? 0, o.id).toBeLessThan(0);
      for (const sec of o.secenekler) {
        for (const sonuc of [sec.basariliSonuc, sec.basarisizSonuc]) expect(Math.abs(sonuc.para ?? 0), o.id).toBeLessThanOrEqual(12);
        expect(sec.basariliSonuc.suc_artis ?? 0, o.id).toBeLessThanOrEqual(0);
        if (sec.basariliSonuc.suc_sinifi) expect(sec.basarisizSonuc.suc_sinifi, o.id).toBeTruthy();
      }
    }
  });
});

describe("şehir olayları kapsamı", () => {
  const kapilar = (o: { gerekliEtiketler?: string[] }) => o.gerekliEtiketler ?? [];
  it("her politika için en az 1, her bina için en az 2 olay; kapılar gerçek id'lere bağlı", async () => {
    const { OLAY_SEHIR } = await import("../src/data/olaylar/sehirOlaylari");
    const { OLAYLAR_SEHIR_EN } = await import("../src/i18n/olaylar/sehirOlaylari.en");
    for (const p of POLITIKALAR) {
      const n = OLAY_SEHIR.filter((o) => kapilar(o).includes(`politika:${p.id}`)).length;
      expect(n, p.id).toBeGreaterThanOrEqual(1);
    }
    for (const b of BINALAR) {
      const n = OLAY_SEHIR.filter((o) => kapilar(o).includes(`bina:${b.id}`)).length;
      expect(n, b.id).toBeGreaterThanOrEqual(2);
    }
    const gecerli = new Set<string>([
      ...POLITIKALAR.map((p) => `politika:${p.id}`),
      ...BINALAR.map((b) => `bina:${b.id}`),
      "sehir_gundem",
      "sehir_insaat",
      "sehir_saray_istegi",
    ]);
    for (const o of OLAY_SEHIR) {
      for (const e of kapilar(o)) expect(gecerli.has(e), `${o.id} → ${e}`).toBe(true);
      expect(OLAYLAR_SEHIR_EN[o.id], o.id).toBeTruthy();
      expect(new Set(OLAY_SEHIR.map((x) => x.id)).size).toBe(OLAY_SEHIR.length);
    }
    expect(OLAY_SEHIR.length).toBeGreaterThanOrEqual(110);
  });
  it("ülkeye özgü politika olayı yalnız o çağda çıkar (cag ayarlı)", async () => {
    const { OLAY_SEHIR } = await import("../src/data/olaylar/sehirOlaylari");
    for (const p of POLITIKALAR.filter((x) => x.ulke)) {
      const olay = OLAY_SEHIR.find((o) => kapilar(o).includes(`politika:${p.id}`))!;
      expect(olay.cag, p.id).toBe(p.cag);
    }
  });
});
