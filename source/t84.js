const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1300, height: 800 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/*', r => /^(file|data|blob):/.test(r.request().url()) ? r.continue() : r.abort());
  await p.goto('file:///tmp/fin14d/empires.html', { waitUntil: 'load' }); await p.addStyleTag({ path: '/tmp/tw/out.css' }); await p.waitForTimeout(1500);
  await p.evaluate(() => {
    const C = CAMP52; C.newGame('saracens'); const ids = C.IDS, to = ids[5]; let n = 1; const sq = (t, k) => ({ id: n++, t, n: k || 6, xp: 0 });
    const types = ['crossbowman', 'arquebusier', 'camel_rider', 'cavalry_archer', 'bombard_cannon', 'knight'];
    const e = { att: { civ: 'saracens', from: ids[0], sq: types.map(t => sq(t, t === 'bombard_cannon' ? 2 : 6)) }, def: { civ: 'franks', id: to, sq: [sq('militia', 9)] }, id: to, siege: false, walls: 0, lvl: 1 };
    C.startRealBattle(e, false);
  });
  await p.waitForTimeout(6000);
  await p.evaluate(() => { window.updateSimulation = function () {}; const types = ['crossbowman', 'arquebusier', 'camel_rider', 'cavalry_archer', 'bombard_cannon', 'knight']; const base = units.find(u => u.owner === 'player'); const bx = base.x, by = base.y; types.forEach((t, i) => { const us = units.filter(u => u.owner === 'player' && u.type === t).slice(0, 2); us.forEach((u, j) => { u.x = bx + i * 70; u.y = by + j * 70; u.facing = 0.6 + j * 1.5; u.state = 'idle'; }); }); units.forEach(u => { if (!(u.owner === 'player' && types.includes(u.type) && Math.abs(u.x - bx) < 500 && Math.abs(u.y - by) < 80)) { if (u.owner === 'player' || u.owner === 'bot_1') u.x = -9999; } }); cameraZoom = 2.6; centerCameraOn(bx + 175, by + 35); renderGame(); });
  await p.waitForTimeout(800); await p.screenshot({ path: '/tmp/units59.png', timeout: 120000 });
  console.log(JSON.stringify(errs.slice(0, 3))); await b.close();
})();
