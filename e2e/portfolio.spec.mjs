import { expect, test } from '@playwright/test';
import { stockflowCases } from '../src/stockflow.ts';

const careerPeriods = ['2014.07–2020.12', '2021.01–2026.06', '2026.07–2027.01'];

const creatureHeadline = '칸반 보드가 제 이름으로 가득 찰까 봐';
const homeHeadline = '저는 개발자를 2번 선택했습니다.';

test('홈에서 상세를 탐색하고 새로고침과 잘못된 ID를 처리한다', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  const outline = page.getByRole('navigation', { name: '포트폴리오 구성' });
  await expect(outline.locator(':scope > ul > li')).toHaveCount(6);
  await expect(page.locator('.project-teaser img')).toHaveCount(4);
  await expect(page.locator('.project-teaser h2 a').first()).toHaveAttribute('href', '#/projects/yms');
  const project = outline.getByRole('link', { name: '다 같이 키우는 생명체 팀 프로젝트･소셜 게이미피케이션', exact: true });
  await project.click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(creatureHeadline);
  await expect(project).toHaveAttribute('aria-current', 'page');
  await expect(outline.getByRole('link', { name: 'Projects' }).locator('..')).toHaveAttribute('data-current-branch', 'true');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(creatureHeadline);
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
  await outline.getByRole('link', { name: '스터디룸 예약 관리 시스템 미니 팀 프로젝트･공간 예약', exact: true }).click();
  await expect(outline).toBeHidden();
  await toggle.click();
  await outline.getByRole('link', { name: '동시에 예약하면?', exact: true }).click();
  await expect(outline).toBeHidden();
  await expect(page.locator('main #locking')).toBeFocused();
  const reservation = { name: '3초씩 두 번 기다렸는데 3초가 걸렸습니다', exact: true };
  await page.getByRole('main').getByRole('link', reservation).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(reservation.name);
  await expect(page.getByRole('main')).toBeFocused();
  await page.getByRole('link', { name: '프로젝트의 기술 사례 목록' }).click();
  await expect(page.locator('summary#decisions')).toBeFocused();
  await expect(page.locator('.case-list').getByRole('link', reservation)).toBeVisible();
});

