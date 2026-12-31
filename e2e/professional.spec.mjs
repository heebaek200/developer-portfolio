import { expect, test } from '@playwright/test';

const collection = '/#/experiences?area=professional';

test('일본 회사에서 들은 말과 삽화로 시작해 마지막 글에서 다시 이 상을 만난다', async ({ page }) => {
  await page.goto(collection);
  const story = page.getByRole('main').locator('article');
  const office = story.locator('header figure');
  await expect(office.locator('blockquote')).toHaveText('“이건 이 상에게 물어보면 된다.”');
  await office.getByRole('img', { name: /동료 세 명/ }).evaluate((image) => image.decode());
  await expect(office.locator('figcaption')).toHaveText('이 상은 접니다.');
  const chapters = story.locator('details');
  await expect(story.locator('details[open]')).toHaveCount(0);
  await story.locator('#metadata-core').press('Enter');
  await expect(chapters.first().getByRole('textbox')).toBeVisible();
  await story.getByRole('combobox').selectOption('10');
  await expect(story.getByRole('status')).toContainText('10자까지');
  await story.getByRole('button', { name: '네 편 모두 펼치기' }).click();
  await expect(story.locator('details[open]')).toHaveCount(4);
  await expect(chapters.first()).toContainText(/열한 글자.*배송 메모의 입력 규칙.*결국 작업 장소만 바뀐 셈.*사흘 만에.*오버라이딩.*지금 다시 만든다면/);
  await expect(chapters.last()).toContainText(/일주일 안에.*직접 대조.*CSV 처리 시간 비교.*이 상도 결국 그 회사를 그만뒀습니다/);
  await expect(story.getByRole('combobox')).toHaveValue('10');
  await story.locator('#tenant-boundary').press('Space');
  await expect(story.locator('details[open]')).toHaveCount(3);
  await story.getByRole('button', { name: '네 편 모두 펼치기' }).click();
  await story.getByRole('button', { name: '모두 접기' }).click();
  await expect(story.locator('details[open]')).toHaveCount(0);
});

test('단독 글에서 다음 글을 읽고 목록으로 돌아오면 해당 글이 열리고 제목에 초점이 간다', async ({ page }) => {
  await page.goto('/#/experiences/metadata-core');
  const main = page.getByRole('main');
  for (const id of ['tenant-boundary', 'lunch-order', 'legacy']) {
    await main.getByRole('link', { name: /^다음 글/ }).click();
    await expect(page).toHaveURL('/#/experiences/' + id);
    await expect(main.locator('h1')).toHaveCount(1);
  }
  await main.getByRole('link', { name: '현업 개발 사례 목록' }).click();
  await expect(page).toHaveURL(collection + '#legacy');
  await page.reload();
  await expect(main.locator('#legacy')).toBeFocused();
  await expect(main.locator('#legacy')).toBeInViewport();
  await expect(main.locator('details[open]')).toHaveCount(1);
  await expect(main.locator('.runtime-chart')).toBeVisible();
  await main.getByRole('link', { name: /이 글만 보기/ }).click();
  await expect(page).toHaveURL('/#/experiences/legacy');
});

test('화면이 좁아져도 삽화와 네 글이 폭에 맞고 인쇄본에는 접힌 글도 포함된다', async ({ page }) => {
  await page.goto(collection);
  const main = page.getByRole('main');
  await main.getByRole('button', { name: '네 편 모두 펼치기' }).click();
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 860 });
    await expect(main.locator('figure img')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
  await main.getByRole('button', { name: '모두 접기' }).click();
  await expect(main.locator('.runtime-chart')).toBeHidden();
  await page.emulateMedia({ media: 'print' });
  await expect(main.locator('.professional-copy:visible')).toHaveCount(4);
  await expect(main.locator('.runtime-chart')).toBeVisible();
  await expect(main.locator('.professional-tools')).toBeHidden();
});
