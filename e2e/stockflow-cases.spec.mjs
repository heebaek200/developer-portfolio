import { expect, test } from '@playwright/test';

const cases = '/#/projects/stockflow/cases/';

test.use({ viewport: { width: 320, height: 840 }, colorScheme: 'dark', contextOptions: { reducedMotion: 'reduce' } });

/** 좁은 화면의 버튼과 결과 안내를 확인한 뒤 인쇄 시 조작 없이 표로 읽을 수 있는지 확인한다. */
async function expectDemoToFitAndPrint(page, demo) {
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(demo.getByRole('status')).toHaveAttribute('aria-atomic', 'true');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  expect(await demo.evaluate(root => [root, ...root.querySelectorAll('button, [role="status"]')]
    .every(element => element.scrollWidth <= element.clientWidth + 1))).toBe(true);
  const print = demo.locator('.sf-demo-print');
  await expect(print).toBeHidden();
  await page.emulateMedia({ media: 'print' });
  await expect(print.getByRole('table')).toBeVisible();
  await expect(demo.locator('button:visible')).toHaveCount(0);
}

test('점원 출고를 확인한 뒤에만 실사 조정이 한 건 남고 처음부터 다시 할 수 있다', async ({ page }) => {
  await page.goto(cases + 'stocktake');
  const demo = page.getByTestId('stocktake-demo');
  const status = demo.getByRole('status');
  const issue = demo.getByRole('button', { name: '점원으로 2g 출고' });
  await expect(status).toContainText('100g');
  await issue.press('Enter');
  await expect(status).toContainText('98g');
  await demo.getByRole('button', { name: '점주로 저장' }).press('Space');
  await expect(status).toContainText('409 · 실사 조정 0건');
  await expect(demo.locator('.sf-count strong')).toHaveText(['97g', '2g', '98g']);
  await demo.getByRole('button', { name: '최신 재고 확인 후 다시 저장' }).click();
  await expect(demo.locator('.sf-count strong')).toHaveText(['97g', '2g', '97g']);
  await expect(status).toContainText('실사 조정 1건');
  await demo.getByRole('button', { name: '처음부터' }).click();
  await expect(status).toContainText('100g');
  await expect(issue).toBeEnabled();
  await expectDemoToFitAndPrint(page, demo);
});

test('DB 연결 다섯 개는 그대로 두고 검사와 조회 순서를 바꿔 동시 조회 결과를 비교한다', async ({ page }) => {
  await page.goto(cases + 'connection-pool');
  const demo = page.getByTestId('connection-pool-demo');
  const selected = demo.getByRole('button', { pressed: true });
  const status = demo.getByRole('status');
  await expect(demo.getByRole('button', { name: '다시 재생' })).toBeHidden();
  await expect(demo.locator('[data-slot="A"] span:last-child')).toHaveCSS('animation-name', 'none');
  for (const [name, result] of [['수정 전', '20건 중 2건 성공'], ['수정 후', '20건 모두 성공'], ['수정 전', '20건 중 2건 성공']]) {
    await demo.getByRole('button', { name }).press('Enter');
    await expect(selected).toContainText(name);
    await expect(demo.locator('[data-slot]')).toHaveCount(5);
    await expect(status).toContainText(result);
  }
  await expectDemoToFitAndPrint(page, demo);
});

test('교대가 성공한 경우와 B만 복구해 배포가 실패한 경우를 비교하고 초기화한다', async ({ page }) => {
  await page.goto(cases + 'rollout');
  const demo = page.getByTestId('rollout-demo');
  const status = demo.getByRole('status');
  await expect(status).toContainText('교대 전');
  await demo.getByRole('button', { name: '정상적으로 교대하기' }).press('Enter');
  await expect(status).toContainText('배포 성공');
  await expect(demo.locator('.sf-backend strong')).toHaveText(['새 버전', '새 버전']);
  await demo.getByRole('button', { name: 'B가 복귀하지 못한다면?' }).click();
  await expect(status).toContainText('B 복구 완료');
  await expect(status).toContainText('배포 실패');
  await expect(demo.locator('.sf-backend strong')).toHaveText(['이전 버전', '이전 버전']);
  await demo.getByRole('button', { name: '처음부터' }).click();
  await expect(status).toContainText('교대 전');
  await expectDemoToFitAndPrint(page, demo);
});

