import { expect, test } from '@playwright/test';

const homeHeadline = '개발자 개인의 구현 능력에 머무르지 않고, 함께 일하는 개발자들의 생산성과 소프트웨어를 사용하는 사람들의 업무 방식까지 개선해 온 풀스택 개발자.';

test('홈에서 상세를 탐색하고 새로고침과 잘못된 ID를 처리한다', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  const outline = page.getByRole('navigation', { name: '포트폴리오 구성' });
  await expect(outline.locator(':scope > ul > li')).toHaveCount(6);
  await expect(page.locator('.project-teaser img')).toHaveCount(4);
  await expect(page.locator('.project-teaser h2 a').first()).toHaveAttribute('href', '#/projects/yms');
  const project = outline.getByRole('link', { name: '다 같이 키우는 생명체 팀 프로젝트', exact: true });
  await project.click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('다 같이 키우는 생명체');
  await expect(project).toHaveAttribute('aria-current', 'page');
  await expect(outline.getByRole('link', { name: 'Projects' }).locator('..')).toHaveAttribute('data-current-branch', 'true');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('다 같이 키우는 생명체');
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(homeHeadline);
  await page.goto('/#/projects/missing');
  await page.getByRole('link', { name: '프로젝트 목록', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('프로젝트');
  expect(errors).toEqual([]);
});

test('모바일 탐색을 펼쳐 사례로 이동하고 모션 감소 설정을 지킨다', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 820 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('animation-name', 'slide-fade-in');
  const startFrames = await page.locator('.hero > :is(.eyebrow, h1)').evaluateAll((elements) => elements.map((element) => {
    const [animation] = element.getAnimations();
    animation.pause();
    animation.currentTime = 0;
    const style = getComputedStyle(element);
    return { x: new DOMMatrix(style.transform).m41, opacity: Number(style.opacity) };
  }));
  expect(startFrames[0].x).toBeLessThan(0);
  expect(startFrames[1].x).toBeGreaterThan(0);
  expect(startFrames.every(({ opacity }) => opacity > 0 && opacity < 1)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('animation-name', 'none');
  const toggle = page.getByRole('button', { name: '포트폴리오 구성' });
  const outline = page.locator('#portfolio-outline');
  await expect(outline).toBeHidden();
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await outline.getByRole('link', { name: '스터디룸 예약 관리 시스템 팀 프로젝트', exact: true }).click();
  await expect(outline).toBeHidden();
  await toggle.click();
  await outline.getByRole('link', { name: '동시 예약 8건, 성공 1건' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('같은 스터디룸의 동시 예약 제어');
  await expect(outline).toBeHidden();
  await expect(page.getByRole('main')).toBeFocused();
  await page.getByRole('link', { name: '프로젝트의 기술 사례 목록' }).click();
  await expect(page.getByRole('main').getByRole('link', { name: '같은 스터디룸의 동시 예약 제어' }).first()).toBeVisible();
});

test('화면 폭별 넘침, 테마 유지, 인쇄 레이아웃을 확인한다', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto('/#/print');
  await expect(page.getByRole('banner')).toHaveCount(0);
  const footer = page.getByRole('contentinfo');
  await footer.getByRole('button', { name: '다크 모드' }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  for (const width of [390, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
  await page.emulateMedia({ media: 'print' });
  await expect(page.getByRole('navigation')).toBeHidden();
  await expect(footer).toBeHidden();
  await expect(page.getByRole('heading', { name: '프로젝트', exact: true })).toBeVisible();
  await expect(page.getByRole('row').filter({ hasText: 'GitHub Project Bootstrapper' })).toContainText('개인 프로젝트');
  await expect(page.getByRole('row').filter({ hasText: 'YMS · 유튜브 제작 관리' })).toContainText('개인 프로젝트');
  const summary = page.locator('.print-summary');
  const root = 'https://heebaek200.github.io/developer-portfolio/';
  for (const path of ['stockflow', 'creature', 'study-room', 'yms', 'bootstrapper']) {
    await expect(summary.locator('a[href="' + root + 'index.html#/projects/' + path + '"]')).toHaveCount(1);
  }
  await expect(summary.locator('a[href*="/cases/"], a[href*="/experiences/"]')).toHaveCount(6);
  const stockflow = summary.locator('.print-projects tr').filter({ hasText: 'StockFlow' });
  await expect(stockflow).toContainText(/팀 프로젝트\(5인\).*AWS 시연 환경.*정상 배포 시험에서 683건.*실패 복구 시험에서 844건.*HTTPS 요청.*재로그인 없이/);
  await expect(summary.locator('.print-projects tbody a').first()).toHaveAttribute('href', root + 'index.html#/projects/yms');
  await expect(summary.locator('a[href*="/cases/"]').first()).toHaveAttribute('href', /yms\/cases\/ownership$/);
  await expect(summary.locator('a[href="' + root + '"]')).toBeVisible();
  await expect(summary.locator('a[href="https://heebaek.tistory.com/"]')).toBeVisible();
  await expect(summary).toContainText('혼자 쓰던 개발 방식을 팀에 가져갔더니');
  await expect(summary.locator('.print-projects h3 + p')).toContainText(/공동 육성 팀.*이슈.*명세.*복사본.*YMS.*구현.*검증/);
  await expect(summary.locator('.print-projects table').last()).toContainText(/왜 영상 제작.*왜 설계를.*왜 개발 방식을/);
  await expect(summary.locator('section').first()).toContainText(/개발로 돌아왔습니다.*제작부터 정산까지.*설계.*AI.*검증/);
  await expect(summary).not.toContainText(/일단 의심|탈퇴 확인창|새 보드 설정/);
  await expect(summary.locator('h1')).toHaveText(homeHeadline);
  const pdf = await page.pdf({ preferCSSPageSize: true });
  expect(pdf.subarray(0, 4).toString()).toBe('%PDF');
  expect(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)).toHaveLength(2);
});

test('배포 주소에서 출력한 PDF가 프로젝트·사례·프로필의 외부 링크를 유지한다', async ({ page }) => {
  const root = 'https://heebaek200.github.io/developer-portfolio/';
  // 주소는 GitHub Pages와 같게 두고 로컬 빌드 산출물만 로드한다.
  await page.route(root + '**', async (route) => {
    const path = route.request().url().slice(root.length);
    await route.fulfill({ response: await page.request.get('/' + path) });
  });
  for (const entry of ['', 'index.html']) {
    await page.goto(root + entry + '#/print');
    const links = page.locator('.print-summary a');
    await expect(links).toHaveCount(14);
    const expected = await links.evaluateAll((anchors) => anchors.map((a) => a.href));
    const pdf = await page.pdf({ preferCSSPageSize: true });
    const urls = new Set([...pdf.toString('latin1').matchAll(/\/URI\s*\(([^)]+)\)/g)].map((match) => match[1]));
    expect(urls).toEqual(new Set(expected));
  }
});

test('시연 영상이 실패해도 원본과 본문을 표시한다', async ({ page }) => {
  await page.route('**/*.mp4', (route) => route.abort());
  await page.goto('/#/projects/creature');
  await page.getByRole('button', { name: '성장 영상 열기' }).click();
  await expect(page.getByRole('status')).toHaveText('영상을 불러오지 못했습니다.');
  await expect(page.getByRole('link', { name: '원본 보기' })).toBeVisible();
  await expect(page.getByRole('heading', { name: '역할과 팀 성과' })).toBeVisible();
});

test('이미지 확대를 키보드로 닫으면 포커스가 돌아온다', async ({ page }) => {
  await page.goto('/#/projects/study-room');
  const trigger = page.getByRole('button', { name: '예약 신청 이미지 확대' });
  await trigger.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('팀 프로젝트에서 실제 기능 화면을 모두 디코딩한다', async ({ page }) => {
  for (const project of ['stockflow', 'creature', 'study-room']) {
    await page.goto('/#/projects/' + project);
    const title = project === 'stockflow' ? '시연 영상과 기능 화면' : '실제 기능 화면';
    await page.getByRole('button', { name: title, exact: true }).click();
    await expect(page.getByRole('heading', { name: title })).toBeFocused();
    const images = page.locator('[data-gallery="features"] .exhibit-trigger img');
    await expect(images).toHaveCount(project === 'stockflow' ? 6 : 4);
    for (const image of await images.all()) {
      await image.scrollIntoViewIfNeeded();
      await image.evaluate((element) => element.decode());
      expect(await image.evaluate((element) => element.naturalWidth)).toBeGreaterThan(300);
    }
  }
});

test('실제 시연 파일을 재생하고 이전 사례 주소를 새 소속으로 연결한다', async ({ page }) => {
  await page.goto('/#/projects/creature');
  await page.getByRole('button', { name: '공개 그룹 가입 시연 보기' }).click();
  const clip = page.getByRole('dialog').locator('video');
  await expect.poll(() => clip.evaluate((element) => element.readyState)).toBeGreaterThan(0);
  await clip.evaluate((element) => element.play().then(() => undefined));
  await expect.poll(() => clip.evaluate((element) => element.currentTime)).toBeGreaterThan(0);
  await page.goto('/#/engineering/reservation');
  await expect(page).toHaveURL(/#\/projects\/study-room\/cases\/reservation$/);
  await expect(page.getByRole('figure', { name: '같은 방을 예약하는 요청 A와 B' })).toBeVisible();
  await page.goto('/#/engineering/legacy');
  await expect(page).toHaveURL(/#\/experiences\/legacy$/);
  await expect(page.getByRole('figure').filter({ hasText: 'CSV 처리 시간 비교' })).toBeVisible();
});

test('프로젝트에 귀속된 모든 기술 사례가 자체 도식과 근거를 제공한다', async ({ page }) => {
  for (const [project, expectedCount] of [['stockflow', 9], ['creature', 8], ['study-room', 3], ['yms', 5]]) {
    await page.goto('/#/projects/' + project);
    const links = page.locator('.case-list').getByRole('link');
    await expect(links).toHaveCount(expectedCount);
    const paths = await links.evaluateAll((items) => items.map((item) => item.getAttribute('href')));
    for (const path of paths) {
      expect(path).toContain('#/projects/' + project + '/cases/');
      await page.goto('/' + path);
      await expect(page.locator('.decision-diagram')).toBeVisible();
      await expect(page.getByText('적용과 결과', { exact: true })).toBeVisible();
      await expect(page.locator('.links a').first()).toBeVisible();
      await page.getByRole('link', { name: '프로젝트의 기술 사례 목록' }).click();
      await expect(page.locator('#decisions')).toBeFocused();
      await expect(links.first()).toBeInViewport();
    }
  }
  await page.goto('/#/experiences?area=product-data');
  await expect(page.getByRole('heading', { name: '제품·데이터' })).toBeVisible();
  await expect(page.getByRole('heading', { name: '현업 개발' })).toHaveCount(0);
});

test('팀과 개인의 기여를 실제 PR과 확인한 동작에 연결한다', async ({ page }) => {
  const main = page.getByRole('main');
  await page.goto('/#/projects/study-room/cases/reservation-ownership');
  for (const [pr, description] of [['43', '환불 내역 조회'], ['40', '승인·거절'], ['42', '팀원 · 예약 취소'], ['51', '팀원 · 취소 화면']]) {
    await expect(main.locator('a[href$="/pull/' + pr + '"]')).toContainText(description);
  }
  await page.goto('/#/projects/study-room/cases/reservation');
  await expect(main).toContainText(/ChatGPT.*직접 구현.*테스트 작성은 AI.*GitHub Pages/);
  await page.goto('/#/projects/creature');
  await expect(main).toContainText('2026.10.30–11.23');
  await expect(main).toContainText(/Webhook과 스케줄러.*Codex/);
  await expect(main).not.toContainText('직접 구현한 백엔드');
  await expect(main.getByRole('row').filter({ hasText: 'QA-04' })).toContainText(/30초.*HTTP 200/);
  await page.goto('/#/projects/creature/cases/websocket');
  await expect(main.locator('.case-detail')).toContainText(/30초 동기화 중.*30초 간격.*HTTP 200/);
  await expect(main.locator('a[href*="QA-04-websocket.md"]')).toBeVisible();
  await page.goto('/#/projects/creature/cases/photo-retention');
  await expect(main.locator('.case-detail')).toContainText(/100건.*200건.*100건.*재시도/);
  await page.goto('/#/projects/creature/cases/contract');
  await expect(main).toContainText(/초안.*필수 항목.*중복/);
});

test('경력의 담당 범위와 YMS 적용 근거를 기술 표와 통합 검증에서 확인한다', async ({ page }) => {
  const main = page.getByRole('main');
  await page.goto('/#/career');
  await expect(main.getByRole('row').filter({ hasText: '사내 모바일 앱' })).toContainText(/기존 Android.*신청.*취소/);
  await expect(main.getByRole('row').filter({ hasText: '공유 테이블' })).toContainText(/Laravel.*팀과 함께/);
  await main.getByRole('link', { name: /YMS에서 두 팀으로/ }).click();
  await expect(page).toHaveURL(/#\/projects\/yms$/);
  await page.goto('/#/skills');
  await expect(page.getByRole('contentinfo').getByRole('link', { name: '기술 블로그' })).toHaveAttribute('href', 'https://heebaek.tistory.com/');
  for (const text of ['React', '트랜잭션', 'STOMP', 'Google OIDC', 'Flyway']) {
    await expect(main.locator('section')).toContainText(text);
  }
  await main.getByRole('link', { name: /YMS 배포/ }).click();
  await expect(main.locator('#verification')).toBeFocused();
  const row = main.getByRole('row').filter({ hasText: '로컬 · 접근 권한 변경' });
  await expect(row).toContainText(/EDIT → VIEW → 참여 종료.*403.*목록/);
  await expect(row.getByRole('link')).toHaveAttribute('href', /yms-project\/pull\/115$/);
});

test('모바일에서 팀 설계·로드맵·GUI·실행 계약을 확대하고 캡션과 포커스를 유지한다', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [route, label] of [
    ['projects/stockflow', '초기 설계에서 재고 실사를 다룬 세 곳'], ['projects/stockflow', '업무별로 나눈 GitHub Projects 보드'],
    ['projects/creature', '계정·그룹 운영 ERD'], ['projects/creature', '작업 칸반'],
    ['projects/study-room', '스터디룸 Wiki 설계 문서 목록'], ['projects/study-room', '스터디룸 GitHub Projects 로드맵'],
    ['projects/study-room', '예약 신청'], ['projects/bootstrapper', '저장소 준비 화면'], ['productivity', '공동 육성 팀에서 AI에 맡긴 화면 개발 범위'],
  ]) {
    await page.goto('/#/' + route);
    const trigger = page.getByRole('button', { name: label + ' 이미지 확대', exact: true });
    const figure = page.locator('figure').filter({ has: trigger });
    const small = await trigger.locator('img').evaluate((i) => i.clientWidth);
    const caption = await figure.locator('figcaption span').last().innerText();
    await trigger.click();
    const dialog = page.getByRole('dialog');
    const viewport = dialog.getByRole('region');
    await dialog.getByRole('img').evaluate((i) => i.decode());
    await expect(dialog).toContainText(caption);
    expect(await viewport.evaluate((el) => el.scrollWidth)).toBeGreaterThan(small * 2);
    await dialog.getByRole('button', { name: '전체 보기' }).click();
    expect(await viewport.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    await dialog.getByRole('button', { name: '확대 보기' }).click();
    expect(await viewport.evaluate((el) => { el.scrollLeft = 140; return el.scrollLeft; })).toBeGreaterThan(0);
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
  }
});

test('공동 육성에서 리뷰, QA 후속, 팀원 구현의 역할을 구분한다', async ({ page }) => {
  await page.goto('/#/engineering/qa');
  await expect(page).toHaveURL(/#\/projects\/creature\/cases\/qa$/);
  await expect(page.getByRole('main').locator('.meta')).toContainText(/이슈.*PR/);
  await page.goto('/#/projects/creature/cases/season-header');
  await expect(page.getByRole('main').locator('.meta')).toContainText('최초 리뷰·수정 요청·재리뷰 승인 / 팀원 · 코드 구현');
  await page.goto('/#/projects/creature');
  const credits = page.getByRole('row').filter({ hasText: '팀원 · 구현' });
  await expect(credits).toContainText('아바타 렌더링 방식 선택');
  await expect(credits).toContainText('공통 헤더 시즌 타이머 갱신');
  await expect(page.locator('a[href$="/cases/avatar-rendering"]')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: '프로젝트 종료 후 팀 워크숍' })).toBeVisible();
});

test('결제 전이와 스케줄러 검증의 근거를 개별 사례에서 제공한다', async ({ page }) => {
  await page.goto('/#/projects/creature/cases/payment');
  await expect(page.locator('.state-transitions tbody tr')).toHaveCount(4);
  await page.goto('/#/projects/creature/cases/scheduler');
  await expect(page.locator('a[href$="/QA-02-rewards-scheduler.md"]')).toBeVisible();
  await expect(page.locator('a[href$="/pull/86#issuecomment-6809447816"]')).toBeVisible();
});

test('목차에서 현업 개발로 이동하고 필터를 바꾸면 페이지 제목도 바뀐다', async ({ page }) => {
  await page.goto('/');
  const main = page.getByRole('main');
  await expect(main.locator('.identity-practice a')).toHaveCount(3);
  await page.getByRole('navigation', { name: '포트폴리오 구성' }).getByRole('link', { name: '현업 개발', exact: true }).click();
  await expect(page).toHaveTitle('현업 개발 · 이희백');
  const cases = main.locator('.case-list a');
  const order = ['metadata-core', 'tenant-boundary', 'lunch-order', 'legacy'];
  await expect(cases).toHaveCount(order.length);
  for (const [index, id] of order.entries()) {
    await expect(cases.nth(index)).toHaveAttribute('href', '#/experiences/' + id);
  }
  await cases.first().click();
  await expect(main).toContainText(/FuelPHP.*직접 설계.*Laravel/);
  await expect(main).toContainText(/협력사.*DML.*JSON/);
  await main.getByRole('link', { name: '현업 개발 사례 목록' }).click();
  await main.getByRole('link', { name: '제품·데이터' }).click();
  await expect(page).toHaveTitle('제품·데이터 · 이희백');
  await main.getByRole('link', { name: '전체', exact: true }).click();
  await expect(page).toHaveTitle('경험 사례집 · 이희백');
  await expect(cases.first()).toHaveAttribute('href', '#/experiences/metadata-core');
  await page.goto('/#/experiences/tenant-boundary');
  await expect(main).toContainText(/Laravel.*팀과 함께.*ORM/);
  await page.goto('/#/experiences/lunch-order');
  await expect(main).toContainText(/오전 10시.*팩스/);
  await page.goto('/#/print');
  await expect(main.locator('a[href$="/experiences/metadata-core"]')).toBeVisible();
});

test('홈에서 설계와 AI 활용을 탐색하고 자격증은 경력에 표시한다', async ({ page }) => {
  await page.goto('/');
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { level: 1 })).toHaveText(homeHeadline);
  await expect(main).not.toContainText(/JLPT|완료 팀 프로젝트 \d+개|90%|CSV/);
  await expect(main.locator('.facts')).toHaveCount(0);
  await page.getByRole('navigation', { name: '포트폴리오 구성' }).getByRole('link', { name: '설계와 AI 활용', exact: true }).click();
  await expect(page).toHaveURL(/#\/productivity$/);
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('설계와 AI 활용');
  await expect(main.locator('.page-heading')).toContainText(/함께 설계합니다.*규칙.*화면과 데이터.*AI에 구현.*직접 동작을 검증/);
  await expect(main.getByRole('table').filter({ hasText: '개발 상황' })).toContainText(/스터디룸.*YMS · 화면 탐색.*YMS · 서버 구현/);
  await expect(main.locator('.workflow-map strong')).toHaveText([
    '프로젝트 초기 설계 프로토콜', '기반 고속 구현 프로토콜', '이슈 기반 구현 프로토콜',
  ]);
  await expect(main.getByRole('heading', { level: 2 }).first()).toHaveText('프로젝트가 바뀔 때마다 무엇을 가져갔나');
  await expect(main.locator('.work-changes')).toBeInViewport();
  await expect(page.locator('#portfolio-outline a[href^="#/productivity/"]').first()).toHaveAttribute('href', '#/productivity/evolution');
  await expect(main.locator('.design-trace h3')).not.toBeInViewport();
  await expect(main.locator('.design-trace')).toContainText(/여러 제작팀.*제작팀 중심.*권한과 데이터 구조.*요구사항 66개 항목.*화면 13종/);
  await expect(main.locator('.design-trace')).toContainText(/탈퇴 확인창.*서버.*검증 기록.*강사님/);
  await expect(main.locator('.review-example')).toContainText(/AI에 구현을 맡기기 전에 검토 기준.*deletedViewId.*실패.*세 개.*조회/);
  await expect(main.locator('.design-practice')).toContainText(/일본 실무.*영상 제작.*YMS 초기.*스터디룸.*공동 육성.*YMS 백엔드.*프로젝트 초기 설계 프로토콜.*검증 기록.*deletedViewId/);
  await expect(main.locator('.work-changes a')).toHaveCount(7);
  await expect(main.locator('.review-example')).toContainText(/시청자 반응.*앞뒤 맥락.*제가 결정.*AI.*재현/);
  await expect(main.locator('.design-trail a')).toHaveText(['요구사항', '화면 설계', 'API 명세', '데이터 설계', '검증 기록']);
  await expect(main).toContainText('공동 육성 프로젝트를 마친 뒤');
  await expect(main.getByRole('link', { name: 'GitHub Project Bootstrapper 개인 프로젝트 보기' })).toBeVisible();
  await page.goto('/#/career');
  await expect(main.getByRole('heading', { name: '업무 시스템과 복잡한 화면' })).toBeVisible();
  await expect(main.getByRole('heading', { name: '프리랜서 영상 편집·채널 운영' })).toBeVisible();
  await expect(main).toContainText('JLPT N1 · 2022년 취득');
});

test('홈 상단은 이름과 직무, 일본 개발 경력, 한 문장과 원본 비율의 증명사진만 보여 준다', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const hero = page.locator('.identity-hero');
  const portrait = hero.getByRole('img', { name: '이희백 증명사진' });
  await expect(portrait).toBeVisible();
  await expect(portrait).toHaveAttribute('src', './profile/portrait.jpg');
  for (const width of [1440, 390, 360]) {
    await page.setViewportSize({ width, height: 900 });
    const dimensions = await portrait.evaluate(async (img) => {
      await img.decode();
      const frame = img.getBoundingClientRect();
      return { original: img.naturalWidth / img.naturalHeight, rendered: frame.width / frame.height, pageWidth: document.documentElement.scrollWidth };
    });
    expect(dimensions.rendered).toBeCloseTo(dimensions.original, 2);
    expect(dimensions.pageWidth).toBe(width);
    await expect(hero).toHaveText('이희백 · 풀스택 웹 개발자 일본 업무 시스템 개발 6년 6개월 ' + homeHeadline, { useInnerText: true });
    await expect(hero.locator('a, button')).toHaveCount(0);
  }
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', '풀스택 웹 개발자 이희백. ' + homeHeadline);
});

test('첫 문장은 화면 폭에 맞춰 줄을 나누고 대표작 YMS와 여백으로 구분된다', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [width, height] of [[1280, 720], [1440, 900], [1024, 768], [768, 1024], [390, 844], [360, 740], [320, 568]]) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    const hero = page.locator('.identity-hero');
    const yms = page.locator('.project-yms');
    await expect(hero).toBeInViewport({ ratio: 1 });
    await expect(hero.locator('h1')).toHaveText(homeHeadline, { useInnerText: true });
    expect(await hero.locator('h1').evaluate((el) =>
      Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight))), width + 'px 대표 문장 줄 수').toBe(width <= 576 ? 6 : 4);
    const intro = await hero.boundingBox();
    const card = await yms.boundingBox();
    expect(card.y - intro.y - intro.height, width + 'px 상단과 대표작의 간격').toBeGreaterThanOrEqual(48);
    await expect(yms.locator('h2')).toBeInViewport({ ratio: 1 });
    if (width >= 1024) await expect(yms.locator('strong')).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  }
  await page.getByRole('button', { name: '포트폴리오 구성' }).click();
  await page.getByRole('navigation', { name: '포트폴리오 구성' }).getByRole('link', { name: 'Career', exact: true }).click();
  await expect(page).toHaveURL('/#/career');
  await expect(page.getByRole('heading', { name: '개발 경력 6년 6개월' })).toBeInViewport();
});

