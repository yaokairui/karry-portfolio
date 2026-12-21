async (page) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const pages = ['', 'about/', 'work/', 'work/knowledge-desk/', 'work/packaging-review/', 'work/karry-portfolio/', 'writing/', 'writing/astro-content-workflow/', 'writing/ai-tool-boundaries/', 'writing/components-with-clear-roles/', 'open-source/', 'lab/', 'resume/', 'contact/', '404/'];
  const failures = [];
  for (const locale of ['zh', 'en']) {
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 1000 });
      for (const path of pages) {
        const url = `http://127.0.0.1:4321/${locale}/${path}`;
        const response = await page.goto(url);
        await page.evaluate(() => document.fonts.ready);
        const checks = await page.evaluate(() => ({ overflow: document.documentElement.scrollWidth > innerWidth + 1, h1: document.querySelectorAll('h1').length, images: Array.from(document.images).filter(i => i.complete && i.naturalWidth === 0).map(i => i.src) }));
        if (response.status() !== 200 || checks.overflow || checks.h1 !== 1 || checks.images.length) failures.push({url, width, status: response.status(), ...checks});
        if (locale === 'zh' && ['', 'about/', 'work/', 'writing/', 'resume/', 'contact/'].includes(path)) await page.screenshot({path: `design/refresh-${path.replaceAll('/', '-') || 'home-'}${width}.png`, fullPage: true});
      }
    }
  }
  await page.setViewportSize({width: 1440, height: 1000});
  await page.goto('http://127.0.0.1:4321/zh/');
  await page.locator('[data-theme-toggle]').click();
  const darkTheme = await page.locator('html').getAttribute('data-theme');
  await page.screenshot({path: 'design/refresh-home-dark.png'});
  await page.goto('http://127.0.0.1:4321/en/about/');
  const themePersisted = await page.locator('html').getAttribute('data-theme');
  await page.screenshot({path: 'design/refresh-about-dark.png', fullPage: true});
  return {failures, errors, darkTheme, themePersisted, checked: pages.length * 4};
}

