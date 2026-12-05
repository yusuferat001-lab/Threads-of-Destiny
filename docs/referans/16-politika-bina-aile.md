# Kader Çarkı Referansı — Şehir Politikaları, Şehir Binaları, Saray Nüfuzu, Aile Kökenleri (§55)

> **DURUM: UYGULANDI (Faz 1–7).** Şehir sistemi (politika + bina + Saray Nüfuzu), 30 aile kökeni ve aile köken olayları koddadır; ayrıntı ve gerçekleşen sabitler için **§55.14 (Uygulama durumu)**. Aşağıdaki tasarım metninde kodla çelişen yerde §55.14 ve kod (`data/sehir.ts SEHIR_SABITLERI`, `game/sehir.ts`) geçerlidir. Sayılar bilgi amaçlı `scripts/simulateSehir.ts` (N=60) ile ölçüldü; kullanıcının vermediği hedef yüzde uydurulmadı. Çelişkide kod esas alınır (CLAUDE.md "Çelişki kuralı"); savaş/veba sabitleri için `data/dunyaDonemleri.ts`.
>
> **KAZANÇ = ELE KALAN (DEĞİŞMEZ KURAL):** "Kazanç" oyuncunun ELİNE KALAN yıllık tutardır (meslek neti − yaşam − kira − evcil hayvan − kredi taksidi + mülk geliri). Bu belgedeki her "yüzde" ve her müdahale bedeli bu son ele kalan tutara göre hesaplanır; yeni etki kalemleri `butceKalemleriHesapla` + `butceVeCebineKalan` + `pasifEkonomiUygula` ile TEK kaynaktan geçer, Σgelir − Σgider = Kazanç bozulmaz.

## 55.0 Özet ve kesin kararlar

| Konu | Karar |
|---|---|
| Amaç | Her hayatta farklı bir **şehir dünyası**: çağ × ülkeye göre politikalar (yasa/yönetmelik) + ortak şehir binaları. Etkiler **şehre**dir; oyuncuya meslek/bölgeye göre farklı yansır |
| Etki büyüklüğü | Her politika ve her bina etkisi **%4–8** (tek kanal) |
| Politika sayısı | Çağ başına **10 ortak** + **ülkeye özgü 4/ülke** (Orta Çağ 5 ülke = 20, Sanayi 4 ülke = 16). Başlangıçta **1**, aynı anda en çok **4** |
| Havuz dolunca | Eski yasa **silinmez**, yeni yasa **teklif edilmez**; yerine mevcut yasalardan biri için **kaldırma oylaması** gündeme gelir |
| Bina | Çağ başına **8**; aynı anda en çok **3**; her biri **seviye 1–2**; başlangıçta **1** bina; **sabit masraf YOK** |
| Yapım süresi | Taban **6–15 yıl** (ort. ≈ 10); etkilerle toplam **min 2 – max 25 yıl**; yıl olarak toplanır; oyuncuya **tahmini aralık** gösterilir |
| Para | (eski tasarım; §55.15: para yalnız nüfuz içindir, müdahale nüfuz harcar) |
| Müdahale eşiği | **Rütbe ≥ 3** (`rutbe_seviye >= 3`; başka güç eşiği yok). Rütbe 3 ≈ Tüccar medyanında ~35 yaş (`RUTBE_PAZAR_PAYI_ESIGI_ISLETME`), yani oyun başında erişilemez |
| Kral/Saray | **İki metrik, Saray Nüfuzu öne çıkar.** `yonetim_iliski` (kral) olduğu gibi kalır; yeni `saray_nufuzu` (0–100) politika + bina için ana metrik |
| Kişisel ayrıcalıklar | `SEHIR_ISTEKLERI` (~17: vergi indirimi, tekel ruhsatı…) **olduğu gibi kalır**; kişisel ≠ şehir politikası |
| İsimler | Politika ve bina adları çağ × ülkeye göre değişir |
| Aile | Toplam **30** aile (mevcut **28** + 2 yeni), ~%75 (22) komik/absürt; **ad + açıklama** baştan yazılır; eş/çocuk sistemine DOKUNULMAZ |
| Aile olayı | **25–39 yaş**, ömürde en çok **2** kez, ailenin mesleğine göre oyuncunun mesleğini etkiler |

> Düzeltme notu: keşif aşamasında "29 aile" denmişti; `aileler.ts` gerçekte **28** aile içerir (`grep -c '^    id: "'` = 28; docs/04 da 28). Hedef 30 için **+2** yeni aile gerekir.

**Kapsam dışı (dokunulmaz):** eş/evlilik/doğum/çocuk (§33, §47–50), hizip (§36–41), kişisel kral ayrıcalıkları (`SEHIR_ISTEKLERI`), `sehir_yonetim_seviyesi` (§15; unvan + sabit +%3 maaş aynen kalır), mülk/konut/mağaza.

## 55.1 Mevcut zemin (neyin üzerine kuruyoruz)

- `yonetim_iliski` (kral hattı): 12 dosya, ~49 kullanım (vergi eki, ekstra vergi §52, cemaat, birlik, işletme). **Değiştirilmez.**
- Kral etkileşimleri: `gameEngine.ts` ~3610–3660 `YONETIM_ETKILESIMLERI` (yonetici hattı: bağış [45,100,220] bölen 15, bekleme 4 yıl · yağcılık bekleme 4, ifşa %40 · hizmet bekleme 3) ve işletmeli meslekler için `SEHIR_YONETICISI_ETKILESIMLERI`; `yonetimEtkilesimYap` ~3952; uç `POST /:id/yonetim/etkilesim`. **Nüfuz bu düğmelere bağlanır, yeni düğme yok.**
- Kişisel ayrıcalıklar: `SEHIR_ISTEKLERI` ~3714–3835 (minIliski 70–80, ilişki bedeli 20–30, `tabanSans` 56–66).
- Zorunlu pencere kalıbı: `yilGec` guard'ları (`talepBekliyorMu` vb.), `OtoriteTalebi.tsx`; şablon `/acilirekranred` (`KararKabuk.tsx`, `karar-kabuk.css`).
- Dönem/savaş/veba: `donemIlerlet` (stateManager ~3031), `buyukSavasKontrolEt` (~3504), `vebaBaslamaliMi` (~3578); `DonemEtkisi` çarpan şekli `data/dunyaDonemleri.ts`.
- Ülke × çağ adlandırma emsali: `SEHIR_YONETICISI[cag][bolge]` ve `OTORITE_TABLOSU` (`genel` + `ozel`) — `data/meslekProfilleri.ts` 532–577. **Ülkeler:** Orta Çağ = Fransa, Kutsal Roma, Bizans, Selçuklu, Eyyubiler · Sanayi = İngiltere, Fransa, Osmanlı, Rusya.
- Seviyeli yapı emsali: `IsletmeDurumu.yatirimlar` (kademe sözlüğü), `isletmeYatirimYap`; konut `data/konutlar.ts` (5 kademe).
- Not: Asker'de pazar payı/pazar rakibi/`pazar_musteri` YOK (v67); Asker'e etki yalnız **ödeme** ve **gider** kanallarından gelir. Asker ödemesinin adı çağ+ülkeye göre yereldir (`data/birlik.ts MAAS_ADLARI`); yeni metinlerde "sold" yazılmaz.

## 55.2 Veri modeli — `state.sehir`

İşletmeden bağımsız yeni üst alan (CharacterState):

```ts
sehir: {
  binalar: { id: string; seviye: 1 | 2 }[];            // en çok 3
  bina_proje?: {                                        // yürüyen inşaat/yükseltme (aynı anda 1)
    id: string; hedef_seviye: 1 | 2;
    kalan_yil: number;                                  // taban 6–15, etkilerle toplam 2–25
    baslangic_yili: number;
  };
  politikalar: { id: string; baslangic_yili: number }[]; // en çok 4
  gundem?: {                                            // oylamayı bekleyen yasa
    tur: "yasa" | "kaldirma"; id: string;
    sans: number;                                       // 0–100 (kabul olasılığı, %)
    geldi_yili: number; karar_yili: number;
  };
  saray_nufuzu: number;                                 // 0–100
  sonraki_politika_yili: number;
  sonraki_bina_yili: number;
  mudahale_yili: number;                                // yılda bir müdahale kilidi
}
```

- **Kimlik:** `id` kararlı (ör. `lonca_ayricaligi`, `mahkeme`); görünen ad çağ × ülke tablosundan (§55.5, §55.6).
- **Etiket:** her değişimde `politika:<id>` ve `bina:<id>:<seviye>` etiketi yazılır/silinir → mevcut `gerekliEtiketler/yasakliEtiketler` (`olaySecici.ts temelUygunMu`) ile olaylar yeni filtre kodu yazmadan kapılanır.
- **Doğuş:** `createCharacter` (`stateManager.ts` ~683) çağ+ülkeye göre havuzdan **1 politika + 1 bina (seviye 1)** çeker (aynı oturum tohumundan deterministik; her hayat farklı). `saray_nufuzu = 0`.
- **Eski kayıt:** `eskiKayitGocu` (~1084) boş varsayılan (politika/bina yok, nüfuz 0) → eski oyunlar kırılmaz.
- **İstemci:** `client/src/types.ts` elle senkron (CLAUDE.md).
- **Yeni `SonucEtkisi` alanları** (olaylar için, `types.ts` ~1502+; uygulama bloğu `gameEngine.ts` ~2426–2541): `saray_nufuzu_artis` (±puan; eski `nufuz_artis` başka bir meslek alanıdır), `bina_sure` (±yıl, mevcut projeyi kaydırır), `politika_sans` (±puan, gündemdeki yasa). Üçü de opsiyonel, client `types.ts`'e aynalanır.

## 55.3 Saray Nüfuzu

**Rol:** Politika ve bina müdahalesinin ana verim metriği. Kral ilişkisi (`yonetim_iliski`) vergi eki ve 17 kişisel ayrıcalık için arka planda aynen kalır; ekranda öne çıkan Saray Nüfuzu'dur.

**Kazanım (yeni düğme yok):** Mevcut üç kral etkileşimi (bağış / yağcılık / hizmet) hem `yonetim_iliski`'yi hem `saray_nufuzu`'nu artırır; nüfuz payı ilişkiden büyüktür.

