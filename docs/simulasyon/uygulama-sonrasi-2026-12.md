# Uygulama sonrası ölçüm (2026-12) — önce / sonra

Kaynak: `server/scripts/simulateKapsamliHayat.ts` (bot hayatları) ve `simulateBirlik.ts` (Asker, N=60). Bilgi amaçlıdır; hedef yüzde konmadı. "Önce" = `kapsamli-hayat-2026-12.md` (N=400/kombinasyon, ölüm nedeni hatalı etiketli sürüm); "sonra" = tüm adımlar bitmiş kod (N=60/kombinasyon — örneklem küçük, ±5–8 puan oynayabilir).

## Genel tablo (ölüm yaşı, erken ölüm, servet, çocuk)
| Çağ-meslek | ort ölüm yaşı önce → sonra | <40 ölüm % önce → sonra | servet medyan önce → sonra | çocuk ort önce → sonra |
|---|---|---|---|---|
| OC-Asker | 38,4 → 49,4 | 68 → 38 | 0 → 11 | 0,3 → 0,4 |
| OC-Din Adamı | 69,2 → 70,7 | 14 → 8 | 296 → 345 | 1,1 → 1,1 |
| OC-Tüccar | 61,3 → 57,8 | 21 → 18 | 94 → 139 | 1,0 → 0,8 |
| OC-Zanaatkâr | 56,8 → 51,8 | 24 → 33 | 59 → 54 | 0,9 → 1,1 |
| SD-Asker | 37,3 → 50,3 | 73 → 47 | 12 → 25 | 0,4 → 0,5 |
| SD-Din Adamı | 63,7 → 67,5 | 21 → 17 | 131 → 139 | 0,9 → 0,8 |
| SD-Tüccar | 61,9 → 60,5 | 24 → 27 | 87 → 139 | 1,0 → 1,1 |
| SD-Zanaatkâr | 48,5 → 42,2 | 37 → 50 | 17 → 23 | 0,8 → 0,8 |

## Neye bakmalı
- **Asker** (adım 2 + 3): erken ölüm (<40) %68→38 / %73→47, ortalama ölüm yaşı ~+11/+13 yıl. Servet medyanı hâlâ düşük (11/25) ama p90 çok yüksek (4 894 / 13 136): zengin kuyruğu uzun, çoğunluk hâlâ yoksul. "Borç/yoksulluk" ölüm nedeni %47/%44 → yok (etiket hatası düzeldi, aşağıya bkz.).
- **Asker adım 3 etkisi** (adım 2 sonrası → adım 3 sonrası, N=200): OC ölüm yaşı med 40 → 44, servet ort 530 → 823; SD med 40 → 42, servet ort 2 321 → 2 652; otorite talebi/hayat 1,30 → 1,56 (OC), 1,67 → 2,04 (SD) — ekstra vergi (1 × Kazanç) Asker'i batırmıyor ama yeni bir sink olarak görünür. `simulateBirlik.ts` (N=60, 45 yıl, "dengeli" tarz) yaş 50 net: OC 114,0 → 103,1; SD 168,7 → 169,4; "aktif": OC 123,5 → 123,4; SD 135,9 → 261,9 (yüksek varyans, tek koşu).
- **Çocuk sayısı** neredeyse değişmedi: B kademeleri eşin 27–33 yaşında başlamasıyla A+C kazancını geri alıyor (yalıtılmış: eski 2,21 · yalnız A+C 3,10 · A+B+C 2,27 · kaydırılmış B 2,62 doğum/25 yıl). Ayrıntı ve öneri: `docs/referans/12-…` §49 v70 notu.
- **Zanaatkâr** ölüm yaşı düştü (OC 56,8→51,8; SD 48,5→42,2) ve erken ölüm arttı: değişiklikler Zanaatkâr'ı doğrudan etkilemiyor (örneklem küçük + gürültü olabilir); asıl bulgu yeni ölüm nedeni etiketinden geldi: **"Kötü barınak koşulları bedenini tüketti" Zanaatkâr ölümlerinin ~%58'i (35/60 OC), Asker'in ~%38'i, Tüccar'ın ~%25'i** — eskiden "Borç ve yoksulluk" olarak yanlış görünen ölümlerin gerçek sebebi konut (nemli baraka) etkisi. Bu tur kapsamında değil; ayrı bir denge kararı gerektirir.
- **Bütçe tahmin sapması:** `butce-tahmin-sapmasi-2026-12.md` (−%3,8…−7,5 → −%0,3…−2,4).
- **Ölüm nedeni:** artık gerçek ana neden + en çok 2 katkı yazılıyor (konut, yaşlanma, savaş yarası, hastalık, veba…).

## Uyarı
Zanaatkâr/Tüccar kolonlarındaki küçük oynamalar N=60 gürültüsü içinde; kesin yorum için N=200+ ile yeniden koşturun (`SIM_N=200 SIM_MESLEK=… npx tsx scripts/simulateKapsamliHayat.ts`).

## v71 — ganimet ayarı ve rütbeli asker payı (Asker, N=200, bilgi amaçlı)
| Çağ | v70 sonrası (adım 3) ölüm yaşı med/ort · servet med/ort · otorite talebi/hayat | v71 sonrası |
|---|---|---|
| OC-Asker | 44 / 48,9 · 14 / 823 · 1,56 | 40 / 42,3 · 9 / −68 · 1,11 |
| SD-Asker | 42 / 51,4 · 40 / 2 652 · 2,04 | 40 / 42,7 · 15 / 26 · 1,26 |
Haydut/sınır/savaş ganimet aralıkları, saldırı çarpanı ve haydut/sınıra gelen asker payı birlikte Asker gelirini belirgin kısıyor (özellikle erken rütbede); ölüm yaşı ve servet ortalaması v70 öncesi düzeye (hatta altına) geri döndü. Ayar kolları: `BARIS_GANIMET_ARALIK`, `SAVAS_ZAFER_GANIMET`, `GANIMET_PAYI_BASLANGIC_FARKI`, `GANIMET_PAYI_RUTBE_ARTISI`.

### v71 ek: ganimet aralıkları +0,2 / savaş +0,3 (Asker, N=200)
| Çağ | v71 ilk hâl (ölüm yaşı med/ort · servet med/ort) | +0,2/+0,3 sonrası |
|---|---|---|
| OC-Asker | 40 / 42,3 · 9 / −68 | 41 / 43,8 · 7 / −141 |
| SD-Asker | 40 / 42,7 · 15 / 26 | 40 / 46,2 · 15 / 209 |
Kısmi toparlanma (SD'de belirgin, OC'de ortalama servet hâlâ negatif); adım 3 sonrası düzeye (OC 48,9 / SD 51,4) dönmedi. Örneklem gürültülüdür.

### v71 ek 2: ganimet +0,1 (haydut 1,7–2,0 · sınır 2,0–2,3 · savaş 4,3–5,6) ve görev er başı +0,05 (0,63–0,75) — Asker, N=200
| Çağ | önceki ayar (ölüm yaşı med/ort · servet med/ort) | şimdi |
|---|---|---|
| OC-Asker | 41 / 43,8 · 7 / −141 | 39 / 43,4 · 13 / −2 |
| SD-Asker | 40 / 46,2 · 15 / 209 | 42 / 47,5 · 26 / 414 |
Servet ortalaması iki çağda da yükseldi; ölüm yaşı yerinde sayıyor (gürültü sınırı içinde). Adım 3 sonrası düzeye (OC 48,9 / SD 51,4) dönülmedi.
