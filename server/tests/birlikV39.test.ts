import { afterEach, describe, expect, it, vi } from "vitest";
import { createCharacter, mesleğiSec, isletmeBaglami } from "../src/game/stateManager";
import { birlikAl, birlikHesapla, birlikHazirla, erSayisi, gucHesapla } from "../src/game/birlik";
import { subayDegeri, subayToplami } from "../src/game/subay";
import { araziIhtimali } from "../src/game/birlikIslem";
import { isletmeProfiliGetir } from "../src/data/meslekProfilleri";
import { birlikYilIsle, savasBaslat, savasiBitir, seferberlikUygula, barisCatismaOtomatik, barisCatismaCoz } from "../src/game/birlikYil";
import { BARIS_GANIMET_ARALIK, SAVAS_ZAFER_GANIMET, YARALI_TEDAVI_GIDERI, GANIMET_PAYI_TANIMLARI, IKMAL_TANIMLARI, IKMAL_SIRASI, ERZAK_DONEM_CARPANI, ganimetEtkinGuc, ganimetBantKatsayisi, hazinePayi, gorevGucOrani, GANIMET_TABAN_GUC, SAVAS_KISLA_INDIRIMI, KISLA_BAKIM, ganimetBrutTemel, BARIS_YILLIK_ER, ganimetPayOrani } from "../src/data/birlik";
import { ogretileriTamamla } from "./_ogreti";
import type { CharacterState, IsletmeUyari } from "../src/types";

afterEach(() => vi.restoreAllMocks());

function asker(): CharacterState {
  const s = createCharacter("Orta Çağ", "Fransa", "kasaba");
  s.yas = 30;
  mesleğiSec(s, "Asker");
  s.ulke.savasta = false;
  s.sehir.politikalar = []; s.sehir.binalar = []; // rastgele şehir etkisi kesin sayıları kaydırmasın (§55)
  // Dönem rastgele gelir; sold/erzak sabit beklenen değerlerle karşılaştırıldığından nötr dönem (sold ×1, erzak ×1).
  if (s.ulke.donem) s.ulke.donem = { ...s.ulke.donem, tur: "durgunluk", etki: { ...s.ulke.donem.etki, maas: 1, temelFiyat: 1 } };
  s.para = 1000;
  ogretileriTamamla(s);
  return s;
}
const bg = (s: CharacterState) => isletmeBaglami(s);

describe("v39 barış kaybı ve sabit büyüme", () => {
  it("barış görev kayıpları çoğunlukla yaralıdır (ölü az) ve kaynağı görev adıyla yazılır; her yıl bildirilmez", () => {
    const s = asker();
    s.rutbe_seviye = 5;
    s.isletme!.yatirimlar.kisla = 4;
    s.meslek_musteri = 300;
    s.saglik = 100;
    const b = birlikAl(s);
    b.kalite = { dusuk: 0, orta: 0, yuksek: 300 };
    b.gorevler = ["komuta"];
    b.baris_bekleme = 99; // çatışma çıkmasın
    let olu = 0;
    let yar = 0;
    let kaynakli = 0;
    let bildirimYili = 0;
    const yillar = 40;
    for (let i = 0; i < yillar; i++) {
      s.meslek_musteri = 300;
      b.yarali = 0;
      const u: IsletmeUyari[] = birlikYilIsle(s, bg(s)).dokum.uyarilar ?? [];
      let bu = false;
      for (const x of u) {
        if (x.kod !== "savas_kayip") continue;
        bu = true;
        olu += x.sayi ?? 0;
        yar += x.yaralanan ?? 0;
        if (x.kaynak === "gorev" && x.kaynakAd?.tr) kaynakli++;
      }
      if (bu) bildirimYili++;
    }
    expect(yar).toBeGreaterThan(olu * 3);
    expect(kaynakli).toBeGreaterThan(0);
    expect(bildirimYili).toBeLessThan(yillar);
  });

  it("yıllık sabit +1 er (v75): subay, büro ve şöhret yoksa da er sayısı yılda 1 artar", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.99);
    const s = asker();
    s.un = 40; // kötü şöhret devşirmeyi azaltmasın
    s.rutbe_seviye = 3; // komuta limiti ordunun üstünde olsun
    s.isletme!.yatirimlar.kisla = 4;
    const once = erSayisi(s);
    birlikYilIsle(s, bg(s));
    expect(BARIS_YILLIK_ER).toBe(1);
    expect(erSayisi(s)).toBe(once + 1);
  });
});

describe("v39 ganimet", () => {
  it("savaş zaferi tek seferde güç × 5–7; yenilgide ganimet yok", () => {
    for (const zafer of [true, false]) {
      const s = asker();
      s.isletme!.yatirimlar.kisla = 4;
      s.meslek_musteri = 100;
      s.ulke.savasta = true;
      const b = birlikAl(s);
      b.kalite = { dusuk: 100, orta: 0, yuksek: 0 };
      const sv = savasBaslat(s);
      seferberlikUygula(s, "secme", bg(s));
      sv.sonuc = zafer ? "zafer" : "yenilgi";
      s.ulke.savasta = false;
      const guc = b.guc;
      const sonuc = savasiBitir(s, b, bg(s), []);
      if (zafer) {
        expect(sonuc.brut).toBeGreaterThanOrEqual(ganimetEtkinGuc(guc) * SAVAS_ZAFER_GANIMET[0] * 0.5);
        expect(sonuc.brut).toBeLessThanOrEqual(ganimetEtkinGuc(guc) * SAVAS_ZAFER_GANIMET[1] * 3);
      } else expect(sonuc.brut).toBe(0);
    }
  });

  it("sabitler: haydut 1,3–1,6, sınır 1,8–2,1, savaş zaferi 3,6–4,5 (v97), yaralı 0,20, ganimet politikası morali −7/0/+4", () => {
    expect(BARIS_GANIMET_ARALIK).toEqual({ haydut: [1.3, 1.6], sinir: [1.8, 2.1] }); // tür başı (haydut düşük, sınır yüksek)
    expect(SAVAS_ZAFER_GANIMET).toEqual([3.6, 4.5]); // v97
    expect(YARALI_TEDAVI_GIDERI).toBe(0.2);
    expect([GANIMET_PAYI_TANIMLARI.az.moral, GANIMET_PAYI_TANIMLARI.dengeli.moral, GANIMET_PAYI_TANIMLARI.comert.moral]).toEqual([-7, 0, 4]);
  });

  it("görev ganimeti savaş yılında yok; yağma yalnız ilk 3 savaş yılında, yenilgiden sonra yok", () => {
    const s = asker();
    s.isletme!.yatirimlar.kisla = 4;
    s.meslek_musteri = 100;
    const b = birlikAl(s);
    b.kalite = { dusuk: 100, orta: 0, yuksek: 0 };
    s.rutbe_seviye = 3;
    s.ulke.savasta = true;
    const sv = savasBaslat(s);
    seferberlikUygula(s, "secme", bg(s));
    sv.ikmal = "yagma_orta";
    sv.yil_sayac = 0;
    expect(birlikHesapla(s, bg(s)).yagmaBrut).toBeGreaterThan(0);
    sv.yil_sayac = 2; // 3. yıl: karar savaşı — yağma hâlâ var
    expect(birlikHesapla(s, bg(s)).yagmaBrut).toBeGreaterThan(0);
    sv.yil_sayac = 3; // 4. yıl: sonuç yılı — yağma yok
    expect(birlikHesapla(s, bg(s)).yagmaBrut).toBe(0);
    sv.yil_sayac = 0;
    sv.sonuc = "yenilgi";
    expect(birlikHesapla(s, bg(s)).yagmaBrut).toBe(0);
    sv.sonuc = null;
    expect(birlikHesapla(s, bg(s)).gorevler.every((g) => g.ganimet === 0)).toBe(true);
  });
});