| Etkileşim | Kral ilişkisi (mevcut, değişmez) | Saray Nüfuzu (öneri, ölç) |
|---|---|---|
| Bağış (kademe 1/2/3) | mevcut | **+6 / +12 / +20** (GEÇERSİZ: v6'dan beri iki kademe +5/+11) |
| Yağcılık | mevcut (+8; ifşa %40) | **+8**; ifşa olursa **−10** |
| Hizmet | mevcut (+4) | **+5** |

**Aşınma ve kayıp:** yılda **−1** (öneri); hükümdar değişince nüfuz **%50 düşer**; ifşa olan yağcılıkta **−10**.

**Neden bu sayılar (hesap):** kral hattında bekleme 3–4 yıl. Eski taslakta "yıllık −1…−3 aşınma + bağış +8" kullanılırsa net ≈ 0 olurdu (4 yılda +8, 4 yılda −8) ve nüfuz hiç birikmezdi. Bu yüzden kazanım yukarı, aşınma aşağı çekildi: üç düğme birlikte kullanılırsa 4 yılda kabaca +25…+35 kazanç, −4 aşınma ≈ net **+5…+8 / yıl** (ölç).

**Verim çarpanı:** `nufuzVerimi = 1 + nufuz/100` (0 → ×1, 100 → ×2). Politika şansını ve bina hızlandır/yavaşlat şansını/etkisini çarpar.

**Yan etki:** işletmeli meslekte `SEHIR_YONETICISI_ETKILESIMLERI` tablosu (varyantlı: övgü/hizmet türleri) aynı nüfuz kazanımını verir (varyant başına ±1 oynama serbest).

## 55.4 Politikalar

### Mekanik
- Aynı anda **en çok 4** aktif. Her politikanın etkisi **tek kanalda ±%4–8**.
- **İki yüzlü:** her politikada bir meslek kategorisi (savas/ticaret/din/zanaat) kazanır, biri kaybeder; "işine gelir / gelmez".
- **Kanal tavanı (ölç):** bir kanalda (maaş/ödeme, yaşam gideri, vergi, satış-talep, suç riski, mutluluk, sağlık-veba, cemaat geliri) politika + bina etkilerinin NET toplamı **±%12** ile sınırlanır; 4 politika + 3 bina aynı kanala yığılırsa tavan keser.
- Asker kanalları yalnız **ödeme** ve **gider**dir (pazar kanalları Asker'e uygulanmaz).

### Yaşam döngüsü
1. **Doğuşta:** 1 başlangıç politikası; `sonraki_politika_yili = yil + 8..14` (zar).
2. **Zamanlayıcı dolunca** (`sehirYillikUygula`): yer varsa yeni **yasa** gündemi (`tur:"yasa"`, `sans`≈%50); 4 doluysa mevcut yasalardan biri için **kaldırma oylaması** (`tur:"kaldirma"`, `sans`≈%35 — kaldırmak daha zor). Hiçbir yasa kendiliğinden silinmez.
3. **Haber sinyali:** yasadan ~1 yıl önce dedikodu (`dunya_yaklasan` deseni, mekanik sayısız metin).
4. **Karar:** `geldi_yili + 3..5`'te `karar_yili` gelince `sans` ile zar: kabul → politika eklenir (`yasa`) veya kalkar (`kaldirma`); ret → gündem boşalır; `sonraki_politika_yili` yeniden zarlanır. Sonuç haber + Dünya Geçmişi kaydı.
5. **Kral değişince:** bekleyen gündem iptal olabilir (%50), zamanlayıcı yeniden zarlanır.
6. Oyuncuya doğrudan dokunan bir yasa kabul edilince (ör. meslek vergisi) **karar penceresi** açılabilir: uy / rüşvet ver / kaçak yol (kaçak yol `suc_sinifi` taşır) — `OtoriteTalebi` kalıbıyla, `yilGec` guard'ı `talepBekliyorMu`. Çoğu yasa pencere açmaz; yalnız etkisi sürer.

### Oyuncu müdahalesi (rütbe ≥ 3)
> **GEÇERSİZ (§55.15, 2026-12):** müdahale artık para değil **nüfuz** harcar; aşağıdaki %10/20/35 bütçe kademeleri kalktı. Yalnız tarihçe olarak durur.

- Yan uç, zorunlu pencere değil; **yılda bir** (`mudahale_yili` kilidi). Gündem varken: **destekle** (şans ↑) ya da **engelle** (şans ↓).
- 3 bütçe kademesi (öneri, ölç): **az/orta/çok** = ele kalan yıllık kazancın **%10 / %20 / %35**'i (kazanç ≤ 0 veya çok küçükse taban tutar: Faz 2'de ölçülür; oyun parası ölçeği: başlangıç 20–54, yatırım fiyatları 20–160).
- Şans etkisi: **±6 / ±12 / ±20 puan × `nufuzVerimi`**; `sans` [5, 95] aralığına sıkıştırılır. Birikimli: gündem 3–5 yıl sürdüğü için yatırım **azar azar** (her yıl) yapılabilir.
- **Yasanın geldiği yıl maliyet kısa süreliğine artar:** `geldi_yili` yılında **×1,5**, sonraki yıl **×1,25**, sonra ×1.
- Ödeme: ayrı tek seferlik harcama (nakit defteri); Kazanç'a KALEM EKLENMEZ.

### Katalog — Orta Çağ (10 ortak)
Etki sütunu: kazanan (+) / kaybeden (−), **tek kanalda %**. Meslek kategorisi etiketleri: `savas` (Asker), `ticaret` (Tüccar), `din` (Din Adamı), `zanaat` (Zanaatkâr); "herkes" = dört mesleğin hepsi; "karanlık işler" = suç/kaçak şıkları (suç riski kanalı, meslek farkı yok).

| # | id | Politika | Kazanan | Kaybeden | Kanal |
|---|---|---|---|---|---|
| 1 | `lonca_ayricaligi` | Lonca Ayrıcalığı | zanaat +6 | ticaret −4 | maaş |
| 2 | `yol_parasi` | Yol Parası | savas +4 (ödeme) | ticaret −5 | satış-talep |
| 3 | `can_yasagi` | Çan Yasağı | herkes +4 | din −6 | mutluluk / cemaat geliri |
| 4 | `kutsal_gun` | Kutsal Gün Çoğaltma | din +7 | zanaat −4 | cemaat geliri / maaş |
| 5 | `ekmek_tavani` | Ekmek Fiyat Tavanı | herkes +6 | zanaat −5 | yaşam gideri / satış |
| 6 | `pazar_vergisi` | Pazar Vergisi | savas +4 | ticaret −6 | vergi |
| 7 | `agir_suc_cezasi` | Ağır Suç Cezaları | herkes +4 (mutluluk) | karanlık işler −7 | suç riski |
| 8 | `karantina` | Karantina Yasası | herkes +8 | ticaret −4 | sağlık-veba / satış |
| 9 | `biyik_vergisi` *(absürt)* | Bıyık Vergisi | savas +4 | herkes −4 | gider |
| 10 | `tavuk_ruhsati` *(absürt)* | Tavuk Yürüyüş Ruhsatı | zanaat +5 | karanlık işler −5 | maaş / suç riski |

**Orta Çağ ülkeye özgü (ülke başına 4 = 20):**

| Ülke | id | Politika | Kazanan | Kaybeden | Kanal |
|---|---|---|---|---|---|
| Fransa | `fr_gabelle` | Tuz Vergisi (Gabelle) | savas +5 | zanaat −6 | vergi |
| Fransa | `fr_turnuva` | Turnuva Teşviki | savas +6 | herkes −4 | ödeme / gider |
| Fransa | `fr_kral_adaleti` | Kral Adaleti Fermanı | herkes +5 | karanlık işler −5 | suç riski |
| Fransa | `fr_belediye_berati` | Şehir Hürriyet Beratı | ticaret +6 | savas −4 | satış-talep |
| Kutsal Roma | `kr_serbest_sehir` | Serbest Şehir Hakkı | ticaret +6 | savas −4 | satış-talep |
| Kutsal Roma | `kr_hanse_resmi` | Liman Resmi | ticaret +5 | herkes −4 | satış / gider |
| Kutsal Roma | `kr_ulke_baris` | Ülke Barışı (Landfrieden) | herkes +6 | savas −4 | suç riski / ödeme |
| Kutsal Roma | `kr_lonca_zorunlulugu` | Lonca Zorunluluğu | zanaat +6 | ticaret −4 | maaş |
| Bizans | `bz_ikona_fermani` | İkona Saygı Fermanı | din +7 | zanaat −4 | cemaat geliri |
| Bizans | `bz_fiyat_denetimi` | Eparkhos Fiyat Denetimi | herkes +5 | ticaret −5 | yaşam gideri / satış |
| Bizans | `bz_ipek_tekeli` | İpek Devlet Tekeli | savas +5 | ticaret −6 | satış-talep |
| Bizans | `bz_hipodrom` | Hipodrom Şenlikleri | herkes +5 (mutluluk) | herkes −4 (gider) | mutluluk / gider |
| Selçuklu | `sl_han_guvenligi` | Han Güvenliği Vergisi | herkes +6 | ticaret −4 | suç riski / vergi |
| Selçuklu | `sl_ikta` | İkta Düzeni | savas +7 | ticaret −4 | ödeme / satış |
| Selçuklu | `sl_ahilik` | Ahilik Düzeni | zanaat +6 | ticaret −4 | maaş |
| Selçuklu | `sl_imaret` | İmaret Aşevleri | herkes +5 | din −3 | yaşam gideri / cemaat |
| Eyyubiler | `ey_vakif_genisletme` | Vakıf Muafiyeti Genişletme | din +6 | herkes −4 | cemaat / vergi |
| Eyyubiler | `ey_kale_harci` | Kale Harcı | savas +5 | herkes −5 | ödeme / gider |
| Eyyubiler | `ey_karimi` | Kârimî Ticaret Muafiyeti | ticaret +6 | savas −4 | satış / ödeme |
| Eyyubiler | `ey_su_nizami` | Su Hakkı Nizamı | herkes +5 | zanaat −4 | sağlık-veba / maaş |

### Katalog — Sanayi Devrimi (10 ortak)

| # | id | Politika | Kazanan | Kaybeden | Kanal |
|---|---|---|---|---|---|
| 1 | `vardiya_yasasi` | Fabrika Vardiya Yasası | zanaat +5 | ticaret −4 | maaş / satış |
| 2 | `gumruk_tarifesi` | Gümrük Tarifesi | ticaret +6 | herkes −4 | satış / gider |
| 3 | `cocuk_isci_yasagi` | Çocuk İşçi Yasağı | herkes +5 (mutluluk) | zanaat −5 | mutluluk / maaş |
| 4 | `pazar_tatili` | Pazar Günü Tatili | herkes +6 | zanaat −4 | mutluluk / maaş |
| 5 | `demiryolu_vergisi` | Demiryolu Vergisi | ticaret +6 | herkes −4 | satış / gider |
| 6 | `karantina_s` | Karantina Yasası | herkes +8 | ticaret −4 | sağlık-veba / satış |
| 7 | `gelir_vergisi` | Gelir Vergisi Nizamnamesi | savas +4 | ticaret −6 | vergi |
| 8 | `bekci_teskilati` | Bekçi Teşkilatı Yasası | herkes +6 | karanlık işler −6 | suç riski / gider |
| 9 | `baca_kotasi` *(absürt)* | Baca Duman Kotası | herkes +5 | zanaat −5 | sağlık / satış |
| 10 | `sapka_zorunlulugu` *(absürt)* | Şapka Zorunluluğu | ticaret +4 | herkes −4 | satış / gider |

**Sanayi ülkeye özgü (ülke başına 4 = 16):**

| Ülke | id | Politika | Kazanan | Kaybeden | Kanal |
|---|---|---|---|---|---|
| İngiltere | `en_fakirler_yasasi` | Fakirler Yasası | herkes +5 | ticaret −5 | mutluluk / vergi |
| İngiltere | `en_tahil_tarifesi` | Tahıl Tarifesi | zanaat +6 | herkes −5 | satış / yaşam gideri |
| İngiltere | `en_fabrika_denetimi` | Fabrika Müfettişliği | herkes +5 | zanaat −5 | sağlık / maaş |
| İngiltere | `en_sendika` | Sendika Serbestisi | zanaat +6 | ticaret −4 | maaş |
| Fransa | `fr_kanun_sicili` | Medeni Sicil Düzeni | herkes +5 | karanlık işler −5 | suç riski |
| Fransa | `fr_ulusal_muhafiz` | Ulusal Muhafız Seferberliği | savas +6 | herkes −5 | ödeme / gider |
| Fransa | `fr_ferry_mektep` | Ferry Mektep Yasaları | herkes +4 (mutluluk) | zanaat −4 | mutluluk / maaş |
| Fransa | `fr_imar` | Büyük İmar Planı | ticaret +6 | herkes −4 | satış / gider |
| Osmanlı | `os_tanzimat_vergi` | Tanzimat Vergi Düzeni | savas +4 | ticaret −6 | vergi |
| Osmanlı | `os_duyun_kesintisi` | Düyun-ı Umumiye Kesintisi | savas +5 | herkes −6 | vergi / ödeme |
| Osmanlı | `os_iltizam` | İltizam Düzeni | savas +4 | zanaat −5 | vergi / maaş |
| Osmanlı | `os_ticaret_mahkemesi` | Ticaret Mahkemeleri Nizamnamesi | ticaret +6 | zanaat −4 | satış-talep |
| Rusya | `ru_serflik_reformu` | Serflik Reformu | zanaat +5 | savas −4 | maaş / ödeme |
| Rusya | `ru_zemstvo` | Zemstvo Meclisi | herkes +5 | ticaret −4 | gider / satış |
| Rusya | `ru_sibirya_hatti` | Sibirya Demiryolu Hattı | ticaret +6 | herkes −4 | satış / gider |
| Rusya | `ru_mir_komunu` | Mir Köy Komünü | zanaat +5 | ticaret −5 | maaş / satış |

> Etki işaretleri ve kanallar ilk öneridir; belgede sayılar sabitlenirken `kanal tavanı` ve meslek çarpışmaları (ör. aynı yasa aynı mesleği hem + hem − etkilememeli) Faz 2'de testle denetlenir.

### Ülkeye göre ad varyantları (ortak politikalar)
Ortak politikanın mekaniği aynı, **görünen adı** ülkeye göre değişir. Örnek (tam tablo Faz 1'de `data/sehirAdlari.ts`): `pazar_vergisi` → Fransa "Octroi (Şehir Giriş Vergisi)", Kutsal Roma "Marktzoll (Pazar Resmi)", Bizans "Kommerkion", Selçuklu "Bac-ı Bazar", Eyyubiler "Mükûs". `karantina` → Fransa "Lazaret Düzeni", Bizans "Hastalık Setri", Selçuklu/Eyyubiler "Karantina-i Sıhhiye". Sanayi: `gelir_vergisi` → İngiltere "Income Tax", Fransa "Impôt sur le Revenu", Osmanlı "Temettü Vergisi", Rusya "Podohodnıy Nalog". Adı olmayan kombinasyonda çağın genel adı kullanılır (emsal `SEHIR_YONETICISI` `?? varsayılan`).

## 55.5 Binalar

### Mekanik
- Aynı anda en çok **3 bina**, her biri **seviye 1–2**. Başlangıçta 1 bina (seviye 1). **Sabit masraf YOK**: bina kendiliğinden, zaman içinde yapılır; oyuncunun işi süreyi **oynatmaktır**.
- Seviye etkisi (toplam, birikmez): **seviye 1 ≈ %4–5, seviye 2 ≈ %7–8** (tek kanalda). Aynı kanal tavanı §55.4.
- Yeni bina ve seviye atlama aynı **proje** mekaniğiyle gelir: `sonraki_bina_yili` dolunca kral/halk yeni bir proje teklif eder (`bina_proje`); aynı anda 1 proje. 3 bina dolup hepsi seviye 2 ise teklif gelmez.

### Süre hesabı (min 2 – max 25 yıl)
- **Taban:** seviye 1 için 6–11 yıl (ort. ≈ 8), seviye 2 için 9–15 yıl (ort. ≈ 12); genel taban aralığı **6–15**, ortalama **≈ 10**.
- **Etkiler yıl olarak TOPLANIR**, sonuç **2–25 yıla sıkıştırılır:**

| Etki | Yıl |
|---|---|
| Oyuncu *hızlandır* (başarı) | −1 / −2 / −3 (az/orta/çok kademe) |
| Oyuncu *yavaşlat* (başarı) | +1 / +2 / +3 |
| Savaş dönemi başlangıcı | +3 (bir kez) |
| Veba başlangıcı | +2 |
| Kıtlık dönemi | +2 |
| Durgunluk | +1 |
| Bolluk dönemi | −1 |
| İlgili politika (ör. zanaat binasında Lonca Ayrıcalığı) | −1 / +1 |
| Absürt olay (`bina_sure`) | ±1…±4 |

- Her yıl `kalan_yil` 1 azalır; 0 olunca bina tamamlanır (seviye eklenir/yükselir). Uç değerlere (2 ve 25) ulaşmak birkaç etkinin birlikte gelmesini ister; ortalama etkilerle ~10.
- **Gösterim:** oyuncuya kesin sayı değil **tahmini aralık** ("yaklaşık 8–10 yıl"); aralık genişliği ±1…±2 yıl (olay/müdahale belirsizliği korunur).

### Oyuncu müdahalesi (rütbe ≥ 3; yılda bir)
> **GEÇERSİZ (§55.15):** zarlı başarı ve para kademeleri kalktı; yerine Hafif/Orta/Ağır nüfuz harcaması + deterministik önizleme.

3 seçenekten biri: **hızlandır / yavaşlat / karışma (ücretsiz)**. Hızlandır ve yavaşlat için 3 bütçe kademesi (§55.4 ile aynı yüzdeler, ölç).
- Başarı şansı: `%40 + kademe(0/10/20) × nufuzVerimi`, [10, 90] aralığında. Başarıda süre −1…−3 / +1…+3 (kademeye göre).
- Başarısızlık: para harcanmış sayılır; ters tepki olabilir (absürt `bina_sure` olayı: işçiler greve gider, harç kaybolur…).
- Müdahale `mudahale_yili` kilidiyle yılda bir (politika müdahalesiyle ortak havuz: aynı yıl ikisini birden yapamazsın — öneri, ölç).

### Katalog — Orta Çağ (8 bina) ve ülke adları
| id | Bina | Seviye 1 (≈%4–5) | Seviye 2 (≈%7–8) | Kanal |
|---|---|---|---|---|
| `mahkeme` | Mahkeme | suç yakalanma −4 | −7 | suç riski |
| `pazar_meydani` | Pazar Meydanı | satış +4 | +7 | satış-talep |
| `ibadethane` | İbadethane | cemaat +4 | +7 | cemaat geliri |
| `sur_kulesi` | Sur / Nöbet Kulesi | yağma kaybı −4 | −7 | gider / suç riski |
| `han` | Han / Kervansaray | seyahat-yaşam gideri −4 | −7 | gider |
| `cesme` | Çeşme / Su Yolu | veba riski −4 | −7 | sağlık-veba |
| `okul` | Okul / Kütüphane | kariyer ilerleme +4 | +7 | maaş / ilerleme |
| `hamam` | Hamam | mutluluk +4 | +7 | mutluluk |

| Bina | Fransa | Kutsal Roma | Bizans | Selçuklu | Eyyubiler |
|---|---|---|---|---|---|
| Mahkeme | Prévôté Mahkemesi | Schöffengericht | Praitorion | Divan-ı Mezalim | Dâru'l-Adl |
| Pazar Meydanı | Halle | Marktplatz | Agora | Bedesten | Suk |
| İbadethane | Katedral | Münster | Bazilika | Ulu Camii | Ulu Cami |
| Sur / Kule | Donjon | Stadtmauer | Sur Kulesi | Burç | Kale Burcu |
| Han | Auberge | Gasthaus | Pandokheion | Kervansaray | Hân |
| Çeşme | Fontaine | Brunnen | Sarnıç | Çeşme | Sebil |
| Okul | Katedral Okulu | Manastır Okulu | Skriptorium | Medrese | Dâru'l-Hadis |
| Hamam | Étuves | Badestube | Balaneion | Hamam | Hammâm |

### Katalog — Sanayi Devrimi (8 bina) ve ülke adları
| id | Bina | Seviye 1 | Seviye 2 | Kanal |
|---|---|---|---|---|
| `adliye` | Adliye | suç yakalanma −4 | −7 | suç riski |
| `hal_borsa` | Hal / Borsa | satış +4 | +7 | satış-talep |
| `ibadethane_s` | Cami / Kilise | cemaat +4 | +7 | cemaat geliri |
| `karakol` | Karakol | suç riski −4 | −7 | suç riski |
| `istasyon` | Tren İstasyonu | yolculuk gideri −4 | −7 | gider / satış |
| `su_sebekesi` | Su Şebekesi | veba riski −4 | −7 | sağlık-veba |
| `mektep` | Mektep | kariyer ilerleme +4 | +7 | maaş / ilerleme |
| `baca` | Fabrika Bacası *(iki yüzlü)* | zanaat maaş +4 / sağlık −2 | +7 / −4 | maaş / sağlık |

| Bina | İngiltere | Fransa | Osmanlı | Rusya |
|---|---|---|---|---|
| Adliye | Magistrate's Court | Palais de Justice | Nizamiye Mahkemesi | Mirovoy Sud |
| Hal / Borsa | Corn Exchange | Bourse | Esham ve Tahvilat Borsası | Birja |
| Cami / Kilise | Parish Church | Église | Cami | Pravoslav Kilisesi |
| Karakol | Constabulary | Gendarmerie | Zaptiye Karakolu | Gorodovoy Karakolu |
| İstasyon | Railway Station | Gare | Demiryolu İstasyonu | Vokzal |
| Su Şebekesi | Waterworks | Château d'eau | Su Nezareti Şebekesi | Vodoprovod |
| Mektep | Board School | École Communale | İbtidai Mektep | Zemstvo Okulu |
| Fabrika Bacası | Mill Chimney | Cheminée d'Usine | Fabrika Bacası | Fabrikanın Bacası |

## 55.6 Etki kanalları — kodda nereye takılır

| Kanal | Yer |
|---|---|
| Maaş/ödeme çarpanı | `stateManager.ts maasCarpanKalemleri` (531–570) yeni kalem → `hesaplaMaasYillik` + `maasKirilimHesapla` (Finans kırılımı) aynı kaynak |
| Yaşam gideri / gider | `giderKalemleriHesapla` (~2464) |
| Vergi | `isletme.ts vergiOrani` (~1058) çarpanlarına yeni kaynak |
| Satış-talep | `isletme.ts kesimEtkisi` (~410) kaynak listesine `DonemEtkisi` biçiminde yeni kaynak |
| Suç riski / yakalanma | suç/aranma yıllık işleme (`gameEngine.yilIlerlet` 8. adım) ve olay şans hesabı |
| Mutluluk / sağlık | yıllık durum uygulaması (`durumlariUygula` ile aynı yıllık blok) |
| Veba riski | `vebaBaslamaliMi` / `veba_olum_riski` çarpanı |
| Cemaat geliri | `game/cemaat.ts` (Din Adamı) gelir kalemi |
| Yıllık işleme | `gameEngine.yilIlerlet` içine **`sehirYillikUygula(state, yasArtisi)`** — `donemIlerlet` + `krizEtkisiUygula` (2112–2113) sonrası, `mulkGelirleriUygula` (2121) öncesi (`yonetimYillikUygula` 2158 yakını). Hapis/yolculuk/ölüm sonrası `break yilSonuBlogu` deseni korunur |
| Bütçe satırları | `butceKalemleriHesapla` (`gameEngine.ts` ~5378), `butceVeCebineKalan` (~5441), `finansGetir` (~2863), `ButceIkiSutun` — **tek kaynak**; Σgelir−Σgider = Kazanç |
| Dünya etkileri listesi | `dunyaFinansEtkileri` (~3896): aktif politika/bina satırları (mekanik sayısız metin) |
| Haber / Dünya Geçmişi | `haberleriUret`, `ulkeGecmisiEkle` (~1683); `UlkeGecmisiKaydi.tur` birliğine `yasa_cikti`, `yasa_kalkti`, `bina_bitti` eklenir |

**Ödeme akışı:** müdahale/nüfuz harcamaları `TurNakitAkisi` içinde ayrı bir "şehir harcaması" olarak yazılır (gameEngine 2054–2060 deseni); Kazanç tanımı bozulmaz.

## 55.7 API (yan uçlar; tur harcamaz; `game.routes.ts` 870–910 deseni)

| Uç | Ne yapar |
|---|---|
| `GET /:id/sehir` | Aktif politikalar, binalar, proje, gündem (şans), nüfuz + meslek nüfuzu, müdahale seçenekleri **önizlemeleriyle** (önce→sonra, nüfuz bedeli, kilit), öneri bölümü (aday listeleri, kilit) |
| `POST /:id/sehir/politika-mudahale` | `{ yon: "destekle"\|"engelle", kademe: 0\|1\|2 }` — rütbe ≥3, yılda bir, **nüfuz harcar** (zarsız); `gundem.sans` günceller |
| `POST /:id/sehir/bina-mudahale` | `{ yon: "hizlandir"\|"yavaslat"\|"karisma", kademe?: 0\|1\|2 }` — nüfuz harcar (zarsız); süre kayar |
| `POST /:id/sehir/oneri` | `{ tur: "yasa"\|"bina", id }` (id = aday politika/bina kimliği) — yeterli nüfuzla yasa/bina önerir (§55.15) |
| (genişleyen) `POST /:id/yonetim/etkilesim` | Mevcut uç; sonuçta nüfuz da artar (ayrı nüfuz ucu yok) |

Her mutasyondan sonra `oturumKaydet()`. Zorunlu karar penceresi gerektiren yasalar `yonetim_talep` kalıbında `OtoriteTalebi` ile gelir (talep varken `senaryoUret/secimUygula/yilGec` reddedilir).

## 55.8 Arayüz

- **Ana sayfa:** `KisayolKartlari.tsx` / özet alanına **"Şehir"** kartı: Saray Nüfuzu çubuğu, aktif politika çipleri (en çok 4), bina rozetleri (seviye + tahmini bitiş aralığı), gündemdeki yasa. **Mobilde sığmazsa** İlişkiler (`AileEkrani.tsx` / `AltGezinme.tsx`) altında sekme.
- Karta dokununca ekran/sayfa: politikalar, binalar, gündem, müdahale (destekle/engelle; hızlandır/yavaşlat/karışma) ve kademe bedelleri.
- **Strateji sayfası** (`StratejiSayfasi.tsx`, yönetim kartları): kral hattı kartında Saray Nüfuzu öne çıkar; kral ilişkisi ikincil görünür.
- **Pencere kuralı:** yeni karar pencereleri `/acilirekranred` şablonuyla (`KararKabuk.tsx`, `karar-kabuk.css`); yeni CSS yazılmaz.
- **YÜZEY KURALI:** zemin kahve, tablo/kart/satır yüzeyi krem (latte); kahve-üstüne-kahve YOK; sayı renkleri `renk-paleti.css` tokenları (`--c-arti/--c-eksi/--c-lacivert-1/--c-esik`; `-koyu` yalnız koyu zeminde).
- Açıklamalar `BilgiNotu.tsx` ("!"; mobilde satır içi); notlara mekanik sayı yazılmaz.

## 55.9 Şehir olayları (TR kaynak + EN ayna)

~%75 komik/absürt şık. `/olay-ekle` skill'i; metin uzunlukları: `metin` ≤110 (üst 140), şık ≤32 (50), `mesaj` ≤55 (80), `detay` ≤35 (50); mekanik eşik/oran/süre oyuncuya görünen metne yazılmaz; yasa dışı şık `suc_sinifi` taşır, açık pozitif `suc_artis` yok.

| Grup | Adet (öneri) | Not |
|---|---|---|
| Ortak politika (Orta Çağ 10 + Sanayi 10) | 20 × 2 = 40 | yasa yürürlükteyken tepki + sonuç; kapı `gerekliEtiketler: ["politika:<id>"]` |
| Ülkeye özgü politika (20 + 16) | 36 × 1 = 36 | |
| Bina (8 + 8) | 16 × 2 = 32 | inşaat sürerken + tamamlanınca; `bina:<id>:<n>` etiketi |
| Gündem/saray/nüfuz ortak | ~10 | gündem dedikodusu, kaldırma oylaması, saray entrikaları (`nufuz_artis`, `bina_sure`, `politika_sans` kullanır) |
| **Toplam şehir** | **~118** | Faz 5'te önce çekirdek ~50, kalan sonra |

Dosyalar: `data/olaylar/sehirPolitikaOlaylari.ts`, `sehirBinaOlaylari.ts` (+ `.en.ts` aynaları, `data/olaylar/index.ts` ve `i18n/olaylar/index.ts` kayıtları). Ağırlıklar düşük, `ton:"agir"` yalnız trajik olaylarda. Yeni kalıcı etiketler (`politika:`, `bina:`) tüketen taraf tanımlıdır (olay filtreleri) — "yetim etiket" yok.

## 55.10 Aile kökenleri (toplam 30)

### Kapsam
Yalnız oyun başında seçilen **köken** (`aileler.ts` `AILELER`): `ad` + `anlati`, sayısal profil, ve ailenin mesleğine bağlı yeni olaylar. Eş/çocuk/evlilik sistemi (§33, §47–50) **dokunulmaz**.

### Teknik kurallar
- **`id` ve `etiketler` (`aile:<etiket>`) SABİT.** Not: `aile:` etiketleri id'den farklı olabilir (`aile:isci`, `aile:din`, `aile:saray`, `aile:sirk`). `devamMeslegi` mantığı (aile mirası: +10 ün, +15 para, ×1,15 kalıcı maaş) aynen.
- `aile.ad` → `state.aile_meslegi` (stateManager 741) ve yatkınlık kaynak listesinde (188, 224) görünür. Eski kayıtlar eski adı taşır → `ESKI_AD→id` eşlemesi (`aileGetir`/yatkınlık yeniden hesapları için).
- **Ad kuralı:** istemci adı şablonlara yerleştirir (`"{0} Ailesinin Çocuğu"`); `aileKokAdi` sonundaki "Ailesi/Aile/Family" kelimesini atar (`client/src/aileAdi.ts`). Bu yüzden her yeni ad **isim öbeği** olmalı ve **"… Ailesi" / "… Aile" ile bitebilmeli**; çok uzun ad (>~34 karakter) yatkınlık listesinde ve açılışta sığmayabilir (`AcilisEkrani.tsx`; mobil kontrol).
- `{aile}` yer tutucusu (`olaySecici.ts` 207) yalnız **bir** olayda geçiyor (`sanayiTuccarYollari.ts`:275 "'{aile}' adı kaliteyle anılıyor"); uzun komik adla bozulmaması için o cümle kök adla yeniden yazılır.
- EN ad aynası `i18n/katalog.en.ts` "Aile meslekleri (ad)" bölümü (TR→EN eşleme); anlatı aynası TR metin → EN metin (anlatılar anahtar); TR değişince eski anahtarlar yetim kalır → hepsi birlikte yeniden yazılır, `scripts/ceviriDurumu.ts` ile denetlenir. **Mevcut testler:** `meslekYatkinlik.test.ts` (AILELER döngüsü; yatkınlık kademesi 8/4/2/−3 korunur), `cemaat.test.ts` (`aile_meslegi = "Din Adamı Ailesi"` — ad kullanan tek yer; bu test sabit metin kullandığı için kırılmaz ama güncel adla hizalanır).
- **Sayısal denge:** para/sağlık/ün/ahlak/mutluluk mevcut bantlarda (para/ün/ahlak ~±20, sağlık ~±10, mutluluk ~±12) ve `yatkinlikEtkisi` HER ailede 4 kategori (8/4/2/−3) **aynı kalır**; yeni 2 aile bu bantlarda.

### 30 ailelik liste (ad + taslak 1–2 cümle)
`{bolge}` yer tutucusu korunur. Metinler taslaktır (Faz 6'da son hâli; EN ayna ile birlikte). Sayısal profil değişmez (yeni ikisi hariç).

**Ciddi (8, ~%25):** adlar aynı kalır, metin kısa ve kuru-espirili.
| id | Ad | Çağ | Taslak metin |
|---|---|---|---|
| `ciftci` | Çiftçi | – | Ailen kuşaklardır {bolge} toprağını eker. Hasat kötü geçse de horoz yine şafakta öter. |
| `asker` | Asker | – | Baban da deden de {bolge} ordusunda görev yaptı; evde çorba bile rütbe sırasıyla dağıtılır. |
| `tuccar` | Tüccar | – | Ailen {bolge} çarşısında alıp satmaktan başka iş bilmez; beşiğin bile pazarlıkla alındı. |
| `din_adami` | Din Adamı | – | Ailen {bolge} cemaatine hizmet eder; sofrada dua uzundur, çorba hep soğuk. |
| `zanaatkar` | Zanaatkâr | Orta Çağ | Ailen {bolge}'de nesillerdir tezgâh başında; dedenin çekici evin en kıymetli eşyası. |
| `hekim` | Hekim | Orta Çağ | Ailen {bolge} halkını iyileştirir; evde kimse hasta olmaya cesaret edemez, kan alınır. |
| `sovalye` | Şövalye | Orta Çağ | Ailen {bolge}'de zırh taşır; atın yemi ailenin yemeğinden pahalı. |
| `kole` | Köle | Orta Çağ | Ailen {bolge}'de bir efendiye bağlıydı; özgürlük belgen elinde, adını bu kez kendin seçtin. |

**Komik/absürt (22, ~%75):** adlar yeni (isim öbeği + "Ailesi/Aile").
| id | Yeni ad | Çağ | Taslak metin |
|---|---|---|---|
| `soylu` | Kesesi Delik Soylu Ailesi | – | Armalar ihtişamlı, kasa boş; atalar şatoyu bile "geçici olarak" rehine verdi. |
| `sanatci` | Aç Ama Sanatçı Ailesi | – | Ailen {bolge}'de şiir yazar, sonra akşam yemeği için o şiiri satmaya çalışır. |
| `fabrika_iscisi` | Düdüğe Bağlı İşçi Ailesi | Sanayi | Ailenin saati fabrika düdüğüdür; yemek, uyku ve düğün hep düdükten sonra. |
| `denizci` | Karaya Basamayan Denizci Ailesi | Sanayi | Ailen karada da yalpalar; "denizde böyle değildi" evin deyimidir. |
| `madenci` | Köstebek Madenci Ailesi | Sanayi | Ailen güneşi yılda bir görür ve kamaşır; ama kömür kokusunu her yerde bulur. |
| `kacakci` | Yalan Beyan Ailesi | – | Ailen {bolge} gümrüğünden hep "sadece peynir" diyerek geçti; peynirin içini sorma. |
| `tefeci` | Faizi Sevgiyle Hesaplayan Aile | – | Evde doğum günü hediyesi bile vadeli gelir; sevgi yıllık %30'dur. |
| `katip` | Mürekkep Lekeli Kâtip Ailesi | Sanayi | Ailen {bolge}'nin bütün yazısını tutar; kimse okumaz ama herkes imza ister. |
| `cellat` | Mesai Bitmeyen Cellat Ailesi | – | Adınız duyulunca komşu selam vermez ama bayramda herkes çorba getirir. Nedense. |
| `saray_hizmetkari` | Kapı Dinleyen Hizmetkâr Ailesi | – | Sarayın her sırrını bilir, kimseye söylemezsiniz; yalnız pazarda, fısıltıyla. |
| `surgun` | Valizi Hazır Sürgün Ailesi | – | {bolge}'ye sürülerek geldiniz ve valizleri hiç açmadınız; bir sonraki sürgün yakın. |
| `haci` | Yolda Kaybolan Hacı Ailesi | Orta Çağ | Ailen hacca gitti, yol üç yıl sürdü; en çok yolu anlatır. |
| `soytari` | Krala Dil Çıkaran Soytarı Ailesi | Orta Çağ | Ailen krallara şaka yapmayı meslek edindi; çoğu hâlâ başı yerinde. |
| `muhendis` | Çizimi Patlayan Mühendis Ailesi | Sanayi | Ailen her şeyi "daha verimli" yapar; son köprü de bu yüzden iki yana çıkmaz. |
| `gazeteci` | Dedikodu Gazetesi Ailesi | Sanayi | Ailen önce haberi yazar, sonra olup olmadığına bakar; doğrulama ertesi gün gelir. |
| `sirk_ailesi` | Aslan Kaçıran Sirk Ailesi | Sanayi | Ailen sirkte doğdu, aslan çoktan kaçtı; alkış hâlâ kulaklarında. |
| `define_avcisi` | Haritası Yanlış Define Avcısı Ailesi | – | {bolge}'de her çukurda altın arar, tek bulduğu komşunun kuyusudur. |
| `falci` | Hep Tutmayan Falcı Ailesi | – | Ailen geleceği bilir; yarın ne olacağını hep dünden söyler. |
| `kumarbaz` | Zarı Yanlış Atan Aile | – | Servetini zarla kazandı, zarla yitirdi; evde sofra bile tura-yazı ile kurulur. |
| `tavuk_hirsizi` | Tavuk Hırsızı Ailesi | – | Ailen {bolge} kümesleri için bir efsanedir; horozlar bile adını bilir. |
| `hamamci` **(YENİ)** | Dedikoducu Hamamcı Ailesi | – | Ailen {bolge}'de her sırrı buharda duyar; hamamdan çıkan herkes bir şey öğrenmiştir. |
| `yalanci_sahit` **(YENİ)** | Yalancı Şahit Ailesi | – | Ailen mahkemede "şahidim" diyerek geçinir; kimin adına şahit olduğu hep karışır. |

**Yeni 2 ailenin profili (öneri, mevcut bant içinde):**
| id | para | sağlık | ün | ahlak | mutluluk | yatkınlık (8/4/2/−3) | etiketler |
|---|---|---|---|---|---|---|---|
| `hamamci` | −6 | +6 | −6 | 0 | +8 | zanaat 8 · ticaret 4 · din 2 · savas −3 | `aile:hamamci`, `dedikodu_agi` |
| `yalanci_sahit` | +10 | +2 | −12 | −14 | +2 | ticaret 8 · savas 4 · zanaat 2 · din −3 | `aile:yalanci_sahit`, `sahit_agi` |

(Yeni aileler mahkeme binası/politikalarıyla doğal sinerji kurar: `yalanci_sahit` ↔ `mahkeme`, `hamamci` ↔ `hamam`.)

**Çağ dağılımı (kontrol):** Orta Çağ-only 6 (kole, zanaatkâr, hekim, şövalye, hacı, soytarı), Sanayi-only 7 (fabrika, denizci, madenci, kâtip, mühendis, gazeteci, sirk), çağsız 17 → havuz Orta Çağ 23, Sanayi 24 (doğuşta `createCharacter` 669: `AILELER.filter(a => !a.cag || a.cag === cag)`, EŞİT ağırlıkla).

### Aile olayları (yeni; yalnız aile köken içeriği)
- Dosya: `data/olaylar/aileKokenOlaylari.ts` (+ `.en.ts`; `data/olaylar/index.ts` ve `i18n/olaylar/index.ts` kayıtları). **Her köken etiketi için (`aile:<etiket>`) 1 olay = 30 olay.**
- Konu: ailenin mesleği ↔ oyuncunun mesleği ilişkisine göre **mesleği etkileyen** durum (mirası sürdürme/reddetme, aile ağının işe yaraması, komik aile krizi, ünün kapıları açması/kapatması). Şıkların ~%75'i komik/absürt. Etkiler mevcut `SonucEtkisi` alanlarıyla (para, ün, kariyer puanı, ilişki deltaları…) — yeni alan gerekirse Faz 6'da belgelenir.
- **Zamanlama:** yaş **25–39**, ömürde en çok **2** kez (öneri: biri 25–31, biri 33–39). Sayaç etiketi `aile_koken_olayi_1`, `aile_koken_olayi_2`; aynı olay tekrar çıkmaz (`yasakliEtiketler` + çapraz-hayat tekrar önleme §36). Uygunluk: `gerekliEtiketler: ["aile:<etiket>"]`, `minYas: 25`, `maxYas: 39`.
- **Garanti:** docs §51–53 garanti tablosu kancası: 25–31 ve 33–39 pencerelerinde, sayaç etiketi yoksa, ilgili aile olayını **zorlanan olay kaskadına** sokar (yoksa havuzda nadir çıkabilir). Mevcut `aile.ts` (35 olay; `aile:` etiketli 18) ile konu çakışması taranır; tekrarlayan olay yazılmaz.
- Aile içeriği **şehir sistemine bağlanabilir** (yalnız olay uygunluğunda; ek mekanik yok): örn. `yalanci_sahit` + `bina:mahkeme:*` ek şık.

## 55.11 Test ve denge planı

- **Yeni testler:** `tests/sehir.test.ts` (doğuş: 1 politika + 1 bina; 4 yasa sınırı ve kaldırma oylaması; kaldırma kabulü slot açar; süre taban 6–15, toplam 2–25 sıkıştırma; tahmini aralık; müdahale rütbe≥3 kilidi; yasa gelince maliyet ×1,5/×1,25; nüfuz aşınma/kral değişimi; eski kayıt göçü), `tests/sehirButce.test.ts` (**Σgelir−Σgider = Kazanç**, ana ekran Kazanç = bütçe ekranı Kazanç; müdahale harcaması Kazanç tanımını bozmaz), aile: `tests/aileKoken.test.ts` (30 aile, çağ havuzu, `id/etiket` sabit, `ESKI_AD` eşlemesi, her etiket için olay var, yaş 25–39, ≤2 sayaç).
- **Etkilenen mevcut testler:** `gameFlow`, `tagMotoru`, `tonalDenge`, `mutlulukDengesi`, `yonetimBaglari`, `ekstraVergi`, `sehirYonetimi`, `meslekYatkinlik`, `cemaat`, `askerOdemeAdi` (TR metin değişmezleri taraması).
- **Denge ölçümü:** `scripts/simulateSehir.ts` (N=60, bilgi amaçlı; hedef yüzde uydurulmaz): kanal başına toplam etki dağılımı, nüfuz birikimi, bina bitiş süreleri (2–25 dağılımı), politika sayısı yaşam boyu.
- **Doğrulama komutları:** `cd server && npx tsc --noEmit`; `npx vitest run tests/<dosya>.test.ts`; `scripts/ceviriDurumu.ts`; `cd client && npm run build && npm run lint`; e2e duman (mobil 390×844 + PC 1440×900).

## 55.12 Uygulama aşamaları

| Faz | İş |
|---|---|
| 0 | **Bu belge** + CLAUDE.md indeks satırı — yapıldı |
| 1 | `state.sehir` + `data/sehir*.ts` katalogları + `sehirAdlari.ts` + `sehirYillikUygula` + doğuş + migrasyon + `tests/sehir.test.ts` |
| 2 | Etki kanalları + bütçe değişmezi testleri + `simulateSehir.ts` ölçümü (sayıları (ölç) işaretli yerlerde sabitle) |
| 3 | Müdahale mekaniği + nüfuz bağlantısı (`yonetimEtkilesimYap` genişletme) + API |
| 4 | İstemci: Şehir kartı + ekran + karar pencereleri (`/acilirekranred`), `types.ts` senkron |
| 5 | Şehir olayları TR+EN (önce çekirdek ~50, sonra kalan) |
| 6 | Aile: 30 aile (ad/metin TR+EN, `ESKI_AD`, 2 yeni aile) + aile köken olayları + garanti kancası |
| 7 | Docs/CLAUDE.md güncelleme (bu bölüm "tasarım"dan "yapıldı"ya), tam test |

## 55.13 Açık denge/karar noktaları

1. **Nüfuz kazanımı hızı** (§55.3: +6/+12/+20, −1/yıl aşınma) — kral etkileşim bekleme süreleri 3–4 yıl; gerekirse nüfuz için ayrı kısa bekleme (ölç).
2. **Kanal tavanı** ±%12 (4 politika + 3 bina aynı kanala yığılırsa).
3. **Müdahale bütçe yüzdeleri** (%10/%20/%35) ve kazanç ≤ 0 iken taban tutar; müdahale kilidinin politika+bina için **ortak** olması (öneri) mi yoksa ayrı mı.
4. **Kaldırma oylaması** baz şansı (%35) ve gündem aralıkları (8–14 yıl; karar 3–5 yıl).
5. **Uzun aile adları**: açılışta/yatkınlık listesinde sığma sınırı (~34 karakter) — taşan adlar kısaltılır.
6. **Docs ↔ kod çelişkisi:** savaş (kodda `SAVAS_YILLIK_IHTIMAL=0.45`, cooldown 5, süre 4) ve veba (`VEBA_ILK_YIL_YOK=12`, %5, zorunlu 50 yaş) docs §44'ten farklı; dönem etkileri koddaki sabitlerle hesaplanır.
7. Rütbe 3 = S3 eşiği meslek bazlı farklı yaşa denk gelir (Tüccar ~35, Asker güç 70 eşiği); kullanıcı "rütbe 3 sadece" dediği için ek eşik yok.

## 55.14 Uygulama durumu (Faz 1–7, 2026-12)

**Yapıldı.** Dosyalar: `data/sehir.ts` (kataloglar + `SEHIR_SABITLERI`), `game/sehir.ts` (saf mantık: doğuş, yıllık işleme, etki toplamı, müdahale, görünüm), `data/olaylar/sehirOlaylari.ts` (+ `i18n/olaylar/sehirOlaylari.en.ts`), `data/olaylar/aileKokenOlaylari.ts` (+ `.en.ts`), `components/SehirPenceresi.tsx`, testler `tests/sehir.test.ts` (güncel sayı için §55.15 v5), `tests/aileKoken.test.ts`, `e2e/tests/sehir.spec.ts`, ölçüm `scripts/simulateSehir.ts`.

**Gerçekleşen sabitler (`SEHIR_SABITLERI`):** en çok 4 politika / 3 bina / seviye ≤2; yeni yasa-kaldırma gündemi 8–14 yıl arayla, karar 3–5 yıl sonra; yasa kabul şansı 50, kaldırma 35 (5–95 sıkıştırılır); bina taban süre seviye 1 = 6–11, seviye 2 = 9–15 yıl, toplam 2–25; dönem etkileri savaş +3, veba +2, kıtlık +2, durgunluk +1, bolluk −1 yıl; kanal tavanı (politika+bina net) ±%12; müdahale rütbe ≥3, yılda bir; nüfuz yıllık −1, kral değişince ×0,5. Nüfuz bağışı +6/+12/+20, yağcılık +8, hizmet +5 (`gameEngine.ts NUFUZ_*`; yalnız kral hattı `yonetici`).

**Katalog:** çağ başına 10 ortak politika + ülke başına 4 özel (Orta Çağ 5 ülke = 20, Sanayi 4 ülke = 16), çağ başına 8 bina. Politika/bina adları çağ×ülkeye göre; İngilizce adlar/açıklamalar `i18n/katalog.en.ts` "Şehir sistemi" bloğunda (görünüm sunucuda `K(dil, …)` ile çevrilir; istemci kopyası gerekmez). `sehir.test.ts` her ad/varyant/açıklamanın çevirisini denetler.

**Etki zinciri:** etkiler mevcut merkezî çarpanlardan geçer (`giderKalemleriHesapla`, `maasCarpanKalemleri`, `vebaBaslamaliMi`, `dunyaFinansEtkileri`, `isletme.ts kesimEtkisi/vergiOrani`, `birlik.ts soldDonemCarpani`, `cemaat.ts cemaatDonemBilesik`); bu yüzden Σgelir − Σgider = Kazanç (ele kalan) değişmezi bozulmaz. Müdahale artık para harcamaz (nüfuz harcar, §55.15); Kazanç'a kalem eklenmez.

**API:** `GET /:id/sehir`, `POST /:id/sehir/politika-mudahale`, `POST /:id/sehir/bina-mudahale` (rate limiter sınırları `OYUN_LIMITI` / `YENI_OYUN_LIMITI` env ile ayarlanabilir; e2e `playwright.config.ts` bunu kullanır).

**Arayüz (2026-12 güncellemesi):** ayrı Şehir penceresi/kısayol karosu KALDIRILDI. Şehir artık **Çevre sayfasında** (`SehirBolumu.tsx` + `sehir-bolum.css`): PC'de üç sütun yan yana (Saray = kral/yönetici kartı + nüfuz · Şehir = yasalar/yapılar/gündem + kulis gücü seçici + "Yasa öner/Yapı öner" açılır bölümleri · Rakipler/Askerî Güç + Karanlık İşler); mobilde 2 sekme (Saray & Şehir · Rakipler & Karanlık; Asker'de "Güç & Karanlık"). Satırların kendi düğmesi vardır (Destekle/Engelle, Hızlandır/Yavaşlat, Öner) — tek dokunuşla uygulanır; kulis gücü (Hafif/Orta/Ağır) tek seçiciden gelir, önizleme satırdaki "!" ile açılır. Veri `stratejiVerisiYukle`'de `sehirGetir` ile yüklenir. Piyasa söylentileri Çevre'den **Mülkler**'e taşındı: listenin EN ÜSTÜNDE yatay bordo+altın şerit (`.mulk-soylenti`; PC iki söylenti yan yana, telefon tek satır; "!" hepsini açar).

**Şehir olayları:** **128 olay** (`OLAY_SEHIR`; 2026-12 sayımı, 112 + 16 saray isteği): ortak politika/bina + gündem/inşaat çekirdeği, 36 ülkeye özgü politika olayı (`sehir_<politika_id>`) ve ortak politika/bina başına 2. olay (`sehir_<id>_2`). Test: her politikaya ≥1, her binaya ≥2 olay, kapı etiketleri gerçek id'ye bağlı, EN ayna tam.

**Aile (Faz 6):**
- `aileler.ts`: **30 aile**; 8 ciddi ad aynı (Çiftçi, Asker, Tüccar, Din Adamı, Zanaatkâr, Hekim, Şövalye, Köle), kalan 20 eski aile komik adla yeniden yazıldı (+ `Tavuk Hırsızı Ailesi` aynı), **2 yeni**: `hamamci` ("Dedikoducu Hamamcı Ailesi", `aile:hamamci`), `yalanci_sahit` ("Yalancı Şahit Ailesi", `aile:yalanci_sahit`). `id` ve `aile:` etiketleri değişmedi; tüm anlatılar 1–2 cümle, mekanik sayı yok; ad ≤36 karakter (`aileKoken.test.ts`).
- **Eski kayıt göçü:** `ESKI_AILE_ADLARI` + `aileAdiniGuncelle` (`aileler.ts`); `eskiKayitGocu` `state.aile_meslegi` ve `yatkinlik_kaynaklari` içindeki eski adı günceller.
- **EN ayna:** ad + anlatı `i18n/katalog.en.ts` ve istemci kopyası `client/src/katalog.ts` (elle senkron); eski anlatı anahtarları silindi.
- `{aile}` yer tutucusu (`olaySecici.ts doldur`) "Ailesi/Aile/Family" son ekini atıp kök adı yazar.
- **Aile köken olayları:** `aile_kok_<id>`, **30 olay (her `aile:` etiketine 1)**, yaş 25–39, ~%75 komik şık, her olay ömürde bir kez. Mevcut `aile.ts` köken olaylarına (id `aile_koken_*`, 8 etiket) ek olarak çıkar; çakışma olmasın diye farklı ön ek. `yalanci_sahit` (`bina:mahkeme`) ve `hamamci` (`bina:hamam`) için şehir binasına bağlı kilitli dördüncü şık var. **Garanti:** `gameEngine.ts aileKokenGarantisiSec` — 33–39 yaşta olay hâlâ görülmediyse zorlanan olay kaskadına girer. Tasarımdaki "ömürde ≤2 olay / sayaç etiketi" tek olay/aile olduğundan gerekmedi (en çok 1).

**Saray Nüfuzu görünürlüğü:** `YonetimDurumu.sarayNufuzu` (sunucu `gameEngine.ts`, istemci `types.ts` elle senkron); Strateji sayfasında yalnız `yonetici` (kral) kartında, kral ilişki çubuğunun altında ince çubuk (mevcut `kariyer-iliski-bar*` sınıfları, yeni renk/CSS yok).

**Rütbe ≥3 kapısı testleri:** `sehir.test.ts` (motor reddi rütbe 2, geçiş rütbe 3; görünümde `kilit_politika` = `rutbe`) ve `e2e/tests/sehir.spec.ts` (rütbe düşükken müdahale düğmesi yok, "daha yüksek bir rütbe gerekir" notu).

**Açık işler:** yok (bu turla tasarımdaki kapsam tamamlandı; nüfuz ekonomisi güncellemesi §55.15). Bilinen kararsız testler (şehirden bağımsız): `hizipOlaylari` "23 yaşından önce zorlanmaz" ve rastgele ölüm kaynaklı `olumNedeni` seyrek flake; e2e `duman.spec.ts` ara sıra flake.

## 55.15 Saray Nüfuzu ekonomisi v2 (2026-12) — nüfuz harcanan güçtür

**Kural:** para yalnız Saray Nüfuzu içindir; müdahale artık para değil **nüfuz** harcar. KAZANÇ = ELE KALAN değişmezi aynen korunur (hiçbir yeni gelir/gider kalemi yok; etkiler mevcut merkezî çarpanlardan geçer).

**Nüfuz kaynakları (`game/sehir.ts`, `gameEngine.ts`):**
1. **Bağış** (kral hattı; v6'da iki kademe 40/100 → +5/+11, aşağıya bak) +6/+12/+20 → artık **ahlak bedeli** −2/−3/−5; yağcılık ahlak −3. **Yasa gündeme geldiği yıl bağış tutarı ×1,5, ertesi yıl ×1,25** (`SEHIR_SABITLERI.BAGIS_GUNDEM_CARPANI`) — parayı bir anda nüfuza basmayı pahalandırır. Hem `yonetimBagisKademeleri` hem uygulama aynı fonksiyondan gelir.
2. **Meslek rütbesi → yıllık ek nüfuz** (`meslekGucuNufuzu`, aşınmadan sonra; v3'te güç/pazar payı bandı kalktı, doğrudan rütbeye bağlandı): rütbe 1/2/3/4/5 → **0/+1/+2/+3/+4** (dört meslekte aynı; `rutbe_seviye − 1`). Yıllık aşınma −1 aynen → net −1/0/+1/+2/+3.
3. **Saray istekleri:** `sehir_istek_*` **16 olay** (çağ başına 8), kapı etiketi `sehir_saray_istegi` (`sonraki_saray_istegi_yili`, `SARAY_ISTEGI_ARALIGI` 6–10 yıl, rütbe ≥2). Üç şık: kabul (ahlak/para/şöhret bedeli, nüfuz +8…+14; v6: +14…+20) · pazarlık (+4…+7; v6: +6…+9) · ret (nüfuz kaybı; nadir akıllı ret küçük artı olabilir). Tamamlanınca `sarayIstegiTamamlandi` zamanlayıcıyı kurar.

**Müdahale = nüfuz harcaması:** Hafif/Orta/Ağır **6/12/20 nüfuz**; etki = taban **+10/+20/+30 puan** (yasa şansı) ya da **1/2/3 yıl** (bina süresi, en çok 4) × **verim `1 + nüfuz/100`** (×1–×2). Deterministik; Şehir penceresinde seçeneğin altında önizleme ("Geçme şansı %30 → %45 · −12 nüfuz"); nüfuz yetmezse kilitli. Rütbe ≥3 ve yılda bir kuralı aynen. Şehir olaylarında `politika_sans`/`bina_sure` de aynı verimle çarpılır.

**Öneri hakkı:** yasa için nüfuz ≥ **40** (bedel 12), bina için ≥ **30** (bedel 8); rütbe ≥3, yılda bir, gündem/inşaat boşken. Oyuncu aday listesinden seçer (`yasaAdaylari/binaAdaylari`, `yasaOner/binaOner`; API `POST /:id/sehir/oneri`). Eşikler `ONERI_NUFUZ_YASA/BINA`, bedeller `ONERI_BEDEL_YASA/BINA`.

**Güçlendirilmiş etkiler:** her politika tam 2 etki, her bina S1/S2'de 1–2 etki; büyüklükler önceki turdan ~%40 yüksek (ör. gelir +6…+10, suç/veba −7…−11, mutluluk +4…+8); `KANAL_TAVANI` 12 → **18**. Güncel değerler yalnız `data/sehir.ts`'te (koddaki sabit esastır).

**Testler:** `sehir.test.ts` 61 test (müdahale nüfuz düşer/para düşmez, önizleme = uygulanan, öneri eşikleri, bağış gündem çarpanı, meslek bantları, istek olayları). **Not:** olay sayısı 112 → 128.

### v3 (2026-12): rütbe bağlantısı ve çok gruplu etkiler
- **Nüfuz:** `NUFUZ_BANTLARI` silindi; yıllık ek nüfuz = rütbe kademesi − 1 (0–4), dört meslekte aynı (`game/sehir.ts meslekGucuNufuzu`, `birlik.ts rutbeIndeksi` ile aynı formül; birlik.ts sehir.ts'i içe aktardığı için yinelenir).
- **Etkiler (`data/sehir.ts`):** her politika 3 etkili (2–4 serbest, en az 2 farklı hedef), her bina seviye başına 3 etkili (2–3). Desenler: dört meslek artı/eksi (`herkes` gelir), 2 artı 1 eksi, 1 artı 2 eksi, klasik kazanan/kaybeden + `herkes` yan kanal. Tek etki 4–10 (binada S1 en az 2, en çok 12); `KANAL_TAVANI` 18. Güncel sayılar yalnız `data/sehir.ts`'te esastır.
- Testler: `sehir.test.ts` 62 test (etki sayısı/çeşitlilik, rütbe → nüfuz).

### v4 (2026-12): kral politikaları/binaları, vergi artıran–düşüren politikalar, binalar herkese artı
- **Kralı güçlendiren öğeler:** herkese `%10–15` eksi yazar; kralın kazancı **yazılmaz** (mekanik karşılığı yok, yalnız açıklama ima eder). Politikalar: Tuz Vergisi (`fr_gabelle`), Bıyık Vergisi, Düyun-ı Umumiye, Kale Harcı, İltizam, Pazar Vergisi (vergi/gider herkes +10…+13, yan kanal mutluluk/gelir −4). Binalar: Sur/Nöbet Kulesi (gider +10/+15), Karakol (vergi +10/+15), Fabrika Bacası (sağlık −10/−15). Oyuncu bunları gündemde **engelle**/inşaatta **yavaşlat** ile sınırlayabilir.
- **Vergiyi düşüren politikalar:** Şehir Hürriyet Beratı, Kârimî, Serbest Şehir, Tanzimat (vergi herkes −8…−9); vergiyi artıranlarla karşıt çift oluşturur.
- **Diğer binalar** çoğunlukla `herkes` kanallı ve oyuncuya artıdır (her seviyede en az 2 `herkes` etkisi, hepsi artı); meslek özel etkisi en çok 1 satır.
- **Politikaların en az %60'ı** gelir/gider/vergi kanallarında ≥3 meslek grubuna dokunur (`herkes` = 4; güncel katalogda yaklaşık %70). Tek etki üst sınırı 15 (`KANAL_TAVANI` 18).
- Testler: `sehir.test.ts` 65 test.

### v5 (2026-12): kral öğeleri öneri dışı, nüfuz ölçümü, metin uyumu
- **Kral bayrağı:** `PolitikaTanimi.kral` / `BinaTanimi.kral` (`data/sehir.ts`); 6 politika (`pazar_vergisi`, `biyik_vergisi`, `fr_gabelle`, `ey_kale_harci`, `os_duyun_kesintisi`, `os_iltizam`) + 3 bina (`sur_kulesi`, `karakol`, `baca`). `yasaAdaylari`/`binaAdaylari` bunları listelemez (oyuncu kendi zararına öneremez, kral binası seviye 2'ye de yükseltilemez; sunucu `yasaOner`/`binaOner` aynı listeyi doğruladığından reddeder). Rastgele gündem/inşaat (`politikaDongusu`/`binaDongusu`) kral öğelerini yine seçer; yürürlükteki kral yasası için **kaldırma teklifi** ve müdahale (engelle/yavaşlat) serbesttir. Kralda gizli karşılık yoktur (kullanıcı kararı). Bu 6 politika 2 etkilidir (v3'teki "her politika 3 etkili" ifadesi yalnız 47/56 politika için doğrudur; gerçek dağılım 2 etkili 6 · 3 etkili 47 · 4 etkili 3).
- **Nüfuz ölçümü:** `npx tsx scripts/simulateSehir.ts nufuz 200`; sonuçlar ve ayar düğmeleri `docs/simulasyon/sehir-nufuz-2026-12.md` (hedef yüzde konmadı). Özet: yalnız rütbeyle eşik 40'a rütbe 3'te ~42, rütbe 4'te ~20, rütbe 5'te ~13 yıl; saray istekleri rütbe 3'te bunu ~23 yıla indirir; sürekli Hafif müdahale eden rütbe 3 oyuncu eşiğe çoğunlukla varamaz.
- **Etki çeşitliliği:** "2 artı 1 eksi" ve "1 artı 2 eksi" desenleri **5'er** politikadır (eski "22/16" tahmini yanlıştı). `%60 ≥3 grup` ölçütü yalnız gelir/gider/vergi kanallarını sayar, `herkes` = 4 grup (38/56 ≈ %68); kullanıcı onaylı.
- **Metin uyumu:** politika/bina açıklamaları ve 128 olay metni etkilerle karşılaştırıldı; olay metinleri tutarlı, iki açıklama düzeltildi (`biyik_vergisi`, `en_tahil_tarifesi`; TR + `katalog.en.ts`). Gözlem (değişmedi): adında "Vergi/Resim" geçip `vergi` kanalı olmayan öğeler (`demiryolu_vergisi`, `sl_han_guvenligi`) temaya uygun ama adla etkisi birebir değil.
- **Saray isteği testi:** ret şıkkı nüfuzu düşürür; tek açık istisna `sehir_istek_borc` ("Krala zarı bırakmayı öner", %35'te +2).
- **UI:** yıllık ek nüfuz satırı rütbe adını gösterir ("Rütben (Yüzbaşı) …", `SehirGorunumu.rutbe_adi`); rütbe 1'de (+0) satır görünmez.
- Testler: `sehir.test.ts` 68 test (kral öneri kapısı, kral bayrağı kümesi, rütbe adı).

### v6 (2026-12): bağış 2 kademe, saray isteği ödülü, patron hattı kaldırıldı
- **Bağış iki kademe:** kral hattı bağışı sabit **40 / 100** (× `enflasyonCarpani` × yasa gündemi çarpanı ×1,5 / ×1,25 — çarpan kaldı); ahlak **−2 / −4**, kral ilişkisi **+5 / +10**; saray nüfuzu **+5 / +11** (`SEHIR_SABITLERI.BAGIS_NUFUZ`, tek kaynak: motor + `simulateSehir.ts` + test); %20 "yarım" sonuçta yarısı (en az 1). Bekleme 4 yıl, bıkkınlık ters tepmesi aynen. Tek tablo: `gameEngine.ts SEHIR_YONETICISI_ETKILESIMLERI`.
- **Saray istekleri (16 olay):** yalnız kabul ve pazarlık şıklarının nüfuzu ×1,5 (yarıdan yukarı): kabul başarı **14–20**, kabul başarısız 5–8, pazarlık başarı **6–9**, pazarlık başarısız 0–3; ret şıkları aynı (−4/−6; `sehir_istek_borc` ret %35 +2). Para/ahlak/şöhret bedelleri aynı → ödül büyüdü. Test sınırları buna göre.
- **Patron hattı kaldırıldı:** `YONETIM_ETKILESIMLERI.patron` ve `YonetimDurumu.patron`/`tekOtorite` silindi; dört meslek işletmeli olduğundan zaten görünmüyordu. `patron:*` etkileşimi "Geçersiz hat" hatası verir. `state.patron_iliski` alanı ve okuyucuları (Patronun Gözdesi hayat amacı, kötü işler, kişilik/konut bonusu, yıllık aşınma) ve yıllık "talep" sistemi aynen kalır.
- **Ölçüm (N=200, bilgi amaçlı):** `docs/simulasyon/sehir-nufuz-2026-12.md` v6. Özet: rütbe 2'de saray istekleriyle eşik 40'a ~45 yıl → ~30–32 yıl; Hafif müdahaleyle harcayan rütbe 3'te eşik 40'a hiç varamayanlar ~%54–58 → ~%7–8; bağış (4 yılda bir +11) hâlâ en hızlı yol (rütbe 2'de ~12 yıl).

### v7 (2026-12): Kazanç serisi bağış çarpanı, bütçede şehir etkisi, kira/yer gideri, hayır binası şöhreti, kademeli aşınma
- **Bağış tutarı** = taban (25/55) × enflasyon × yasa gündemi çarpanı × **Kazanç serisi çarpanı** (`bagisKazancCarpani`, `sehir.ts`). Ardışık `BAGIS_KAZANC_SERI_YIL`=2 yıl Kazanç (ekrandaki ele kalan; `butceVeCebineKalan().kazanc`) **25 × enflasyon**'u aşarsa ×1,5; **50 × enflasyon**'u aşarsa ayrıca ×1,5 (toplam ×2,25). Eşik enflasyonla ölçeklenir (yoksa uzun hayatta hep tetiklenir). Sayaç `state.sehir.bagis_seri` (yıl sonunda `bagisKazancSerisiGuncelle`, eski kayıtta alan yok = 0). Nüfuz/ilişki/ahlak aynı: zengin daha çok öder, aynı nüfuzu alır (para sink). Kademeler `BAGIS_KAZANC_KADEMELERI` dizisinde (yeni kademe = bir satır).
- **Bütçe ekranı:** `ButceKalemleri.sehir` (`sehirEtkiOzeti`) → `ButceIkiSutun` altında "🏛️ Şehir düzeni: gelir +%8 · yaşam ve kira gideri −%6 …" şeridi (krem yüzey; yalnız yüzde). Ana ekran dönem şeridindeki etiket de "yaşam ve kira gideri".
- **Etki tavanı (değişmedi, açıklama):** `sehirEtkiToplami` her kanalda oyuncuya uygulanan tüm etkileri (herkes + kendi mesleği; politika + bina) toplar, sonra ±`KANAL_TAVANI` (18) kırpar; fazlası boşa gider.
- **Gider kanalı artık kira + işletme yer giderini de kapsar:** `giderKalemleriHesapla` (yaşam + `konut` kirası), `dukkanGideri` / `isletmeYilIsle` depoMasrafi (Tüccar/Zanaatkâr "Dükkân giderleri"), `cemaatHesapla` binaBakim ("Cemaat giderleri"), `birlikHesapla` kislaBakim (Asker "Kışla bakımı") × `sehirCarpani(state,"gider")`. Yeni kalem yok; Kazanç = ele kalan değişmezi korunur.
- **Hayır binası şöhreti:** `HAYIR_BINALARI` (ibadethane, ibadethane_s, cesme, su_sebekesi, hamam, okul, mektep): inşaatı `hizlandir` ile desteklemek `HAYIR_SOHRET` = +1/+2/+3 şöhret (Hafif/Orta/Ağır); yavaşlatmak ve kral/ticari/idari binalar vermez. Müdahale önizlemesinde `bina_sohret` ve "+N şöhret" çipi.
- **Kademeli nüfuz aşınması:** `NUFUZ_ASINMA_KADEMELERI` [[0,1],[50,2],[75,3]]; `nufuzAsinmaMiktari`. Seçim ölçümü `docs/simulasyon/sehir-nufuz-2026-12.md` "v7".
- **Çip düzeltmesi:** Şehir penceresinde aynı kanaldaki `herkes` + meslek hedefli etkiler tek çipte toplanır; gider çipi "Yaşam ve kira gideri".

### v8 (2026-12): tavan 20, bağış 5 kademe ×1,3, istekler 4'e indi, görsel aşamalar, "kazançtan" etiketi kalktı
- **Etki tavanı `KANAL_TAVANI` 18 → 20** (v7'deki "18" ifadeleri geçersiz).
- **Bağış kazanç kademeleri:** eşikler **20 / 45 / 70 / 100 / 150** (× enflasyon), her aşılan kademe ardışık 2 yıl sonra tutarı **×1,3** (en çok ×1,3⁵ ≈ 3,71). v7'deki 25/50 ve ×1,5 geçersiz.
- **Kral istekleri (`SEHIR_ISTEKLERI`) her meslekte 4:** ortak `vergi_indirimi` + `sicil_temizligi`; Tüccar `gumruk_muafiyeti` + `tekel_ruhsati`; Zanaatkâr `hammadde_tahsisi` + `atolye_ruhsati`; Din Adamı `vakif_muafiyeti` + `kutsal_gun_imtiyazi`; Asker `levazim_muafiyeti` + `sefer_emri`. Kaldırılanlar: `rakibe_darbe`, `kredi_kefaleti`, `is_baglantisi`, `pazar_imtiyazi`, `resmi_siparis`, `bagis_izni`, `ek_kadro` (imtiyaz etkileri kodda durur, istekle verilmez).
- **Görsel aşamalar (yalnız gösterim):** `gundemAsamasi` (Teklif → Görüşme → Oylama, geçen sürenin oranı ≤%40 / ≤%80 / sonrası) ve `projeAsamasi` (Planlama < %25 · Yapım < %80 · Açılış); `SehirGorunumu.gundem.asama` / `bina_proje.asama`; Şehir penceresinde 3 adımlı şerit (`AsamaSeridi`).
- **Bütçede "Vergi (kazançtan)" → "Vergi"** (dört meslek ekranı).


### v9 (2026-12): gerçek aşama süreleri, yeni sıklıklar, bekleme 2 yıl, istek/yağcılık/hizmet değerleri
- **Ekranda sayaç yok:** Şehir penceresi başlıkları artık "(n/en çok)" yazmaz; yalnız liste DOLUNCA kısa not çıkar (yasa: mevcut yasa kaldırılmadan yenisi girmez; yapı: mevcut yapı bırakılmadan yenisi yapılmaz). `maks_politika/maks_bina` hâlâ görünümde var, istemci yalnız doluluk karşılaştırır.
- **Yasa gündemi (3 aşama):** Teklif `GUNDEM_TEKLIF_SURESI` 1–2 yıl → Görüşme `GUNDEM_GORUSME_SURESI` 1–2 yıl → Oylama `GUNDEM_OYLAMA_SURESI` 1 yıl (toplam 3–5, `gundemOlustur`). Süreler `SehirGundemi.teklif_yil/gorusme_yil`'da saklanır; eski kayıtlarda yoksa görsel aşama eski oran yoluna düşer. Kabul şansı (`sans`: yasa %50, kaldırma %35; oyuncu müdahalesi, olay `politika_sans`, nüfuz verimi ile değişir) HÂLÂ yalnız en sonda, karar yılında `Math.random()*100 < sans` ile atılır — yasa kendiliğinden geçmez. Yeni gündem aralığı `POLITIKA_ARALIGI` **8–12** yıl (eski 8–14).
- **Bina (4 aşama):** Planlama `BINA_PLAN_SURESI` 3–5 → Temel + İnşaat (birlikte "yapım", başlangıçta `BINA_YAPIM_SURESI` 10–12; Temel yapımın `TEMEL_ORANI` 0,25'i) → Tamamlama `BINA_TAMAMLAMA_SURESI` 1–2 yıl (`binaProjesiOlustur`, `projeSureleri`). Eski "Açılış" adı kalktı; şerit: Planlama · Temel · İnşaat · Tamamlama. `SehirBinaProjesi.plan_yil/son_yil` yeni alanlar (eski kayıtta toplamdan türetilir: plan ≈ %20, tamamlama 1). Yeni bina teklifi aralığı `BINA_ARALIGI` **4–8** yıl (eski 3–7). Seviye 1 ve 2 aynı süre aralığını kullanır (eski `TABAN_SURE` kalktı).
- **Yapım sınırı:** olaylar (savaş +3, veba/kıtlık +2, durgunluk +1, bolluk −1, olay `bina_sure`) ve müdahale yalnız YAPIM süresini kaydırır; yapım `SURE_MIN` **6** – `SURE_MAX` **25** yıl (planlama/tamamlama sabit), geçen yılın altına inmez (`projeSureKaydir`). Eski toplam 2–25 sınırı geçersiz.
- **Bekleme 2 yıl:** kral hattı bağış, hizmet ve yağcılık (`yalan`) `cooldownYil` hepsi **2** (eski 4/3/4). **Yağcılık nüfuzu 7** (eski 8), **hizmet nüfuzu 4** (eski 5); bağış +5/+11 aynı.
- **Saray isteği kabul ödülü 13–18** (eski 14–20; 16 olayın kabul başarı sayıları `13+(eski−14)×5/6` ile yeniden yazıldı); kabul başarısız 5–8, pazarlık 6–9, ret aynı.
- **Ölçüm notu:** `simulateSehir.ts` bağışçı davranışı artık 2 yılda bir +11 (para maliyeti modellenmez). Bağış kademeli Kazanç serisiyle pahalanır; yalnız nüfuz bakımından bakıldığında rütbe 3+ bağışçı ilk 10 yılda 70–87'ye, sonra ~97'ye oturur (bkz. `docs/simulasyon/sehir-nufuz-2026-12.md` "v9"). Asıl fren paradır; sıkı bir tavan istenirse bağış beklemesi (2→3/4) ya da bağış nüfuzu ilk düğmelerdir.

### v10 (2026-12): aşamaya bağlı müdahale, iki kademe, başlangıç şansı 40–55
- **Müdahale yalnız doğru aşamada:** yasada yalnız **Görüşme** aşamasında (Destekle / Engelle), gündem başına **tek kulis hakkı** (`SehirGundemi.mudahale_yapildi`); binada yalnız **yapım** aşamasında (Temel ve İnşaat; Planlama ve Tamamlama'da kapalı), **3–4 yılda bir** (`SEHIR_SABITLERI.BINA_MUDAHALE_ARALIGI`, `SehirBinaProjesi.sonraki_mudahale_yili`). `MudahaleKilidi` yeni değerler: `asama` (bu aşamada yok), `bekle` (hak kullanıldı / bekleme sürüyor). Rütbe ≥3 ve yıl kilidi (`mudahale_yili`, öneriyle ortak) aynen kalır.
- **İki kademe (Küçük / Büyük), yasa ve bina için aynı tablo (`MUDAHALE_SECENEKLERI`):** Küçük bedel 8 nüfuz · şans +10 puan · süre 2 yıl; Büyük bedel 20 nüfuz · şans +25 puan · süre 4 yıl. Etkiler nüfuz verimiyle (1 + nüfuz/100) çarpılır; süre kayması 1–6 yıl. Eski Hafif/Orta/Ağır (6/12/20) geçersiz. Hayır binası şöhreti `HAYIR_SOHRET` [1, 2] (Küçük/Büyük).
- **Geçme şansı:** yasa ve kaldırma oylamasının başlangıç şansı **%40–55** arası zarlanır (`YASA_SANS_ARALIGI`, `KALDIRMA_SANS_ARALIGI`; eski 50/35 geçersiz); olay `politika_sans`, müdahale ve nüfuz verimi kaydırır, zar yine yalnız oylamada atılır. Görünümde `gundem.sans` **Teklif aşamasında null**, Görüşme'den itibaren yüzde olarak görünür; Kulis önizlemesi de yalnız Görüşme'de gelir.
- **Bina tahmini bitişi:** `bina_proje.tahmini_bitis` = [yıl + tahmini kalan alt, üst]; yapım süresi savaş/veba/olay/baskıyla kaydıkça kayar. Şehir penceresi "Tahmini bitiş 1534–1538 · yaklaşık 3–5 yıl kaldı" yazar.
- **Ekran:** Kulis ve baskı bölümü kapalı olan eylemlerin NEDENİNİ yazar (yalnız görüşmede / yalnız yapımda / hak kullanıldı / N yıl bekle); açık olanlar iki kademeyle çıkar.

### v11 (2026-12): sabit etki, ayrı bedeller, bekleme 4 yıl, Görüşme uzadı, şans 36–51
- **Etki nüfuza göre DEĞİŞMEZ:** `sehirNufuzVerimi` ve `SehirGorunumu.nufuz_verimi` kaldırıldı. Kulis puanı ve baskı yılı sabit; nüfuz yalnız bedeli ödemeye yarar. Olay etkileri (`politika_sans`, `bina_sure`) da verimle çarpılmadan aynen uygulanır (süre kayması en çok ±4).
- **Bedeller (`MUDAHALE_SECENEKLERI`):** yasa kulisi Küçük **12** / Büyük **25** nüfuz (+10 / +25 şans puanı); bina baskısı Küçük **10** / Büyük **20** nüfuz (2 / 4 yıl). Görünümde `bedel_politika`, `bedel_bina`, `yeterli_politika`, `yeterli_bina`. v10'daki 8/20 geçersiz.
- **Bina baskısı beklemesi sabit 4 yıl** (`BINA_MUDAHALE_BEKLEME`; v10'daki 3–4 yıl geçersiz).
- **Yasa aşamaları:** Teklif **1** yıl, Görüşme **2–3** yıl, Oylama 1 yıl (toplam 4–5, ort. 4,5). v9'daki 1–2/1–2 geçersiz. Görüşme uzadığı için olaylar ve müdahale şansı kaydırabilir.
- **Başlangıç şansı %36–51** (`YASA_SANS_ARALIGI`, `KALDIRMA_SANS_ARALIGI`; v10'daki 40–55 geçersiz).
- **Ölçüm (`simulateSehir.ts dongu 400`, pasif oyuncu, 80 yıl, OÇ ≈ SD):** yasa gündemi hayatta ~5,3; başlangıçtan başlangıca ~14,4 yıl = oylama bitişinden sonra ~9,9 (8–12 aralığı) + gündem ~4,5 yıl; kabul oranı ~%42. Bina: hayatta ~3 tamamlanır; başlangıçtan başlangıca ~22,5 yıl = bitişten sonra ~6,0 (4–8 aralığı) + proje ~16,5 yıl (Planlama ~4 + yapım ~11 + Tamamlama ~1,5). Yani "8–12 / 4–8 yılda bir" süreyi OYLAMA/İNŞAAT BİTİŞİNDEN sayar; başlangıçtan başlangıca değil.

### v12 (2026-12): Görüşme 3–4 yıl, kulis eşiği 20, yeni aralıklar
- **Görüşme 3–4 yıl** (Teklif 1, Oylama 1; gündem 5–6 yıl, ort. 5,5).
- **Kararlara katılmak için asgari nüfuz 20** (`MUDAHALE_NUFUZ_ESIGI`; kulis ve bina baskısı için bedelden AYRI, `MudahaleKilidi` "nufuz"; görünümde `mudahale.esik_nufuz`). Eşik rütbeden sonra denetlenir.
- **Aralıklar (oylama / inşaat BİTİŞİNDEN sonra):** yasa `POLITIKA_ARALIGI` **5–8**, bina `BINA_ARALIGI` **4–7** (v9/v11'deki 8–12 ve 4–8 geçersiz). **Bina:** Planlama `BINA_PLAN_SURESI` **2–4**, yapım 10–12 (aynı), Tamamlama **1** yıl.
- **Ölçüm (`dongu 400`, pasif):** yasa başlangıçtan başlangıca ~12,0 yıl (bekleme ~6,5 + gündem ~5,5), hayatta ~6,7 gündem, kabul ~%44; bina başlangıçtan başlangıca ~20,5 yıl (bekleme ~5,5 + proje ~14,9: Planlama ~3 + yapım ~11 + Tamamlama 1), hayatta ~3,3 bina.
- **Not (rastgele olaylar):** şans/süreyi doğrudan etkileyen yalnız 3 olay var (`sehir_kulis_daveti`, `sehir_oylama_dedikodusu`, `sehir_insaat_ustasi`); gündem/inşaat sürerken yıl başına toplam ~%0,75 çıkıyorlar (yaklaşık 130 yılda bir). Ayrıca dönem olayları (savaş +3, veba/kıtlık +2, durgunluk +1, bolluk −1 yıl) bina yapım süresini kaydırır.

### v13 (2026-12): geçme bantları, yıllık dalgalanma + neden, inşaat olayları, bedel 15/30 (yasa) 12/25 (bina)
- **Geçme bantları (`GECME_BANTLARI`, `gecmeOlasiligi`):** gündemin saklanan değeri "destek" (5–95). Oylamada gerçek ihtimal banttan gelir: destek **<40 → %0 (kesin kalır)**, 40–49 → %30, 50–59 → %50, 60–69 → %70, 70–84 → %88, 85+ → %100. Ekranda yazan yüzde (`gundem.sans`) GERÇEK ihtimaldir, yanında bant etiketi (`gecme_etiketi`: kesin kalır · zor · dengeli · olası · güçlü · kesin geçer). Başlangıç desteği hâlâ %36–51 (≈ dörtte biri başlangıçta <40). Kulis önizlemesi de gerçek yüzdeyle (önce → sonra) yazar. Teklif aşamasında yüzde gizli. v10–v12'deki "şans = doğrudan ihtimal" geçersiz.
- **Yasa dalgalanması (`gundemDalgalan`):** gündem sürerken, başladığı yıl hariç her yıl %80 ihtimalle destek **±5–11** kayar; yanında kısa neden yazar (`GUNDEM_NEDENLERI`, 6 olumlu/6 olumsuz: kral istiyor/istemiyor, sarayda hoş karşılanmadı, karşı grup diretiyor, halkın tepkisi…). Kayıt `SehirGundemi.neden`; görünümde `gundem.neden` + `neden_yon`.
- **İnşaat olayları:** proje sürerken **2–3 yılda bir** olay: yapım **±2–3 yıl** kayar (`BINA_OLAY_ARALIGI`, `BINA_OLAY_SURESI`; yapım sınırı 6–25 geçerli), neden yazar (`BINA_NEDENLERI`: kral kaynak ayırdı, soylu bağış yaptı, ustalar hızlandırdı / malzeme gecikti, işçiler anlaşamadı, yağmur, ocakta göçük). Gerçek dönem olayları (savaş +3, veba +2, kıtlık +2, durgunluk +1, bolluk −1) de neden yazar (`donem: true` nedenler rastgele havuzda yok). Kayıt `SehirBinaProjesi.sonraki_olay_yili` / `neden`.
- **Kulis/baskı tablosu (`MUDAHALE_SECENEKLERI`):** yasa Küçük **15** / Büyük **30** nüfuz → destek **+15 / +30** (engelle −15 / −30); bina Küçük **12** / Büyük **25** nüfuz → yapım **2 / 4** yıl (hızlandır/yavaşlat). Asgari nüfuz eşiği 20 aynen; v11–v12'deki 12/25 (yasa) ve 10/20 (bina) geçersiz.
- **Ölçüm (`dongu 600`, pasif):** yasa başına ort. 3,4 dalgalanma; başlangıç desteği <40 ≈ %25, oylamada <40 ≈ %39; **pasif kabul oranı ≈ %28–29** (kulis olmadan yasa çoğunlukla kalır); inşaat başına ort. 5,8 olay; yapım payı ort. 11 yıl (olaylar simetrik, ortalamayı kaydırmaz). Yasa başlangıçtan başlangıca ~12 yıl, bina ~20,5 yıl (v12 aynı).

### v14 (2026-12): rütbe nüfuzu 0,5 adım, öneride rütbe şartı yok, öneri eşik/bedel, yasa dalgalanması ±5–11, kulis geri 15/30
- **Yıllık meslek nüfuzu = rütbe seviyesi × 0,5** (rütbe 1–5 → 0,5 / 1 / 1,5 / 2 / 2,5; eski rütbe−1 geçersiz). Nüfuz 1 ondalıkla saklanır (`nufuzDegistir`); ekranda tam sayıya yuvarlanır (`SehirGorunumu.saray_nufuzu` = alt tam sayı). Yıllık aşınma (kademeli 1/2/3) aynen durur: net yıllık rütbe 1 → −0,5 (≈0'da kalır), 2 → 0, 3 → +0,5, 4 → +1, 5 → +1,5.
- **Yasa / yapı önerisinde rütbe (kademe) şartı kalktı** (`oneriKilidi`); kulis ve baskı için rütbe ≥3 şartı sürer (`MUDAHALE_RUTBE`). Öneri nüfuz eşiği yasa **35**, yapı **45** (eski 40/30); öneri bedeli yasa **20**, yapı **30** (eski 12/8).
- **Yasa rastgele olay etkisi (yıllık dalgalanma) ±5–11** (`GUNDEM_DALGALANMA`, eski ±4–10); kulis etkisi DEĞİŞMEDİ: Küçük ±15 / Büyük ±30 destek, bedel 15/30 (bina baskısı 12/25, 2/4 yıl). (İlk uygulamada ±5/±11 yanlışlıkla kulise yazılmıştı; geri alındı.)
- **Ölçüm (`nufuz 150`):** yalnız rütbeyle ≥35 → rütbe 5 ~yıl 28–31, rütbe 4 ~yıl 40+, rütbe 3 hiç (≥30'a yıl 58'de %27–39); saray istekleriyle (kabul) rütbe 3 ≥40'a medyan ~24 yıl, rütbe 4 ~19, rütbe 5 ~16. Rütbe 1–2 yalnız rütbeyle nüfuz biriktirmez (~1).

### v15 (2026-12): bağış +5/+10, yağcılık +5, hizmet +3, ifşa −6, nüfuz ekranda ondalıklı
- Kral bağışı nüfuzu **+5 / +10** (`SEHIR_SABITLERI.BAGIS_NUFUZ`; eski +5/+11, v6 ve v8'deki +11 geçersiz); yarım sonuçta 3 / 5. Yağcılık nüfuzu **+5** (eski +7), hizmet **+3** (eski +4), yağcılık ifşasında nüfuz **−6** (eski −10). Bekleme hepsinde 2 yıl; yarım sonuçta yarısı (en az 1). Bıkkınlık ters tepmesi (nüfuz −4) aynı.
- **Nüfuz ondalıklı gösterilir:** saklanan değer 1 ondalık (0,5 rütbe adımı yüzünden); Şehir penceresi rozeti/kilit metinleri, Strateji sayfası çubuğu ve rütbe satırı tek ondalıkla yazar (TR virgül, EN nokta; tam sayıysa ondalık yok). Eşik karşılaştırmaları gerçek (ondalıklı) değerle yapılır.

### v16 (2026-12): bağış tutarı 45 / 95
- Kral bağışı taban tutarları **45 / 95** (eski 40/100; iki kademe arası oran ≈2,1×). Enflasyon, yasa gündemi ve Kazanç serisi çarpanları iki kademeye de aynı uygulandığı için oran korunur. Nüfuz +5/+10, ilişki +5/+10, ahlak −2/−4 aynı.
- **Kazanç serisi çarpanı (kontrol edildi):** 5 eşik 20/45/70/100/150 (× enflasyon), her biri ×1,3 (toplam en çok ×3,71); eşiği ardışık **2 yıl (v17: 3 yıl)** aşınca o eşiğin çarpanı devreye girer, bir yıl düşünce o eşiğin sayacı sıfırlanır (`bagisKazancSerisiGuncelle`, yıl sonu `gameEngine.ts`; ele kalan Kazanç ile). **v18: eşikler 20/40/60/80/120/200/300, her biri ×1,2 (en çok ×3,58); önceki 5 eşik/×1,3 geçersiz.**

### v17 (2026-12): Kazanç serisi 3 yıl
- Bağış Kazanç serisi çarpanı için eşiğin ardışık aşılması **3 yıl** (`BAGIS_KAZANC_SERI_YIL`, eski 2); eşikler ve ×1,3 çarpanı aynı. Önceki notlardaki "2 yıl" geçersiz.

### v18 (2026-12): bağış Kazanç eşikleri
- `BAGIS_KAZANC_KADEMELERI` = 20 / 40 / 60 / 80 / 120 / 200 / 300 (× enflasyon), her biri ×1,2 (hepsi aşılırsa ×3,58); seri 3 yıl aynı. Eski 20/45/70/100/150 ×1,3 geçersiz.

### v19 (2026-12): bağış tutarı 30 / 70, Kazanç eşikleri 11 basamak ×1,25
- Kral bağışı taban **30 / 70** (nüfuz +5/+10, ilişki +5/+10, ahlak −2/−4 aynı). `BAGIS_KAZANC_KADEMELERI` = 20/40/60/80/100/150/200/250/300/350/400 (× enflasyon), her biri ×1,25, seri 3 yıl; hepsi aşılırsa ×11,6. v16 (40/80, 45/95) ve v18 eşikleri geçersiz.

### v20 (2026-12): bağış tutarı 25 / 55
- Kral bağışı taban **25 / 55** (eski 30/70; iki kademe oranı 2,2×). Eşikler/çarpan/seri (v19) ve nüfuz/ilişki/ahlak aynı.

### v21 (2026-12): bağış Kazanç eşikleri 15…200, iki çarpan
- `BAGIS_KAZANC_KADEMELERI` = **15 / 25 / 35 / 45 / 55 / 65 / 80** (her biri ×1,15) + **100 / 150 / 200** (her biri ×1,35); × enflasyon, seri ardışık 3 yıl. Hepsi aşılırsa ×6,54 (1,15⁷ × 1,35³). v19'un 11 eşiği/×1,25 geçersiz.

### v22 (2026-12): ilk iki eşik çarpanı düşürüldü
- Bağış Kazanç eşiği çarpanları: **15 → ×1,05**, **25 → ×1,10**, 35/45/55/65/80 → ×1,15, 100/150/200 → ×1,35 (seri 3 yıl, eşikler aynı). Hepsi aşılırsa ×5,72. v21 "ilk yedisi ×1,15" geçersiz.

### v23 (2026-12): bağış ölçümü (kural değişmedi)
- Bota `SIM_BAGIS` davranışı eklendi (`simulateKapsamliHayat.ts`); sonuçlar `docs/simulasyon/sehir-nufuz-2026-12.md` "v23". Oyun sabitleri değişmedi.

### v24 (2026-12): kulis/baskı için kademeye göre asgari nüfuz (Küçük 25 / Büyük 35)
Eski ortak eşik (`MUDAHALE_NUFUZ_ESIGI` = 20) kalktı; şimdi `[25, 35]` (kademe 1, 2) ve hem yasa kulisi hem bina baskısı için geçerli. Eşik bedelden ayrı şart: etkin alt sınır = max(eşik, bedel); eşik harcanmaz. Bedeller (yasa 15/30, bina 12/25), etkiler (±15/±30 destek, ±2/±4 yıl), rütbe ≥3, gündem başına 1 kez / binada 4 yılda bir, öneri eşikleri (yasa 35 / yapı 45) AYNEN durur. Sunucu kademe eşiğini de zorlar (`mudahaleYeterli`), ekran seçenek başına `esik` ve `yeterli_*` yazar.

| Eylem | Bedel | ESKİ etkin alt sınır | YENİ alt sınır | Sonra en az kalan |
|---|---|---|---|---|
| Yasa kulisi — Küçük | 15 | 20 | **25** | 10 |
| Yasa kulisi — Büyük | 30 | 30 | **35** | 5 |
| Bina baskısı — Küçük | 12 | 20 | **25** | 13 |
| Bina baskısı — Büyük | 25 | 25 | **35** | 10 |

### v25 (2026-12): öneri alt sınırları +5 (yasa 40 / bina 50)
Yasa ve bina ÖNERME için gereken asgari Saray Nüfuzu 5'er arttı (`SEHIR_SABITLERI.ONERI_NUFUZ_YASA/BINA`). Bedeller (20/30), rütbe şartı yokluğu (yılda bir, kral öğeleri önerilemez) ve kulis/baskı eşikleri (25/35, v24) değişmedi.

| Eylem | Bedel (harcanır) | ESKİ asgari nüfuz | YENİ asgari nüfuz | Öneriden sonra en az kalan (yeni) |
|---|---|---|---|---|
| Yasa önerisi | 20 | 35 | **40** | 20 |
| Bina önerisi | 30 | 45 | **50** | 20 |

### v26 (2026-12): bina baskısı etkisi 2,5 / 5 yıl
`MUDAHALE_SECENEKLERI.yil` (yalnız bina; yasa kulisinin ±15/±30 desteği aynı): Küçük ±2 → **±2,5 yıl**, Büyük ±4 → **±5 yıl**. Bedeller (12/25), eşikler (25/35), 4 yılda bir bekleme ve yapım 6–25 yıl sınırı aynı. Süre kesirli kalabilir (`toplam_yil` 17,5 gibi); bina `gecen_yil ≥ toplam_yil` olunca biter, ekrandaki tahmini kalan süre yukarı yuvarlanır (`tahminAraligi`, `projeTahminiKalan`).

| Eylem | ESKİ etki | YENİ etki |
|---|---|---|
| Bina baskısı — Küçük | 2 yıl | **2,5 yıl** |
| Bina baskısı — Büyük | 4 yıl | **5 yıl** |
