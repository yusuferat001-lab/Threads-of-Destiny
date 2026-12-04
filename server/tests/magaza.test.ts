import { techizatToplami } from "../src/game/techizat";
import { describe, it, expect, vi, afterEach } from "vitest";
import {
  createCharacter,
  mesleğiSec,
  magazaFiyatiHesapla,
  envanterBozulmasiUygula,
  magazaVitriniYenile,
  temelMagazaKilitliMi,
  TEMEL_MAGAZA_KILIT_SURESI_YIL,
  ilkDonemOlustur,
} from "../src/game/stateManager";
import {
  yeniOyun,
  mesleğiAta,
  magazaConfigGetir,
  magazadanSatinAl,
  magazaEsyasiniSat,
  envanterEsyasiKullan,
  hediyeEt,
} from "../src/game/gameEngine";
import { MAGAZA_ESYALARI, magazaEsyasiTanimiGetir } from "../src/data/magazaEsyalari";
import type { CharacterState } from "../src/types";

function taze(): CharacterState {
  const state = createCharacter("Orta Çağ", "Fransa", "kasaba");
  mesleğiSec(state, "Tüccar");
  state.para = 2000;
  // Rastgele başlangıç dönemi (kıtlık çıkabilir) karşılaştırmaları bozmasın: sabit durgunluk.
  state.ulke.donem = ilkDonemOlustur(state.yil, "durgunluk");
  state.ulke.donem.bitisYili = state.yil + 50;
  state.ulke.ekonomi = "normal";
  return state;
}

afterEach(() => {
  vi.restoreAllMocks(); // sifa zar testlerindeki Math.random mock'u diğer testlere sızmasın
});

/** Koleksiyon eşyaları yalnız vitrindeyken satılır; testleri rastgeleliğe bırakmamak için vitrini sabitler. */
function vitrineKoy(state: CharacterState, ...idler: string[]) {
  state.magaza_vitrin = { yenileme_yili: state.yil + 100, idler };
}

describe("mağaza kataloğu — fiyat/etki dengesi mantıklı olmalı", () => {
  it("her sifa eşyası için: fiyat arttıkça toplam (saglik+mutluluk) etki de artar", () => {
    const sifaEsyalari = [...MAGAZA_ESYALARI.filter((e) => e.kategori === "sifa")].sort(
      (a, b) => a.tabanFiyat - b.tabanFiyat
    );
    let oncekiToplamEtki = -Infinity;
    for (const esya of sifaEsyalari) {
      const toplamEtki = (esya.saglikEtkisi ?? 0) + (esya.mutlulukEtkisi ?? 0);
      expect(toplamEtki).toBeGreaterThan(oncekiToplamEtki);
      oncekiToplamEtki = toplamEtki;
    }
  });

  it("ucuz sifa eşyaları sadece sağlık verir, pahalı olanlar hem sağlık hem mutluluk verir", () => {
    const ucuzEsyalar = MAGAZA_ESYALARI.filter((e) => e.kategori === "sifa" && e.tabanFiyat < 30);
    const pahaliEsyalar = MAGAZA_ESYALARI.filter((e) => e.kategori === "sifa" && e.tabanFiyat >= 30);
    expect(ucuzEsyalar.length).toBeGreaterThan(0);
    expect(pahaliEsyalar.length).toBeGreaterThan(0);
    for (const esya of ucuzEsyalar) {
      expect(esya.saglikEtkisi).toBeGreaterThan(0);
      expect(esya.mutlulukEtkisi ?? 0).toBe(0);
    }
    for (const esya of pahaliEsyalar) {
      expect(esya.saglikEtkisi ?? 0).toBeGreaterThan(0);
      expect(esya.mutlulukEtkisi ?? 0).toBeGreaterThan(0);
    }
  });

  it("her sifa eşyasının ömrü 7-12 yıl arasındadır", () => {
    for (const esya of MAGAZA_ESYALARI.filter((e) => e.kategori === "sifa")) {
      expect(esya.omurYil).toBeGreaterThanOrEqual(7);
      expect(esya.omurYil).toBeLessThanOrEqual(12);
    }
  });

  it("luks eşyalarda omurYil tanımlı değildir (çürümez)", () => {
    for (const esya of MAGAZA_ESYALARI.filter((e) => e.kategori === "luks")) {
      expect(esya.omurYil).toBeUndefined();
    }
  });
});

