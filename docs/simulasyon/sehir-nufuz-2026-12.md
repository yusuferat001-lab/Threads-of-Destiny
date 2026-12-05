# Saray Nüfuzu ölçümü (2026-12, §55.15 v6)

**Amaç:** nüfuzun hangi hızla dolduğunu, öneri eşiklerine (yasa 40 / bina 30) ne zaman varıldığını ve müdahale/öneri bedellerinin (6/12/20 · 12/8) ne kadar yenilendiğini **ölçmek**. Bu belge hedef yüzde koymaz (CLAUDE.md); hedef kullanıcıyla birlikte seçilir.

**Nasıl üretildi:** `cd server && npx tsx scripts/simulateSehir.ts nufuz 200` (her hücre 200 hayat × 60 yıl, çağ × 5 rütbe × 5 davranış). Gerçek fonksiyonlar: `sehirYillikUygula`, `oneriKilidi`, `yasaOner`, `binaOner`, `politikaMudahaleUygula`, `sehirKralDegisti`, `sarayIstegiTamamlandi`; kral değişim yılları `liderGetir` verisinden; saray istekleri `OLAY_SEHIR` şık verisinden (başarı yüzdesi ve `saray_nufuzu_artis`).

**Varsayımlar (sonuçları iyimser/yaklaşık yapar):**
1. Rütbe **sabit** ve 0. yıldan itibaren o seviyede (gerçek hayatta rütbe zamanla yükselir; ilk yıllar daha yavaş olur).
2. Saray isteği açıldığı yıl cevaplanır (olay seçimi şansı modellenmedi → üst sınır). İstek olayı seçilirken 1. şık (kabul) alınır.
3. "Bağış" davranışı: kral hattında 4 yılda bir büyük kademe (+11; `SEHIR_SABITLERI.BAGIS_NUFUZ[1]`). **Para maliyeti (100 × enflasyon), ahlak bedeli (−4) ve gerçek bekleme süresi modellenmedi**; bu satır bağışın üst sınırıdır.
4. Öneri-odaklı davranış eşikte rastgele aday seçer; müdahale-odaklı yalnız Hafif (6) destekler.
5. Meslekler (4) hücre içinde dönüşümlüdür (nüfuz formülü mesleğe göre değişmez).

## Okuma (v6: bağış 2 kademe +5/+11, saray isteği kabul/pazarlık ×1,5)

*Önceki sürüm (v5, bağış +12, saray isteği 8–14 / 4–7):* rütbe 2'de saray istekleri 40'a ~45 yılda, rütbe 3'te ~23 yılda ulaştırıyordu; Hafif müdahaleyle harcayan rütbe 3 oyuncusunun ~%54–58'i 40'a hiç varamıyordu.

- **Yalnız rütbe (değişmedi):** net yıllık nüfuz rütbe 1–5 için −1/0/+1/+2/+3 (0'da kırpılır). Rütbe 1–2'de pasif nüfuz 0–1'de kalır. Rütbe 3'te eşik 30'a medyan ~31–35, eşik 40'a ~41–45 yılda varılır (%16–19 hayatta 60 yılda bile varılamaz); rütbe 4'te ~15/20–22; rütbe 5'te ~10/13.
- **Saray istekleri** nüfuzun en büyük "oyun içi" kaynağı ve artık belirgin güçlü: rütbe 2'de eşik 40'a medyan ~45 yıldan **~30–32 yıla** indi (Orta Çağ 30, Sanayi 32; kabul şıkkı alınırsa, üst sınır); rütbe 3'te ~19, rütbe 4'te ~13, rütbe 5'te ~10 yıl.
- **Harcayan oyuncu artık birikebiliyor:** rütbe 3'te Hafif müdahaleyle (~14 müdahale/hayat) nüfuz ort. 18/24/29/40/44/49'a çıkıyor, 40'a varamayanlar ~%7–8 (v5'te ~%54–58); öneri-odaklı rütbe 3'te ~7,5 öneri/hayat, hiç ≥40 ~%6. Harcama ve öneri hakkı hâlâ aynı kaynağı paylaşıyor ama yarış gevşedi.
- **Bağış baskın kalıyor:** 4 yılda bir büyük kademe (+11, tutar 100 × enflasyon) rütbe 1'de bile 40'a ~24 yılda, rütbe 2'de ~12, rütbe 3+'da 8–10 yılda ulaştırır ve nüfuzu ~90+ düzeyinde tutar. Bu satır üst sınırdır: para (büyük kademe 4 yılda bir), ahlak −4 ve ters tepme riski modellenmedi.
- **Kral değişimi** ~1,3 kez/60 yıl (×0,5 etkisi); nüfuz eğrisini belirgin bozmuyor.
- Rütbe 1'de saray isteği gelmez (rütbe ≥2 koşulu), bu yüzden "istek" satırları rütbe 1'de 0'dır.

