// node t86.js civ [types...]  -> lays out one of each building near the TC and screenshots
const { chromium } = require('playwright');
const [civ, ...rest] = process.argv.slice(2);
const types = rest.length ? rest : ['town_center','house','barracks','archery_range','stable','market','blacksmith','trade_post','tavern','monastery','university','siege_workshop','castle','watch_tower','mill','lumber_camp','mining_camp','outpost'];
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/*', r => /^(file|data|blob):/.test(r.request().url()) ? r.continue() : r.abort());
  await p.goto('file:///tmp/fin15d/empires.html', { waitUntil: 'load' }); await p.addStyleTag({ path: '/tmp/tw/out.css' }); await p.waitForTimeout(1200);
  await p.evaluate((civ) => { skirmishConfig.mapSize = 'small'; skirmishConfig.playerCiv = civ; skirmishConfig.mapType = 'euro'; skirmishConfig.bots = [{ civ: 'goths', color: '#ef4444', team: 2 }]; startSkirmishBattle(); document.getElementById('main-menu-overlay') && document.getElementById('main-menu-overlay').classList.add('hidden'); }, civ);
  await p.waitForTimeout(9000);
  const info = await p.evaluate((types) => {
    const tc = buildings.find(b => b.owner === 'player' && b.type === 'town_center');
    // hide everything else nearby
    const keep = new Set(); let i = 0; const out = [];
    types.forEach((t, j) => { const x = tc.x - 780 + (j % 6) * 310, y = tc.y + 230 + Math.floor(j / 6) * 230; try { const nb = createBuilding(t, 'player', x, y, true); buildings.push(nb); out.push(t + ':' + !!nb + ':' + (typeof SPR55 !== 'undefined' && SPR55.bkey ? SPR55.bkey(nb) : '?')); } catch (e) { out.push(t + ' ERR ' + e.message); } });
    for (let r = 0; r < fogGrid.length; r++) fogGrid[r].fill(2); window.__fz = setInterval(() => { for (let r = 0; r < fogGrid.length; r++) fogGrid[r].fill(2); }, 100); cameraZoom = 0.8; centerCameraOn(tc.x, tc.y + 200); renderGame(); return out;
  }, types);
  await p.waitForTimeout(1500);
  await p.screenshot({ path: `/tmp/bld_${civ}.png`, timeout: 120000 });
  console.log(civ, JSON.stringify(info), JSON.stringify(errs.slice(0, 3))); await b.close();
})();