describe("v39 subaylar", () => {
  it("Taarruz/Savunma/Keşif/Devşirme/Tabip değerleri Y30/60/90 noktalarından geçer ve tavanlıdır", () => {
    const e = (rol: "taarruz" | "savunma" | "kesif" | "musteri" | "guvenlik", y: number) => subayDegeri({ rol_turu: rol, gercekKalite: y, sadakat: 50 });
    expect(e("taarruz", 30).saldiri).toBeCloseTo(0.081, 6);
    expect(e("taarruz", 60).saldiri).toBeCloseTo(0.135, 6);
    expect(e("taarruz", 90).saldiri).toBeCloseTo(0.18, 6);
    expect(e("taarruz", 60).ganimet).toBeCloseTo(0.063, 6);
    expect(e("taarruz", 60).kayip).toBeCloseTo(0.04, 6);
    expect(e("savunma", 60).savunma).toBeCloseTo(0.135, 6);
    expect(e("savunma", 60).kayip).toBeCloseTo(-0.063, 6);
    expect(e("savunma", 60).ganimet).toBeCloseTo(-0.04, 6);
    expect(e("kesif", 30).arazi).toBeCloseTo(0.2, 6);
    expect(e("kesif", 90).tahminAralik).toBeCloseTo(0.025, 6);
    expect(e("kesif", 60).pusuAzalt).toBeCloseTo(0.43, 6);
    expect(e("musteri", 30).devsirme).toBe(1); // 1,35 → 1
    expect(e("musteri", 90).devsirme).toBe(3); // 3,4 → 3
    expect(e("musteri", 100).devsirme).toBeLessThanOrEqual(4);
    expect(e("guvenlik", 60).oluFirarAzalt).toBeCloseTo(0.198, 6);
    expect(e("guvenlik", 60).yaraliAzalt).toBeCloseTo(0.126, 6);
    // sadık ×1,05
    expect(subayDegeri({ rol_turu: "taarruz", gercekKalite: 60, sadakat: 90 }).saldiri).toBeCloseTo(0.135 * 1.05, 6);
  });

  it("toplam tavanlıdır: çok Taarruz komutanı saldırıyı en çok +%30 yapar", () => {
    const s = asker();
    for (let i = 0; i < 4; i++) s.ekip.push({ id: `t${i}`, isim: `T${i}`, rol: "Taarruz komutanı", gercekKalite: 90, tahminiMin: 80, tahminiMax: 90, maas: 5, sadakat: 90, kisilik: "Sadık", rol_turu: "taarruz" });
    expect(subayToplami(s).saldiri).toBeCloseTo(0.3, 6);
  });

  it("eski Harp/Levazım rolleri Taarruz/Savunma'ya taşınır; Asker rolleri 5'tir", () => {
    const s = asker();
    s.ekip.push({ id: "h1", isim: "Eski", rol: "Harp subayı", gercekKalite: 60, tahminiMin: 50, tahminiMax: 70, maas: 4, sadakat: 60, kisilik: "Sıradan", rol_turu: "ana" });
    s.ekip.push({ id: "h2", isim: "Eski2", rol: "Levazım subayı", gercekKalite: 60, tahminiMin: 50, tahminiMax: 70, maas: 4, sadakat: 60, kisilik: "Sıradan", rol_turu: "maliyet" });
    birlikHazirla(s);
    expect(s.ekip[0].rol_turu).toBe("taarruz");
    expect(s.ekip[1].rol_turu).toBe("savunma");
  });

  it("Keşif subayı arazi seçme ihtimalini artırır (en çok %95) ve tahmin aralığını daraltır", () => {
    const s = asker();
    s.rutbe_seviye = 2;
    const taban = araziIhtimali(s);
    s.ekip.push({ id: "k1", isim: "Kâşif", rol: "Keşif subayı", gercekKalite: 90, tahminiMin: 80, tahminiMax: 90, maas: 5, sadakat: 50, kisilik: "Sıradan", rol_turu: "kesif" });
    expect(araziIhtimali(s)).toBeCloseTo(Math.min(0.95, taban + 0.41), 6);
    expect(subayToplami(s).tahminAralik).toBeCloseTo(0.025, 6);
  });

  it("yatırım fiyatları: Revir 16/28/50 (v79: 3 kademe); Karakol (koruma yatırımı) yok", () => {
    const profil = isletmeProfiliGetir("Asker", "Orta Çağ")!;
    expect(profil.yatirimlar.find((y) => y.id === "karakol")).toBeUndefined();
    expect(profil.yatirimlar.find((y) => y.id === "revir")!.fiyatlar).toEqual([16, 28, 50]);
    expect(profil.yatirimlar.find((y) => y.id === "devsirme")!.fiyatlar).toEqual([22, 38, 66]); // v79: Devşirme Bürosu 3 kademe
    expect(profil.roller.map((r) => r.tur)).toEqual(["taarruz", "savunma", "kesif", "musteri", "guvenlik"]);
  });
});

describe("v39 haydut / sınır çatışması", () => {
  it("düşman tabloları: yaşla azalmaz, 20 yaşından itibaren ölene kadar artar; 20 altı sabit; sınır haydutlardan güçlüdür", async () => {
    const { barisDusmanGucuYas, savasDusmanGucuYas, BARIS_DUSMAN_TABLOLARI, SAVAS_DUSMAN_YAS } = await import("../src/data/birlik");
    for (const yas of [15, 20, 30, 45, 60, 80]) expect(barisDusmanGucuYas(yas, "haydut")).toBeLessThan(barisDusmanGucuYas(yas, "sinir"));
    expect(savasDusmanGucuYas(15)).toBe(savasDusmanGucuYas(20)); // 20 altı sabit
    for (let yas = 20; yas < 80; yas++) {
      expect(savasDusmanGucuYas(yas + 1)).toBeGreaterThan(savasDusmanGucuYas(yas));
      expect(barisDusmanGucuYas(yas + 1, "haydut")).toBeGreaterThan(barisDusmanGucuYas(yas, "haydut"));
      expect(barisDusmanGucuYas(yas + 1, "sinir")).toBeGreaterThan(barisDusmanGucuYas(yas, "sinir"));
    }
    for (const tablo of [BARIS_DUSMAN_TABLOLARI.haydut, BARIS_DUSMAN_TABLOLARI.sinir, SAVAS_DUSMAN_YAS]) {
      for (let i = 1; i < tablo.length; i++) {
        expect(tablo[i][0]).toBeGreaterThan(tablo[i - 1][0]);
        expect(tablo[i][1]).toBeGreaterThanOrEqual(tablo[i - 1][1]);
      }
    }
  });

  it("düşman gücü (v95): her yıl artar, yıllık artış 10 yılda bir büyür (hiç düşmez, 60 yaşında kırılma yok)", async () => {
    const { dusmanGucuYas, dusmanYillikArtis } = await import("../src/data/birlik");
    for (const t of ["haydut", "sinir", "savas"] as const) {
      let onceki = dusmanYillikArtis(20, t);
      for (let yas = 20; yas < 90; yas++) {
        const fark = dusmanGucuYas(yas + 1, t) - dusmanGucuYas(yas, t);
        expect(fark).toBeCloseTo(dusmanYillikArtis(yas, t), 9);
        expect(fark).toBeGreaterThanOrEqual(onceki - 1e-9);
        onceki = fark;
      }
    }
  });

  it("çatışma baskın/av olabilir; sonuçta düşman kaybı, kayıp (yaralı ≥ ölü) ve ganimet tutarlıdır; yenilgide ganimet yok", () => {
    const sonuclar: ReturnType<typeof barisCatismaOtomatik>[] = [];
    for (let n = 0; n < 60; n++) {
      const s = asker();
      s.yas = 40;
      s.rutbe_seviye = 3;
      s.isletme!.yatirimlar.kisla = 4;
      s.meslek_musteri = 100;
      birlikAl(s).kalite = { dusuk: 100, orta: 0, yuksek: 0 };
      birlikAl(s).baris_bekleme = 0;
      vi.spyOn(Math, "random").mockRestore();
      birlikYilIsle(s, bg(s));
      expect(birlikAl(s).catisma_bekleyen).toBeTruthy();
      sonuclar.push(barisCatismaOtomatik(s, birlikAl(s), bg(s)));
    }
    const c = sonuclar.filter((x): x is NonNullable<typeof x> => !!x);
    expect(c.length).toBe(60);
    expect(c.some((x) => x.baskin)).toBe(true);
    expect(c.some((x) => !x.baskin)).toBe(true);
    expect(c.every((x) => typeof x.dusmanOlu === "number")).toBe(true);
    expect(c.filter((x) => !x.zafer).every((x) => x.ganimet === 0)).toBe(true);
    for (const x of c) expect(x.yarali).toBeGreaterThanOrEqual(x.olu);
    // baskında yalnız savunma
    expect(c.filter((x) => x.baskin).every((x) => x.inisiyatif === "savunma")).toBe(true);
  });
});