test('기술 요약은 적용한 업무와 기술을 함께 보여 준다', async ({ page }) => {
  for (const path of ['skills', 'print']) {
    await page.goto('/#/' + path);
    const table = page.getByRole('table').filter({ hasText: '적용 경험과 기술' });
    await expect(table.getByRole('row').filter({ hasText: '공통 기반 설계와 자동화' })).toContainText(/검증.*협력사.*GitHub.*자동화/);
    await expect(table).toContainText(/스터디룸.*직접 구현.*JDBC.*YMS.*공동 육성.*설계.*검토.*Spring Boot.*JPA/);
    await expect(table).not.toContainText(/과거 실무|자료를 참조해 구현/);
  }
});

test('프로젝트 목록은 실제 제품 화면을 대표 이미지로 사용한다', async ({ page }) => {
  await page.goto('/#/projects');
  const covers = page.locator('.project-cover img');
  const files = ['yms-tasks.png', 'stockflow/recommendation-store.png', 'creature-growth.webp', 'study-rooms.webp', 'bootstrapper-project.png'];
  await expect(covers).toHaveCount(files.length);
  for (const [index, file] of files.entries()) {
    const cover = covers.nth(index);
    await expect(cover).toHaveAttribute('src', './evidence/' + file);
    await cover.scrollIntoViewIfNeeded();
    await cover.evaluate((image) => image.decode());
  }
});