describe("mağaza fiyatı — dünya durumuna göre dinamik", () => {
  it("şifa eşyası kıtlıkta pahalanır", () => {
    const otlar = magazaEsyasiTanimiGetir("sifali_otlar");
    const normal = taze();
    const kitlik = taze();
    kitlik.ulke.kriz = { tur: "kitlik", bitisYili: 9999 };
    expect(magazaFiyatiHesapla(otlar, kitlik)).toBeGreaterThan(magazaFiyatiHesapla(otlar, normal));
  });

  it("lüks eşya savaşta ucuzlar, altın çağda pahalanır (tüketimin tersi yönde)", () => {
    const mucevher = magazaEsyasiTanimiGetir("degerli_mucevher");
    const normal = taze();
    const savas = taze();
    savas.ulke.savasta = true;
    const altinCag = taze();
    altinCag.ulke.kriz = { tur: "altin_cag", bitisYili: 9999 };
    expect(magazaFiyatiHesapla(mucevher, savas)).toBeLessThan(magazaFiyatiHesapla(mucevher, normal));
    expect(magazaFiyatiHesapla(mucevher, altinCag)).toBeGreaterThan(magazaFiyatiHesapla(mucevher, normal));
  });
});

describe("envanterBozulmasiUygula — yıl bazlı bozulma + lüks bakım masrafı", () => {
  it("sifa: kalanYil geçen yıl kadar azalır, 0'a inince eşya silinir (tur değil YIL sayısına göre)", () => {
    const state = taze();
    state.magaza_envanteri = [
      { id: "a", katalogId: "kaliteli_erzak", ad: "Kaliteli Erzak Sepeti", simge: "🧺", kategori: "sifa", alisYili: state.yil, kalanYil: 7 },
    ];
    let sonuc = envanterBozulmasiUygula(state, 2); // bir turda 2 yıl geçmiş olsun
    expect(sonuc.cozulenler).toHaveLength(0);
    expect(state.magaza_envanteri[0].kalanYil).toBe(5);

    sonuc = envanterBozulmasiUygula(state, 5); // kalan 5 yılı da tüketsin
    expect(sonuc.cozulenler).toEqual(["Kaliteli Erzak Sepeti"]);
    expect(state.magaza_envanteri).toHaveLength(0);
  });

  it("luks: kalanYil dolunca eşya SİLİNMEZ, ~%20 bakım masrafı çıkar ve sayaç sıfırlanır", () => {
    const state = taze();
    state.magaza_envanteri = [
      { id: "b", katalogId: "degerli_mucevher", ad: "Değerli Mücevher", simge: "💎", kategori: "luks", alisYili: state.yil, kalanYil: 1 },
    ];
    const oncekiPara = state.para;
    const sonuc = envanterBozulmasiUygula(state, 1);

    expect(state.magaza_envanteri).toHaveLength(1); // silinmedi
    expect(sonuc.bakimOdemeleri).toHaveLength(1);
    expect(sonuc.bakimOdemeleri[0].ad).toBe("Değerli Mücevher");
    expect(state.para).toBeLessThan(oncekiPara);
    // ~%20 (130-180 taban değer aralığında mantıklı bir masraf)
    const masraf = oncekiPara - state.para;
    expect(masraf).toBeGreaterThan(5);
    expect(masraf).toBeLessThan(80);
    // yeniden 8-10 yıl aralığına sıfırlanmış olmalı
    expect(state.magaza_envanteri[0].kalanYil).toBeGreaterThanOrEqual(8);
    expect(state.magaza_envanteri[0].kalanYil).toBeLessThanOrEqual(10);
  });

  it("bakım masrafının son basamağı asla 0 ya da 5 olmaz", () => {
    const state = taze();
    for (let i = 0; i < 30; i++) {
      state.magaza_envanteri = [
        { id: `x${i}`, katalogId: "antika_eser", ad: "Antika Eser", simge: "🏛️", kategori: "luks", alisYili: state.yil, kalanYil: 1 },
      ];
      const oncekiPara = state.para;
      const sonuc = envanterBozulmasiUygula(state, 1);
      const masraf = Math.round(oncekiPara - state.para);
      expect(masraf % 10).not.toBe(0);
      expect(masraf % 10).not.toBe(5);
      expect(sonuc.bakimOdemeleri).toHaveLength(1);
    }
  });

  it("yasArtisi<=0 iken hiçbir şey değişmez", () => {
    const state = taze();
    state.magaza_envanteri = [
      { id: "c", katalogId: "kaliteli_erzak", ad: "Kaliteli Erzak Sepeti", simge: "🧺", kategori: "sifa", alisYili: state.yil, kalanYil: 7 },
    ];
    const sonuc = envanterBozulmasiUygula(state, 0);
    expect(sonuc.cozulenler).toHaveLength(0);
    expect(sonuc.bakimOdemeleri).toHaveLength(0);
    expect(state.magaza_envanteri[0].kalanYil).toBe(7);
  });
});

