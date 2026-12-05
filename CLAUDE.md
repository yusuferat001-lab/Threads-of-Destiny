# CLAUDE.md — Kader Çarkı (Threads of Destiny)

Türkçe, metin tabanlı, tarihi hayat simülasyonu (Orta Çağ / Sanayi Devrimi; Asker, Tüccar, Din Adamı, Zanaatkâr). `server/` = Node + Express 5 + TypeScript + Prisma (PostgreSQL), tüm kurallar burada; `client/` = React 19 + Vite, saf `useState`. İstemci `types.ts` sunucununkinin **elle senkronize** kopyasıdır — birini değiştirince ötekini de güncelle.

## Nasıl çalış (önemli)

- **KAZANÇ = ELE KALAN (DEĞİŞMEZ KURAL):** "Kazanç" her zaman oyuncunun ELİNE KALAN yıllık tutardır = meslek neti (ordu/cemaat/atölye/dükkân neti, çalışan/SUBAY maaşları düşülmüş) − YAŞAM − KİRA − evcil hayvan − kredi taksidi + mülk geliri. Ana ekrandaki Kazanç ile mesleğin bütçe ekranındaki Kazanç BİREBİR aynıdır. Kullanıcı "kazançtan vergi / yüzde / eşik / tavan" derse bu SON ele kalan tutardır; meslek netinden (yaşam ve subay düşülmeden) ASLA hesaplanmaz. Ortak vergi (v72, tüm meslekler) dahil her kazanç vergisi/kesintisi bu tanıma göre kazançtan alınır ve görüntülenen Kazanç vergi SONRASIdır. Tek kaynak: `gameEngine.ts butceVeCebineKalan` + `stateManager.ts pasifEkonomiUygula` + `birlik.ts hazinePayiKazanctan`.

- **YÜZEY KURALI (DEĞİŞMEZ): zemin KAHVE (mocha), tablo/kart/satır yüzeyi KREM (latte) — her ekranda.** Tabloyu/bütçeyi şeffaf bırakma, kahve üstüne doğrudan koyu yazı yazma. Yalnız mevcut tonlar: `--s-mocha-*` (zemin), `--s-latte-1/2/acik/kenar/yazi/soluk` ve karar penceresinde `--c-lk-*` (krem); krem üstünde sayı rengi açık-zemin değerleri (`--c-arti`, `--c-eksi`, `--c-lacivert-1`, `--c-esik`), `-koyu` değerler yalnız kahve/koyu zemin üstünde. Yeni ekran/sekme/tablo buna göre çizilir; ayrıntı `docs/referans/14-renk-paleti.md` başı.

