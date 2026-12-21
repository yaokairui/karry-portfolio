async (page) => {
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('http://127.0.0.1:4321/zh/');
 await page.evaluate(() => localStorage.setItem('karry-theme','light'));
 const captures = [ ['', 'home',1440],['','home-mobile',390],['work/','work',1440],['writing/','writing-mobile',390],['writing/astro-content-workflow/','article',1440],['contact/','contact-mobile',390],['','home-small',320],['about/','about-tablet',768] ];
 const checks=[];
 for (const [path,name,width] of captures) {
   await page.setViewportSize({width,height:1000});
   await page.goto(`http://127.0.0.1:4321/zh/${path}`);
   await page.evaluate(() => document.fonts.ready);
   await page.screenshot({path:`design/final-${name}.png`,fullPage: name!=='home'});
   checks.push({name,overflow: await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)});
 }
 await page.setViewportSize({width:1440,height:1000});
 await page.goto('http://127.0.0.1:4321/zh/');
 return checks;
}