describe("temelMagazaKilitliMi — sifa kategorisi satın alma kilidi", () => {
  it("kilit yokken false döner", () => {
    const state = taze();
    expect(temelMagazaKilitliMi(state)).toBe(false);
  });

  it("kilit bitiş yılına ulaşılınca açılır", () => {
    const state = taze();
    state.magaza_temel_kilit_bitis_yili = state.yil + 3;
    expect(temelMagazaKilitliMi(state)).toBe(true);
    state.yil += 3;
    expect(temelMagazaKilitliMi(state)).toBe(false);
  });
});

describe("gameEngine entegrasyonu — mağaza/envanter aksiyonları", () => {
  it("magazadanSatinAl: sifa eşyası parayı düşürür, envantere ekler, TÜM sifa kategorisini kilitler", async () => {
    const state = await yeniOyun("Orta Çağ", "Fransa", "kasaba");
    await mesleğiAta(state.id, "Tüccar");
    state.para = 500;
    const oncekiSaglik = state.saglik;

    const sonuc = await magazadanSatinAl(state.id, "kaliteli_erzak");
    expect(sonuc.state.para).toBeLessThan(500);
    expect(sonuc.state.magaza_envanteri).toHaveLength(1);
    expect(sonuc.state.saglik).toBe(oncekiSaglik); // kullanılmadan etki uygulanmaz
    expect(sonuc.state.magaza_temel_kilit_bitis_yili).toBe(sonuc.state.yil + TEMEL_MAGAZA_KILIT_SURESI_YIL);

    // Aynı ya da başka bir sifa eşyası artık alınamaz
    await expect(magazadanSatinAl(state.id, "sifali_otlar")).rejects.toThrow();
  });

  it("kilit süresi geçince sifa alışverişi yeniden açılır", async () => {
    const state = await yeniOyun("Orta Çağ", "Fransa", "kasaba");
    await mesleğiAta(state.id, "Tüccar");
    state.para = 500;
    await magazadanSatinAl(state.id, "kaliteli_erzak");

    state.yil += TEMEL_MAGAZA_KILIT_SURESI_YIL; // kilidi manuel olarak süresi doldur
    state.para = 500;
    const sonuc = await magazadanSatinAl(state.id, "sifali_otlar");
    expect(sonuc.state.magaza_envanteri).toHaveLength(2);
  });

  it("magazadanSatinAl: luks eşya ünü hemen artırır, aynı eşya bir daha satın alınamaz", async () => {
    const state = await yeniOyun("Orta Çağ", "Fransa", "kasaba");
    await mesleğiAta(state.id, "Tüccar");
    state.para = 1000;
    vitrineKoy(state, "ipek_hali", "nadide_tablo");
    const oncekiUn = state.un;

    const sonuc = await magazadanSatinAl(state.id, "ipek_hali");
    expect(sonuc.state.un).toBeGreaterThan(oncekiUn);
    expect(sonuc.state.magaza_envanteri[0].kategori).toBe("luks");

    state.para = 1000;
    await expect(magazadanSatinAl(state.id, "ipek_hali")).rejects.toThrow();
    // Farklı bir luks eşya (kategori kilidi yok, sadece kendi türünde tekil) hâlâ alınabilir
    const ikinciLuks = await magazadanSatinAl(state.id, "nadide_tablo");
    expect(ikinciLuks.state.magaza_envanteri).toHaveLength(2);
  });

  it("geri satış: ödenenin %60–75'i verilir, eşya çıkar, ün geri alınmaz, şifa satılamaz", async () => {
    const state = await yeniOyun("Orta Çağ", "Fransa", "kasaba");
    await mesleğiAta(state.id, "Tüccar");
    state.para = 2000;
    vitrineKoy(state, "ipek_hali", "tz_tuccar_oc_kar");
    const al = await magazadanSatinAl(state.id, "tz_tuccar_oc_kar");
    const esya = al.state.magaza_envanteri[0];
    expect(esya.kategori).toBe("techizat");
    expect(esya.kalanYil).toBeNull();
    expect(esya.satis_orani!).toBeGreaterThanOrEqual(0.6);
    expect(esya.satis_orani!).toBeLessThanOrEqual(0.75);
    expect(techizatToplami(state).kar).toBeCloseTo(0.04);
    const para = state.para;
    const sat = await magazaEsyasiniSat(state.id, esya.id);
    expect(sat.gelir).toBe(Math.round(esya.odenen! * esya.satis_orani!));
    expect(sat.gelir).toBeLessThan(esya.odenen!);
    expect(state.para).toBeCloseTo(para + sat.gelir, 5);
    expect(state.magaza_envanteri).toHaveLength(0);
    expect(techizatToplami(state).kar).toBe(0); // etki kalktı
    // şifa satılamaz
    state.magaza_temel_kilit_bitis_yili = null;
    await magazadanSatinAl(state.id, "kaliteli_erzak");
    await expect(magazaEsyasiniSat(state.id, state.magaza_envanteri[0].id)).rejects.toThrow();
  });

  it("magazaConfigGetir: kilitli/sahip alanları doğru yansıtır", async () => {
    const state = await yeniOyun("Orta Çağ", "Fransa", "kasaba");
    await mesleğiAta(state.id, "Tüccar");
    state.para = 1000;
    vitrineKoy(state, "ipek_hali", "nadide_tablo");
    await magazadanSatinAl(state.id, "ipek_hali");
    await magazadanSatinAl(state.id, "kaliteli_erzak");

    const katalog = await magazaConfigGetir(state.id);
    const ipekHali = katalog.find((k) => k.id === "ipek_hali")!;
    expect(ipekHali.sahipMi).toBe(true);

    const digerSifa = katalog.find((k) => k.id === "sifali_otlar")!;
    expect(digerSifa.kilitli).toBe(true);
    expect(digerSifa.kilitAciklamasi).toBeTruthy();
  });

  it("envanterEsyasiKullan: olumlu zar gelince sağlık artar ve eşya envanterden düşer", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0); // r=0 < pPozitif → tam olumlu dal
    const state = await yeniOyun("Orta Çağ", "Fransa", "kasaba");
    await mesleğiAta(state.id, "Tüccar");
    state.para = 500;
    state.saglik = 50;
    const satinAlma = await magazadanSatinAl(state.id, "sifali_merhem");
    const esyaId = satinAlma.state.magaza_envanteri[0].id;

    const sonuc = await envanterEsyasiKullan(state.id, esyaId);
    expect(sonuc.state.saglik).toBeGreaterThan(50);
    expect(sonuc.state.magaza_envanteri).toHaveLength(0);
  });

  it("envanterEsyasiKullan: ters tepen zar gelince sağlık düşer, eşya yine tükenir", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0.99); // r=0.99 > pPozitif+0.10 → ters tepme dalı
    const state = await yeniOyun("Orta Çağ", "Fransa", "kasaba");
    await mesleğiAta(state.id, "Tüccar");
    state.para = 500;
    state.saglik = 50;
    const satinAlma = await magazadanSatinAl(state.id, "sifali_merhem");
    const esyaId = satinAlma.state.magaza_envanteri[0].id;

    const sonuc = await envanterEsyasiKullan(state.id, esyaId);
    expect(sonuc.state.saglik).toBeLessThan(50);
    expect(sonuc.state.magaza_envanteri).toHaveLength(0);
  });

  it("envanterEsyasiKullan: lüks eşya kullanılamaz, envanterde kalır", async () => {
    const state = await yeniOyun("Orta Çağ", "Fransa", "kasaba");
    await mesleğiAta(state.id, "Tüccar");
    state.para = 1000;
    vitrineKoy(state, "antika_eser");
    const satinAlma = await magazadanSatinAl(state.id, "antika_eser");
    const esyaId = satinAlma.state.magaza_envanteri[0].id;

    await expect(envanterEsyasiKullan(state.id, esyaId)).rejects.toThrow();
    expect(satinAlma.state.magaza_envanteri).toHaveLength(1);
  });

  it("vitrinde olmayan koleksiyon eşyası satın alınamaz ve katalogda görünmez; şifa vitrine tabi değil", async () => {
    const state = await yeniOyun("Orta Çağ", "Fransa", "kasaba");
    await mesleğiAta(state.id, "Tüccar");
    state.para = 5000;
    vitrineKoy(state, "ipek_hali");
    await expect(magazadanSatinAl(state.id, "antika_eser")).rejects.toThrow();
    const katalog = await magazaConfigGetir(state.id);
    expect(katalog.some((k) => k.id === "antika_eser")).toBe(false);
    expect(katalog.some((k) => k.id === "ipek_hali")).toBe(true);
    // Orta Çağ'a uygun tüm şifa eşyaları hep görünür.
    const sifalar = MAGAZA_ESYALARI.filter((e) => e.kategori === "sifa" && (!e.cag || e.cag === "Orta Çağ"));
    for (const s of sifalar) expect(katalog.some((k) => k.id === s.id)).toBe(true);
  });

  it("sanat eseri: ünü hemen artırır, tekrar alınamaz, hediye edilemez, kullanılamaz", async () => {
    const state = await yeniOyun("Orta Çağ", "Fransa", "kasaba");
    await mesleğiAta(state.id, "Tüccar");
    state.para = 5000;
    state.un = 10;
    vitrineKoy(state, "oc_gotik_heykel");
    const sonuc = await magazadanSatinAl(state.id, "oc_gotik_heykel");
    expect(sonuc.state.un).toBe(25);
    expect(sonuc.state.magaza_envanteri[0].kategori).toBe("sanat");
    expect(sonuc.state.magaza_temel_kilit_bitis_yili).toBeNull(); // şifa kilidi yazılmaz
    await expect(magazadanSatinAl(state.id, "oc_gotik_heykel")).rejects.toThrow();
    await expect(hediyeEt(state.id, sonuc.state.magaza_envanteri[0].id, "dost")).rejects.toThrow(/koleksiyon/);
    await expect(envanterEsyasiKullan(state.id, sonuc.state.magaza_envanteri[0].id)).rejects.toThrow();
  });

  it("binek: ün + mutluluk verir, sanat/lüks çağ ayrımına uyar (Sanayi eşyası Orta Çağ'da alınamaz)", async () => {
    const state = await yeniOyun("Orta Çağ", "Fransa", "kasaba");
    await mesleğiAta(state.id, "Tüccar");
    state.para = 5000;
    state.un = 10;
    state.mutluluk = 40;
    // Vitrin çağa uygun eşyalarla sabitlenir: Sanayi eşyası (sd_fayton) vitrine konursa çağ kontrolü vitrini
    // yeniden karar ve oc_binek_ati rastgele düşerdi. Sanayi eşyasının reddi aşağıda çağ kontrolüyle sınanır.
    vitrineKoy(state, "oc_binek_ati");
    const sonuc = await magazadanSatinAl(state.id, "oc_binek_ati");
    expect(sonuc.state.un).toBe(14);
    expect(sonuc.state.mutluluk).toBe(43);
    await expect(magazadanSatinAl(state.id, "sd_fayton")).rejects.toThrow();
  });

  it("koleksiyon bakımı eşyanın kendi aralığı ve oranıyla işler (binek 4-6 yıl, değerinin %15'i)", () => {
    const state = taze();
    const tanim = magazaEsyasiTanimiGetir("oc_binek_ati");
    expect(tanim.bakimAraligi).toEqual([4, 6]);
    state.magaza_envanteri.push({ id: "b1", katalogId: tanim.id, ad: tanim.ad, simge: tanim.simge, kategori: "binek", alisYili: state.yil, kalanYil: 1 });
    const para = state.para;
    const sonuc = envanterBozulmasiUygula(state, 1);
    expect(sonuc.bakimOdemeleri).toHaveLength(1);
    const masraf = para - state.para;
    expect(masraf).toBeGreaterThanOrEqual(10); // 80 × 0,15 = 12 (son basamak düzeltmesiyle ±4)
    expect(masraf).toBeLessThanOrEqual(16);
    expect(state.magaza_envanteri[0].kalanYil).toBeGreaterThanOrEqual(4);
    expect(state.magaza_envanteri[0].kalanYil).toBeLessThanOrEqual(6);
  });

  it("vitrin: toplam en çok 7 (lüks 2 + sanat 2 + binek 1 + teçhizat 2), çağa uygunluk, 3 yılda bir yenilenme, sahip olunan eser vitrine girmez", () => {
    const state = taze();
    expect(magazaVitriniYenile(state)).toBe(true);
    const v = state.magaza_vitrin!;
    expect(v.yenileme_yili - state.yil).toBe(3);
    const say = (k: string) => v.idler.filter((id) => magazaEsyasiTanimiGetir(id).kategori === k).length;
    expect(v.idler.length).toBeLessThanOrEqual(7);
    expect(v.idler.length).toBe(7);
    expect(say("techizat")).toBe(2);
    expect(say("sanat")).toBe(2);
    expect(say("binek")).toBe(1);
    expect(say("luks")).toBe(2);
    expect(say("sifa")).toBe(0);
    for (const id of v.idler) {
      const t = magazaEsyasiTanimiGetir(id);
      expect(!t.cag || t.cag === "Orta Çağ").toBe(true);
      expect(!t.meslek || t.meslek === "Tüccar").toBe(true);
    }
    // süre dolmadan yenilenmez, dolunca yenilenir
    expect(magazaVitriniYenile(state)).toBe(false);
    state.yil = v.yenileme_yili;
    expect(magazaVitriniYenile(state)).toBe(true);
    // sahip olunan sanat eseri yeni vitrine girmez
    const sahip = magazaEsyasiTanimiGetir("oc_ikon");
    state.magaza_envanteri.push({ id: "k1", katalogId: sahip.id, ad: sahip.ad, simge: sahip.simge, kategori: "sanat", alisYili: state.yil, kalanYil: 9 });
    for (let i = 0; i < 30; i++) {
      state.magaza_vitrin = null;
      magazaVitriniYenile(state);
      expect(state.magaza_vitrin!.idler).not.toContain("oc_ikon");
    }
  });

  it("vitrin: bir kategoride eşya yetmezse eksik diğerlerinden tamamlanır, toplam 7'yi aşmaz", () => {
    const state = taze();
    // Tüm binekleri satın alınmış say: binek kotası boş kalır, vitrin yine 7 eşyaya tamamlanır.
    for (const t of MAGAZA_ESYALARI.filter((e) => e.kategori === "binek" && (!e.cag || e.cag === "Orta Çağ"))) {
      state.magaza_envanteri.push({ id: `b-${t.id}`, katalogId: t.id, ad: t.ad, simge: t.simge, kategori: "binek", alisYili: state.yil, kalanYil: 9 });
    }
    for (let i = 0; i < 20; i++) {
      state.magaza_vitrin = null;
      magazaVitriniYenile(state);
      const idler = state.magaza_vitrin!.idler;
      expect(idler.length).toBe(7);
      expect(idler.every((id) => magazaEsyasiTanimiGetir(id).kategori !== "binek")).toBe(true);
    }
  });

  it("teçhizat: her meslek × çağ için 4 eşya + 5 ortak; Asker 4 türü", () => {
    const tz = MAGAZA_ESYALARI.filter((e) => e.kategori === "techizat");
    expect(tz.filter((e) => !e.meslek && !e.cag)).toHaveLength(5);
    for (const meslek of ["Asker", "Tüccar", "Zanaatkâr", "Din Adamı"]) {
      for (const cag of ["Orta Çağ", "Sanayi Devrimi"]) {
        expect(tz.filter((e) => e.meslek === meslek && e.cag === cag)).toHaveLength(4);
      }
    }
    const askerTurleri = tz.filter((e) => e.meslek === "Asker" && e.cag === "Orta Çağ").map((e) => e.techizat!.tur).sort();
    expect(askerTurleri).toEqual(["guc", "hasar_azalt", "kayip_azalt", "tahmin_daralt"]);
    const silah = tz.filter((e) => e.techizat?.tur === "guc");
    for (const e of silah) expect(e.techizat!.deger >= 3 && e.techizat!.deger <= 5).toBe(true);
  });

  it("teçhizat etkisi yalnız mesleğe uyan eşyadan gelir ve bakım masrafı çıkarmaz", () => {
    const state = taze(); // Tüccar
    const asker = MAGAZA_ESYALARI.find((e) => e.id === "tz_asker_oc_silah")!;
    const kar = MAGAZA_ESYALARI.find((e) => e.id === "tz_tuccar_oc_kar")!;
    const ekle = (t: typeof asker) => state.magaza_envanteri.push({ id: t.id, katalogId: t.id, ad: t.ad, simge: t.simge, kategori: "techizat", alisYili: state.yil, kalanYil: null });
    ekle(asker);
    expect(techizatToplami(state).guc).toBe(0);
    ekle(kar);
    expect(techizatToplami(state).kar).toBeCloseTo(0.04);
    const para = state.para;
    const sonuc = envanterBozulmasiUygula(state, 20);
    expect(sonuc.bakimOdemeleri).toHaveLength(0);
    expect(state.para).toBe(para);
    expect(state.magaza_envanteri).toHaveLength(2);
  });

  it("Asker teçhizatı: silah güce düz artı ekler, kalkan kaybı azaltır, harita tahmin aralığını daraltır, zırh can kaybını azaltır", async () => {
    const { gucHesapla } = await import("../src/game/birlik");
    const { subayToplami, TAHMIN_ARALIGI_TABAN } = await import("../src/game/subay");
    const state = createCharacter("Orta Çağ", "Fransa", "kasaba");
    mesleğiSec(state, "Asker");
    state.ekip = [];
    const ekle = (id: string) => {
      const t = magazaEsyasiTanimiGetir(id);
      state.magaza_envanteri.push({ id, katalogId: id, ad: t.ad, simge: t.simge, kategori: "techizat", alisYili: state.yil, kalanYil: null });
    };
    const g0 = gucHesapla(state).guc;
    const s0 = subayToplami(state);
    expect(s0.tahminAralik).toBe(TAHMIN_ARALIGI_TABAN);
    ekle("tz_asker_oc_silah");
    expect(gucHesapla(state).guc - g0).toBeCloseTo(4, 5);
    ekle("tz_asker_oc_kalkan");
    ekle("tz_asker_oc_harita");
    const s1 = subayToplami(state);
    expect(s1.oluFirarAzalt - s0.oluFirarAzalt).toBeCloseTo(0.08, 5);
    expect(s1.yaraliAzalt - s0.yaraliAzalt).toBeCloseTo(0.08, 5);
    expect(s1.tahminAralik).toBeLessThan(TAHMIN_ARALIGI_TABAN);
    ekle("tz_asker_oc_zirh");
    expect(techizatToplami(state).hasar_azalt).toBeCloseTo(0.15, 5);
  });

  it("MAGAZA_ESYALARI: her eşya benzersiz id taşır", () => {
    const idler = MAGAZA_ESYALARI.map((e) => e.id);
    expect(new Set(idler).size).toBe(idler.length);
  });
});