test('홈과 프로젝트 목록의 StockFlow 카드는 서비스 목적과 본인 역할을 먼저 설명한다', async ({ page }) => {
  for (const path of ['/', '/#/projects']) {
    await page.goto(path);
    const card = page.locator('main .project-stockflow .teaser-copy');
    await expect(card).toContainText(/매장별 재고와 소비량.*발주량을 추천.*팀장.*공동 설계와 업무 분담.*발주 추세와 추천 이력/);
    await expect(card).not.toContainText(/점원 로그인|이슈를 열어/);
  }
});

test('실사 설계·실사 충돌의 3열과 동시 예약의 2열 표는 모든 열을 같은 폭으로 표시한다', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [path, count] of [['stockflow', 3], ['stockflow/cases/stocktake', 3], ['study-room/cases/reservation', 2]]) {
    await page.goto('/#/projects/' + path);
    const table = page.locator('main .sequence-table');
    await expect(table.locator('thead th')).toHaveCount(count);
    for (const width of [1440, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 800 });
      const columns = await table.evaluate((el) => Array.from(el.rows[0].cells, (cell) => cell.offsetWidth));
      expect(Math.max(...columns) - Math.min(...columns), path + ' ' + width).toBeLessThanOrEqual(1);
      expect(await table.evaluate((el) => el.parentElement.scrollWidth <= el.parentElement.clientWidth)).toBe(true);
    }
  }
});

