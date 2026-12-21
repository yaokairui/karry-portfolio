const fs=require('fs');const p='C:/Users/86135/.codex/sessions/2026/11/30/rollout-2026-11-30T23-01-09-01a22cf9-5d84-7562-8593-35ec5b19db7a.jsonl';const lines=fs.readFileSync(p,'utf8').split('\n');
const first=JSON.parse(lines[142]).payload.item.aggregated_output.split(/\r?\n/).slice(0,190).join('\n')+'\n';
const second=JSON.parse(lines[148]).payload.item.aggregated_output.replace(/\r\n/g,'\n').split('\n---\n')[0];
let css=first+second;
if(!css.includes('transition: opacity 150ms ease;\n  }'))throw Error('join failure');
css=css.replace('  inset: 0;','  inset: calc(var(--hero-height) * 0.25 - 0.475em) 0 auto;').replace('  font-size: clamp(64px, 23vw, 384px);','  font-family: Georgia, serif;\n  font-style: italic;\n  font-size: clamp(72px, min(18vw, 23svh), 265px);').replace('  font-weight: 850;','  font-weight: 400;').replace('  inset: calc((var(--hero-height) - 0.95em) / 2) 0 auto;','  inset: calc(var(--hero-height) * 0.25 - 0.475em) 0 auto;');
css+=`\n\n.home-hero {--welcome-ink:#452e28;color:var(--welcome-ink);background:#afd7e9}
.home-hero::before {content:"";position:absolute;inset:0;pointer-events:none;background:url("../assets/home/welcome-sky.webp") center center / cover no-repeat}
.welcome-intro,.welcome-world {position:absolute;font-family:Georgia,serif;font-style:italic;font-weight:400;line-height:1;letter-spacing:-.025em}
.welcome-intro {top:max(calc(var(--header-height) + 12px),13%);left:7%;font-size:clamp(26px,3.6vw,64px)}
.welcome-world {right:7%;bottom:10%;font-size:clamp(42px,6.4vw,104px)}
.home-hero .home-scroll {color:var(--welcome-ink)}
.home-stage[data-motion]:not([data-wordmark-away]) .home-header {color:#452e28}
@media(max-aspect-ratio:4/5){
.home-hero::before {top:31%;background-position:53% bottom;mask-image:linear-gradient(transparent,black 19%)}
.welcome-world {bottom:8%;right:5%}
.home-hero .home-wordmark {font-size:clamp(72px,22vw,170px)}
}
@media (max-aspect-ratio: 4/5) {
  .home-hero .side-peek { inset-block-start: 39%; }
}
`;
fs.writeFileSync('design/recovered-home-original.css',css);
console.log('Recovered',css.split('\n').length,'lines');