## Ayar düğmeleri (hedef seçilince; her biri tek sabit)

| Düğme | Etki | Risk |
|---|---|---|
| `NUFUZ_ASINMA` 1 → 0 ya da rütbe 1–2'de aşınmasız | Alt rütbelerde de birikim | Rütbe farkı silinir |
| Rütbe→nüfuz bandı (0..4 → 1..5) | Tüm hayatlar hızlanır | Eşik 40 çok erken |
| `ONERI_NUFUZ_YASA/BINA` 40/30 | Öneri erişilir/zorlaşır | Öneri sıradanlaşır |
| `MUDAHALE_SECENEKLERI` bedelleri / `ONERI_BEDEL_*` | Harcama–biriktirme dengesi | Her yıl müdahale spam'i |
| `SARAY_ISTEGI_ARALIGI` 6–10 | Olay kaynaklı pay | Olay havuzu tekrarı |
| Bağış bekleme/ahlak bedeli | Bağış baskınlığı | Para→nüfuz yolu kapanır |

## Ölçüm çıktısı (N=200 hayat × 60 yıl, her hücre)


### Orta Çağ

| rütbe | davranış | nüfuz ort. y10/20/30/40/50/60 | ≥30 ilk yıl (medyan · %90) | ≥40 ilk yıl (medyan · %90) | hiç ≥40 (%) | kral değişimi/hayat | öneri/müdahale/bağış sayısı |
|---|---|---|---|---|---|---|---|
| 1 | yalnız rütbe (istek/bağış/öneri yok) | 0/0/0/0/0/0 | – (0% ulaştı) | – | 100 | 1.3 | 0.0/0.0/0.0 |
| 1 | + saray istekleri (1. şık: kabul) | 0/0/0/0/0/0 | – (0% ulaştı) | – | 100 | 1.4 | 0.0/0.0/0.0 |
| 1 | + istek, eşikte yasa/bina önerir | 0/0/0/0/0/0 | – (0% ulaştı) | – | 100 | 1.4 | 0.0/0.0/0.0 |
| 1 | + istek, gündemde Hafif destekle | 0/0/0/0/0/0 | – (0% ulaştı) | – | 100 | 1.4 | 0.0/0.0/0.0 |
| 1 | + istek, 4 yılda bir bağış (+11) | 15/35/44/61/67/81 | 16 · 20 (100% ulaştı) | 24 · 32 | 0 | 1.2 | 0.0/0.0/15.0 |
| 2 | yalnız rütbe (istek/bağış/öneri yok) | 1/1/1/1/1/1 | – (0% ulaştı) | – | 100 | 1.3 | 0.0/0.0/0.0 |
| 2 | + saray istekleri (1. şık: kabul) | 14/25/38/49/60/69 | 23 · 35 (100% ulaştı) | 30 · 43 | 1 | 1.3 | 0.0/0.0/0.0 |
| 2 | + istek, eşikte yasa/bina önerir | 14/25/38/50/60/69 | 23 · 34 (100% ulaştı) | 30 · 44 | 3 | 1.1 | 0.0/0.0/0.0 |
| 2 | + istek, gündemde Hafif destekle | 14/25/39/48/57/67 | 23 · 35 (100% ulaştı) | 30 · 46 | 0 | 1.5 | 0.0/0.0/0.0 |
| 2 | + istek, 4 yılda bir bağış (+11) | 35/74/90/96/93/94 | 9 · 12 (100% ulaştı) | 12 · 16 | 0 | 1.5 | 0.0/0.0/15.0 |
| 3 | yalnız rütbe (istek/bağış/öneri yok) | 10/18/25/31/38/44 | 33 · 45 (100% ulaştı) | 45 · 57 | 16 | 1.4 | 0.0/0.0/0.0 |
| 3 | + saray istekleri (1. şık: kabul) | 23/44/61/77/83/89 | 15 · 19 (100% ulaştı) | 19 · 25 | 0 | 1.4 | 0.0/0.0/0.0 |
| 3 | + istek, eşikte yasa/bina önerir | 23/31/33/37/44/51 | 15 · 21 (100% ulaştı) | 30 · 51 | 6 | 1.4 | 7.5/0.0/0.0 |
| 3 | + istek, gündemde Hafif destekle | 18/24/29/40/44/49 | 22 · 35 (100% ulaştı) | 31 · 47 | 8 | 1.4 | 0.0/14.3/0.0 |
| 3 | + istek, 4 yılda bir bağış (+11) | 43/90/92/97/95/97 | 8 · 9 (100% ulaştı) | 9 · 12 | 0 | 1.4 | 0.0/0.0/15.0 |
| 4 | yalnız rütbe (istek/bağış/öneri yok) | 20/37/52/66/79/85 | 15 · 21 (100% ulaştı) | 20 · 29 | 0 | 1.2 | 0.0/0.0/0.0 |
| 4 | + saray istekleri (1. şık: kabul) | 33/63/84/91/94/93 | 9 · 12 (100% ulaştı) | 13 · 17 | 0 | 1.3 | 0.0/0.0/0.0 |
| 4 | + istek, eşikte yasa/bina önerir | 32/35/40/53/67/81 | 9 · 14 (100% ulaştı) | 17 · 31 | 0 | 1.3 | 8.8/0.0/0.0 |
| 4 | + istek, gündemde Hafif destekle | 27/39/51/67/77/79 | 10 · 21 (100% ulaştı) | 19 · 28 | 0 | 1.3 | 0.0/15.0/0.0 |
| 4 | + istek, 4 yılda bir bağış (+11) | 53/95/96/98/96/97 | 8 · 8 (100% ulaştı) | 8 · 9 | 0 | 1.3 | 0.0/0.0/15.0 |
| 5 | yalnız rütbe (istek/bağış/öneri yok) | 29/55/78/90/93/92 | 10 · 13 (100% ulaştı) | 13 · 18 | 0 | 1.2 | 0.0/0.0/0.0 |
| 5 | + saray istekleri (1. şık: kabul) | 41/79/92/93/94/94 | 8 · 10 (100% ulaştı) | 10 · 13 | 0 | 1.4 | 0.0/0.0/0.0 |
| 5 | + istek, eşikte yasa/bina önerir | 35/42/54/70/84/90 | 9 · 10 (100% ulaştı) | 14 · 24 | 0 | 1.4 | 9.6/0.0/0.0 |
| 5 | + istek, gündemde Hafif destekle | 36/56/73/84/88/86 | 9 · 15 (100% ulaştı) | 10 · 19 | 0 | 1.3 | 0.0/14.9/0.0 |
| 5 | + istek, 4 yılda bir bağış (+11) | 63/97/96/96/97/98 | 6 · 7 (100% ulaştı) | 8 · 8 | 0 | 1.4 | 0.0/0.0/15.0 |

