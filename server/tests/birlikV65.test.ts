import { afterEach, describe, expect, it, vi } from "vitest";
import { createCharacter, mesleğiSec, isletmeBaglami, dunyaFinansEtkileri } from "../src/game/stateManager";
import { birlikAl, birlikHesapla } from "../src/game/birlik";
import { gucHesapla } from "../src/game/birlik";
import { savasYiliCoz, kayipUygula, barisCatismaCoz, barisCatismaKur, savasBaslat, savasiBitir, seferberlikUygula, sohretSonucuUygula, hazirlikCek, zaferSerisiIsle, saglikBedeliUygula } from "../src/game/birlikYil";
import { TAHMIN_ARALIGI_TABAN } from "../src/game/subay";
import { SAVAS_ZAR_YUZDE, gorevErOrani, ZAFER_SERISI_CARPANI, barisTurAgirligi, IKMAL_TANIMLARI, SAVAS_BOZGUN_FIRARI, SAVAS_ZAFER_EKSTRA, SAVAS_SONRA_KAYBI, SUVARI_GOREV_GELIRI } from "../src/data/birlik";
import { KISLA_BAKIM, KISLA_BAKIM_KAPASITE_ER_BASI, KISLA_ER_LIMITI, SOHRET_SONUCU, GOREV_DONEM_CARPANI, SAVAS_ER_BASI_CARPANI, MORAL_KITLIK_YILLIK, MORAL_BOLLUK_YILLIK } from "../src/data/birlik";
import { ogretileriTamamla } from "./_ogreti";
import type { CharacterState } from "../src/types";

afterEach(() => vi.restoreAllMocks());

function asker(): CharacterState {
  const s = createCharacter("Orta Çağ", "Fransa", "kasaba");
  s.yas = 35;
  mesleğiSec(s, "Asker");
  s.ulke.savasta = false;
  s.sehir.politikalar = []; s.sehir.binalar = []; // rastgele şehir etkisi kesin sayıları kaydırmasın (§55)
  s.para = 1000;
  s.un = 50;
  s.saglik = 100;
  ogretileriTamamla(s);
  return s;
}
const bg = (s: CharacterState) => isletmeBaglami(s);

