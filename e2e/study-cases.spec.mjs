import { expect, test } from '@playwright/test';

const cases = '/#/projects/study-room/cases/';

test.use({ viewport: { width: 320, height: 840 }, colorScheme: 'dark', contextOptions: { reducedMotion: 'reduce' } });

/** 화면을 넘기거나 버튼 안의 글자를 가로로 잘라야 하는지 확인한다. */
async function expectDemoToFit(page, demo) {
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  expect(await demo.evaluate(root => [root, ...root.querySelectorAll('button, [role="group"], [role="status"]')]
    .every(element => element.scrollWidth <= element.clientWidth + 1))).toBe(true);
}

/** 인쇄할 때는 조작 없이 결과를 읽을 수 있도록 표를 표시한다. */
async function expectPrintTable(page, demo) {
  const summary = demo.locator('.study-print');
  await expect(summary).toBeHidden();
  await page.emulateMedia({ media: 'print' });
  await expect(summary).toBeVisible();
  await expect(demo.getByRole('table')).toBeVisible();
  await expect(demo.locator('button:visible')).toHaveCount(0);
}

test('키보드로 예약 조건을 바꾸면 타임라인의 요청 수와 당시 테스트 결과가 함께 바뀐다', async ({ page }) => {
  await page.goto(cases + 'reservation');
  const demo = page.locator('figure.booking-timeline');
  const active = demo.getByRole('button', { pressed: true });
  const tracks = demo.locator('.booking-track');
  const result = demo.getByRole('status');
  await expect(active).toContainText('다른 방');
  await expect(tracks).toHaveCount(2);
  await expect(result).toContainText('3.017초');
  await expect(demo.locator('.booking-key button')).toBeHidden();
  await expectDemoToFit(page, demo);

  for (const [name, key, count, outcome] of [
    ['같은 방 · 같은 시간', 'Enter', 8, '8건 중 1건 성공'],
    ['같은 방 · 연속 시간', 'Space', 4, '4건 모두 성공'],
    ['다른 방', 'Enter', 2, '3.017초'],
  ]) {
    await demo.getByRole('button', { name }).press(key);
    await expect(active).toContainText(name);
    await active.hover();
    await expect.poll(() => active.evaluate(button => {
      const style = getComputedStyle(button);
      return style.color !== style.backgroundColor;
    })).toBe(true);
    await expect(tracks).toHaveCount(count);
    await expect(result).toContainText(outcome);
    await expectDemoToFit(page, demo);
  }
  await expectPrintTable(page, demo);
});

test('연속 시간으로 선택해 재생하면 네 예약이 같은 시간축을 쓰고 실행 기록도 바뀐다', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(cases + 'reservation');
  const demo = page.locator('.booking-timeline');
  const log = demo.getByRole('link', { name: '이 테스트의 실행 기록' });
  await demo.getByRole('button', { name: '같은 방 · 연속 시간' }).click();
  expect(decodeURIComponent(await log.getAttribute('href'))).toContain('맞닿은_시간의_예약은_같은_방이어도_모두_성공한다');
  await demo.getByRole('button', { name: '순서 재생' }).click();
  const bars = demo.locator('.booking-bars');
  await expect(bars.first()).toHaveCSS('animation-duration', '2.8s');
  await expect(bars.first()).toHaveCSS('animation-name', 'show-booking-time');
  await demo.getByRole('button', { name: '다른 방' }).click();
  await expect(bars.first()).toHaveCSS('animation-name', 'none');
  expect(decodeURIComponent(await log.getAttribute('href'))).toContain('서로_다른_방의_예약은_동시에_처리된다');
});

test('내 환불 내역에서 로그인한 회원과 예약을 연결하고 실제 권한표를 펼쳐 본다', async ({ page }) => {
  await page.goto('/#/engineering/reservation-ownership');
  const story = page.locator('article.case-study-room');
  await expect(story.locator('h1')).toHaveText('제 환불 내역을 조회하려고 했는데 제 회원 번호가 없습니다');
  await expect(story.locator('pre').first()).toContainText('WHERE reservation.user_id = ?');
  await expect(story.locator('pre').last()).toContainText('session.getUserId()');
  await expect(story.locator('.decision-diagram')).toContainText(/회원 번호 1번.*예약 번호 25번.*환불 번호 7번/);
  const permission = story.getByRole('button', { name: '권한별 기능 매트릭스 이미지 확대' });
  expect(await permission.evaluate(button => button.clientWidth)).toBeGreaterThan(260);
  await permission.click();
  const matrix = page.getByRole('dialog').locator('img');
  await matrix.evaluate(img => img.decode());
  expect(await matrix.evaluate(img => [img.naturalWidth, img.naturalHeight])).toEqual([1453, 1000]);
  await page.keyboard.press('Escape');
  await expect(permission).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('다른 탭에 남은 버튼을 눌러도 먼저 승인하거나 거절한 결과가 유지된다', async ({ page }) => {
  await page.goto(cases + 'refund-state');
  const demo = page.locator('figure.refund-demo');
  const first = demo.getByRole('group', { name: '첫 번째 탭' });
  const second = demo.getByRole('group', { name: '두 번째 탭' });
  const database = demo.locator('.refund-db');
  const result = demo.getByRole('status');
  const reset = demo.getByRole('button', { name: '처음부터' });
  await expect(database).toContainText('처리 대기');

  for (const [current, stale, action, otherAction] of [
    [first, second, '승인', '거절'],
    [second, first, '거절', '승인'],
  ]) {
    await current.getByRole('button', { name: action }).press('Enter');
    await expect(database).toContainText(action);
    const remaining = stale.getByRole('button', { name: otherAction });
    await expect(remaining).toBeEnabled();
    await remaining.click();
    await expect(result).toContainText('이미 처리된 환불 요청입니다.');
    await expect(database).toContainText(action);
    await expectDemoToFit(page, demo);

    await reset.click();
    await expect(database).toContainText('처리 대기');
    await expect(result).not.toContainText('이미 처리된 환불 요청입니다.');
  }
  await expectPrintTable(page, demo);
});
