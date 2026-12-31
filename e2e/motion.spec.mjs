import { expect, test } from '@playwright/test';

test.use({ reducedMotion: 'no-preference' });

test('서로 다른 상세 레이아웃에서도 제목과 본문에 등장 효과가 적용된다', async ({ page }) => {
  for (const [route, block] of [
    ['productivity', '.practice-opening h2'],
    ['projects/yms', '.yms-transfer .practice-sketch'],
    ['projects/stockflow', '.sf-story section h2'],
    ['projects/creature', '.creature-story section h2'],
    ['projects/study-room', '.study-key'],
    ['projects/bootstrapper', '.boot-manual'],
    ['experiences?area=professional', '.professional-office'],
    ['experiences?area=product-data', '.product-headline'],
    ['experiences/channel-discovery', '.professional-copy p'],
    ['career', '.career-classroom'],
    ['skills', '.java-examples h2'],
    ['print', '.print-intro h2'],
  ]) {
    await page.goto('/#/' + route);
    await expect(page.locator('main ' + block).first(), route).toHaveCSS('animation-name', 'slide-fade-in');
    await expect(page.locator('main h1'), route).toHaveCSS('animation-name', 'slide-fade-in');
  }
});

test('본문은 스크롤로 들어올 때 움직이고 링크는 제자리에서 나타난다', async ({ page }) => {
  await page.goto('/#/skills');
  const paragraph = page.locator('.java-examples > section p').last();
  const linkHeading = page.locator('.java-examples h3').last();
  for (const block of [paragraph, linkHeading]) {
    // 스크롤 애니메이션은 고정 푸터와 키보드 포커스 여백을 제외한 영역에서 시작한다.
    await block.evaluate(el => {
      const end = innerHeight - parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom);
      window.scrollBy({ top: el.getBoundingClientRect().top - end + 12, behavior: 'instant' });
    });
    await expect.poll(() => block.evaluate(el => Number(getComputedStyle(el).opacity))).toBeLessThan(1);
    await expect.poll(() => block.evaluate(el => Number(getComputedStyle(el).opacity))).toBeGreaterThan(0.12);
    if (block === paragraph) {
      await expect(block).not.toHaveCSS('transform', 'none');
    } else {
      await expect(block).toHaveCSS('transform', 'none');
    }
    await page.mouse.wheel(0, 150);
    await expect(block).toHaveCSS('opacity', '1');
  }
  await linkHeading.getByRole('link').click();
  await expect(page.locator('.case-yms h1')).toBeVisible();
  await expect(page.locator('figure.decision-diagram .table-scroll')).toHaveCSS('animation-name', 'none');
});

test('목차로 이동한 본문과 모션 감소 및 인쇄 화면은 바로 읽을 수 있다', async ({ page }) => {
  await page.goto('/#/projects/study-room#locking');
  const target = page.locator('main #locking');
  await expect(target).toBeFocused();
  await expect(target).toHaveCSS('opacity', '1');
  await expect(target).toHaveCSS('transform', 'none');
  await page.goto('/#/print');
  const heading = page.locator('.print-intro h2');
  await expect(heading).toHaveCSS('animation-name', 'slide-fade-in');
  for (const media of [{ reducedMotion: 'reduce' }, { media: 'print', reducedMotion: 'no-preference' }]) {
    await page.emulateMedia(media);
    await expect(heading).toHaveCSS('animation-name', 'none');
    await expect(page.locator('.print-project-heading').first()).toHaveCSS('animation-name', 'none');
  }
});