describe("v65 kışla bakımı ve sonuca göre şöhret", () => {
  it("kışla kapasiteleri 40/80/140/220/400; bakım = kapasite × 0,12 = 4,8/9,6/16,8/26,4/48 (her kademede kapasitedeki er başı 0,12), ordu sayısından bağımsız", () => {
    expect(KISLA_ER_LIMITI).toEqual([40, 80, 140, 220, 400]);
    expect(KISLA_BAKIM_KAPASITE_ER_BASI).toBe(0.12);
    expect(KISLA_BAKIM).toEqual([4.8, 9.6, 16.8, 26.4, 48]);
    KISLA_BAKIM.forEach((x, i) => expect(x / KISLA_ER_LIMITI[i]).toBeCloseTo(0.12, 8));
    const bakim = (kademe: number, er: number) => {
      const s = asker();
      s.isletme!.yatirimlar.kisla = kademe;
      s.meslek_musteri = er;
      return birlikHesapla(s, bg(s)).kislaBakim / bg(s).giderEnflasyon;
    };
    expect(bakim(2, 20)).toBeCloseTo(16.8, 6);
    expect(bakim(2, 140)).toBeCloseTo(16.8, 6); // er sayısı değişse de aynı
    expect(bakim(4, 100)).toBeCloseTo(48, 6);
  });

  it("şöhret aralıkları: haydut < sınır < savaş; yenilgi zaferden az değil (savaşta daha ağır)", () => {
    expect(SOHRET_SONUCU.haydut.zafer[1]).toBeLessThan(SOHRET_SONUCU.sinir.zafer[1]);
    expect(SOHRET_SONUCU.sinir.zafer[1]).toBeLessThan(SOHRET_SONUCU.savas.zafer[1]);
    expect(SOHRET_SONUCU.savas.zafer).toEqual([6.5, 8]);
    expect(SOHRET_SONUCU.savas.yenilgi[1]).toBeGreaterThan(SOHRET_SONUCU.sinir.yenilgi[1]);
    const s = asker();
    expect(sohretSonucuUygula(s, "savas", true, 1)).toBe(8);
    expect(s.un).toBe(58);
    for (let i = 0; i < 50; i++) {
      s.un = 50;
      const d = sohretSonucuUygula(s, "savas", true, 0.5);
      expect([7, 8]).toContain(d); // 7,25 → 7 ya da 8
    }
    s.un = 50;
    expect(sohretSonucuUygula(s, "savas", false, 1)).toBe(-5);
    expect(s.un).toBe(45);
    s.un = 1;
    sohretSonucuUygula(s, "savas", false, 1);
    expect(s.un).toBe(0); // alt sınır 0
  });

  it("çatışma: zafer şöhret kazandırır, yenilgi götürür; baskın ekstra; sonuç ekranına yansır", () => {
    const sonuc = (zafer: boolean, baskin: boolean, tur: "haydut" | "sinir") => {
      const s = asker();
      s.meslek_musteri = 100;
      const b = birlikAl(s);
      b.catisma_bekleyen = { yil: s.yil, tur, baskin, dusmanTur: "karma", dusmanGuc: zafer ? 1 : 100000 };
      vi.spyOn(Math, "random").mockReturnValue(0.99);
      const r = barisCatismaCoz(s, b, bg(s), "savunma");
      vi.restoreAllMocks();
      return { r, fark: r.sohret ?? 0 }; // (ilk haydut zaferindeki madalya şöhreti ayrıdır)
    };
    for (const tur of ["haydut", "sinir"] as const) {
      const z = sonuc(true, false, tur);
      const y = sonuc(false, false, tur);
      expect(z.r.zafer).toBe(true);
      expect(y.r.zafer).toBe(false);
      expect(z.fark).toBeGreaterThanOrEqual(0);
      expect(y.fark).toBeLessThanOrEqual(0);
    }
    const bz = sonuc(true, true, "sinir");
    const bn = sonuc(true, false, "sinir");
    expect(bz.fark).toBeGreaterThan(bn.fark - 0.5);
    expect(sonuc(false, true, "sinir").fark).toBeLessThan(sonuc(false, false, "sinir").fark + 0.5);
  });

  it("büyük savaş sonu: zafer şöhret kazandırır, yenilgi götürür", () => {
    for (const zafer of [true, false]) {
      const s = asker();
      s.meslek_musteri = 100;
      s.ulke.savasta = true;
      const b = birlikAl(s);
      const sv = savasBaslat(s);
      seferberlikUygula(s, "secme", bg(s));
      sv.sonuc = zafer ? "zafer" : "yenilgi";
      s.ulke.savasta = false;
      savasiBitir(s, b, bg(s), []);
      if (zafer) expect(s.un).toBeGreaterThanOrEqual(56);
      else expect(s.un).toBeLessThanOrEqual(47);
    }
  });

  it("tahmin aralığı ±%6,5, Keşif ile ±%2,5'e kadar iner; zar ±%4", () => {
    expect(TAHMIN_ARALIGI_TABAN).toBe(0.065);
    expect(SAVAS_ZAR_YUZDE).toBe(0.04);
  });

  it("zafer serisi (v90): her tür ayrı; arka arkaya HER zaferde düşman türe göre ×çarpan (haydut 1,04 / sınır 1,075 / savaş 1,12, bileşik), yenilgi sıfırlar", () => {
    const s = asker();
    const b = birlikAl(s);
    expect(hazirlikCek(b, "haydut")).toBe(1);
    zaferSerisiIsle(b, "haydut", true);
    expect(hazirlikCek(b, "haydut")).toBeCloseTo(ZAFER_SERISI_CARPANI.haydut, 9);
    zaferSerisiIsle(b, "haydut", true);
    zaferSerisiIsle(b, "haydut", true);
    expect(b.zafer_serisi!.haydut).toBe(3);
    expect(b.zafer_serisi!.sinir).toBe(0); // türler ayrı
    expect(hazirlikCek(b, "haydut")).toBeCloseTo(Math.pow(ZAFER_SERISI_CARPANI.haydut, 3), 9);
    expect(hazirlikCek(b, "sinir")).toBe(1);
    zaferSerisiIsle(b, "haydut", false); // yenilgi sıfırlar
    expect(b.zafer_serisi!.haydut).toBe(0);
    expect(hazirlikCek(b, "haydut")).toBe(1);
  });

  it("tür ağırlığı güce bağlı (v85): oyun başı haydut ağırlıklı, güç arttıkça sınır payı artar", () => {
    expect(barisTurAgirligi(0).haydut).toBeCloseTo(0.85, 9);
    expect(barisTurAgirligi(100).haydut).toBeCloseTo(0.65, 9);
    expect(barisTurAgirligi(300).haydut).toBeCloseTo(0.4, 9);
    expect(barisTurAgirligi(900).haydut).toBeCloseTo(0.25, 9);
    let onceki = 1;
    for (let g = 0; g <= 800; g += 25) {
      const w = barisTurAgirligi(g);
      expect(w.haydut + w.sinir).toBeCloseTo(1, 9);
      expect(w.haydut).toBeLessThanOrEqual(onceki + 1e-9);
      onceki = w.haydut;
    }
  });

  it("çatışma: seri varsa düşman gerçekten güçlenir ve penceredeki 'hazırlıklı' işareti çıkar; sonuç seriyi günceller", async () => {
    const { catismaKarariDurumu } = await import("../src/game/birlikIslem");
    const s = asker();
    s.meslek_musteri = 100;
    const b = birlikAl(s);
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    b.zafer_serisi = { haydut: 3, sinir: 3, savas: 0 };
    const k = barisCatismaKur(s, b);
    expect(k.hazirlik).toBeGreaterThan(1.12); // seri 3 → en az ×1,04³ ≈ 1,125 (türe göre 1,04 / 1,075)
    expect(catismaKarariDurumu(s, bg(s))!.hazirlikli).toBe(true);
    vi.restoreAllMocks();
    const tur = k.tur;
    b.catisma_bekleyen = { ...k, dusmanGuc: 1 }; // kesin zafer
    barisCatismaCoz(s, b, bg(s), "savunma");
    expect(b.zafer_serisi![tur]).toBe(4);
    b.catisma_bekleyen = { yil: s.yil, tur, baskin: false, dusmanTur: "karma", dusmanGuc: 100000 };
    barisCatismaCoz(s, b, bg(s), "savunma");
    expect(b.zafer_serisi![tur]).toBe(0);
    // seri yokken pencere işaretsiz
    b.catisma_bekleyen = { yil: s.yil, tur, baskin: false, dusmanTur: "karma", dusmanGuc: 10 };
    expect(catismaKarariDurumu(s, bg(s))!.hazirlikli).toBe(false);
  });

  it("görev gelirinde er sayısına bağlı KADEMELİ verim: ilk 200 er ×1, 200'den sonrası ×0,80 (vergi dilimi gibi); 300 → 0,933, 500 → 0,88; gelir ere göre hep artar", () => {
    expect(gorevErOrani(40)).toBe(1);
    expect(gorevErOrani(200)).toBe(1);
    expect(gorevErOrani(300)).toBeCloseTo((200 + 0.8 * 100) / 300, 8);
    expect(gorevErOrani(500)).toBeCloseTo((200 + 0.8 * 300) / 500, 8);
    expect(gorevErOrani(800)).toBeCloseTo((200 + 0.8 * 600) / 800, 8);
    let onceki = 0;
    for (let e = 10; e <= 500; e += 10) {
      expect(e * gorevErOrani(e)).toBeGreaterThan(onceki);
      onceki = e * gorevErOrani(e);
    }
  });

  it("savaş sağlık kaybı iyi ikmalle (yumuşak yağma) azalır, sert yağmayla artar", () => {
    expect(IKMAL_TANIMLARI.yagma_yumusak.yagma.kayip).toBeLessThan(IKMAL_TANIMLARI.yagma_orta.yagma.kayip);
    const kayip = (ikmal: "yagma_sert" | "yagma_orta" | "yagma_yumusak") => {
      const s = asker();
      s.meslek_musteri = 100;
      s.ulke.savasta = true;
      const b = birlikAl(s);
      const sv = savasBaslat(s);
      sv.ikmal = ikmal;
      sv.saglik_plan = 20;
      sv.sonuc = "zafer";
      s.ulke.savasta = false;
      s.saglik = 100;
      savasiBitir(s, b, bg(s), []);
      return 100 - s.saglik;
    };
    expect(kayip("yagma_yumusak")).toBeLessThan(kayip("yagma_orta"));
    expect(kayip("yagma_sert")).toBeGreaterThan(kayip("yagma_orta"));
  });

  it("zafer serisi bileşik büyür (çarpan^seri), türler ayrıdır, yenilgi sıfırlar", () => {
    const s = asker();
    const b = birlikAl(s);
    b.zafer_serisi = { haydut: 0, sinir: 0, savas: 0 };
    for (let seri = 1; seri <= 8; seri++) {
      zaferSerisiIsle(b, "sinir", true);
      expect(b.zafer_serisi!.sinir).toBe(seri);
      expect(hazirlikCek(b, "sinir")).toBeCloseTo(Math.pow(ZAFER_SERISI_CARPANI.sinir, seri), 9);
    }
    expect(hazirlikCek(b, "haydut")).toBe(1); // türler ayrı
    zaferSerisiIsle(b, "sinir", false);
    expect(hazirlikCek(b, "sinir")).toBe(1);
  });

  it("büyük savaş ZAFERİ ekstra şöhret ve Saray Nüfuzu verir (v92); yenilgide nüfuz yok", () => {
    const bitir = (sonuc: "zafer" | "yenilgi") => {
      const s = asker();
      s.meslek_musteri = 100;
      s.ulke.savasta = true;
      const b = birlikAl(s);
      const sv = savasBaslat(s);
      sv.sonuc = sonuc;
      sv.genel_zafer = sonuc === "zafer" ? 3 : 0;
      sv.genel_yenilgi = sonuc === "zafer" ? 0 : 3;
      s.ulke.savasta = false;
      s.un = 20;
      s.sehir.saray_nufuzu = 10;
      const uyarilar: { kod: string; sohretDegisim?: number; nufuzDegisim?: number }[] = [];
      savasiBitir(s, b, bg(s), uyarilar as never);
      return { s, son: uyarilar.find((u) => u.kod === "savas_sonu")! };
    };
    const z = bitir("zafer");
    expect(z.s.sehir.saray_nufuzu).toBeCloseTo(10 + SAVAS_ZAFER_EKSTRA.nufuz, 6);
    expect(z.son.nufuzDegisim).toBe(SAVAS_ZAFER_EKSTRA.nufuz);
    // normal büyük savaş şöhreti 6,5–8 (olasılıkla 6–8) + ekstra 3 → bildirilen değişim 9–11 (madalya vb. başka kaynaklar ayrıca ekleyebilir)
    expect(z.son.sohretDegisim!).toBeGreaterThanOrEqual(Math.floor(SOHRET_SONUCU.savas.zafer[0]) + SAVAS_ZAFER_EKSTRA.sohret);
    expect(z.son.sohretDegisim!).toBeLessThanOrEqual(Math.ceil(SOHRET_SONUCU.savas.zafer[1]) + SAVAS_ZAFER_EKSTRA.sohret);
    expect(z.s.un - 20).toBeGreaterThanOrEqual(z.son.sohretDegisim!);
    const y = bitir("yenilgi");
    expect(y.s.sehir.saray_nufuzu).toBe(10);
    expect(y.son.nufuzDegisim).toBeUndefined();
    expect(y.s.un).toBeLessThan(20);
  });

  it("büyük savaş YENİLGİSİNDE 4. yıl bozgun firarı yüksektir (%5–7) ve tavana sayılmaz; diğer yıllar ve zafer değişmez", () => {
    const yil = (sonuc: "zafer" | "yenilgi", yilNo: number) => {
      const s = asker();
      s.meslek_musteri = 100;
      s.ulke.savasta = true;
      const b = birlikAl(s);
      const sv = savasBaslat(s);
      seferberlikUygula(s, "secme", bg(s));
      sv.sonuc = sonuc;
      sv.yil_sayac = yilNo - 1;
      return savasYiliCoz(s, b, bg(s));
    };
    for (let i = 0; i < 30; i++) {
      const y4 = yil("yenilgi", 4);
      expect(y4.bozgun).toBe(true);
      expect(y4.firarPct).toBeGreaterThanOrEqual(SAVAS_BOZGUN_FIRARI[0]);
      expect(y4.firarPct).toBeLessThanOrEqual(SAVAS_BOZGUN_FIRARI[1]);
      expect(y4.firarPct).toBeGreaterThan(SAVAS_SONRA_KAYBI.yenilgi.firar[1]); // eski değerin üstünde
      const y5 = yil("yenilgi", 5);
      expect(y5.bozgun).toBeUndefined();
      expect(y5.firarPct).toBeLessThanOrEqual(SAVAS_SONRA_KAYBI.yenilgi.firar[1]);
      expect(yil("zafer", 4).bozgun).toBeUndefined(); // yalnız yenilgide
    }
    // bozgun firarı savaş toplam firar sayacına eklenmez (sonraki yıllar kendi payını korur)
    const s = asker();
    s.meslek_musteri = 200;
    s.ulke.savasta = true;
    const b = birlikAl(s);
    const sv = savasBaslat(s);
    sv.firar_toplam = 0;
    kayipUygula(s, b, { oluPct: 0, firarPct: 6, firarSayma: true });
    expect(sv.firar_toplam).toBe(0);
    kayipUygula(s, b, { oluPct: 0, firarPct: 6 });
    expect(sv.firar_toplam).toBeGreaterThan(0);
  });

  it("süvari birimi haraç ve vergi tahsilatı görev gelirini +%10 artırır (haydut/akın görevleri kalktığı için)", () => {
    const s = asker();
    s.rutbe_seviye = 3;
    s.isletme!.yatirimlar.kisla = 4;
    s.meslek_musteri = 200;
    const b = birlikAl(s);
    b.kalite = { dusuk: 200, orta: 0, yuksek: 0 };
    b.gorevler = ["tahsilat"];
    b.birlik_turler = [];
    const g0 = birlikHesapla(s, bg(s)).gorevGeliri;
    b.birlik_turler = ["suvari"];
    const g1 = birlikHesapla(s, bg(s)).gorevGeliri;
    expect(g0).toBeGreaterThan(0);
    expect(SUVARI_GOREV_GELIRI).toBe(0.1);
    expect(g1 / g0).toBeCloseTo(1.1, 3); // görev geliri er bazlı: yalnız %10 süvari bonusu
    b.gorevler = ["eskort"];
    b.birlik_turler = [];
    const e0 = birlikHesapla(s, bg(s)).gorevGeliri;
    b.birlik_turler = ["suvari"];
    const e1 = birlikHesapla(s, bg(s)).gorevGeliri;
    expect(e1 / e0).toBeCloseTo(1, 3); // eskortta bonus yok
  });
});

