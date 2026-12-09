# §56 — Büyük Girişim (v84, 2026-12)

Tüccar / Zanaatkâr / Din Adamı için oyuncunun istediği zaman başlattığı kısa 3–5 / uzun 6–9 yıllık **yatırım aksiyonu** (Asker'de YOK; sefer değildir). Aynı anda 1 girişim. Para yatırılır, süre sonunda tek zarla sonuçlanır.

Kod: saf mantık `server/src/game/girisim.ts`, katalog/sabitler `server/src/data/girisim.ts`, orkestrasyon `gameEngine.ts` (`girisimGetir/OnizleEndpoint/BaslatEndpoint/UlakEndpoint`), istemci `GirisimBolumu.tsx` (Mülkler/Yatırım ekranında üst bölüm) + `GirisimUlak.tsx` (zorunlu haber penceresi). Ölçüm: `npx tsx scripts/simulateGirisim.ts [N] [meslek]` (bilgi amaçlı).

## Kurallar (v85 güncel)
- **Sermaye** = mesleğin bütçedeki brüt geliri (satış/bağış + faaliyet geliri, `butceVeCebineKalan().kalemler.gelir`) × oran (kısa 0,5 · uzun 1,2), alt sınır 15 / 40 × enflasyon.
- **Seviye:** KISA 3–5 yıl, taban başarı %42, net kâr çarpanı 1,9; UZUN 6–9 yıl, taban %38, çarpan 3,3. Taban değerler (risk profiliyle birlikte) kısa 40–45, uzun 35–40 aralığında kalır (`tests/girisim.test.ts` korur). Kâr çarpanı, "koruma + dengeli ulak, peşin" oyununda yıllık getiri kısa ≈ %10, uzun ≈ %14 çıkacak biçimde ayarlıdır (üç profilde de ±0,5).
- **Projeler:** `data/girisimProjeleri.ts` — 9 çağ×ülke × 3 meslek × 4 proje (kısa A/B, uzun A/B) = 108. Kimlik `meslek|çağ|ülke|seviye|proje`; eşleşme yoksa genel `tuccar_kervan_1/2`… Her projede **risk profili** (güvenli +2 başarı, kâr ×0,97 · dengeli · riskli −2 başarı, kâr ×1,07) ve **tür**: tekrarlanabilir ya da **kalıcı** (bir kez başarılınca kalıcı bonus, tekrar seçilemez). Yeni ülke/çağ eklenince 3 meslek × 4 proje (TR+EN) eklenir; kapsama testi eksiği yakalar.
- **Kalıcı bonus** (`GIRISIM_KALICI_BONUS`, kısa/uzun): Tüccar 2/4, Zanaatkâr 2/4, Din Adamı 2/5 yüzde puanı. `game/sehir.ts sehirCarpani("gelir")` içinden talep/bağışa biner (ayrı bütçe kalemi YOK, Kazanç = ele kalan korunur); `state.girisim.tamamlanan` listesinden okunur.
- **Aşamalar** (`GIRISIM_ASAMALARI`, meslek × seviye): Tüccar kısa 3 / uzun 4, Zanaatkâr 3 / 4, Din Adamı 2 / 4. Süre aşamalara orantılı bölünür (`girisimAsamaBitisleri`). Takip ekranında aşama listesi (✔ ▶ ○), haber penceresinde "Aşama n/N: ad" yazar.
- **Haber (ulak):** kısa 1–2, uzun 2–3; her haber ayrı bir aşamada ve o aşamanın bir yılında çıkar (son yıl hariç). Haber teması aşamaya bağlı (`evre`: ilk aşama başı, son aşama sonu, aradakiler orta; meslek başına 6 haber + dönem haberleri). Haber başı etki büyütülmüştür (`ulakOlcek` kısa ×1,5 / uzun ×1,2: başarı ve kâr sapması); **parasal maliyet** `ulakMaliyetOlcek` kısa ×2,5 / uzun ×2 (pahalı şık ≈ sermayenin %15–25'i).
- **Tecrübe:** aynı projede her BAŞARISIZ denemeden sonra başarı şansı artar — tekrarlanabilir +2 (tavan +6), kalıcı/tekrar edilemeyen +5 (tavan +15) (`GIRISIM_TECRUBE`, `state.girisim.tecrube`). Tekrarlanabilirde başarı tecrübeyi sıfırlar. Kartta "+n tecrübe" ve başarı yüzdesine dahildir.
- **Ortak:** havuz 6 aday, 2 yılda bir yenilenir, her yıl havuzdan tamamen rastgele 3'ü görünür (aynı kişi art arda gelebilir). Üç profil: zengin (pay %40, komisyon ≈12, ihanet ≈%4, +4 başarı), standart (%60, ≈5, ≈%12), şüpheli (%50, 0, ≈%28, ahlak −4). Ortakla sermaye, modül ve ulak maliyeti oyuncu payı kadar ödenir; kâr da paya göre bölünür.
- **İhanet** ayrı mekanik (süre içinde en çok 1): kaçtı / sızdırdı / rakibe sattı / ihmal / dava — başarı şansı ve kâr düşer, bazen iade kaybı ve ahlak etkisi (`GIRISIM_IHANET_TURLERI`).
- **Ek maliyet modülleri** (başta seçilir): koruma (%12 sermaye, +8 başarı), kalite (%20, kâr ×1,35), rüşvet (%8, +6 başarı, ahlak −10).
- **Dönem etkisi:** dünya pazar büyümesinden yıllık başarı puanı (×0,8, ±4 sınır; veba ≤ −2; Zanaatkâr savaşta +2).
- **Para yetmezse:** `kredi_teklif_id` ile mevcut kredi tekliflerinden biri alınıp girilir (`krediAl`); ekranda güncel teklifler gösterilir.
- **Sonuç:** tek zar; cevaplanmamış haber varken tur/yıl ilerlemez (`girisimUlakBekliyorMu`). Başarı → oyuncu sermayesi nakde, net kâr `gelir_birikimi`'ne (yıl sonunda Kazanç'a girer, ortak vergiye tabi). Başarısızlık → sermaye kaybı + tecrübe. Başarı yüzdesi sınırı %5–95.
- **Yer:** girişim bölümü Dükkân/Atölye/Cemaat sayfasının (StratejiSayfasi `isletme`) üstünde.

## API (docs/01 §3'e bakınız)
`GET /:id/girisim` · `POST /:id/girisim/onizleme {seviye, proje 0|1, ortak_id?, moduller[]}` · `POST /:id/girisim/baslat {…, kredi_teklif_id?}` · `POST /:id/girisim/ulak {sik 0–2}`.

## State
`CharacterState.girisim?: GirisimDurumu` — `ortak_havuzu`, `ortak_yili`, `gorunen`, `gorunen_yili`, `aktif?: GirisimAktif` (`ulak_asamalari`, `asama_sayisi`), `gecmis[]`, `tamamlanan[]` (kalıcı projeler), `basarilar{}`, `tecrube{}`. İstemci `types.ts` elle senkron.

## Ölçüm (N=3000–5000, peşin, dengeli ulak, koruma modülü) — bilgi amaçlı
| Profil | Kısa başarı / yıllık | Uzun başarı / yıllık |
|---|---|---|
| Güvenli | %62 / ≈%10,3 | %62 / ≈%14,1 |
| Dengeli | %60 / ≈%9,7 | %61 / ≈%14,2 |
| Riskli | %58 / ≈%10,1 | %58 / ≈%14,0 |
Ekstrasız ve ucuz ulaklarda yıllık getiri ≈%0–5'e düşer; ulak seçimi en büyük kaldıraçtır. Din Adamı ≈ %10,3 / %13,5. `npx tsx scripts/simulateGirisim.ts [N] [meslek] [profil]`.

## Açık / sonraki iş
Pasif sistemlerin (ürün başı kâr, Asker görevleri) zenginleştirilmesi ayrı iş; v70 "bütçe tahmini = gerçek" kuralıyla çakışma kararı bekliyor.
