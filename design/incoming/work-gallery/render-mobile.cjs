const {chromium}=require('C:/Users/86135/AppData/Roaming/npm/node_modules/@playwright/cli/node_modules/playwright');
const fs=require('node:fs/promises'),path=require('node:path');
const sharp=require('../../../node_modules/.pnpm/sharp@0.34.5/node_modules/sharp');
const exe='C:/Users/86135/AppData/Local/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-win64/chrome-headless-shell.exe';
(async()=>{const b=await chromium.launch({executablePath:exe});try{const page=await b.newPage({viewport:{width:640,height:380},deviceScaleFactor:1.5,reducedMotion:'reduce'});for(const locale of ['zh','en'])for(const slug of ['knowledge-desk','packaging-review','karry-portfolio']){
const name='preview-'+slug+'-'+locale;let buffer;
if(slug==='karry-portfolio'){
await page.goto('http://127.0.0.1:4337/'+locale+'/writing/',{waitUntil:'networkidle'});
const box=await page.locator('.notes-cover').boundingBox();
const h=await page.locator('.notes-title').boundingBox();
const y=Math.max(box.y,h.y+h.height/2-170);buffer=await page.screenshot({fullPage:true,clip:{x:0,y,width:640,height:380},animations:'disabled'});
}else{
const html=await fs.readFile(path.join(__dirname,name+'.html'),'utf8');await page.setContent(html);
const css=slug==='knowledge-desk'?`body{display:block;background:#f8f7ef}.rail,.desk .search,.desk .top,.qmark,.ref,.source p,.open{display:none}.desk{padding:25px 30px;width:640px;height:380px;border-left:12px solid #425b4a}.query{padding:0 0 19px}.query::before{content:'Knowledge Desk';font:24px Georgia;color:#526a55}.query h1{font-size:39px;margin:8px 0 0}.answer{display:block;padding-top:17px}.label{font-size:21px}.answer p,.answer p.en{font-size:25px;margin:6px 0 15px;line-height:1.38}.source{padding:8px 14px;display:flex;align-items:center;gap:15px}.source h2{margin:0;font-size:23px}.source .label{font-size:18px}`:`body{padding:16px 20px}.bar,.rev,.legend,.finding,.s-title span:last-child{display:none}.top{padding:0 0 14px}.top h1{font-size:33px}.work{grid-template-columns:1.25fr 1fr;gap:14px}.s-title{height:35px;font-size:19px}.diagram{height:230px}.diagram svg{width:122%;margin-left:-10%}.check h2{font-size:30px;margin:9px 0}.row{display:grid;grid-template-columns:24px auto;gap:0 8px;padding:8px 0}.key{grid-row:1 / 3}.field{font-size:21px}.status{margin:0;font-size:18px}.attention{background:#f0e1d8}`;
await page.evaluate(rules=>{const s=document.createElement('style');s.textContent=rules;document.body.append(s)},'html,body{width:640px;height:380px}'+css);await page.evaluate(()=>document.fonts.ready);buffer=await page.screenshot();}
await sharp(buffer).webp({quality:88}).toFile(path.join(__dirname,'../../../src/assets/work-gallery/'+name+'-mobile.webp'));
}}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});



