import { expect, test } from '@playwright/test';

const screen = '/#/projects/stockflow#screens';

test('첫 화면에서 영상과 GIF를 내려받지 않고 선택한 장면부터 재생한다', async ({ page }) => {
  const loads = [];
  page.on('request', (request) => {
    if (/\.(?:gif|mp4)$/.test(request.url())) loads.push(request.url());
  });
  await page.goto('/#/projects/stockflow');
  await expect(page.locator('main img').first()).toHaveAttribute('alt', 'StockFlow 4주 일정표');
  await page.locator('#portfolio-outline a[href$="stockflow#screens"]').click();
  const player = page.locator('.sf-film video');
  const picker = page.locator('.sf-picker button');
  await expect(player).toHaveAttribute('preload', 'none');
  await picker.nth(1).click();
  expect(loads).toEqual([]);
  await page.getByRole('button', { name: '1:25 실입고' }).click();
  await expect.poll(() => player.evaluate((v) => !v.paused && v.currentTime >= 85)).toBe(true);
  await expect(player).toHaveJSProperty('duration', 238);
  await picker.nth(2).click();
  await expect(player).toHaveJSProperty('paused', true);
  await page.getByRole('button', { name: '1:18 폐기 경고' }).click();
  await expect.poll(() => player.evaluate((v) => !v.paused && v.currentTime >= 78)).toBe(true);
  await picker.first().click();
  await page.getByRole('button', { name: '전체 요약 재생' }).click();
  await expect.poll(() => player.evaluate((v) => v.currentTime > 0)).toBe(true);
  await expect(player).toHaveJSProperty('duration', 48);
  expect(loads.every((url) => url.endsWith('.mp4'))).toBe(true);
});

test('짧은 시연 11편을 전환하고 GIF를 닫으면 원래 위치에서 탐색을 이어간다', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 850 });
  await page.goto(screen);
  const select = page.getByRole('combobox', { name: '짧은 시연 선택' });
  const choices = await select.locator('option:enabled').evaluateAll((options) => options.map((o) => o.value));
  expect(choices).toHaveLength(11);
  for (const id of choices) {
    await select.selectOption(id);
    const video = page.locator('.sf-film video');
    await expect(video).toHaveAttribute('src', './evidence/stockflow/demos/' + id + '.mp4');
    await page.locator('.sf-play').click();
    await expect.poll(() => video.evaluate((v) => v.videoWidth > 0 && !v.paused)).toBe(true);
    await expect(page.getByRole('link', { name: '1080p 원본 받기' })).toHaveAttribute('href', new RegExp('/' + id + '[.]mp4[?]raw=true$'));
  }
  for (const trigger of await page.locator('.sf-stories .sf-gif-open').all()) {
    await trigger.click();
    const dialog = page.getByRole('dialog');
    await dialog.locator('img').evaluate((img) => img.decode());
    await expect(page.locator('.sf-film video')).toHaveJSProperty('paused', true);
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await expect(page.locator('.sf-gif img')).toHaveCount(0);
  }
  for (const width of [320, 390, 768, 900, 1280]) {
    await page.setViewportSize({ width, height: 850 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test('재생 오류가 나도 선택한 MP4와 GIF 원본 및 기능 화면을 유지한다', async ({ page }) => {
  await page.route('**/*.mp4', (route) => route.abort());
  await page.route('**/*.gif', (route) => route.abort());
  await page.goto(screen);
  await page.locator('.sf-picker button').nth(1).click();
  await page.locator('.sf-play').click();
  await expect(page.locator('.sf-unavailable')).toBeVisible();
  await expect(page.getByRole('link', { name: '1080p 원본 받기' })).toHaveAttribute('href', /stockflow-walkthrough[.]mp4[?]raw=true$/);
  await page.getByRole('button', { name: '매장 운영 GIF 보기' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('status')).toBeVisible();
  await expect(dialog.getByRole('link')).toHaveAttribute('href', /stockflow-walkthrough[.]gif$/);
  await dialog.getByRole('button', { name: '재생 종료' }).click();
  await expect(page.locator('[data-gallery="features"] img')).toHaveCount(4);
});
