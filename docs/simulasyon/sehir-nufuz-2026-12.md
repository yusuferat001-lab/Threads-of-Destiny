# Saray Nüfuzu ölçümü (2026-12, §55.15 v5)

**Amaç:** nüfusun hangi hızla dolduğunu, öneri eşiklerine (yasa 40 / bina 30) ne zaman varıldığını ve müdahale/öneri bedellerinin (6/12/20 · 12/8) ne kadar yenilendiğini **ölçmek**. Bu belge hedef yüzde koymaz (CLAUDE.md); hedef kullanıcıyla birlikte seçilir.

**Nasıl üretildi:** `cd server && npx tsx scripts/simulateSehir.ts nufuz 200` (her hücre 200 hayat × 60 yıl, çağ × 5 rütbe × 5 davranış). Gerçek fonksiyonlar: `sehirYillikUygula`, `oneriKilidi`, `yasaOner`, `binaOner`, `politikaMudahaleUygula`, `sehirKralDegisti`, `sarayIstegiTamamlandi`; kral değişim yılları `liderGetir` verisinden; saray istekleri `OLAY_SEHIR` şık verisinden (başarı yüzdesi ve `saray_nufuzu_artis`).

**Varsayımlar (sonuçları iyimser/yaklaşık yapar):**
1. Rütbe **sabit** ve 0. yıldan itibaren o seviyede (gerçek hayatta rütbe zamanla yükselir; ilk yıllar daha yavaş olur).
2. Saray isteği açıldığı yıl cevaplanır (olay seçimi şansı modellenmedi → üst sınır). İstek olayı seçilirken 1. şık (kabul) alınır.
3. "Bağış" davranışı: kral hattında 4 yılda bir orta kademe (+12). **Para maliyeti, ahlak bedeli (−3) ve gerçek bekleme süresi modellenmedi**; bu satır bağışın üst sınırıdır.
4. Öneri-odaklı davranış eşikte rastgele aday seçer; müdahale-odaklı yalnız Hafif (6) destekler.
5. Meslekler (4) hücre içinde dönüşümlüdür (nüfus formülü mesleğe göre değişmez).

## Okuma (hipotez doğrulandı)