- **Bu dosya kasıtlı olarak kısa.** Ayrıntılı oyun kuralları, formüller ve API tabloları `docs/referans/*.md` altında (aşağıdaki indeks). Hepsini okuma: önce `grep -n "anahtar kelime" docs/referans/*.md` ya da `grep -n "^## " docs/referans/<dosya>` ile bölümü bul, sonra `Read` ile yalnız o aralığı (`offset`/`limit`) oku.
- **Olay verisini (`server/src/data/olaylar/*.ts`, ~48.000 satır) ve `stateManager.ts`/`gameEngine.ts`'i baştan sona okuma.** Belirli bir olay için `grep -n 'id: "<olay_id>"' server/src/data/olaylar/*.ts`.
- **Asker v67 sonrası ayarlar (Yedinci–Onuncu ayar, `docs/referans/15` sonu):** teçhizat/kışla bakımı (kışla = kapasite×0,1), kademeli ganimet/yağma bantları, düşman taban+artış (`DUSMAN_PARAMETRELERI`), barışta nadir firar, görev er başı 0,63–0,75 (v71) (**`GOREV_GELIR_CARPANI` kaldırıldı — geri ekleme**), başlangıç parası min 20, ortak vergi (v72, tüm meslekler, Kazanç'tan) dilimleri 0–50/50–150/150–300/300+ = %5/10/15/20 (v70'in 600+ %30 dilimi ve Madde 8'deki 35/75/150/450 %25 değeri geçersiz), haydut/sınır ganimetinde de asker payı VAR (v71: büyük savaşla aynı, rütbeli oran). Güncel sayı için önce koddaki sabite (`data/birlik.ts`) bak.
- **v73 (2026-12) Asker/ekonomi güncellemesi:** büyük savaş ganimeti 4,0–5,3, er başı ×1,5, yağma 0,34/0,28/0,23, zafer sağlık 3–5; sefer ödenek 0,2 / er başı ×2 / ganimet BW+0,3 (65/35) / yer havuzu `{sefer_yeri}`; olay/şans/kötü iş parası `gelir_birikimi` → yıl sonunda Kazanç'a girer ve vergilenir (bütçede "Olay ve diğer gelir"); ev/yemek tabanı kademe 2; mağazada `techizat` kategorisi + geri satış (%60–75). Sayılar `docs/referans/15` sonu "v73" ve `06 §26`.
- **Asker seferi (v72):** her çağda ömürde bir kez sorulur, Reddet kesin; kabulde tüm ordu 5 yıl seferde (görev geliri 0, er başı ödeme ×3, yıllık yağma, tek seferlik ödenek), savaş sonucu ordu gücüne bağlı (taban %55, ±20); oyuncu savaş kıyas panelini görür. Sayılar ve zincir: `docs/referans/15` "v72 — Asker seferi"; ölçüm `docs/simulasyon/sefer-v72-2026-12.md`.
- **Asker (v67 Madde 1–7, `main`'de):** Asker'de **pazar payı, pazar rakibi, `pazar_musteri` ve komuta tonu YOK**; rütbe = kariyer puanı 55/115/210/340 + şöhret + askerî güç. Denge sayıları ve nedenleri: `docs/referans/15-asker-denge-ozeti-v50-v66.md` (üstteki özet kutusu). Çakışan sürümlerde (v69 ↔ v67) **v67 değerleri** geçerlidir (savaşta er başı ödeme ×2, kıtlık morali −1,5, bolluk 0). Asker balans değiştirince `simulateBirlik.ts` ile (N=60) bilgi amaçlı ölç; **kullanıcı vermediği hedef yüzde uydurma**.
- **Ordu sayfası/arayüz:** uzun not yerine `client/src/components/BilgiNotu.tsx` ("!" düğmesi; mobilde satır içi açılır) kullan; notlara mekanik sayı yazma. Moral/talimde "gelecek yıl" değişimi yıl işlemeyle **aynı fonksiyonlardan** (`birlikYil.ts gelecekYilDegisimi`) gelir — kopya formül yazma.
- **Bütçe ekranları (v67 Madde 8, yapıldı):** dört mesleğin bütçesi tek `ButceIkiSutun` bileşeni; satırlar sunucudan (`butce.kalemler` / `finans.kalemler`, `gameEngine.ts butceKalemleriHesapla`; Σgelir−Σgider = Kazanç) — istemcide satır dizme. Etiket yalnız **"Kazanç"**. Ganimet 3 satır (`GanimetDokumu`: toplam / askerlere %x / size kalan); çatışma ganimeti `ganimet_birikimi` ile yıl sonunda Kazanç'a girer, ortak vergi (tüm meslekler) marjinal 0–50 %5 · 50–150 %10 · 150–300 %15 · 300+ %20 (`HAZINE_KADEMELERI`, v72; eski 600+ %30 ve Madde 8'in 0–35…450+ %25 dilimleri geçersiz). Ganimet dökümünde "askerlere %x" büyük savaş zaferinde VE haydut/sınır ganimetinde dolu (v71: oran = politika − 10 puan + rütbe başına 5 puan; `ganimetPayOrani`).
- **Şehir politikası/bina/Saray Nüfuzu + 30 aile kökeni (uygulandı, `docs/referans/16-politika-bina-aile.md` §55.14):** `state.sehir` (en çok 4 politika / 3 bina), mantık `server/src/game/sehir.ts` (saf; stateManager'ı import etme), katalog `data/sehir.ts` (`SEHIR_SABITLERI`); etkiler mevcut merkezî çarpanlardan geçer (Kazanç = ele kalan değişmezi korunur), yeni etki için ayrı kalem uydurma. Aile: `aileler.ts` 30 aile, eski ad göçü `ESKI_AILE_ADLARI`; aile adını/metnini değiştirirsen `i18n/katalog.en.ts` + `client/src/katalog.ts` ikisini de güncelle. Açık işler §55.14 sonunda.
- **v75–v76 (2026-12) Asker ayarı:** `ER_MASRAFI` 0,22, `ERZAK_BIRIMI` 0,11, `ER_BASI_GELIR` 0,20, `SOLD` 12, görev er başı 0,65–0,77, `BARIS_YILLIK_ER` 1 (sabit +1 er/yıl). Büyük savaş zaferinde esir = er × %12–18 (tam sayı), zorunlu pencere Sat / İdam / Orduya kat (`birlikYil.esirSavasKarariUygula`, `EsirKarari.tsx`, `POST /:id/birlik/esir-karari`; esir başı 1,1 × enflasyon). **v76: Asker'de SERTLİK mekaniği YOK (geri ekleme)**; teçhizat bakımı 0,07/0,15/0,25; savaşta doğal moral düşüşü 0 (barış −0,5), ağır talim morali −4, kıtlık −1, revir +0,2/kademe, talim unutma −1/yıl, yeni er talimi 20. Ayrıntı `docs/referans/15` "v75" ve "v76".
- **v80 (2026-12):** kışla limitleri 40/80/140/220/400 (v81), bakım kapasite × 0,12 = 4,8/9,6/16,8/26,4/48, yükseltme 28/68/125/360 (v82: eklenen er başı 0,70→2,0 doğrusal); kademe etkileri 3 seviyeye göre (devşirme +1/+2/+3, talim alanı +1,5/+2,5/+4 ve tavan 70/77/83/90, revir ×4/3); esir %14–19, katılım morali −8 (`docs/referans/15` "v80"). **v77–v79 (2026-12):** revir/devşirme/talim alanı 3 kademe (fiyat 16/28/50 · 22/38/66 · 18/32/56; `docs/referans/15` "v79"). **v77–v78:** büyük savaş esir kararı yalnız Sat / Orduya kat (hepsi; İdam yok; satış 5 × enflasyon, katılan talim 40, moral −6); ordu ölçek gider bantları 200/400 (×1,1 / ×1,3), ganimet güç bantları 400/700 (×1 / ×0,8 / ×0,6). `docs/referans/15` "v77" ve "v78".
- **v74 (2026-12):** kral/yönetici "ekstra vergi" isteği GERİ GELDİ (işletmeli meslekler + Asker; 32 yaş, 9–13 yılda bir, ele kalan Kazanç ×1; Öde → Saray Nüfuzu +, Reddet → Saray Nüfuzu −, Rüşvet durur); yukarıdaki "v72: ekstra vergi KALDIRILDI" cümleleri bu noktada geçersiz, yüzdelik ortak Kazanç vergisi ayrıca durur. İlişki garantisi 30/48/62, zorunlu tanışma 20/34, sevgili süresi 2 yıl — `docs/referans/13` sonu "v74".
- **Bekleyen işler:** Madde 9 (mobil Mülkler: alt çubukta `AltGezinme onMulk`) ve Madde 10 (ekstra vergi tabanı artık ele kalan Kazanç: `yonetimYillikUygula(state, yasArtisi, yillikKazanc)`, `gameEngine.ts butceVeCebineKalan().kazanc` geçirilir; `son_dokum.net` okunmaz) YAPILDI — bekleyen iş yok. **v72:** kral/yönetici "ekstra vergi" isteği TÜM mesleklerde KALDIRILDI (Madde 10 ve v70'in "Asker'e de uygulanır" cümlesi geçersiz); dükkân/cemaat brüt-kâr vergisi de kalktı, yerine her meslekte aynı Kazanç-vergisi (en yüksek %20). **v70:** `SOLD` 12,5, ganimet bantları 350/600, ordu ölçeği gider bantları (`ER_OLCEK_GIDER_BANTLARI`) — bkz. docs/referans/15 "v70".
- **Çelişki kuralı:** docs'ta aynı konu birden çok tur güncellendi. Numarası/sürümü yüksek bölüm geçerlidir (ör. §45 v13 > §45 v8; §51–§53 > eski §13/§27). Bir sayıya güvenmeden önce koddaki sabiti de kontrol et.
- Mekanik değiştirince **ilgili test dosyasını** çalıştır (`cd server && npx vitest run tests/<dosya>.test.ts`); tüm paket bu ortamda çok uzun sürebilir. Sunucu tarafı tip kontrolü: `cd server && npx tsc --noEmit`.
- **Yeni ekran/özellik eklerken sayı renklerini `docs/referans/14-renk-paleti.md` + `client/src/renk-paleti.css`'ten al; yeni renk uydurma.**
- Mekanik/sabit değişince `docs/referans/` içindeki ilgili bölümü de güncelle (§ numarasını koru, yeni tur notunu bölüm sonuna ekle).
- **KESİN KURAL — oyunda hiçbir yerde kahve üstüne kahve YOK:** koyu/orta kahve zemin üzerine kahve renkli kart, kutu, düğme, çip ya da yazı konmaz. Koyu kahve çerçeve üstünde yalnız kahveli latte/krem yüzey (`--c-lk-1/2`), bordo (`#82202a → #591219`) ve altın vurgu kullanılır; yazı koyu zeminde krem, açık (latte) yüzeyde koyu kahve olur. Kart ile zemin arasında belirgin açıklık farkı şart. Yeni ekranda `/acilirekranred` şablonunu kullan; renkleri `renk-paleti.css` tokenlarından al.
- **Oyuncuya "sold" yazma:** asker ödemesinin adı çağ+ülkeye göre yereldir (`data/birlik.ts MAAS_ADLARI`: Ulûfe, Löhnung, Roga, Soldée, Prêt, Mevacib, Jalovanye…; savaşta da değişmez). Doktrin çipleri/ana ekran/bütçe hep bu adı kullanır; `tests/askerOdemeAdi.test.ts` tüm TR metin değişmezlerini tarar.
- Yeni oyuncuya görünen metinlere mekanik eşik/süre/oran yazma; TR kaynak kanoniktir, İngilizce aynası `server/src/i18n/olaylar/*.en.ts` (§30).
- **Yeni açılır ekran / karar penceresi:** `/acilirekranred` skill'i (`.claude/skills/acilirekranred/`: SKILL.md, kopyala-yapıştır `ornek.tsx`, tarayıcıda açılan `onizleme.html`). Bileşenler `client/src/components/KararKabuk.tsx`, stil `client/src/karar-kabuk.css`; yeni CSS yazma, şablonu kullan.
- Yeni olay eklemek için `/olay-ekle` skill'ini kullan (`.claude/skills/olay-ekle`). Her `.ts` düzenlemesinden sonra sunucu tip kontrolünü bir hook çalıştırır (`.claude/settings.json`).

## Referans indeksi (`docs/referans/`)

| Dosya | Bölümler (§) | İçerik |
|---|---|---|
| `01-mimari-ve-api.md` | 0, 2, 3 | Oyun tanımı, oturum/katman mimarisi, **tüm API endpoint'leri** |
| `02-state-ve-olay-semasi.md` | 4–8 | `CharacterState` alanları, `SonucEtkisi`, `OlayTanimi`/`OlaySecenegi`, olay dosya haritası, etiket taksonomisi |
| `03-tur-motoru-ve-formuller.md` | 9–15 | Tur çözümleme sırası, onTepki, zorlanan olay kaskadı, olay seçim algoritması, **sayısal sabitler/formüller**, rütbe, şehir yönetimi |
| `04-katalog-ve-alt-sistemler.md` | 16–18 | Çağ/bölge/aile/kişilik/konut/mülk/hizip katalogları, hapis-yolculuk-aranma, ölüm-skor-amaçlar-liderlik |
| `05-istemci-db-test.md` | 19–22, 24 | İstemci mimarisi/ekranlar/CSS, Prisma şeması, moderasyon, test & analiz araçları, bilinen tutarsızlıklar |
| `06-sosyal-magaza-dunya.md` | 25–27 | Sosyalleşme mekânları, mağaza/envanter, savaş/veba/dünya olayları |
| `07-deploy-ayarlar-i18n-basarim.md` | 28–32 | Render deploy, ayarlar & geri bildirim, **TR/EN çeviri katmanı**, başarımlar, istatistik |
| `08-aile-rakip-yonetim.md` | 33–35 | Aile etkileşimleri, rakipler/hediye/tefeci, Kariyer & yönetim bağları |
| `09-olay-sistemleri.md` | 36–41 | Çapraz-hayat tekrar önleme, gecikmiş takip, bölgesel bonus, gizli sistemler, meslek yatkınlığı, kişilik |
| `10-test-turu-pazar-donemler.md` | 42–44 | Test turu düzeltmeleri, meslek pazarı & karanlık işler, dünya dönemleri |
| `11-isletme.md` | 45 | **Meslek işletmesi** (Tüccar/Zanaatkâr/Din Adamı), v8→v33 tüm sürüm notları |
| `12-gosterge-pc-aile2-hayvan-aranma.md` | 47, 48, 49, 50, 47 (Aranma II) | Gösterge detay, PC olay kutusu, eş/evlilik/doğum, evcil hayvan, aranma sistemi (not: iki ayrı §47 var) |
| `13-garanti-sink-tema.md` | 51–53 | Olay garanti tabloları, geç oyun sink'leri/ekstra vergi/mağaza vitrini, PC tema |
| `15-asker-denge-ozeti-v50-v66.md` | 54 | **Asker denge turu özeti (v50–v69 + v67 Madde 1–8; en üstteki "GÜNCEL DURUM ÖZETİ" kutusu ve dosya sonundaki "v67 — Madde N" bölümleri geçerli)**: güncel sayılar, düşman yüzdeleri (±%5 sapma, ±%6,5 tahmin / Keşif ±%2,5, ±%4 zar), zafer serisi, yapılanlar/yapılmayanlar |
| `16-politika-bina-aile.md` | 55 | **UYGULANDI (§55.14 güncel durum):** şehir politikaları (çağ başına 10 ortak + ülke başına 4 özel, en çok 4 aktif), şehir binaları (çağ başına 8, en çok 3, seviye 1–2, süre 2–25 yıl), Saray Nüfuzu, 30 aile kökeni (komik ad/metin) + aile köken olayları (25–39 yaş) |
| `14-renk-paleti.md` | — | **Sayı/değer renk paleti** (yeşil gelir/artı, kırmızı gider/eksi, lacivert durum, eflatun şart/eşik); yeni ekran/özellikte uy |

Sık sorulan: "bir endpoint ne yapar" → 01 · "bir alan ne anlama gelir" → 02 · "tur nasıl çözülür / formül" → 03 · "ekonomi/işletme sayısı" → 11 + 13 · "çeviri nasıl eklenir" → 07 (§30).

## Mimari özet

- **KAZANÇ = ELE KALAN (DEĞİŞMEZ KURAL):** "Kazanç" her zaman oyuncunun ELİNE KALAN yıllık tutardır = meslek neti (ordu/cemaat/atölye/dükkân neti, çalışan/SUBAY maaşları düşülmüş) − YAŞAM − KİRA − evcil hayvan − kredi taksidi + mülk geliri. Ana ekrandaki Kazanç ile mesleğin bütçe ekranındaki Kazanç BİREBİR aynıdır. Kullanıcı "kazançtan vergi / yüzde / eşik / tavan" derse bu SON ele kalan tutardır; meslek netinden (yaşam ve subay düşülmeden) ASLA hesaplanmaz. Ortak vergi (v72, tüm meslekler) dahil her kazanç vergisi/kesintisi bu tanıma göre kazançtan alınır ve görüntülenen Kazanç vergi SONRASIdır. Tek kaynak: `gameEngine.ts butceVeCebineKalan` + `stateManager.ts pasifEkonomiUygula` + `birlik.ts hazinePayiKazanctan`.

- Her karakter bir `CharacterState` (UUID). Bellekte `Map<id, Oturum>` + PostgreSQL `Session.data` (tam JSON); her mutasyondan sonra `oturumKaydet()`. Sunucu açılışında aktif oturumlar yüklenir.
- Katmanlar: `routes/*.routes.ts` → `game/gameEngine.ts` (orkestrasyon, tur çözümleme, zorlanan olay kaskadı) → `game/stateManager.ts` (saf formüller) → `game/olaySecici.ts` (olay seçimi) → `data/olaylar/*.ts` (statik olay verisi) → `db/*Repository.ts`.
- Tur akışı: `POST /:id/scenario` (olay üret) → `POST /:id/choice` (seçimi uygula, zar, deltalar, yıl ilerlet). Tur harcamayan yan uçlar (mülk, mağaza, konut, işletme, ilişkiler…) için bkz. docs/01.
- Oyunun asıl durum makinesi `state.etiketler` (string etiketler): olay uygunluğu, seçenek kilitleri, havuz kilitleri (`hapiste`, `yolculukta`, `kacak`, `veba_hastasi`) bunun üzerinden yürür.
- Olay verisinde **yasa dışı şıklar** `suc_sinifi` taşır, açık pozitif `suc_artis` yazılmaz (§9 adım 3.5). Para/mutluluk deltaları için denge guardrail testi var (`mutlulukDengesi.test.ts`).

## 1. Depo Yapısı & Komutlar

> **KAZANÇ = ELE KALAN (DEĞİŞMEZ KURAL):** "Kazanç" her zaman oyuncunun ELİNE KALAN yıllık tutardır = meslek neti (ordu/cemaat/atölye/dükkân neti, çalışan/SUBAY maaşları düşülmüş) − YAŞAM − KİRA − evcil hayvan − kredi taksidi + mülk geliri. Ana ekrandaki Kazanç ile mesleğin bütçe ekranındaki Kazanç BİREBİR aynıdır. Kullanıcı "kazançtan vergi / yüzde / eşik / tavan" derse bu SON ele kalan tutardır; meslek netinden (yaşam ve subay düşülmeden) ASLA hesaplanmaz. Ortak vergi (v72, tüm meslekler) dahil her kazanç vergisi/kesintisi bu tanıma göre kazançtan alınır ve görüntülenen Kazanç vergi SONRASIdır. Tek kaynak: `gameEngine.ts butceVeCebineKalan` + `stateManager.ts pasifEkonomiUygula` + `birlik.ts hazinePayiKazanctan`.

```
server/   Node.js + Express 5 + TypeScript + Prisma (PostgreSQL) — oyun motoru, tüm kurallar burada
client/   React 19 + Vite + TypeScript — saf useState tabanlı, Redux/Router YOK
```

Git deposudur; geliştirme dalı ve push kuralları oturum talimatında verilir. Test/derleme için komutlar aşağıda.

| Komut | Konum | Ne yapar |
|---|---|---|
| `npm run dev` | server/ | `tsx watch src/server.ts` — API sunucusu (varsayılan :3001) |
| `npm run dev` | client/ | Vite dev server (varsayılan :5180, README'de belirtilen) |
| `npm test` | server/ | `vitest run` — 87 test dosyası, ~1300 test (bkz. §22) |
| `npm test` | e2e/ | **Playwright duman testleri (mobil 390×844 + PC 1440×900)**: önce `cd client && npm run build` (server/public'e), sonra `cd e2e && npm install && npx playwright install chromium && npm test` — bellek-içi sunucuyu kendisi başlatır; CI'da ayrı "E2E" işi. Ayrıntı: docs/05 §22 |
| `npm run build` / `start` | server/ | `tsc` derleme / `node dist/server.js` |
| `npm run simulate` | server/ | `scripts/simulateEconomy.ts` — ekonomiyi bin ömür simüle eder |
| `npm run analyze-olaylar` | server/ | `scripts/analyzeOlaylar.ts` — olay bankası istatistikleri (bölge/meslek/yaş dağılımı, gerçek `olaySec()` ile simülasyon) |
| `npm run build` / `lint` | client/ | `tsc -b && vite build` / `oxlint` |
| `npm run dev:bellek` | server/ | **PostgreSQL'siz** yerel deneme: Prisma bellek-içi taklitle (`scripts/yerel.ts` + `_simPrismaStub.ts`) çalışır; ilerleme/skor sunucu kapanınca silinir. Kökteki `yerel-baslat.bat` (Windows) / `yerel-baslat.sh` (Mac/Linux) bunu + istemciyi başlatıp tarayıcıyı açar; kılavuz: `YEREL.md` |
| `npm run db:local` | server/ | **Gömülü (portable) PostgreSQL — Docker/kurulum gerektirmez.** `embedded-postgres` (devDep) `server/.localdb`'de bir cluster çalıştırır (localhost:5432, `postgres`/`kader`, db `kadercarki`); ilk çalıştırmada cluster + db'yi kurar. Ayrı terminalde açık bırak, sonra `npm run dev`. `scripts/localDb.ts` — Windows sistem yereli ASCII-dışı olduğundan `initdbFlags:['--locale=C','--encoding=UTF8']` şart. `.localdb` gitignore'da |
| `npm run db:setup` | server/ | `prisma generate && prisma migrate deploy` — `db:local` çalışırken şemayı kurar |
| `npx prisma migrate deploy` | server/ | PostgreSQL şemasını kurar (önce yerelde bir Postgres + `DATABASE_URL` gerekir) |

`.env` (server/): `DATABASE_URL="postgresql://.../kadercarki"` (yerelde: en kolayı `npm run db:local` → `postgresql://postgres:kader@localhost:5432/kadercarki`; alternatif Docker Postgres ya da Neon dev branch — `.env.example`'a bak), `PORT=3001`. CORS için `CORS_ORIGIN` (virgülle ayrılmış origin listesi, yoksa `http://localhost:5173`). Geri bildirim (§29) için opsiyonel: `GERI_BILDIRIM_ANAHTARI` (`GET /api/geri-bildirim?key=` okuma anahtarı; boşsa 403 — yazma anahtarsız Neon'a çalışır), `GERI_BILDIRIM_WEBHOOK_URL` (Discord webhook ya da Telegram sendMessage URL'si — opsiyonel anlık haber), `GERI_BILDIRIM_TELEGRAM_CHAT_ID`. İstatistik (§32) için opsiyonel: `ISTATISTIK_ANAHTARI` (`GET /api/istatistik[/panel]?key=` okuma anahtarı; boşsa uç 403).

## 23. Yeni Bir Olay Eklerken Kontrol Listesi

1. İlgili tema dosyasını seç (§7 tablosu) — yoksa `genel.ts`'e ekle.
2. `OlayTanimi` şemasına uy (§6); `id` benzersiz ve açıklayıcı olsun (proje kuralına göre önekli: `oc_`, `sd_`, `kg_`, `hizip_`, `derinlik_`, `gizem_` vb. temaya göre değişir — dosyadaki mevcut id'lerin önekine bak).
3. Uygunluk filtrelerini (`cag/bolgeler/meslekler/min-max*/gerekli*`) mümkün olduğunca dar ama gereksiz kısıtsız tut — çok kısıtlı olay havuzda nadiren çıkar.
4. Her seçenek için `basariliSonuc`/`basarisizSonuc.mesaj` **zorunlu**; `{placeholder}` kullanacaksan §6 listesindeki isimlerden seç.
   **Metin uzunluğu (2026-10 kısaltma turu, tüm banka bu hedefe çekildi):** olay `metin` ≤ ~110 karakter (üst sınır 140), şık ≤ ~32 (50), `mesaj` ≤ ~55 (80), `detay` ≤ ~35 (50), `kilitAciklamasi` ≤ 60; İngilizce aynalarda ~%10 pay. Dolgu cümlesi, süs sıfat ve tekrar yazma; yeni olay eski olaylardan uzun olmasın.
5. Stat delta'ları dengeli tut — mevcut olaylarda tipik aralık ±5..±25 (para hariç, para meslek/döneme göre değişir); aşırı büyük tek-olay etkisi dengeyi bozar.
6. Yeni bir `etiket_ekle` kalıcı bir sistem başlatıyorsa (yeni bir "X_tamamlandi" / "X_basladi" durumu), o etiketi tüketen/kontrol eden karşı tarafı da (başka bir olayda `gerekliEtiketler` veya gameEngine'de bir zorlanan-olay kuralı) unutma — yoksa etiket "yetim" kalır.
7. `agirlik` belirtmezsen 1 sayılır; çok sık/az çıkmasını istiyorsan açıkça ayarla. `ton:"agir"` trajik/travmatik olaylara koy (art arda gelmesi otomatik azaltılır, §12).
8. Yeni olayı `data/olaylar/index.ts`'teki ilgili `OLAY_*` dizisi zaten export ediyorsa (dosya zaten `OLAY_BANKASI`'na dahilse) ekstra kayıt gerekmez — sadece dosyanın kendi dizisine ekle.
9. `npm test` çalıştır (özellikle `tagMotoru.test.ts`, `tonalDenge.test.ts`, `gameFlow.test.ts`).
