import { expect, test } from '@playwright/test';

const cases = '/#/projects/creature/cases/';

test.use({ viewport: { width: 320, height: 840 }, colorScheme: 'dark', reducedMotion: 'reduce' });

/** 좁은 화면에서 시연 영역과 각 버튼의 내용까지 가로로 잘리지 않는지 확인한다. */
async function expectDemoToFit(page, demo) {
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(demo).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  expect(await demo.evaluate(root => [root, ...root.querySelectorAll('button, .photo-run, [role="status"]')]
    .every(element => element.scrollWidth <= element.clientWidth + 1))).toBe(true);
}

test('사진 정리 순서에 따른 차이를 확인하고 저장소 복구 전으로 돌아가거나 처음부터 다시 실행한다', async ({ page }) => {
  await page.goto(cases + 'photo-retention');
  const demo = page.getByRole('figure', { name: '사진 300장 정리 방식 비교' });
  const status = demo.getByRole('status');
  const previous = demo.getByRole('button', { name: '이전' });
  const reset = demo.getByRole('button', { name: '처음부터' });
  const counts = demo.locator('.photo-run-heading b');
  const grids = demo.locator('.photo-batches');
  await expect(previous).toBeDisabled();
  await expect(reset).toBeDisabled();
  await expect(grids.locator('[data-photo="waiting"]')).toHaveCount(600);
  await demo.getByRole('button', { name: '정리 시작' }).click();
  await expect(counts).toHaveText(['0', '0']);
  await expect(grids.locator('[data-photo="failed"]')).toHaveCount(200);
  for (const removed of [50, 100, 150, 200]) {
    await demo.getByRole('button', { name: '5분 뒤 정리' }).click();
    await expect(counts).toHaveText(['0', String(removed)]);
    await expect(grids.last().locator('[data-photo="removed"]')).toHaveCount(removed);
  }
  await expect(status).toContainText('5회차 · 20분 경과');
  await expectDemoToFit(page, demo);
  await demo.getByRole('button', { name: '저장소 복구 후 정리' }).click();
  await expect(status).toContainText('6회차 · 25분 경과');
  await expect(counts).toHaveText(['100', '300']);
  await expect(grids.last().locator('[data-photo="removed"]')).toHaveCount(300);
  await expect(demo.getByRole('button', { name: '비교 완료' })).toBeDisabled();
  await previous.click();
  await expect(counts).toHaveText(['0', '200']);
  await expect(grids.last().locator('[data-photo="failed"]')).toHaveCount(100);
  await reset.click();
  await expect(status).toContainText('실행 전');
  await expect(grids.locator('[data-photo="waiting"]')).toHaveCount(600);
  await demo.getByRole('button', { name: '정리 시작' }).press('Enter');
  await expect(status).toContainText('1회차 · 0분 경과');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.cleanup-demo')).toBeHidden();
  await expect(page.locator('.case-creature .decision-diagram')).toBeVisible();
});

test('키보드로 시즌 경계를 넘기면 수정 후에만 새 시즌이 표시되고 인쇄 시 세 시각을 모두 비교한다', async ({ page }) => {
  await page.goto(cases + 'season-header');
  const demo = page.getByRole('figure', { name: '시즌 타이머 수정 전후 비교' });
  const controls = demo.getByRole('group', { name: '시각 선택' });
  const status = demo.getByRole('status');
  const selected = controls.getByRole('button', { pressed: true });
  const start = controls.getByRole('button', { name: /종료 1분 전/ });
  const table = demo.locator('.season-print table');
  await expect(table).toBeHidden();
  await expect(status).toHaveAttribute('aria-atomic', 'true');
  await expect(selected).toContainText('일요일 23:59');
  await expect(status.locator('dd')).toHaveText([/종료까지 1분/, /종료까지 1분/]);
  await start.focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(selected).toContainText('월요일 00:00');
  await expect(status.locator('dd')).toHaveText(['시즌 1 · 종료됨', '시즌 1 · 종료됨']);
  await page.keyboard.press('Tab');
  await page.keyboard.press('Space');
  await expect(selected).toContainText('월요일 00:01');
  await expect(status.locator('dd')).toHaveText(['시즌 1 · 종료됨', '시즌 2 · 28일 남음']);
  await expectDemoToFit(page, demo);
  await page.emulateMedia({ media: 'print' });
  await expect(demo.locator('.season-controls')).toBeHidden();
  await expect(table).toBeVisible();
  await expect(table.locator('tbody tr')).toHaveText([
    /23:59.*1분.*1분/, /00:00.*종료됨.*종료됨/, /00:01.*종료됨.*시즌 2/,
  ]);
});