test('재고 설계서와 동료의 발주 추세 리뷰를 본문에서 열고 기존 시연도 찾아간다', async ({ page }) => {
  const main = page.getByRole('main');
  await page.goto(cases + 'stocktake');
  await main.locator('a[href$="#inventory-design"]').click();
  await expect(main.locator('#inventory-design')).toBeFocused();
  await expect(main.locator('[data-capture="stockflow/sdd-masked"] img')).toBeVisible();

  await page.goto('/#/engineering/receipt-retry');
  await expect(main.locator('.case-stockflow[data-case="receipt-retry"]')).toBeVisible();
  await main.locator('a[href$="/stockflow/cases/order-history"]').first().click();
  await expect(main.locator('.case-stockflow[data-case="order-history"]')).toBeVisible();
  await expect(main.locator('a[href$="/pull/211#issuecomment-7827851787"]').first()).toBeVisible();

  for (const [id, clip] of [
    ['stocktake', 'cookie-mobile-shift'],
    ['receipt-retry', 'cookie-order-receipt'],
    ['ai-timeout', 'recommendation-compare'],
  ]) {
    await page.goto(cases + id);
    await expect(main.locator('video')).toHaveAttribute('src', './evidence/stockflow/demos/' + clip + '.mp4');
  }
});

test('실제 시험 조건과 발표 자료가 좁은 화면에서도 해당 사례에 함께 나온다', async ({ page }) => {
  for (const [id, evidence] of [
    ['entitlement', /미구매[\s\S]*403[\s\S]*만료[\s\S]*403[\s\S]*환불[\s\S]*403/],
    ['pagination', /GET \/api\/stores[\s\S]*GET \/api\/staff[\s\S]*21,474,836/],
    ['receipt-retry', /A → B[\s\S]*4g[\s\S]*A → A[\s\S]*2g[\s\S]*프록시[\s\S]*3개/],
    ['order-history', /추천 이력[\s\S]*발주 추세[\s\S]*유효한 발주/],
    ['connection-pool', /MockMvc[\s\S]*18건[\s\S]*0건[\s\S]*30,155ms[\s\S]*263ms[\s\S]*257ms/],
    ['rollout', /683\/683[\s\S]*844\/844[\s\S]*배포 결과[\s\S]*성공[\s\S]*실패/],
    ['redis-timeout', /45초[\s\S]*90초[\s\S]*60초[\s\S]*data=null[\s\S]*5,031ms/],
    ['ai-timeout', /18,300g[\s\S]*18,300g[\s\S]*AI 추가 설명[\s\S]*없음/],
  ]) {
    await page.goto(cases + id);
    const article = page.locator('.case-stockflow[data-case="' + id + '"]');
    await expect(article).toContainText(evidence);
    expect(await article.locator('.table-scroll').evaluateAll(tables =>
      tables.every(table => table.scrollWidth <= table.clientWidth + 1))).toBe(true);
    if (id === 'receipt-retry') await article.locator('details summary').click();
    if (id === 'receipt-retry' || id === 'order-history') {
      const image = article.locator('.exhibit-trigger img');
      await expect(image).toBeVisible();
      // 화면에 가까워져야 요청되는 발표 이미지를 실제로 읽는 위치에서 검사한다.
      await image.scrollIntoViewIfNeeded();
      await image.evaluate(element => element.decode());
      await image.click();
      await expect(article.getByRole('dialog')).toBeVisible();
      await page.keyboard.press('Escape');
    }
  }
});

test('연결 사용 애니메이션을 다시 재생해도 선택한 검사 순서가 유지된다', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(cases + 'connection-pool');
  const demo = page.getByTestId('connection-pool-demo');
  await demo.getByRole('button', { name: '수정 후' }).click();
  const slot = demo.locator('[data-slot="A"] span:last-child');
  await expect(slot).toHaveCSS('animation-name', 'sf-use-slot');
  await demo.getByRole('button', { name: '다시 재생' }).click();
  await expect(slot).toHaveText('재고 조회');
  await expect(demo.getByRole('button', { name: '수정 후' })).toHaveAttribute('aria-pressed', 'true');
  await expect(slot).toHaveCSS('animation-name', 'sf-use-slot');
});

test('B가 정상으로 돌아오기 전에는 A가 계속 요청을 받는다', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const start = Date.now();
  await page.clock.install({ time: start });
  await page.goto(cases + 'rollout');
  const demo = page.getByTestId('rollout-demo');
  const serving = demo.locator('[data-serving="true"] > span');
  await expect(serving).toHaveText(['서버 A', '서버 B']);
  await page.clock.pauseAt(start + 60_000);

  for (const [name, result, flow] of [
    ['정상적으로 교대하기', '배포 성공', [['서버 A', '서버 B'], ['서버 B']]],
    ['B가 복귀하지 못한다면?', '배포 실패', [['서버 A'], ['서버 A']]],
  ]) {
    await demo.getByRole('button', { name }).press('Enter');
    await expect(serving).toHaveText(['서버 A']);
    for (const expected of [...flow, ['서버 A', '서버 B']]) {
      await page.clock.runFor(2400);
      await expect(serving).toHaveText(expected);
    }
    await expect(demo.getByRole('status')).toContainText(result);
  }
});
