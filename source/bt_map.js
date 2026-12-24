// node bt_map.js <html> out_prefix siege(0|1) type...
const { chromium } = require('playwright');
const [html, pre, siege, ...types] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch();
  for (const ty of types) {
    const p = await b.newPage({ viewport: { width: 1300, height: 800 } });
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.route('**/*', r => /^(file|data|blob):/.test(r.request().url()) ? r.continue() : r.abort());
    await p.goto('file://' + html, { waitUntil: 'load' }); await p.addStyleTag({ path: '/tmp/tw/out.css' }); await p.waitForTimeout(1200);
    const res = await p.evaluate(({ ty, siege }) => {
      const C = CAMP52; C.newGame('britons'); const ids = C.IDS; const to = ids[5]; C.BYID[to].map = ty;
      const sqA = [], sqD = []; let n = 1; const add = (L, t, c, k) => { for (let i = 0; i < c; i++) L.push({ id: n++, t, n: k || 9, xp: 0 }); };
      add(sqA, 'militia', 4); add(sqA, 'crossbowman', 2); add(sqA, 'knight', 2, 5); add(sqD, 'militia', 4); add(sqD, 'crossbowman', 2);
      if (+siege) add(sqA, 'battering_ram', 1, 2);
      const e = { att: { civ: 'britons', from: ids[0], sq: sqA }, def: { civ: 'franks', id: to, sq: sqD }, id: to, siege: !!+siege, walls: 1, lvl: 2 };
      C.startRealBattle(e, false);
      const R = mapGrid.length, Cc = mapGrid[0].length, cv = document.createElement('canvas'); cv.width = Cc * 4; cv.height = R * 4; const x = cv.getContext('2d');
      const col = { [TERRAIN.GRASS]: '#4f8a3a', [TERRAIN.DIRT]: '#a07a4a', [TERRAIN.WATER]: '#2a6fb0', [TERRAIN.SAND]: '#d8c48a' };
      for (let r = 0; r < R; r++) for (let c = 0; c < Cc; c++) { x.fillStyle = col[mapGrid[r][c]] || '#f0f'; x.fillRect(c * 4, r * 4, 4, 4); }
      const TS = TILE_SIZE; buildings.forEach(b => { x.fillStyle = b.owner === 'player' ? '#fff' : '#f33'; x.fillRect(b.x / TS * 4 - 3, b.y / TS * 4 - 3, 6, 6); });
      units.forEach(u => { x.fillStyle = u.owner === 'player' ? '#cff' : '#fa0'; x.fillRect(u.x / TS * 4, u.y / TS * 4, 2, 2); });
      return { url: cv.toDataURL('image/png'), R, Cc };
    }, { ty, siege });
    require('fs').writeFileSync(`${pre}_${ty}.png`, Buffer.from(res.url.split(',')[1], 'base64'));
    console.log(ty, res.R, res.Cc, JSON.stringify(errs.slice(0, 2))); await p.close();
  }
  await b.close();
})();
