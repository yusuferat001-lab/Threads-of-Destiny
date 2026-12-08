# §56 — Büyük Girişim (v84, 2026-12)

Tüccar / Zanaatkâr / Din Adamı için oyuncunun istediği zaman başlattığı 3–6 yıllık **yatırım aksiyonu** (Asker'de YOK; sefer değildir). Aynı anda 1 girişim. Para yatırılır, süre sonunda tek zarla sonuçlanır.

Kod: saf mantık `server/src/game/girisim.ts`, katalog/sabitler `server/src/data/girisim.ts`, orkestrasyon `gameEngine.ts` (`girisimGetir/OnizleEndpoint/BaslatEndpoint/UlakEndpoint`), istemci `GirisimBolumu.tsx` (Mülkler/Yatırım ekranında üst bölüm) + `GirisimUlak.tsx` (zorunlu haber penceresi). Ölçüm: `npx tsx scripts/simulateGirisim.ts [N] [meslek]` (bilgi amaçlı).

## Kurallar
- **Sermaye** = mesleğin bütçedeki brüt geliri (satış/bağış + faaliyet geliri, `butceVeCebineKalan().kalemler.gelir`) × oran (S1 0,5 · S2 1,2), alt sınır 15 / 40 × enflasyon.
- **İki seviye:** S1 3–4 yıl, taban başarı %70, net kâr çarpanı 0,9; S2 5–6 yıl, %60, 1,6. Altı tür: `tuccar_kervan_1/2`, `zanaatkar_urun_1/2`, `din_misyon_1/2`.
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

## Ölçüm (N=3000, Tüccar, modülsüz, dengeli ulak) — yıllık getiri, bilgi amaçlı
| | peşin | zengin | standart | şüpheli |
|---|---|---|---|---|
| S1 başarı / net getiri / yıllık | %77 / %40 / %11,4 | %81 / %37 / %10,6 | %75 / %30 / %8,5 | %74 / %28 / %8,0 |
| S2 başarı / net getiri / yıllık | %68 / %67 / %12,2 | %72 / %62 / %11,4 | %68 / %58 / %10,6 | %67 / %55 / %10,1 |
Modüller ≈ beklenen değer nötr (risk/dağılım değiştirir). Tefeci faizi %5–9 ile kıyaslanır; hedef yüzde dayatılmadı.

## Açık / sonraki iş
Pasif sistemlerin (ürün başı kâr, Asker görevleri) zenginleştirilmesi ayrı iş; v70 "bütçe tahmini = gerçek" kuralıyla çakışma kararı bekliyor.
