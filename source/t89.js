const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1500, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'warning' || m.type() === 'error') errs.push('C:' + m.text().slice(0, 120)); });
  await p.route('**/*', r => /^(file|data|blob):/.test(r.request().url()) ? r.continue() : r.abort());
  await p.goto('file:///tmp/fin15d/empires.html', { waitUntil: 'load' }); await p.addStyleTag({ path: '/tmp/tw/out.css' }); await p.waitForTimeout(1200);
  await p.evaluate(() => { skirmishConfig.mapSize = 'small'; skirmishConfig.playerCiv = 'franks'; skirmishConfig.mapType = 'euro'; skirmishConfig.bots = [{ civ: 'goths', color: '#ef4444', team: 2 }]; startSkirmishBattle(); document.getElementById('main-menu-overlay') && document.getElementById('main-menu-overlay').classList.add('hidden'); });
  await p.waitForTimeout(9000);
  await p.evaluate(() => {
    const tc = buildings.find(b => b.owner === 'player' && b.type === 'town_center');
    for (let r = 0; r < fogGrid.length; r++) fogGrid[r].fill(2); setInterval(() => { for (let r = 0; r < fogGrid.length; r++) fogGrid[r].fill(2); }, 100);
    ['barracks', 'market', 'castle', 'house'].forEach((t, j) => { for (let rot = 0; rot < 4; rot++) { const nb = createBuilding(t, 'player', tc.x - 520 + rot * 260, tc.y + 200 + j * 190, rot !== 2 || t !== 'house'); nb.rot = rot; buildings.push(nb); if (t === 'castle' && rot === 1) selectedEntities = [nb]; } });
    cameraZoom = 0.75; centerCameraOn(tc.x, tc.y + 450); renderGame();
  });
  await p.waitForTimeout(1500); await p.screenshot({ path: '/tmp/rot_test.png', timeout: 120000 });
  console.log(JSON.stringify(errs.slice(0, 6))); await b.close();
})();