test('StockFlow 설계표 이미지를 늦게 받아도 표와 본문의 위치가 유지된다', async ({ page }) => {
  let release;
  const pending = new Promise((resolve) => { release = resolve; });
  await page.route('**/evidence/stockflow/sdd-masked.png', async (route) => {
    await pending;
    await route.continue();
  });
  await page.goto('/#/projects/stockflow');
  const preview = page.locator('[data-capture="stockflow/sdd-masked"] .exhibit-trigger img');
  await preview.scrollIntoViewIfNeeded();
  const before = await preview.boundingBox();
  release();
  await preview.evaluate((img) => img.decode());
  const after = await preview.boundingBox();
  expect(Math.abs(before.height - after.height)).toBeLessThan(1);
});

test('StockFlow는 공동 설계와 업무 분담을 실제 시험·리뷰 사례로 연결한다', async ({ page }) => {
  await page.goto('/');
  const main = page.getByRole('main');
  await main.getByRole('link', { name: 'StockFlow', exact: true }).click();
  await expect(main.locator('.project-facts')).toContainText('팀 프로젝트(5인) · 팀장 겸 개발자');
  await expect(main.locator('[data-gallery="records"] img')).toHaveCount(3);
  for (const image of await main.locator('[data-gallery="records"] img').all()) {
    await image.scrollIntoViewIfNeeded();
    await image.evaluate((el) => el.decode());
  }
  await expect(main.locator('.process-steps')).toContainText(/12월 7일.*12월 8일.*이용권/);
  await main.locator('.project-process a[href$="/cases/entitlement"]').click();
  await expect(main.locator('.case-stockflow')).toContainText('미구매·만료·환불');
  await main.locator('.case-return').click();
  await main.locator('.case-list a[href$="/cases/connection-pool"]').click();
  await expect(main.locator('.case-stockflow')).toContainText(/저는 PR 리뷰.*동료가 권한 검사.*20건 중 18건.*같은 20건 모두 성공/);
  await page.goto('/#/projects/stockflow/cases/rollout');
  await expect(main).toContainText(/683건 중 683건.*844건 중 844건.*한 번 로그인/);
  await page.goto('/#/skills');
  await expect(main.getByRole('row').filter({ hasText: '공통 인증과 세션 관리' })).toContainText(/JWT.*Redis.*권한.*차단/);
  await expect(main.getByRole('row').filter({ hasText: '발주 화면과 조회 조건 수정' })).toContainText(/React.*발주 추세.*추천 이력/);
});

