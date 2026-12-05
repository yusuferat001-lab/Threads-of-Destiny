import { describe, it, expect, vi, afterEach } from "vitest";
import { createCharacter, mesleğiSec, yonetimYillikUygula, yonetimTalebiUret, enflasyonCarpani } from "../src/game/stateManager";
import {
  yeniOyun,
  mesleğiAta,
  yonetimDurumGetir,
  yonetimEtkilesimYap,
  yonetimIstekYap,
  yonetimTalebiKararlastir,
} from "../src/game/gameEngine";
import type { CharacterState } from "../src/types";

afterEach(() => vi.restoreAllMocks());

/** Dört meslek de işletmeli (tek otorite) olduğundan eski iki hatlı düzen (kral + patron) için tanımsız bir meslek kullanılır. */
async function oturum(meslek = "Asker"): Promise<CharacterState> {
  const state = await yeniOyun("Orta Çağ", "Fransa", "kasaba");
  await mesleğiAta(state.id, meslek);
  state.para = 500;
  state.yas = 30;
  return state;
}

/** Eski kral + patron hattı: işletmesi olmayan (tanımsız) meslekle simüle edilir; hiçbir gerçek meslekte yoktur. */
async function eskiOturum(): Promise<CharacterState> {
  const state = await oturum("Asker");
  state.meslek = "Köylü";
  state.isletme = null;
  return state;
}

describe("yonetimDurumGetir", () => {
  it("tek şehir yöneticisi hattını, etkileşim kataloğunu ve istek listesini döndürür; patron hattı yok", async () => {
    const state = await oturum();
    const durum = await yonetimDurumGetir(state.id);
    expect(durum.yonetici.ad).toBeTruthy();
    expect("patron" in durum).toBe(false);
    expect(durum.etkilesimler.every((e) => e.hat === "yonetici")).toBe(true);
    expect(durum.etkilesimler.some((e) => e.id === "yonetici:bagis")).toBe(true);
    expect(durum.etkilesimler.some((e) => e.id === "yonetici:hediye")).toBe(false); // hediye bağışla birleşti
    expect(durum.yonetici.bagisKademeleri.length).toBe(2);
    expect(typeof durum.bikkinlik).toBe("number");
    // Düşük ilişkiyle istekler kilitli.
    expect(durum.istekler.every((i) => !i.acik)).toBe(true);
  });
});

