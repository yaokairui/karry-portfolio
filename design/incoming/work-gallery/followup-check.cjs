const {chromium}=require('C:/Users/86135/AppData/Roaming/npm/node_modules/@playwright/cli/node_modules/playwright');
const fs=require('node:fs/promises'),path=require('node:path'),assert=require('node:assert/strict');
const output="C:/Users/86135/.codex/visualizations/2026/12/01/01a23255-2d4b-79c1-80e3-1a768f4b4402/followup-controls",base='http://127.0.0.1:4337',exe='C:/Users/86135/AppData/Local/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-win64/chrome-headless-shell.exe';
(async()=>{const b=await chromium.launch({executablePath:exe});try{
for(const [locale,width,name] of [['zh',1440,'notes-desktop'],['zh',390,'notes-mobile'],['en',1440,'notes-english'],['zh',1920,'footer-large'],['zh',768,'footer-tablet'],['zh',390,'footer-mobile']]){
const p=await b.newPage({viewport:{width,height:900},reducedMotion:'reduce'});await p.goto(base+'/'+locale+(name.startsWith('footer')?'/work/':'/writing/'),{waitUntil:'networkidle'});
if(name.startsWith('notes')){
const finder=p.locator('[data-notes-finder]');await finder.scrollIntoViewIfNeeded();await p.evaluate(()=>document.fonts.ready);
const search=p.locator('.notes-search summary'),copy=(await search.innerText()).trim();assert.equal(copy,'');assert.equal(await search.getAttribute('aria-label'),locale==='zh'?'搜索随笔':'Search notes');
const select=p.locator('[data-notes-category]');await select.scrollIntoViewIfNeeded();const options=await select.locator('option').allInnerTexts();assert.deepEqual(options,locale==='zh'?['全部主题','技术文档','随笔感悟']:['All topics','Technical notes','Notes & reflections']);
await search.click();await p.locator('[data-notes-query]').fill(locale==='zh'?'Astro':'Astro');assert.equal(await p.locator('[data-notes-entry]:visible').count(),1);await select.selectOption('reflection');assert.equal(await p.locator('[data-notes-entry]:visible').count(),0);await search.click();await select.selectOption('technical');assert.ok(await p.locator('[data-notes-entry]:visible').count()>0);
await p.screenshot({path:path.join(output,name+'.png')});
}else{
const footer=p.locator('.site-footer');await footer.scrollIntoViewIfNeeded();const reading=p.locator('.site-footer nav a[href$="/writing/"]'),contact=p.locator('.site-footer nav a[href$="/contact/"]'),boxes=await Promise.all([reading.boundingBox(),contact.boundingBox()]);const cx=x=>x.x+x.width/2;if(width>1024)assert.equal(Math.round(cx(boxes[0])),Math.round(cx(boxes[1])));await p.screenshot({path:path.join(output,name+'.png')});
console.log(name,'writing/contact centres',cx(boxes[0]),cx(boxes[1]));
}console.log(name,'verified');await p.close();}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});



