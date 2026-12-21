const fs = require("node:fs/promises");
const path = require("node:path");
const { chromium } = require(process.env.PLAYWRIGHT_TOOL || "C:/Users/86135/AppData/Roaming/npm/node_modules/@playwright/cli/node_modules/playwright");
const project = path.resolve(__dirname, "../../..");
const sharp = require(path.join(project, "node_modules/.pnpm/sharp@0.34.5/node_modules/sharp"));
const output = path.join(project, "src/assets/work-gallery");
const shared = '*{box-sizing:border-box}html,body{margin:0;width:1200px;height:640px;overflow:hidden}body{font-family:"Segoe UI","Microsoft YaHei",sans-serif;-webkit-font-smoothing:antialiased}h1,h2,h3,p,ul,ol{margin:0}svg{display:block}.mono{font-family:Consolas,monospace;letter-spacing:.09em;font-size:15px}.serif{font-family:Georgia,SimSun,serif}';
const icon = (d, size=22) => '<svg aria-hidden="true" viewBox="0 0 24 24" width="'+size+'" height="'+size+'" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"><path d="'+d+'"/></svg>';
const icons = {
  leaves: 'M2 4c5-1 7 0 10 3 3-3 6-4 10-3v14c-4-.8-7 .3-10 3-3-2.7-6-3.8-10-3zm10 3v14',
  search:'m16 16 4.8 4.8M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0',
  library:'M3 5v15M7 5v15m3-15 3 15m2-15 5 14',
  history:'M3 11a9 9 0 1 0 2-5M3 3v5h5m4-3v7l4 2',
  file:'M5 2h9l5 5v15H5zM14 2v6h5M8 12h7m-7 4h7',
  arrow:'M5 12h14m-6-6 6 6-6 6',
  fold:'M3 6l8-4 10 5v12l-8 4-10-5zM3 6l10 5 8-4m-8 4v12',
};
function bookPlate(){
  const paths=[];
  for(let i=0;i<19;i++){
    const t=i/18; const left=26+13*t; const right=222-12*t; const y=34+49*t;
    paths.push('<path d="M'+left+' '+y+' Q76 '+(21+60*t)+' 124 '+(85+30*t)+' Q169 '+(21+59*t)+' '+right+' '+y+'"/>');
  }
  return '<svg viewBox="0 0 248 134" width="224" height="122" fill="none" stroke="#d3dac3" stroke-width="1.1" opacity=".88">'+paths.join('')+'</svg>';
}
function knowledge(zh){
 const t=(a,b)=>zh?a:b;
 return '<style>'+shared+'\n'+
 'body{display:grid;grid-template-columns:259px 1fr;background:#f9f7ef;color:#303831}.rail{display:flex;flex-direction:column;background:#2c453c;color:#edeee1;padding:34px 25px 20px}.brand{display:flex;align-items:center;gap:12px;font:28px Georgia,serif;letter-spacing:-1.2px}.rail hr{width:100%;margin:31px 0 24px;border:0;border-top:1px solid #667969}.nav{display:flex;align-items:center;gap:14px;margin:4px -8px;padding:15px 12px;color:#c9d1c1;font-size:19px}.nav.sel{border-radius:5px;background:#536b59;color:#f5f5e9}.plate{margin:auto -7px 9px}.plate p{margin-top:14px;padding-top:14px;border-top:1px solid #65776c;letter-spacing:.15em;font:12px Consolas,monospace;color:#d4d9be}.desk{padding:31px 40px;display:flex;flex-direction:column;min-width:0}.top{display:flex;align-items:center;justify-content:space-between;padding-bottom:21px;border-bottom:1px solid #c6cbbf;color:#555d51;font-size:16px}.tag{font-size:14px;color:#415942;background:#e8eddf;padding:6px 11px;border-radius:4px}.query{padding:32px 0 31px;border-bottom:1px solid #abb1a4}.qmark{font:16px Consolas,monospace;color:#557560;letter-spacing:.08em}.query h1{font-family:Georgia,SimSun,serif;letter-spacing:-1.6px;line-height:1.24;font-size:48px;font-weight:normal;margin:13px 0 0}.answer{display:grid;grid-template-columns:1.33fr 1fr;gap:31px;padding-top:34px}.label{color:#657160;font-size:16px;font-weight:600;display:flex;align-items:center;gap:8px}.dot{display:inline-block;width:9px;height:9px;border-radius:50%;background:#88976a}.answer p{margin:19px 0 0;font-size:24px;line-height:1.52;letter-spacing:-.45px}.answer .en{font-size:22px}.ref{vertical-align:super;font-size:12px;padding-left:4px;color:#476a45}.source{padding:19px 20px 18px;background:#eeeeDF;border:1px solid #d1d5c4;border-left:4px solid #819368;align-self:start}.source h2{font-size:22px;font-weight:550;line-height:1.34;margin:14px 0 9px}.source p{margin:0;font-size:17px;line-height:1.55;color:#596353}.open{display:flex;align-items:center;gap:8px;margin-top:19px;font-size:15px;color:#475d40}.search{display:flex;align-items:center;justify-content:space-between;margin-top:auto;padding:15px 19px;border:1px solid #bebfac;border-radius:7px;background:#fdfcf5;color:#73776c;font-size:18px}.search i{display:grid;place-content:center;width:30px;height:30px;border-radius:5px;background:#455a46;color:#fff}</style>'+
 '<aside class="rail"><div class="brand">'+icon(icons.leaves,31)+'Knowledge Desk</div><hr><div class="nav sel">'+icon(icons.search)+t('知识问答','Ask the library')+'</div><div class="nav">'+icon(icons.library)+t('文档索引','Document index')+'</div><div class="nav">'+icon(icons.history)+t('最近查阅','Recent reading')+'</div><div class="plate">'+bookPlate()+'<p>'+t('工作手册 · 样本文档库','WORKING LIBRARY / SAMPLE SET')+'</p></div></aside>'+
 '<main class="desk"><div class="top"><span>'+t('工作区　/　文档检索','Workspace　/　Document search')+'</span><span class="tag">'+t('概念原型 · 示例资料','Concept prototype · Sample data')+'</span></div><header class="query"><span class="qmark">'+t('Q.　当前提问','Q.　CURRENT QUESTION')+'</span><h1>'+t('如何提交文档修订？','How do I revise a guide?')+'</h1></header><div class="answer"><section><div class="label"><i class="dot"></i>'+t('检索回答','Answer from the library')+'</div><p class="'+t('','en')+'">'+t('打开文档的「修订记录」，填写改动原因，并附上待替换的段落。','Open the revision log, explain the change and attach the passage you want to replace.')+'<span class="ref">[1]</span></p></section><section class="source"><div class="label">'+icon(icons.file,19)+t('引用来源  01','Source  01')+'</div><h2>'+t('《文档维护手册》','Document care guide')+'</h2><p>'+t('第 2 节 · 提交修订','Section 2 · Submitting a revision')+'</p><div class="open">'+t('阅读原文','Read passage')+icon(icons.arrow,18)+'</div></section></div><div class="search">'+t('继续提问…','Ask a follow-up…')+'<i>'+icon(icons.arrow,18)+'</i></div></main>';
}
function dieline(zh){
 const bars=Array.from({length:33},(_,i)=>'<rect x="'+(378+i*2.2)+'" y="242" width="'+(i%4===2?1.8:.8)+'" height="28"/>').join('');
 const hatch=Array.from({length:19},(_,i)=>'<path d="M'+(85+i*3.3)+' 224 q25 -54 70 -65"/>').join('');
 return '<svg viewBox="0 0 610 346" width="100%" height="100%"><defs><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M0 0h20 M0 0v20" fill="none" stroke="#d8d6d0" stroke-width=".9"/></pattern></defs><rect width="610" height="346" fill="url(#grid)"/><g transform="translate(-5,-8)"><path d="M73 101l17-12h19V50l18-26h89l20 26v39h54V58l13-18h112l14 19v30h45v-3l27 14v125l-27 13h-45v47l-14 17H303l-13-15v-49h-54v44l-20 27h-89l-18-27v-44H90l-17-13z" fill="#fcf6e2" stroke="#7e7361" stroke-width="1.4"/><path d="M109 89h127v149H109zM290 89h138v149H290z" fill="#d8af73"/><path d="M109 156h127v82H109z" fill="#c37746"/><g stroke="#f7dfb3" fill="none" stroke-width="1">'+hatch+'</g><path d="M73 89h402M73 238h402M109 49v238m127-237v233m54-231v239m139-237v231m45-193v154" fill="none" stroke="#7e7563" stroke-dasharray="4 3"/><g fill="#442f26"><text x="118" y="114" font-family="Consolas,monospace" font-size="9">STUDY SAMPLE</text><text x="118" y="146" font-family="Georgia,SimSun,serif" font-size="25">'+(zh?'烘焙麦茶':'Barley tea')+'</text><text x="118" y="228" font-size="11">'+(zh?'净含量  60 克':'Net weight  60 g')+'</text><text x="302" y="118" font-size="13">'+(zh?'原料及说明':'Label text')+'</text><path d="M302 131h102m-102 8h88m-88 8h98m-98 8h70" fill="none" stroke="#775536"/><text x="302" y="192" font-size="10">'+(zh?'配料：大麦':'Ingredients: barley')+'</text><path d="M302 208h85m-85 6h72m-72 6h91" stroke="#775536"/><g transform="translate(-72,-29)">'+bars+'</g></g><rect x="296" y="177" width="97" height="23" fill="#fff3" stroke="#ac4b2c" stroke-width="2.4"/><path d="M393 188h50l20-24h30" stroke="#a94b30" stroke-width="1.6" fill="none"/><rect x="490" y="154" width="27" height="20" rx="2" fill="#9a422a"/><text x="503.5" y="169" text-anchor="middle" font-family="Consolas" font-size="14" fill="white">B</text></g></svg>';
}
function packaging(zh){
 const t=(a,b)=>zh?a:b;
 return '<style>'+shared+'body{background:#f5f3ed;color:#342f2a;padding:0 32px}.bar{height:76px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #bfbab0}.id{font:30px Georgia,SimSun,serif;display:flex;align-items:center;gap:11px}.id svg{color:#a95034}.badge{font-size:16px;color:#75574b;background:#efe1d8;padding:6px 11px;border-radius:3px}.top{display:flex;align-items:center;gap:20px;padding:23px 0 22px}.top h1{font-size:40px;font-weight:520;letter-spacing:-1.4px}.rev{padding:4px 9px;border:1px solid #bdb6a8;border-radius:3px;font:16px Consolas,monospace;color:#665e53}.work{display:grid;grid-template-columns:1.52fr 1fr;gap:28px}.sheet{border:1px solid #b1aa9d;border-radius:3px;overflow:hidden}.s-title,.legend{height:43px;background:#e7e4da;display:flex;align-items:center;justify-content:space-between;padding:0 16px;font-size:16px;color:#635c50}.s-title span:last-child{font:14px Consolas,monospace}.diagram{background:#f8f5ec;height:333px}.legend{height:40px;background:#f6f3e9;font-size:14px;border-top:1px solid #d5cec1}.check{border-top:2px solid #514739}.check h2{font:30px Georgia,SimSun,serif;margin:18px 0}.row{display:flex;gap:12px;padding:14px 0;border-top:1px solid #d0c9bc;align-items:center}.key{border:1px solid #aaa38f;height:25px;width:25px;display:grid;place-items:center;border-radius:3px;font:15px Consolas,monospace}.field{font-size:19px}.status{margin-left:auto;color:#61715b;font-size:15px}.attention .key{color:#f8f3ea;background:#9c472e;border-color:#9c472e}.attention{color:#813e29}.attention .status{color:#965035}.finding{padding:14px 15px 17px;border-left:3px solid #b36545;background:#eee2d5;margin-bottom:9px}.finding strong{display:block;font-size:19px;font-weight:600;margin:3px 0 7px}.finding p{font-size:16px;line-height:1.5;color:#645448}</style>'+
 '<div class="bar"><div class="id">'+icon(icons.fold,33)+t('包装校样','Packaging review')+'</div><span class="badge">'+t('概念原型 · 虚构标签','Concept prototype · Sample label')+'</span></div><header class="top"><h1>'+t('麦茶外盒校样','Barley tea carton')+'</h1><span class="rev">REV. 02</span></header><main class="work"><article class="sheet"><div class="s-title"><span>'+t('展开稿 / 标签定位','Flat proof / Label positions')+'</span><span>1 : 2</span></div><div class="diagram">'+dieline(zh)+'</div><div class="legend"><span>'+t('—  刀线　　 – –  折线','—  Cut line　　– –  Fold line')+'</span><span>'+t('样稿 B','PROOF B')+'</span></div></article><section class="check"><h2>'+t('字段复核','Field review')+'</h2><div class="row"><span class="key">A</span><span class="field">'+t('产品名称','Product name')+'</span><span class="status">✓　'+t('已核对','Checked')+'</span></div><div class="row attention"><span class="key">B</span><span class="field">'+t('配料标注','Ingredient label')+'</span><span class="status">'+t('待确认','Needs review')+'</span></div><div class="finding"><strong>'+t('确认提取文字','Confirm extracted text')+'</strong><p>'+t('样稿右侧印有「大麦」。请核对原图后确认字段。','The proof reads “barley”. Verify the marked passage against the source artwork.')+'</p></div><div class="row"><span class="key">C</span><span class="field">'+t('净含量','Net weight')+'</span><span class="status">✓　'+t('已核对','Checked')+'</span></div></section></main>';
}
async function main(){
 const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || "C:/Users/86135/AppData/Local/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-win64/chrome-headless-shell.exe"});
 try {
 const page=await browser.newPage({viewport:{width:1200,height:640},deviceScaleFactor:1,colorScheme:"light",reducedMotion:"reduce"});
 for(const locale of ["zh","en"]){
   for (const [slug,layout] of [["knowledge-desk",knowledge],["packaging-review",packaging],["karry-portfolio",null]]){
     const stem="preview-"+slug+"-"+locale;
     if(layout){
       const html='<!doctype html><html lang="'+locale+'"><head><meta charset="utf-8"></head><body>'+layout(locale==="zh")+'</body></html>';
       await fs.writeFile(path.join(__dirname,stem+".html"),html);
       await page.setContent(html,{waitUntil:"load"});
     } else {
       await page.goto((process.env.PREVIEW_ORIGIN || "http://127.0.0.1:4337")+"/"+locale+"/writing/",{waitUntil:"networkidle"});
       await page.addStyleTag({content:'astro-dev-toolbar{display:none!important}'});
       await page.locator(".notes-title").waitFor();
     }
     await page.evaluate(()=>document.fonts.ready);
     const buffer=await page.screenshot({path:path.join(__dirname,stem+".png"),animations:"disabled"});
     const stats=await sharp(buffer).webp({quality:90,effort:6,smartSubsample:true}).toFile(path.join(output,stem+".webp"));
     console.log(stem,stats.width,stats.height,stats.size);
   }
 }
 } finally {await browser.close();}
}
main().catch((e)=>{console.error(e);process.exitCode=1;});