describe("yonetimEtkilesimYap", () => {
  it("seçilen bağış tutarı parayı düşürür, ilişkiyi artırır, cooldown yazar; ikinci çağrı reddedilir", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0.1); // tam etki, ifşa/ters yok
    const state = await oturum();
    const durum = await yonetimDurumGetir(state.id);
    const tutar = durum.yonetici.bagisKademeleri[1];
    const oncekiPara = state.para;
    const oncekiIliski = state.yonetim_iliski;

    const sonuc = await yonetimEtkilesimYap(state.id, "yonetici:bagis", tutar);
    expect(sonuc.state.para).toBe(oncekiPara - tutar);
    expect(sonuc.state.yonetim_iliski).toBeGreaterThan(oncekiIliski);
    expect(sonuc.state.yonetim_etkilesim_kilit["yonetici:bagis"]).toBeGreaterThan(sonuc.state.yil);

    await expect(yonetimEtkilesimYap(state.id, "yonetici:bagis", tutar)).rejects.toThrow();
  });

  it("patron hattı etkileşimleri kaldırıldı: 'patron:*' geçersiz hat sayılır", async () => {
    const state = await oturum();
    await expect(yonetimEtkilesimYap(state.id, "patron:hizmet")).rejects.toThrow(/hat/i);
    await expect(yonetimEtkilesimYap(state.id, "patron:bagis", 18)).rejects.toThrow(/hat/i);
  });

  it("geçersiz bağış tutarı reddedilir", async () => {
    const state = await oturum();
    await expect(yonetimEtkilesimYap(state.id, "yonetici:bagis", 7)).rejects.toThrow();
    await expect(yonetimEtkilesimYap(state.id, "yonetici:bagis")).rejects.toThrow();
  });

  it("çok sık üstüne gidilince ters teper: ilişki düşer", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0.1); // ters tepme zarını geçer
    const state = await oturum();
    state.yonetim_yakin_etkilesim = 6; // bikkinlik yüksek
    const once = state.yonetim_iliski;
    const sonuc = await yonetimEtkilesimYap(state.id, "yonetici:hizmet");
    expect(sonuc.tam).toBe(false);
    expect(sonuc.state.yonetim_iliski).toBeLessThan(once);
  });

  it("yağcılık (yalan) ahlak ve mutluluğu düşürür ama parasızdır", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5); // tam etki, ifşa yok (0.5 > 0.3)
    const state = await oturum();
    const oncekiPara = state.para;
    const oncekiIliski = state.yonetim_iliski;
    const oncekiAhlak = state.ahlak;
    const oncekiMutluluk = state.mutluluk;

    const sonuc = await yonetimEtkilesimYap(state.id, "yonetici:yalan");
    expect(sonuc.state.para).toBe(oncekiPara);
    expect(sonuc.state.ahlak).toBeLessThan(oncekiAhlak);
    expect(sonuc.state.mutluluk).toBeLessThan(oncekiMutluluk);
    expect(sonuc.state.yonetim_iliski).toBeGreaterThan(oncekiIliski);
  });

  it("yağcılık ifşa olursa ilişki ve şöhret düşer", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0.05); // 0.05 < 0.25 → ifşa
    const state = await oturum();
    const sonuc = await yonetimEtkilesimYap(state.id, "yonetici:yalan");
    expect(sonuc.state.yonetim_iliski).toBeLessThan(40);
  });
});

describe("yonetimIstekYap", () => {
  it("ilişki eşiğin altındaysa reddedilir", async () => {
    const state = await oturum();
    state.suc_seviyesi = 60;
    await expect(yonetimIstekYap(state.id, "sicil_temizligi")).rejects.toThrow();
  });

  it("eşik aşıldığında ilişki bedeli düşer ve etki uygulanır", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0.1); // rollSuccess geçer
    const state = await oturum();
    state.suc_seviyesi = 60;
    state.yonetim_iliski = 85;

    const sonuc = await yonetimIstekYap(state.id, "sicil_temizligi");
    expect(sonuc.basarili).toBe(true);
    expect(sonuc.state.suc_seviyesi).toBe(20); // max(10, 60 - 40)
    expect(sonuc.state.yonetim_iliski).toBeLessThan(85); // bedel düştü
    expect(sonuc.state.yonetim_etkilesim_kilit["yonetici:istek:sicil_temizligi"]).toBeGreaterThan(
      sonuc.state.yil
    );
  });

  it("Asker'de eski patron istekleri (sermaye_destegi) yoktur; ordu teçhizatı artık istekle artmaz", async () => {
    const state = await oturum("Asker");
    state.patron_iliski = 90;
    await expect(yonetimIstekYap(state.id, "sermaye_destegi")).rejects.toThrow();
  });

  it("işletmeli meslekte eski patron istekleri ve kral istekleri yoktur", async () => {
    const state = await oturum("Tüccar");
    state.patron_iliski = 90;
    await expect(yonetimIstekYap(state.id, "sermaye_destegi")).rejects.toThrow();
    await expect(yonetimIstekYap(state.id, "zam")).rejects.toThrow();
    await expect(yonetimIstekYap(state.id, "terfi_destegi")).rejects.toThrow();
    await expect(yonetimIstekYap(state.id, "vergi_kayirma")).rejects.toThrow();
  });
});

