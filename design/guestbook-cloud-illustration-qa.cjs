async (page) => {
 const origin = 'http://127.0.0.1:4321';
 const notes = [
  {id:3,nickname:'午后邮差',message:'愿你的好点子都能开花。'},
  {id:2,nickname:'阿晴',message:'这个公交站好可爱，下次再来看看！'},
  {id:1,nickname:'山间来信',message:'路过留个脚印，期待看到更多作品。'},
 ];
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/guestbook/feed.json', route => route.fulfill({json:{entries:notes}}));
 await page.emulateMedia({colorScheme:'light',reducedMotion:'no-preference'});
 await page.setViewportSize({width:1440,height:1000});
 await page.goto(origin+'/zh/#home-guestbook');
 const section = page.locator('#home-guestbook');
 const first = section.locator('.cloud-note').first();
 const second = section.locator('.cloud-note').nth(1);
 await first.locator('img').evaluate(img=>img.decode());
 await section.locator('.station-image').evaluate(img=>img.decode());
 await page.waitForFunction(()=>document.querySelector('[data-sky-band]').hasAttribute('data-running'));
 const x=el=>el.evaluate(node=>node.getBoundingClientRect().x);
 const start=await x(first);
 await page.waitForTimeout(450);
 const moves=await x(first)<start-6;
 const bounds = await first.boundingBox();
 await page.mouse.move(bounds.x + bounds.width/2,bounds.y + bounds.height/2);
 await page.waitForFunction(()=>getComputedStyle(document.querySelector('.cloud-note')).animationPlayState==='paused');
 const freeze=await x(first);
 const otherStart=await x(second);
 await page.waitForTimeout(550);
 const pausesWithHover=Math.abs(await x(first)-freeze)<1 && await first.evaluate(el=>getComputedStyle(el).animationPlayState)==='paused';
 const otherStillMoves=await x(second)<otherStart-6;
 await section.screenshot({path:'design/guestbook-cloud-illustration-desktop.png',animations:'allow'});
 await page.mouse.move(12,120);
 const resume=await x(first);
 await page.waitForTimeout(500);
 const resumesAfterHover=await x(first)<resume-6;
 const removedButton=!(await section.getByRole('button',{name:/暂停|继续漂浮/}).count()) && !(await section.locator('[data-sky-pause]').count());
 await page.emulateMedia({colorScheme:'dark',reducedMotion:'reduce'});
 await page.setViewportSize({width:390,height:844});
 await page.goto(origin+'/en/#home-guestbook');
 await first.locator('img').evaluate(img=>img.decode());
 await section.locator('.station-image').evaluate(img=>img.decode());
 const mobile=await first.evaluate(node=>({asset:node.querySelector('img').naturalWidth,animation:getComputedStyle(node).animationName,lanes:document.querySelectorAll('.cloud-note').length,overflow:document.documentElement.scrollWidth>innerWidth}));
 await section.screenshot({path:'design/guestbook-cloud-illustration-mobile.png'});
 return {moves,pausesWithHover,otherStillMoves,resumesAfterHover,removedButton,mobile,errors};
}

