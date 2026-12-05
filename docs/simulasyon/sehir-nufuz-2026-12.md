# Saray Nüfuzu ölçümü (2026-12, §55.15 v7)

**Amaç:** nüfuzun hangi hızla dolduğunu, öneri eşiklerine (yasa 40 / bina 30) ne zaman varıldığını ve müdahale/öneri bedellerinin (6/12/20 · 12/8) ne kadar yenilendiğini **ölçmek**. Bu belge hedef yüzde koymaz (CLAUDE.md); hedef kullanıcıyla birlikte seçilir.

**Nasıl üretildi:** `cd server && npx tsx scripts/simulateSehir.ts nufuz 200` (her hücre 200 hayat × 60 yıl, çağ × 5 rütbe × 5 davranış). Gerçek fonksiyonlar: `sehirYillikUygula`, `oneriKilidi`, `yasaOner`, `binaOner`, `politikaMudahaleUygula`, `sehirKralDegisti`, `sarayIstegiTamamlandi`; kral değişim yılları `liderGetir` verisinden; saray istekleri `OLAY_SEHIR` şık verisinden (başarı yüzdesi ve `saray_nufuzu_artis`).

**Varsayımlar (sonuçları iyimser/yaklaşık yapar):**
1. Rütbe **sabit** ve 0. yıldan itibaren o seviyede (gerçek hayatta rütbe zamanla yükselir; ilk yıllar daha yavaş olur).
2. Saray isteği açıldığı yıl cevaplanır (olay seçimi şansı modellenmedi → üst sınır). İstek olayı seçilirken 1. şık (kabul) alınır.
3. "Bağış" davranışı: kral hattında 4 yılda bir büyük kademe (+11; `SEHIR_SABITLERI.BAGIS_NUFUZ[1]`). **Para maliyeti (100 × enflasyon), ahlak bedeli (−4) ve gerçek bekleme süresi modellenmedi**; bu satır bağışın üst sınırıdır.
4. Öneri-odaklı davranış eşikte rastgele aday seçer; müdahale-odaklı yalnız Hafif (6) destekler.
5. Meslekler (4) hücre içinde dönüşümlüdür (nüfuz formülü mesleğe göre değişmez).

## Okuma (v6: bağış 2 kademe +5/+11, saray isteği kabul/pazarlık ×1,5; sayılar kademeli aşınma ÖNCESİdir, güncel tablo en altta)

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

## v7: kademeli nüfuz aşınması (nüfuz > 50 → −2, > 75 → −3)

Seçim ölçümü (N=200, Orta Çağ, scratch betik; kademeler dışında her şey aynı): beş set × (istek / bağış / müdahale) × rütbe 2–5.

| set | eşik 40'a ilk yıl (medyan, r2/r3/r4/r5) | istek: son 30 yıl ort. r3 · r4 · r5 | bağışçı r3 | müdahaleci r3 "hiç ≥40" |
|---|---|---|---|---|
| mevcut (−1) | 30/18/13/10 | 81 · 92 · 94 | 95 | %6 |
| **A: >50 −2, >75 −3 (seçildi)** | 30/18/13/10 | 70 · 84 · 91 | 93 | %10 |
| B: >40 −2, >60 −3 | 30/18/13/10 | 63 · 79 · 89 | 92 | %8 |
| C: >60 −2, >80 −3 | 31/18/13/10 | 73 · 87 · 94 | 94 | %7 |
| D: >50 −2, >75 −4 | 31/19/13/10 | 69 · 80 · 90 | 91 | %11 |

Okuma: kademeli aşınma yalnız >50 nüfuzda işlediği için eşik 40'a varış hızı hiçbir sette değişmez; rütbe 3–5 platosunu 5–11 puan indirir. **Bağışçıyı sınırlamaz** (95 → 91–93): bağışın asıl freni para maliyetidir (Kazanç serisi çarpanı, v7). Müdahaleci rütbe 3'te 40'a hiç varamayanlar %6 → %10 (A) olur; D ve B daha sert/çok etkili, C neredeyse etkisiz. A seçildi (istenen değerler; erken ilerlemeyi bozmaz).

Aşağıdaki tablo A ile üretilmiştir (koddaki gerçek aşınma).

## Ölçüm çıktısı (N=200 hayat × 60 yıl, her hücre; aşınma kademeli)


### Orta Çağ

