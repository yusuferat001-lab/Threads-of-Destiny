# Ortak vergi (v72) — eski/yeni karşılaştırma (bilgi amaçlı, N=200/hücre)

**Değişiklik:** kral/yönetici "ekstra vergi" isteği (Kazanç ×1, 9–13 yılda bir) kalktı; dükkân/atölye/cemaat brüt-kâr vergisi (%20 +5 savaş +3 ilişki) kalktı; tüm mesleklerde tek vergi: Kazanç (ele kalan) üzerinden marjinal 0–50 %5 · 50–150 %10 · 150–300 %15 · 300+ %20. Asker'de yalnız ekstra vergi kalktı ve üst dilim %30→%20 oldu.

Koşturma: `SIM_CAG=… SIM_MESLEK=… SIM_N=200 npx tsx scripts/simulateKapsamliHayat.ts` (eski = değişiklik öncesi commit, yeni = bu commit). Hedef yüzde uydurulmamıştır; yalnız ölçüm.

| Çağ-Meslek | Ölüm yaşı med/ort (eski → yeni) | <40 ölüm % | Servet medyan | Servet ort | Servet p90 | Servet<0 % |
|---|---|---|---|---|---|---|
| OC-Tüccar | 56 / 57,6 → 82,5 / 72,3 | 26 → 12,5 | 108 → 462 | 163 → 716 | 406 → 1 730 | 6,5 → 1,5 |
| OC-Zanaatkâr | 47 / 53,4 → 58,5 / 63,5 | 33 → 21 | 58 → 232 | 101 → 407 | 287 → 1 281 | 10,5 → 10 |
| OC-Din Adamı | 78 / 69,1 → 91 / 77,2 | 18 → 10,5 | 263 → 1 058 | 366 → 1 427 | 833 → 3 246 | 0 → 0 |
| OC-Asker | 41 / 43,9 → 41 / 44,8 | 45 → 43,5 | 6,9 → 6,2 | 11,8 → −39 | 69 → 84 | 43,5 → 45,5 |
| SD-Tüccar | 60,5 / 63,6 → 89 / 72,5 | 22,5 → 18 | 169 → 1 090 | 246 → 2 239 | 845 → 5 995 | 13 → 3,5 |
| SD-Zanaatkâr | 43 / 46,6 → 55 / 56,5 | 39 → 27 | 29 → 54 | 0,4 → −47 | 117 → 343 | 28,5 → 23 |
| SD-Din Adamı | 61 / 62,6 → 87,5 / 71,3 | 24,5 → 17 | 121 → 632 | 232 → 1 133 | 531 → 3 128 | 6 → 1 |
| SD-Asker | 41 / 46 → 39 / 45,4 | 47 → 52 | 23 → 33 | 379 → 370 | 298 → 552 | 30,5 → 23,5 |

## Yorum
- **Tüccar / Zanaatkâr / Din Adamı:** servet 2–6 kat, ölüm yaşı +10…+25 yıl arttı; eski toplam vergi yükü (brüt kârın %20'si + ekstra vergi) ortak Kazanç vergisinden çok daha ağırdı. Bu üç meslekte denge belirgin biçimde **kolaylaştı**; Asker ile aralarındaki fark açıldı.
- **Asker:** yalnız ekstra vergi kalktı ve 600+ dilimi %30→%20 oldu; servet/ölüm yaşı gürültü sınırı içinde (N=200). Asker'in düşük zenginliği vergiden değil seferden/yolculuktan geliyor (bkz. v72 sefer planı).
- Gerekirse dilim oranları (5/10/15/20) ya da eşikler (50/150/300) `data/birlik.ts HAZINE_KADEMELERI`'nden ayarlanır; tek sabit, tüm meslekler birlikte değişir.
