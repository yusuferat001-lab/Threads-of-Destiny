# §56 — Büyük Girişim (v84–v86, 2026-12)

Tüccar / Zanaatkâr / Din Adamı için oyuncunun istediği zaman başlattığı kısa 3–5 / uzun 6–9 yıllık **yatırım aksiyonu** (Asker'de YOK; sefer değildir). Aynı anda 1 girişim. Para yatırılır, süre sonunda tek zarla sonuçlanır.

Kod: saf mantık `server/src/game/girisim.ts`, katalog/sabitler `server/src/data/girisim.ts`, proje kataloğu `data/girisimProjeleri.ts`, proje haberleri `data/girisimHaberleri.ts` (+ `…OC.ts` / `…SD.ts`), orkestrasyon `gameEngine.ts` (`girisimGetir/OnizleEndpoint/BaslatEndpoint/UlakEndpoint`), istemci `GirisimBolumu.tsx` (Dükkân/Atölye/Cemaat sayfasının üstünde) + `GirisimUlak.tsx` (zorunlu haber penceresi). Ölçüm: `npx tsx scripts/simulateGirisim.ts [N] [meslek] [profil] [çağ]` (bilgi amaçlı).

## v86 — HİÇBİR değer sabit değil: hepsi ARALIK
- Her sayı `Aralik = [alt, üst]` olarak tutulur (`data/girisim.ts`): taban başarı, net kâr, risk profili, tecrübe, kalıcı bonus, modül (maliyet/başarı/kâr/ahlak/sigorta/bilgi), ortak (pay/komisyon/ihanet/başarı/ahlak), haber şıkkı (maliyet/başarı/kâr), ihanet türü etkileri. İki ucu tam sayı olan aralık tam sayı, aksi hâlde 0,01 adımlı değer çekilir (`aralikCek`).
- **Tohumlu çekim:** ekranda görünen ve başlatılan sayı AYNIDIR. Taban başarı/profil/kâr `(karakter, yıl, proje)`, modül `(karakter, yıl, modül)`, haber şıkkı `(karakter, girişim yılı, proje, yıl-no, haber, şık)` anahtarıyla tohumlanır (`tohumluRnd`, `turDegerleri`, `modulDegerleri`, `ulakSikDegeri`); ertesi yıl yeniden çekilir. Ortak adayının değerleri havuz kurulurken çekilip adayda saklanır; tecrübe puanı her başarısızlıkta, kalıcı bonus başarı anında çekilip saklanır (`state.girisim.tecrube`, `kalici_bonus`). Başlatınca taban/kâr oranı/sigorta/haber indirimi `GirisimAktif`'e yazılır (`taban_basari`, `net_kar_orani`, `sigorta_iade`, `haber_indirim`).
- Ekranda sayılar kesin gösterilir ("bu yılın sayıları"); kalıcı bonus kartta aralık ("+%5–6") yazar.

## Kurallar (v86 güncel)
- **Sermaye** = mesleğin bütçedeki brüt geliri (satış/bağış + faaliyet geliri, `butceVeCebineKalan().kalemler.gelir`) × oran (kısa 0,5 · uzun 1,2), alt sınır 15 / 40 × enflasyon.
- **Seviye:** KISA 3–5 yıl, taban başarı **40–45**, net kâr 1,75–2,05; UZUN 6–9 yıl, taban **35–40**, net kâr 3,0–3,6 (`GIRISIM_SEVIYELERI`). Kâr aralıkları, "koruma + dengeli ulak, peşin, dengeli proje" oyununda yıllık getiri kısa ≈ %10, uzun ≈ %14 çıkacak biçimde ayarlıdır (`tests/girisim.test.ts` aralıkları korur).
- **Projeler:** `data/girisimProjeleri.ts` — 9 çağ×ülke × 3 meslek × 4 proje (kısa A/B, uzun A/B) = 108. Kimlik `meslek|çağ|ülke|seviye|proje`; eşleşme yoksa genel `tuccar_kervan_1/2`… Her projede **risk profili** ve **tür** (tekrarlanabilir `t` / kalıcı `k`). Yeni ülke/çağ eklenince 3 meslek × 4 proje (TR+EN) + haber metinleri eklenir; kapsama testi eksiği yakalar.
- **Risk profili (v87, `GIRISIM_PROFILLERI` + `GIRISIM_PROFIL_FARKI` + `GIRISIM_PROFIL_KAR_ORANI`):** her ülke×meslek×seviye çiftinde (A/B) biri **Güvenli**, biri **Riskli** (`dengeli` kalktı; katalog satırı harfi `g`/`r`). Şans farkı proje+yıl için **18–26 puan** çekilir (güvenliye +⌈fark/2⌉, riskliye −⌊fark/2⌋); kâr oranı **1,6–2,1 kat** (güvenli ×1/√oran ≈ 0,69–0,79, riskli ×√oran ≈ 1,27–1,45; ortalama kazanç dengede kalır, riskli biraz üstte). Çiftte iki proje de aynı profildeyse bir tanesinin açıklamasına kısa risk/güvenlik cümlesi eklendi. Ölçüm (koruma + dengeli ulak, peşin, 4 000 yaşam): başarı güvenli ≈ %70, riskli ≈ %48; yıllık getiri kısa güvenli ≈ %9–10,6 / riskli ≈ %9–11,8, uzun güvenli ≈ %11,5–12,2 / riskli ≈ %13,7–15,1.
- **Kalıcı bonus yalnız UZUN projelerde** (tür `k`; kısa projelerin hepsi tekrarlanabilirdir): başarıda **+5…+6** yüzde puanı (`GIRISIM_KALICI_BONUS`, tüm meslekler). `game/sehir.ts sehirCarpani("gelir")` içinden talep/bağışa biner (ayrı bütçe kalemi YOK, Kazanç = ele kalan korunur); `state.girisim.tamamlanan` + `kalici_bonus{}`'tan okunur. Kalıcı proje bir kez başarılınca tekrar seçilemez.
- **Aşamalar** (`GIRISIM_ASAMALARI`, meslek × seviye): Tüccar kısa 3 / uzun 4, Zanaatkâr 3 / 4, Din Adamı 2 / 4. Süre aşamalara orantılı bölünür (`girisimAsamaBitisleri`). Takip ekranında aşama listesi (✔ ▶ ○), haber penceresinde "Aşama n/N: ad".
- **Proje haberleri (v86):** her projenin her **evresi** (başı / ortası / sonu) için projeye özgü haber metni + tema vardır (`GIRISIM_HABERLERI`; kısa Din Adamı'nda 2 aşama olduğundan "ortası" yok). Şıklar temaya bağlıdır (`GIRISIM_HABER_TEMALARI`: haydut, hava, resmî, rakip, tedarik, ekip, finans, talep, salgın, savaş, itibar, kaza, kıtlık — her biri pahalı-güçlü / ucuz-orta / bedava-riskli 3 şık, aralıklı etkiyle). Haber kimliği `haber#<tur_id>#<evre>`. Girişimin haberleri (kısa 1–2, uzun 2–3) **ayrı evrelerden** seçilir, böylece bir girişimde aynı haber tekrar etmez. Dünya dönemi (kıtlık/savaş/veba) sürüyorsa %50 olasılıkla proje haberi yerine dönem haberi çıkar. Haber başı etki `ulakOlcek` (kısa ×1,5 / uzun ×1,2), parasal maliyet `ulakMaliyetOlcek` (kısa ×2,5 / uzun ×2).
- **Tecrübe:** aynı projede her BAŞARISIZ denemede aralıktan çekilen puan birikir — tekrarlanabilir **[1,3]** (tavan 6), kalıcı **[4,6]** (tavan 15) (`GIRISIM_TECRUBE`). Tekrarlanabilirde başarı tecrübeyi sıfırlar. Kartta "+n tecrübe", başarı yüzdesine dahil.
- **Ortak:** havuz 6 aday, 2 yılda bir yenilenir, her yıl havuzdan tamamen rastgele 3'ü görünür. Üç profil, değerleri aralık: zengin (pay 0,30–0,50, komisyon 8–16, ihanet %2–8, başarı **+6…+11**), standart (0,45–0,70, 2–9, %8–18, −1…+3), şüpheli (0,40–0,65, 0–3, %20–38, −4…+3, ahlak −6…−2). Ortakla sermaye, modül ve ulak maliyeti oyuncu payı kadar ödenir; kâr da paya göre bölünür.
- **İhanet** ayrı mekanik (süre içinde en çok 1): kaçtı / sızdırdı / rakibe sattı / ihmal / dava — etkileri aralıktan çekilir (`GIRISIM_IHANET_TURLERI`).
- **Ek harcama modülleri — çağ × mesleğe özel 4 seçenek** (`girisimModulleri(meslek, çağ)`): ortak 3 etki (isimleri çağ/mesleğe göre) + o sete özel biri.
  - 🛡️ Koruma: maliyet %11–13, başarı +6…+10 · ✨ Kalite: %18–22, kâr ×1,25–1,45 · 🤝 Rüşvet: %7–9, başarı +4…+8, ahlak −12…−8.
  - Özel: 🧭 **Bilgi** (%9–11, başarı +4…+6, haber şıklarının parasal maliyeti −%25…−35) — Orta Çağ Tüccar/Zanaatkâr, Sanayi Zanaatkâr; 🙏 **İtibar** (%9–11, başarı +3…+5, ahlak +4…+6) — Din Adamı (iki çağ); 🧾 **Sigorta** (%13–17, başarısızlıkta sermaye payının %35–45'i geri döner) — Sanayi Tüccar. Çağ/meslek dışı modül reddedilir.
- **Dönem etkisi:** dünya pazar büyümesinden yıllık başarı puanı (×0,8, ±4 sınır; veba ≤ −2; Zanaatkâr savaşta +2).
- **Para yetmezse:** `kredi_teklif_id` ile mevcut kredi tekliflerinden biri alınıp girilir (`krediAl`); ekranda güncel teklifler gösterilir.
- **Sonuç:** tek zar; cevaplanmamış haber varken tur/yıl ilerlemez (`girisimUlakBekliyorMu`). Başarı → oyuncu sermayesi nakde, net kâr `gelir_birikimi`'ne (yıl sonunda Kazanç'a girer, ortak vergiye tabi). Başarısızlık → sermaye kaybı (sigortalıysa bir kısmı döner) + tecrübe. Başarı yüzdesi sınırı %5–95.

## API (docs/01 §3'e bakınız)
`GET /:id/girisim` · `POST /:id/girisim/onizleme {seviye, proje 0|1, ortak_id?, moduller[]}` · `POST /:id/girisim/baslat {…, kredi_teklif_id?}` · `POST /:id/girisim/ulak {sik 0–2}`. Önizleme ayrıca `sigorta_yuzde`, `haber_indirim_yuzde`, `ahlak` döner; proje görünümü `profil_basari`, `profil_kar_yuzde`, `kalici_bonus: [alt, üst] | null`; modül görünümü `sigorta_yuzde`, `haber_indirim_yuzde` taşır.

## State
`CharacterState.girisim?: GirisimDurumu` — `ortak_havuzu`, `ortak_yili`, `gorunen`, `gorunen_yili`, `aktif?: GirisimAktif` (`ulak_asamalari`, `asama_sayisi`, `taban_basari`, `net_kar_orani`, `sigorta_iade`, `haber_indirim`), `gecmis[]`, `tamamlanan[]` (kalıcı projeler), `kalici_bonus{}`, `basarilar{}`, `tecrube{}` (v86: puan). İstemci `types.ts` elle senkron. Eski kayıtlarda yeni alanlar yoktur; seviye ortası/ağırlığı kullanılır.

## Ölçüm (N=1500–3000, peşin, dengeli ulak, koruma modülü, güvenli/riskli profil) — bilgi amaçlı
| Meslek / çağ | Kısa yıllık | Uzun yıllık |
|---|---|---|
| Tüccar · Orta Çağ | ≈ %10 | ≈ %14 |
| Zanaatkâr · Sanayi | ≈ %11 | ≈ %13 |
| Din Adamı · Orta Çağ | ≈ %9,6 | ≈ %13 |
| Tüccar · Sanayi | ≈ %12 | ≈ %14 |
Ekstrasız ve ucuz ulaklarda yıllık getiri ≈ %0–5'e düşer; ulak seçimi en büyük kaldıraçtır. Sigorta varyansı düşürür, ortalamayı düşürür. `npx tsx scripts/simulateGirisim.ts [N] [meslek] [profil] [çağ]`.

## Açık / sonraki iş
Pasif sistemlerin (ürün başı kâr, Asker görevleri) zenginleştirilmesi ayrı iş; v70 "bütçe tahmini = gerçek" kuralıyla çakışma kararı bekliyor. Proje haber metinleri (306 satır) hızlı yazıldı; metin düzeltmeleri `data/girisimHaberleriOC.ts` / `…SD.ts` dosyalarında.
