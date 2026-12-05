import { test, expect } from '@playwright/test';
import { oyunaBasla, anaEkranaGec } from './yardimci';

/*
 * Şehir (§55): artık ayrı pencere değil, Çevre sayfasının ortasındaki bölüm (kral/yönetici kartı yanında).
 * Gerçek sunucu verisiyle açılır, yasa/yapı bölümleri görünür, yatay taşma yok. Piyasa dedikoduları Mülkler'de.
 */
test('şehir bölümü Çevre sayfasında açılır ve taşmaz', async ({ page }) => {
  await oyunaBasla(page, 1);
  await anaEkranaGec(page);
  // Çevre = Tüccar'da 4. ana tuş (İşletme · Yatırım · Çalışan · Çevre).
  await page.locator('.ana-tus').nth(3).click();
  const sayfa = page.locator('.strateji-sayfa-cevre');
  await expect(sayfa).toBeVisible();
  const sehir = sayfa.locator('.cevre-sehir');
  await expect(sehir).toBeVisible();
  await expect(sehir.getByRole('heading', { name: /^Yasalar/i })).toBeVisible();
  await expect(sehir.getByRole('heading', { name: /^Yapılar/i })).toBeVisible();
  // Yeni karakter rütbe 3'ün çok altında: kulis düğmesi yok; öneri bölümleri görünür ama saray nüfuzu yetmediği için kilitli (aday satırı yok).
  await expect(sehir.getByRole('button', { name: /^(Destekle|Engelle|Hızlandır|Yavaşlat)$/ })).toHaveCount(0);
  await expect(sehir.getByRole('button', { name: /Yasa öner/i })).toBeVisible();
  await sehir.getByRole('button', { name: /Yasa öner/i }).click();
  await expect(sehir.getByText(/saraydaki nüfuzun en az 35/i).first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
});
