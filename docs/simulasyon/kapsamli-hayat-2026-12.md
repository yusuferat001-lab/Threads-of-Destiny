# Kapsamlı hayat simülasyonu — rapor (2026-12)

**Yöntem.** `server/scripts/simulateKapsamliHayat.ts`: gerçek `gameEngine` API'siyle (senaryoUret/secimUygula) "mantıklı oynayan" bir bot; 2 çağ × 4 meslek × 400 = **3200 ömür**, 0 hata. Bot: olay şıkkını başarı şansı ve sonuç etkilerinden beklenen değerle seçer (rütbe şartı için Asker/Tüccar'da şöhret, Din Adamı'nda ahlak ağırlığı); gelire göre konut/yemek (≤%18 / ≤%14, sağlık kaybettiren kademelerden kaçar); çalışan/subay alır; işletme/ordu yatırımı yapar (rezervli); mülk alır; sağlık düşünce şifa alır/kullanır; sık sık sosyalleşme mekânına gider; evlenir, düğün yapar, eşe zaman/hediye; vergi/bağış taleplerini öder; çatışma ve savaş kararlarını verir; yalnız gerçek nakit sıkışıklığında küçük kredi çeker. Gelir/gider kalemleri bütçe ekranı satırlarından (yıllık tahmin × yıl), olay/bakım/sızıntı kalemleri `nakitAkisi`'ndan, bot harcamaları ise her çağrının para farkından alınır; "sapma" = gerçek Δpara − kayıtlı toplam.

**Sınırlar.** Sonuçlar botun stratejisine bağlıdır (özellikle Asker: ordu yönetimi karmaşık; projenin kendi `simulateBirlik.ts` botu kariyer puanı/şöhreti yapay sürükler, bu bot sürüklemez, bu yüzden Asker rakamları ondan düşüktür). Mağaza lüks/sanat/binek kategorisi neredeyse hiç alınmadı (botun şartı: nakit ≥ 2,5× yıllık gelir ve fiyat ≤ %30 nakit). Sosyalleşme olayları (%26–34) botun mekân ziyaretlerinin doğrudan sonucudur, doğal dağılım değildir. Servet nominaldir (enflasyonlu).

## Başlıca bulgular

