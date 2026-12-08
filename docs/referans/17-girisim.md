# §56 — Büyük Girişim (v84, 2026-12)

Tüccar / Zanaatkâr / Din Adamı için oyuncunun istediği zaman başlattığı kısa 3–5 / uzun 6–9 yıllık **yatırım aksiyonu** (Asker'de YOK; sefer değildir). Aynı anda 1 girişim. Para yatırılır, süre sonunda tek zarla sonuçlanır.

Kod: saf mantık `server/src/game/girisim.ts`, katalog/sabitler `server/src/data/girisim.ts`, orkestrasyon `gameEngine.ts` (`girisimGetir/OnizleEndpoint/BaslatEndpoint/UlakEndpoint`), istemci `GirisimBolumu.tsx` (Mülkler/Yatırım ekranında üst bölüm) + `GirisimUlak.tsx` (zorunlu haber penceresi). Ölçüm: `npx tsx scripts/simulateGirisim.ts [N] [meslek]` (bilgi amaçlı).

## Kurallar
- **Sermaye** = mesleğin bütçedeki brüt geliri (satış/bağış + faaliyet geliri, `butceVeCebineKalan().kalemler.gelir`) × oran (S1 0,5 · S2 1,2), alt sınır 15 / 40 × enflasyon.
- **İki seviye (v85):** KISA (S1) 3–5 yıl, taban başarı %70, net kâr çarpanı 1,0 (düşük kâr); UZUN (S2) 6–9 yıl, %60, 2,0 (yüksek kâr). Kısa = yakın/küçük iş, uzun = uzak/büyük iş.
- **Projeler (v85):** `data/girisimProjeleri.ts` — 9 çağ×ülke (Orta Çağ: Fransa, Kutsal Roma, Bizans, Selçuklu, Eyyubiler; Sanayi: İngiltere, Fransa, Osmanlı, Rusya) × 3 meslek × kısa/uzun = 54 özgü proje (ör. Selçuklu Tüccar: Han Hattı Kervanı → Horasan İpek Yolu Seferi). Kimlik `meslek|çağ|ülke|seviye`; eşleşme yoksa genel `tuccar_kervan_1/2`, `zanaatkar_urun_1/2`, `din_misyon_1/2`. Yeni ülke/çağ eklenince buraya 3 meslek × 2 proje (TR+EN) eklenir; `tests/girisim.test.ts` kapsama testi eksiği yakalar. Projeler yalnız ad/açıklama farkıdır, sayılar seviyeye bağlıdır.
- **Yer:** girişim bölümü artık Dükkân/Atölye/Cemaat sayfasının (StratejiSayfasi `isletme`) üstünde; Mülkler ekranında değil.
- **Ortak:** havuz 6 aday, 2 yılda bir yenilenir, her yıl havuzdan tamamen rastgele 3'ü görünür (aynı kişi art arda gelebilir). Üç profil: zengin (pay %40, komisyon ≈12, ihanet ≈%4, +4 başarı), standart (%60, ≈5, ≈%12), şüpheli (%50, 0, ≈%28, ahlak −4). Kartta pay / komisyon / **ihanet yüzdesi** yazar. Ortakla sermaye, modül ve ulak maliyeti oyuncu payı kadar ödenir; kâr da paya göre bölünür.
- **İhanet** ayrı mekanik (süre içinde en çok 1): kaçtı / sızdırdı / rakibe sattı / ihmal / dava — başarı şansı ve kâr düşer, bazen iade kaybı ve ahlak etkisi (`GIRISIM_IHANET_TURLERI`).
- **Ek maliyet modülleri** (başta seçilir): koruma (%12 sermaye, +8 başarı), kalite (%20, kâr ×1,35), rüşvet (%8, +6 başarı, ahlak −10).
- **Ulak:** süre içinde en çok 2 haber; 3 şıklı, şık başarıyı/kârı değiştirir; cevaplanmadan tur/yıl ilerlemez (`girisimUlakBekliyorMu`, `esirSavasBekliyorMu` ile aynı korumalar). Dönem ulakları (kıtlık/savaş/veba) çağ durumuna göre.
- **Dönem etkisi:** dünya pazar büyümesinden yıllık başarı puanı (×0,8, ±4 sınır; veba ≤ −2; Zanaatkâr savaşta +2).
- **Para yetmezse:** `kredi_teklif_id` ile mevcut kredi tekliflerinden biri alınıp girilir (`krediAl`); ekranda güncel teklifler gösterilir.
- **Sonuç:** tek zar. Başarı → oyuncu sermayesi (iade çarpanıyla) nakde, net kâr `gelir_birikimi`'ne (yıl sonunda Kazanç'a girer, ortak vergiye tabi — "Kazanç = ele kalan" korunur). Başarısızlık → sermaye kaybı. Başarı yüzdesi sınırı %5–95.

## API (docs/01 §3'e bakınız)
`GET /:id/girisim` · `POST /:id/girisim/onizleme {seviye, ortak_id?, moduller[]}` · `POST /:id/girisim/baslat {…, kredi_teklif_id?}` · `POST /:id/girisim/ulak {sik 0–2}`.

## State
`CharacterState.girisim?: GirisimDurumu` — `ortak_havuzu`, `ortak_yili`, `gorunen`, `gorunen_yili`, `aktif?: GirisimAktif`, `gecmis[]`. İstemci `types.ts` elle senkron.

## Ölçüm (N=4000, modülsüz, dengeli ulak; Tüccar/Din Adamı aynı) — bilgi amaçlı
| | peşin | zengin | standart | şüpheli |
|---|---|---|---|---|
| Kısa: başarı / net getiri / yıllık | %76 / %45–49 / ≈%11–12 | %80 / %43 / %10,8 | %76 / %39 / %9,8 | %74 / %33 / %8,4 |
| Uzun: başarı / net getiri / yıllık | %70 / %98 / ≈%13 | %74 / %90 / %12 | %69 / %85 / %11,4 | %67 / %80 / %10,6 |
Modüller ≈ beklenen değer nötr. Tefeci faizi %5–9 ile kıyaslanır; hedef yüzde dayatılmadı.

## Açık / sonraki iş
Pasif sistemlerin (ürün başı kâr, Asker görevleri) zenginleştirilmesi ayrı iş; v70 "bütçe tahmini = gerçek" kuralıyla çakışma kararı bekliyor.
