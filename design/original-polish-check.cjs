async (page) => {
 const checks = [];
 const errors = [];
 page.on('pageerror', (error) => errors.push(error.message));
 await page.emulateMedia({reducedMotion:'reduce', colorScheme:'light'});
 const base = 'http://127.0.0.1:4321/';
 await page.goto(base + 'zh/');
 await page.evaluate(() => localStorage.setItem('karry-theme','light'));
 for (const [locale,width,height,mode] of [['zh',1440,960,'light'],['zh',390,844,'light'],['en',320,740,'light'],['en',390,844,'dark']]) {
  await page.setViewportSize({width,height});
  await page.evaluate(theme => localStorage.setItem('karry-theme',theme),mode);
  const response = await page.goto(base+locale+'/');
  await page.evaluate(() => document.fonts.ready);
  await page.locator('.station img').evaluate(img => { img.loading = 'eager'; return img.decode(); });
  await page.screenshot({path:`design/original-polish-${locale}-${width}-${mode}.png`,fullPage:true});
  checks.push(await page.evaluate(({locale,width,mode,status}) => ({locale,width,mode,status,overflow:document.documentElement.scrollWidth>innerWidth,wordmark:document.querySelector('h1')?.getAttribute('aria-label'),sections:['introduction','featured-work','station-title'].every(id => document.getElementById(id)),navRight:Math.round(document.querySelector('.home-nav').getBoundingClientRect().right)}),{locale,width,mode,status:response.status()}));
 }
 await page.setViewportSize({width:1440,height:960});
 await page.evaluate(() => localStorage.setItem('karry-theme','light'));
 await page.goto(base+'zh/work/');
 await page.screenshot({path:'design/original-polish-work.png'});
 await page.goto(base+'zh/');
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.reload();
 await page.locator('.home-stage[data-motion=true]').waitFor({state:'attached'});
 await page.evaluate(() => window.scrollTo({top:420,behavior:'instant'}));
 await page.waitForFunction(() => document.querySelector('.home-stage').hasAttribute('data-wordmark-away'));
 const scrolls = await page.locator('.home-stage').evaluate(el => Number(el.style.getPropertyValue('--transition-progress'))>30);
 await page.evaluate(() => window.scrollTo({top:0,behavior:'instant'}));
 await page.waitForFunction(() => !document.querySelector('.home-stage').hasAttribute('data-wordmark-away'));
 await page.locator('.home-scroll').click();
 await page.waitForFunction(() => location.hash==='#introduction');
 await page.locator('.bear-stage nav a').nth(1).click();
 const carousel = await page.locator('.captions [data-caption]:visible h2').innerText();
 return {checks, errors, scrolls, carousel};
}