describe("şehir yöneticisi (işletmeli meslekler: tek otorite)", () => {
  it("tek otorite: yalnız yonetici etkileşimleri, mesleğe özel istek listesi", async () => {
    const t = await oturum("Tüccar");
    const dt = await yonetimDurumGetir(t.id);
    expect(dt.etkilesimler.every((e) => e.hat === "yonetici")).toBe(true);
    const idler = dt.istekler.map((i) => i.id);
    expect(idler).toEqual(expect.arrayContaining(["vergi_indirimi", "sicil_temizligi", "gumruk_muafiyeti", "tekel_ruhsati"]));
    expect(idler).toHaveLength(4); // her meslekte 4 istek
    expect(idler).not.toContain("hammadde_tahsisi");
    expect(idler).not.toContain("terfi_destegi");
    expect(idler).not.toContain("zam");
    expect(dt.yonetici.unvan).toBe("Prévôt");
    const z = await oturum("Zanaatkâr");
    const idz = (await yonetimDurumGetir(z.id)).istekler.map((i) => i.id);
    expect(idz).toEqual(expect.arrayContaining(["vergi_indirimi", "sicil_temizligi", "hammadde_tahsisi", "atolye_ruhsati"]));
    expect(idz).toHaveLength(4);
    expect(idz).not.toContain("pazar_imtiyazi");
    const a = await oturum("Asker");
    const ida = (await yonetimDurumGetir(a.id)).istekler.map((i) => i.id);
    expect(ida).toEqual(expect.arrayContaining(["vergi_indirimi", "sicil_temizligi", "levazim_muafiyeti", "sefer_emri"]));
    expect(ida).toHaveLength(4);
    expect(ida).not.toContain("terfi_destegi");
    expect(ida).not.toContain("pazar_imtiyazi");
  });

  it("bağış iki kademe 40/100 (ilişki +5/+10, ahlak −2/−4), hizmet +6, övgü +7; bağış, hizmet ve yağcılıkta 2'şer yıl bekleme", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5); // tam etki, ifşa/ters yok (0.5 > 0.4)
    const state = await oturum("Tüccar");
    state.para = 5000;
    state.yonetim_iliski = 30;
    const kademeler = (await yonetimDurumGetir(state.id)).yonetici.bagisKademeleri;
    expect(kademeler).toEqual([40, 100]);
    const ahlak0 = state.ahlak;
    const s1 = await yonetimEtkilesimYap(state.id, "yonetici:bagis", kademeler[1]);
    expect(s1.state.yonetim_iliski).toBe(40);
    expect(s1.state.ahlak).toBe(ahlak0 - 4);
    expect(s1.state.yonetim_etkilesim_kilit["yonetici:bagis"]).toBe(s1.state.yil + 2);
    const s2 = await yonetimEtkilesimYap(state.id, "yonetici:hizmet");
    expect(s2.state.yonetim_iliski).toBe(46);
    expect(s2.state.yonetim_etkilesim_kilit["yonetici:hizmet"]).toBe(s2.state.yil + 2);
    const s3 = await yonetimEtkilesimYap(state.id, "yonetici:yalan");
    expect(s3.state.yonetim_iliski).toBe(53);
    expect(s3.state.yonetim_etkilesim_kilit["yonetici:yalan"]).toBe(s3.state.yil + 2);
  });

  it("övgü ve hizmet 3'er alt seçenek sunar; seçilen varyant kendi etkisini uygular; geçersiz varyant reddedilir", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    const state = await oturum("Tüccar");
    state.para = 5000;
    state.yonetim_iliski = 30;
    const d = await yonetimDurumGetir(state.id);
    expect(d.etkilesimler.find((e) => e.id === "yonetici:yalan")!.varyantlar).toEqual(["ovgu_adalet", "ovgu_comertlik", "ovgu_katki"]);
    expect(d.etkilesimler.find((e) => e.id === "yonetici:hizmet")!.varyantlar).toEqual(["hizmet_nakliye", "hizmet_danismanlik", "hizmet_ziyafet"]);
    await expect(yonetimEtkilesimYap(state.id, "yonetici:yalan", undefined, "yok")).rejects.toThrow();
    const un0 = state.un;
    const r = await yonetimEtkilesimYap(state.id, "yonetici:yalan", undefined, "ovgu_comertlik");
    expect(r.state.yonetim_iliski).toBe(37);
    expect(r.state.un).toBeGreaterThan(un0);
    const para0 = r.state.para;
    const h = await yonetimEtkilesimYap(state.id, "yonetici:hizmet", undefined, "hizmet_ziyafet");
    expect(h.state.yonetim_iliski).toBe(43);
    expect(h.state.para).toBeLessThan(para0);
  });

  it("vergi indirimi: eşik 70, başarıda oran 10 yıl yarıya iner, ilişki bedeli 24; başarısızda kısa (4 yıl) bekleme", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0.1);
    const state = await oturum("Tüccar");
    state.yonetim_iliski = 69;
    await expect(yonetimIstekYap(state.id, "vergi_indirimi")).rejects.toThrow();
    state.yonetim_iliski = 80;
    const sonuc = await yonetimIstekYap(state.id, "vergi_indirimi");
    expect(sonuc.basarili).toBe(true);
    expect(sonuc.state.vergi_carpan).toBe(0.5);
    expect(sonuc.state.vergi_carpan_bitis_yili).toBe(sonuc.state.yil + 9);
    expect(sonuc.state.yonetim_iliski).toBe(56);
    expect(sonuc.state.yonetim_etkilesim_kilit["yonetici:istek:vergi_indirimi"]).toBe(sonuc.state.yil + 10);
  });

  it("istek şansı sabit (56–66) ve ilişkiden bağımsız; rüşvet +17–21 ekler", async () => {
    const state = await oturum("Tüccar");
    state.yonetim_iliski = 100;
    const d = await yonetimDurumGetir(state.id);
    for (const i of d.istekler) {
      expect(i.tahminiSans).toBeGreaterThanOrEqual(56);
      expect(i.tahminiSans).toBeLessThanOrEqual(66);
      expect(i.rusvetBonus).toBeGreaterThanOrEqual(17);
      expect(i.rusvetBonus).toBeLessThanOrEqual(21);
    }
    state.yonetim_iliski = 72;
    const d2 = await yonetimDurumGetir(state.id);
    for (const i of d.istekler) expect(d2.istekler.find((x) => x.id === i.id)!.tahminiSans).toBe(i.tahminiSans);
    const vi_ = d.istekler.find((i) => i.id === "vergi_indirimi")!;
    expect(vi_.iliskiBedeli).toBe(24);
    expect(vi_.minIliski).toBe(70);
  });

  it("şehir yöneticisine yağcılık ifşa olursa ilişki −5 ve şöhret −4 (eski −16 değil)", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0.1); // ifşa (0.1 < 0.4)
    const state = await oturum("Tüccar");
    state.yonetim_iliski = 50;
    state.un = 50;
    const unOnce = state.un;
    const sonuc = await yonetimEtkilesimYap(state.id, "yonetici:yalan");
    expect(sonuc.state.yonetim_iliski).toBe(45);
    expect(sonuc.state.un).toBe(unOnce - 4);
  });

  it("rüşvet: şans taban + bonus, tek bedel ahlak −5; rüşvet başarısız olsa da başka yan etki yok", async () => {
    const state = await oturum("Tüccar");
    state.yonetim_iliski = 90;
    const d = await yonetimDurumGetir(state.id);
    const vi_ = d.istekler.find((i) => i.id === "vergi_indirimi")!;
    expect(vi_.tahminiSans).toBe(60);
    expect(vi_.rusvetBonus).toBe(18);
    // Başarısız zar (0.99 > 0.78): ahlak −5, ilişki bedelinin yarısı, aranma/şöhret/ün değişmez.
    vi.spyOn(Math, "random").mockReturnValue(0.99);
    const ahlakOnce = state.ahlak;
    const sucOnce = state.suc_seviyesi;
    const unOnce = state.un;
    const sonuc = await yonetimIstekYap(state.id, "vergi_indirimi", true);
    expect(sonuc.basarili).toBe(false);
    expect(sonuc.state.ahlak).toBe(ahlakOnce - 5);
    expect(sonuc.state.suc_seviyesi).toBe(sucOnce);
    expect(sonuc.state.un).toBe(unOnce);
    expect(sonuc.state.yonetim_iliski).toBe(90 - 12);
  });

  it("rüşvet şansı artırır: taban 60 ile başarısız sayılacak zar (0.70), rüşvetle (78) başarılı olur", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0.7);
    const a = await oturum("Tüccar");
    a.yonetim_iliski = 90;
    expect((await yonetimIstekYap(a.id, "vergi_indirimi")).basarili).toBe(false);
    const b = await oturum("Tüccar");
    b.yonetim_iliski = 90;
    expect((await yonetimIstekYap(b.id, "vergi_indirimi", true)).basarili).toBe(true);
  });

  it("Asker'de rüşvet şehir isteklerinde vardır; eski kral isteği (terfi_destegi) yoktur", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0.1);
    const a = await oturum("Asker");
    a.yonetim_iliski = 90;
    await expect(yonetimIstekYap(a.id, "terfi_destegi", true)).rejects.toThrow();
    const sonuc = await yonetimIstekYap(a.id, "levazim_muafiyeti", true);
    expect(sonuc.basarili).toBe(true);
    expect(sonuc.state.isletme!.imtiyazlar.levazim_muafiyeti).toBeGreaterThanOrEqual(a.yil);
  });

  it("tüccar imtiyazı 5 yıl sürer; tekel ruhsatı bir hatta bağlanır; atölye ruhsatı Zanaatkâr'a imtiyaz verir", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0.1);
    const t = await oturum("Tüccar");
    t.yonetim_iliski = 90;
    await yonetimIstekYap(t.id, "gumruk_muafiyeti");
    expect(t.isletme!.imtiyazlar!.gumruk_muafiyeti).toBe(t.yil + 4);
    t.yonetim_iliski = 90;
    await yonetimIstekYap(t.id, "tekel_ruhsati");
    expect(t.isletme!.tekel_hat).toBeTruthy();
    const z = await oturum("Zanaatkâr");
    z.yonetim_iliski = 90;
    const sonuc = await yonetimIstekYap(z.id, "atolye_ruhsati");
    expect(sonuc.state.isletme!.imtiyazlar!.atolye_ruhsati).toBe(z.yil + 4);
  });

  it("talep reddi kaçmak değildir: şehir yöneticisine yalan söylenebilir, aranma artmaz", async () => {
    const state = await oturum("Tüccar");
    state.suc_seviyesi = 10;
    state.yonetim_talep = {
      id: "t9", kimden: "yonetici", kimAdi: "x", tur: "bagis", tutar: 40, kalem: "şehir surlarının onarımı için katkı", sonYil: state.yil + 3,
    };
    const sonuc = await yonetimTalebiKararlastir(state.id, "ret");
    expect(sonuc.state.suc_seviyesi).toBe(10);
    state.yonetim_talep = {
      id: "t10", kimden: "yonetici", kimAdi: "x", tur: "bagis", tutar: 40, kalem: "şehir surlarının onarımı için katkı", sonYil: state.yil + 3,
    };
    await expect(yonetimTalebiKararlastir(state.id, "yalan")).resolves.toBeTruthy();
  });
});

