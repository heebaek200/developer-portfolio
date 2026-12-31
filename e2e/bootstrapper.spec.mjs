import { expect, test } from '@playwright/test';

test('두 편의 블로그 글과 삽화에서 시작해 실제 도구를 쓴 팀으로 이어진다', async ({ page }) => {
  await page.goto('/#/projects/bootstrapper');
  await expect(page).toHaveTitle(/GitHub Project Bootstrapper · 기껏 매뉴얼까지 써 놓고/);
  const story = page.locator('main article');
  await expect(story.locator('header cite')).toHaveText([/9월 10일.*매뉴얼/, /9월 27일.*자동화해봤다/]);
  await expect(story.locator('header cite a')).toHaveAttribute('href', /^https:\/\/heebaek\.tistory\.com\/entry\//);
  const manual = story.getByRole('img', { name: /바닥까지 길게 늘어진 매뉴얼/ });
  await manual.evaluate((image) => image.decode());
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 860 });
    await expect(manual).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
  await story.getByRole('link', { name: '다 같이 키우는 생명체', exact: true }).click();
  await expect(page.locator('main #design')).toBeFocused();
});

test('요구사항의 두 커밋을 키보드로 전환하고 인쇄할 때는 원문 두 곳을 모두 보여 준다', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.goto('/#/projects/bootstrapper#requirements');
  const history = page.locator('figure').filter({ hasText: 'docs/requirements.md' });
  const morning = history.getByRole('radio', { name: '오전 10시 39분' });
  await expect(morning).toBeChecked();
  await expect(history.getByRole('listitem')).toHaveText(['# 요구사항', '', '> 프로젝트 설계 과정에서 내용을 작성합니다.']);
  await expect(history.getByRole('link')).toHaveAttribute('href', /\/3ef048a\w+\/docs\/requirements\.md#L1$/);
  await morning.press('ArrowRight');
  await expect(history.getByRole('radio', { name: '오후 5시 36분' })).toBeChecked();
  await expect(history.getByRole('list')).toHaveAttribute('start', '58');
  await expect(history.getByRole('listitem')).toContainText('공개 그룹은 최대 20명');
  await expect(history.getByRole('link')).toHaveAttribute('href', /\/bc0eb53\w+\/docs\/requirements\.md#L58$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.emulateMedia({ media: 'print' });
  await expect(history.getByRole('radio')).toHaveCount(0);
  await expect(history.getByRole('list')).toHaveCount(2);
  await expect(history.getByRole('link')).toHaveCount(2);
});