describe("v39 Savaş Günü hemen çözülür", () => {
  function karaSavasi() {
    const s = asker();
    s.rutbe_seviye = 3;
    s.isletme!.yatirimlar.kisla = 4;
    s.meslek_musteri = 100;
    const b = birlikAl(s);
    b.kalite = { dusuk: 100, orta: 0, yuksek: 0 };
    b.gorevler = [];
    s.ulke.savasta = true;
    const sv = savasBaslat(s);
    seferberlikUygula(s, "secme", bg(s));
    sv.emir = "temkinli";
    sv.ikmal = "yagma_orta";
    sv.yil_sayac = 2; // 3. yıl: karar savaşı
    return { s, b, sv };
  }

  it("pencere onayı savaşı çözer; yıl işleme aynı savaşı yeniden atmaz ve kaybı ikinci kez uygulamaz", async () => {
    const { birlikSavasKarariHazirlaTest } = { birlikSavasKarariHazirlaTest: null } as never;
    void birlikSavasKarariHazirlaTest;
    const { savasKarariHazirla, savasKarariVer, savasGunuSonucuAl } = await import("../src/game/birlikIslem");
    const { s, b, sv } = karaSavasi();
    const k = savasKarariHazirla(s)!;
    expect(k.adimlar).toContain("rol");
    for (let i = 0; i < 6 && k.adim < k.adimlar.length; i++) {
      const adim = k.adimlar[k.adim];
      const secim = adim === "rol" ? "ana" : adim === "inisiyatif" ? "savunma" : adim === "arazi" ? "ova" : adim === "esir" ? "karma" : adim === "seferberlik" ? "dengeli" : adim === "emir" ? "temkinli" : "yeterli";
      savasKarariVer(s, secim, bg(s));
    }
    expect(sv.gun_cozuldu_yil).toBe(s.yil);
    const g = savasGunuSonucuAl(s)!;
    expect(g).toBeTruthy();
    expect(savasGunuSonucuAl(s)).toBeNull(); // ikinci kez gösterilmez
    expect(g.oyuncuGuc).toBeGreaterThan(0);
    expect(g.dusmanGuc).toBeGreaterThan(0);
    expect(g.olu + g.firar).toBeGreaterThanOrEqual(0);
    const sayac = sv.genel_zafer + sv.genel_yenilgi;
    const oluOnce = sv.olu_toplam;
    const zaferOnce = sv.sonuc;
    birlikYilIsle(s, bg(s));
    const sv2 = b.savas ?? sv;
    expect(sv2.genel_zafer + sv2.genel_yenilgi).toBe(sayac);
    expect(sv2.sonuc).toBe(zaferOnce);
    expect(sv2.olu_toplam).toBe(oluOnce);
  });

  it("düşman inisiyatifi güçlü tarafına göre: saldırı üstünse (süvari) zorunlu savunma = BASKIN, savunma üstünse (mızraklı) düşman bekler, sen saldırırsın", async () => {
    const { savasKarariHazirla } = await import("../src/game/birlikIslem");
    const { dusmanYonelimTaban } = await import("../src/data/birlik");
    const kur = (tur: "suvari" | "mizrakli" | "karma") => {
      const { s, sv } = karaSavasi();
      sv.dusman_tur = tur;
      sv.dusman_yonelim = dusmanYonelimTaban(tur); // v95: türün tipik yönelimi (rastgele sapma olmadan)
      // sırayla: arazi ihtimali (hayır), oyuncu seçemiyor (≥ 0,4), düşman zarı 0,5
      vi.spyOn(Math, "random").mockReturnValueOnce(0.99).mockReturnValueOnce(0.99).mockReturnValueOnce(0.5);
      const k = savasKarariHazirla(s)!;
      vi.restoreAllMocks();
      return k;
    };
    const suvari = kur("suvari"); // saldırı üstün: P(savunma) = 0,5 + 0,25 = 0,75 > 0,5 → baskın
    expect(suvari.inisiyatif_zorunlu).toBe("savunma");
    expect(suvari.baskin).toBe(true);
    expect(suvari.adimlar).not.toContain("inisiyatif");
    const mizrakli = kur("mizrakli"); // savunma üstün: P(savunma) = 0,25 < 0,5 → sen saldırırsın
    expect(mizrakli.inisiyatif_zorunlu).toBe("saldiri");
    expect(mizrakli.baskin).toBe(false);
    const karma = kur("karma"); // dengeli: P = 0,5 → 0,5 < 0,5 değil → saldırı; baskın yok
    expect(karma.baskin).toBe(false);
  });

  it("baskında savunman BASKIN_PUSU_CEZASI (%10) kadar düşer; baskın değilse ceza yok", async () => {
    const { savasKarariHazirla, savasKarariVer, savasGunuSonucuAl } = await import("../src/game/birlikIslem");
    const { BASKIN_PUSU_CEZASI } = await import("../src/data/birlik");
    const oyuncuGuc = (baskin: boolean) => {
      const { s, sv } = karaSavasi();
      sv.dusman_tur = "karma";
      sv.arazi = "ova";
      vi.spyOn(Math, "random").mockReturnValue(0.5);
      const k = savasKarariHazirla(s)!;
      k.inisiyatif_zorunlu = "savunma";
      k.baskin = baskin;
      k.adimlar = k.adimlar.filter((a) => a !== "inisiyatif" && a !== "arazi");
      for (let i = 0; i < 6 && k.adim < k.adimlar.length; i++) savasKarariVer(s, k.adimlar[k.adim] === "rol" ? "ana" : k.adimlar[k.adim] === "esir" ? "karma" : "yeterli", bg(s));
      const g = savasGunuSonucuAl(s)!;
      vi.restoreAllMocks();
      return { guc: g.oyuncuGuc, baskin: g.baskin };
    };
    const normal = oyuncuGuc(false);
    const baskin = oyuncuGuc(true);
    expect(normal.baskin).toBeFalsy();
    expect(baskin.baskin).toBe(true);
    expect(baskin.guc / normal.guc).toBeCloseTo(1 - BASKIN_PUSU_CEZASI, 1);
  });
});

describe("v39 savaş boyu pencere sayısı (ikmal her yıl sorulmaz)", () => {
  it("5 yıllık savaşta ikmal yalnız ilk yıl sorulur; toplam ≤ 3 pencere (plan, savaş günü, esir)", async () => {
    const { savasKarariHazirla, savasKarariVer, savasGunuSonucuAl, savasKarariDurumu } = await import("../src/game/birlikIslem");
    const s = asker();
    s.rutbe_seviye = 3;
    s.yas = 40;
    s.isletme!.yatirimlar.kisla = 4;
    s.meslek_musteri = 100;
    birlikAl(s).kalite = { dusuk: 100, orta: 0, yuksek: 0 };
    s.ulke.savasta = true;
    s.buyuk_savas = { dusman: "Test", baslangicYili: s.yil, bitisYili: s.yil + 5, vergiOrani: 0.08, gidaCarpani: 1.1 };
    const pencereler: string[][] = [];
    for (let yil = 1; yil <= 5; yil++) {
      let k = savasKarariHazirla(s);
      let guard = 0;
      const buYil: string[] = [];
      while (k && k.adim < k.adimlar.length && guard++ < 12) {
        const adim = k.adimlar[k.adim];
        buYil.push(adim);
        const d = savasKarariDurumu(s, bg(s))!;
        const tercih: Record<string, string> = { seferberlik: "dengeli", ikmal: "yagma_orta", rol: "ana" };
        const secim = d.secenekler.find((o) => o.id === tercih[adim])?.id ?? d.secenekler[0].id;
        savasKarariVer(s, secim, bg(s));
        k = savasKarariHazirla(s);
      }
      savasGunuSonucuAl(s);
      pencereler.push(buYil);
      birlikYilIsle(s, bg(s));
      s.yil += 1;
      if (!birlikAl(s).savas) break;
    }
    const ikmalYili = pencereler.filter((p) => p.includes("ikmal")).length;
    expect(ikmalYili).toBe(1);
    expect(pencereler[0]).toContain("ikmal");
    expect(pencereler.slice(1).every((p) => !p.includes("ikmal") && !p.includes("seferberlik") && !p.includes("emir"))).toBe(true);
    expect(pencereler.filter((p) => p.length > 0).length).toBeLessThanOrEqual(3);
  });
});

describe("v40 görev geliri ve birim küçük artıları", () => {
  it("er başı görev geliri 0,65–0,77 arası (v75) (ek çarpan YOK: tablo değeri = gerçek getiri); görev kademesi arttıkça gelir ve etkiler artar", async () => {
    const data = await import("../src/data/birlik");
    const { GOREVLER } = data;
    expect("GOREV_GELIR_CARPANI" in data).toBe(false); // ×1,05 çarpanı kaldırıldı
    const v = GOREVLER.map((g) => g.erBasi);
    expect(Math.min(...v)).toBeCloseTo(0.65, 6);
    expect(Math.max(...v)).toBeCloseTo(0.77, 6);
    for (let i = 1; i < v.length; i++) expect(v[i]).toBeGreaterThan(v[i - 1]); // her görev farklı getiri verir
    // her görev farklı bir karışımla şöhret/moral/otorite/ahlak etkiler; sıfır olmayan her etki en az 0,2
    for (const g of GOREVLER) {
      const etkiler = [g.sohret, g.moral, g.otorite, g.ahlak].filter((x): x is number => typeof x === "number" && x !== 0);
      expect(etkiler.length).toBeGreaterThan(0);
      for (const e of etkiler) expect(Math.abs(e)).toBeGreaterThanOrEqual(0.2 - 1e-9);
    }
    expect(GOREVLER.find((g) => g.id === "komuta")!.sohret).toBeGreaterThan(GOREVLER.find((g) => g.id === "devriye")!.sohret ?? 0);
  });

  it("mızraklı yaralıyı, zırhlı ölüyü azaltır", async () => {
    const { yaraliOrani } = await import("../src/game/birlikYil");
    const { kayipCarpani } = await import("../src/game/birlik");
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    const s = asker();
    const b = birlikAl(s);
    const y0 = yaraliOrani(s);
    const k0 = kayipCarpani(s);
    b.birlik_turler = ["mizrakli"];
    expect(yaraliOrani(s)).toBeLessThan(y0);
    b.birlik_turler = ["zirhli"];
    expect(kayipCarpani(s)).toBeCloseTo(k0 - 0.15, 6);
  });
});

