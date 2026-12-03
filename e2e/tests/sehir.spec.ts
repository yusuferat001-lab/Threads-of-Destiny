import { test, expect } from '@playwright/test';
import { oyunaBasla, anaEkranaGec } from './yardimci';

/*
 * Şehir penceresi (§55): gerçek sunucu verisiyle açılır, politika/bina bölümleri görünür, yatay taşma yok, ESC kapatır.
 * PC: yan sütundaki "Şehir" kartı · Mobil: İlişkiler ekranındaki "Şehri aç" düğmesi.
 */
test('şehir penceresi açılır, taşmaz, ESC ile kapanır', async ({ page }) => {
  await oyunaBasla(page, 1);
  await anaEkranaGec(page);
  if (test.info().project.name === 'mobil') {
    await page.locator('.alt-gezinme-buton').nth(3).click();
    await page.getByRole('button', { name: 'Şehri aç' }).click();
  } else {
    await page.locator('.kisayol-karti-sehir').click();
  }
  const panel = page.locator('.kk-panel');
  await expect(panel).toBeVisible();
  await expect(panel.getByRole('heading', { name: /Yürürlükteki yasalar/i })).toBeVisible();
  await expect(panel.getByRole('heading', { name: /Şehir yapıları/i })).toBeVisible();
  // Yeni karakter rütbe 3'ün çok altında: müdahale kilidi görünür, müdahale düğmesi yoktur.
  await expect(panel.getByText(/daha yüksek bir rütbe gerekir/i).first()).toBeVisible();
  // Öneri hakkı bölümü de görünür ama rütbe kilidiyle kapalıdır: aday satırı/düğmesi yok.
  await expect(panel.getByRole('heading', { name: /Yasa ve yapı öner/i })).toBeVisible();
  await expect(panel.getByRole('button', { name: /Destekle|Engelle|Hızlandır|Yavaşlat/i })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
});