| rütbe | davranış | nüfuz ort. y10/20/30/40/50/60 | ≥30 ilk yıl (medyan · %90) | ≥40 ilk yıl (medyan · %90) | hiç ≥40 (%) | kral değişimi/hayat | öneri/müdahale/bağış sayısı |
|---|---|---|---|---|---|---|---|
| 1 | yalnız rütbe (istek/bağış/öneri yok) | 0/0/0/0/0/0 | – (0% ulaştı) | – | 100 | 1.3 | 0.0/0.0/0.0 |
| 1 | + saray istekleri (1. şık: kabul) | 0/0/0/0/0/0 | – (0% ulaştı) | – | 100 | 1.4 | 0.0/0.0/0.0 |
| 1 | + istek, eşikte yasa/bina önerir | 0/0/0/0/0/0 | – (0% ulaştı) | – | 100 | 1.3 | 0.0/0.0/0.0 |
| 1 | + istek, gündemde Hafif destekle | 0/0/0/0/0/0 | – (0% ulaştı) | – | 100 | 1.3 | 0.0/0.0/0.0 |
| 1 | + istek, 4 yılda bir bağış (+11) | 15/35/41/55/56/63 | 16 · 24 (100% ulaştı) | 24 · 32 | 0 | 1.4 | 0.0/0.0/15.0 |
| 2 | yalnız rütbe (istek/bağış/öneri yok) | 1/1/1/1/1/1 | – (0% ulaştı) | – | 100 | 1.4 | 0.0/0.0/0.0 |
| 2 | + saray istekleri (1. şık: kabul) | 13/24/37/46/51/57 | 24 · 35 (100% ulaştı) | 32 · 47 | 2 | 1.3 | 0.0/0.0/0.0 |
| 2 | + istek, eşikte yasa/bina önerir | 14/26/39/46/52/57 | 22 · 34 (100% ulaştı) | 30 · 44 | 3 | 1.4 | 0.0/0.0/0.0 |
| 2 | + istek, gündemde Hafif destekle | 14/25/35/46/53/56 | 24 · 36 (100% ulaştı) | 31 · 44 | 2 | 1.4 | 0.0/0.0/0.0 |
| 2 | + istek, 4 yılda bir bağış (+11) | 35/72/84/93/88/94 | 9 · 12 (100% ulaştı) | 12 · 16 | 0 | 1.3 | 0.0/0.0/15.0 |
| 3 | yalnız rütbe (istek/bağış/öneri yok) | 10/19/26/33/38/41 | 31 · 44 (100% ulaştı) | 42 · 56 | 16 | 1.4 | 0.0/0.0/0.0 |
| 3 | + saray istekleri (1. şık: kabul) | 23/43/57/66/74/77 | 14 · 19 (100% ulaştı) | 18 · 26 | 0 | 1.3 | 0.0/0.0/0.0 |
| 3 | + istek, eşikte yasa/bina önerir | 23/31/34/36/41/49 | 15 · 23 (100% ulaştı) | 29 · 47 | 5 | 1.4 | 7.5/0.0/0.0 |
| 3 | + istek, gündemde Hafif destekle | 17/22/25/36/40/40 | 23 · 39 (98% ulaştı) | 34 · 54 | 8 | 1.4 | 0.0/14.4/0.0 |
| 3 | + istek, 4 yılda bir bağış (+11) | 44/85/91/94/91/95 | 8 · 8 (100% ulaştı) | 9 · 12 | 0 | 1.3 | 0.0/0.0/15.0 |
| 4 | yalnız rütbe (istek/bağış/öneri yok) | 20/37/48/56/61/64 | 15 · 20 (100% ulaştı) | 20 · 28 | 0 | 1.4 | 0.0/0.0/0.0 |
| 4 | + saray istekleri (1. şık: kabul) | 32/57/74/84/87/89 | 10 · 13 (100% ulaştı) | 13 · 17 | 0 | 1.4 | 0.0/0.0/0.0 |
| 4 | + istek, eşikte yasa/bina önerir | 32/34/39/48/59/70 | 9 · 16 (100% ulaştı) | 17 · 35 | 0 | 1.3 | 8.8/0.0/0.0 |
| 4 | + istek, gündemde Hafif destekle | 27/41/47/59/63/64 | 9 · 20 (100% ulaştı) | 18 · 26 | 0 | 1.4 | 0.0/14.7/0.0 |
| 4 | + istek, 4 yılda bir bağış (+11) | 53/94/94/97/96/96 | 8 · 8 (100% ulaştı) | 8 · 9 | 0 | 1.3 | 0.0/0.0/15.0 |
| 5 | yalnız rütbe (istek/bağış/öneri yok) | 29/52/67/76/82/86 | 10 · 13 (100% ulaştı) | 13 · 19 | 0 | 1.3 | 0.0/0.0/0.0 |
| 5 | + saray istekleri (1. şık: kabul) | 42/70/88/92/93/93 | 8 · 10 (100% ulaştı) | 9 · 13 | 0 | 1.3 | 0.0/0.0/0.0 |
| 5 | + istek, eşikte yasa/bina önerir | 36/41/51/66/77/86 | 8 · 10 (100% ulaştı) | 14 · 23 | 0 | 1.3 | 9.4/0.0/0.0 |
| 5 | + istek, gündemde Hafif destekle | 36/53/63/75/80/81 | 8 · 14 (100% ulaştı) | 11 · 19 | 0 | 1.3 | 0.0/14.8/0.0 |
| 5 | + istek, 4 yılda bir bağış (+11) | 62/96/96/96/96/98 | 6 · 7 (100% ulaştı) | 8 · 8 | 0 | 1.3 | 0.0/0.0/15.0 |