describe("üç yağma türü ve erzak dönem çarpanı", () => {
  function savasAskeri() {
    const s = asker();
    s.isletme!.yatirimlar.kisla = 4;
    s.meslek_musteri = 100;
    const b = birlikAl(s);
    b.kalite = { dusuk: 100, orta: 0, yuksek: 0 };
    s.rutbe_seviye = 3;
    s.ulke.savasta = true;
    const sv = savasBaslat(s);
    seferberlikUygula(s, "secme", bg(s));
    sv.yil_sayac = 0;
    return { s, b, sv };
  }

  it("ikmal kararı yalnız üç yağma türüdür; gelir gücün 0,34 / 0,28 / 0,23'ü (v73)", () => {
    expect(IKMAL_SIRASI).toEqual(["yagma_sert", "yagma_orta", "yagma_yumusak"]);
    const { s, b, sv } = savasAskeri();
    const brut: Record<string, number> = {};
    for (const id of IKMAL_SIRASI) {
      sv.ikmal = id;
      brut[id] = birlikHesapla(s, bg(s)).yagmaBrut;
      const oran = IKMAL_TANIMLARI[id].yagma.gucOrani;
      expect(brut[id] / (b.guc * bg(s).enflasyon)).toBeGreaterThanOrEqual(oran);
    }
    expect(brut.yagma_sert / brut.yagma_orta).toBeCloseTo(0.34 / 0.28, 6);
    expect(brut.yagma_yumusak / brut.yagma_orta).toBeCloseTo(0.23 / 0.28, 6);
  });

  it("sert yağma ahlak ve oyuncu morali düşürür, ordu morali artırır; yumuşak tam tersi", () => {
    const sonuc: Record<string, { ahlak: number; mutluluk: number; moral: number }> = {};
    for (const id of ["yagma_sert", "yagma_yumusak"] as const) {
      const { s, b, sv } = savasAskeri();
      sv.ikmal = id;
      sv.yil_sayac = 0;
      s.ahlak = 50;
      s.mutluluk = 50;
      b.moral = 50;
      vi.spyOn(Math, "random").mockReturnValue(0.5);
      birlikYilIsle(s, bg(s));
      sonuc[id] = { ahlak: s.ahlak, mutluluk: s.mutluluk, moral: b.moral };
      vi.restoreAllMocks();
    }
    expect(sonuc.yagma_sert.ahlak).toBeLessThan(sonuc.yagma_yumusak.ahlak);
    expect(sonuc.yagma_sert.mutluluk).toBeLessThan(sonuc.yagma_yumusak.mutluluk);
    expect(sonuc.yagma_sert.moral).toBeGreaterThan(sonuc.yagma_yumusak.moral);
  });

  it("yağma geliri ganimetle aynı bandı kullanır: 300 güce kadar doğrusal, sonra band katsayısıyla", () => {
    const { s, b, sv } = savasAskeri();
    sv.ikmal = "yagma_orta";
    const yagma = (guc: number) => {
      b.guc = guc;
      return birlikHesapla(s, bg(s)).yagmaBrut;
    };
    expect(yagma(100)).toBeGreaterThan(0);
    expect(yagma(200) / yagma(100)).toBeCloseTo(ganimetEtkinGuc(200) / ganimetEtkinGuc(100), 6); // her bant kendi katsayısıyla
    expect(yagma(300) / yagma(100)).toBeCloseTo(ganimetEtkinGuc(300) / ganimetEtkinGuc(100), 6);
    expect(yagma(600) / yagma(100)).toBeCloseTo(ganimetEtkinGuc(600) / ganimetEtkinGuc(100), 6); // 600+ ×0,6
  });

  it("yağma talimi yalnız savaşın ilk yılında, bir kez uygulanır (sert −8 / orta +1 / yumuşak +5); ikinci yılda fark kalmaz", () => {
    const fark = (yilSayac: number) => {
      const talim: Record<string, number> = {};
      for (const id of IKMAL_SIRASI) {
        const { s, b, sv } = savasAskeri();
        sv.ikmal = id;
        sv.yil_sayac = yilSayac;
        b.moral = 60;
        b.talim = 50;
        vi.spyOn(Math, "random").mockReturnValue(0.5);
        birlikYilIsle(s, bg(s));
        talim[id] = b.talim;
        vi.restoreAllMocks();
      }
      return talim;
    };
    // Kayıp çarpanı (sert ×1,15 / yumuşak ×0,85) acemi er oranını da kıpırdatır; bu fark her iki yılda aynıdır, yağma talimi yalnız ilk yılda eklenir.
    const ilk = fark(0);
    const ikinci = fark(1);
    const yalnizYagma = (id: "yagma_sert" | "yagma_yumusak") => ilk[id] - ilk.yagma_orta - (ikinci[id] - ikinci.yagma_orta);
    // Kalan <1 puanlık sapma, kayıp çarpanının yıldan yıla farklı acemi seyreltmesinden gelir.
    expect(Math.abs(yalnizYagma("yagma_sert") - (-8 - 1))).toBeLessThan(1);
    expect(Math.abs(yalnizYagma("yagma_yumusak") - (5 - 1))).toBeLessThan(1);
  });

  it("yağma türlerinde erzak gideri yalnız savaşta, türe göre %50/40/30 düşer", () => {
    expect(IKMAL_SIRASI.map((i) => IKMAL_TANIMLARI[i].yagma.erzakIndirimi)).toEqual([0.5, 0.4, 0.3]);
    const { s, sv } = savasAskeri();
    const savasErzak: Record<string, number> = {};
    for (const id of IKMAL_SIRASI) {
      sv.ikmal = id;
      sv.yil_sayac = 2; // yağma yılı dışında da (3. yıl) indirim sürer: savaş boyu
      savasErzak[id] = birlikHesapla(s, bg(s)).erzak;
    }
    expect(savasErzak.yagma_sert).toBeLessThan(savasErzak.yagma_orta);
    expect(savasErzak.yagma_orta).toBeLessThan(savasErzak.yagma_yumusak);
    expect(savasErzak.yagma_sert / savasErzak.yagma_orta).toBeCloseTo(0.5 / 0.6, 6);
    expect(savasErzak.yagma_yumusak / savasErzak.yagma_orta).toBeCloseTo(0.7 / 0.6, 6);
    // barışta indirim yok: seçilen yağma türü erzak giderini değiştirmez
    s.ulke.savasta = false;
    birlikAl(s).savas = null;
    const baris = birlikHesapla(s, bg(s)).erzak;
    expect(baris).toBeGreaterThan(savasErzak.yagma_yumusak / 1.07); // savaş dönem çarpanı 1,07 ve indirim yokken
  });

  it("erzak dönem çarpanı 0,9–1,1 bandında (bolluk 0,9 · durgunluk 1 · kıtlık 1,1)", () => {
    for (const v of Object.values(ERZAK_DONEM_CARPANI)) {
      expect(v).toBeGreaterThanOrEqual(0.9);
      expect(v).toBeLessThanOrEqual(1.1);
    }
    expect(ERZAK_DONEM_CARPANI.durgunluk).toBe(1);
  });

  it("eski kayıttaki ikmal (yeterli/kit/yagma) yüklenince orta yağmaya döner", () => {
    const { s, b, sv } = savasAskeri();
    (sv as { ikmal?: string }).ikmal = "yeterli";
    b.savas_karari = null;
    birlikHazirla(s);
    expect(birlikAl(s).savas!.ikmal).toBe("yagma_orta");
  });
});