for (const [width, height] of [[1366, 768], [390, 844], [320, 568]]) {
  test(`하단 링크가 글의 처음과 끝에서 보이고 마지막 본문 링크와 겹치지 않는다 · ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' });
    await page.goto('/#/projects/study-room/cases/reservation');
    const footer = page.locator('.site-footer');
    await expect(footer).toHaveCSS('position', 'sticky');
    await expect(footer.getByRole('link')).toHaveText(['인쇄용 요약', 'GitHub', '기술 블로그']);
    for (const part of [0, .5, 1]) {
      await page.evaluate(fraction => window.scrollTo(0, document.documentElement.scrollHeight * fraction), part);
      const bar = await footer.boundingBox();
      // 마지막 스크롤 위치는 정수 픽셀로 반올림되지만 rem으로 정한 높이는 소수일 수 있다.
      expect(Math.abs(bar.y + bar.height - height)).toBeLessThan(1);
      expect(bar.height).toBeLessThanOrEqual(56);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
    const back = await page.locator('.case-return').boundingBox();
    expect(back.y + back.height).toBeLessThan((await footer.boundingBox()).y);
    await footer.getByRole('button', { name: '라이트 모드' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    expect((await footer.boundingBox()).height).toBeLessThanOrEqual(56);
    await footer.getByRole('link', { name: '인쇄용 요약' }).click();
    await expect(page).toHaveURL('/#/print');
    await page.emulateMedia({ media: 'print' });
    await expect(footer).toBeHidden();
  });
}

test('인쇄용 요약은 두 장의 경력과 프로젝트를 좁은 화면과 다크 모드에서도 읽을 수 있다', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto('/#/print');
  await expect(page.getByRole('banner')).toHaveCount(0);
  const footer = page.getByRole('contentinfo');
  await footer.getByRole('button', { name: '다크 모드' }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  const summary = page.locator('.print-summary');
  const sheets = summary.locator('.print-sheet');
  await expect(sheets).toHaveCount(2);
  await expect(page).toHaveTitle('저는 개발자를 2번 선택했습니다. · 이희백');
  for (const width of [320, 390, 850, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await expect(summary.getByRole('button', { name: '인쇄 또는 PDF 저장' })).toBeVisible();
  }
  await page.evaluate(() => { window.print = () => { window.printRequested = true; }; });
  await summary.getByRole('button', { name: '인쇄 또는 PDF 저장' }).click();
  expect(await page.evaluate(() => window.printRequested)).toBe(true);

  await page.emulateMedia({ media: 'print' });
  await expect(page.getByRole('navigation')).toBeHidden();
  await expect(footer).toBeHidden();
  await expect(summary.locator('.print-action')).toBeHidden();
  const root = 'https://heebaek200.github.io/developer-portfolio/';
  const first = sheets.first();
  await expect(first.getByRole('heading', { level: 1 })).toHaveText('이희백');
  await expect(first.locator('.print-intro h2')).toHaveText('저는 개발자를 2번 선택했습니다.');
  await expect(first.locator('.print-intro')).toContainText(/2014년.*2026년.*개발자로 6년 반.*영상 편집자로 5년 반.*어떤 일인지 알고 있는데도/);
  await expect(first.locator('.print-career-line > span')).toHaveText(careerPeriods.map(period => period.replace('–', ' - ')));
  await expect(first.locator('.print-education')).toContainText(/동아대학교.*정보처리기사.*JLPT N1 · 2022년 취득.*PCCP/);
  await expect(first.locator('.print-qr')).toHaveAttribute('href', root);
  await expect.poll(() => first.getByAltText('포트폴리오 QR 코드').evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
  await expect(first.locator('footer a')).toHaveText(['heebaek200.github.io/developer-portfolio/', 'heebaek.tistory.com', 'github.com/heebaek200']);
  await expect(summary.locator('.print-counter')).toHaveText(['1 / 2', '2 / 2']);

  const projects = sheets.last().locator('.print-project');
  await expect(sheets.last().getByRole('heading', { name: '프로젝트', exact: true })).toBeVisible();
  await expect(projects.locator('h3 a')).toHaveText(['YMS', 'StockFlow', '다 같이 키우는 생명체', '스터디룸 예약 관리 시스템', 'GitHub Project Bootstrapper']);
  for (const path of ['yms', 'stockflow', 'creature', 'study-room', 'bootstrapper']) {
    await expect(projects.locator('h3 a[href="' + root + 'index.html#/projects/' + path + '"]')).toHaveCount(1);
  }
  await expect(projects.nth(0)).toContainText(/개인 프로젝트.*AI에 맡겼습니다.*한 건만.*API 명세.*구현.*테스트/);
  await expect(projects.nth(0)).not.toContainText(/팀원들|복사본/);
  await expect(projects.nth(1)).toContainText(/5인.*팀장.*사흘간 함께 설계.*공통 인증.*발주 추세.*AWS 시연.*로그인.*마지막 일주일.*27건 중 24건/);
  await expect(projects.nth(1).locator('a[href$="#verification"]')).toHaveText('마지막 일주일의 기록');
  await expect(projects.nth(2)).toContainText(/4인.*팀장.*포스트잇.*리뷰.*팀원이/);
  await expect(projects.nth(3)).toContainText(/미니 팀 프로젝트.*3인.*일곱 건이 실패.*JDBC.*직접 작성.*자동 테스트.*AI/);
  await expect(projects.nth(4)).toContainText(/개인 프로젝트.*PowerShell.*Codex.*실제 GitHub/);
  await expect(projects.locator('a[href*="/stockflow/cases/"]')).toHaveCount(0);
  await expect(projects.locator('a[href*="/cases/"]')).toHaveCount(4);

  // 기본 글꼴과 Windows 대체 글꼴 모두 쪽 번호와 하단 주소가 셋째 장으로 밀리지 않아야 한다.
  for (const fallback of [false, true]) {
    if (fallback) await page.addStyleTag({ content: '.print-summary { font-family: "Portfolio Malgun", "Malgun Gothic", sans-serif; }' });
    const pdf = await page.pdf({ preferCSSPageSize: true });
    expect(pdf.subarray(0, 4).toString()).toBe('%PDF');
    expect(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)).toHaveLength(2);
  }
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
    // QR 코드와 각 장의 하단에 포트폴리오 주소가 한 번씩 나온다.
    await expect(links).toHaveCount(23);
    const expected = await links.evaluateAll((anchors) => anchors.map((a) => a.href));
    expect(new Set(expected).size).toBe(21);
    expect(expected).toEqual(expect.arrayContaining([root, 'https://heebaek.tistory.com/', 'https://github.com/heebaek200']));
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
  await expect(page.locator('main #closing')).toBeVisible();
  await page.locator('summary#team').click();
  await expect(page.getByRole('row').filter({ hasText: '팀원 · 구현' })).toBeVisible();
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
    await page.locator('#portfolio-outline a[href="#/projects/' + project + '#screens"]').click();
    await expect(page.locator('main #screens')).toBeFocused();
    const images = page.locator('[data-gallery="features"] .exhibit-trigger img');
    await expect(images).toHaveCount(4);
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

test('프로젝트 목록에서 25편의 기술 주제를 찾고 원래 제목으로 글을 연다', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const topics = new Set();
  for (const [project, count] of [['yms', 5], ['stockflow', 9], ['creature', 8], ['study-room', 3]]) {
    await page.goto('/#/projects');
    const card = page.locator('.project-' + project);
    await card.getByRole('link', { name: '기술 사례 ' + count + '편' }).click();
    const rows = page.locator('.project-cases li');
    await expect(rows).toHaveCount(count);
    await expect(rows.first()).toBeInViewport({ ratio: 1 });
    for (const row of await rows.all()) {
      const label = await row.locator('span').innerText();
      expect(label).toContain(' · ');
      topics.add(label);
      const link = row.getByRole('link');
      await expect(link).toHaveAccessibleDescription(label);
      await expect(link).toHaveAccessibleName(await link.textContent());
    }
    const title = await rows.first().getByRole('link').textContent();
    await rows.first().getByRole('link').click();
    await expect(page.locator('main h1')).toHaveText(title);
  }
  expect(topics.size).toBe(25);
});

test('스터디룸의 팀 역할과 기술 사례가 서로 다른 자료를 바로 펼친다', async ({ page }) => {
  await page.goto('/#/projects/study-room');
  for (const id of ['team', 'decisions']) {
    await page.locator('#portfolio-outline a[href="#/projects/study-room#' + id + '"]').click();
    const target = page.locator('summary#' + id);
    await expect(target).toBeFocused();
    await expect(target.locator('..')).toHaveJSProperty('open', true);
    await expect(target.locator('..').locator(id === 'team' ? 'table' : '.project-cases').first()).toBeVisible();
  }
});

test('프로젝트에 귀속된 모든 기술 사례가 자체 도식과 근거를 제공한다', async ({ page }) => {
  for (const [project, expectedCount] of [['creature', 8], ['study-room', 3], ['yms', 5]]) {
    await page.goto('/#/projects/' + project);
    if (project !== 'yms') await page.locator('summary#decisions').click();
    const links = page.locator('.case-list').getByRole('link');
    await expect(links).toHaveCount(expectedCount);
    const paths = await links.evaluateAll((items) => items.map((item) => item.getAttribute('href')));
    for (const path of paths) {
      expect(path).toContain('#/projects/' + project + '/cases/');
      await page.goto('/' + path);
      await expect(page.locator('.decision-diagram')).toBeVisible();
      if (project === 'yms') {
        await expect(page.locator('.case-yms')).toContainText('AI에');
        await expect(page.locator('.case-yms dl.case-detail')).toHaveCount(0);
      } else {
        const article = page.locator('article.case-' + project);
        await expect(article.locator('.breadcrumb')).toContainText('기술 사례');
        await expect(article.locator('.case-detail')).toHaveCount(0);
        await expect(article.locator(':scope > p:not(.breadcrumb)').first()).toBeVisible();
      }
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
  await expect(main.locator('pre').first()).toContainText(/SELECT hourly_rate\s+FROM study_room\s+WHERE room_id = \?\s+FOR UPDATE/);
  await expect(main.locator('a[href$="/ReservationCreateDAO.java#L18-L69"]')).toBeVisible();
  await page.goto('/#/projects/creature');
  await expect(main).toContainText('2026.10.30–11.23');
  await main.locator('summary#team').click();
  await expect(main.getByRole('row').filter({ hasText: 'Webhook과 스케줄러' })).toContainText('Codex');
  await expect(main).not.toContainText('직접 구현한 백엔드');
  await main.locator('summary#verification').click();
  await expect(main.getByRole('row').filter({ hasText: 'QA-04' })).toContainText(/30초.*HTTP 200/);
  await page.goto('/#/projects/creature/cases/websocket');
  await expect(main.locator('.case-creature')).toContainText(/30초 동기화 중.*30초 간격.*HTTP 200/);
  await expect(main.locator('a[href*="QA-04-websocket.md"]')).toBeVisible();
  await page.goto('/#/projects/creature/cases/photo-retention');
  await expect(main.locator('.case-creature')).toContainText(/MySQL 통합 테스트.*100건.*200장.*재시도.*100장/);
  await page.goto('/#/projects/creature/cases/contract');
  await expect(main).toContainText(/초안.*필수 항목.*중복/);
  await expect(main.locator('time')).toHaveText(['2026년 11월 12일 낮 12시 14분', '같은 날 오후 3시 34분']);
  for (const issue of [28, 60, 23]) await expect(main.locator('a[href$="/issues/' + issue + '"]')).toBeVisible();
});

test('두 시기의 삽화와 경력표를 보고 업무 내역 다섯 개를 펼치거나 접은 채 인쇄한다', async ({ page }) => {
  await page.goto('/#/career');
  const story = page.getByRole('main').locator('.career-story');
  await expect(story.locator('.career-summary tbody th')).toHaveText(careerPeriods);
  const picture = story.locator('figure').getByRole('img', { name: /2014.*2026/ });
  await picture.evaluate((image) => image.decode());
  await expect(picture).toBeVisible();
  const chapters = story.locator('details');
  const visibleTables = chapters.locator('table:visible');
  await expect(chapters).toHaveCount(5);
  await expect(visibleTables).toHaveCount(0);
  for (const summary of await chapters.locator('summary').all()) await summary.press('Enter');
  await expect(visibleTables).toHaveCount(5);
  await expect(chapters.last()).toContainText(/Premiere Pro.*After Effects.*Photoshop/);
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 860 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
  for (const summary of await chapters.locator('summary').all()) await summary.press('Space');
  await expect(visibleTables).toHaveCount(0);
  await page.emulateMedia({ media: 'print' });
  await expect(visibleTables).toHaveCount(5);
});

test('경력의 담당 범위와 YMS 적용 근거를 기술 표와 통합 검증에서 확인한다', async ({ page }) => {
  const main = page.getByRole('main');
  await page.goto('/#/career');
  await main.locator('summary').filter({ hasText: '운송·창고' }).click();
  await expect(main.getByRole('row').filter({ hasText: '사내 모바일 앱' })).toContainText(/기존 Android.*신청.*취소/);
  await main.locator('summary').filter({ hasText: 'PostgreSQL' }).click();
  await expect(main.getByRole('row').filter({ hasText: '공유 테이블' })).toContainText(/Laravel.*팀과 함께/);
  await main.locator('a[href="#/projects/yms"]').click();
  await expect(page).toHaveURL(/#\/projects\/yms$/);
  await page.goto('/#/skills');
  await expect(page.getByRole('contentinfo').getByRole('link', { name: '기술 블로그' })).toHaveAttribute('href', 'https://heebaek.tistory.com/');
  await expect(main.locator('.java-examples')).toContainText('트랜잭션');
  for (const text of ['React', 'STOMP', 'Google OIDC', 'Flyway']) {
    await expect(main.locator('summary').filter({ hasText: text })).toBeVisible();
  }
  await main.locator('summary').filter({ hasText: 'Flyway' }).click();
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
    ['projects/study-room', '예약 신청'], ['projects/bootstrapper', '저장소 준비 화면'],
    ['projects/bootstrapper', 'Wiki·Projects 구성 화면'], ['productivity', '공동 육성 팀에서 AI에 맡긴 화면 개발 범위'],
  ]) {
    await page.goto('/#/' + route);
    if (route === 'productivity') await page.locator('summary').filter({ hasText: '기반 고속 구현 프로토콜' }).click();
    if (label === '계정·그룹 운영 ERD' || label === '스터디룸 Wiki 설계 문서 목록') await page.locator('summary#design-documents').click();
    if (route === 'projects/stockflow') {
      const topic = label.includes('실사') ? '사흘간 함께 본 설계서' : '작업 보드에';
      await page.locator('summary').filter({ hasText: topic }).click();
    }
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
  await expect(page.locator('.case-creature')).toContainText(/10분 독서.*QUEST_PERIOD_ENDED.*PREPARING.*135번 이슈로 등록하고 제가 맡았습니다.*137번 Pull Request/);
  await page.goto('/#/projects/creature/cases/season-header');
  const review = page.locator('article[data-case="season-header"]');
  await expect(review).toContainText('다른 팀원이 작성한 코드입니다.');
  await expect(review).toContainText(/수정을 부탁드렸습니다.*팀원은.*다시 읽어 보고 승인했습니다/);
  await expect(review.locator('a[href$="/pull/95#issuecomment-6848395011"]')).toBeVisible();
  await expect(review.locator('a[href$="/pull/95#issuecomment-6905448441"]')).toBeVisible();
  await page.goto('/#/projects/creature');
  await page.locator('summary#team').click();
  const credits = page.getByRole('row').filter({ hasText: '팀원 · 구현' });
  await expect(credits).toContainText('아바타 렌더링 방식 선택');
  await expect(credits).toContainText('공통 헤더 시즌 타이머 갱신');
  await expect(page.locator('a[href$="/cases/avatar-rendering"]')).toHaveCount(0);
  const workshop = page.locator('summary#workshop');
  await expect(workshop).toHaveText('프로젝트 종료 후 팀 워크숍');
  await workshop.click();
  await expect(workshop.locator('..').locator('a[href*="/shared-creature-game/wiki/"]')).toBeVisible();
});

test('결제 전이와 스케줄러 검증의 근거를 개별 사례에서 제공한다', async ({ page }) => {
  await page.goto('/#/projects/creature/cases/payment');
  await expect(page.locator('.case-creature')).toContainText(/상점과 결제 화면의 연동은 제가.*Codex.*환불 서비스를 담당한 팀원.*테스트 PG/);
  await expect(page.locator('.decision-diagram tbody tr')).toHaveText([/취소 완료.*회수/, /취소 실패 확정.*그대로/, /아직 알 수 없음.*다시 조회/]);
  const clips = page.locator('.case-creature .exhibit');
  await expect(clips).toHaveCount(4);
  for (const clip of await clips.all()) {
    await clip.locator('.exhibit-trigger').click();
    const video = page.getByRole('dialog').locator('video');
    await expect.poll(() => video.evaluate((element) => [element.videoWidth, element.videoHeight])).toEqual([960, 750]);
    await page.keyboard.press('Escape');
  }
  await page.goto('/#/projects/creature/cases/scheduler');
  await expect(page.locator('a[href$="/QA-02-rewards-scheduler.md"]')).toBeVisible();
  await expect(page.locator('a[href$="/pull/86#issuecomment-6809447816"]')).toBeVisible();
});

test('목차에서 현업 개발로 이동하고 필터를 바꾸면 페이지 제목도 바뀐다', async ({ page }) => {
  await page.goto('/');
  const main = page.getByRole('main');
  await expect(main.locator('.practice-history a')).toHaveCount(4);
  await page.getByRole('navigation', { name: '포트폴리오 구성' }).getByRole('link', { name: '현업 개발', exact: true }).click();
  await expect(page).toHaveTitle('현업 개발 · 이희백');
  const chapters = main.locator('.professional-chapters > details');
  const order = ['metadata-core', 'tenant-boundary', 'lunch-order', 'legacy'];
  await expect(chapters).toHaveCount(order.length);
  for (const [index, id] of order.entries()) {
    const chapter = chapters.nth(index);
    await expect(chapter).toHaveJSProperty('open', false);
    await expect(chapter.locator(':scope > summary')).toHaveAttribute('id', id);
    await expect(chapter.locator('a[href="#/experiences/' + id + '"]')).toHaveCount(1);
  }
  await chapters.first().locator(':scope > summary').click();
  await chapters.first().locator('a[href="#/experiences/metadata-core"]').click();
  await expect(page).toHaveURL('/#/experiences/metadata-core');
  await expect(main).toContainText(/FuelPHP.*직접 설계.*Laravel/);
  await expect(main).toContainText(/협력사.*DML.*JSON/);
  await main.getByRole('link', { name: '현업 개발 사례 목록' }).click();
  await main.getByRole('link', { name: '제품·데이터' }).click();
  await expect(page).toHaveTitle('제품·데이터 · 이희백');
  await main.getByRole('link', { name: '전체', exact: true }).click();
  await expect(page).toHaveTitle('경험 사례집 · 이희백');
  await expect(main.locator('.case-list a').first()).toHaveAttribute('href', '#/experiences/metadata-core');
  await page.goto('/#/experiences/tenant-boundary');
  await expect(main).toContainText(/Laravel.*팀(?:원들)?과 함께.*ORM/);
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
  const opening = main.locator('.practice-opening');
  await expect(opening.getByRole('heading')).toBeInViewport();
  await expect(opening).toContainText(/이슈를 맡아서.*다음 날 아침.*API 설계서/);
  const illustration = opening.getByRole('img', { name: /삽화/ });
  await illustration.evaluate((image) => image.decode());
  await expect(illustration).toBeInViewport();
  await expect(main.locator('details[open]')).toHaveCount(0);
  await opening.locator('summary').click();
  await expect(opening.getByRole('table')).toContainText(/REQ-GRP-001.*createGroup/);
  await expect(opening.getByRole('link', { name: /PR #46/ })).toHaveAttribute('href', /pull\/46\/files$/);
  await expect(main.locator('.design-practice')).toContainText(/탈퇴 확인창.*API 명세.*서버 통합 테스트.*같은 명세.*두 번째 실행.*기존 보드.*팀원의 다음 작업/);
  await expect(main.locator('a[href="#/projects/creature/cases/contract"]')).toBeVisible();
  await expect(main.getByRole('link', { name: 'GitHub Project Bootstrapper' })).toBeVisible();
  await expect(main.locator('.practice-protocol summary h3')).toHaveText([
    '프로젝트 초기 설계 프로토콜', '기반 고속 구현 프로토콜', '이슈 기반 구현 프로토콜',
  ]);
  await main.locator('.practice-protocol summary').first().click();
  await expect(main.getByRole('table').filter({ hasText: '개발 상황' })).toContainText(/스터디룸.*YMS · 화면 탐색.*YMS · 서버 구현/);
  await main.locator('.practice-protocol summary').last().click();
  await expect(main.getByText(/공동 육성 프로젝트를 마친 뒤/)).toBeVisible();
  await page.goto('/#/career');
  await expect(main.getByRole('heading', { name: /회사를 옮기고도/ })).toBeVisible();
  await expect(main.locator('.career-summary tbody tr').nth(1)).toContainText(/영상 편집.*채널 운영/);
  await expect(main).toContainText('JLPT N1 · 2022년 취득');
});

test('설계와 AI 활용 목차는 세 주제의 도입으로 이동한다', async ({ page }) => {
  await page.goto('/#/productivity');
  const links = page.locator('#portfolio-outline a[href^="#/productivity/"]');
  await expect(links).toHaveText(['팀 설계와 API 명세', '자동화와 코드 리뷰', 'Codex에 맡기는 일']);
  for (const [index, id] of ['evolution', 'bootstrapper', 'protocols'].entries()) {
    const link = links.nth(index);
    await expect(link).toHaveAttribute('href', '#/productivity/' + id);
    await link.click();
    const target = page.locator('main #' + id);
    await expect(target).toBeFocused();
    await expect(target).toBeInViewport({ ratio: 1 });
  }
  await expect(page.locator('details.practice-protocol[open]')).toHaveCount(0);
});

test('설계와 AI 활용의 기존 세부 주소는 해당 제목과 자료를 바로 보여 준다', async ({ page }) => {
  for (const id of ['design', 'review-bottleneck', 'team-review', 'workflow', 'execution-contract', 'issue-development']) {
    await page.goto('/#/productivity/' + id);
    const target = page.locator('main #' + id);
    await expect(target).toBeFocused();
    await expect(target).toBeInViewport({ ratio: 1 });
    if (id === 'design') {
      await expect(page.locator('.design-trail')).toBeVisible();
      await expect(page.locator('.design-trail a')).toHaveText(['요구사항', '화면 설계', 'API 명세', '데이터 설계', '검증 기록']);
    }
    if (['workflow', 'execution-contract', 'issue-development'].includes(id)) {
      const notes = page.locator('details.practice-protocol').filter({ has: page.locator('#' + id) });
      await expect(notes).toHaveJSProperty('open', true);
      await notes.locator('summary').click();
      await expect(notes).toHaveJSProperty('open', false);
      await page.reload();
      await expect(notes).toHaveJSProperty('open', true);
      await expect(target).toBeFocused();
    }
  }
});

test('홈에서 두 번의 선택과 경력, 지원자 정보 바로가기와 원본 비율의 증명사진을 읽는다', async ({ page }) => {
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
    await expect(hero.locator('.eyebrow')).toHaveText('이희백 · 풀스택 웹 개발자 일본 업무 시스템 개발 6년 6개월');
    await expect(hero.locator('h1 em')).toHaveText('2번');
    await expect(hero.locator('.identity-copy')).toContainText(/2014년.*개발자로 6년 반.*영상 편집자로 5년 반.*2026년.*알고도 말입니다/);
    await expect(hero.getByRole('link')).toHaveText(['경력과 교육', '사용한 기술', 'A4 두 장으로 보기']);
  }
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', '풀스택 웹 개발자 이희백. ' + homeHeadline);
});

test('홈 소개와 일화의 바로가기로 해당 글과 본문 대목을 연다', async ({ page }) => {
  const targets = [
    ['/career', '.career-story'],
    ['/skills', '.skills-story'],
    ['/print', '.print-intro h2'],
    ['/projects/yms/cases/settlement', '.case-yms'],
    ['/projects/stockflow#verification', '#verification'],
    ['/projects/creature#review', '#review'],
    ['/projects/study-room#locking', '#locking'],
    ['/experiences/metadata-core', '.professional-copy'],
    ['/experiences/production-discovery', '.professional-copy'],
    ['/projects/bootstrapper', '.boot-story'],
    ['/productivity#design', '#design'],
  ];
  await page.goto('/');
  const links = page.locator('.identity-links a, .home-projects .teaser-design, .practice-history a');
  await expect(links).toHaveCount(targets.length);
  for (const [index, [path, selector]] of targets.entries()) {
    const link = links.nth(index);
    await expect(link).toHaveAttribute('href', '#' + path);
    await link.click();
    await expect(page).toHaveURL('/#' + path);
    const target = page.locator('main ' + selector);
    await expect(target).toBeInViewport();
    if (path.includes('#')) await expect(target).toBeFocused();
    if (path === '/print') await expect(target).toHaveText(homeHeadline);
    await page.goBack();
  }
});

test('첫 화면의 한 줄 제목과 직무별 바로가기가 고정 푸터 위에 보이고 대표작이 뒤따른다', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [width, height] of [[1280, 720], [1440, 900], [1024, 768], [768, 1024], [390, 844], [360, 740], [320, 568]]) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    const hero = page.locator('.identity-hero');
    const yms = page.locator('.project-yms');
    await expect(hero).toBeInViewport({ ratio: 1 });
    await expect(hero.locator('h1')).toHaveText(homeHeadline, { useInnerText: true });
    expect(await hero.locator('h1').evaluate((el) =>
      Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight))), width + 'px 대표 문장 줄 수').toBe(1);
    const rows = await hero.getByRole('link').evaluateAll(links => links.map(link => Math.round(link.getBoundingClientRect().top)));
    expect(new Set(rows).size, width + 'px 바로가기 줄 수').toBe(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const intro = await hero.boundingBox();
    const card = await yms.boundingBox();
    expect(card.y - intro.y - intro.height, width + 'px 상단과 대표작의 간격').toBeGreaterThanOrEqual(16);
    const guide = await page.locator('.identity-hero + .guide-links').boundingBox();
    const footer = await page.locator('.site-footer').boundingBox();
    expect(guide.y + guide.height).toBeLessThanOrEqual(footer.y);
    expect(card.y).toBeGreaterThan(guide.y + guide.height);
    if (height >= 740) await expect(yms.locator('h2')).toBeInViewport({ ratio: 1 });
    if (width >= 1024) await expect(yms.locator('strong').last()).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  }
  await page.getByRole('button', { name: '포트폴리오 구성' }).click();
  await page.getByRole('navigation', { name: '포트폴리오 구성' }).getByRole('link', { name: 'Career', exact: true }).click();
  await expect(page).toHaveURL('/#/career');
  await expect(page.getByRole('heading', { name: '개발 경력 6년 6개월' })).toBeInViewport();
});

test('나사 머리를 눌러 설명을 열고 키보드로 다시 조이면 처음 각도로 돌아온다', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#/skills');
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('제일 자신 있는 기술이요?');
  await expect(main.locator('header')).toContainText(/Java, JavaScript, SQL.*PHP.*CSS입니다/);
  const panel = main.locator('.screw-panel');
  const toggle = panel.locator('summary');
  const head = toggle.locator('.screw-head');
  const answer = panel.getByText('한 줄도 안 썼습니다.');
  await expect(toggle).toHaveAccessibleName('나사 풀기');
  await expect(answer).toBeHidden();
  const initial = await head.evaluate(el => getComputedStyle(el).transform);
  await expect(head).not.toHaveCSS('transition-duration', '0s');
  await head.click();
  await expect(toggle).toHaveAccessibleName('다시 조이기');
  await expect(answer).toBeVisible();
  await expect(head).not.toHaveCSS('transform', initial);
  await toggle.press('Enter');
  await expect(answer).toBeHidden();
  await expect(head).toHaveCSS('transform', initial);
  await expect(toggle).toBeFocused();
});

test('작은 화면에서는 모션을 줄여도 나사와 기술별 경험을 각각 여닫을 수 있다', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#/skills');
  const main = page.getByRole('main');
  const toggle = main.locator('.screw-panel summary');
  await expect(toggle.locator('.screw-head')).toHaveCSS('transition-duration', '0s');
  await toggle.press('Space');
  await expect(toggle).toHaveAccessibleName('다시 조이기');
  await expect(main.getByText('한 줄도 안 썼습니다.')).toBeVisible();
  const topics = main.locator('.skill-index details');
  await expect(topics).toHaveCount(8);
  for (const topic of await topics.all()) {
    const summary = topic.locator('summary');
    await expect(summary).toBeVisible();
    await expect(topic.locator('p').first()).toBeHidden();
    await summary.press('Enter');
    await expect(topic.locator('p').first()).toBeVisible();
  }
  await expect(main.locator('a[href^="https://"]:visible')).toHaveCount(27);
  await expect(main.locator('.screw-panel[open]')).toBeVisible();
  expect(await main.evaluate(el => el.scrollWidth <= el.clientWidth && document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await toggle.press('Space');
  await expect(toggle).toHaveAccessibleName('나사 풀기');
  await expect(main.locator('.skill-index details[open]')).toHaveCount(8);
});

test('인쇄용 역량에서 실제로 쓴 기술과 경험을 네 항목으로 소개한다', async ({ page }) => {
  await page.goto('/#/print');
  const skills = page.locator('.print-skills');
  await expect(skills.locator('dt')).toHaveText(['언어와 화면 개발', '서버와 데이터', '협업과 배포', '영상과 자료 관리']);
  await expect(skills).toContainText(/Java, JavaScript, SQL.*제일 자신 있는 건 CSS.*PHP.*JDBC.*구현했습니다.*YMS.*정산 기능을 검토했습니다/);
  await expect(skills.getByRole('link', { name: 'CSS' })).toHaveAttribute('href', /#\/skills$/);
  await expect(skills).toContainText(/GitHub Projects.*EC2.*복원.*Premiere Pro.*SQLite/);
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

test('StockFlow는 홈에서 마지막 일주일을, 프로젝트 목록에서 서비스 목적과 담당 업무를 소개한다', async ({ page }) => {
  const card = page.locator('main .project-stockflow .teaser-copy');
  await page.goto('/');
  await expect(card).toContainText(/ERP\(재고 관리\).*5인.*팀장 겸 개발자.*마지막 일주일.*점주와 점원.*메일.*얼마나 부족/);
  await page.goto('/#/projects');
  await expect(card).toContainText(/매장별 재고와 소비량.*발주량을 추천.*팀장.*공동 설계와 업무 분담.*발주 추세와 추천 이력/);
  await expect(card).not.toContainText(/점원 로그인|이슈를 열어/);
});

test('소유권 인계와 동시 예약의 순서 표는 모든 열을 같은 폭으로 표시한다', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [path, count] of [['yms/cases/ownership', 2], ['study-room/cases/reservation', 2]]) {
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
  await page.locator('summary').filter({ hasText: '사흘간 함께 본 설계서' }).click();
  const preview = page.locator('[data-capture="stockflow/sdd-masked"] .exhibit-trigger img');
  await preview.scrollIntoViewIfNeeded();
  const before = await preview.boundingBox();
  release();
  await preview.evaluate((img) => img.decode());
  const after = await preview.boundingBox();
  expect(Math.abs(before.height - after.height)).toBeLessThan(1);
});

test('StockFlow는 첫 일정표에서 마지막 주 교차 테스트까지 한 편으로 읽힌다', async ({ page }) => {
  await page.goto('/');
  const main = page.getByRole('main');
  await main.getByRole('link', { name: 'StockFlow', exact: true }).click();
  await expect(main.locator('h1')).toHaveText('4주짜리 프로젝트에서 마지막 일주일을 떼어 놨습니다');
  await expect(main.locator('.sf-byline')).toContainText('팀 프로젝트(5인) · 팀장 겸 개발자');
  await expect(main.locator('img').first()).toHaveAttribute('alt', 'StockFlow 4주 일정표');
  await expect(main.locator('[data-capture="stockflow/plan"]')).toHaveCount(2);
  await expect(main.locator('.featured-decision, .section-jump, .guide-links')).toHaveCount(0);
  await expect(main.locator('.case-list a')).toHaveCount(9);
  const inline = await main.locator('a[href*="stockflow/cases/"]').evaluateAll(links =>
    links.filter(link => !link.closest('.case-list')).map(link => link.hash));
  for (const { id } of stockflowCases) expect(inline).toContain('#/projects/stockflow/cases/' + id);
  await expect(main.locator('.sf-choices figcaption')).toHaveCount(3);
  await expect(main).toContainText(/팔린 세 개.*네 건.*제가 그 담당 개발자/);
  await expect(main).toContainText(/실입고 PR #161.*발주 추세 PR #211.*제가 그렇게 만들어 놨더군요/);
  await expect(main).toContainText(/12온스 종이컵.*피드백 27건 중 24건.*마지막 일주일을 지켜냈습니다/);
  await expect(main.locator('.sf-mail figcaption')).toContainText('발표용 개선 메일 시안');
  await expect(main.locator('a[href$="/presentation/heebaek200/"]')).toHaveCount(1);
  expect(await main.locator('.sf-plate').evaluateAll((plates) => plates.map((item) => item.childElementCount))).toEqual([6, 5, 4, 3, 2, 1, 0]);
  for (const summary of await main.locator('details > summary').all()) await summary.click();
  await expect(main.locator('[data-gallery="records"] img')).toHaveCount(3);
  await expect(main.locator('[data-capture="stockflow/design-index"] img')).toBeVisible();
  for (const image of await main.locator('.exhibit-trigger img').all()) {
    await image.scrollIntoViewIfNeeded();
    await image.evaluate((el) => el.decode());
  }
  const menu = page.locator('#portfolio-outline a[href^="#/projects/stockflow#"]');
  await expect(menu).toHaveCount(6);
  await expect(menu.nth(4)).toHaveText('기술 사례 9편');
  for (const [index, id] of ['design', 'process', 'decisions', 'verification', 'cases', 'screens'].entries()) {
    await menu.nth(index).click();
    await expect(main.locator('#' + id)).toBeFocused();
    await expect(menu.nth(index)).toHaveAttribute('aria-current', 'location');
  }
});

test('StockFlow 기술 사례 목록에서 아홉 편을 읽고 원래 목록으로 돌아온다', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#/projects/stockflow#cases');
  const main = page.getByRole('main');
  const links = main.locator('.case-list a');
  await expect(main.locator('#cases')).toBeFocused();
  for (const [index, { id, title }] of stockflowCases.entries()) {
    await expect(links.nth(index)).toHaveAttribute('href', '#/projects/stockflow/cases/' + id);
    await links.nth(index).click();
    const article = main.locator('.case-stockflow[data-case="' + id + '"]');
    await expect(article.locator('h1')).toHaveText(title);
    await expect(article.locator('.breadcrumb')).toContainText('기술 사례');
    await expect(article.locator('dl.case-detail')).toHaveCount(0);
    await expect(article.locator('figure:visible, .table-scroll:visible').first()).toBeVisible();
    await expect(article.locator('.links a').first()).toBeVisible();
    await article.locator('.case-return').click();
    await expect(main.locator('#cases')).toBeFocused();
    await expect(links.first()).toBeInViewport();
  }
});

test('Skills에서 StockFlow 공통 인증과 발주 화면 작업의 근거를 확인한다', async ({ page }) => {
  const main = page.getByRole('main');
  await page.goto('/#/skills');
  const auth = main.locator('details').filter({ hasText: '공통 인증과 세션 관리' });
  await auth.locator('summary').click();
  await expect(auth).toContainText(/JWT.*Redis.*권한.*차단/);
  await expect(auth.getByRole('link', { name: '두 서버의 권한 회수 시험' })).toBeVisible();
  const orders = main.locator('details').filter({ hasText: '발주 화면과 조회 조건 수정' });
  await orders.locator('summary').click();
  await expect(orders).toContainText(/React.*발주 추세.*추천 이력/);
  await expect(orders.getByRole('link', { name: '팀원의 재시험 결과' })).toBeVisible();
});

test('공동 육성은 칸반에서 팀원 코드 리뷰와 본인이 맡은 QA 수정 기록으로 이어진다', async ({ page }) => {
  await page.goto('/#/projects/creature');
  const story = page.locator('main .creature-story');
  const repo = 'https://github.com/heebaek200/shared-creature-game';
  await expect(story.locator('h1#purpose')).toHaveText(creatureHeadline);
  await expect(story).toContainText(/다 같이 키우는 생명체.*2026\.10\.30–11\.23.*칸반 보드가 제 이름으로/);
  await expect(story.locator('.featured-decision, .section-jump, .guide-links')).toHaveCount(0);
  const board = story.locator('img').first();
  await expect(board).toHaveAttribute('src', './evidence/github-projects-kanban.webp');
  await expect(story.locator('[data-capture="github-discussions-reports"] img')).toHaveCount(1);
  // 33번 표시를 누르면 이미지 확대와 구분해 그 카드의 리뷰로 이동한다.
  await board.scrollIntoViewIfNeeded();
  const bounds = await board.boundingBox();
  await page.mouse.click(bounds.x + bounds.width * .87, bounds.y + bounds.height * .44);
  await expect(story.locator('#review')).toBeFocused();
  const card = story.locator('.creature-issue img');
  await card.scrollIntoViewIfNeeded();
  await card.evaluate((img) => img.decode());
  await expect(card).toBeVisible();
  await expect(story.locator('a[href="' + repo + '/issues/33"]')).toBeVisible();
  for (const path of ['/pull/95#issuecomment-6848395011', '/pull/95#issuecomment-6905448441', '/issues/135', '/pull/137']) {
    await expect(story.locator('a[href="' + repo + path + '"]').first()).toBeVisible();
  }
  await expect(story.locator('#closing')).toHaveText('“다음은 이거 하면 되죠?”');
  await expect(story).toContainText(/다 같이 키우기로 했던 것은 생명체 한 마리였는데.*저 역시 조금은 성장한 것 같습니다/);
  await expect(story.locator('.case-list')).toBeHidden();
  const picks = story.getByRole('navigation', { name: '먼저 읽어 볼 기술 사례' });
  await expect(picks.getByRole('link')).toHaveText([/같은 날 블로그/, /사진 300장/, /독서가 안 됐습니다/]);
  for (const id of ['contract', 'photo-retention', 'season-header', 'scheduler', 'qa', 'websocket']) {
    const path = '/#/projects/creature/cases/' + id;
    await story.locator('a[href="' + path.slice(1) + '"]:visible').first().click();
    await expect(page).toHaveURL(path);
    await expect(page.locator('article.case-creature .decision-diagram')).toBeVisible();
    await page.goto('/#/projects/creature');
  }
});

test('칸반을 불러오지 못해도 리뷰 본문과 원본 이슈에 접근할 수 있다', async ({ page }) => {
  await page.route('**/github-projects-kanban.webp', (route) => route.abort());
  await page.goto('/#/projects/creature');
  await page.getByRole('link', { name: '33번 카드에 남긴 코드 리뷰 읽기' }).click();
  await expect(page.locator('#review')).toBeFocused();
  const issue = page.getByRole('link', { name: /이슈 #33 · 공통 레이아웃/ });
  await expect(issue).toHaveText(/공통 레이아웃/);
  await expect(issue).toHaveAttribute('href', 'https://github.com/heebaek200/shared-creature-game/issues/33');
});

for (const width of [1440, 390]) {
  test(`공동 육성 목차로 본문과 포스트잇 삽화, 접힌 기술 기록에 도착한다 · ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 840 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/#/projects/creature');
    const story = page.locator('main .creature-story');
    const outline = page.locator('#portfolio-outline');
    const menu = outline.locator('a[href="#/projects/creature"]').locator('..').locator('ul a');
    const chapters = ['design', 'process', 'review', 'screens', 'rewards', 'closing', 'decisions', 'verification', 'team'];
    await expect(menu).toHaveCount(chapters.length);
    for (const [i, id] of chapters.entries()) {
      if (width === 390) await page.locator('.outline-toggle').click();
      const link = menu.nth(i);
      await expect(link).toHaveAttribute('href', '#/projects/creature#' + id);
      await link.click();
      if (width === 390) await expect(outline).toBeHidden();
      await expect(link).toHaveAttribute('aria-current', 'location');
      const target = story.locator('#' + id);
      await expect(target).toBeFocused();
      await expect(target).toBeInViewport({ ratio: 1 });
      if (['decisions', 'verification', 'team'].includes(id)) {
        await expect(target.locator('..')).toHaveJSProperty('open', true);
      }
      if (id === 'closing') {
        const notes = story.locator('.creature-notes img');
        await expect(notes).toHaveAttribute('alt', /포스트잇/);
        await notes.scrollIntoViewIfNeeded();
        await notes.evaluate((img) => img.decode());
        await expect(notes).toBeInViewport();
      }
    }
    await page.goto('/#/projects/creature#decisions');
    await expect(story.locator('summary#decisions').locator('..')).toHaveJSProperty('open', true);
    await expect(story.locator('.case-list a').first()).toBeInViewport();
    await page.reload();
    await expect(story.locator('summary#decisions')).toBeFocused();
    await expect(story.locator('.case-list a').first()).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

test('스터디룸과 공동 육성은 각각 열쇠 삽화와 작업 칸반으로 시작하고 설계 자료와 기능 화면을 유지한다', async ({ page }) => {
  for (const [project, alt, count, key] of [
    ['study-room', '스터디룸 Wiki 설계 문서 목록', 2, 'study-database'],
    ['creature', '공동 육성 설계 문서 목록', 5, 'creature-design-index'],
  ]) {
    await page.goto('/#/projects/' + project);
    const main = page.getByRole('main');
    const firstImage = main.locator('img').first();
    await expect(firstImage).toHaveAttribute('alt', project === 'creature' ? '작업 칸반'
      : '1번 방 열쇠 하나를 들고 흐뭇하게 웃는 조장과 동시에 열쇠를 받으려고 손을 내민 여덟 명의 삽화');
    if (project === 'study-room') {
      await expect(main.locator('.guide-links, .section-jump')).toHaveCount(0);
      const roadmap = main.locator('[data-gallery="records"] img').first();
      await expect(roadmap).toBeVisible();
      await expect(roadmap).toHaveAttribute('src', './evidence/study-roadmap.png');
      const board = main.getByRole('link', { name: '스터디룸 Projects 보드' });
      await expect(board).toBeVisible();
      await expect(board).toHaveAttribute('href', 'https://github.com/users/heebaek200/projects/5');
    }
    const index = main.locator('[data-gallery="design-index"] img');
    await expect(index).toBeHidden();
    await main.locator('summary#design-documents').click();
    await expect(index).toBeVisible();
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
    await expect(main.locator('[data-gallery="features"] img')).toHaveCount(4);
  }
});

test('YMS는 홈·프로젝트 목록과 설계 사례에서 열리고 다섯 사례가 YMS로 돌아온다', async ({ page }) => {
  const main = page.getByRole('main');
  const outline = page.getByRole('navigation', { name: '포트폴리오 구성' });
  await page.goto('/');
  await expect(outline.locator('a:has(.project-category)')).toHaveText([
    'YMS 개인 프로젝트･유튜브 제작 관리',
    'StockFlow 팀 프로젝트･ERP(재고 관리)',
    '다 같이 키우는 생명체 팀 프로젝트･소셜 게이미피케이션',
    '스터디룸 예약 관리 시스템 미니 팀 프로젝트･공간 예약',
    'GitHub Project Bootstrapper 개인 프로젝트･GitHub 설정 자동화',
  ]);
  const cards = main.locator('.project-teaser h2 a');
  await expect(cards).toHaveCount(4);
  await expect(cards.first()).toHaveText('YMS · 편집비는 몇 월 장부에 적을까요?');
  await expect(main.locator('.project-yms')).toContainText(/검수가 끝난 영상.*12월 수입.*11월 제작비/);
  await expect(main.locator('.project-exhibits > :is(article, section) h2')).toHaveText([
    /YMS/, /12년 전에 못 해 본 팀 프로젝트를 세 번/, 'StockFlow', '다 같이 키우는 생명체', '스터디룸 예약 관리 시스템',
  ]);
  await expect(main.locator('.home-teams')).toContainText('세 번 다 제가 조장을 맡았습니다.');
  await expect(main.locator('.project-creature')).toContainText(/소셜 게이미피케이션.*4인.*칸반 보드.*포스트잇.*팀원들 코드/);
  await expect(main.locator('.project-study-room')).toContainText(/미니 팀 프로젝트.*공간 예약.*3인.*여덟 건.*일곱 건이 실패/);
  await expect(main.locator('.home-closing')).toContainText(/제가 이 일을 다시 하고 싶었던 이유.*재미있었습니다.*SQL.*ㅋㅋㅋ.*Bootstrapper.*탈퇴/);
  await cards.first().click();
  await expect(page).toHaveURL(/#\/projects\/yms$/);
  await outline.getByRole('link', { name: 'Projects', exact: true }).click();
  await expect(cards.first()).toHaveText('YMS · 유튜브 제작 관리');
  await expect(main.locator('.project-yms .teaser-design').first()).toHaveAttribute('href', '#/projects/yms#design');
  await expect(main.locator('.teaser-stack')).toHaveCount(5);
  await expect(main.locator('.project-teaser .eyebrow')).toHaveText([
    '대표작 · 개인 프로젝트 · 유튜브 제작 관리', '팀 프로젝트(5인) · 팀장 겸 개발자', '팀 프로젝트(4인) · 팀장 겸 개발자', '팀 프로젝트(3인) · 팀장 겸 개발자', '개인 프로젝트 · 기획·설계·검증',
  ]);
  await cards.first().click();
  await expect(page).toHaveURL(/#\/projects\/yms$/);
  await expect(outline.getByRole('link', { name: 'YMS 개인 프로젝트･유튜브 제작 관리' })).toHaveAttribute('aria-current', 'page');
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
    await expect(main.locator('.case-review')).toHaveCount(0);
    await expect(main.locator('.case-yms')).toHaveAttribute('data-case', id);
    await expect(main.locator('a[href$="/issues/82"]')).toHaveCount(0);
    await main.getByRole('link', { name: '프로젝트의 기술 사례 목록' }).click();
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('편집비를 주는 사람도 저고, 받는 사람도 저였습니다.');
    await expect(main.locator('#decisions')).toBeFocused();
    await expect(main.locator('.case-list a').first()).toBeInViewport();
  }
  await page.goto('/#/projects/yms/cases/payment');
  await main.getByRole('link', { name: '프로젝트 목록' }).click();
  await expect(page).toHaveURL(/#\/projects$/);
  await page.goto('/#/productivity');
  await main.locator('summary').filter({ hasText: 'YMS에서 탈퇴' }).click();
  await main.getByRole('link', { name: 'YMS에서 화면과 서버의 개발 방식을 달리한 이유' }).click();
  await expect(page).toHaveURL('/#/projects/yms#approach');
  await expect(main.locator('#approach')).toBeFocused();
});

for (const width of [1440, 360]) {
  test(`YMS 첫 화면에서 직접 맡은 일과 기술을 보고 제작 사례와 개발 과정에 이동한다 · ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 360 ? 800 : 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const root = '/#/projects/yms';
    const topics = ['motivation', 'process', 'design', 'approach', 'decisions', 'verification'];
    const labels = ['영상 제작과 검수', '혼자 연습한 팀 개발', '제작팀별 장부와 권한', '화면 설계와 AI 구현', '기술 사례 5편', '배포와 검증'];
    const main = page.locator('.yms-detail');
    const intro = main.locator('.yms-transfer');
    const outline = page.locator('#portfolio-outline');
    const menu = outline.locator('a[href="#/projects/yms"]').locator('..').locator('ul a');
    await page.goto(root);
    await expect(main.locator('h1')).toHaveText('편집비를 주는 사람도 저고, 받는 사람도 저였습니다.');
    await expect(main.locator('h1')).toBeInViewport({ ratio: 1 });
    await expect(main.locator('.lead')).toBeInViewport({ ratio: 1 });
    await expect(intro).toContainText(/로그인 화면.*이슈를 네 개.*네 개 다 제가 할 일.*제가 맡을 이슈는 어디에서 보면 되나요.*Wiki/);
    const sketch = intro.getByRole('img', { name: /이슈 네 개.*삽화/ });
    await sketch.evaluate((image) => image.decode());
    await expect(main.locator('.project-facts')).toBeInViewport({ ratio: 1 });
    await expect(main.locator('.project-facts')).toContainText(/2026.*React.*Spring Boot.*MySQL/);
    await expect(main.locator('.yms-opening')).toContainText(/5년 반.*바로 다음 날.*제가 정한.*AI에 맡겼습니다.*한 건/);
    await expect(sketch).not.toBeInViewport();
    expect((await sketch.boundingBox()).y).toBeGreaterThan((await main.locator('[data-capture="yms-dashboard"]').boundingBox()).y);
    await expect(main.locator('.case-list')).not.toBeInViewport();
    const login = intro.locator('details').filter({ hasText: '로그인 화면 하나' });
    await expect(login.getByRole('table')).toBeHidden();
    await login.locator('summary').click();
    await expect(login.locator('tbody th')).toHaveText(['화면 배치', '입력값 검증', 'API 호출', '실패 안내']);
    await login.locator('summary').click();
    for (const [index, id] of topics.entries()) {
      if (width === 360) await page.locator('.outline-toggle').click();
      const link = menu.nth(index);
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

test('YMS 다섯 글에서 직접 정한 조건과 서버 구현, 실제로 확인한 결과를 구분한다', async ({ page }) => {
  const story = page.locator('article.case-yms');
  const diagram = story.locator('.decision-diagram');
  const root = '/#/projects/yms/cases/';
  await page.goto(root + 'schedule');
  await expect(story).toContainText(/저녁 8시.*7월 1일.*한국 시간.*AI에.*달력에는 세 건, 오늘 마감에는 한 건/);
  await expect(diagram.locator('tbody tr')).toHaveText([
    /마감일 없음.*표시.*제외/, /진행 중.*표시.*표시/, /이미 완료.*표시.*제외/,
  ]);
  await story.locator('summary').click();
  await expect(story.locator('details[open]')).toContainText(/보기 권한.*제가 맡은 작업.*제작팀 소유자/);

  await page.goto(root + 'budget');
  await expect(diagram.locator('tbody tr').last()).toContainText(/손익.*400,000원/);
  await expect(story).toContainText(/책갈피.*하이라이트.*AI에.*로컬.*할당량.*재무 요약.*정산 내역.*그대로/);
  const captures = story.locator('.exhibit');
  await expect(captures).toHaveCount(2);
  for (const capture of await captures.all()) {
    await capture.scrollIntoViewIfNeeded();
    await capture.locator('img').evaluate(image => image.decode());
    await expect(capture).toContainText('로컬 시연 · 예시 데이터');
  }

  await page.goto(root + 'ownership');
  await expect(diagram.locator('tbody tr')).toHaveText([/탈퇴 확인창/, /제작팀 이름.*한 건/, /나가기.*탈퇴를 보류/]);
  await expect(story).toContainText(/보관 중.*삭제됨.*비관적 잠금.*트랜잭션.*AI에.*통합 테스트.*동시에/);

  await page.goto(root + 'settlement');
  await expect(diagram.locator('tbody tr')).toHaveText([/운영자.*제작비 22만 원.*추가 비용 없음/, /편집자.*받을 돈.*받은 돈/]);
  await expect(story).toContainText(/작업 ID.*완료 시각.*지급액.*HTTP 409.*UNIQUE.*AI에.*MySQL.*7천 원 한 건/);
  await expect(story.locator('a[href*="release.mjs"]')).toBeVisible();

  await page.goto('/#/experiences/resource-allocation');
  const related = page.locator('.product-related a[href="#/projects/yms/cases/publication"]');
  const title = await related.innerText();
  await related.click();
  await expect(page).toHaveURL(root + 'publication');
  await expect(story.locator('h1')).toHaveText(title);
  await expect(diagram.locator('tbody tr')).toHaveText([/첫날.*쇼츠/, /사흘.*본편.*수정본/]);
  await expect(story).toContainText(/17개.*두 번째 영상.*다대다.*여러 게시물.*AI에.*EC2.*되돌린 이력/);
});

test('YMS에서 제작 경험과 실제 화면을 연결하고 두 역할과 시연 데이터를 구분한다', async ({ page }) => {
  await page.goto('/#/projects');
  await expect(page.locator('.project-yms')).toContainText(/유튜브 제작팀.*검수.*편집비.*제작팀별.*권한.*AI.*Spring Boot/);
  await page.locator('.project-yms h2 a').click();
  const main = page.locator('.yms-detail');
  await expect(main.locator('.lead')).toContainText(/유튜브 채널.*다른 분.*편집비/);
  const boards = main.locator('[data-gallery="records"]');
  await expect(boards).toBeHidden();
  await expect(main.locator('figure.exhibit:visible').first()).toHaveAttribute('data-capture', 'yms-dashboard');
  await main.locator('summary').filter({ hasText: '작업 보드' }).click();
  await expect(boards.locator('figure')).toHaveCount(2);
  await expect(boards).toBeVisible();
  const story = main.locator('.yms-scenario');
  await expect(story).toContainText(/편집.*마감일.*검수/);
  await expect(story).toContainText(/가상 제작팀.*로컬 시연.*2분 15초.*2초 늘려서/);
  await expect(main).toContainText(/17개.*2주.*조회수.*손익/);
  await expect(main.locator('a[href="#/experiences/resource-allocation"]')).toBeVisible();
  await expect(main.locator('#design').locator('..')).toContainText(/개인 프로필.*협찬.*일본.*고객사.*장부.*일반 멤버.*제 정산/);
  await expect(main.locator('#approach').locator('..')).toContainText(/보관한 프로젝트.*인계.*프론트엔드.*이슈.*소유권.*명세.*AI에 백엔드 구현/);
  const contract = main.locator('#contract');
  const evidence = main.getByRole('link', { name: '정산 확정 조건 · 13.5절' });
  await expect(evidence).toBeHidden();
  await contract.click();
  await expect(evidence).toBeVisible();
  await expect(contract.locator('..')).toContainText(/초안.*409.*REST API 명세 13.5절.*검증표/);
  const stories = main.locator('section:has([data-gallery="features"])');
  for (const id of ['schedule', 'publication', 'budget', 'settlement']) {
    await expect(stories.locator('a[href$="/cases/' + id + '"]')).toHaveCount(1);
  }
  const screens = main.locator('[data-gallery="features"]');
  await expect(screens).toHaveCount(4);
  for (const gallery of await screens.all()) await expect(gallery.locator('figure')).toHaveCount(2);
  await expect(screens.nth(2)).toContainText(/22만 원.*제작비 40만 원/);
  await expect(screens.last()).toContainText(/YouTube 모의 응답.*시리즈 전체 손익은 30만 원/);
  await page.goto('/#/print');
  const flagship = page.locator('.print-flagship');
  await expect(flagship).toContainText(/11월에 검수가 끝난.*12월에 받았습니다.*11월 제작비.*12월에 받은 돈.*AI에 맡겼습니다.*한 건만/);
  await expect(flagship.locator('a[href$="/cases/settlement"]')).toBeVisible();
  await expect(flagship.locator('a[href$="/cases/ownership"]')).toBeVisible();
  await expect(flagship).not.toContainText(/스터디룸|공동 육성/);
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
    // 처음에는 접힌 설계 문서를 펼친 뒤 같은 목차를 다시 눌러, 지연된 이미지의 자리까지 검증한다.
    await page.locator('summary#design-documents').click();
    if (width === 390) await page.locator('.outline-toggle').click();
    await page.locator('#portfolio-outline a[href="#/projects/creature#process"]').click();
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
    if (destination === 'projects/yms#process') await main.locator('summary').filter({ hasText: '프로젝트 초기 설계 프로토콜' }).click();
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
  expect(await figures.evaluateAll((items) => items.map((item) => item.dataset.capture))).toEqual([
    'yms-dashboard', 'yms-chat', 'yms-tasks', 'yms-team-settlement',
    'yms-my-settlement', 'yms-analytics', 'yms-youtube', 'yms-project-group',
  ]);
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
  await process.locator('#review').click();
  await expect(process.getByText(/서버 회귀 테스트에서 첫 요청자/)).toBeVisible();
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
    await page.locator('summary').filter({ hasText: '그룹 생성 기능' }).click();
    await page.locator('summary').filter({ hasText: '기반 고속 구현 프로토콜' }).click();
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
  for (const [index, label] of ['저장소 준비 화면', 'Wiki·Projects 구성 화면'].entries()) {
    const img = screenshots.nth(index);
    await expect(img).toHaveAttribute('alt', label);
    await img.scrollIntoViewIfNeeded();
    await img.evaluate((image) => image.decode());
  }
  await expect(main.getByText('비공개 저장소가 공개로 바뀔 수 있습니다')).toBeVisible();
  const scope = main.locator('summary#scope');
  await expect(scope.locator('..')).toHaveJSProperty('open', false);
  await scope.click();
  await expect(scope.locator('..').getByRole('row', { name: /Wiki Home 수동 생성/ })).toBeVisible();

  const notes = main.locator('summary#notes');
  const memo = notes.locator('..').locator('[data-gallery="design"] img');
  await expect(memo).toHaveCount(1);
  await expect(memo).toBeHidden();
  await notes.click();
  await memo.scrollIntoViewIfNeeded();
  await memo.evaluate((image) => image.decode());
  await notes.locator('..').getByRole('link', { name: '팀의 설계에서 AI에 맡길 범위를 정하는 방법' }).click();
  await expect(page).toHaveURL(/#\/productivity\/execution-contract$/);
  await expect(main.getByRole('heading', { name: '기반 고속 구현 프로토콜' })).toBeFocused();
  await expect(main.locator('.practice-protocol[open] summary')).toContainText(/팀원.*공통 코드/);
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
  await expect(main).toContainText('어떤 일인지 알고 있는데도 다시 해 보고 싶었습니다.');
  await expect(main).toContainText('이번에는 제가 쓰자고 했습니다.');
  await expect(main.locator('a[href="#/projects/stockflow#process"]')).toBeVisible();
  await page.goto('/#/skills');
  for (const id of ['java', 'technologies']) {
    await main.locator('a[href="#/skills#' + id + '"]').click();
    await expect(main.locator('#' + id)).toBeFocused();
  }
  await main.locator('summary').filter({ hasText: 'FuelPHP' }).click();
  await expect(main.locator('.skill-index details[open]')).toContainText(/FuelPHP.*공통 코어.*Laravel.*팀과 함께/);
  await expect(main.locator('.java-examples > section').first()).toContainText(/JDBC.*직접 코드를 작성.*자동 테스트.*AI/);
  await expect(main.locator('.java-examples > section').last()).toContainText(/Spring Data JPA.*다시 계산.*AI에 맡겼습니다.*한 건/);
  const roles = [
    ['backend', 'Java 백엔드', '/projects/study-room/cases/reservation', '/projects/yms/cases/settlement', '/projects/stockflow/cases/rollout'],
    ['business', '업무 시스템', '/experiences/metadata-core', '/experiences/tenant-boundary', '/projects/stockflow#cookies'],
    ['productivity', '설계와 팀 리딩', '/projects/yms', '/projects/bootstrapper', '/projects/creature#review', '/projects/stockflow#process'],
  ];
  for (const [id, label, ...paths] of roles) {
    await page.goto('/');
    const guide = main.getByRole('navigation', { name: '직무별 대표 사례' });
    await expect(guide).toBeInViewport({ ratio: 1 });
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

test('YMS의 대표 기술 사례 바로가기에서 정산 사례와 AI 검토 근거로 이동한다', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const main = page.getByRole('main');
  const links = main.getByRole('navigation', { name: '대표 기술 사례' }).getByRole('link');
  const root = '/#/projects/yms';
  await page.goto(root);
  await expect(links).toHaveCount(2);
  await expect(links.first()).toBeInViewport({ ratio: 1 });
  await links.first().click();
  await expect(page).toHaveURL(root + '/cases/settlement');
  await expect(main.locator('article.case-yms .decision-diagram')).toBeVisible();

  await page.goto(root);
  await expect(links.last()).toBeInViewport({ ratio: 1 });
  await links.last().click();
  await expect(page).toHaveURL(root + '#review');
  await expect(main.locator('#review')).toBeFocused();
  await page.reload();
  await expect(main.locator('#review')).toBeInViewport();
  const review = main.locator('#review').locator('..');
  await expect(review).toHaveJSProperty('open', true);
  await expect(review).toContainText(/저장 직전.*두 번째 요청자.*한 명뿐/);
});

test('Bootstrapper 목차에서 자동화 범위와 보기 교체 순서로 이동하고 새로고침해도 위치를 유지한다', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const main = page.getByRole('main');
  const root = '/#/projects/bootstrapper';
  await page.goto(root);
  await expect(main.getByRole('navigation', { name: '대표 기술 사례' })).toHaveCount(0);
  for (const id of ['setup', 'review']) {
    const link = page.locator('#portfolio-outline a[href="#/projects/bootstrapper#' + id + '"]');
    await link.click();
    await expect(page).toHaveURL(root + '#' + id);
    const target = main.locator('#' + id);
    await expect(target).toBeFocused();
    await page.reload();
    await expect(target).toBeFocused();
    await expect(target).toBeInViewport();
  }
  await expect(main).toContainText(/deletedViewId.*projectV2View.*세 개가 모두/);
});

test('기술별 구현 위치와 테스트 또는 실행 기록이 같은 사례에서 열린다', async ({ page }) => {
  await page.goto('/#/skills');
  const main = page.getByRole('main');
  await expect(main.locator('.skill-index summary').first()).toBeVisible();
  for (const topic of await main.locator('.skill-index summary').all()) await topic.click();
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
    const links = main.getByRole('list').filter({ has: page.locator('a[href*="' + code + '"]') });
    await expect(links.locator('a[href*="' + result + '"]')).toBeVisible();
    await expect(links.locator('a[href*="' + code + '"]')).toHaveAttribute('href', /\/blob\/[a-f0-9]{40}\/.+#L\d+-L\d+$/);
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
    // CSV 처리 시간은 현업 개발과 단독 사례의 비교 그래프 안에서만 허용한다.
    const allowCsv = ['/#/experiences/legacy', '/#/experiences?area=professional'].includes(path);
    const content = await main.evaluate((root, allow) => {
      if (!allow) return root.textContent;
      const copy = root.cloneNode(true);
      const chart = copy.querySelector('.runtime-chart');
      if (chart) chart.textContent = chart.textContent.replace('약 30초', '');
      return copy.textContent;
    }, allowCsv);
    expect(content).not.toMatch(/약 30초(?! 간격)|약 90%/);
    // PDF의 절대 주소와 사이트의 상대 주소에서 같은 화면 경로를 읽는다.
    const detailLinks = await page.locator('a[href]').evaluateAll((anchors) => anchors.map((link) =>
      link.hash.split('#')[1]).filter((path) => path?.startsWith('/')));
    for (const link of detailLinks) paths.add('/#' + link);
  }
});
