async (page) => {
  const checks = {};
  await page.goto('http://127.0.0.1:4321/zh/');
  await page.evaluate(() => localStorage.setItem('karry-theme', 'light'));
  await page.reload();
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.locator('[data-theme-toggle]').click();
  checks.theme = await page.locator('html').getAttribute('data-theme') === 'dark';
  await page.screenshot({path:'design/final-home-dark.png'});
  await page.goto('http://127.0.0.1:4321/en/about/');
  checks.themePersistence = await page.locator('html').getAttribute('data-theme') === 'dark';
  await page.locator('[data-theme-toggle]').click();
  await page.setViewportSize({width:390, height:844});
  await page.locator('.site-menu summary').click();
  checks.menuLinks = await page.locator('.site-menu a:visible').count() === 7;
  await page.locator('.site-menu summary').press('Escape');
  checks.menuDismiss = !(await page.locator('.site-menu').getAttribute('open'));
  await page.goto('http://127.0.0.1:4321/zh/writing/');
  await page.locator('[data-post-query]').fill('Astro');
  checks.search = await page.locator('[data-post-entry]:visible').count() === 1;
  await page.locator('[data-post-query]').fill('no-such-article-4928');
  checks.searchEmpty = await page.locator('[data-post-empty]').isVisible();
  await page.locator('[data-post-query]').fill('');
  const category = await page.locator('[data-post-category] option').nth(1).getAttribute('value');
  await page.locator('[data-post-category]').selectOption(category);
  checks.category = await page.locator('[data-post-entry]:visible').count() > 0 && await page.locator('[data-post-entry]:visible').count() < 3;
  await page.goto('http://127.0.0.1:4321/zh/open-source/');
  await page.locator('[data-activity-day]').first().focus();
  await page.keyboard.press('ArrowRight');
  checks.calendarKeyboard = await page.locator('[data-activity-day]').nth(7).evaluate(el => el === document.activeElement && el.hasAttribute('data-selected'));
  await page.screenshot({path:'design/final-activity-mobile.png', fullPage:true});
  await page.goto('http://127.0.0.1:4321/zh/lab/');
  await page.locator('.experiments details summary').nth(1).click();
  checks.lab = await page.locator('.experiments details').nth(1).evaluate(el => el.open);
  await page.screenshot({path:'design/final-lab-mobile.png', fullPage:true});
  await page.goto('http://127.0.0.1:4321/zh/contact/');
  await page.context().grantPermissions(['clipboard-read','clipboard-write']);
  await page.locator('[data-copy-email]').click();
  checks.emailCopy = await page.evaluate(async () => await navigator.clipboard.readText() === document.querySelector('[data-copy-email]').dataset.copyEmail);
  await page.screenshot({path:'design/final-contact-mobile.png',fullPage:true});
  await page.goto('http://127.0.0.1:4321/zh/resume/');
  await page.evaluate(() => { window.print = () => { document.body.dataset.printCalled = 'true'; }; });
  await page.locator('[data-print-resume]').click();
  checks.printAction = await page.locator('body').getAttribute('data-print-called') === 'true';
  await page.emulateMedia({media:'print'});
  checks.printLayout = await page.locator('.site-header').isHidden() && await page.locator('.site-footer').isHidden() && await page.locator('[data-print-resume]').isHidden();
  await page.emulateMedia({media:'screen'});
  for (const [path,name,width] of [['work/knowledge-desk/','project',1440],['writing/astro-content-workflow/','article',1440],['writing/astro-content-workflow/','article-mobile',390]]) {
    await page.setViewportSize({width,height:1000});
    await page.goto(`http://127.0.0.1:4321/zh/${path}`);
    await page.screenshot({path:`design/final-${name}.png`,fullPage:true});
  }
  const noJS = await page.context().browser().newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
  const staticPage = await noJS.newPage();
  const staticFailures = [];
  for (const path of ['','work/','writing/','work/knowledge-desk/','writing/astro-content-workflow/','about/','contact/','lab/','resume/','open-source/']) {
    await staticPage.goto(`http://127.0.0.1:4321/zh/${path}`);
    if (!await staticPage.locator('h1').isVisible() || (await staticPage.locator('main').innerText()).length < 50) staticFailures.push(path);
  }
  await noJS.close();
  checks.noJavaScript = staticFailures.length === 0;
  await page.goto('http://127.0.0.1:4321/zh/');
  checks.reducedMotion = await page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length === 0);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.locator('.hero-object').hover();
  checks.spotlight = await page.locator('.hero-object').evaluate(el => !!el.style.getPropertyValue('--spot-x'));
  return {checks, failures:Object.entries(checks).filter(([,ok])=>!ok).map(([name])=>name)};
}