test('세 팀 프로젝트는 설계 증빙을 먼저 보여주고 협업과 기능 화면을 유지한다', async ({ page }) => {
  for (const [project, alt, count, key] of [
    ['stockflow', 'StockFlow 설계 문서 목록', 2, 'stockflow/sdd-masked'],
    ['study-room', '스터디룸 Wiki 설계 문서 목록', 2, 'study-database'],
    ['creature', '공동 육성 설계 문서 목록', 5, 'creature-design-index'],
  ]) {
    await page.goto('/#/projects/' + project);
    const main = page.getByRole('main');
    const firstImage = main.locator('img').first();
    await expect(firstImage).toHaveAttribute('alt', alt);
    await expect(main.locator('[data-gallery="design"] img')).toHaveCount(count);
    const documents = main.locator('[data-gallery^="design"] img');
    for (const image of await documents.all()) {
      await image.scrollIntoViewIfNeeded();
      await image.evaluate((img) => img.decode());
    }
    const preview = main.locator('[data-capture="' + key + '"] .exhibit-trigger img');
    const height = await preview.evaluate((img) => img.clientHeight);
    expect(height).toBeGreaterThan(0);
    expect(height).toBeLessThanOrEqual(project === 'creature' ? 650 : 730);
    const trigger = main.getByRole('button', { name: alt + ' 이미지 확대' });
    await trigger.click();
    await expect(page.getByRole('dialog').getByRole('img', { name: alt })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await expect(main.locator('[data-gallery="features"] img')).toHaveCount(project === 'stockflow' ? 6 : 4);
    if (project === 'study-room') {
      await expect(main.locator('[data-gallery="records"] img').first()).toHaveAttribute('src', './evidence/study-roadmap.png');
      await expect(main.getByRole('link', { name: '스터디룸 Projects 보드' })).toHaveAttribute('href', 'https://github.com/users/heebaek200/projects/5');
    }
  }
});

test('YMS는 홈·프로젝트 목록과 설계 사례에서 열리고 다섯 사례가 YMS로 돌아온다', async ({ page }) => {
  const main = page.getByRole('main');
  const outline = page.getByRole('navigation', { name: '포트폴리오 구성' });
  await page.goto('/');
  await expect(outline.locator('a:has(.project-category)')).toHaveText([
    'YMS 개인 프로젝트', 'StockFlow 팀 프로젝트', '다 같이 키우는 생명체 팀 프로젝트', '스터디룸 예약 관리 시스템 팀 프로젝트', 'GitHub Project Bootstrapper 개인 프로젝트',
  ]);
  const cards = main.locator('.project-teaser h2 a');
  await expect(cards).toHaveCount(4);
  await expect(cards.first()).toHaveText('YMS · 혼자 쓰던 개발 방식을 팀에 가져갔더니');
  await expect(main.locator('.project-yms .teaser-design')).toHaveAttribute('href', '#/projects/yms#design');
  await expect(main.locator('.project-yms')).toContainText(/6년간.*마감표.*정산서.*검수.*편집자의 정산.*운영자의 제작비.*같은 설명/);
  await expect(main.locator('.project-exhibits > :is(article, section) h2')).toHaveText([
    /YMS/, /동료.*자동화/, 'StockFlow', '다 같이 키우는 생명체', '스터디룸 예약 관리 시스템',
  ]);
  await expect(main.locator('.identity-practice')).toContainText(/일본.*검증 코드.*SQL.*관리 화면/);
  await expect(main.locator('.project-creature')).toContainText(/스터디룸에 이어.*자동화.*리뷰.*팀원/);
  await expect(main.locator('.project-study-room')).toContainText(/YMS.*처음으로 팀.*다음 일.*완료 조건/);
  await expect(main.locator('.home-closing')).toContainText('다시 쓸 일이 없게 만드는 과정');
  await cards.first().click();
  await expect(page).toHaveURL(/#\/projects\/yms$/);
  await outline.getByRole('link', { name: 'Projects', exact: true }).click();
  await expect(main.locator('.project-teaser .eyebrow')).toHaveText([
    '대표작 · 개인 프로젝트 · 유튜브 제작 관리', '팀 프로젝트(5인) · 팀장 겸 개발자', '팀 프로젝트(4인) · 팀장 겸 개발자', '팀 프로젝트(3인) · 팀장 겸 개발자', '개인 프로젝트 · 기획·설계·검증',
  ]);
  await cards.first().click();
  await expect(page).toHaveURL(/#\/projects\/yms$/);
  await expect(outline.getByRole('link', { name: 'YMS 개인 프로젝트' })).toHaveAttribute('aria-current', 'page');
  await expect(main).toContainText('2026.07.22 기획 시작 · 2026.12 AWS EC2 배포');
  await expect(main).not.toContainText('완료 프로젝트');
  await expect(main.getByRole('link', { name: '설계 문서 목록' })).toHaveAttribute('href', /\/docs\/index\.md$/);
  await expect(main.locator('.yms-wireframes')).toContainText(/화면 13종.*제작팀 정산과 내 정산.*12장/);
  await expect(main.getByRole('link', { name: '전체 설계 목록 HTML 소스' })).toHaveAttribute('href', /wireframes\/index\.html$/);
  for (const id of ['schedule', 'budget', 'ownership', 'settlement', 'publication']) {
    await main.locator('.case-list a[href="#/projects/yms/cases/' + id + '"]').click();
    await page.reload();
    await expect(main.locator('.decision-diagram')).toBeVisible();
    await expect(outline.locator('a[href="#/projects/yms"]').locator('..')).toHaveAttribute('data-current-branch', 'true');
    await expect(outline.locator('a[href*="/yms/cases/"]')).toHaveCount(0);
    await expect(main.locator('.case-review dt')).toHaveText(['제가 정한 규칙', 'AI에 맡긴 구현', '직접 검토한 조건']);
    await expect(main.locator('.case-review dd').last()).toContainText('?');
    await expect(main.locator('a[href$="/issues/82"]')).toHaveCount(0);
    await main.getByRole('link', { name: '프로젝트의 기술 사례 목록' }).click();
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('혼자 쓰던 개발 방식을 팀에 가져갔더니');
    await expect(main.locator('#decisions')).toBeFocused();
    await expect(main.locator('.case-list a').first()).toBeInViewport();
  }
  await page.goto('/#/projects/yms/cases/payment');
  await main.getByRole('link', { name: '프로젝트 목록' }).click();
  await expect(page).toHaveURL(/#\/projects$/);
  await page.goto('/#/productivity');
  await main.getByRole('link', { name: 'YMS에서 화면과 서버의 개발 방식을 달리한 이유' }).click();
  await expect(page).toHaveURL('/#/projects/yms#approach');
  await expect(main.locator('#approach')).toBeFocused();
});

for (const width of [1440, 360]) {
  test(`YMS 첫 화면과 목차에서 팀 적용과 세 가지 개발 판단을 먼저 읽는다 · ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 360 ? 800 : 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const root = '/#/projects/yms';
    const topics = ['motivation', 'design', 'approach'];
    const labels = ['영상 제작 6년을 개발로 잇다', '실무형 서비스로 재설계', '이슈 주도와 명세 주도'];
    const main = page.locator('.yms-detail');
    const intro = main.getByRole('navigation', { name: 'YMS 개발 과정' });
    const outline = page.locator('#portfolio-outline');
    const menu = outline.locator('a[href="#/projects/yms"]').locator('..').locator('ul a');
    await page.goto(root);
    await expect(main.locator('h1')).toHaveText('혼자 쓰던 개발 방식을 팀에 가져갔더니');
    await expect(main.locator('h1')).toBeInViewport({ ratio: 1 });
    await expect(main.locator('.lead')).toBeInViewport({ ratio: 1 });
    await expect(intro.getByRole('link')).toHaveCount(3);
    await expect(intro).toBeInViewport({ ratio: 0.99 });
    await expect(main.locator('.project-facts')).not.toBeInViewport();
    await expect(main.locator('.case-list')).not.toBeInViewport();
    for (const [index, id] of topics.entries()) {
      const link = intro.getByRole('link').nth(index);
      const path = root + '#' + id;
      await expect(link).toHaveAttribute('href', path.slice(1));
      await expect(link).toContainText(labels[index]);
      await link.click();
      await expect(page).toHaveURL(path);
      await expect(main.locator('#' + id)).toBeFocused();
      await page.reload();
      await expect(main.locator('#' + id)).toBeInViewport();
      if (width === 360) await page.locator('.outline-toggle').click();
      await expect(menu).toHaveText(labels);
      await expect(menu.nth(index)).toHaveAttribute('aria-current', 'location');
      await menu.nth(index).click();
      await expect(main.locator('#' + id)).toBeFocused();
      if (width === 360) await expect(outline).toBeHidden();
    }
  });
}

test('YMS에서 제작 경험과 실제 화면을 연결하고 두 역할과 시연 데이터를 구분한다', async ({ page }) => {
  await page.goto('/#/projects');
  await expect(page.locator('.project-yms')).toContainText(/팀에 가져갔더니.*운영자와 편집자.*제작팀별.*권한.*데이터 구조/);
  await page.locator('.project-yms h2 a').click();
  const main = page.locator('.yms-detail');
  await expect(main.locator('.lead')).toContainText(/첫 이슈를 어디서 맡나요.*직접 구현.*채팅/);
  const story = main.locator('.yms-scenario');
  await expect(story).toContainText(/17개.*68시간.*2주.*10분짜리.*수십만.*손익/);
  await expect(story).toContainText(/가상 제작팀.*로컬 시연.*모의 응답/);
  await expect(main.locator('#motivation').locator('..')).toContainText(/6년.*운영.*편집.*마감일.*검수/);
  await expect(main.locator('#design').locator('..')).toContainText(/개인 프로필.*다른 팀.*장부.*일본.*고객사.*운영자와 편집자.*혼자/);
  await expect(main.locator('.yms-transfer')).toContainText(/Wiki.*Mock.*복사본.*REST 문서 한 곳/);
  await expect(main.locator('#approach').locator('..')).toContainText(/프론트엔드 · 이슈 주도.*인계.*백엔드 · 명세 주도.*소유권/);
  const stories = main.locator('section:has([data-gallery="features"])');
  for (const id of ['schedule', 'publication', 'budget', 'settlement']) {
    await expect(stories.locator('a[href$="/cases/' + id + '"]')).toHaveCount(1);
  }
  const screens = main.locator('[data-gallery="features"]');
  await expect(screens).toHaveCount(4);
  for (const gallery of await screens.all()) await expect(gallery.locator('figure')).toHaveCount(2);
  await expect(screens.last()).toContainText(/22만 원.*시리즈 전체 손익은 30만 원/);
  await page.goto('/#/print');
  const ymsRow = page.getByRole('row').filter({ hasText: 'YMS · 유튜브 제작 관리' });
  await expect(ymsRow).toContainText(/검수.*편집자의 정산.*운영자의 제작비.*장부와 권한.*EC2/);
  await expect(ymsRow).not.toContainText(/스터디룸|공동 육성/);
});

for (const width of [1280, 390]) {
  test(`설계 이미지가 늦게 표시돼도 이동한 제목은 그대로 남는다 · ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    let release;
    const pending = new Promise((resolve) => { release = resolve; });
    await page.route('**/evidence/creature-*.png', async (route) => {
      await pending;
      await route.continue();
    });
    await page.goto('/#/projects/study-room/cases/reservation');
    await page.locator('main a[href="#/projects/creature#process"]').click();
    const target = page.locator('main #process');
    await expect(target).toBeFocused();
    const top = (await target.boundingBox()).y;
    release();
    await page.locator('[data-gallery^="design"] .exhibit-trigger img').evaluateAll(async (images) => {
      for (const image of images) image.loading = 'eager';
      await Promise.all(images.map((image) => image.decode()));
    });
    await expect(target).toBeInViewport({ ratio: 1 });
    expect(Math.abs((await target.boundingBox()).y - top)).toBeLessThan(1);
    await page.reload();
    await expect(target).toBeFocused();
    await expect(target).toBeInViewport({ ratio: 1 });
  });
}

test('현업과 팀에서 배운 판단을 다음 설계와 검토 지점까지 따라간다', async ({ page }) => {
  const main = page.getByRole('main');
  for (const [source, destination, heading] of [
    ['projects/study-room/cases/reservation', 'projects/creature#process', 'process'],
    ['projects/creature/cases/contract', 'projects/yms#contract', 'contract'],
    ['experiences/tenant-boundary', 'projects/yms#design', 'design'],
    ['experiences/production-discovery', 'projects/bootstrapper#review', 'review'],
    ['productivity', 'projects/yms#process', 'process'],
    ['productivity', 'projects/yms#contract', 'contract'],
  ]) {
    await page.goto('/#/' + source);
    await main.locator('a[href="#/' + destination + '"]').click();
    await expect(main.locator('#' + heading)).toBeFocused();
    const target = main.locator('#' + heading);
    await expect(target).toBeInViewport({ ratio: 1 });
    expect(Math.abs((await target.boundingBox()).y - 24)).toBeLessThan(1);
  }
});

test('YMS 로컬 시연 화면 여덟 장의 캡션과 원본을 확인하고 키보드로 확대한다', async ({ page }) => {
  await page.goto('/#/projects/yms');
  await page.getByRole('button', { name: '제작 경험과 화면', exact: true }).click();
  await expect(page.locator('#screens')).toBeFocused();
  const figures = page.locator('[data-gallery="features"] figure');
  await expect(figures).toHaveCount(8);
  await expect(page.locator('.yms-cost')).toContainText('40만 원');
  await expect(page.locator('.yms-scenario')).toContainText('로컬 시연');
  await expect(figures.first()).toContainText('YouTube 모의 응답');
  for (const figure of await figures.all()) {
    const image = figure.locator('button img');
    await image.scrollIntoViewIfNeeded();
    await image.evaluate((element) => element.decode());
    await expect(image).toHaveAttribute('alt', /.+/);
    await expect(figure.getByRole('link', { name: '원본' })).toHaveAttribute('href', /yms-project\/blob\/.+\/docs\/images\/scenarios\/.+\.png$/);
  }
  const trigger = figures.nth(1).getByRole('button', { name: /이미지 확대/ });
  await trigger.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.locator('img').evaluate((element) => element.decode());
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
});

test('YMS 와이어프레임은 포트폴리오에서 설계 화면을 바꾸고 각 HTML 원본을 열 수 있다', async ({ page }) => {
  await page.goto('/#/projects/yms');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.getByRole('link', { name: '화면 와이어프레임' }).click();
  const section = page.locator('.yms-wireframes');
  await expect(section.getByRole('heading')).toBeFocused();
  await expect(section.getByRole('heading')).toBeInViewport();
  const picker = section.getByRole('combobox', { name: '설계 화면' });
  await expect(picker.locator('option')).toHaveCount(12);
  for (const index of [7, 10, 11]) {
    await picker.selectOption({ index });
    const key = await picker.inputValue();
    const image = section.getByRole('img');
    await expect(image).toHaveAttribute('src', './evidence/' + key + '.png');
    await image.evaluate((img) => img.decode());
    await expect(section.getByRole('link', { name: 'HTML 소스', exact: true })).toHaveAttribute('href',
      new RegExp('/wireframes/' + key.split('/').pop() + '[.]html$'));
  }
  await section.locator('.exhibit-trigger').click();
  await expect(page.getByRole('dialog')).toContainText('화면 설계 · 예시 데이터');
  await page.keyboard.press('Escape');
  await expect(section.locator('.exhibit-trigger')).toBeFocused();
});

test('YMS는 AI 구현 검토 후 재검증 결과와 EC2 배포별 근거를 구분한다', async ({ page }) => {
  await page.goto('/#/projects/yms');
  const process = page.locator('#approach').locator('..');
  await expect(process).toContainText('다섯 차례');
  await expect(process).toContainText('서버 회귀 테스트');
  await expect(process).toContainText('외부 조회는 한 번');
  await expect(process.locator('a[href$="/issues/82"]')).toHaveCount(1);
  await expect(page.locator('a[href$="/projects/5/views/7"]')).toHaveCount(1);
  await expect(page.locator('.system-map')).toContainText(/React.*Caddy.*Spring Boot.*MySQL.*Google OIDC.*YouTube Data API/);
  const table = page.locator('.yms-verification table');
  for (const [topic, action, commit, run, comment] of [
    ['백업과 복원', '이미지 게시', '8119b19', '49935953273', '7801658086'],
    ['제작팀 협업', '이미지 게시', 'bba51a9', '50473889028', '7865330459'],
    ['YouTube 연동', '배포', '10fbecb', '50505331176', '7869993871'],
  ]) {
    const row = table.getByRole('row').filter({ hasText: topic });
    await expect(row.getByRole('link', { name: action + ' ' + commit })).toHaveAttribute('href',
      'https://github.com/heebaek200/yms-project/actions/runs/' + run);
    await expect(row.locator('a[href$="#issuecomment-' + comment + '"]')).toHaveCount(1);
  }
});

for (const width of [360, 390, 412]) {
  test(`YMS 시연 화면 여덟 장이 실제로 커지고 예시 설명을 유지한다 · ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/#/projects/yms');
    const figures = page.locator('[data-gallery="features"] figure');
    await expect(figures).toHaveCount(8);
    for (const figure of await figures.all()) {
      const trigger = figure.locator('.exhibit-trigger');
      const caption = figure.locator('figcaption');
      await expect(caption).toContainText('로컬 시연 · 예시 데이터');
      const initial = await trigger.locator('img').evaluate((img) => img.getBoundingClientRect().width);
      await trigger.click();
      const dialog = page.getByRole('dialog');
      const image = dialog.getByRole('img');
      await image.evaluate((img) => img.decode());
      expect((await image.boundingBox()).width).toBeGreaterThan(initial * 2);
      await expect(dialog).toContainText('로컬 시연 · 예시 데이터');
      await expect(dialog).toContainText(await caption.locator('span').last().innerText());
      await expect(dialog.getByRole('link', { name: '원본' })).toHaveAttribute('href', await caption.locator('a').getAttribute('href'));
      const viewport = dialog.getByRole('region');
      expect(await viewport.evaluate((el) => { el.scrollLeft = el.scrollWidth; return el.scrollLeft; })).toBeGreaterThan(0);
      await dialog.getByRole('button', { name: '전체 보기' }).click();
      expect(await viewport.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
      await dialog.getByRole('button', { name: '확대 보기' }).click();
      expect((await image.boundingBox()).width).toBeGreaterThan(initial * 2);
      await dialog.getByRole('button', { name: '닫기' }).click();
      await expect(trigger).toBeFocused();
    }
  });
}

test('YMS 캡처를 불러오지 못해도 설명과 원본은 남는다', async ({ page }) => {
  await page.route('**/yms-team-settlement.png', (route) => route.abort());
  await page.goto('/#/projects/yms');
  const settlement = page.locator('figure').filter({ hasText: '작업자별 정산 확정' });
  await settlement.scrollIntoViewIfNeeded();
  await expect(settlement.getByRole('status')).toBeVisible();
  await expect(settlement).toContainText('검수를 통과한 편집비');
  await expect(settlement.getByRole('link', { name: '원본' })).toHaveAttribute('href', /15-team-settlement\.png$/);
});

for (const [width, colorScheme, media] of [[1440, 'light', 'screen'], [390, 'dark', 'screen'], [680, 'light', 'print']]) {
  test(`YMS 표와 도식이 잘리지 않는다 · ${width}px ${colorScheme} ${media}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ media, colorScheme, reducedMotion: 'reduce' });
    for (const path of ['yms', 'yms/cases/schedule', 'yms/cases/budget', 'yms/cases/ownership', 'yms/cases/settlement', 'yms/cases/publication']) {
      await page.goto('/#/projects/' + path);
      await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme);
      await expect(page.locator(path === 'yms' ? '.yms-cost' : '.decision-diagram')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      expect(await page.locator('.table-scroll, .decision-diagram, .yms-cost').evaluateAll((items) =>
        items.every((item) => item.scrollWidth <= item.clientWidth + 1))).toBe(true);
    }
  });
}
for (const width of [1440, 360]) {
  test(`설계 문서와 작은 파일 목록을 원본보다 키우지 않는다 · ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/#/productivity/issue-development');
    await page.locator('.protocol-notes summary').click();
    const list = page.locator('[data-capture="workflow-files"] .exhibit-trigger');
    await list.locator('img').evaluate((image) => image.decode());
    expect(await list.locator('img').evaluate((image) => image.clientWidth)).toBeLessThanOrEqual(240);
    await list.click();
    const original = page.getByRole('dialog').getByRole('img');
    await original.evaluate((image) => image.decode());
    expect(await original.evaluate((image) => image.clientWidth)).toBe(320);
    await page.keyboard.press('Escape');
    for (const image of await page.locator('[data-gallery^="design"] .exhibit-trigger img').all()) {
      await image.scrollIntoViewIfNeeded();
      await image.evaluate((img) => img.decode());
      expect(await image.evaluate((img) => img.clientWidth > 0 && img.clientWidth <= img.naturalWidth)).toBe(true);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}


test('Bootstrapper는 실제 두 GUI와 실행 범위를 제공하고 AI 실행 계약으로 연결한다', async ({ page }) => {
  await page.goto('/#/projects');
  const main = page.getByRole('main');
  await expect(main.locator('.project-creature .eyebrow')).toContainText('팀 프로젝트');
  await expect(main.locator('.project-bootstrapper .eyebrow')).toContainText('개인 프로젝트');
  await main.getByRole('link', { name: 'GitHub Project Bootstrapper', exact: true }).click();
  await expect(page).toHaveURL(/#\/projects\/bootstrapper$/);
  const screenshots = main.locator('[data-gallery="setup"] img');
  await expect(screenshots).toHaveCount(2);
  const notes = main.locator('[data-gallery="design"] img');
  await expect(notes).toHaveCount(1);
  for (const img of await screenshots.or(notes).all()) {
    await img.scrollIntoViewIfNeeded();
    await img.evaluate((image) => image.decode());
  }
  await expect(main.getByRole('row', { name: /Wiki Home 수동 생성/ })).toBeVisible();
  await expect(main).toContainText('공개 여부가 Public으로 바뀔 수 있습니다');
  await main.getByRole('link', { name: '팀의 설계에서 AI에 맡길 범위를 정하는 방법' }).click();
  await expect(page).toHaveURL(/#\/productivity\/execution-contract$/);
  await expect(main.getByRole('heading', { name: '기반 고속 구현 프로토콜' })).toBeFocused();
  await expect(main.locator('.workflow-map')).toContainText(/팀원.*공통 코드/);
  await expect(main.locator('.contract-example code')).toContainText('environment.mysql-profiles');
  await expect(main.getByRole('link', { name: '공통 기반 PR #10' })).toHaveAttribute('href', 'https://github.com/heebaek200/shared-creature-game/pull/10');
  await main.locator('.protocol-notes summary').click();
  const contracts = main.locator('[data-gallery="design"] img');
  await expect(contracts).toHaveCount(4);
  for (const img of await contracts.all()) {
    await img.scrollIntoViewIfNeeded();
    await img.evaluate((image) => image.decode());
  }
  await expect(main.locator('a[href*="personal-knowledge-base"]')).toHaveCount(0);
});

test('이전 개발 생산성·About 주소는 새 정보 구조로 연결된다', async ({ page }) => {
  await page.goto('/#/experiences?area=productivity');
  await expect(page).toHaveURL(/#\/productivity$/);
  await page.goto('/#/engineering/workflow');
  await expect(page).toHaveURL(/#\/productivity\/workflow$/);
  await expect(page.getByRole('heading', { name: '프로젝트 초기 설계 프로토콜' })).toBeFocused();
  await page.goto('/#/about');
  await expect(page).toHaveURL(/#\/$/);
  await expect(page.getByRole('contentinfo').getByRole('link', { name: 'GitHub' })).toBeVisible();
});

test('개발 복귀 계기를 설명하고 직무별 대표 사례와 전체 프로젝트를 함께 제공한다', async ({ page }) => {
  const main = page.getByRole('main');
  await page.goto('/#/career');
  await expect(main.locator('.lead')).toContainText(/편집자.*제작비.*개발로 돌아왔습니다/);
  await expect(main.locator('.career-growth li')).toHaveCount(3);
  await page.goto('/#/skills');
  await expect(main.locator('.implementation-examples')).toContainText(/FuelPHP.*Laravel.*팀과 함께.*JDBC.*직접 구현.*AI/);
  const roles = [
    ['backend', 'Java 백엔드', '/projects/yms/cases/settlement', '/projects/study-room/cases/reservation', '/projects/stockflow/cases/connection-pool'],
    ['business', '업무 시스템', '/experiences/metadata-core', '/experiences/tenant-boundary', '/projects/stockflow/cases/stocktake'],
    ['productivity', '설계와 팀 리딩', '/projects/yms', '/projects/bootstrapper', '/projects/creature#process', '/projects/stockflow#process'],
  ];
  for (const [id, label, ...paths] of roles) {
    await page.goto('/');
    const guide = main.getByRole('navigation', { name: '직무별 대표 사례' });
    await guide.getByRole('link', { name: label }).click();
    await expect(page).toHaveURL('/#/projects?focus=' + id);
    await page.reload();
    await expect(guide.getByRole('link', { name: label })).toHaveAttribute('aria-current', 'page');
    const links = main.locator('.role-cases a');
    await expect(links).toHaveCount(paths.length);
    for (const [index, path] of paths.entries()) {
      await expect(links.nth(index)).toHaveAttribute('href', '#' + path);
    }
    await expect(main.locator('.project-teaser')).toHaveCount(5);
    await guide.getByRole('link', { name: '전체 보기' }).click();
    await expect(links).toHaveCount(0);
  }
  await page.goto('/#/projects?focus=unknown');
  await expect(main.locator('.role-cases')).toHaveCount(0);
  await expect(main.locator('.project-teaser')).toHaveCount(5);
});

test('메타테이블 변경을 입력 속성과 서버 검증 예시에 동시에 반영한다', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/#/experiences/metadata-core');
  const memo = page.getByRole('textbox', { name: /배송 메모/ });
  const output = page.getByRole('status');
  await expect(memo).toHaveAttribute('maxlength', '20');
  await expect(output).toContainText('조건을 충족');
  await page.getByRole('combobox', { name: '최대 길이' }).selectOption('10');
  await expect(memo).toHaveAttribute('maxlength', '10');
  await expect(memo).toHaveValue('경비실에 맡겨 주세요');
  await expect(memo).toHaveAttribute('aria-invalid', 'true');
  await expect(output).toContainText('10자까지');
  await memo.fill('12345678901');
  await expect(memo).toHaveValue('1234567890');
  await expect(output).toContainText('조건을 충족');
  await page.getByRole('button', { name: '비우기' }).click();
  await expect(output).toContainText('입력해 주세요');
  await page.getByRole('checkbox', { name: '필수 입력' }).uncheck();
  await expect(memo).not.toHaveAttribute('required', '');
  await expect(output).toContainText('조건을 충족');
  await page.getByRole('button', { name: '예시 초기화' }).click();
  await expect(memo).toHaveAttribute('maxlength', '20');
  await expect(memo).toHaveAttribute('required', '');
  await expect(memo).toHaveValue('경비실에 맡겨 주세요');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('네 프로젝트에서 기술 사례와 AI 검토 근거로 이동한다', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const main = page.getByRole('main');
  const links = main.getByRole('navigation', { name: '대표 기술 사례' }).getByRole('link');
  for (const [id, targets] of [
    ['stockflow', ['/cases/stocktake', '/cases/connection-pool', '/cases/rollout']],
    ['study-room', ['/cases/reservation', '/cases/reservation-ownership']],
    ['creature', ['/cases/contract', '/cases/season-header', '/cases/scheduler']],
    ['yms', ['/cases/settlement', '#review']],
    ['bootstrapper', ['#setup', '#review']],
  ]) {
    for (const [index, target] of targets.entries()) {
      const root = '/#/projects/' + id;
      await page.goto(root);
      await expect(links).toHaveCount(targets.length);
      if (id === 'yms') {
        await expect(links.nth(index)).not.toBeInViewport();
      } else {
        await expect(links.nth(index)).toBeInViewport();
      }
      await links.nth(index).click();
      await expect(page).toHaveURL(root + target);
      if (target.startsWith('#')) {
        await expect(main.locator(target)).toBeFocused();
        await page.reload();
        await expect(main.locator(target)).toBeInViewport();
      } else {
        await expect(main.locator('article.case-' + id + ' .decision-diagram')).toBeVisible();
      }
    }
    if (id === 'yms') await expect(main.locator('#review').locator('..')).toContainText(/저장 직전.*두 번째 요청자.*한 명뿐/);
    if (id === 'bootstrapper') await expect(main).toContainText(/deletedViewId.*projectV2View.*세 개가 모두/);
  }
});

test('기술별 구현 위치와 테스트 또는 실행 기록이 같은 행에서 열린다', async ({ page }) => {
  await page.goto('/#/skills');
  const main = page.getByRole('main');
  for (const [code, result] of [
    ['ReservationCreateService.java', 'ReservationCreateServiceTest/index.html'],
    ['PhotoSubmissionCleanupWork.java', 'PhotoSubmissionCleanupWorkTest.java'],
    ['TeamProjectStarter.ps1#L1059', 'TeamProjectStarter.ps1#L1130'],
    ['WorkspaceContext.tsx', 'tests/browser/release.mjs'],
    ['SettlementWriteService.java', 'SettlementConfirmationTest.java'],
    ['chatSession.ts', 'chat.test.mjs'],
    ['YoutubeSyncService.java', 'YoutubeSyncServiceTest.java'],
    ['GoogleAuthService.java', 'GoogleAuthIntegrationTest.java'],
    ['workflows/release.yml', 'actions/runs/50600456584'],
  ]) {
    const row = main.getByRole('row').filter({ has: page.locator('a[href*="' + code + '"]') });
    await expect(row.locator('a[href*="' + result + '"]')).toHaveCount(1);
    await expect(row.locator('a[href*="' + code + '"]')).toHaveAttribute('href', /\/blob\/[a-f0-9]{40}\/.+#L\d+-L\d+$/);
  }
});

test('공개 페이지와 인쇄 요약에 내부 보고용 문구가 남아 있지 않다', async ({ page }) => {
  const roots = ['', 'productivity', 'projects', 'projects/stockflow', 'projects/creature', 'projects/study-room', 'projects/yms', 'projects/bootstrapper', 'experiences', 'career', 'skills', 'print'];
  const paths = new Set(roots.map((root) => '/#/' + root));
  const internalWording = /AMALITE|AMAILTE|SPEAR|STEYR|개발 생산성|합의한 규칙은 테스트로 남겼습니다|개인 프로젝트에서 팀으로, 다시 YMS로|미검증|NOT RUN|재실행하지 않았|검증 결과에 포함되지|검증 범위 밖|확인하지 못했|별도로 측정하지|제시할 자료는 없|증빙 미확보|\(회고\)|\(사용자 진술\)|예정|(?:검증|확인|검토|보완)\s*필요|미확정|미확인|미정|추후|TBD|TODO|다음 개선|개선 방향|수강 중/i;
  const main = page.getByRole('main');
  for (const path of paths) {
    await page.goto(path);
    await expect(main.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('body')).not.toContainText(internalWording);
    const labels = await page.locator('[aria-label], [alt], [title], meta[name="description"]').evaluateAll((nodes) =>
      nodes.flatMap((el) => ['aria-label', 'alt', 'title', 'content'].map((attr) => el.getAttribute(attr))).join('\n'));
    expect(labels).not.toMatch(internalWording);
    // WebSocket의 폴링 주기와 CSV 처리 시간은 서로 다른 지표다.
    if (!path.endsWith('/experiences/legacy')) await expect(main).not.toContainText(/약 30초(?! 간격)|약 90%/);
    // PDF의 절대 주소와 사이트의 상대 주소에서 같은 화면 경로를 읽는다.
    const detailLinks = await page.locator('a[href]').evaluateAll((anchors) => anchors.map((link) =>
      link.hash.split('#')[1]).filter((path) => path?.startsWith('/')));
    for (const link of detailLinks) paths.add('/#' + link);
  }
});
