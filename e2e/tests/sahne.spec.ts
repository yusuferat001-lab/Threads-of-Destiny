import { test, expect } from '@playwright/test';
import { oyunaBasla, anaEkranaGec } from './yardimci';

/* Hareketli sahneler: ana ekrandaki meslek sahnesi ve Asker savaş canlandırması. */

test('ana ekranda meslek sahnesi çizilir ve İLERLE tıklanabilir kalır', async ({ page }) => {
  await oyunaBasla(page);
  await anaEkranaGec(page);
  const tuval = page.locator('.meslek-sahne');
  await expect(tuval).toHaveAttribute('data-meslek', 'Tüccar');
  await expect
    .poll(() => tuval.evaluate((c: HTMLCanvasElement) => c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data.some((v) => v > 0)))
    .toBe(true);
  await page.locator('.ana-ilerle').click({ trial: true });
});

test('çatışma kararı: savaş ortada durur, seçim sonucu getirir, tekrar izlenir', async ({ page }) => {
  // Çatışma rastgele çıktığı için karar ve sonuç uçları taklit edilir.
  const guc = { saldiri: 30, savunma: 30 };
  const karar = {
    tur: 'haydut', baskin: false, dusmanTur: 'suvari', ad: { tr: 'Çete', en: 'Gang' },
    senaryo: { id: 'h_han', ad: { tr: 'Han Baskını', en: 'Inn Raid' }, metin: { tr: 'x', en: 'x' }, arazi: 'ova', araziAd: { tr: 'Ova', en: 'Plain' }, araziSimge: '🌾' },
    birlikArazi: null, oyuncu: guc, dusman: { saldiri: [20, 25], savunma: [20, 25] },
    an: {
      id: 'kanat', yan: 'sol', baslik: { tr: 'Sol kanat çöküyor!', en: 'The left flank is collapsing!' }, ipucu: { tr: 'İpucu', en: 'Hint' },
      secenekler: [{ tr: 'Yedekleri sola kaydır', en: 'Send the reserves left' }, { tr: 'Ortadan yüklen', en: 'Strike the centre' }],
    },
  };
  const sonuc = {
    tur: 'haydut', baskin: false, inisiyatif: 'saldiri', zafer: true, oyuncuGuc: 30, dusmanGuc: 22, olu: 1, yarali: 2, firar: 0, kalanEr: 20, dusmanOlu: 4,
    ganimet: 5, ganimetBrut: 8, ganimetErPayi: 3, ganimetPayOrani: 40, esir: 0, nakitHasar: 0, talim: 1, anDogru: true,
  };
  let gonderilen: unknown = null;
  let durum: unknown = null;
  let bekliyor = true;
  // Oyun durumuna bekleyen çatışma ekle (yanıtı geçerken değiştir).
  await page.route(/\/api\/game\/.*catisma/, async (r) => {
    if (r.request().method() === 'GET') return r.fulfill({ json: { karar: bekliyor ? karar : null } });
    bekliyor = false;
    gonderilen = r.request().postDataJSON();
    return r.fulfill({ json: { state: durum, durum: null, sonuc } });
  });
  await oyunaBasla(page, 0);
  await anaEkranaGec(page);
  await page.route(/\/api\/game\/[^/]+\/yil-gec/, async (r) => {
    const y = await r.fetch();
    const j = await y.json();
    j.state.olay_bekliyor = false;
    j.state.ulke.savasta = false;
    durum = structuredClone(j.state);
    j.state.isletme.birlik.catisma_bekleyen = { yil: j.state.yil, tur: 'haydut', baskin: false, dusmanTur: 'suvari', dusmanGuc: 22 };
    return r.fulfill({ json: j });
  });
  await page.locator('.ana-ilerle').click();
  await page.locator('.savas-secenek').first().click();

  const sahne = page.locator('.savas-sahne');
  await expect(sahne).toBeVisible();
  const kutu = (await sahne.locator('canvas').boundingBox())!;
  const ekran = page.viewportSize()!;
  expect(Math.round(kutu.width)).toBe(ekran.width);
  expect(Math.round(kutu.height)).toBe(ekran.height);
  await expect(page.locator('.savas-sonuc')).toHaveCount(0);
  // "Geç" karar anını atlatmaz, ona sarar; seçim verilmeden sunucuya bir şey gitmez.
  await page.locator('.savas-sahne-gec').click();
  const an = page.locator('.savas-an');
  await expect(an).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(an).toBeVisible();
  expect(gonderilen).toBeNull();
  await an.locator('button').nth(1).click();
  await expect(an).toHaveCount(0);
  await expect.poll(() => gonderilen).toEqual({ secim: 'saldiri', an: 1 });
  await expect(page.locator('.savas-sonuc')).toHaveCount(0);
  await page.locator('.savas-sahne-gec').click();
  await expect(page.locator('.savas-sonuc')).toBeVisible();
  await page.locator('.savas-tekrar').click();
  await expect(sahne).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(sahne).toHaveCount(0);
  await expect(page.locator('.savas-sonuc')).toBeVisible();
});