### Sanayi Devrimi

| rütbe | davranış | nüfuz ort. y10/20/30/40/50/60 | ≥30 ilk yıl (medyan · %90) | ≥40 ilk yıl (medyan · %90) | hiç ≥40 (%) | kral değişimi/hayat | öneri/müdahale/bağış sayısı |
|---|---|---|---|---|---|---|---|
| 1 | yalnız rütbe (istek/bağış/öneri yok) | 0/0/0/0/0/0 | – (0% ulaştı) | – | 100 | 1.1 | 0.0/0.0/0.0 |
| 1 | + saray istekleri (1. şık: kabul) | 0/0/0/0/0/0 | – (0% ulaştı) | – | 100 | 1.2 | 0.0/0.0/0.0 |
| 1 | + istek, eşikte yasa/bina önerir | 0/0/0/0/0/0 | – (0% ulaştı) | – | 100 | 1.1 | 0.0/0.0/0.0 |
| 1 | + istek, gündemde Hafif destekle | 0/0/0/0/0/0 | – (0% ulaştı) | – | 100 | 1.1 | 0.0/0.0/0.0 |
| 1 | + istek, 4 yılda bir bağış (+11) | 15/34/41/57/59/71 | 16 · 28 (100% ulaştı) | 24 · 36 | 0 | 1.2 | 0.0/0.0/15.0 |
| 2 | yalnız rütbe (istek/bağış/öneri yok) | 1/1/1/1/1/1 | – (0% ulaştı) | – | 100 | 1.3 | 0.0/0.0/0.0 |
| 2 | + saray istekleri (1. şık: kabul) | 13/24/36/46/56/63 | 24 · 38 (100% ulaştı) | 31 · 47 | 2 | 1.3 | 0.0/0.0/0.0 |
| 2 | + istek, eşikte yasa/bina önerir | 14/25/36/48/57/64 | 24 · 36 (100% ulaştı) | 31 · 46 | 1 | 1.2 | 0.0/0.0/0.0 |
| 2 | + istek, gündemde Hafif destekle | 13/23/35/46/55/61 | 25 · 37 (99% ulaştı) | 33 · 45 | 2 | 1.4 | 0.0/0.0/0.0 |
| 2 | + istek, 4 yılda bir bağış (+11) | 33/68/83/93/93/98 | 9 · 12 (100% ulaştı) | 12 · 16 | 0 | 1.3 | 0.0/0.0/15.0 |
| 3 | yalnız rütbe (istek/bağış/öneri yok) | 10/18/25/34/43/47 | 32 · 46 (100% ulaştı) | 40 · 54 | 15 | 1.1 | 0.0/0.0/0.0 |
| 3 | + saray istekleri (1. şık: kabul) | 22/40/56/68/78/85 | 15 · 20 (100% ulaştı) | 19 · 26 | 0 | 1.2 | 0.0/0.0/0.0 |
| 3 | + istek, eşikte yasa/bina önerir | 22/30/32/37/44/53 | 17 · 23 (100% ulaştı) | 34 · 50 | 4 | 1.2 | 7.4/0.0/0.0 |
| 3 | + istek, gündemde Hafif destekle | 17/21/26/38/44/48 | 24 · 40 (99% ulaştı) | 33 · 52 | 11 | 1.2 | 0.0/14.2/0.0 |
| 3 | + istek, 4 yılda bir bağış (+11) | 43/80/89/96/96/99 | 8 · 9 (100% ulaştı) | 9 · 12 | 0 | 1.4 | 0.0/0.0/15.0 |
| 4 | yalnız rütbe (istek/bağış/öneri yok) | 19/35/47/57/67/71 | 15 · 23 (100% ulaştı) | 20 · 31 | 0 | 1.2 | 0.0/0.0/0.0 |
| 4 | + saray istekleri (1. şık: kabul) | 31/56/75/86/93/96 | 10 · 14 (100% ulaştı) | 14 · 18 | 0 | 1.3 | 0.0/0.0/0.0 |
| 4 | + istek, eşikte yasa/bina önerir | 30/34/39/49/62/75 | 10 · 17 (100% ulaştı) | 20 · 37 | 0 | 1.5 | 8.6/0.0/0.0 |
| 4 | + istek, gündemde Hafif destekle | 26/36/45/60/67/70 | 10 · 22 (100% ulaştı) | 20 · 33 | 0 | 1.3 | 0.0/14.9/0.0 |
| 4 | + istek, 4 yılda bir bağış (+11) | 51/89/94/97/97/99 | 8 · 8 (100% ulaştı) | 8 · 10 | 0 | 1.4 | 0.0/0.0/15.0 |
| 5 | yalnız rütbe (istek/bağış/öneri yok) | 28/50/66/77/87/93 | 10 · 14 (100% ulaştı) | 13 · 20 | 0 | 1.2 | 0.0/0.0/0.0 |
| 5 | + saray istekleri (1. şık: kabul) | 40/68/86/93/97/97 | 8 · 10 (100% ulaştı) | 10 · 14 | 0 | 1.3 | 0.0/0.0/0.0 |
| 5 | + istek, eşikte yasa/bina önerir | 35/40/52/69/85/92 | 9 · 11 (100% ulaştı) | 15 · 23 | 0 | 1.2 | 9.0/0.0/0.0 |
| 5 | + istek, gündemde Hafif destekle | 36/53/64/79/85/86 | 9 · 15 (100% ulaştı) | 10 · 20 | 0 | 1.2 | 0.0/14.9/0.0 |
| 5 | + istek, 4 yılda bir bağış (+11) | 61/94/96/99/98/100 | 6 · 7 (100% ulaştı) | 8 · 9 | 0 | 1.3 | 0.0/0.0/15.0 |

