async (page) => {
 await page.setViewportSize({width:1440,height:1000});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('http://127.0.0.1:4321/zh/writing/astro-content-workflow/');
 await page.evaluate(() => document.fonts.ready);
 await page.screenshot({path:'design/final-article-pretty.png',fullPage:true});
 return await page.locator('.reading-body > p').nth(1).evaluate(el => {
  const node = el.firstChild;
  const ranges = [];
  for (let i=0;i<node.textContent.length;i++) { const r=document.createRange();r.setStart(node,i);r.setEnd(node,i+1);ranges.push({char:node.textContent[i],y:r.getBoundingClientRect().top}); }
  const lines=[]; for(const item of ranges) {if(lines.at(-1)?.y===item.y) lines.at(-1).text+=item.char;else lines.push({y:item.y,text:item.char});} return lines;
 });
}
