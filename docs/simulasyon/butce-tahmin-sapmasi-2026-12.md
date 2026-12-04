# Bütçe tahmini ≠ gerçekleşen — teşhis ve düzeltme (2026-12)

Kapsam: Tüccar ve Zanaatkâr, Orta Çağ ve Sanayi Devrimi. Bot hayatları `server/scripts/simulateKapsamliHayat.ts` ile (tur başına tahmin `isletmeButcesi` vs gerçek `isletmeYilIsleIc`). "Mutabakat" = gerçek net − tahmin net, yıl başına (negatif: gerçek tahminden düşük çıktı).

## Teşhis (önce, N=400 hayat/kombinasyon)
Sapmanın ana kaynağı **tahminin satışı depo kapasitesine bağlamaması** (tahmin sattığı kadar malı depoda tutacağını varsayıyor; gerçekte yıl sonu satışı depodaki mal ile sınırlı). Stok yetmeyen yıl oranı %17–41 (`stok_bitti`). Hırsızlık/baskın (`nakitHasar`) ve çalışan kaybı (`ekstraGider`) küçük kalem, ama tahminde hiç yoktu. Bot bazı yıllarda depoyu tam doldurmuyor (`alim_yetersiz`) — bu oyuncu davranışı, tahmine alınmadı.

## Yapılan (commit "Bütçe tahmini: eşya bakımı, borç faizi, öngörülmeyen kayıplar…")
- `isletmeButcesi`: toplam tahmin satışı `depoKapasitesi` ile sınırlı (gerçek yıl işlemedeki sıra: müşteri tavanı → üretim tavanı → depo).
- Yeni bütçe satırı **Öngörülmeyen kayıplar** (`ongorulmeyen`, yalnız Tüccar/Zanaatkâr): dış hırsızlık ve rakip baskınının olasılık × ortalama nakit hasarı (takvim ortalaması, Koruma etkisi dahil; ilk 7 yıl 0). Oyuncuya yüzde yazılmaz.
- Yeni satır **Eşya bakımı** (`esya_bakim`, tüm meslekler): lüks/sanat/binek periyodik bakım masrafının yıllıklaştırılmışı.
- Yeni satır **Borç faizi** (`borc_faizi`, tüm meslekler; yalnız nakit < 0): gerçek yıl işlemedeki aynı formül (`borcFaiziYillik`, tek kaynak).
- Σgelir − Σgider = Kazanç korunur; ana ekran Kazanç aynı kaynaktan beslenir.
- Stok sınırı olarak "mevcut stoğa göre kırp" **yapılmadı**: yıl içinde depo elle doldurulabildiği için yıl başında mevcut stok tahmini yanlış düşürürdü; kapasite sınırı doğru üst sınırdır.

## Sonuç (sonra, N=200 hayat/kombinasyon; bilgi amaçlı, hedef yüzde yok)
| Kombinasyon | Mutabakat/yıl önce | sonra | Gerçek satışa oranı önce → sonra |
|---|---|---|---|
| Orta Çağ Tüccar | −10,54 | −0,61 | −%6,0 → −%0,3 |
| Orta Çağ Zanaatkâr | −5,38 | −1,85 | −%3,8 → −%1,3 |
| Sanayi Tüccar | −23,81 | −8,17 | −%7,5 → −%2,4 |
| Sanayi Zanaatkâr | −6,43 | −3,23 | −%4,3 → −%2,2 |

Kalan fark: stok yetmeyen yıllar (bot depoyu eksik dolduruyor), talep gürültüsü ve ürün hırsızlığı. Tahmin artık gerçeğin ortalamasını %0,3–2,4 içinde yakalıyor.
