const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>/^(file|data|blob):/.test(r.request().url())?r.continue():r.abort());
await p.goto('file:///tmp/fin15d/empires.html',{waitUntil:'load'});await p.addStyleTag({path:'/tmp/tw/out.css'});await p.waitForTimeout(1500);
// Europe via the picker
await p.evaluate(()=>{CAMP52UI.open();});await p.waitForTimeout(800);
console.log(await p.evaluate(()=>document.querySelector('#md52').innerText.replace(/\n+/g,' | ').slice(0,300)));
await p.evaluate(()=>document.querySelector('[data-k="europe"]').click());await p.waitForTimeout(7000);
await p.evaluate(()=>{document.querySelector('[data-c="franks"]').click();});await p.waitForTimeout(300);await p.evaluate(()=>document.querySelector('#m-start').click());await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>{const S=CAMP52.state();return JSON.stringify({camp:S.camp,year:S.year,own:CAMP52.owned(S.civ).length,n:CAMP52.IDS.length,mongol:S.mongol})}));
// end turns in Asia
await p.evaluate(()=>{CAMP52.setCamp('asia');});await p.evaluate(()=>CAMP52UI.open2());await p.waitForTimeout(6000);await p.evaluate(()=>{CAMP52.newGame('mongols',{diff:'normal',goal:16});});
for(let i=0;i<6;i++){const r=await p.evaluate(()=>{try{const r=CAMP52.endTurn?CAMP52.endTurn():'noEndTurn';return JSON.stringify(r).slice(0,100)}catch(e){return 'ERR '+e.message}});if(i==0)console.log(r);}
console.log(await p.evaluate(()=>{const S=CAMP52.state();return JSON.stringify({camp:S.camp,turn:S.turn,year:S.year,mine:CAMP52.owned(S.civ).length,mongolFlag:S.mongol})}));
console.log(JSON.stringify(errs.slice(0,5)));await b.close();})();