describe("yonetimTalebiKararlastir", () => {
  function bagisTalebiEkle(state: CharacterState) {
    state.yonetim_talep = {
      id: "t1",
      kimden: "yonetici",
      kimAdi: "Vali",
      tur: "bagis",
      tutar: 40,
      kalem: "saray onarımı için bağış",
      sonYil: state.yil + 3,
    };
  }

  function patronBagisTalebiEkle(state: CharacterState) {
    state.yonetim_talep = {
      id: "t2",
      kimden: "patron",
      kimAdi: "Usta",
      tur: "bagis",
      tutar: 40,
      kalem: "atölye masrafı için katkı",
      sonYil: state.yil + 3,
    };
  }

  it("kabul: bağış parası düşer, ilişki artar, talep temizlenir", async () => {
    const state = await oturum();
    bagisTalebiEkle(state);
    const oncekiIliski = state.yonetim_iliski;
    const sonuc = await yonetimTalebiKararlastir(state.id, "kabul");
    expect(sonuc.kabul).toBe(true);
    expect(sonuc.state.para).toBe(460);
    expect(sonuc.state.yonetim_iliski).toBeGreaterThan(oncekiIliski);
    expect(sonuc.state.yonetim_talep).toBeNull();
  });

  it("ret (hükümdar = kaç): ilişki ve şöhret düşer, aranma ciddi artar, talep temizlenir", async () => {
    const state = await eskiOturum();
    state.un = 50;
    state.suc_seviyesi = 10;
    bagisTalebiEkle(state);
    const sonuc = await yonetimTalebiKararlastir(state.id, "ret");
    expect(sonuc.state.yonetim_iliski).toBeLessThan(40);
    expect(sonuc.state.un).toBeLessThan(50);
    expect(sonuc.state.yonetim_talep).toBeNull();
    // Hükümdardan kaçmak yalnızca ilişki sorunu değil, "büyük suç" aralığında (20-26) bir aranma artışıdır.
    expect(sonuc.state.suc_seviyesi).toBeGreaterThanOrEqual(10 + 20);
    expect(sonuc.state.suc_seviyesi).toBeLessThanOrEqual(10 + 26);
  });

  it("ret (patron): aranmaya dokunmaz, sadece ilişki/şöhret düşer", async () => {
    const state = await oturum();
    state.suc_seviyesi = 10;
    patronBagisTalebiEkle(state);
    const sonuc = await yonetimTalebiKararlastir(state.id, "ret");
    expect(sonuc.state.suc_seviyesi).toBe(10);
  });

  it("hükümdara 'yalan' kararı reddedilir — sadece öde ya da kaç var", async () => {
    const state = await eskiOturum();
    bagisTalebiEkle(state);
    await expect(yonetimTalebiKararlastir(state.id, "yalan")).rejects.toThrow();
  });

  it("yalan (patron): ahlak/mutluluk düşer; temiz kaçış dalı parayı korur", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0.9); // 0.9 > 0.3 → temiz kaçış
    const state = await oturum();
    patronBagisTalebiEkle(state);
    const oncekiPara = state.para;
    const sonuc = await yonetimTalebiKararlastir(state.id, "yalan");
    expect(sonuc.state.ahlak).toBeLessThan(50);
    expect(sonuc.state.para).toBe(oncekiPara); // temiz kaçışta para gitmez
    expect(sonuc.state.yonetim_talep).toBeNull();
  });

  it("yalan (patron): ifşa dalında hem para hem itibar gider", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0.1); // 0.1 < 0.3 → ifşa
    const state = await oturum();
    patronBagisTalebiEkle(state);
    const sonuc = await yonetimTalebiKararlastir(state.id, "yalan");
    expect(sonuc.state.para).toBe(460); // bağış yine de düşer
    expect(sonuc.state.yonetim_talep).toBeNull();
  });
});

