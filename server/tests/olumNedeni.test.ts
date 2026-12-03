import { describe, it, expect } from "vitest";
import { bekleyenleriCoz } from "./_ogreti";
import { createCharacter, mesleğiSec, checkDeath, durumlariUygula, ilerletYas } from "../src/game/stateManager";
import { skorKaydet } from "../src/db/scoreRepository";
import { ikiDilT } from "../src/i18n";
import { yeniOyun, mesleğiAta, senaryoUret, secimUygula, stateGetir } from "../src/game/gameEngine";
import { saglikKaybiKaydet, saglikKaybiSonumle, saglikOlumNedeni } from "../src/game/saglikKaynagi";

// Ölüm nedeni iki dilde saklanır: liderlik tablosu hangi dilde açılırsa o dilde
// göstersin (eskiden oyuncunun o anki dilinde tek metin yazılıyor, tablo karışık görünüyordu).
describe("iki dilli ölüm nedeni", () => {
  it("checkDeath iki dilli nedeni oyuncunun diline göre seçer ve ikisini de saklar", () => {
    const tr = createCharacter("Orta Çağ", "Fransa", "kasaba", undefined, "tr");
    checkDeath(tr, true, ikiDilT("Kıtlığın getirdiği yoksunlukla tükendi."));
    expect(tr.olum_nedeni).toBe("Kıtlığın getirdiği yoksunlukla tükendi.");
    expect(tr.olum_nedeni_ceviri?.en).not.toBe(tr.olum_nedeni_ceviri?.tr);

    const en = createCharacter("Orta Çağ", "Fransa", "kasaba", undefined, "en");
    checkDeath(en, true, ikiDilT("Kıtlığın getirdiği yoksunlukla tükendi."));
    expect(en.olum_nedeni).toBe(en.olum_nedeni_ceviri?.en);
    expect(en.olum_nedeni_ceviri?.tr).toBe("Kıtlığın getirdiği yoksunlukla tükendi.");
  });

  it("nedensiz sağlık ölümü ve 100 yaş ölümü de iki dilli", () => {
    const s = createCharacter("Orta Çağ", "Fransa", "kasaba", undefined, "en");
    s.saglik = 0;
    checkDeath(s, false);
    expect(s.olum_nedeni_ceviri?.tr).toBe("Sağlık kaybı");

    const y = createCharacter("Orta Çağ", "Fransa", "kasaba", undefined, "en");
    y.yas = 99;
    ilerletYas(y, 1, 1);
    expect(y.aktif).toBe(false);
    expect(y.olum_nedeni_ceviri?.tr).toContain("Yüz yaşını doldurdun");
    expect(y.olum_nedeni).toBe(y.olum_nedeni_ceviri?.en);
  });

  it("ölümcül durum adı her dilde kendi katalog adıyla yazılır", () => {
    const s = createCharacter("Orta Çağ", "Fransa", "kasaba", undefined, "en");
    mesleğiSec(s, "Asker");
    s.saglik = 1;
    s.durumlar.push({ id: "x", ad: "Kronik Eklem Ağrısı", tur: "kalici", yil_basi_saglik: -3.6 });
    const neden = durumlariUygula(s);
    expect(neden?.tr).toContain("Kronik Eklem Ağrısı");
    expect(neden?.en).toContain("Chronic Joint Pain");
  });

  it("skor kaydı Türkçe ve İngilizce nedeni ayrı sütunlara yazar", async () => {
    const s = createCharacter("Orta Çağ", "Fransa", "kasaba", undefined, "en");
    mesleğiSec(s, "Tüccar");
    checkDeath(s, true, ikiDilT("Zar masasındaki bıçaklı bir kavgada öldü."));
    const kayit = (await skorKaydet(s, "Test")) as any;
    expect(kayit.olum_nedeni).toBe("Zar masasındaki bıçaklı bir kavgada öldü.");
    expect(kayit.olum_nedeni_en).toBe(s.olum_nedeni_ceviri?.en);
  });

  it("olay seçimiyle gelen ölümde öbür dil ham olaydan üretilir", async () => {
    // Ölene kadar oyna; ölümde çeviri çifti tutarlı olmalı. Ölüm herhangi bir adımda gelebilir
    // (bekleyen karar, şık, ara tepki): her adımdan sonra güncel state okunur, ölüyse doğrulanıp çıkılır.
    for (let deneme = 0; deneme < 30; deneme++) {
      const state = await yeniOyun("Orta Çağ", "Fransa", "kasaba", undefined, "en");
      await mesleğiAta(state.id, "Asker");
      const oldu = async () => {
        const st: any = await stateGetir(state.id);
        if (st.aktif !== false) return false;
        expect(st.olum_nedeni_ceviri).toBeTruthy();
        expect(st.olum_nedeni).toBe(st.olum_nedeni_ceviri.en);
        expect(st.olum_nedeni_ceviri.tr.length).toBeGreaterThan(0);
        return true;
      };
      for (let tur = 0; tur < 80; tur++) {
        await bekleyenleriCoz(state.id);
        if (await oldu()) return;
        const senaryo = await senaryoUret(state.id);
        const idx = senaryo.secenekler.findIndex((x) => !x.kilitli);
        const sonuc: any = await secimUygula(state.id, Math.max(0, idx));
        if (sonuc.ara_tepki) await secimUygula(state.id, 1);
        if (await oldu()) return;
      }
    }
    throw new Error("Hiçbir denemede ölüm gerçekleşmedi");
  }, 60000);

  it("sağlık kaybı kaynak sayacı: ana neden en büyük kalem, katkılar en çok 2, küçükler elenir", () => {
    const s = createCharacter("Orta Çağ", "Fransa", "kasaba", undefined, "tr");
    saglikKaybiKaydet(s, "konut", 12);
    saglikKaybiKaydet(s, "savas", 6);
    saglikKaybiKaydet(s, "yasam", 5);
    saglikKaybiKaydet(s, "olay", 0.5); // toplamın %15'inin altı: katkı sayılmaz
    const n = saglikOlumNedeni(s)!;
    expect(n.anaKod).toBe("konut");
    expect(n.katkilar.map((k) => k.kod)).toEqual(["savas", "yasam"]);
    checkDeath(s, false); // sağlık 100 → ölmez
    expect(s.aktif).toBe(true);
    s.saglik = 0;
    checkDeath(s, false);
    expect(s.aktif).toBe(false);
    expect(s.olum_nedeni_ceviri?.tr).toBe("Kötü barınak koşulları bedenini tüketti.");
    expect(s.olum_nedeni_ceviri?.en).not.toBe(s.olum_nedeni_ceviri?.tr);
    expect(s.olum_katkilari?.length).toBe(2);
  });

  it("sayaç yıl sonunda yarılanır, küçükler silinir; boş sayaçta jenerik neden korunur", () => {
    const s = createCharacter("Orta Çağ", "Fransa", "kasaba", undefined, "tr");
    saglikKaybiKaydet(s, "yaslanma", 4);
    saglikKaybiKaydet(s, "olay", 0.4);
    saglikKaybiSonumle(s, 1);
    expect(s.saglik_kaybi_kaynaklari?.yaslanma).toBeCloseTo(2);
    expect(s.saglik_kaybi_kaynaklari?.olay).toBeUndefined();
    saglikKaybiSonumle(s, 2);
    expect(s.saglik_kaybi_kaynaklari?.yaslanma).toBeCloseTo(0.5);
    const bos = createCharacter("Orta Çağ", "Fransa", "kasaba", undefined, "tr");
    expect(saglikOlumNedeni(bos)).toBeNull();
  });

  it("nakdi artıda olan karakterin yıpratıcı konutta ölümü 'borç' etiketi taşımaz", async () => {
    const state = await yeniOyun("Orta Çağ", "Fransa", "kasaba", undefined, "tr");
    await mesleğiAta(state.id, "Tüccar");
    const st: any = await stateGetir(state.id);
    st.konut_id = "nemli_baraka";
    st.saglik = 3;
    st.para = 500;
    await bekleyenleriCoz(state.id);
    for (let tur = 0; tur < 6 && st.aktif; tur++) {
      const senaryo = await senaryoUret(state.id);
      const idx = senaryo.secenekler.findIndex((x) => !x.kilitli);
      await secimUygula(state.id, Math.max(0, idx));
      await bekleyenleriCoz(state.id);
      st.saglik = Math.min(st.saglik, 3);
    }
    if (!st.aktif && st.para >= 0) {
      expect(st.olum_nedeni).not.toContain("Borç ve yoksulluk");
    }
  }, 60000);
});