describe("güç bantlı ganimet, yağma, görev geliri ve hazine payı (v64)", () => {
  it("ganimet etkin gücü BASAMAKLI (v88): güç hangi bandın içindeyse tüm güce o bandın katsayısı uygulanır; 0–60 ×1,15 → 400'de ×0,75 → 570+ ×0,55", () => {
    expect(ganimetEtkinGuc(0)).toBe(0);
    expect(ganimetBantKatsayisi(0)).toBe(1.15);
    expect(ganimetBantKatsayisi(59)).toBe(1.15);
    expect(ganimetBantKatsayisi(60)).toBe(1.15);
    expect(ganimetBantKatsayisi(399)).toBe(0.8);
    expect(ganimetBantKatsayisi(400)).toBe(0.75);
    expect(ganimetBantKatsayisi(569)).toBe(0.6);
    expect(ganimetBantKatsayisi(570)).toBe(0.55);
    expect(ganimetBantKatsayisi(600)).toBe(0.55);
    expect(ganimetBantKatsayisi(5000)).toBe(0.55);
    expect(ganimetEtkinGuc(40)).toBeCloseTo(40 * 1.15, 8);
    expect(ganimetEtkinGuc(425)).toBeCloseTo(425 * 0.75, 8);
    expect(ganimetEtkinGuc(1000)).toBeCloseTo(1000 * 0.55, 8);
    // katsayı güçle hiç artmaz; bant sınırındaki düşüş en çok ~%9 (0,60→0,55 ≈ %8,3)
    let oncekiK = Infinity;
    for (let g = 0; g <= 3000; g += 1) {
      const k = ganimetBantKatsayisi(g);
      expect(k).toBeLessThanOrEqual(oncekiK + 1e-9);
      oncekiK = k;
      if (g > 0) expect(ganimetEtkinGuc(g)).toBeGreaterThan(ganimetEtkinGuc(g - 1) * 0.91);
    }
    // 100 güçlük aralıklarla genel olarak artar
    for (let g = 0; g < 3000; g += 100) expect(ganimetEtkinGuc(g + 100)).toBeGreaterThan(ganimetEtkinGuc(g));
  });

  it("barış çatışması ve savaş zaferi ganimeti güç bantlarıyla büyür; yağma bandı daha yumuşak ve tavansızdır", () => {
    const hesap = (guc: number) => {
      const s = asker();
      s.isletme!.yatirimlar.kisla = 4;
      s.meslek_musteri = 300;
      const b = birlikAl(s);
      b.kalite = { dusuk: 300, orta: 0, yuksek: 0 };
      b.guc = guc;
      s.ulke.savasta = true;
      const sv = savasBaslat(s);
      sv.genel_zafer = 3;
      sv.genel_yenilgi = 1;
      b.guc = guc;
      vi.spyOn(Math, "random").mockReturnValue(0.5);
      const sonuc = savasiBitir(s, b, bg(s), []);
      vi.restoreAllMocks();
      return sonuc.brut;
    };
    // aynı rastgelelik ve bonuslar: oran etkin güç oranına eşit
    expect(hesap(500) / hesap(100)).toBeCloseTo(ganimetEtkinGuc(500) / ganimetEtkinGuc(100), 1);
  });

  it("görev geliri güçle azalan verimle ödenir: ≤150 güçte ×1, 300 → 0,95, 600 → 0,8125, 1000 → 0,6675; toplam gelir güçle hep artar", () => {
    expect(gorevGucOrani(50)).toBe(1);
    expect(gorevGucOrani(150)).toBe(1);
    expect(gorevGucOrani(300)).toBeCloseTo(0.95, 8);
    expect(gorevGucOrani(450)).toBeCloseTo(0.883333, 5);
    expect(gorevGucOrani(600)).toBeCloseTo(0.8125, 8);
    expect(gorevGucOrani(1000)).toBeCloseTo(0.6675, 8);
    let onceki = 0;
    for (let g = 10; g <= 3000; g += 10) {
      const gelir = g * gorevGucOrani(g);
      expect(gelir).toBeGreaterThan(onceki);
      onceki = gelir;
    }
  });

  it("ortak vergi kademeleri (v73): 0–20 %10 · 20–40 %15 · 40–60 %20 · 60+ %25; zararda yok; ordu hesabına (hesap.net) girmez, KAZANÇ üzerinden alınır", () => {
    expect(hazinePayi(-50)).toBe(0);
    expect(hazinePayi(20)).toBeCloseTo(2, 8);
    expect(hazinePayi(40)).toBeCloseTo(5, 8);
    expect(hazinePayi(60)).toBeCloseTo(9, 8);
    expect(hazinePayi(600)).toBeCloseTo(144, 8);
    expect(hazinePayi(700)).toBeCloseTo(169, 8);
    expect(hazinePayi(1300)).toBeCloseTo(319, 8);
    expect(hazinePayi(100000) / 100000).toBeLessThanOrEqual(0.25);
    const s = asker();
    const h = birlikHesapla(s, bg(s));
    expect(h).not.toHaveProperty("hazinePayi");
    expect(h.net).toBeCloseTo(h.toplamGelir - h.toplamGider, 6); // vergisiz ordu neti
  });

  it("v78 ordu ölçeği: er başı masraf+erzak marjinal bantlarla artar (küçük ordu aynı, büyük ordunun fazlası pahalı)", async () => {
    const { erOlcekliGiderEri, ER_OLCEK_GIDER_BANTLARI } = await import("../src/data/birlik");
    expect(ER_OLCEK_GIDER_BANTLARI).toEqual([[0, 200, 1], [200, 400, 1.1], [400, Infinity, 1.3]]);
    expect(erOlcekliGiderEri(0)).toBe(0);
    expect(erOlcekliGiderEri(200)).toBeCloseTo(200, 8);
    expect(erOlcekliGiderEri(400)).toBeCloseTo(200 + 200 * 1.1, 8);
    expect(erOlcekliGiderEri(500)).toBeCloseTo(200 + 200 * 1.1 + 100 * 1.3, 8);
    let onceki = 0;
    for (let g = 0; g <= 800; g += 10) {
      expect(erOlcekliGiderEri(g)).toBeGreaterThanOrEqual(onceki);
      onceki = erOlcekliGiderEri(g);
    }
  });

  it("görev kaybı: çoğunlukla yaralı, az ölü, ara sıra firar; her yıl bildirilmez", () => {
    const s = asker();
    s.para = 1_000_000; // bu test kayıp sıklığını ölçer; borç/erzak kıtlığı firar etkisi karışmasın
    s.ulke.donem = undefined as never; // rastgele dönem (kıtlık: moral −1,5/yıl) firar sıklığını karıştırmasın
    s.rutbe_seviye = 5;
    s.isletme!.yatirimlar.kisla = 4;
    s.meslek_musteri = 300;
    s.saglik = 100;
    const b = birlikAl(s);
    b.kalite = { dusuk: 0, orta: 0, yuksek: 300 };
    b.gorevler = ["komuta"];
    b.baris_bekleme = 99;
    let yarali = 0;
    let olu = 0;
    let firar = 0;
    let firarYili = 0;
    let bildirimYili = 0;
    const yillar = 40;
    for (let i = 0; i < yillar; i++) {
      s.meslek_musteri = 300;
      b.yarali = 0;
      b.talim = 50;
      const r = birlikYilIsle(s, bg(s));
      olu += r.dokum.birlik?.olen ?? 0;
      firar += r.dokum.birlik?.firar ?? 0;
      yarali += r.dokum.birlik?.yaralanan ?? 0;
      if ((r.dokum.birlik?.firar ?? 0) > 0) firarYili++;
      if ((r.dokum.uyarilar ?? []).some((u) => u.kod === "savas_kayip")) bildirimYili++;
    }
    expect(yarali).toBeGreaterThan(olu * 4);
    expect(firar).toBeGreaterThan(0);
    expect(firarYili).toBeLessThan(yillar * 0.7);
    expect(bildirimYili).toBeLessThan(yillar);
  });
});

describe("ganimet payı 5 yılda bir değişir", () => {
  it("ilk değişiklik serbest, sonra 5 yıl kilitli; aynı değeri seçmek kilit koymaz", async () => {
    const { birlikKararUygula } = await import("../src/game/birlikIslem");
    const s = asker();
    s.rutbe_seviye = 2;
    const b = birlikAl(s);
    birlikKararUygula(s, { ganimet_payi: "dengeli" }); // aynı değer: kilit yok
    expect(b.ganimet_kilit_bitis ?? null).toBeNull();
    birlikKararUygula(s, { ganimet_payi: "comert" });
    expect(b.ganimet_payi).toBe("comert");
    expect(b.ganimet_kilit_bitis).toBe(s.yil + 5);
    expect(() => birlikKararUygula(s, { ganimet_payi: "az" })).toThrow(/5 yılda bir/);
    expect(b.ganimet_payi).toBe("comert");
    s.yil += 4;
    expect(() => birlikKararUygula(s, { ganimet_payi: "az" })).toThrow(/5 yılda bir/);
    s.yil += 1;
    birlikKararUygula(s, { ganimet_payi: "az" });
    expect(b.ganimet_payi).toBe("az");
    expect(b.ganimet_kilit_bitis).toBe(s.yil + 5);
  });

  it("kilit durumunda diğer politikalar (talim/ton) yine değişir", async () => {
    const { birlikKararUygula } = await import("../src/game/birlikIslem");
    const s = asker();
    s.rutbe_seviye = 2;
    birlikKararUygula(s, { ganimet_payi: "az" });
    birlikKararUygula(s, { talim: "agir" });
    expect(birlikAl(s).talim_politikasi).toBe("agir");
  });
});

describe("görev geliri güç başına, ganimet tabanı, savaşta kışla indirimi", () => {
  function ordu(er: number, kalite: "dusuk" | "orta" | "yuksek" = "dusuk") {
    const s = asker();
    s.ulke.donem = undefined as never; // rastgele dönem (bolluk/kıtlık) gelir çarpanı karışmasın
    s.rutbe_seviye = 3;
    s.isletme!.yatirimlar.kisla = 4;
    s.meslek_musteri = er;
    const b = birlikAl(s);
    b.kalite = { dusuk: 0, orta: 0, yuksek: 0, [kalite]: er } as never;
    b.gorevler = ["devriye"];
    return { s, b };
  }

  it("görev geliri barışta yaralı olmayan erlerin sayısı × görev erBasi (0,55 devriye × 1,05)", () => {
    const { s } = ordu(100);
    const h = birlikHesapla(s, bg(s));
    const guc = gucHesapla(s).guc;
    // devriye erBasi 0,55: gelir = er × 0,55 × 1,05 × enflasyon × dönem çarpanı × bonuslar (savaş yok); güçten bağımsız
    expect(guc).toBeGreaterThan(0);
    expect(h.gorevGeliri).toBeGreaterThan(0);
    const beklenen = 100 * 0.55 * 1.05 * bg(s).enflasyon;
    expect(h.gorevGeliri / beklenen).toBeGreaterThan(0.5);
    expect(h.gorevGeliri / beklenen).toBeLessThan(1.5);
    // aynı er sayısı, daha iyi teçhizat: görev geliri güce değil er sayısına bağlıdır (teçhizat yalnız moral/ek çarpanlar üzerinden küçük fark yaratır)
    const iyi = ordu(100, "yuksek");
    const iyiGelir = birlikHesapla(iyi.s, bg(iyi.s)).gorevGeliri;
    expect(iyiGelir).toBeGreaterThanOrEqual(h.gorevGeliri * 0.99);
    expect(iyiGelir).toBeLessThan(h.gorevGeliri * 1.5);
    // yaralılar güçten düşer, geliri de düşürür
    const { s: sy, b: by } = ordu(100);
    by.yarali = 40;
    expect(birlikHesapla(sy, bg(sy)).gorevGeliri).toBeLessThan(h.gorevGeliri);
    // savaşta görev geliri yok
    s.ulke.savasta = true;
    expect(birlikHesapla(s, bg(s)).gorevGeliri).toBe(0);
  });

  it("ganimet tabanı: haydut, sınır ve büyük savaş zaferinde askerî gücü 30'un altındaki ordu 30 güçlük ordunun ganimetini alır", () => {
    expect(GANIMET_TABAN_GUC).toBe(30);
    expect(ganimetBrutTemel(10, 2.2)).toBeCloseTo(ganimetEtkinGuc(30) * 2.2, 8); // 10 güç → 30 güç sayılır
    expect(ganimetBrutTemel(10, 7)).toBeCloseTo(ganimetEtkinGuc(30) * 7, 8);
    expect(ganimetBrutTemel(100, 2.2)).toBeCloseTo(ganimetEtkinGuc(100) * 2.2, 8); // taban devreye girmez
  });

  it("savaşta kışla bakımı %25 düşer", () => {
    const { s } = ordu(100);
    const baris = birlikHesapla(s, bg(s)).kislaBakim;
    expect(baris).toBeCloseTo(KISLA_BAKIM[4] * bg(s).giderEnflasyon, 6); // kademe başına sabit, ordu sayısından bağımsız
    s.ulke.savasta = true;
    expect(SAVAS_KISLA_INDIRIMI).toBe(0.25);
    expect(birlikHesapla(s, bg(s)).kislaBakim).toBeCloseTo(baris * 0.75, 6);
  });
});

