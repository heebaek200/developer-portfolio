import { expect, test } from '@playwright/test';

const site = 'https://heebaek200.github.io/developer-portfolio/';

// 배포 후에만 공개 주소를 순회한다. 공통 목차는 같은 링크를 화면 크기별로 한 번씩 확인한다.
for (const width of [1280, 390]) {
  test(`배포본의 내부 링크와 프로젝트 목차 · ${width}px`, async ({ page }) => {
    test.skip(!process.env.PORTFOLIO_LIVE, '배포본 점검 전용');
    test.setTimeout(420000);
    page.setDefaultTimeout(5000);
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const routes = new Set(['#/']);
    const seen = new Set();
    const destinations = new Set();
    const failures = [];
    let sections = 0;
    let jumps = 0;
    const go = async (source) => {
      if (page.url() !== site + source) await page.goto(site + source);
      await page.locator('main h1').waitFor();
      await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    };
    const check = async (id) => {
      const target = page.locator('main #' + id);
      await expect(target).toBeFocused();
      await expect(target).toBeInViewport({ ratio: 1 });
      // 화면 하단에서는 문서 끝까지 이동한 위치가 가장 가까운 도착점이다.
      const error = await target.evaluate((h) => {
        const top = h.getBoundingClientRect().top;
        const remaining = document.documentElement.scrollHeight - innerHeight - scrollY;
        return Math.min(Math.abs(top - parseFloat(getComputedStyle(h).scrollMarginTop)), Math.abs(remaining));
      });
      expect(error).toBeLessThan(2);
    };
    await go('#/');
    await page.keyboard.press('Tab');
    await expect(page.locator('.skip')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('main')).toBeFocused();
    for (const source of routes) {
      await go(source);
      const links = await page.locator('a[href]').evaluateAll((nodes) => nodes.map((a, i) => ({
        i, url: a.href, label: a.textContent.trim(), menu: !!a.closest('aside'), shared: !a.closest('main'),
      })));
      for (const { i, url, label, menu, shared } of links) {
        if (!url.startsWith(site) || url.endsWith('#main-content')) continue;
        const hash = new URL(url).hash || '#/';
        const [path, anchor] = hash.slice(1).split('#');
        const topic = path.match(/^\/productivity\/(.+)$/)?.[1];
        const id = anchor || topic;
        routes.add(topic ? '#/productivity' : '#' + path);
        destinations.add(hash);
        const key = shared ? url + label : source + ':' + i;
        if (seen.has(key)) continue;
        seen.add(key);
        try {
          await go(source);
          if (menu && width === 390) await page.locator('.outline-toggle').click();
          const link = page.locator('a[href]').nth(i);
          // 본문에서 접어 둔 자료도 방문자가 펼쳐서 이동하는 순서로 검사한다.
          const summary = link.locator('xpath=ancestor::details[not(@open)]/summary');
          if (await summary.count()) await summary.click();
          await expect(link).toHaveJSProperty('href', url);
          await link.click();
          await expect(page).toHaveURL(url);
          await page.locator('main h1').waitFor();
          await expect(page.locator('main h1')).not.toHaveText('페이지를 찾을 수 없습니다');
          if (id) {
            sections++;
            await check(id);
          } else {
            await expect(page.locator('main h1')).toBeInViewport({ ratio: 1 });
            await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
          }
        } catch (error) {
          failures.push([source, label, hash, error.message.slice(0, 220)]);
        }
      }
      await go(source);
      const buttons = page.locator('main .section-jump button');
      const ids = ['screens', 'wireframes', 'decisions', 'verification'];
      for (let i = 0; i < await buttons.count(); i++) {
        await buttons.nth(i).click();
        await check(ids[i]);
        jumps++;
      }
    }
    console.log({ width, routes: routes.size, links: seen.size, destinations: destinations.size, sections, jumps, failures });
    expect(jumps).toBe(4);
    expect(failures).toEqual([]);
  });
}