- **Yalnız rütbe:** net yıllık nüfuz rütbe 1–5 için −1/0/+1/+2/+3 (0'da kırpılır). Rütbe 1–2'de pasif nüfuz 0–1'de kalır. Rütbe 3'te eşik 30'a medyan ~31–32, eşik 40'a ~41–42 yılda varılır (%16–17 hayatta 60 yılda bile varılamaz); rütbe 4'te ~15/20 yıl; rütbe 5'te ~10/13 yıl.
- **Saray istekleri** nüfuzun en büyük "oyun içi" kaynağı: rütbe 2'de bile 40'a ~45 yılda varır; rütbe 3'te ~23 yıla, rütbe 4'te ~15 yıla iner.
- **Harcayan oyuncu nüfuz biriktiremez:** rütbe 3'te Hafif müdahaleyle ~14 müdahale/hayat yapılınca nüfuz ort. 14–29'da kalır (eşik 40'a ~%54–58'i hiç varamaz); öneri-odaklı rütbe 3'te ~6 öneri/hayat. Yani harcama ve öneri hakkı aynı kaynağı yarışa sokuyor.
- **Bağış baskın:** 4 yılda bir +12 bağış rütbe 1'de bile 40'a ~20 yılda, rütbe 3+'da 8–10 yılda ulaştırır; rütbe 2+'da nüfuzu ~90+ düzeyinde tutar. Gerçek dengede bağışın para/ahlak maliyeti ve bekleme süresi belirleyicidir (burada modellenmedi); bu nedenle bağış kısıtı ayrıca kontrol edilmeli.
- **Kral değişimi** ~1,3 kez/60 yıl (×0,5 etkisi); nüfus eğrisini belirgin bozmuyor.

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

Saray isteği olayı sayısı: 16. Hedef/yüzde yoktur; bilgi amaçlıdır.


### Orta Çağ

| rütbe | davranış | nüfuz ort. y10/20/30/40/50/60 | ≥30 ilk yıl (medyan · %90) | ≥40 ilk yıl (medyan · %90) | hiç ≥40 (%) | kral değişimi/hayat | öneri/müdahale/bağış sayısı |
|---|---|---|---|---|---|---|---|
| 1 | yalnız rütbe (istek/bağış/öneri yok) | 0/0/0/0/0/0 | – (0% ulaştı) | – | 100 | 1.4 | 0.0/0.0/0.0 |
| 1 | + saray istekleri (1. şık: kabul) | 0/0/0/0/0/0 | – (0% ulaştı) | – | 100 | 1.2 | 0.0/0.0/0.0 |
| 1 | + istek, eşikte yasa/bina önerir | 0/0/0/0/0/0 | – (0% ulaştı) | – | 100 | 1.4 | 0.0/0.0/0.0 |
| 1 | + istek, gündemde Hafif destekle | 0/0/0/0/0/0 | – (0% ulaştı) | – | 100 | 1.3 | 0.0/0.0/0.0 |
| 1 | + istek, 4 yılda bir bağış (+12) | 17/40/50/69/76/84 | 16 · 20 (100% ulaştı) | 20 · 28 | 0 | 1.3 | 0.0/0.0/15.0 |
| 2 | yalnız rütbe (istek/bağış/öneri yok) | 1/1/1/1/1/1 | – (0% ulaştı) | – | 100 | 1.3 | 0.0/0.0/0.0 |
| 2 | + saray istekleri (1. şık: kabul) | 9/17/24/32/38/44 | 34 · 48 (98% ulaştı) | 45 · 56 | 22 | 1.4 | 0.0/0.0/0.0 |
| 2 | + istek, eşikte yasa/bina önerir | 9/17/24/32/38/43 | 33 · 46 (95% ulaştı) | 45 · 57 | 18 | 1.4 | 0.0/0.0/0.0 |
| 2 | + istek, gündemde Hafif destekle | 9/17/25/33/40/46 | 35 · 49 (95% ulaştı) | 43 · 56 | 21 | 1.2 | 0.0/0.0/0.0 |
| 2 | + istek, 4 yılda bir bağış (+12) | 32/71/90/95/93/94 | 9 · 12 (100% ulaştı) | 12 · 16 | 0 | 1.3 | 0.0/0.0/15.0 |
| 3 | yalnız rütbe (istek/bağış/öneri yok) | 10/18/26/33/39/45 | 31 · 48 (100% ulaştı) | 42 · 58 | 17 | 1.3 | 0.0/0.0/0.0 |
| 3 | + saray istekleri (1. şık: kabul) | 18/35/51/64/75/80 | 17 · 23 (100% ulaştı) | 23 · 31 | 0 | 1.4 | 0.0/0.0/0.0 |
| 3 | + istek, eşikte yasa/bina önerir | 19/28/31/31/35/41 | 19 · 26 (100% ulaştı) | 40 · 57 | 26 | 1.5 | 6.0/0.0/0.0 |
| 3 | + istek, gündemde Hafif destekle | 14/17/16/23/25/26 | 33 · 52 (83% ulaştı) | 45 · 57 | 58 | 1.4 | 0.0/13.8/0.0 |
| 3 | + istek, 4 yılda bir bağış (+12) | 42/87/94/96/95/97 | 8 · 8 (100% ulaştı) | 9 · 12 | 0 | 1.3 | 0.0/0.0/15.0 |
| 4 | yalnız rütbe (istek/bağış/öneri yok) | 20/36/51/65/76/82 | 15 · 21 (100% ulaştı) | 20 · 29 | 0 | 1.3 | 0.0/0.0/0.0 |
| 4 | + saray istekleri (1. şık: kabul) | 28/53/74/87/91/91 | 10 · 14 (100% ulaştı) | 15 · 19 | 0 | 1.4 | 0.0/0.0/0.0 |
| 4 | + istek, eşikte yasa/bina önerir | 28/33/35/41/53/67 | 10 · 17 (100% ulaştı) | 28 · 42 | 1 | 1.2 | 8.7/0.0/0.0 |
| 4 | + istek, gündemde Hafif destekle | 23/31/38/52/59/65 | 18 · 25 (100% ulaştı) | 24 · 37 | 0 | 1.3 | 0.0/14.8/0.0 |
| 4 | + istek, 4 yılda bir bağış (+12) | 50/94/95/97/97/97 | 8 · 8 (100% ulaştı) | 8 · 9 | 0 | 1.3 | 0.0/0.0/15.0 |
| 5 | yalnız rütbe (istek/bağış/öneri yok) | 29/54/77/88/89/92 | 10 · 13 (100% ulaştı) | 13 · 18 | 0 | 1.3 | 0.0/0.0/0.0 |
| 5 | + saray istekleri (1. şık: kabul) | 37/70/89/92/94/96 | 9 · 10 (100% ulaştı) | 10 · 14 | 0 | 1.3 | 0.0/0.0/0.0 |
| 5 | + istek, eşikte yasa/bina önerir | 33/38/46/61/76/87 | 9 · 11 (100% ulaştı) | 16 · 27 | 0 | 1.4 | 9.3/0.0/0.0 |
| 5 | + istek, gündemde Hafif destekle | 32/47/62/80/84/84 | 9 · 17 (100% ulaştı) | 15 · 21 | 0 | 1.3 | 0.0/14.7/0.0 |
| 5 | + istek, 4 yılda bir bağış (+12) | 60/96/97/97/95/99 | 6 · 7 (100% ulaştı) | 8 · 8 | 0 | 1.2 | 0.0/0.0/15.0 |

### Sanayi Devrimi

| rütbe | davranış | nüfuz ort. y10/20/30/40/50/60 | ≥30 ilk yıl (medyan · %90) | ≥40 ilk yıl (medyan · %90) | hiç ≥40 (%) | kral değişimi/hayat | öneri/müdahale/bağış sayısı |
|---|---|---|---|---|---|---|---|
| 1 | yalnız rütbe (istek/bağış/öneri yok) | 0/0/0/0/0/0 | – (0% ulaştı) | – | 100 | 1.3 | 0.0/0.0/0.0 |
| 1 | + saray istekleri (1. şık: kabul) | 0/0/0/0/0/0 | – (0% ulaştı) | – | 100 | 1.3 | 0.0/0.0/0.0 |
| 1 | + istek, eşikte yasa/bina önerir | 0/0/0/0/0/0 | – (0% ulaştı) | – | 100 | 1.3 | 0.0/0.0/0.0 |
| 1 | + istek, gündemde Hafif destekle | 0/0/0/0/0/0 | – (0% ulaştı) | – | 100 | 1.4 | 0.0/0.0/0.0 |
| 1 | + istek, 4 yılda bir bağış (+12) | 16/38/47/68/81/93 | 16 · 20 (100% ulaştı) | 20 · 32 | 0 | 1.3 | 0.0/0.0/15.0 |
| 2 | yalnız rütbe (istek/bağış/öneri yok) | 1/1/1/1/1/1 | – (0% ulaştı) | – | 100 | 1.2 | 0.0/0.0/0.0 |
| 2 | + saray istekleri (1. şık: kabul) | 9/16/24/33/42/52 | 36 · 51 (99% ulaştı) | 43 · 58 | 17 | 1.3 | 0.0/0.0/0.0 |
| 2 | + istek, eşikte yasa/bina önerir | 9/17/25/34/44/54 | 34 · 48 (99% ulaştı) | 43 · 56 | 12 | 1.2 | 0.0/0.0/0.0 |
| 2 | + istek, gündemde Hafif destekle | 9/16/23/32/42/52 | 37 · 50 (97% ulaştı) | 45 · 56 | 15 | 1.3 | 0.0/0.0/0.0 |
| 2 | + istek, 4 yılda bir bağış (+12) | 31/67/87/94/98/99 | 10 · 12 (100% ulaştı) | 12 · 16 | 0 | 1.3 | 0.0/0.0/15.0 |
| 3 | yalnız rütbe (istek/bağış/öneri yok) | 10/17/25/34/43/51 | 32 · 47 (100% ulaştı) | 41 · 56 | 16 | 1.2 | 0.0/0.0/0.0 |
| 3 | + saray istekleri (1. şık: kabul) | 18/33/49/65/82/90 | 17 · 24 (100% ulaştı) | 23 · 35 | 0 | 1.3 | 0.0/0.0/0.0 |
| 3 | + istek, eşikte yasa/bina önerir | 18/27/30/32/37/44 | 21 · 29 (100% ulaştı) | 43 · 56 | 25 | 1.3 | 6.0/0.0/0.0 |
| 3 | + istek, gündemde Hafif destekle | 14/16/16/24/27/29 | 37 · 54 (81% ulaştı) | 45 · 56 | 54 | 1.3 | 0.0/13.8/0.0 |
| 3 | + istek, 4 yılda bir bağış (+12) | 40/84/92/98/98/100 | 8 · 8 (100% ulaştı) | 10 · 12 | 0 | 1.3 | 0.0/0.0/15.0 |
| 4 | yalnız rütbe (istek/bağış/öneri yok) | 19/34/48/65/82/92 | 15 · 27 (100% ulaştı) | 21 · 36 | 0 | 1.3 | 0.0/0.0/0.0 |
| 4 | + saray istekleri (1. şık: kabul) | 27/51/72/88/96/97 | 11 · 16 (100% ulaştı) | 15 · 21 | 0 | 1.3 | 0.0/0.0/0.0 |
| 4 | + istek, eşikte yasa/bina önerir | 27/33/35/44/57/73 | 12 · 19 (100% ulaştı) | 27 · 45 | 1 | 1.3 | 8.0/0.0/0.0 |
| 4 | + istek, gündemde Hafif destekle | 22/30/37/52/63/74 | 17 · 25 (100% ulaştı) | 25 · 42 | 0 | 1.3 | 0.0/14.6/0.0 |
| 4 | + istek, 4 yılda bir bağış (+12) | 49/90/96/98/99/100 | 8 · 8 (100% ulaştı) | 8 · 10 | 0 | 1.3 | 0.0/0.0/15.0 |
| 5 | yalnız rütbe (istek/bağış/öneri yok) | 28/51/73/88/95/97 | 10 · 14 (100% ulaştı) | 13 · 20 | 0 | 1.4 | 0.0/0.0/0.0 |
| 5 | + saray istekleri (1. şık: kabul) | 37/65/88/93/97/98 | 9 · 10 (100% ulaştı) | 10 · 15 | 0 | 1.5 | 0.0/0.0/0.0 |
| 5 | + istek, eşikte yasa/bina önerir | 33/36/47/66/83/93 | 9 · 11 (100% ulaştı) | 16 · 31 | 0 | 1.3 | 8.8/0.0/0.0 |
| 5 | + istek, gündemde Hafif destekle | 32/46/61/82/91/91 | 9 · 17 (100% ulaştı) | 16 · 22 | 0 | 1.3 | 0.0/14.8/0.0 |
| 5 | + istek, 4 yılda bir bağış (+12) | 58/94/97/98/99/99 | 6 · 8 (100% ulaştı) | 8 · 9 | 0 | 1.2 | 0.0/0.0/15.0 |