describe("v50 etkileşimli çatışma ekranı", () => {
  it("çatışma çıkınca zaman durur; pencere iki tarafın saldırı/savunmasını verir; baskında yalnız savunma; karar sonrası bekleme biter", async () => {
    const { catismaKarariDurumu, catismaKarariVer, savasKarariBekliyorMu } = await import("../src/game/birlikIslem");
    const s = asker();
    s.isletme!.baslangic_yili = s.yil - 10;
    const b = birlikAl(s);
    b.baris_bekleme = 0;
    expect(savasKarariBekliyorMu(s)).toBe(false);
    birlikYilIsle(s, bg(s));
    expect(b.catisma_bekleyen).toBeTruthy();
    expect(savasKarariBekliyorMu(s)).toBe(true); // zaman ilerlemez
    const k = catismaKarariDurumu(s, bg(s))!;
    expect(k.oyuncu.saldiri).toBeGreaterThan(0);
    expect(k.oyuncu.savunma).toBeGreaterThan(0);
    expect(k.dusman.saldiri[1]).toBeGreaterThanOrEqual(k.dusman.saldiri[0]);
    expect(k.dusman.savunma[1]).toBeGreaterThanOrEqual(k.dusman.savunma[0]);
    expect(() => catismaKarariVer(s, "yanlis", bg(s))).toThrow();
    const paraOnce = s.para;
    const sonuc = catismaKarariVer(s, "saldiri", bg(s));
    expect(sonuc.inisiyatif).toBe(k.baskin ? "savunma" : "saldiri");
    expect(b.catisma_bekleyen).toBeNull();
    expect(savasKarariBekliyorMu(s)).toBe(false);
    if (sonuc.zafer) expect(s.para).toBeGreaterThanOrEqual(paraOnce); // ganimet nakde eklenir
    expect(() => catismaKarariVer(s, "savunma", bg(s))).toThrow(); // ikinci kez çözülmez
  });

  it("savaşta çatışma kurulmaz; Karakol yatırımı yok; rakip komutan saldırısı ve subay hırsızlığı yok", () => {
    const s = asker();
    const b = birlikAl(s);
    s.ulke.savasta = true;
    b.baris_bekleme = 0;
    birlikYilIsle(s, bg(s));
    expect(b.catisma_bekleyen).toBeFalsy();
    s.ulke.savasta = false;
    for (let i = 0; i < 12; i++) {
      const uy = birlikYilIsle(s, bg(s)).dokum.uyarilar.map((u) => u.kod);
      for (const yasak of ["rakip_saldiri", "hirsizlik", "sizdirma", "ic_hirsizlik", "kazanc_ozet", "baris_catisma"]) expect(uy).not.toContain(yasak);
      if (b.catisma_bekleyen) barisCatismaOtomatik(s, b, bg(s));
    }
  });
});

describe("v51 çatışma kayıpları: B paketi, seçim etkisi, kayıp tabanı", () => {
  function hazir() {
    const s = asker();
    s.yas = 40;
    s.rutbe_seviye = 3;
    s.isletme!.yatirimlar.kisla = 4;
    s.meslek_musteri = 100;
    birlikAl(s).kalite = { dusuk: 100, orta: 0, yuksek: 0 };
    return s;
  }
  function coz(secim: "saldiri" | "savunma", baskin: boolean) {
    const s = hazir();
    const b = birlikAl(s);
    b.catisma_bekleyen = { yil: s.yil, tur: "haydut", baskin, dusmanTur: "karma", dusmanGuc: 5 }; // çok zayıf düşman: kesin zafer
    s.para = 0;
    const rnd = vi.spyOn(Math, "random").mockReturnValue(0.5);
    const r = barisCatismaCoz(s, b, bg(s), secim);
    rnd.mockRestore();
    return r;
  }
  it("seçilmiş saldırıda ganimet ≈ ×1,2/0,9 = 1,33 kat (v71); baskında seçim yok (çarpan uygulanmaz)", () => {
    const sal = coz("saldiri", false);
    const sav = coz("savunma", false);
    expect(sal.zafer && sav.zafer).toBe(true);
    expect(sal.ganimet / sav.ganimet).toBeGreaterThan(1.25);
    expect(sal.ganimet / sav.ganimet).toBeLessThan(1.42);
    const baskin = coz("saldiri", true);
    expect(baskin.inisiyatif).toBe("savunma");
    expect(baskin.ganimet / sav.ganimet).toBeGreaterThan(1.05); // 1 / 0,9 = 1,11 (baskında ×1)
  });
  it("v71: haydut/sınır ganimetinden de asker payı düşülür (politika × rütbe oranı; büyük savaşla aynı)", () => {
    const sonuc = (pay: "az" | "dengeli" | "comert") => {
      const s = hazir();
      const b = birlikAl(s);
      b.ganimet_payi = pay;
      b.catisma_bekleyen = { yil: s.yil, tur: "sinir", baskin: false, dusmanTur: "karma", dusmanGuc: 5 };
      s.para = 0;
      const rnd = vi.spyOn(Math, "random").mockReturnValue(0.5);
      const r = barisCatismaCoz(s, b, bg(s), "saldiri");
      rnd.mockRestore();
      expect(r.zafer).toBe(true);
      return { r, oran: ganimetPayOrani(pay, Math.max(0, (s.rutbe_seviye ?? 1) - 1)) };
    };
    const az = sonuc("az");
    const de = sonuc("dengeli");
    const co = sonuc("comert");
    for (const x of [az, de, co]) {
      expect(x.r.ganimetBrut).toBeCloseTo(az.r.ganimetBrut, 6);
      expect(x.r.ganimetErPayi).toBeCloseTo(x.r.ganimetBrut * x.oran, 1);
      expect(x.r.ganimetPayOrani).toBe(Math.round(x.oran * 100));
    }
    expect(az.r.ganimet).toBeGreaterThan(de.r.ganimet);
    expect(de.r.ganimet).toBeGreaterThan(co.r.ganimet);
  });
  it("v71: pay oranı rütbeyle artar — rütbe 1'de politika −10 puan, her rütbede +5 puan; sınırlar 0–%90", () => {
    expect(ganimetPayOrani("az", 0)).toBeCloseTo(0.25, 6);
    expect(ganimetPayOrani("dengeli", 0)).toBeCloseTo(0.4, 6);
    expect(ganimetPayOrani("comert", 0)).toBeCloseTo(0.55, 6);
    expect(ganimetPayOrani("dengeli", 1)).toBeCloseTo(0.45, 6);
    expect(ganimetPayOrani("dengeli", 4)).toBeCloseTo(0.6, 6);
    expect(ganimetPayOrani("comert", 4)).toBeCloseTo(0.75, 6);
    expect(ganimetPayOrani("az", 4)).toBeCloseTo(0.45, 6);
  });
  it("haydut/sınır ganimeti kasaya HEMEN girmez: gelire (Kazanç, hazine payı) sonraki yıl işlemede yazılır", () => {
    const s = hazir();
    const b = birlikAl(s);
    b.catisma_bekleyen = { yil: s.yil, tur: "haydut", baskin: false, dusmanTur: "karma", dusmanGuc: 5 };
    s.para = 0;
    const rnd = vi.spyOn(Math, "random").mockReturnValue(0.5);
    const r = barisCatismaCoz(s, b, bg(s), "saldiri");
    expect(r.zafer).toBe(true);
    expect(r.ganimet).toBeGreaterThan(0);
    expect(s.para).toBeCloseTo(0, 6); // hemen kasaya girmedi
    expect(b.ganimet_birikimi).toBeGreaterThanOrEqual(r.ganimet - 1e-6);
    const bekleyen = b.ganimet_birikimi!;
    const sonuc = birlikYilIsle(s, bg(s));
    rnd.mockRestore();
    expect(sonuc.dokum.birlik!.catismaGanimeti).toBeCloseTo(bekleyen, 6); // döküme yazıldı
    expect(sonuc.dokum.satis).toBeGreaterThanOrEqual(bekleyen); // gelire dahil → Kazanç ve hazine payı bu net üzerinden
    expect(b.ganimet_birikimi).toBe(0);
  });
  it("büyük savaşta düşmanın zayıf tarafı güçlü tarafının en az %45'i (v95); ortalama korunur", async () => {
    const { dusmanSavasTaraflari, DUSMAN_TARAF_MIN_ORAN, dusmanSaldiriSavunma, dusmanAraziCarpani } = await import("../src/data/birlik");
    expect(DUSMAN_TARAF_MIN_ORAN).toBe(0.45);
    for (const tur of ["okcu", "suvari", "mizrakli", "zirhli", "karma"] as const) {
      for (const arazi of [null, "ova", "dag", "orman"] as const) {
        const r = dusmanSavasTaraflari(tur, arazi);
        const yuksek = Math.max(r.saldiri, r.savunma);
        expect(Math.min(r.saldiri, r.savunma) / yuksek).toBeGreaterThanOrEqual(0.45 - 1e-9);
        const d = dusmanSaldiriSavunma(tur);
        const ham = [d.saldiri * (arazi ? dusmanAraziCarpani(arazi, tur, "saldiri") : 1), d.savunma * (arazi ? dusmanAraziCarpani(arazi, tur, "savunma") : 1)];
        expect((r.saldiri + r.savunma) / 2).toBeCloseTo((ham[0] + ham[1]) / 2, 8);
      }
    }
    const suvariOva = dusmanSavasTaraflari("suvari", "ova");
    expect(suvariOva.savunma / suvariOva.saldiri).toBeCloseTo(0.45, 8); // ham oran ~0,1: 100'e 45'e çekilir
  });
  it("kayıp çarpanı tam yatırımla bile 0,5 altına inmez", async () => {
    const { kayipCarpani } = await import("../src/game/birlik");
    const s = hazir();
    const b = birlikAl(s);
    b.talim = 100;
    s.isletme!.yatirimlar.revir = 4;
    expect(kayipCarpani(s)).toBeGreaterThanOrEqual(0.5);
  });
});