### Sanayi Devrimi

| rütbe | davranış | nüfuz ort. y10/20/30/40/50/60 | ≥30 ilk yıl (medyan · %90) | ≥40 ilk yıl (medyan · %90) | hiç ≥40 (%) | kral değişimi/hayat | öneri/müdahale/bağış sayısı |
|---|---|---|---|---|---|---|---|
| 1 | yalnız rütbe (istek/bağış/öneri yok) | 0/0/0/0/0/0 | – (0% ulaştı) | – | 100 | 1.4 | 0.0/0.0/0.0 |
| 1 | + saray istekleri (1. şık: kabul) | 0/0/0/0/0/0 | – (0% ulaştı) | – | 100 | 1.1 | 0.0/0.0/0.0 |
| 1 | + istek, eşikte yasa/bina önerir | 0/0/0/0/0/0 | – (0% ulaştı) | – | 100 | 1.3 | 0.0/0.0/0.0 |
| 1 | + istek, gündemde Hafif destekle | 0/0/0/0/0/0 | – (0% ulaştı) | – | 100 | 1.2 | 0.0/0.0/0.0 |
| 1 | + istek, 4 yılda bir bağış (+11) | 14/35/42/63/74/90 | 16 · 24 (100% ulaştı) | 24 · 36 | 0 | 1.1 | 0.0/0.0/15.0 |
| 2 | yalnız rütbe (istek/bağış/öneri yok) | 1/1/1/1/1/1 | – (0% ulaştı) | – | 100 | 1.3 | 0.0/0.0/0.0 |
| 2 | + saray istekleri (1. şık: kabul) | 13/25/36/49/62/76 | 23 · 35 (100% ulaştı) | 32 · 49 | 1 | 1.4 | 0.0/0.0/0.0 |
| 2 | + istek, eşikte yasa/bina önerir | 13/24/36/48/63/77 | 23 · 35 (100% ulaştı) | 32 · 45 | 2 | 1.1 | 0.0/0.0/0.0 |
| 2 | + istek, gündemde Hafif destekle | 14/25/37/49/64/77 | 22 · 38 (100% ulaştı) | 31 · 48 | 2 | 1.3 | 0.0/0.0/0.0 |
| 2 | + istek, 4 yılda bir bağış (+11) | 34/72/88/96/99/99 | 9 · 12 (100% ulaştı) | 12 · 16 | 0 | 1.5 | 0.0/0.0/15.0 |
| 3 | yalnız rütbe (istek/bağış/öneri yok) | 10/17/24/32/41/49 | 35 · 48 (100% ulaştı) | 45 · 56 | 19 | 1.5 | 0.0/0.0/0.0 |
| 3 | + saray istekleri (1. şık: kabul) | 22/41/62/80/92/96 | 15 · 20 (100% ulaştı) | 19 · 28 | 0 | 1.4 | 0.0/0.0/0.0 |
| 3 | + istek, eşikte yasa/bina önerir | 22/29/32/36/46/62 | 16 · 25 (100% ulaştı) | 32 · 54 | 6 | 1.3 | 7.3/0.0/0.0 |
| 3 | + istek, gündemde Hafif destekle | 18/24/29/41/47/55 | 23 · 37 (99% ulaştı) | 33 · 49 | 7 | 1.3 | 0.0/14.1/0.0 |
| 3 | + istek, 4 yılda bir bağış (+11) | 43/88/92/97/98/100 | 8 · 9 (100% ulaştı) | 10 · 12 | 0 | 1.2 | 0.0/0.0/15.0 |
| 4 | yalnız rütbe (istek/bağış/öneri yok) | 19/34/50/65/82/91 | 15 · 22 (100% ulaştı) | 22 · 34 | 0 | 1.3 | 0.0/0.0/0.0 |
| 4 | + saray istekleri (1. şık: kabul) | 32/55/80/93/96/98 | 10 · 13 (100% ulaştı) | 13 · 19 | 0 | 1.3 | 0.0/0.0/0.0 |
| 4 | + istek, eşikte yasa/bina önerir | 31/34/39/52/69/85 | 10 · 16 (100% ulaştı) | 20 · 35 | 0 | 1.3 | 8.8/0.0/0.0 |
| 4 | + istek, gündemde Hafif destekle | 26/38/52/70/81/85 | 11 · 21 (100% ulaştı) | 20 · 27 | 0 | 1.3 | 0.0/14.6/0.0 |
| 4 | + istek, 4 yılda bir bağış (+11) | 52/92/96/98/99/99 | 8 · 8 (100% ulaştı) | 8 · 10 | 0 | 1.3 | 0.0/0.0/15.0 |
| 5 | yalnız rütbe (istek/bağış/öneri yok) | 28/53/76/91/95/98 | 10 · 14 (100% ulaştı) | 13 · 19 | 0 | 1.1 | 0.0/0.0/0.0 |
| 5 | + saray istekleri (1. şık: kabul) | 40/75/91/96/99/99 | 8 · 10 (100% ulaştı) | 10 · 14 | 0 | 1.3 | 0.0/0.0/0.0 |
| 5 | + istek, eşikte yasa/bina önerir | 35/41/54/74/89/95 | 9 · 10 (100% ulaştı) | 15 · 27 | 0 | 1.3 | 9.3/0.0/0.0 |
| 5 | + istek, gündemde Hafif destekle | 37/53/70/86/93/92 | 8 · 11 (100% ulaştı) | 10 · 19 | 0 | 1.4 | 0.0/14.9/0.0 |
| 5 | + istek, 4 yılda bir bağış (+11) | 61/96/95/98/99/100 | 6 · 8 (100% ulaştı) | 8 · 9 | 0 | 1.3 | 0.0/0.0/15.0 |