## v9 (2026-12) — bağış/istek yeni değerleriyle (N=100, OÇ+SD; `scripts/simulateSehir.ts nufuz 100`)
Değişiklik: bağış bekleme 2 yıl (sim: 2 yılda bir +11), istek kabul ödülü 13–18; yağcılık +7/hizmet +4 simde modellenmez. Para maliyeti modellenmez (tek fren oyundaki Kazanç-serisi çarpanı).

| rütbe | davranış | nüfuz ort. y10/20/30/40/50/60 | ≥40 ilk yıl (medyan · %90) |
|---|---|---|---|
| 3 | + saray istekleri | 22/41/57/66/70/77 (OÇ) · 21/37/54/65/75/81 (SD) | 18 · 27 / 20 · 26 |
| 3 | + 2 yılda bir bağış (+11) | 72/97/94/97/97/97 · 70/96/98/97/99/99 | 6 · 6 / 6 · 8 |
| 4 | + saray istekleri | 32/57/75/86/89/92 · 31/56/73/87/94/96 | 13 · 17 / 13 · 18 |
| 4 | + 2 yılda bir bağış (+11) | 80/98/99/96/97/98 · 80/96/99/99/99/100 | 6 · 6 / 6 · 7 |

Okuma: bağış 2 yılda bir yapılabilirse nüfuz 10. yılda 70–87'ye çıkıp ~97'de doyar (önceki 4 yıllık bekleme: ~43–61). Hedef yüzde konmadı; frenin para olduğu unutulmamalı.