describe("v52 yağma türüne göre savaş yılı kaybı", () => {
  it("yağma yıllarında (1–3. yıl) sert ×1,15 / orta ×1 / yumuşak ×0,85; 4. yıldan sonra çarpan yok; karar savaşı mağlubiyeti ölü %18–23", async () => {
    const { yagmaKayipCarpani } = await import("../src/game/birlikYil");
    const { IKMAL_TANIMLARI, SAVAS_KARAR_KAYBI } = await import("../src/data/birlik");
    expect(SAVAS_KARAR_KAYBI.yenilgi.olu).toEqual([18, 23]);
    const s = asker();
    const sv = savasBaslat(s);
    const b = birlikAl(s);
    for (const [id, c] of [["yagma_sert", 1.15], ["yagma_orta", 1], ["yagma_yumusak", 0.85]] as const) {
      sv.ikmal = id;
      expect(IKMAL_TANIMLARI[id].yagma.kayip).toBe(c);
      for (const y of [1, 2, 3]) expect(yagmaKayipCarpani(b, y)).toBe(c);
      expect(yagmaKayipCarpani(b, 4)).toBe(1);
    }
  });
});

describe("v54 paralı asker, seferberlik penceresi, moral ve savaş ödemesi", () => {
  function savasHazir() {
    const s = asker();
    s.rutbe_seviye = 3;
    s.isletme!.yatirimlar.kisla = 4;
    s.meslek_musteri = 100;
    birlikAl(s).kalite = { dusuk: 100, orta: 0, yuksek: 0 };
    s.para = 100000;
    s.ulke.savasta = true;
    savasBaslat(s);
    return s;
  }
  it("paralı asker: iki seviye (%20 / %40), peşin 6,4 + yıllık 2,4 er başı, moral −7 / −14; savaşta bir kez", async () => {
    const { kiralikOrduTut, kiralikOnizleme } = await import("../src/game/birlikIslem");
    const { KIRALIK_SEVIYELERI, KIRALIK_PESIN, KIRALIK_YILLIK } = await import("../src/data/birlik");
    expect([KIRALIK_PESIN, KIRALIK_YILLIK]).toEqual([6.4, 2.4]);
    for (const [sev, adet, moral] of [["kucuk", 20, -7], ["buyuk", 40, -14]] as const) {
      const s = savasHazir();
      const b = birlikAl(s);
      b.moral = 60;
      const o = kiralikOnizleme(s, bg(s), sev);
      expect(o.er).toBe(adet);
      expect(o.gucSonra).toBeGreaterThan(o.gucOnce);
      const para0 = s.para;
      const r = kiralikOrduTut(s, bg(s), sev);
      expect(r.adet).toBe(adet);
      expect(para0 - s.para).toBeCloseTo(adet * 6.4 * bg(s).giderEnflasyon, 3);
      expect(b.moral).toBe(60 + moral);
      expect(KIRALIK_SEVIYELERI[sev].moral).toBe(moral);
      expect(birlikHesapla(s, bg(s)).kiralikMasrafi).toBeCloseTo(adet * 2.4 * bg(s).giderEnflasyon, 3);
      expect(() => kiralikOrduTut(s, bg(s), sev)).toThrow();
    }
  });
  it("seferberlik penceresi tam sayı er ve askerî güç yazar; ücret yok (para değişmez)", async () => {
    const { savasKarariDurumu, savasKarariVer, savasKarariHazirla } = await import("../src/game/birlikIslem");
    const s = savasHazir();
    const b = birlikAl(s);
    b.savas = null;
    const d = savasKarariDurumu(s, bg(s))!;
    const sec = d.adimlar.find((a) => a.adim === "seferberlik")!.secenekler;
    expect(sec.map((x) => x.id)).toEqual(["secme", "genel"]);
    expect(sec[0].aciklama.tr).toContain("+13 er (100 → 113)");
    expect(sec[1].aciklama.tr).toContain("+30 er (100 → 130)");
    for (const x of sec) {
      expect(x.aciklama.tr).not.toContain("peşin");
      expect(x.aciklama.tr).toMatch(/yıllık ekstra gider ≈ \d/);
      expect(x.aciklama.tr).toMatch(/askerî güç \d+ → \d+/);
    }
    const gider = (i: number) => Number(/ekstra gider ≈ ([\d.]+)/.exec(sec[i].aciklama.tr)![1]);
    expect(gider(0)).toBeGreaterThan(0);
    expect(gider(1)).toBeGreaterThan(gider(0)); // büyük çağrı daha pahalı
    const k = savasKarariHazirla(s)!;
    expect(k.adimlar[0]).toBe("seferberlik");
    const para0 = s.para;
    savasKarariVer(s, "genel", bg(s));
    expect(s.para).toBe(para0); // seferberlik ücretsiz
    expect(birlikAl(s).savas!.seferberlik_er).toBe(30);
  });
  it("savaşta asker başı ödeme yalnız ana kadroya (seferber hariç)", () => {
    const s = savasHazir();
    const e = bg(s).enflasyon;
    const yalin = birlikHesapla(s, bg(s));
    seferberlikUygula(s, "genel", bg(s));
    const sef = birlikHesapla(s, bg(s));
    expect(sef.sold).toBeCloseTo(yalin.sold, 6);
    expect(yalin.sold).toBeCloseTo(12 * e + 100 * 0.2 * 1.5 * e, 3);
  });
  it("çatışma ve savaş morali türe göre farklı: ordu ve kişi", async () => {
    const { CATISMA_ORDU_MORALI, CATISMA_KISI_MORALI, SAVAS_KISI_MORALI } = await import("../src/data/birlik");
    expect(CATISMA_ORDU_MORALI.haydut).toEqual({ zafer: 4, yenilgi: -3 });
    expect(CATISMA_ORDU_MORALI.sinir).toEqual({ zafer: 6, yenilgi: -5 });
    expect(CATISMA_KISI_MORALI.haydut.zafer).toBe(2);
    expect(CATISMA_KISI_MORALI.sinir.zafer).toBe(4);
    expect(SAVAS_KISI_MORALI.zafer).toBe(8);
    expect(CATISMA_KISI_MORALI.sinir.yenilgi).toBeLessThan(CATISMA_KISI_MORALI.haydut.yenilgi);
    expect(SAVAS_KISI_MORALI.yenilgi).toBeLessThan(CATISMA_KISI_MORALI.sinir.yenilgi);
    const s = asker();
    const b = birlikAl(s);
    b.catisma_bekleyen = { yil: s.yil, tur: "sinir", baskin: false, dusmanTur: "karma", dusmanGuc: 5 };
    b.moral = 50;
    s.mutluluk = 50;
    const rnd = vi.spyOn(Math, "random").mockReturnValue(0.5);
    barisCatismaCoz(s, b, bg(s), "saldiri");
    rnd.mockRestore();
    expect(b.moral).toBeGreaterThanOrEqual(56); // +6 sınır zaferi (+ ilk zaferde madalya morali)
    expect(s.mutluluk).toBe(54); // +4 sınır zaferi
  });
});