describe("dönem etkisi: ödeme (sold), erzak ve ana ekran satırı (asker)", () => {
  function nötrAsker() {
    const s = createCharacter("Orta Çağ", "Fransa", "kasaba");
    s.yas = 30;
    mesleğiSec(s, "Asker");
    s.ulke.savasta = false;
  s.sehir.politikalar = []; s.sehir.binalar = []; // rastgele şehir etkisi kesin sayıları kaydırmasın (§55)
    s.veba = undefined as never;
    ogretileriTamamla(s);
    s.isletme!.yatirimlar.kisla = 3;
    s.meslek_musteri = 200;
    birlikAl(s).kalite = { dusuk: 200, orta: 0, yuksek: 0 };
    return s;
  }
  const donemKur = (s: ReturnType<typeof nötrAsker>, tur: "bolluk" | "durgunluk" | "kitlik", maas: number, temelFiyat: number) => {
    s.ulke.donem = { ...s.ulke.donem!, tur, etki: { ...s.ulke.donem!.etki, maas, temelFiyat } };
  };

  it("ödeme dönemin maaş etkisiyle değişir; erzak sabit 0,9–1,1 bandında kalır", () => {
    const a = nötrAsker(); donemKur(a, "durgunluk", 1, 1);
    const b = nötrAsker(); donemKur(b, "kitlik", 0.9, 1.25);
    const c = nötrAsker(); donemKur(c, "bolluk", 1.08, 0.93);
    const ha = birlikHesapla(a, isletmeBaglami(a));
    const hb = birlikHesapla(b, isletmeBaglami(b));
    const hc = birlikHesapla(c, isletmeBaglami(c));
    expect(hb.sold / ha.sold).toBeCloseTo(0.9, 2);
    expect(hc.sold / ha.sold).toBeCloseTo(1.08, 2);
    expect(hb.erzak / ha.erzak).toBeCloseTo(1.1, 2); // zarlanan gıda fiyatı değil, sabit tablo (en çok +%10)
    expect(hc.erzak / ha.erzak).toBeCloseTo(0.9, 2);
  });

  it("hiçbir görev, hiçbir dönemde %12'den fazla kısılmaz; üç dönem ortalaması 1", () => {
    for (const t of Object.values(GOREV_DONEM_CARPANI)) {
      const v = [t!.bolluk ?? 1, t!.durgunluk ?? 1, t!.kitlik ?? 1];
      for (const x of v) expect(x).toBeGreaterThanOrEqual(0.88);
      expect((v[0] + v[1] + v[2]) / 3).toBeCloseTo(1, 2);
    }
  });

  it("savaşta er başı ödeme ×1,5 (v73; v67'de ×2); kıtlık morali yılda −1; bolluk morali 0", () => {
    expect(SAVAS_ER_BASI_CARPANI).toBe(1.5);
    expect(MORAL_KITLIK_YILLIK).toBe(-1);
    expect(MORAL_BOLLUK_YILLIK).toBe(0);
  });

  it("ana ekran dünya satırı Asker için maaş yerine sold/erzak/görev geliri yazar", () => {
    const s = nötrAsker(); donemKur(s, "kitlik", 0.9, 1.25);
    const metin = dunyaFinansEtkileri(s)[0].metin;
    expect(metin).not.toMatch(/maaş/);
    expect(metin).toMatch(/Soldée −%10/); // Fransa (Orta Çağ) ödeme adı; "sold" kelimesi yazılmaz
    expect(metin).not.toMatch(/(^|[\s:·])sold(\s|$)/i);
    expect(metin).toMatch(/erzak \+%10/);
    expect(metin).toMatch(/moral −1\/yıl/);
    expect(metin).toMatch(/moral/);
  });
});