## v11 (2026-12) — yasa/bina döngü süreleri (`scripts/simulateSehir.ts dongu 400`, pasif oyuncu, 80 yıl)
| | Orta Çağ | Sanayi Devrimi |
|---|---|---|
| yasa gündemi / hayat | 5,3 | 5,3 |
| yasa: başlangıçtan başlangıca (yıl) | 14,4 | 14,4 |
| yasa: oylamadan yeni gündeme (yıl) | 9,9 | 9,9 |
| yasa: gündem süresi (yıl) | 4,5 | 4,5 |
| yasa kabul oranı | %42,2 | %42,1 |
| bina tamamlanan / hayat | 3,0 | 3,0 |
| bina: başlangıçtan başlangıca (yıl) | 22,5 | 22,5 |
| bina: bitişten yeni projeye (yıl) | 6,0 | 6,0 |
| bina: proje süresi (yıl) | 16,5 | 16,5 |

Müdahale/öneri yok; olaylar sonuçları etkiler. Hedef konmadı.

## v12 (2026-12) — döngü süreleri yeni aralıklarla (`dongu 400`, pasif oyuncu, 80 yıl; her iki çağ aynı)
yasa gündemi/hayat 6,7 · yasa başlangıçtan başlangıca 12,0 yıl (bitişten sonra 6,5 + gündem 5,5) · kabul %43,7 · bina tamamlanan/hayat 3,3 · bina başlangıçtan başlangıca 20,5 yıl (bitişten sonra 5,5 + proje 14,9).

## v13 (2026-12) — bantlı geçme, yıllık dalgalanma, inşaat olayları (`dongu 600`, pasif oyuncu, 80 yıl)
| | Orta Çağ | Sanayi Devrimi |
|---|---|---|
| yasa kabul oranı (pasif) | %28,0 | %28,9 |
| yasa başına dalgalanma/neden | 3,4 | 3,4 |
| başlangıç desteği <40 | %25,1 | %25,3 |
| oylamada destek <40 | %38,8 | %39,6 |
| inşaat başına olay | 5,9 | 5,7 |
| yapım payı (yıl) | 11,0 | 11,0 |
| yasa başlangıçtan başlangıca (yıl) | 12,0 | 12,0 |
| bina başlangıçtan başlangıca (yıl) | 20,5 | 20,3 |
Hedef konmadı; kulis yapmayan oyuncuda yasa seyrek geçer, kulis bu farkı kapatır.

## v14 (2026-12) — rütbe nüfuzu 0,5 adım (`nufuz 150`; aşınma değişmedi)
Yalnız rütbe, nüfuz ort. y10/20/30/40/50/60 (Orta Çağ): rütbe 1 ≈1; rütbe 2 ≈1; rütbe 3 6/10/13/17/20/22; rütbe 4 10/19/26/34/39/42; rütbe 5 15/28/39/47/50/54. Saray istekleriyle: rütbe 3 17/32/45/56/61/66; rütbe 5 27/48/63/74/80/83. Sanayi Devrimi aynı yönde. Hedef konmadı.

## v19 — Bağış Kazanç eşikleri ölçümü (20/40/60/80/100/150/200/250/300/350/400, ×1,25, seri 3 yıl)
Kaynak: `simulateKapsamliHayat.ts` (bot, N=150/hücre = 1 200 ömür), `SIM_KAZANC_OUT` her turda ele kalan Kazanç'ı ve `enflasyonCarpani`'yı kaydeder; eşikler enflasyona bölünmüş Kazanç'la, gerçek seri kuralıyla (3 yıl üst üste) hesaplandı. **Bot bağış yapmaz; yalnız eşiklere ne zaman/ne kadar gelindiği ölçüldü.** Hedef konmadı.

| Çağ-Meslek | Kazanç (enf. bölünmüş) medyan / p90 | Ömürde en yüksek seviye medyan / p90 / max | Seviye ≥1 / ≥3 / ≥5 / ≥8 (% ömür) | Ort. seviye yaş 30 → 70 |
|---|---|---|---|---|
| OÇ-Asker | 8,6 / 107 | 1 / 10 / 11 | 52 / 32 / 24 / 14 | 0,06 → 1,95 |
| OÇ-Din Adamı | 37 / 80 | 3 / 5 / 6 | 92 / 56 / 18 / 0 | 0,98 → 1,66 |
| OÇ-Tüccar | 27 / 52 | 2 / 3 / 5 | 88 / 20 / 2 / 0 | 0,47 → 0,92 |
| OÇ-Zanaatkâr | 23 / 44 | 1 / 3 / 5 | 81 / 12 / 0 / 0 | 0,32 → 0,83 |
| SD-Asker | 5,4 / 67 | 0 / 5 / 11 | 45 / 22 / 14 / 4 | 0,03 → 0,66 |
| SD-Din Adamı | 27 / 52 | 2 / 3 / 5 | 87 / 15 / 0 / 0 | 0,71 → 0,58 |
| SD-Tüccar | 32 / 74 | 2 / 5 / 6 | 84 / 42 / 14 / 0 | 0,63 → 1,49 |
| SD-Zanaatkâr | 12 / 27 | 1 / 1 / 2 | 62 / 0 / 0 / 0 | 0,09 → 0,03 |

