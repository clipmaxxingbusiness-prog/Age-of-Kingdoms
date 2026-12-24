const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>/^(file|data|blob):/.test(r.request().url())?r.continue():r.abort());
await p.goto('file:///tmp/fin15d/empires.html',{waitUntil:'load'});await p.addStyleTag({path:'/tmp/tw/out.css'});await p.waitForTimeout(1500);
await p.evaluate(()=>{CAMP52.setCamp('asia');});await p.evaluate(()=>CAMP52UI.open2());await p.waitForTimeout(6000);
for(const civ of ['japanese','mongols']){
await p.evaluate((c)=>{CAMP52.newGame(c,{diff:'normal',goal:24});},civ);
let res=await p.evaluate(()=>{let o=[];for(let i=0;i<40;i++){try{CAMP52.endTurn();}catch(e){return 'ERR '+e.message}}const S=CAMP52.state();const cnt={};CAMP52.IDS.forEach(id=>{const w=S.prov[id].owner||'none';cnt[w]=(cnt[w]||0)+1});return JSON.stringify({turn:S.turn,over:S.over,cnt})});
console.log(civ,res);}
console.log(JSON.stringify(errs.slice(0,5)));await b.close();})();
