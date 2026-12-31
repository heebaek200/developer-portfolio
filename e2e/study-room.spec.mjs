import { expect, test } from '@playwright/test';

test('스터디룸은 새해 첫날의 동시 예약에서 전날 날짜를 놓친 이야기로 이어진다', async ({ page }) => {
  await page.goto('/#/projects/study-room');
  await expect(page).toHaveTitle(/스터디룸 예약 관리 시스템 · 2099년 1월 1일에 쓸 방을 예약했습니다/);
  const story = page.locator('main article');
  const sketch = story.locator('header figure');
  await sketch.getByRole('img').evaluate((image) => image.decode());
  await expect(sketch.locator('figcaption')).toHaveText('다행히 일곱 개가 실패했습니다.');
  await expect(story.locator('blockquote')).toHaveText([
    '예약을 취소하면 환불 요청도 생성되는가?',
    '같은 시간에 두 명이 예약하면 누가 성공하는가?',
    '종료 일시는 시작 일시보다 늦어야 합니다.',
  ]);
  await expect(story.locator('section').last()).toContainText(/그런데 어제입니다.*한 명이 어제 날짜로 예약하면/);
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 850 });
    await expect(sketch).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
});

test('동시 예약 기록은 키보드로 날짜를 바꿔 읽고 인쇄할 때는 세 경우를 모두 볼 수 있다', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/projects/study-room#verification');
  await expect(page.locator('main #verification')).toBeFocused();
  const results = page.locator('.study-results');
  const days = results.getByRole('radio');
  await expect(days).toHaveCount(3);
  await days.first().focus();
  for (const [index, condition, outcome] of [
    [0, '1번 방을 쓰겠다는 요청', '1건 성공 · 7건 실패'],
    [1, '한 시간씩 이어서', '4건 모두 성공'],
    [2, '한 분은 2번 방', '2건 모두 성공'],
  ]) {
    if (index) await page.keyboard.press('ArrowRight');
    await expect(days.nth(index)).toBeChecked();
    await expect(results.locator('p:visible')).toContainText(condition);
    await expect(results.locator('strong:visible')).toHaveText(outcome);
  }
  await days.first().check();
  await expect(results.locator('strong:visible')).toHaveText('1건 성공 · 7건 실패');
  await expect(results.getByRole('link')).toHaveAttribute('href', /ReservationCreateServiceTest\/index\.html$/);
  await page.emulateMedia({ media: 'print' });
  await expect(results.locator('strong:visible')).toHaveCount(3);
});

test('기존 스터디룸 설계와 작업 절차 주소, 접어 둔 담당 업무에 직접 접근할 수 있다', async ({ page }) => {
  for (const id of ['design', 'process', 'team']) {
    await page.goto('/#/projects/study-room#' + id);
    await expect(page.locator('main #' + id)).toBeFocused();
    await expect(page.locator('main #' + id)).toBeInViewport();
  }
  await expect(page.getByRole('row').filter({ hasText: '팀원 · 구현' })).toContainText('예약 취소와 환불 요청 생성');
});
