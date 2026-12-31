import { expect, test } from '@playwright/test';

const collection = '/#/experiences?area=product-data';

test('두 제목을 키보드로 번갈아 고르면 선택 상태와 조회수 이야기가 표시된다', async ({ page }) => {
  await page.goto(collection);
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('제품·데이터');
  const first = main.getByRole('button', { name: '콘텐츠 성과 부진 후 제작 우선순위 재조정', exact: true });
  const second = main.getByRole('button', { name: '제가 얼마나 고생했는지는 조회수에 찍히지 않았습니다', exact: true });
  await expect(first).toHaveAttribute('aria-pressed', 'false');
  await expect(second).toHaveAttribute('aria-pressed', 'false');
  const response = main.locator('header [aria-live="polite"]');
  for (const [choice, other, key] of [[first, second, 'Enter'], [second, first, 'Space']]) {
    await choice.press(key);
    await expect(choice).toHaveAttribute('aria-pressed', 'true');
    await expect(other).toHaveAttribute('aria-pressed', 'false');
    await expect(response).toBeVisible();
    await expect(response).toContainText('그리고 조회수는 망했습니다.');
  }
  await response.getByRole('link', { name: '영상 17개를 맞춰 두 편으로 만든 이야기' }).click();
  await expect(main.locator('summary#resource-allocation')).toBeFocused();
  await expect(main.locator('details[open]')).toContainText('After Effects');
});

test('세 편을 이어 읽고 좁은 화면에서도 접은 글을 모두 인쇄할 수 있다', async ({ page }) => {
  await page.goto(collection);
  const main = page.getByRole('main');
  const chapters = main.locator('details');
  const stories = [
    ['channel-discovery', ['아침 6시', '밤 10시']],
    ['production-discovery', ['GitHub', 'Python', 'SQLite', 'JOIN']],
    ['resource-allocation', ['After Effects', '썸네일에도 힘을 빡 줬습니다.']],
  ];
  await expect(chapters).toHaveCount(stories.length);
  await expect(main.locator('details[open]')).toHaveCount(0);
  await main.locator('summary#channel-discovery').press('Enter');
  await expect(main.locator('details[open]')).toHaveCount(1);
  await main.getByRole('button', { name: '세 편 모두 펼치기' }).press('Space');
  await expect(main.locator('details[open]')).toHaveCount(stories.length);
  const excerpts = [];
  for (const [index, [id, phrases]] of stories.entries()) {
    const chapter = chapters.nth(index);
    await expect(chapter.locator('summary')).toHaveAttribute('id', id);
    for (const phrase of phrases) await expect(chapter).toContainText(phrase);
    const excerpt = chapter.locator(':scope > :not(summary, footer)').filter({ hasText: phrases[0] }).first();
    await expect(excerpt).toBeVisible();
    excerpts.push(excerpt);
  }
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 860 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
  await main.getByRole('button', { name: '모두 접기' }).click();
  await expect(main.locator('details[open]')).toHaveCount(0);
  for (const excerpt of excerpts) await expect(excerpt).toBeHidden();
  await page.emulateMedia({ media: 'print' });
  for (const excerpt of excerpts) await expect(excerpt).toBeVisible();
});

test('두 번째 단독 글에서 목록으로 돌아오면 해당 글만 열리고 제목에 초점이 간다', async ({ page }) => {
  await page.goto('/#/experiences/production-discovery');
  const main = page.getByRole('main');
  await expect(main).toContainText('SQLite');
  await main.getByRole('link', { name: '제품·데이터 사례 목록' }).click();
  await expect(page).toHaveURL(collection + '#production-discovery');
  await expect(main.locator('details[open]')).toHaveCount(1);
  const summary = main.locator('details[open] > summary#production-discovery');
  await expect(summary).toBeFocused();
  await expect(summary).toBeInViewport();
});