**Okuma:** sivil mesleklerde 3 yıl üst üste aşılan eşik sayısı çoğunlukla 1–3 (çarpan ×1,25–1,95), en iyi %10'da 5–6 (×3–3,8); 150 üstü 6 eşik (150…400) fiilen yalnız Asker'in sefer/ganimet yıllarında devreye giriyor (≥8. seviye: OÇ-Asker %14, SD-Asker %4, sivil %0). SD-Zanaatkâr Kazanç'ı düşük kalıyor (p90 27): çarpan hiç oluşmuyor. İlk 5 eşik (20…100) pratikte oyunun bütün bağış dinamiğini taşır.

## v21 — Bağış Kazanç eşikleri yeniden ölçüm (15/25/35/45/55/65/80 ×1,15 · 100/150/200 ×1,35; aynı 1 200 ömür kaydı)
Ömürde 3 yıl üst üste aşılan en yüksek eşik sayısı (medyan / p90 / max) ve ömürlerin yüzdesi (≥3 / ≥5 / ≥8 eşik):

| Çağ-Meslek | En yüksek seviye med / p90 / max | ≥3 | ≥5 | ≥8 |
|---|---|---|---|---|
| OÇ-Asker | 2 / 10 / 10 | 41 | 32 | 24 |
| OÇ-Din Adamı | 6 / 8 / 9 | 83 | 62 | 18 |
| OÇ-Tüccar | 4 / 6 / 8 | 69 | 27 | 2 |
| OÇ-Zanaatkâr | 3 / 6 / 8 | 50 | 14 | 0 |
| SD-Asker | 0 / 8 / 10 | 33 | 24 | 14 |
| SD-Din Adamı | 4 / 6 / 8 | 72 | 20 | 0 |
| SD-Tüccar | 4 / 8 / 9 | 71 | 48 | 14 |
| SD-Zanaatkâr | 1 / 3 / 4 | 18 | 0 | 0 |

Sivil meslekler artık eşik merdiveninin ortasında (medyan 3–6 eşik → ×1,5–2,3); 100–200 eşikleri (×1,35) yalnız Din Adamı, Sanayi Tüccar ve Asker'in en iyi ömürlerinde devreye giriyor. SD-Zanaatkâr Kazanç'ı düşük kaldığı için çarpan neredeyse hiç oluşmuyor. Bot bağış yapmaz; para/nüfuz dengesi ölçülmedi.