1. **Ölüm nedeni etiketi hatası** (`gameEngine.ts` ~2259–2261). Ekonomi adımında (sağlık 0) ölen karakterin nedeni koşulsuz "Borç ve yoksulluk içinde tükendi." yazılıyor. 711 "borç" ölümünün 482'sinde (%68) nakit ≥ 0. Gerçek neden çoğunlukla sağlık erimesi/savaş yarası.
2. **Asker erken ölüm.** Ortalama ölüm yaşı 38 (OC) / 37 (SD); %68 / %73'ü 40'tan önce ölür (Din Adamı %14–21, Tüccar %21–24, Zanaatkâr %24–37). Sağlık net −5,5/yıl (10'lar), −3,9 (20'ler), −3,6 (30'lar). Savaş/çatışma/görev sağlık bedeli sıfırlanınca 40 altı ölüm %72 → %48'e, ortalama yaş 37,5 → 44,7'ye çıkıyor: bedel tek başına açıklamıyor, yarısı baz erime (nemli baraka −4/yıl + düşük gelir).
3. **Asker "ya hep ya hiç".** 30'lar boyunca net ≈ 0/negatif, servet medyanı 0–20; 50+ yaşa ulaşan az sayıdaki (OC 53, SD 33 kişi) Asker patlıyor: SD'de 60'lar brüt gelir 1093 (Tüccar 587), 80'ler 2512 (Tüccar 927), 70'lerde servet medyanı 9914 (Tüccar 284). Gelirin %38–48'i çatışma ganimeti → yüksek varyans.
4. **Sanayi Zanaatkâr durağan.** Servet medyanı 50–59 yaşta 12; ömür sonu servetin %38'i negatif; 60 sonrası net negatif (−14/−50/−65); ortalama ölüm yaşı 48,5 (OC Zanaatkâr 56,8; SD Tüccar 61,9).
5. **Bütçe tahmini ≠ gerçekleşen (Tüccar/Zanaatkâr).** Olay/bakım hariç tahmini net: OC-Tüccar +29,0 → gerçekleşen ≈ +18; SD-Tüccar +35,0 → ≈ +14; sapma brüt gelirin −%3…−5'i, net kazancın ~%35–60'ı. Din Adamı −%1, Asker −%0…−4. CLAUDE.md "Kazanç = ele kalan" kuralı için kontrol gerekir (çürüme/ek gider gibi kalemler satır olarak görünmüyor olabilir; doğrulanmadı).
6. **Olay oranı sabit** (0,71–0,72/yıl tüm meslek/çağlarda; 10'larda 0,82, 85+ yaşta 0,5–0,6). Ömür başı olay ölüm yaşına göre: Asker 16–18, Zanaatkâr 24–30, Tüccar 33–34, Din Adamı 35–39.
7. **Meslek-özel olaylar az.** Meslek ana + yolları havuzları olayların yalnız %12–18'i (sosyalleşme hariç %17–25). "Meslek ana" dosyaları çok seyrek: `ortaCagAsker` 400 ömürde 132, `sanayiAsker` 188 (ömür başına 0,3–0,5; diğer mesleklerde 1,1–1,8).
8. **Yaşlılıkta çeşitlilik düşüyor.** 70+ yaşta olayların %32–42'si "sistem" havuzundan (vergi/otorite/gecikmiş takip/sağlık kritik).
9. **Olaylardan net para negatif** (olay gideri > geliri): −1…−10/yıl (SD-Asker −10,6, SD-Tüccar −8,5).
10. **Çocuk sayısı düşük.** Evli oranı %58–91 iken ömür başına çocuk 0,3 (Asker) – 1,1 (Din Adamı).
11. **Hiç çıkmayan olay dosyası yok.** En nadir: `komikOlumler` 96, `ortaCagAsker` 132, `sanayiAsker` 188, `hapis` 219 (3200 ömürde).

## Ek matrisler (yaş onluğuna göre)

### Brüt gelir / yıl
| | 10-19 | 20-29 | 30-39 | 40-49 | 50-59 | 60-69 | 70-79 | 80-89 | 90-99 |
|---|---|---|---|---|---|---|---|---|---|
| OC-Asker | 31 | 41 | 55 | 108 | 214 | 387 | 697 | 1438 | – |
| OC-Din Adamı | 57 | 84 | 121 | 161 | 195 | 234 | 284 | 358 | 458 |
| OC-Tüccar | 72 | 111 | 152 | 208 | 247 | 295 | 357 | 456 | 553 |
| OC-Zanaatkâr | 67 | 90 | 116 | 160 | 197 | 238 | 297 | 404 | 505 |
| SD-Asker | 30 | 44 | 91 | 230 | 587 | 1093 | 2027 | 2512 | – |
| SD-Din Adamı | 58 | 86 | 132 | 184 | 237 | 318 | 416 | 559 | 771 |
| SD-Tüccar | 76 | 122 | 200 | 325 | 426 | 587 | 788 | 927 | 1453 |
| SD-Zanaatkâr | 64 | 95 | 132 | 197 | 258 | 312 | 398 | 531 | – |

### Brüt gider / yıl (bot harcamaları dahil)
| | 10-19 | 20-29 | 30-39 | 40-49 | 50-59 | 60-69 | 70-79 | 80-89 | 90-99 |
|---|---|---|---|---|---|---|---|---|---|
| OC-Asker | 26 | 42 | 64 | 117 | 214 | 395 | 924 | 973 | – |
| OC-Din Adamı | 49 | 82 | 118 | 156 | 192 | 230 | 279 | 349 | 439 |
| OC-Tüccar | 72 | 107 | 146 | 197 | 235 | 279 | 335 | 422 | 500 |
| OC-Zanaatkâr | 65 | 87 | 113 | 153 | 189 | 227 | 281 | 380 | 467 |
| SD-Asker | 26 | 44 | 88 | 223 | 487 | 898 | 1618 | 2171 | – |
| SD-Din Adamı | 49 | 83 | 129 | 181 | 235 | 317 | 418 | 559 | 748 |
| SD-Tüccar | 75 | 117 | 194 | 313 | 414 | 573 | 786 | 1013 | 1440 |
| SD-Zanaatkâr | 63 | 91 | 129 | 192 | 255 | 326 | 448 | 596 | – |

### Net / yıl
| | 10-19 | 20-29 | 30-39 | 40-49 | 50-59 | 60-69 | 70-79 | 80-89 | 90-99 |
|---|---|---|---|---|---|---|---|---|---|
| OC-Asker | +4 | -1 | -9 | -10 | +0 | -7 | -227 | +465 | – |
| OC-Din Adamı | +8 | +2 | +3 | +5 | +3 | +4 | +6 | +8 | +19 |
| OC-Tüccar | +0 | +4 | +6 | +11 | +12 | +16 | +22 | +33 | +53 |
| OC-Zanaatkâr | +2 | +4 | +3 | +7 | +8 | +11 | +16 | +24 | +38 |
| SD-Asker | +4 | -0 | +3 | +7 | +99 | +194 | +408 | +341 | – |
| SD-Din Adamı | +9 | +3 | +3 | +4 | +3 | +1 | -2 | -1 | +24 |
| SD-Tüccar | +2 | +5 | +6 | +12 | +12 | +14 | +2 | -87 | +14 |
| SD-Zanaatkâr | +1 | +3 | +3 | +5 | +3 | -14 | -50 | -65 | – |

### Servet medyanı (onluk sonu, nakit + gayrimenkul)
| | 10-19 | 20-29 | 30-39 | 40-49 | 50-59 | 60-69 | 70-79 | 80-89 | 90-99 |
|---|---|---|---|---|---|---|---|---|---|
| OC-Asker | 38 | 19 | -8 | -28 | 12 | 240 | 1781 | 5474 | – |
| OC-Din Adamı | 62 | 91 | 127 | 213 | 252 | 328 | 397 | 491 | 627 |
| OC-Tüccar | 57 | 80 | 90 | 120 | 140 | 176 | 186 | 202 | 265 |
| OC-Zanaatkâr | 62 | 74 | 76 | 97 | 128 | 165 | 188 | 222 | 342 |
| SD-Asker | 37 | 22 | 18 | 51 | 714 | 2312 | 9914 | 12701 | – |
| SD-Din Adamı | 61 | 97 | 118 | 180 | 211 | 261 | 244 | 240 | 436 |
| SD-Tüccar | 53 | 92 | 141 | 221 | 242 | 277 | 284 | 202 | 625 |
| SD-Zanaatkâr | 56 | 58 | 52 | 54 | 12 | 52 | 18 | 38 | – |

### Olay / yıl
| | 10-19 | 20-29 | 30-39 | 40-49 | 50-59 | 60-69 | 70-79 | 80-89 | 90-99 |
|---|---|---|---|---|---|---|---|---|---|
| OC-Asker | 0.83 | 0.72 | 0.77 | 0.82 | 0.69 | 0.65 | 0.74 | 0.65 | – |
| OC-Din Adamı | 0.81 | 0.72 | 0.71 | 0.71 | 0.71 | 0.71 | 0.70 | 0.71 | 0.69 |
| OC-Tüccar | 0.82 | 0.71 | 0.71 | 0.71 | 0.71 | 0.71 | 0.71 | 0.66 | 0.58 |
| OC-Zanaatkâr | 0.81 | 0.71 | 0.71 | 0.72 | 0.71 | 0.70 | 0.71 | 0.68 | 0.57 |
| SD-Asker | 0.81 | 0.71 | 0.69 | 0.70 | 0.70 | 0.67 | 0.72 | 0.74 | – |
| SD-Din Adamı | 0.82 | 0.71 | 0.71 | 0.72 | 0.71 | 0.71 | 0.71 | 0.69 | 0.51 |
| SD-Tüccar | 0.80 | 0.72 | 0.70 | 0.70 | 0.70 | 0.71 | 0.73 | 0.71 | 0.61 |
| SD-Zanaatkâr | 0.82 | 0.71 | 0.71 | 0.72 | 0.71 | 0.71 | 0.70 | 0.55 | – |

### Onluğa ulaşan kişi (400 üzerinden)
| | 10-19 | 20-29 | 30-39 | 40-49 | 50-59 | 60-69 | 70-79 | 80-89 | 90-99 |
|---|---|---|---|---|---|---|---|---|---|
| OC-Asker | 400 | 394 | 364 | 127 | 53 | 21 | 11 | 7 | – |
| OC-Din Adamı | 400 | 394 | 385 | 346 | 310 | 246 | 224 | 188 | 98 |
| OC-Tüccar | 400 | 395 | 391 | 324 | 266 | 199 | 178 | 107 | 19 |
| OC-Zanaatkâr | 400 | 394 | 378 | 307 | 233 | 170 | 135 | 75 | 18 |
| SD-Asker | 400 | 393 | 344 | 116 | 33 | 19 | 16 | 15 | – |
| SD-Din Adamı | 400 | 390 | 377 | 315 | 273 | 213 | 189 | 178 | 49 |
| SD-Tüccar | 400 | 387 | 366 | 310 | 265 | 192 | 177 | 162 | 42 |
| SD-Zanaatkâr | 400 | 393 | 364 | 257 | 174 | 99 | 65 | 14 | – |


## Ek: tam çıktı

# GENEL ÖZET
Toplam ömür: 3200  hata: 0
| çağ-meslek | n | ort ölüm yaşı | medyan | <40 ölüm % | servet medyan | servet p90 | servet<0 % | evli % | çocuk ort | maks çalışan ort | mülk ort | mağaza alım ort | sosyal ort | skor medyan |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| OC-Asker | 400 | 38.4 | 36 | 68 | 0 | 66 | 50 | 65 | 0.3 | 1.6 | 0.1 | 1.3 | 4.6 | 21129 |
| OC-Din Adamı | 400 | 69.2 | 77 | 14 | 296 | 669 | 1 | 90 | 1.1 | 4.3 | 1.2 | 10.1 | 10.3 | 95986 |
| OC-Tüccar | 400 | 61.3 | 59 | 21 | 94 | 291 | 9 | 88 | 1.0 | 4.7 | 0.5 | 7.3 | 9.4 | 49052 |
| OC-Zanaatkâr | 400 | 56.8 | 55 | 24 | 59 | 236 | 14 | 83 | 0.9 | 3.8 | 0.4 | 6.3 | 8.8 | 35439 |
| SD-Asker | 400 | 37.3 | 34 | 73 | 12 | 252 | 38 | 58 | 0.4 | 1.7 | 0.3 | 2.0 | 5.5 | 21066 |
| SD-Din Adamı | 400 | 63.7 | 60 | 21 | 131 | 451 | 5 | 85 | 0.9 | 3.4 | 0.5 | 7.1 | 9.4 | 74713 |
| SD-Tüccar | 400 | 61.9 | 58 | 24 | 87 | 449 | 23 | 84 | 1.0 | 4.8 | 0.7 | 5.8 | 8.8 | 64511 |
| SD-Zanaatkâr | 400 | 48.5 | 45 | 37 | 17 | 84 | 38 | 80 | 0.8 | 3.3 | 0.1 | 3.2 | 7.6 | 27746 |

# ÖLÜM NEDENLERİ (ilk 6 kelime, %)
OC-Asker: borç/yoksulluk 47%, diğer 32%, savaş yarası 10%, sağlık/hastalık 5%, veba 2%, yaşlılık 2%
OC-Din Adamı: yaşlılık 48%, veba 26%, diğer 15%, borç/yoksulluk 6%, ayyaşlık 4%, sağlık/hastalık 1%
OC-Tüccar: yaşlılık 36%, diğer 24%, veba 19%, borç/yoksulluk 14%, ayyaşlık 3%, sağlık/hastalık 2%
OC-Zanaatkâr: yaşlılık 28%, diğer 27%, borç/yoksulluk 24%, veba 14%, ayyaşlık 4%, sağlık/hastalık 2%
SD-Asker: borç/yoksulluk 44%, diğer 35%, savaş yarası 12%, yaşlılık 4%, ayyaşlık 2%, veba 2%
SD-Din Adamı: yaşlılık 37%, veba 27%, diğer 23%, borç/yoksulluk 8%, ayyaşlık 4%, sağlık/hastalık 1%
SD-Tüccar: diğer 34%, yaşlılık 30%, veba 26%, borç/yoksulluk 6%, ayyaşlık 2%, sağlık/hastalık 1%
SD-Zanaatkâr: diğer 41%, borç/yoksulluk 28%, veba 14%, yaşlılık 10%, ayyaşlık 4%, sağlık/hastalık 2%

DİĞER ölüm nedeni örnekleri (ilk 25):
  70 Tüccar: Top mermisi yanına düştü; eski gücün dönmeyecek.
  59 Zanaatkâr: Top mermisi yanına düştü; eski gücün dönmeyecek.
  47 Din Adamı: Top mermisi yanına düştü; eski gücün dönmeyecek.
  17 Asker: Beden artık kaldırmıyor; her şey kırılgan.
  15 Asker: Zehir kana karıştı; dakikalar içinde kötüleşiyorsun.
  12 Asker: Bir türlü ayılmıyorsun; yanındakiler ağlamaya başladı.
  12 Asker: Ev bakımı yetmedi; hırıltı derinleşti.
  11 Asker: Nefesin daha da daraldı; bilincin bulanıyor.
  11 Asker: Müdahalen yetersiz kaldı; enfeksiyon hızla yayılıyor.
  11 Asker: Ağrı yayıldı; nefesin daralıyor.
  11 Asker: Aç mideye ansızın yüklenmek durumu kötüleştirdi.
  10 Asker: Şok derinleşti; bilincin bulanmaya başladı.
  10 Asker: Sayıklaman şiddetlendi; ateş kırılmıyor.
  10 Asker: Müdahalesiz kalmak riskli bahisti; durumun hızla kötüleşiyor.
  10 Tüccar: Gazi Yarası yüzünden hayatını kaybetti.
  10 Tüccar: Zehir kana karıştı; dakikalar içinde kötüleşiyorsun.
  10 Zanaatkâr: Müdahalen yetersiz kaldı; enfeksiyon hızla yayılıyor.
  10 Zanaatkâr: Kanama durmuyor; giderek halsizleşiyorsun.
  9 Asker: Saatler geçti, uyanmıyorsun; nefesin yüzeyselleşti.
  9 Asker: Kanama durmuyor; giderek halsizleşiyorsun.
  9 Din Adamı: Gazi Yarası yüzünden hayatını kaybetti.
  9 Tüccar: Ağrı yayıldı; nefesin daralıyor.
  9 Zanaatkâr: Müdahalesiz kalmak riskli bahisti; durumun hızla kötüleşiyor.
  9 Zanaatkâr: Ev bakımı yetmedi; hırıltı derinleşti.
  9 Zanaatkâr: Elini bırakmadı; o ilgi ilaç gibiydi, kendine geldin.

# ON YILLIK TABLOLAR (yıl başına ortalama; kişi-yıl üzerinden)

## OC-Asker  (n=400)
| yaş | kişi | gelir/yıl | gider/yıl | net/yıl | servet ort | servet med | gelir kaynağı % | gider kalemi % | mutab.% | borçlu yıl % |
|---|---|---|---|---|---|---|---|---|---|---|
| 10-19 | 400 | 31 | 26 | 4 | 49 | 38 | sold %43, gorev %35, catisma_ganimeti %15, olay_geliri %6 | yasam %18, er_masrafi %18, kisla %15, bot:isletme_yatirimi %12, erzak %10, techizat %7 | 1.2 | 0 |
| 20-29 | 394 | 41 | 42 | -1 | 33 | 19 | sold %39, catisma_ganimeti %34, gorev %17, bot:dugun %5 | bot:isletme_yatirimi %26, er_masrafi %14, yasam %12, kisla %11, erzak %7, maas %6 | -2.6 | 8 |
| 30-39 | 364 | 55 | 64 | -9 | -22 | -8 | sold %42, catisma_ganimeti %30, gorev %20, olay_geliri %4 | er_masrafi %20, kisla %13, bot:isletme_yatirimi %13, erzak %10, yasam %9, maas %9 | 3.4 | 40 |
| 40-49 | 127 | 108 | 117 | -10 | -105 | -28 | catisma_ganimeti %37, sold %33, gorev %24, yagma %4 | er_masrafi %22, kisla %12, erzak %11, techizat %9, bot:isletme_yatirimi %8, maas %8 | 2.1 | 63 |
| 50-59 | 53 | 214 | 214 | 0 | -106 | 12 | catisma_ganimeti %47, gorev %25, sold %22, yagma %3 | er_masrafi %18, kisla %12, bot:isletme_yatirimi %11, erzak %9, borc_faizi %9, techizat %8 | -3.5 | 46 |
| 60-69 | 21 | 387 | 395 | -7 | 6 | 240 | catisma_ganimeti %49, gorev %21, sold %18, yagma %5 | borc_faizi %17, er_masrafi %15, kisla %9, techizat %8, hazine %7, erzak %7 | -2.7 | 39 |
| 70-79 | 11 | 697 | 924 | -227 | -1044 | 1781 | catisma_ganimeti %43, gorev %21, sold %15, mulk %9 | borc_faizi %24, er_masrafi %10, techizat %8, kisla %6, bot:mulk_alimi %6, hazine %6 | 1.9 | 22 |
| 80-89 | 7 | 1438 | 973 | 465 | 3040 | 5474 | catisma_ganimeti %55, gorev %22, sold %10, mulk %8 | hazine %16, er_masrafi %15, techizat %11, bot:magaza_sanat %11, kisla %9, erzak %7 | 5.3 | 8 |

## OC-Din Adamı  (n=400)
| yaş | kişi | gelir/yıl | gider/yıl | net/yıl | servet ort | servet med | gelir kaynağı % | gider kalemi % | mutab.% | borçlu yıl % |
|---|---|---|---|---|---|---|---|---|---|---|
| 10-19 | 400 | 57 | 49 | 8 | 62 | 62 | bagis %63, faaliyet_gelir %34, olay_geliri %3, bot:sosyal_aksiyon %0 | yardim %24, vergi %14, bot:isletme_yatirimi %13, yasam %9, bina %9, maas %6 | 0.0 | 0 |
| 20-29 | 394 | 84 | 82 | 2 | 93 | 91 | bagis %57, faaliyet_gelir %39, bot:dugun %3, olay_geliri %2 | yardim %23, bot:isletme_yatirimi %18, vergi %12, bina %10, maas %9, yasam %6 | 1.0 | 0 |
| 30-39 | 385 | 121 | 118 | 3 | 138 | 127 | bagis %58, faaliyet_gelir %40, mulk %0, olay_geliri %0 | yardim %24, vergi %12, bot:isletme_yatirimi %10, bina %9, maas %9, kira %5 | -0.5 | 0 |
| 40-49 | 346 | 161 | 156 | 5 | 220 | 213 | bagis %57, faaliyet_gelir %41, mulk %1, olay_geliri %0 | yardim %24, vergi %12, maas %11, bina %9, bot:isletme_yatirimi %6, kira %6 | -0.7 | 0 |
| 50-59 | 310 | 195 | 192 | 3 | 265 | 252 | bagis %54, faaliyet_gelir %43, mulk %3, olay_geliri %0 | yardim %23, vergi %12, maas %12, bina %9, bot:magaza_sifa %7, kira %6 | -1.7 | 0 |
| 60-69 | 246 | 234 | 230 | 4 | 334 | 328 | bagis %56, faaliyet_gelir %41, mulk %3, olay_geliri %0 | yardim %22, maas %13, vergi %12, bina %9, bot:magaza_sifa %8, kira %7 | -0.7 | 0 |
| 70-79 | 224 | 284 | 279 | 6 | 405 | 397 | bagis %56, faaliyet_gelir %40, mulk %3, olay_geliri %0 | yardim %20, maas %13, vergi %12, bina %8, kira %8, bot:magaza_sifa %8 | -1.0 | 0 |
| 80-89 | 188 | 358 | 349 | 8 | 516 | 491 | bagis %53, faaliyet_gelir %42, mulk %4, olay_geliri %0 | yardim %20, vergi %13, maas %12, kira %9, bina %8, yasam %8 | -1.2 | 0 |
| 90-99 | 98 | 458 | 439 | 19 | 697 | 627 | bagis %50, faaliyet_gelir %45, mulk %5, olay_geliri %0 | yardim %19, vergi %13, maas %12, kira %10, yasam %9, bina %8 | -1.8 | 0 |

## OC-Tüccar  (n=400)
| yaş | kişi | gelir/yıl | gider/yıl | net/yıl | servet ort | servet med | gelir kaynağı % | gider kalemi % | mutab.% | borçlu yıl % |
|---|---|---|---|---|---|---|---|---|---|---|
| 10-19 | 400 | 72 | 72 | 0 | 57 | 57 | satis %97, olay_geliri %3, bot:kredi_cekimi %0, mulk %0 | alim %48, bot:isletme_yatirimi %15, vergi %8, depo %8, yasam %6, maas %5 | 8.4 | 0 |
| 20-29 | 395 | 111 | 107 | 4 | 82 | 80 | satis %95, bot:dugun %2, olay_geliri %2, bot:kredi_cekimi %0 | alim %47, bot:isletme_yatirimi %10, vergi %9, maas %8, depo %8, yasam %5 | -1.4 | 1 |
| 30-39 | 391 | 152 | 146 | 6 | 101 | 90 | satis %98, olay_geliri %1, bot:kredi_cekimi %0, mulk %0 | alim %47, maas %10, vergi %10, depo %7, yasam %4, bot:isletme_yatirimi %4 | -3.8 | 3 |
| 40-49 | 324 | 208 | 197 | 11 | 138 | 120 | satis %98, olay_geliri %1, mulk %1, bot:kredi_cekimi %0 | alim %47, maas %11, vergi %10, depo %7, kira %4, yasam %4 | -4.9 | 2 |
| 50-59 | 266 | 247 | 235 | 12 | 155 | 140 | satis %98, mulk %1, bot:kredi_cekimi %1, olay_geliri %0 | alim %47, maas %12, vergi %10, depo %7, kira %4, aidat %4 | -5.4 | 3 |
| 60-69 | 199 | 295 | 279 | 16 | 176 | 176 | satis %98, mulk %1, bot:kredi_cekimi %1, olay_geliri %1 | alim %47, maas %12, vergi %10, depo %6, kira %5, aidat %4 | -5.8 | 2 |
| 70-79 | 178 | 357 | 335 | 22 | 165 | 186 | satis %97, mulk %1, bot:kredi_cekimi %1, olay_geliri %0 | alim %48, maas %12, vergi %10, depo %6, kira %6, yasam %5 | -7.1 | 4 |
| 80-89 | 107 | 456 | 422 | 33 | 222 | 202 | satis %97, mulk %2, bot:kredi_cekimi %1, olay_geliri %0 | alim %48, maas %11, vergi %10, kira %7, yasam %6, depo %6 | -7.4 | 4 |
| 90-99 | 19 | 553 | 500 | 53 | 286 | 265 | satis %97, mulk %2, bot:kredi_cekimi %1, olay_geliri %0 | alim %49, vergi %11, maas %10, kira %8, yasam %7, depo %5 | -9.3 | 0 |

## OC-Zanaatkâr  (n=400)
| yaş | kişi | gelir/yıl | gider/yıl | net/yıl | servet ort | servet med | gelir kaynağı % | gider kalemi % | mutab.% | borçlu yıl % |
|---|---|---|---|---|---|---|---|---|---|---|
| 10-19 | 400 | 67 | 65 | 2 | 61 | 62 | satis %96, olay_geliri %4, bot:sosyal_aksiyon %0, mulk %0 | alim %45, bot:isletme_yatirimi %15, vergi %9, yasam %7, depo %7, maas %6 | 8.8 | 0 |
| 20-29 | 394 | 90 | 87 | 4 | 74 | 74 | satis %95, bot:dugun %3, olay_geliri %2, bot:sosyal_aksiyon %0 | alim %44, vergi %10, depo %9, maas %9, bot:isletme_yatirimi %9, yasam %6 | -3.1 | 3 |
| 30-39 | 378 | 116 | 113 | 3 | 83 | 76 | satis %98, olay_geliri %1, mulk %0, bot:dugun %0 | alim %45, maas %10, vergi %10, depo %8, yasam %5, kira %4 | -3.2 | 6 |
| 40-49 | 307 | 160 | 153 | 7 | 111 | 97 | satis %98, olay_geliri %1, mulk %1, bot:kredi_cekimi %0 | alim %45, maas %11, vergi %10, depo %8, yasam %4, kira %4 | -4.2 | 4 |
| 50-59 | 233 | 197 | 189 | 8 | 132 | 128 | satis %98, mulk %1, olay_geliri %1, bot:kredi_cekimi %0 | alim %46, maas %13, vergi %10, depo %7, kira %5, bot:magaza_sifa %4 | -4.8 | 3 |
| 60-69 | 170 | 238 | 227 | 11 | 168 | 165 | satis %98, mulk %1, olay_geliri %1, bot:kredi_cekimi %0 | alim %46, maas %13, vergi %10, depo %7, kira %5, bot:magaza_sifa %4 | -4.3 | 4 |
| 70-79 | 135 | 297 | 281 | 16 | 191 | 188 | satis %98, mulk %1, olay_geliri %0, bot:kredi_cekimi %0 | alim %47, maas %13, vergi %10, depo %6, kira %6, yasam %5 | -5.8 | 3 |
| 80-89 | 75 | 404 | 380 | 24 | 254 | 222 | satis %97, mulk %2, bot:kredi_cekimi %0, olay_geliri %0 | alim %46, maas %11, vergi %11, kira %8, yasam %6, depo %6 | -5.3 | 1 |
| 90-99 | 18 | 505 | 467 | 38 | 360 | 342 | satis %97, mulk %3, bot:kredi_cekimi %0, olay_geliri %0 | alim %48, maas %10, vergi %10, kira %8, yasam %7, depo %6 | -6.1 | 0 |

## SD-Asker  (n=400)
| yaş | kişi | gelir/yıl | gider/yıl | net/yıl | servet ort | servet med | gelir kaynağı % | gider kalemi % | mutab.% | borçlu yıl % |
|---|---|---|---|---|---|---|---|---|---|---|
| 10-19 | 400 | 30 | 26 | 4 | 49 | 37 | sold %44, gorev %36, catisma_ganimeti %13, olay_geliri %7 | yasam %18, er_masrafi %18, kisla %16, bot:isletme_yatirimi %11, erzak %10, techizat %7 | 3.8 | 0 |
| 20-29 | 393 | 44 | 44 | -0 | 41 | 22 | sold %39, catisma_ganimeti %35, gorev %18, bot:dugun %4 | bot:isletme_yatirimi %24, er_masrafi %14, yasam %13, kisla %12, erzak %7, kira %6 | -1.8 | 10 |
| 30-39 | 344 | 91 | 88 | 3 | 40 | 18 | catisma_ganimeti %41, sold %30, gorev %25, yagma %3 | bot:isletme_yatirimi %19, er_masrafi %17, kisla %12, yasam %9, maas %9, erzak %9 | -3.4 | 26 |
| 40-49 | 116 | 230 | 223 | 7 | 209 | 51 | catisma_ganimeti %47, gorev %26, sold %22, yagma %4 | er_masrafi %18, bot:isletme_yatirimi %18, kisla %12, erzak %9, maas %7, techizat %7 | 1.4 | 24 |
| 50-59 | 33 | 587 | 487 | 99 | 1249 | 714 | catisma_ganimeti %57, gorev %22, sold %13, mulk %4 | er_masrafi %16, kisla %10, hazine %9, techizat %9, bot:isletme_yatirimi %8, erzak %8 | -6.1 | 14 |
| 60-69 | 19 | 1093 | 898 | 194 | 3173 | 2312 | catisma_ganimeti %55, gorev %21, sold %12, mulk %7 | er_masrafi %15, hazine %11, techizat %10, kisla %9, bot:mulk_alimi %7, erzak %7 | -9.9 | 11 |
| 70-79 | 16 | 2027 | 1618 | 408 | 9552 | 9914 | catisma_ganimeti %56, gorev %21, sold %10, mulk %7 | er_masrafi %14, hazine %13, techizat %10, kisla %9, bot:magaza_sanat %8, erzak %7 | 1.4 | 6 |
| 80-89 | 15 | 2512 | 2171 | 341 | 13414 | 12701 | catisma_ganimeti %45, gorev %25, sold %12, mulk %9 | er_masrafi %16, techizat %12, hazine %10, kisla %9, bot:magaza_sanat %8, zenginlik_sizintisi %8 | -6.1 | 5 |

## SD-Din Adamı  (n=400)
| yaş | kişi | gelir/yıl | gider/yıl | net/yıl | servet ort | servet med | gelir kaynağı % | gider kalemi % | mutab.% | borçlu yıl % |
|---|---|---|---|---|---|---|---|---|---|---|
| 10-19 | 400 | 58 | 49 | 9 | 63 | 61 | bagis %62, faaliyet_gelir %34, olay_geliri %4, bot:sosyal_aksiyon %0 | yardim %24, vergi %14, bot:isletme_yatirimi %13, yasam %10, bina %9, maas %6 | 0.0 | 0 |
| 20-29 | 390 | 86 | 83 | 3 | 99 | 97 | bagis %57, faaliyet_gelir %39, bot:dugun %3, olay_geliri %1 | yardim %24, bot:isletme_yatirimi %15, vergi %12, bina %10, maas %9, yasam %7 | 0.8 | 0 |
| 30-39 | 377 | 132 | 129 | 3 | 135 | 118 | bagis %58, faaliyet_gelir %40, olay_geliri %0, bot:dugun %0 | yardim %23, vergi %12, maas %10, bina %9, bot:isletme_yatirimi %8, kira %6 | -0.4 | 0 |
| 40-49 | 315 | 184 | 181 | 4 | 202 | 180 | bagis %57, faaliyet_gelir %41, mulk %1, olay_geliri %0 | yardim %24, vergi %12, maas %11, bina %9, kira %7, yasam %6 | -0.5 | 0 |
| 50-59 | 273 | 237 | 235 | 3 | 230 | 211 | bagis %55, faaliyet_gelir %43, mulk %1, olay_geliri %0 | yardim %23, maas %12, vergi %12, bina %9, kira %9, yasam %7 | -1.4 | 0 |
| 60-69 | 213 | 318 | 317 | 1 | 262 | 261 | bagis %57, faaliyet_gelir %41, mulk %1, bot:kredi_cekimi %0 | yardim %22, maas %13, vergi %12, kira %11, yasam %9, bina %9 | -0.3 | 0 |
| 70-79 | 189 | 416 | 418 | -2 | 254 | 244 | bagis %56, faaliyet_gelir %42, mulk %1, bot:kredi_cekimi %0 | yardim %21, maas %14, kira %14, vergi %12, yasam %12, bina %8 | -0.4 | 4 |
| 80-89 | 178 | 559 | 559 | -1 | 279 | 240 | bagis %52, faaliyet_gelir %46, mulk %2, bot:kredi_cekimi %1 | yardim %21, kira %15, maas %13, yasam %13, vergi %12, bina %8 | -0.0 | 15 |
| 90-99 | 49 | 771 | 748 | 24 | 533 | 436 | bagis %49, faaliyet_gelir %48, mulk %2, olay_geliri %0 | yardim %20, kira %14, maas %14, yasam %14, vergi %13, bina %8 | -1.1 | 12 |

## SD-Tüccar  (n=400)
| yaş | kişi | gelir/yıl | gider/yıl | net/yıl | servet ort | servet med | gelir kaynağı % | gider kalemi % | mutab.% | borçlu yıl % |
|---|---|---|---|---|---|---|---|---|---|---|
| 10-19 | 400 | 76 | 75 | 2 | 55 | 53 | satis %96, olay_geliri %4, bot:kredi_cekimi %0, bot:sosyal_aksiyon %0 | alim %46, bot:isletme_yatirimi %15, vergi %9, depo %7, yasam %6, maas %6 | 6.7 | 0 |
| 20-29 | 387 | 122 | 117 | 5 | 98 | 92 | satis %96, bot:dugun %2, olay_geliri %2, bot:sosyal_aksiyon %0 | alim %45, vergi %10, bot:isletme_yatirimi %10, maas %9, depo %8, yasam %5 | -1.1 | 1 |
| 30-39 | 366 | 200 | 194 | 6 | 151 | 141 | satis %98, olay_geliri %1, bot:kredi_cekimi %0, mulk %0 | alim %45, maas %11, vergi %10, depo %7, kira %4, bot:isletme_yatirimi %4 | -1.8 | 3 |
| 40-49 | 310 | 325 | 313 | 12 | 237 | 221 | satis %98, mulk %1, bot:kredi_cekimi %1, olay_geliri %0 | alim %44, maas %11, vergi %10, depo %6, kira %6, yasam %5 | -2.9 | 3 |
| 50-59 | 265 | 426 | 414 | 12 | 254 | 242 | satis %98, mulk %1, bot:kredi_cekimi %1, olay_geliri %0 | alim %44, maas %11, vergi %10, kira %7, depo %6, yasam %6 | -3.9 | 5 |
| 60-69 | 192 | 587 | 573 | 14 | 299 | 277 | satis %98, mulk %1, bot:kredi_cekimi %1, olay_geliri %0 | alim %45, maas %11, vergi %10, kira %7, yasam %7, depo %5 | -2.7 | 5 |
| 70-79 | 177 | 788 | 786 | 2 | 51 | 284 | satis %98, mulk %1, bot:kredi_cekimi %1, olay_geliri %0 | alim %45, maas %10, vergi %10, kira %8, yasam %7, depo %5 | -4.2 | 17 |
| 80-89 | 162 | 927 | 1013 | -87 | -982 | 202 | satis %98, mulk %2, bot:kredi_cekimi %0, olay_geliri %0 | alim %41, maas %10, vergi %9, kira %8, yasam %8, borc_faizi %6 | -5.4 | 33 |
| 90-99 | 42 | 1453 | 1440 | 14 | 294 | 625 | satis %96, mulk %3, bot:kredi_cekimi %1, olay_geliri %0 | alim %45, vergi %9, maas %9, kira %7, yasam %7, depo %5 | -3.4 | 14 |

## SD-Zanaatkâr  (n=400)
| yaş | kişi | gelir/yıl | gider/yıl | net/yıl | servet ort | servet med | gelir kaynağı % | gider kalemi % | mutab.% | borçlu yıl % |
|---|---|---|---|---|---|---|---|---|---|---|
| 10-19 | 400 | 64 | 63 | 1 | 58 | 56 | satis %96, olay_geliri %4, bot:sosyal_aksiyon %0 | alim %48, bot:isletme_yatirimi %13, vergi %8, yasam %7, depo %7, maas %6 | 10.2 | 0 |
| 20-29 | 393 | 95 | 91 | 3 | 58 | 58 | satis %95, bot:dugun %3, olay_geliri %2, bot:kredi_cekimi %0 | alim %48, maas %9, vergi %9, depo %8, bot:isletme_yatirimi %6, yasam %6 | -3.4 | 4 |
| 30-39 | 364 | 132 | 129 | 3 | 52 | 52 | satis %99, olay_geliri %1, bot:kredi_cekimi %0, bot:dugun %0 | alim %50, maas %10, vergi %9, depo %8, yasam %5, kira %4 | -3.6 | 11 |
| 40-49 | 257 | 197 | 192 | 5 | 64 | 54 | satis %99, olay_geliri %1, bot:kredi_cekimi %0, mulk %0 | alim %50, maas %11, vergi %9, depo %7, yasam %5, kira %4 | -3.1 | 10 |
| 50-59 | 174 | 258 | 255 | 3 | 16 | 12 | satis %99, bot:kredi_cekimi %1, olay_geliri %0, mulk %0 | alim %50, maas %12, vergi %9, depo %7, kira %6, yasam %5 | -4.1 | 22 |
| 60-69 | 99 | 312 | 326 | -14 | -146 | 52 | satis %99, bot:kredi_cekimi %1, olay_geliri %0, mulk %0 | alim %48, maas %13, vergi %8, depo %7, kira %6, yasam %5 | -1.6 | 28 |
| 70-79 | 65 | 398 | 448 | -50 | -715 | 18 | satis %99, bot:kredi_cekimi %0, olay_geliri %0, mulk %0 | alim %46, maas %12, borc_faizi %8, vergi %8, kira %7, depo %6 | -3.2 | 29 |
| 80-89 | 14 | 531 | 596 | -65 | -410 | 38 | satis %99, mulk %0, olay_geliri %0 | alim %47, maas %12, kira %9, vergi %7, depo %6, yasam %6 | -1.7 | 38 |

# ÖMÜR BOYU TOPLAM PAYLAR (her çağ-meslek)

OC-Asker: ort. ömür başı toplam gelir 1740, gider 1818; yıllık gelir 73
  GELİR: catisma_ganimeti %38, sold %31, gorev %22, yagma %3, olay_geliri %2, mulk %2, bot:dugun %1, kale %1, ganimet_gorev %0, bot:sosyal_aksiyon %0
  GİDER: er_masrafi %17, bot:isletme_yatirimi %13, kisla %11, erzak %8, yasam %8, techizat %8, borc_faizi %6, maas %6, kira %5, hazine %4, bot:magaza_sifa %2, bot:mulk_alimi %2, olay_gideri %1, bot:magaza_sanat %1

OC-Din Adamı: ort. ömür başı toplam gelir 9750, gider 9503; yıllık gelir 179
  GELİR: bagis %56, faaliyet_gelir %41, mulk %2, olay_geliri %0, bot:dugun %0, bot:kredi_cekimi %0, bot:sosyal_aksiyon %0
  GİDER: yardim %22, vergi %12, maas %11, bina %9, kira %7, yasam %6, bot:magaza_sifa %6, bot:isletme_yatirimi %5, ayin %5, faaliyet %4, aidat %3, bot:es_hediye %2, bot:mulk_alimi %1, bot:otorite_talebi %1

OC-Tüccar: ort. ömür başı toplam gelir 9488, gider 9012; yıllık gelir 204
  GELİR: satis %97, mulk %1, olay_geliri %1, bot:kredi_cekimi %1, bot:dugun %0, bot:sosyal_aksiyon %0
  GİDER: alim %47, maas %11, vergi %10, depo %7, kira %4, yasam %4, aidat %4, bot:magaza_sifa %3, bot:isletme_yatirimi %3, bot:otorite_talebi %1, bot:es_hediye %1, olay_gideri %1, kredi %1, bot:sosyal_aksiyon %0

OC-Zanaatkâr: ort. ömür başı toplam gelir 6568, gider 6286; yıllık gelir 156
  GELİR: satis %97, olay_geliri %1, mulk %1, bot:dugun %0, bot:kredi_cekimi %0, bot:sosyal_aksiyon %0
  GİDER: alim %46, maas %11, vergi %10, depo %7, yasam %5, kira %5, bot:magaza_sifa %4, aidat %3, bot:isletme_yatirimi %3, bot:es_hediye %1, olay_gideri %1, bot:otorite_talebi %1, bot:sosyal_aksiyon %1, bot:sosyal_mekan %1

SD-Asker: ort. ömür başı toplam gelir 4186, gider 3626; yıllık gelir 184
  GELİR: catisma_ganimeti %48, gorev %23, sold %18, mulk %4, yagma %4, kale %1, bot:dugun %0, olay_geliri %0, ganimet_gorev %0, bot:sosyal_aksiyon %0
  GİDER: er_masrafi %16, kisla %10, bot:isletme_yatirimi %10, techizat %9, hazine %8, erzak %8, yasam %6, maas %5, kira %5, bot:mulk_alimi %4, bot:magaza_sanat %3, bot:magaza_sifa %3, zenginlik_sizintisi %3, envanter_bakim %2

SD-Din Adamı: ort. ömür başı toplam gelir 10716, gider 10593; yıllık gelir 219
  GELİR: bagis %56, faaliyet_gelir %42, mulk %1, olay_geliri %0, bot:dugun %0, bot:kredi_cekimi %0, bot:sosyal_aksiyon %0
  GİDER: yardim %22, maas %12, vergi %12, kira %10, yasam %9, bina %9, ayin %5, faaliyet %4, bot:magaza_sifa %3, aidat %3, bot:isletme_yatirimi %3, bot:es_hediye %2, olay_gideri %1, bot:aile_talebi %1

SD-Tüccar: ort. ömür başı toplam gelir 17604, gider 17543; yıllık gelir 372
  GELİR: satis %98, mulk %1, bot:kredi_cekimi %1, olay_geliri %0, bot:dugun %0, bot:sosyal_aksiyon %0
  GİDER: alim %44, maas %10, vergi %10, kira %7, yasam %6, depo %6, aidat %4, bot:magaza_sifa %2, borc %2, bot:isletme_yatirimi %2, borc_faizi %1, bot:otorite_talebi %1, bot:es_hediye %1, kredi %1

SD-Zanaatkâr: ort. ömür başı toplam gelir 5461, gider 5457; yıllık gelir 161
  GELİR: satis %98, olay_geliri %1, bot:dugun %1, bot:kredi_cekimi %0, mulk %0, bot:sosyal_aksiyon %0
  GİDER: alim %49, maas %11, vergi %9, depo %8, yasam %5, kira %5, aidat %3, bot:isletme_yatirimi %2, bot:magaza_sifa %2, borc_faizi %1, bot:es_hediye %1, olay_gideri %1, borc %1, bot:sosyal_mekan %1

# ÖLÜM YAŞI DAĞILIMI
OC-Asker: 10s:2% 20s:10% 30s:58% 40s:18% 50s:8% 60s:2% 70s:1% 80s:2% 90s:0%
OC-Din Adamı: 10s:2% 20s:2% 30s:10% 40s:9% 50s:17% 60s:5% 70s:10% 80s:24% 90s:22%
OC-Tüccar: 10s:1% 20s:1% 30s:18% 40s:13% 50s:17% 60s:5% 70s:18% 80s:22% 90s:4%
OC-Zanaatkâr: 10s:2% 20s:4% 30s:19% 40s:18% 50s:17% 60s:8% 70s:17% 80s:14% 90s:4%
SD-Asker: 10s:2% 20s:14% 30s:56% 40s:19% 50s:3% 60s:1% 70s:0% 80s:3% 90s:1%
SD-Din Adamı: 10s:3% 20s:3% 30s:16% 40s:11% 50s:16% 60s:4% 70s:3% 80s:35% 90s:9%
SD-Tüccar: 10s:3% 20s:6% 30s:16% 40s:10% 50s:18% 60s:3% 70s:4% 80s:32% 90s:8%
SD-Zanaatkâr: 10s:2% 20s:8% 30s:28% 40s:20% 50s:18% 60s:8% 70s:13% 80s:3% 90s:0%

# OLAY KAYNAKLARI — ömür başına ortalama olay (dosya bazında, çağ-meslek)

OC-Asker: toplam 18.0 olay/ömür (0.76/yıl)
  dosya: sosyallesme 4.6, yolculuk 3.7, ortaCagAskerYollari 2.8, genel 1.4, saglikKritik 1.0, evlilikVeAile 1.0, hizip 0.7, esyaVeGizem 0.5, ortaCagAsker 0.3, gecikmisTakip 0.3, evcilHayvanKarga 0.2, kureselOlaylar 0.2, evcilHayvanKopek 0.2, evcilHayvanSahin 0.2, evcilHayvanKedi 0.2, evcilHayvanAt 0.1
  GRUP: Sosyalleşme mekânı 4.6 (%26), Dünya/bölge/yolculuk/veba 4.0 (%22), Meslek yolları 2.8 (%16), Genel/komik/gizem 2.0 (%11), Sistem (vergi/otorite/geç takip/sağlık/yatkınlık/mülk) 1.4 (%8), Aile/evlilik/ilişki 1.1 (%6), Evcil hayvan 1.0 (%5), Hizip 0.7 (%4), Meslek ana 0.3 (%2), Hapis/aranma 0.1 (%1)
  KATEGORİ: sosyal 7.0, savas 6.4, saglik 1.8, siyaset 1.4, ticaret 0.8, din 0.6, zanaat 0.0

OC-Din Adamı: toplam 39.0 olay/ömür (0.72/yıl)
  dosya: sosyallesme 10.3, ortaCagDinAdamiYollari 5.0, genel 3.3, otoriteOlaylari 2.7, hizip 2.2, gecikmisTakip 1.9, ortaCagDinAdami 1.8, evlilikVeAile 1.7, komikGaripOlaylar 1.2, saglikKritik 1.1, yolculuk 0.9, kureselOlaylar 0.9, mulkOlaylari 0.7, bolgeselOrtaCag 0.6, esyaVeGizem 0.6, evcilHayvanKedi 0.5
  GRUP: Sosyalleşme mekânı 10.3 (%27), Sistem (vergi/otorite/geç takip/sağlık/yatkınlık/mülk) 6.5 (%17), Genel/komik/gizem 5.1 (%13), Meslek yolları 5.0 (%13), Dünya/bölge/yolculuk/veba 2.9 (%7), Evcil hayvan 2.6 (%7), Aile/evlilik/ilişki 2.3 (%6), Hizip 2.2 (%6), Meslek ana 1.8 (%5), Hapis/aranma 0.2 (%1)
  KATEGORİ: sosyal 15.0, din 14.0, siyaset 3.7, saglik 3.6, ticaret 2.1, savas 0.5, zanaat 0.1

OC-Tüccar: toplam 33.5 olay/ömür (0.72/yıl)
  dosya: sosyallesme 9.5, ortaCagTuccarYollari 2.6, genel 2.6, hizip 2.1, ortaCagTuccar 1.8, gecikmisTakip 1.7, evlilikVeAile 1.7, saglikKritik 1.2, komikGaripOlaylar 1.1, yolculuk 0.9, kureselOlaylar 0.8, vergiOlaylari 0.8, otoriteOlaylari 0.7, esyaVeGizem 0.7, bolgeselOrtaCag 0.6, meslekYatkinlikOlaylari 0.6
  GRUP: Sosyalleşme mekânı 9.5 (%28), Sistem (vergi/otorite/geç takip/sağlık/yatkınlık/mülk) 5.2 (%16), Genel/komik/gizem 4.5 (%13), Dünya/bölge/yolculuk/veba 2.9 (%9), Meslek yolları 2.6 (%8), Aile/evlilik/ilişki 2.4 (%7), Evcil hayvan 2.2 (%7), Hizip 2.1 (%6), Meslek ana 1.8 (%5), Hapis/aranma 0.3 (%1)
  KATEGORİ: ticaret 12.8, sosyal 12.4, siyaset 4.1, saglik 3.2, din 0.5, savas 0.3, zanaat 0.1

OC-Zanaatkâr: toplam 30.2 olay/ömür (0.72/yıl)
  dosya: sosyallesme 8.9, ortaCagZanaatkarYollari 2.5, genel 2.1, gecikmisTakip 1.8, hizipZanaatkar 1.7, ortaCagZanaatkar 1.6, evlilikVeAile 1.6, saglikKritik 1.3, komikGaripOlaylar 1.1, esyaVeGizem 0.8, vergiOlaylari 0.8, kureselOlaylar 0.7, otoriteOlaylari 0.6, bolgeselOrtaCag 0.6, evcilHayvanKarga 0.5, vebaHastaligi 0.4
  GRUP: Sosyalleşme mekânı 8.9 (%29), Sistem (vergi/otorite/geç takip/sağlık/yatkınlık/mülk) 4.7 (%16), Genel/komik/gizem 4.2 (%14), Meslek yolları 2.5 (%8), Aile/evlilik/ilişki 2.2 (%7), Evcil hayvan 2.0 (%7), Hizip 1.9 (%6), Dünya/bölge/yolculuk/veba 1.8 (%6), Meslek ana 1.6 (%5), Hapis/aranma 0.3 (%1)
  KATEGORİ: sosyal 13.4, zanaat 7.7, saglik 3.2, siyaset 3.0, ticaret 1.9, din 0.6, savas 0.4

SD-Asker: toplam 16.4 olay/ömür (0.72/yıl)
  dosya: sosyallesme 5.5, sanayiAskerYollari 1.9, genel 1.5, saglikKritik 1.3, evlilikVeAile 1.0, esyaVeGizem 0.8, hizip 0.7, yolculuk 0.6, gecikmisTakip 0.5, sanayiAsker 0.5, komikGaripOlaylar 0.2, kureselOlaylar 0.2, evcilHayvanKarga 0.2, evcilHayvanKopek 0.2, mulkOlaylari 0.2, evcilHayvanKedi 0.2
  GRUP: Sosyalleşme mekânı 5.5 (%34), Genel/komik/gizem 2.5 (%16), Sistem (vergi/otorite/geç takip/sağlık/yatkınlık/mülk) 2.0 (%12), Meslek yolları 1.9 (%12), Aile/evlilik/ilişki 1.1 (%7), Dünya/bölge/yolculuk/veba 1.1 (%6), Evcil hayvan 0.9 (%6), Hizip 0.7 (%4), Meslek ana 0.5 (%3), Hapis/aranma 0.2 (%1)
  KATEGORİ: sosyal 7.5, savas 3.9, saglik 1.9, siyaset 1.5, ticaret 1.4, zanaat 0.1, din 0.1

SD-Din Adamı: toplam 35.1 olay/ömür (0.72/yıl)
  dosya: sosyallesme 9.4, genel 3.4, otoriteOlaylari 2.7, sanayiDinAdamiYollari 2.4, hizip 2.0, gecikmisTakip 1.8, sanayiDinAdami 1.7, evlilikVeAile 1.6, komikGaripOlaylar 1.1, saglikKritik 1.1, esyaVeGizem 1.0, kureselOlaylar 0.9, yolculuk 0.8, bolgeselSanayi 0.6, vebaHastaligi 0.6, evcilHayvanKarga 0.5
  GRUP: Sosyalleşme mekânı 9.4 (%27), Sistem (vergi/otorite/geç takip/sağlık/yatkınlık/mülk) 6.0 (%17), Genel/komik/gizem 5.7 (%16), Dünya/bölge/yolculuk/veba 2.9 (%8), Meslek yolları 2.4 (%7), Evcil hayvan 2.4 (%7), Aile/evlilik/ilişki 2.2 (%6), Hizip 2.0 (%6), Meslek ana 1.7 (%5), Hapis/aranma 0.3 (%1)
  KATEGORİ: sosyal 13.6, din 11.8, siyaset 4.1, saglik 3.2, ticaret 1.7, zanaat 0.4, savas 0.3

SD-Tüccar: toplam 33.8 olay/ömür (0.72/yıl)
  dosya: sosyallesme 8.9, genel 3.4, sanayiTuccarYollari 2.5, hizip 2.1, gecikmisTakip 1.8, sanayiTuccar 1.7, evlilikVeAile 1.7, komikGaripOlaylar 1.1, saglikKritik 1.0, esyaVeGizem 1.0, yolculuk 0.9, kureselOlaylar 0.8, otoriteOlaylari 0.8, vergiOlaylari 0.8, bolgeselSanayi 0.6, evcilHayvanKarga 0.5
  GRUP: Sosyalleşme mekânı 8.9 (%26), Genel/komik/gizem 5.7 (%17), Sistem (vergi/otorite/geç takip/sağlık/yatkınlık/mülk) 5.2 (%15), Dünya/bölge/yolculuk/veba 2.8 (%8), Meslek yolları 2.5 (%7), Aile/evlilik/ilişki 2.4 (%7), Evcil hayvan 2.3 (%7), Hizip 2.1 (%6), Meslek ana 1.7 (%5), Hapis/aranma 0.3 (%1)
  KATEGORİ: ticaret 12.6, sosyal 12.5, siyaset 4.7, saglik 3.0, zanaat 0.4, din 0.3, savas 0.3

SD-Zanaatkâr: toplam 24.5 olay/ömür (0.72/yıl)
  dosya: sosyallesme 7.7, sanayiZanaatkarYollari 2.1, genel 1.8, evlilikVeAile 1.4, hizipZanaatkar 1.3, saglikKritik 1.3, gecikmisTakip 1.1, sanayiZanaatkar 1.1, esyaVeGizem 0.9, komikGaripOlaylar 0.7, kureselOlaylar 0.7, vergiOlaylari 0.5, bolgeselSanayi 0.5, otoriteOlaylari 0.4, evcilHayvanKedi 0.4, vebaHastaligi 0.4
  GRUP: Sosyalleşme mekânı 7.7 (%31), Genel/komik/gizem 3.6 (%15), Sistem (vergi/otorite/geç takip/sağlık/yatkınlık/mülk) 3.3 (%14), Meslek yolları 2.1 (%8), Aile/evlilik/ilişki 1.7 (%7), Evcil hayvan 1.7 (%7), Dünya/bölge/yolculuk/veba 1.5 (%6), Hizip 1.4 (%6), Meslek ana 1.1 (%4), Hapis/aranma 0.4 (%1)
  KATEGORİ: sosyal 11.0, zanaat 6.0, saglik 2.8, siyaset 2.7, ticaret 1.5, savas 0.2, din 0.2

# OLAY GRUPLARI — onluk başına ortalama olay/yıl (tüm ömürler)

OC-Asker
  10s: 0.83/yıl — Sosyalleşme 48%, Genel/komik/gizem 25%, Meslek 8%, Meslek 7%, Hapis/aranma 5%
  20s: 0.72/yıl — Meslek 33%, Sosyalleşme 31%, Genel/komik/gizem 15%, Aile/evlilik/ilişki 11%, Hizip 6%
  30s: 0.77/yıl — Dünya/bölge/yolculuk/veba 56%, Sosyalleşme 15%, Evcil 13%, Sistem 10%, Aile/evlilik/ilişki 2%
  40s: 0.82/yıl — Dünya/bölge/yolculuk/veba 47%, Sistem 12%, Evcil 12%, Hizip 9%, Sosyalleşme 8%
  50s: 0.69/yıl — Meslek 24%, Dünya/bölge/yolculuk/veba 17%, Sistem 15%, Sosyalleşme 15%, Genel/komik/gizem 11%
  60s: 0.65/yıl — Sistem 19%, Hizip 18%, Meslek 15%, Sosyalleşme 14%, Genel/komik/gizem 13%
  70s: 0.74/yıl — Sistem 39%, Sosyalleşme 17%, Meslek 12%, Genel/komik/gizem 12%, Aile/evlilik/ilişki 11%
  80s: 0.65/yıl — Sistem 42%, Sosyalleşme 27%, Genel/komik/gizem 12%, Meslek 8%, Aile/evlilik/ilişki 4%

OC-Din Adamı
  10s: 0.81/yıl — Sosyalleşme 44%, Genel/komik/gizem 24%, Meslek 10%, Meslek 6%, Hapis/aranma 6%
  20s: 0.72/yıl — Meslek 32%, Sosyalleşme 28%, Genel/komik/gizem 17%, Aile/evlilik/ilişki 13%, Hizip 7%
  30s: 0.71/yıl — Sosyalleşme 27%, Evcil 20%, Dünya/bölge/yolculuk/veba 19%, Meslek 12%, Sistem 7%
  40s: 0.71/yıl — Sosyalleşme 25%, Evcil 20%, Sistem 14%, Hizip 13%, Genel/komik/gizem 7%
  50s: 0.71/yıl — Sosyalleşme 22%, Sistem 21%, Dünya/bölge/yolculuk/veba 18%, Genel/komik/gizem 15%, Meslek 13%
  60s: 0.71/yıl — Sosyalleşme 24%, Genel/komik/gizem 16%, Sistem 15%, Hizip 14%, Meslek 13%
  70s: 0.70/yıl — Sistem 32%, Sosyalleşme 24%, Genel/komik/gizem 20%, Meslek 11%, Aile/evlilik/ilişki 8%
  80s: 0.71/yıl — Sistem 53%, Sosyalleşme 23%, Genel/komik/gizem 9%, Aile/evlilik/ilişki 8%, Meslek 7%
  90s: 0.69/yıl — Sistem 68%, Sosyalleşme 25%, Genel/komik/gizem 4%, Meslek 1%, Aile/evlilik/ilişki 1%

OC-Tüccar
  10s: 0.82/yıl — Sosyalleşme 46%, Genel/komik/gizem 22%, Meslek 9%, Hapis/aranma 6%, Meslek 6%
  20s: 0.71/yıl — Sosyalleşme 35%, Meslek 22%, Genel/komik/gizem 18%, Aile/evlilik/ilişki 13%, Hizip 7%
  30s: 0.71/yıl — Sosyalleşme 27%, Dünya/bölge/yolculuk/veba 20%, Evcil 19%, Sistem 12%, Genel/komik/gizem 8%
  40s: 0.71/yıl — Sosyalleşme 24%, Evcil 18%, Sistem 13%, Hizip 13%, Meslek 12%
  50s: 0.71/yıl — Sistem 29%, Sosyalleşme 23%, Dünya/bölge/yolculuk/veba 19%, Genel/komik/gizem 13%, Aile/evlilik/ilişki 6%
  60s: 0.71/yıl — Sosyalleşme 23%, Sistem 23%, Hizip 14%, Genel/komik/gizem 13%, Meslek 13%
  70s: 0.71/yıl — Sistem 34%, Sosyalleşme 22%, Genel/komik/gizem 16%, Aile/evlilik/ilişki 13%, Meslek 11%
  80s: 0.66/yıl — Sistem 32%, Sosyalleşme 23%, Genel/komik/gizem 23%, Aile/evlilik/ilişki 8%, Meslek 5%
  90s: 0.58/yıl — Sistem 35%, Sosyalleşme 26%, Genel/komik/gizem 26%, Hizip 6%, Meslek 3%

OC-Zanaatkâr
  10s: 0.81/yıl — Sosyalleşme 46%, Genel/komik/gizem 24%, Meslek 9%, Hapis/aranma 5%, Meslek 5%
  20s: 0.71/yıl — Sosyalleşme 34%, Meslek 22%, Genel/komik/gizem 19%, Aile/evlilik/ilişki 13%, Hizip 6%
  30s: 0.71/yıl — Sosyalleşme 29%, Evcil 19%, Sistem 19%, Genel/komik/gizem 10%, Meslek 8%
  40s: 0.72/yıl — Sosyalleşme 25%, Evcil 16%, Sistem 14%, Hizip 11%, Meslek 10%
  50s: 0.71/yıl — Sistem 23%, Sosyalleşme 23%, Dünya/bölge/yolculuk/veba 21%, Genel/komik/gizem 11%, Aile/evlilik/ilişki 9%
  60s: 0.70/yıl — Sistem 27%, Sosyalleşme 24%, Hizip 14%, Genel/komik/gizem 13%, Meslek 12%
  70s: 0.71/yıl — Sistem 33%, Sosyalleşme 24%, Genel/komik/gizem 14%, Aile/evlilik/ilişki 12%, Meslek 9%
  80s: 0.68/yıl — Sistem 31%, Sosyalleşme 24%, Genel/komik/gizem 23%, Hapis/aranma 7%, Aile/evlilik/ilişki 7%
  90s: 0.57/yıl — Sistem 34%, Genel/komik/gizem 28%, Sosyalleşme 21%, Aile/evlilik/ilişki 10%, Meslek 3%

SD-Asker
  10s: 0.81/yıl — Sosyalleşme 49%, Genel/komik/gizem 26%, Meslek 7%, Hapis/aranma 5%, Meslek 5%
  20s: 0.71/yıl — Sosyalleşme 36%, Meslek 22%, Genel/komik/gizem 19%, Aile/evlilik/ilişki 11%, Sistem 6%
  30s: 0.69/yıl — Sosyalleşme 26%, Sistem 20%, Dünya/bölge/yolculuk/veba 18%, Evcil 17%, Genel/komik/gizem 6%
  40s: 0.70/yıl — Sosyalleşme 24%, Evcil 17%, Sistem 17%, Hizip 9%, Meslek 9%
  50s: 0.70/yıl — Sistem 26%, Sosyalleşme 24%, Dünya/bölge/yolculuk/veba 19%, Genel/komik/gizem 10%, Meslek 8%
  60s: 0.67/yıl — Sistem 23%, Sosyalleşme 22%, Genel/komik/gizem 18%, Hizip 16%, Meslek 10%
  70s: 0.72/yıl — Sistem 38%, Sosyalleşme 21%, Genel/komik/gizem 16%, Aile/evlilik/ilişki 14%, Meslek 11%
  80s: 0.74/yıl — Sistem 24%, Genel/komik/gizem 22%, Sosyalleşme 20%, Hapis/aranma 15%, Aile/evlilik/ilişki 9%

SD-Din Adamı
  10s: 0.82/yıl — Sosyalleşme 44%, Genel/komik/gizem 28%, Meslek 10%, Hapis/aranma 5%, Sistem 4%
  20s: 0.71/yıl — Sosyalleşme 32%, Genel/komik/gizem 26%, Aile/evlilik/ilişki 14%, Meslek 13%, Hizip 7%
  30s: 0.71/yıl — Sosyalleşme 26%, Evcil 21%, Dünya/bölge/yolculuk/veba 19%, Sistem 8%, Genel/komik/gizem 8%
  40s: 0.72/yıl — Sosyalleşme 24%, Evcil 18%, Sistem 13%, Hizip 12%, Meslek 9%
  50s: 0.71/yıl — Sosyalleşme 22%, Dünya/bölge/yolculuk/veba 21%, Sistem 20%, Genel/komik/gizem 16%, Meslek 7%
  60s: 0.71/yıl — Sosyalleşme 23%, Sistem 20%, Genel/komik/gizem 20%, Hizip 14%, Meslek 12%
  70s: 0.71/yıl — Sistem 38%, Sosyalleşme 23%, Genel/komik/gizem 20%, Meslek 9%, Aile/evlilik/ilişki 9%
  80s: 0.69/yıl — Sistem 62%, Sosyalleşme 21%, Genel/komik/gizem 8%, Aile/evlilik/ilişki 6%, Meslek 3%
  90s: 0.51/yıl — Sistem 80%, Sosyalleşme 18%, Genel/komik/gizem 2%

SD-Tüccar
  10s: 0.80/yıl — Sosyalleşme 46%, Genel/komik/gizem 29%, Meslek 8%, Sistem 5%, Hapis/aranma 4%
  20s: 0.72/yıl — Sosyalleşme 33%, Genel/komik/gizem 23%, Meslek 19%, Aile/evlilik/ilişki 13%, Hizip 6%
  30s: 0.70/yıl — Sosyalleşme 25%, Evcil 20%, Dünya/bölge/yolculuk/veba 19%, Sistem 9%, Genel/komik/gizem 9%
  40s: 0.70/yıl — Sosyalleşme 22%, Evcil 19%, Sistem 14%, Hizip 13%, Meslek 10%
  50s: 0.70/yıl — Sistem 26%, Dünya/bölge/yolculuk/veba 22%, Sosyalleşme 21%, Genel/komik/gizem 14%, Meslek 6%
  60s: 0.71/yıl — Sosyalleşme 23%, Sistem 20%, Genel/komik/gizem 17%, Hizip 14%, Meslek 13%
  70s: 0.73/yıl — Sistem 30%, Genel/komik/gizem 21%, Sosyalleşme 20%, Aile/evlilik/ilişki 14%, Meslek 11%
  80s: 0.71/yıl — Sistem 37%, Genel/komik/gizem 24%, Sosyalleşme 17%, Aile/evlilik/ilişki 9%, Meslek 5%
  90s: 0.61/yıl — Sistem 34%, Genel/komik/gizem 25%, Sosyalleşme 21%, Hizip 8%, Hapis/aranma 4%

SD-Zanaatkâr
  10s: 0.82/yıl — Sosyalleşme 47%, Genel/komik/gizem 26%, Meslek 7%, Hapis/aranma 5%, Meslek 5%
  20s: 0.71/yıl — Sosyalleşme 39%, Genel/komik/gizem 22%, Meslek 13%, Aile/evlilik/ilişki 12%, Sistem 5%
  30s: 0.71/yıl — Sosyalleşme 30%, Evcil 18%, Sistem 15%, Meslek 8%, Genel/komik/gizem 8%
  40s: 0.72/yıl — Sosyalleşme 26%, Sistem 17%, Evcil 17%, Hizip 10%, Meslek 7%
  50s: 0.71/yıl — Dünya/bölge/yolculuk/veba 24%, Sistem 21%, Sosyalleşme 20%, Genel/komik/gizem 10%, Aile/evlilik/ilişki 7%
  60s: 0.71/yıl — Sistem 27%, Sosyalleşme 19%, Hizip 14%, Meslek 14%, Genel/komik/gizem 13%
  70s: 0.70/yıl — Sistem 35%, Sosyalleşme 19%, Genel/komik/gizem 16%, Aile/evlilik/ilişki 13%, Meslek 7%
  80s: 0.55/yıl — Sistem 39%, Genel/komik/gizem 17%, Aile/evlilik/ilişki 13%, Sosyalleşme 9%, Meslek 9%

# TÜM DOSYALAR TOPLAM (3200 ömür) 
sosyallesme 25888, genel 7798, evlilikVeAile 4652, gecikmisTakip 4348, hizip 4072, saglikKritik 3706, otoriteOlaylari 3150, yolculuk 3109, komikGaripOlaylar 2684, esyaVeGizem 2465, kureselOlaylar 2089, ortaCagDinAdamiYollari 1993, evcilHayvanKarga 1343, vebaHastaligi 1217, hizipZanaatkar 1208, evcilHayvanKedi 1193, evcilHayvanKopek 1131, ortaCagAskerYollari 1120, vergiOlaylari 1098, evcilHayvanAt 1050, ortaCagTuccarYollari 1050, ortaCagZanaatkarYollari 1014, evcilHayvanSahin 1002, sanayiTuccarYollari 989, sanayiDinAdamiYollari 970, iliskiler 909, mulkOlaylari 842, sanayiZanaatkarYollari 830, bolgeselOrtaCag 786, sanayiAskerYollari 756, bolgeselSanayi 728, ortaCagDinAdami 709, aranmaSeviyesi 703, ortaCagTuccar 703, sanayiTuccar 691, sanayiDinAdami 683, ortaCagZanaatkar 654, meslekYatkinlikOlaylari 576, aile 555, sanayiZanaatkar 429, buyuluOlaylar 307, evcilHayvan 305, hapis 219, sanayiAsker 188, ortaCagAsker 132, komikOlumler 96

# BOT EYLEM SAYAÇLARI (ömür başına ort.)
OC-Asker: isletme_yatirimi 5.3, sosyal_mekan 4.6, sosyal_mekan_ziyaret 4.6, catisma_karari 4.6, es_zaman 3.8, konut_tasinma 3.3, sosyal_aksiyon 3.3, calisan_alimi 1.9, evlilik_teklif 1.2, magaza_sifa 1.2, envanter_kullan 1.2, es_hediye 1.0, otorite_talebi 0.9, dugun 0.7, mulk_alimi 0.1, aile_talebi 0.1, magaza_sanat 0.1, magaza_luks 0.0, magaza_binek 0.0
OC-Din Adamı: isletme_yatirimi 14.4, sosyal_aksiyon 14.1, es_zaman 12.8, es_hediye 11.6, sosyal_mekan 10.3, sosyal_mekan_ziyaret 10.3, magaza_sifa 9.7, envanter_kullan 9.2, konut_tasinma 7.0, calisan_alimi 5.1, otorite_talebi 3.3, evlilik_teklif 1.8, aile_talebi 1.8, mulk_alimi 1.2, dugun 1.0, magaza_luks 0.3, kredi_cekimi_adet 0.2, magaza_binek 0.1, magaza_sanat 0.0
OC-Tüccar: es_zaman 10.9, sosyal_aksiyon 10.7, isletme_yatirimi 9.5, sosyal_mekan 9.4, sosyal_mekan_ziyaret 9.4, es_hediye 7.8, magaza_sifa 7.3, konut_tasinma 6.9, envanter_kullan 6.8, calisan_alimi 5.3, otorite_talebi 3.1, evlilik_teklif 1.8, aile_talebi 1.4, kredi_cekimi_adet 0.9, dugun 0.9, mulk_alimi 0.5, magaza_luks 0.0
OC-Zanaatkâr: es_zaman 9.8, sosyal_aksiyon 9.7, sosyal_mekan 8.8, sosyal_mekan_ziyaret 8.8, isletme_yatirimi 7.5, es_hediye 6.5, magaza_sifa 6.2, envanter_kullan 5.9, konut_tasinma 5.1, calisan_alimi 4.7, otorite_talebi 2.2, evlilik_teklif 1.6, aile_talebi 1.2, dugun 0.9, mulk_alimi 0.4, kredi_cekimi_adet 0.3, magaza_luks 0.0
SD-Asker: isletme_yatirimi 5.6, sosyal_mekan 5.5, sosyal_mekan_ziyaret 5.5, catisma_karari 5.1, es_zaman 3.7, konut_tasinma 3.7, sosyal_aksiyon 3.7, calisan_alimi 2.1, magaza_sifa 1.7, envanter_kullan 1.7, es_hediye 1.5, evlilik_teklif 1.2, otorite_talebi 1.0, dugun 0.6, mulk_alimi 0.3, aile_talebi 0.3, magaza_sanat 0.2, magaza_luks 0.1, magaza_binek 0.0
SD-Din Adamı: es_zaman 11.6, isletme_yatirimi 11.2, sosyal_aksiyon 10.9, es_hediye 10.4, sosyal_mekan 9.4, sosyal_mekan_ziyaret 9.4, magaza_sifa 7.0, envanter_kullan 6.6, konut_tasinma 6.6, calisan_alimi 4.1, otorite_talebi 2.6, evlilik_teklif 1.8, aile_talebi 1.5, dugun 0.9, mulk_alimi 0.5, kredi_cekimi_adet 0.4, magaza_luks 0.0
SD-Tüccar: es_zaman 11.4, sosyal_aksiyon 9.8, isletme_yatirimi 9.5, es_hediye 9.2, sosyal_mekan 8.8, sosyal_mekan_ziyaret 8.8, konut_tasinma 6.2, magaza_sifa 5.7, calisan_alimi 5.4, envanter_kullan 5.3, otorite_talebi 3.3, evlilik_teklif 1.7, aile_talebi 1.5, kredi_cekimi_adet 1.2, dugun 0.9, mulk_alimi 0.7, magaza_luks 0.0, magaza_binek 0.0, magaza_sanat 0.0
SD-Zanaatkâr: es_zaman 8.2, sosyal_mekan 7.6, sosyal_mekan_ziyaret 7.6, sosyal_aksiyon 5.9, isletme_yatirimi 5.6, konut_tasinma 4.8, es_hediye 4.5, calisan_alimi 3.9, magaza_sifa 3.2, envanter_kullan 3.1, otorite_talebi 1.7, evlilik_teklif 1.6, aile_talebi 0.9, dugun 0.8, kredi_cekimi_adet 0.4, mulk_alimi 0.1, magaza_luks 0.0


# ===== SAĞLIK VE ETİKET KONTROLÜ =====
# SAĞLIK: onluk başına yıllık sağlık değişimi (bot / olay / yıl-hattı) ve onluk sonu sağlık ort.

OC-Asker
  10s: bot -0.17/yıl · olay -0.87/yıl · yıl-hattı -4.43/yıl · net -5.47 · onluk sonu sağlık ort 73
  20s: bot -0.73/yıl · olay -0.24/yıl · yıl-hattı -2.90/yıl · net -3.87 · onluk sonu sağlık ort 35
  30s: bot -0.44/yıl · olay -0.40/yıl · yıl-hattı -2.77/yıl · net -3.61 · onluk sonu sağlık ort 10
  40s: bot -0.52/yıl · olay -0.48/yıl · yıl-hattı -1.29/yıl · net -2.29 · onluk sonu sağlık ort 13
  50s: bot -0.39/yıl · olay -0.39/yıl · yıl-hattı -1.80/yıl · net -2.57 · onluk sonu sağlık ort 12
  60s: bot +0.24/yıl · olay -0.58/yıl · yıl-hattı -1.74/yıl · net -2.08 · onluk sonu sağlık ort 13
  70s: bot +1.45/yıl · olay +0.43/yıl · yıl-hattı -2.56/yıl · net -0.69 · onluk sonu sağlık ort 16
  80s: bot +1.60/yıl · olay +0.60/yıl · yıl-hattı -6.10/yıl · net -3.90 · onluk sonu sağlık ort 0

OC-Din Adamı
  10s: bot +0.03/yıl · olay -1.21/yıl · yıl-hattı -1.59/yıl · net -2.76 · onluk sonu sağlık ort 82
  20s: bot -0.28/yıl · olay -0.11/yıl · yıl-hattı -1.11/yıl · net -1.50 · onluk sonu sağlık ort 68
  30s: bot -0.41/yıl · olay -0.18/yıl · yıl-hattı -0.68/yıl · net -1.26 · onluk sonu sağlık ort 57
  40s: bot -0.20/yıl · olay -0.16/yıl · yıl-hattı -0.24/yıl · net -0.60 · onluk sonu sağlık ort 55
  50s: bot +0.67/yıl · olay -0.11/yıl · yıl-hattı -2.53/yıl · net -1.96 · onluk sonu sağlık ort 41
  60s: bot +1.47/yıl · olay +0.27/yıl · yıl-hattı -2.96/yıl · net -1.21 · onluk sonu sağlık ort 34
  70s: bot +1.90/yıl · olay +0.36/yıl · yıl-hattı -3.10/yıl · net -0.85 · onluk sonu sağlık ort 28
  80s: bot +2.26/yıl · olay +0.80/yıl · yıl-hattı -6.15/yıl · net -3.09 · onluk sonu sağlık ort 7
  90s: bot +2.66/yıl · olay +1.58/yıl · yıl-hattı -6.67/yıl · net -2.43 · onluk sonu sağlık ort 1

OC-Tüccar
  10s: bot +0.06/yıl · olay -1.38/yıl · yıl-hattı -2.94/yıl · net -4.26 · onluk sonu sağlık ort 77
  20s: bot -0.23/yıl · olay -0.05/yıl · yıl-hattı -1.44/yıl · net -1.71 · onluk sonu sağlık ort 60
  30s: bot -0.20/yıl · olay -0.24/yıl · yıl-hattı -1.28/yıl · net -1.72 · onluk sonu sağlık ort 44
  40s: bot -0.11/yıl · olay -0.19/yıl · yıl-hattı -0.62/yıl · net -0.92 · onluk sonu sağlık ort 44
  50s: bot +0.33/yıl · olay -0.02/yıl · yıl-hattı -2.30/yıl · net -2.00 · onluk sonu sağlık ort 33
  60s: bot +0.82/yıl · olay +0.37/yıl · yıl-hattı -2.59/yıl · net -1.39 · onluk sonu sağlık ort 27
  70s: bot +0.55/yıl · olay +0.66/yıl · yıl-hattı -2.78/yıl · net -1.57 · onluk sonu sağlık ort 14
  80s: bot +0.86/yıl · olay +0.74/yıl · yıl-hattı -4.97/yıl · net -3.36 · onluk sonu sağlık ort 1
  90s: bot +0.28/yıl · olay +2.55/yıl · yıl-hattı -5.19/yıl · net -2.36 · onluk sonu sağlık ort 0

OC-Zanaatkâr
  10s: bot +0.05/yıl · olay -1.44/yıl · yıl-hattı -2.72/yıl · net -4.10 · onluk sonu sağlık ort 78
  20s: bot -0.21/yıl · olay -0.04/yıl · yıl-hattı -1.79/yıl · net -2.04 · onluk sonu sağlık ort 58
  30s: bot -0.32/yıl · olay -0.10/yıl · yıl-hattı -1.81/yıl · net -2.23 · onluk sonu sağlık ort 39
  40s: bot -0.17/yıl · olay +0.05/yıl · yıl-hattı -1.08/yıl · net -1.20 · onluk sonu sağlık ort 37
  50s: bot +0.24/yıl · olay +0.14/yıl · yıl-hattı -2.49/yıl · net -2.12 · onluk sonu sağlık ort 27
  60s: bot +0.68/yıl · olay +0.56/yıl · yıl-hattı -2.76/yıl · net -1.51 · onluk sonu sağlık ort 22
  70s: bot +0.79/yıl · olay +0.85/yıl · yıl-hattı -3.22/yıl · net -1.58 · onluk sonu sağlık ort 11
  80s: bot +0.78/yıl · olay +1.27/yıl · yıl-hattı -5.16/yıl · net -3.11 · onluk sonu sağlık ort 2
  90s: bot +0.22/yıl · olay +2.35/yıl · yıl-hattı -5.80/yıl · net -3.24 · onluk sonu sağlık ort 0

SD-Asker
  10s: bot -0.20/yıl · olay -1.29/yıl · yıl-hattı -4.52/yıl · net -6.00 · onluk sonu sağlık ort 70
  20s: bot -0.74/yıl · olay -0.35/yıl · yıl-hattı -3.09/yıl · net -4.18 · onluk sonu sağlık ort 30
  30s: bot -0.79/yıl · olay -0.10/yıl · yıl-hattı -2.61/yıl · net -3.50 · onluk sonu sağlık ort 9
  40s: bot -0.31/yıl · olay +0.03/yıl · yıl-hattı -1.84/yıl · net -2.13 · onluk sonu sağlık ort 12
  50s: bot +0.81/yıl · olay -0.24/yıl · yıl-hattı -2.24/yıl · net -1.67 · onluk sonu sağlık ort 23
  60s: bot +1.65/yıl · olay -0.14/yıl · yıl-hattı -2.08/yıl · net -0.58 · onluk sonu sağlık ort 33
  70s: bot +2.20/yıl · olay +0.30/yıl · yıl-hattı -3.37/yıl · net -0.86 · onluk sonu sağlık ort 28
  80s: bot +3.99/yıl · olay +0.52/yıl · yıl-hattı -7.76/yıl · net -3.25 · onluk sonu sağlık ort 4

SD-Din Adamı
  10s: bot +0.06/yıl · olay -1.87/yıl · yıl-hattı -1.71/yıl · net -3.53 · onluk sonu sağlık ort 78
  20s: bot -0.20/yıl · olay -0.40/yıl · yıl-hattı -1.17/yıl · net -1.77 · onluk sonu sağlık ort 62
  30s: bot -0.34/yıl · olay -0.38/yıl · yıl-hattı -0.56/yıl · net -1.28 · onluk sonu sağlık ort 51
  40s: bot -0.21/yıl · olay -0.14/yıl · yıl-hattı -0.15/yıl · net -0.50 · onluk sonu sağlık ort 52
  50s: bot +0.42/yıl · olay -0.21/yıl · yıl-hattı -2.01/yıl · net -1.80 · onluk sonu sağlık ort 40
  60s: bot +0.64/yıl · olay +0.22/yıl · yıl-hattı -2.00/yıl · net -1.14 · onluk sonu sağlık ort 35
  70s: bot +0.34/yıl · olay +0.37/yıl · yıl-hattı -1.71/yıl · net -1.01 · onluk sonu sağlık ort 27
  80s: bot +0.25/yıl · olay +1.00/yıl · yıl-hattı -4.67/yıl · net -3.42 · onluk sonu sağlık ort 2
  90s: bot +0.40/yıl · olay +1.15/yıl · yıl-hattı -4.03/yıl · net -2.48 · onluk sonu sağlık ort 0

SD-Tüccar
  10s: bot +0.06/yıl · olay -2.23/yıl · yıl-hattı -2.01/yıl · net -4.18 · onluk sonu sağlık ort 76
  20s: bot -0.23/yıl · olay -0.54/yıl · yıl-hattı -0.92/yıl · net -1.69 · onluk sonu sağlık ort 61
  30s: bot -0.33/yıl · olay -0.42/yıl · yıl-hattı -0.35/yıl · net -1.10 · onluk sonu sağlık ort 52
  40s: bot -0.32/yıl · olay -0.26/yıl · yıl-hattı +0.19/yıl · net -0.40 · onluk sonu sağlık ort 57
  50s: bot +0.29/yıl · olay -0.28/yıl · yıl-hattı -1.99/yıl · net -1.97 · onluk sonu sağlık ort 44
  60s: bot +0.52/yıl · olay +0.13/yıl · yıl-hattı -1.86/yıl · net -1.20 · onluk sonu sağlık ort 39
  70s: bot +0.27/yıl · olay +0.14/yıl · yıl-hattı -1.58/yıl · net -1.18 · onluk sonu sağlık ort 29
  80s: bot +0.30/yıl · olay +0.60/yıl · yıl-hattı -4.63/yıl · net -3.73 · onluk sonu sağlık ort 2
  90s: bot +1.65/yıl · olay +1.32/yıl · yıl-hattı -5.38/yıl · net -2.42 · onluk sonu sağlık ort 0

SD-Zanaatkâr
  10s: bot +0.06/yıl · olay -1.83/yıl · yıl-hattı -3.46/yıl · net -5.23 · onluk sonu sağlık ort 72
  20s: bot -0.18/yıl · olay -0.46/yıl · yıl-hattı -2.01/yıl · net -2.65 · onluk sonu sağlık ort 47
  30s: bot -0.35/yıl · olay -0.09/yıl · yıl-hattı -2.07/yıl · net -2.51 · onluk sonu sağlık ort 28
  40s: bot -0.34/yıl · olay +0.06/yıl · yıl-hattı -1.06/yıl · net -1.34 · onluk sonu sağlık ort 27
  50s: bot -0.34/yıl · olay -0.34/yıl · yıl-hattı -1.71/yıl · net -2.39 · onluk sonu sağlık ort 18
  60s: bot -0.25/yıl · olay +0.25/yıl · yıl-hattı -1.78/yıl · net -1.77 · onluk sonu sağlık ort 13
  70s: bot -0.19/yıl · olay +0.34/yıl · yıl-hattı -2.20/yıl · net -2.05 · onluk sonu sağlık ort 2
  80s: bot +0.02/yıl · olay +0.38/yıl · yıl-hattı -3.55/yıl · net -3.14 · onluk sonu sağlık ort 0

# "Borç ve yoksulluk" etiketli ölümlerde nakit durumu
OC-Asker: 187 ölüm etiketli; nakit>=0 olan 92 (%49); ortalama son sağlık 0
OC-Din Adamı: 25 ölüm etiketli; nakit>=0 olan 24 (%96); ortalama son sağlık 0
OC-Tüccar: 57 ölüm etiketli; nakit>=0 olan 42 (%74); ortalama son sağlık 0
OC-Zanaatkâr: 97 ölüm etiketli; nakit>=0 olan 77 (%79); ortalama son sağlık 0
SD-Asker: 177 ölüm etiketli; nakit>=0 olan 117 (%66); ortalama son sağlık 0
SD-Din Adamı: 30 ölüm etiketli; nakit>=0 olan 30 (%100); ortalama son sağlık 0
SD-Tüccar: 26 ölüm etiketli; nakit>=0 olan 20 (%77); ortalama son sağlık 0
SD-Zanaatkâr: 112 ölüm etiketli; nakit>=0 olan 80 (%71); ortalama son sağlık 0
TOPLAM etiketli 711 nakit>=0 482