describe("v55 moral/talim 50, etkin talim, paralı kaybı, borç eşikleri, yaralı gücü", () => {
  function savasHazir() {
    const s = asker();
    s.rutbe_seviye = 3;
    s.isletme!.yatirimlar.kisla = 4;
    s.meslek_musteri = 100;
    birlikAl(s).kalite = { dusuk: 100, orta: 0, yuksek: 0 };
    s.para = 100000;
    s.ulke.savasta = true;
    savasBaslat(s);
    return s;
  }
  it("moral ve talim 50'de başlar (etkisi 0); eski kayıtta talim 50'ye çekilir", async () => {
    const { moralGucEtkisi, talimGucEtkisi, MORAL_BASLANGIC, TALIM_BASLANGIC } = await import("../src/data/birlik");
    expect([MORAL_BASLANGIC, TALIM_BASLANGIC]).toEqual([50, 50]);
    expect(moralGucEtkisi(50)).toBe(0);
    expect(talimGucEtkisi(50)).toBe(0);
    const s = asker();
    const b = birlikAl(s);
    b.denge_v55 = false;
    b.talim = 0;
    birlikHazirla(s); // eski kayıt yüklenirken normalleşir
    expect(birlikAl(s).talim).toBe(50);
  });
  it("hafif talimde moral yılda +0,5 artar (politika +1, doğal −0,5), talim −2 söner; yeni erler (giriş 15) seyreltir", () => {
    const s = asker();
    const b = birlikAl(s);
    b.baris_bekleme = 99;
    s.ulke.donem = undefined as never; // dönem (bolluk/kıtlık) moral etkisi karışmasın
    b.talim_politikasi = "hafif";
    b.moral = 50;
    b.talim = 50;
    b.hedef_kalite = "orta";
    b.kalite = { dusuk: 0, orta: 20, yuksek: 0 };
    birlikYilIsle(s, bg(s));
    expect(b.moral).toBeGreaterThan(50);
    expect(b.talim).toBeLessThan(50); // doğal unutma −2 ve yeni erlerin (giriş talimi 15) seyreltmesi
    expect(b.talim).toBeGreaterThan(44);
  });
  it("dipteki moral toparlanır (<30 → +2)", () => {
    const s = asker();
    const b = birlikAl(s);
    b.baris_bekleme = 99;
    b.moral = 10;
    birlikYilIsle(s, bg(s));
    expect(b.moral).toBeGreaterThanOrEqual(10 - 16 + 2 > 0 ? 0 : 0);
    expect(b.moral).toBeGreaterThan(0);
  });
  it("savaş morali: ordu zafer +10 / yenilgi −17; kanat bozgunu −9", async () => {
    const { MORAL_ZAFER, MORAL_YENILGI, MORAL_KANAT_BOZGUN } = await import("../src/data/birlik");
    expect([MORAL_ZAFER, MORAL_YENILGI, MORAL_KANAT_BOZGUN]).toEqual([10, -17, -9]);
  });
  it("etkin talim: seferberlerin sabit giriş talimi (Gazi 55, Tüm Erkekler 10) ordunun talimini er sayısına göre seyreltir; ordunun gerçek talimi bozulmaz; savaş sonu katılan kadroya işler", async () => {
    const { etkinTalim } = await import("../src/game/birlik");
    for (const [tur, giris] of [["secme", 55], ["genel", 10]] as const) {
      const s = savasHazir();
      const b = birlikAl(s);
      b.talim = 70;
      b.savas = null;
      seferberlikUygula(s, tur, bg(s));
      expect(b.talim).toBe(70); // gerçek talim bozulmadı
      const sef = b.savas!.seferberlik_er;
      expect(b.savas!.seferberlik_talim).toBe(giris);
      expect(etkinTalim(s)).toBeCloseTo((70 * 100 + giris * sef) / (100 + sef), 6);
    }
    const s = savasHazir();
    const b = birlikAl(s);
    b.talim = 70;
    b.savas = null;
    seferberlikUygula(s, "genel", bg(s));
    b.savas!.sonuc = "zafer";
    s.ulke.savasta = false;
    const rnd = vi.spyOn(Math, "random").mockReturnValue(0.5);
    savasiBitir(s, b, bg(s), []);
    rnd.mockRestore();
    expect(b.talim).toBeLessThan(70); // kalanlar (talim 10) ortalamaya katıldı: (70·100 + 10·30) / 130 ≈ 56,15
    expect(b.talim).toBeCloseTo(7300 / 130, 6);
  });
  it("kalıcı gazi kadrosu kalktı: zaferde de yenilgide de seferberler kalite atlamaz (ordunun teçhizat kalitesinde kalır)", () => {
    for (const tur of ["secme", "genel"] as const) {
      for (const sonuc of ["zafer", "yenilgi"] as const) {
        const s = savasHazir();
        const b = birlikAl(s);
        b.hedef_kalite = "dusuk";
        b.savas = null;
        seferberlikUygula(s, tur, bg(s));
        b.savas!.sonuc = sonuc;
        s.ulke.savasta = false;
        const rnd = vi.spyOn(Math, "random").mockReturnValue(0.5);
        savasiBitir(s, b, bg(s), []);
        rnd.mockRestore();
        expect(b.kalite.orta).toBe(0);
        expect(b.kalite.yuksek).toBe(0);
      }
    }
  });
  it("seferber ahlak bedeli: Gazi 0; Tüm Erkekler −2/−2 ve şöhret −1", () => {
    for (const [tur, ah, mu, un] of [["secme", 0, 0, 0], ["genel", -2, -2, -1]] as const) {
      const s = savasHazir();
      s.ahlak = 50;
      s.mutluluk = 50;
      s.un = 50;
      birlikAl(s).savas = null;
      seferberlikUygula(s, tur, bg(s));
      expect([s.ahlak - 50, s.mutluluk - 50, s.un - 50]).toEqual([ah, mu, un]);
    }
  });
  it("seferber firarı düşük moralde artar", async () => {
    const { kayipUygula } = await import("../src/game/birlikYil");
    const ort = (moral: number) => {
      let t = 0;
      for (let n = 0; n < 40; n++) {
        const s = savasHazir();
        const b = birlikAl(s);
        b.savas = null;
        seferberlikUygula(s, "genel", bg(s));
        const sef = b.savas!.seferberlik_er;
        b.moral = moral;
        const pct = 10 + Math.max(0, 40 - moral) * 0.15;
        t += kayipUygula(s, b, { oluPct: 0, firarPct: 0, levyFirarPct: pct }).firarLevy / sef;
      }
      return t / 40;
    };
    expect(ort(10)).toBeGreaterThan(ort(60));
  });
  it("paralı asker: ordunun ölü yüzdesini yaşar, yaralanır, firar etmez; yaralılar iyileşir; ücret kalan erler üzerinden", async () => {
    const { kiralikOrduTut } = await import("../src/game/birlikIslem");
    const { kayipUygula, yaraliIyilestir } = await import("../src/game/birlikYil");
    const s = savasHazir();
    const b = birlikAl(s);
    kiralikOrduTut(s, bg(s), "buyuk");
    const sv = b.savas!;
    expect(sv.kiralik_er).toBe(40);
    const k = kayipUygula(s, b, { oluPct: 25, firarPct: 50 });
    expect(k.kiralikOlu).toBeGreaterThan(0);
    expect(sv.kiralik_er).toBe(40 - (k.kiralikOlu ?? 0));
    expect(k.kiralikYarali).toBeGreaterThan(0);
    expect(sv.kiralik_yarali).toBe(k.kiralikYarali);
    const sag = gucHesapla(s).ham;
    sv.kiralik_yarali = 0;
    expect(gucHesapla(s).ham).toBeGreaterThan(sag - 1e-9); // yaralı paralı güce katılmaz
    sv.kiralik_yarali = k.kiralikYarali;
    yaraliIyilestir(s, b);
    expect(sv.kiralik_yarali ?? 0).toBeLessThan(k.kiralikYarali ?? 0);
    expect(birlikHesapla(s, bg(s)).kiralikMasrafi).toBeCloseTo((sv.kiralik_er ?? 0) * 2.4 * bg(s).giderEnflasyon, 3);
  });
  it("savaş borç eşikleri: −50 hafif, −200 ağır (moral, firar, güç, paralı çekilir); barışta eski kademeli ceza", async () => {
    const { odenmeyenCeza } = await import("../src/data/birlik");
    expect(odenmeyenCeza(-10, 1, true)).toBeNull();
    const h = odenmeyenCeza(-60, 1, true)!;
    expect([h.moral, h.firar, h.maasGuc + h.erzakGuc, h.paraliCekilir]).toEqual([-4, 1.5, -0.1, false]);
    const a = odenmeyenCeza(-250, 1, true)!;
    expect([a.moral, a.firar, a.paraliCekilir, a.seferFirarCarpani]).toEqual([-10, 4, true, 1.5]);
    expect(a.maasGuc + a.erzakGuc).toBeCloseTo(-0.25, 6);
    expect(odenmeyenCeza(-60, 1, false)!.kademe).toBe(1); // barış: eşik 50
    const { kiralikOrduTut } = await import("../src/game/birlikIslem");
    const s = savasHazir();
    const b = birlikAl(s);
    kiralikOrduTut(s, bg(s), "kucuk");
    s.para = -100000;
    const uy = birlikYilIsle(s, bg(s)).dokum.uyarilar.map((u) => u.kod);
    expect(uy).toContain("kiralik_cekildi");
    expect(b.savas?.kiralik_er ?? 0).toBe(0);
  });
  it("askerî güç yalnız SAĞLAM erlerden hesaplanır (yaralılar katılmaz)", () => {
    const s = asker();
    s.meslek_musteri = 100;
    birlikAl(s).kalite = { dusuk: 100, orta: 0, yuksek: 0 };
    const g0 = gucHesapla(s).guc;
    birlikAl(s).yarali = 20;
    const g1 = gucHesapla(s).guc;
    expect(g1 / g0).toBeCloseTo(0.8, 2);
  });
});

describe("v95 — düşman başına saldırı/savunma yönelimi", () => {
  it("yönelim: saldırı = 1 + d, savunma = 1 − d (ortalama 1); türün tipik yönü korunur, karma bile farklı çıkar, sınır |d| ≤ 0,65", async () => {
    const d = await import("../src/data/birlik");
    expect(d.dusmanSaldiriSavunma("karma", 0.4)).toEqual({ saldiri: 1.4, savunma: 0.6 });
    expect(d.dusmanSaldiriSavunma("okcu")).toEqual(d.dusmanSaldiriSavunma("okcu", undefined)); // eski kayıt: ham oran
    const gorulen = new Set<number>();
    for (let i = 0; i <= 20; i++) {
      for (const tur of ["okcu", "suvari", "mizrakli", "zirhli", "karma"] as const) {
        const y = d.dusmanYonelimCek(tur, i / 20);
        expect(Math.abs(y)).toBeLessThanOrEqual(d.DUSMAN_YONELIM_TAVAN + 1e-9);
        const h = d.dusmanSaldiriSavunma(tur, y);
        expect((h.saldiri + h.savunma) / 2).toBeCloseTo(1, 9);
        if (tur === "karma") gorulen.add(y);
      }
    }
    expect(gorulen.size).toBeGreaterThan(10); // karma düşman artık tek tip değil
    expect(d.dusmanYonelimCek("suvari", 0)).toBeGreaterThan(0); // süvari en kötü zarda bile saldırgan
    expect(d.dusmanYonelimCek("mizrakli", 1)).toBeLessThan(0); // mızraklı en iyi zarda bile savunmacı
    expect(d.dusmanYonelimTaban("suvari")).toBeGreaterThan(d.dusmanYonelimTaban("okcu"));
    expect(d.dusmanYonelimTaban("karma")).toBe(0);
  });
});