## v23 — Bota bağış davranışı eklendi ve ölçüldü (25/55 · 15…200 eşikleri · seri 3 yıl; N=150/hücre, 4 kol)
`simulateKapsamliHayat.ts` `SIM_BAGIS` ile botun kral bağışı davranışı: `yok` (taban çizgisi), `kucuk` (ödenebiliyorsa küçük kademe), `buyuk` (ödenebiliyorsa büyük, değilse küçük), `akilli` (nüfuz ≥45'te durur, yasa gündemi çarpanlı yılları ×1,5/×1,25 bekler). **Ödenebilirlik (tüm kollarda aynı):** tutar ≤ para × %20 ve para − tutar ≥ 1 yıllık yaşam+kira; bekleme 2 yıl. Bot nüfuzu kulis/öneriye harcamaz; yalnız biriktirir. Hedef konmadı, oyun sabiti değişmedi; Asker sonuçları sefer rastgeleliğiyle çok gürültülü (servet/ölüm farkları gürültü sınırında).

| Çağ-Meslek | Kol | Bağış/ömür (küçük/büyük/yarım) | Harcama (ömür Kazanç'ı %) | Nüfuz yaş 40/50/60 | ≥35 nüfuz % ömür | ≥45 % | Servet medyan | Ölüm med. |
|---|---|---|---|---|---|---|---|---|
| OÇ-Asker | yok | 0.0 (0.0/0.0/0.0) | 0 (%0.0) | 2/7/14 | %40 | %37 | 591 | 67 |
| OÇ-Asker | kucuk | 10.3 (10.3/0.0/2.2) | 812 (%8.7) | 4/14/29 | %58 | %57 | 1843 | 90 |
| OÇ-Asker | buyuk | 9.0 (5.2/3.9/1.8) | 1168 (%13.8) | 3/13/33 | %52 | %50 | 1315 | 83 |
| OÇ-Asker | akilli | 3.1 (2.6/0.5/0.7) | 179 (%2.2) | 3/12/27 | %51 | %50 | 1033 | 80 |
| OÇ-Din Adamı | yok | 0.0 (0.0/0.0/0.0) | 0 (%0.0) | 7/15/24 | %62 | %56 | 731 | 93 |
| OÇ-Din Adamı | kucuk | 3.5 (3.5/0.0/0.7) | 180 (%4.9) | 8/20/29 | %65 | %56 | 579 | 90 |
| OÇ-Din Adamı | buyuk | 3.3 (3.3/0.0/0.7) | 168 (%4.7) | 8/20/31 | %60 | %53 | 549 | 89 |
| OÇ-Din Adamı | akilli | 2.2 (2.2/0.0/0.4) | 97 (%2.7) | 7/18/28 | %58 | %53 | 517 | 90 |
| OÇ-Tüccar | yok | 0.0 (0.0/0.0/0.0) | 0 (%0.0) | 9/16/26 | %51 | %39 | 379 | 82 |
| OÇ-Tüccar | kucuk | 2.2 (2.2/0.0/0.5) | 108 (%4.6) | 9/20/30 | %53 | %48 | 370 | 81 |
| OÇ-Tüccar | buyuk | 2.3 (2.3/0.0/0.4) | 114 (%5.0) | 9/20/32 | %53 | %44 | 378 | 79 |
| OÇ-Tüccar | akilli | 1.4 (1.4/0.0/0.3) | 64 (%2.6) | 9/20/30 | %60 | %53 | 418 | 87 |
| OÇ-Zanaatkâr | yok | 0.0 (0.0/0.0/0.0) | 0 (%0.0) | 4/10/18 | %36 | %26 | 222 | 76 |
| OÇ-Zanaatkâr | kucuk | 1.9 (1.9/0.0/0.4) | 97 (%4.8) | 4/12/21 | %41 | %35 | 302 | 77 |
| OÇ-Zanaatkâr | buyuk | 1.4 (1.4/0.0/0.3) | 69 (%3.7) | 4/11/18 | %37 | %32 | 207 | 75 |
| OÇ-Zanaatkâr | akilli | 1.1 (1.1/0.0/0.2) | 48 (%2.3) | 5/13/22 | %44 | %35 | 299 | 78 |
| SD-Asker | yok | 0.0 (0.0/0.0/0.0) | 0 (%0.0) | 2/5/12 | %44 | %37 | 1166 | 76 |
| SD-Asker | kucuk | 7.1 (7.1/0.0/1.4) | 930 (%8.4) | 2/10/25 | %43 | %43 | 571 | 63 |
| SD-Asker | buyuk | 6.9 (4.5/2.3/1.3) | 1378 (%12.2) | 2/10/22 | %52 | %47 | 960 | 78 |
| SD-Asker | akilli | 2.4 (2.2/0.2/0.5) | 187 (%1.7) | 2/8/20 | %48 | %47 | 842 | 83 |
| SD-Din Adamı | yok | 0.0 (0.0/0.0/0.0) | 0 (%0.0) | 4/8/14 | %37 | %27 | 602 | 88 |
| SD-Din Adamı | kucuk | 1.8 (1.8/0.0/0.5) | 141 (%4.0) | 5/12/19 | %40 | %33 | 567 | 87 |
| SD-Din Adamı | buyuk | 1.8 (1.8/0.0/0.4) | 143 (%4.3) | 5/12/20 | %39 | %29 | 538 | 86 |
| SD-Din Adamı | akilli | 1.4 (1.4/0.0/0.3) | 88 (%2.3) | 5/12/20 | %42 | %35 | 664 | 89 |
| SD-Tüccar | yok | 0.0 (0.0/0.0/0.0) | 0 (%0.0) | 11/22/33 | %57 | %50 | 630 | 87 |
| SD-Tüccar | kucuk | 2.1 (2.1/0.0/0.6) | 201 (%4.6) | 10/21/30 | %65 | %55 | 771 | 87 |
| SD-Tüccar | buyuk | 2.0 (2.0/0.0/0.3) | 239 (%4.9) | 11/24/38 | %56 | %50 | 730 | 86 |
| SD-Tüccar | akilli | 1.0 (1.0/0.0/0.1) | 57 (%1.0) | 13/27/38 | %71 | %65 | 950 | 90 |
| SD-Zanaatkâr | yok | 0.0 (0.0/0.0/0.0) | 0 (%0.0) | 3/7/13 | %21 | %9 | 94 | 60 |
| SD-Zanaatkâr | kucuk | 0.1 (0.1/0.0/0.0) | 5 (%0.6) | 3/7/12 | %16 | %8 | 73 | 61 |
| SD-Zanaatkâr | buyuk | 0.2 (0.2/0.0/0.0) | 11 (%1.1) | 4/8/15 | %21 | %11 | 114 | 62 |
| SD-Zanaatkâr | akilli | 0.2 (0.2/0.0/0.0) | 11 (%1.0) | 4/9/17 | %25 | %15 | 89 | 64 |

**Okuma (yalnız ölçüm):**
- **Taban çizgisi zaten yüksek:** bağış yokken bile ömürlerin %21–62'si nüfuz 35'e (SD-Zanaatkâr %21 … OÇ-Din Adamı %62), %9–56'sı 45'e rütbe nüfuzu + saray istekleriyle çıkıyor. Bağış bunun üstüne yalnız ekliyor: sivil mesleklerde 60 yaşında nüfuz −3…+7 (kollar arası, gürültülü), ≥35 oranı −2…+14 puan (en çok `akilli` SD-Tüccar +14, OÇ-Tüccar +9); Asker'de 60 yaşında nüfuz +8…+19 ve ≥35 oranı OÇ +11…+18, SD −1…+8 puan.
- **Sivil bot nadir bağış yapıyor:** ömürde 1–4 bağış (Zanaatkâr SD'de 0,1–0,2: para yetmiyor); Asker 7–10. **Büyük kademe sivil için fiilen erişilemez** (`buyuk` kolunda sivilde büyük bağış 0; yalnız Asker ödüyor): %20 kuralı altında büyük bağış (55 × çarpan) paranın %20'sini aşıyor.
- **Maliyet:** `kucuk` ömür Kazanç'ının sivilde %0,6–5'ini (SD-Zanaatkâr en altta), Asker'de %8–9'unu harcıyor; `buyuk` Asker'de %12–14; `akilli` %1–3. Servet/ömür farkları gürültü sınırında (Asker servet medyanı kollar arasında 571…1843, aynı kolun p90'ı 6 000–11 000).
- **Azalan getiri:** `akilli` (bağış sayısı `kucuk`'un ~1/3'ü) Asker'de nüfuzu `kucuk`'a yakın tutuyor (OÇ-Asker 60 yaşında 27 / 29): nüfuz 50 üstünde kademeli aşınma (−2/−3) fazla bağışı eritiyor.
- **Bıkkınlık ters tepmesi hiç tetiklenmedi** (2 yıl bekleme ile yakın etkileşim sayacı 3'ü aşmıyor).
- **Kısıt:** bağış sıklığı botun nakit tutma davranışına (mülk/mağaza harcaması) ve %20 kuralına bağlı; insan oyuncu daha çok ya da daha az bağışlayabilir. Kulis/öneri harcaması ölçülmedi.

## v24 notu — kulis/baskı alt sınırı 25 / 35
Eşik 20'den 25 (Küçük) ve 35 (Büyük) oldu (bkz. §55.15 v24). v23 bağış ölçümünde ortalama nüfuz 50 yaşında 5–27, 60 yaşında 12–38 civarındaydı (Asker bağışla 20–33); yani 25/35 alt sınırı sivil mesleklerde çoğunlukla geç yaşta, Asker'de bağışla açılıyor. Bilgi amaçlı; ayrıca kulis/baskı kullanımını simüle eden bir ölçüm yapılmadı, hedef konmadı.

## v25 notu — öneri alt sınırı yasa 40 / bina 50
Öneri eşikleri 35/45'ten 40/50'ye çıktı (bkz. §55.15 v25); bedeller aynı. Yeniden ölçüm yapılmadı; v23 nüfuz dağılımına göre (60 yaşta ortalama 12–38) bina önerisi çoğu hayatta ancak yüksek rütbe ya da bağışla açılır — bilgi amaçlı.