describe("yonetimYillikUygula", () => {
  it("ilgilenilmeyen iki hat zamanla soğur", () => {
    const state = createCharacter("Orta Çağ", "Fransa", "kasaba");
    mesleğiSec(state, "Tüccar");
    state.yonetim_iliski = 60;
    state.patron_iliski = 60;
    yonetimYillikUygula(state, 2);
    expect(state.yonetim_iliski).toBeLessThan(60);
    expect(state.patron_iliski).toBeLessThan(60);
  });

  it("bekleyen talep zorunlu pencere: süresi geçse de silinmez, görmezden gelme cezası yoktur", () => {
    const state = createCharacter("Orta Çağ", "Fransa", "kasaba");
    mesleğiSec(state, "Tüccar");
    state.yil = 1200;
    state.yonetim_iliski = 50;
    state.mutluluk = 60;
    state.yonetim_talep_sonraki_yil = 1300; // aynı çağrıda yeni talep üretilmesin
    const talep = {
      id: "t3",
      kimden: "yonetici" as const,
      kimAdi: "Vali",
      tur: "sadakat" as const,
      tutar: 0,
      kalem: "bağlılık yemini",
      sonYil: 1198,
    };
    state.yonetim_talep = { ...talep };
    const not = yonetimYillikUygula(state, 1);
    expect(state.yonetim_talep).toEqual(talep);
    expect(state.mutluluk).toBe(60);
    // yalnızca pasif soğuma işler (talep cezası yok)
    expect(state.yonetim_iliski).toBeGreaterThan(48);
    expect(not).toBeNull();
  });

  it("Asker talebi yalnızca 4 askere uygun metinden gelir (2 bağış + 2 sadakat)", () => {
    const izinli = [
      "şehir surlarının onarımı için katkı",
      "gazi ve şehit ailelerine yardım sandığına bağış",
      "şehre sadakat yemini",
      "yöneticinin emrinde sefere çıkma sözü",
    ];
    const state = createCharacter("Orta Çağ", "Fransa", "kasaba");
    mesleğiSec(state, "Asker");
    const gorulen = new Set<string>();
    for (let i = 0; i < 200; i++) {
      const t = yonetimTalebiUret(state);
      expect(["bagis", "sadakat"]).toContain(t.tur);
      expect(izinli).toContain(t.kalem);
      gorulen.add(t.kalem);
    }
    expect(gorulen.size).toBe(4);
  });

  it("Asker bağış tutarı 14 + servet payı (en çok +30) aralığındadır", () => {
    const state = createCharacter("Orta Çağ", "Fransa", "kasaba");
    mesleğiSec(state, "Asker");
    const enf = enflasyonCarpani(state);
    for (let i = 0; i < 200; i++) {
      const t = yonetimTalebiUret(state);
      if (t.tur !== "bagis") continue;
      expect(t.tutar).toBeGreaterThanOrEqual(Math.floor(14 * enf) - 1);
      expect(t.tutar).toBeLessThanOrEqual(Math.ceil((45 + 30) * enf) + 1);
    }
  });

  it("uygun koşulda yeni talep üretebilir", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.01); // < 0.13 → talep üret
    const state = createCharacter("Orta Çağ", "Fransa", "kasaba");
    mesleğiSec(state, "Tüccar");
    state.yil = 1300;
    state.yonetim_talep_sonraki_yil = 1290;
    yonetimYillikUygula(state, 1);
    expect(state.yonetim_talep).not.toBeNull();
  });
});

describe("Din Adamı tek otorite (işletmeli meslek)", () => {
  it("şehir yöneticisi hattı: vergi/rakip/imtiyaz istekleri var, eski patron/kral istekleri yok", async () => {
    const st = await yeniOyun("Orta Çağ", "Fransa", "kasaba");
    await mesleğiAta(st.id, "Din Adamı");
    const d = await yonetimDurumGetir(st.id);
    expect(d.etkilesimler.every((e) => e.hat === "yonetici")).toBe(true);
    const idler = d.istekler.map((i) => i.id);
    expect(idler).toEqual(expect.arrayContaining(["vergi_indirimi", "sicil_temizligi", "vakif_muafiyeti", "kutsal_gun_imtiyazi"]));
    expect(idler).toHaveLength(4);
    expect(idler).not.toContain("zam");
    expect(idler).not.toContain("terfi_destegi");
    expect(idler).not.toContain("pazar_imtiyazi");
    expect(d.yonetici.unvan).toBe("Prévôt");
  });
});
