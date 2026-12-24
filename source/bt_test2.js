// node bt_test.js <html> <siege 0|1> <defending 0|1> <seconds> <shot.png> [mode]
const { chromium } = require('playwright');
const [html, siege, defending, secs, shot, mode] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1500, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (/think52|form|warn/i.test(m.text()) && m.type()==='warning') errs.push(m.text().slice(0,160)); });
  await p.route('**/*', r => /^(file|data|blob):/.test(r.request().url()) ? r.continue() : r.abort());
  await p.goto('file://' + html, { waitUntil: 'load' }); await p.addStyleTag({ path: '/tmp/tw/out.css' }); await p.waitForTimeout(1500);
  await p.evaluate(({ siege, defending }) => {
    const C = CAMP52; C.newGame('britons'); C.IDS.forEach(i => { const p = C.S.prov[i]; if (p.owner === 'britons') p.b.barracks = +(window.__LVL||'%LVL%'); }); const ids = C.IDS; const to = ids.find(i => C.BYID[i].map === 'river') || ids[5];
    const sqA = [], sqD = []; let n = 1;
    const add = (L, t, c, k) => { for (let i = 0; i < c; i++) L.push({ id: n++, t, n: k || 9, xp: 0 }); };
    add(sqA, 'militia', 3); add(sqA, 'spearman', 2); add(sqA, 'archer', 2); add(sqA, 'knight', 2, 5); add(sqA, 'crossbowman', 1);
    add(sqD, 'militia', 3); add(sqD, 'spearman', 2); add(sqD, 'archer', 2); add(sqD, 'knight', 1, 5);
    if (siege) add(sqA, 'battering_ram', 1, 2);
    const e = { att: { civ: 'britons', from: ids[0], sq: sqA }, def: { civ: 'franks', id: to, sq: sqD }, id: to, siege: !!+siege, walls: 1, lvl: 2 };
    C.startRealBattle(e, !!+defending); window.__E = e; window.__log = [];
  }, { siege, defending });
  if (mode === 'push') await p.evaluate(() => { window.__push = () => { const foes = units.filter(u => u.owner === 'bot_1' && u.hp > 0); if (!foes.length) return; let x = 0, y = 0; foes.forEach(f => { x += f.x; y += f.y; }); x /= foes.length; y /= foes.length; units.filter(u => u.owner === 'player' && u.hp > 0 && u.state === 'idle').forEach(u => { const d = UNIT_DEFS[u.type]; if (d.isSiege) { const b = buildings.find(b => b.owner === 'bot_1' && b.type === 'palisade_gate') || buildings.find(b => b.owner === 'bot_1'); if (b) { u.state = 'attacking'; u.targetEntityId = b.id; } } else { u.state = 'moving'; u.targetPos = { x, y }; } }); }; });
  const T = +secs; let t = 0;
  while (t < T) {
    const r = await p.evaluate(() => {
      const t0 = performance.now(); let k = 0; if (window.__push) window.__push(); while (k < 150 && performance.now() - t0 < 4000) { updateSimulation(0.1); k++; }
      const B = BATTLE52; const o = {}; for (const u of units) if (u.hp > 0 && u.div52) { const q = o[u.owner] = o[u.owner] || { n: 0, st: {}, x: 0, y: 0 }; q.n++; q.x += u.x; q.y += u.y; q.st[u.state] = (q.st[u.state] || 0) + 1; }
      for (const k in o) { o[k].x = Math.round(o[k].x / o[k].n); o[k].y = Math.round(o[k].y / o[k].n); }
      return { steps: k, t: Math.round(B ? B.t : 0), over: B && B.over, o, ms: Math.round(performance.now() - t0) };
    });
    t += r.steps * 0.1; console.log(JSON.stringify(r)); if (r.over) break;
  }
  await p.evaluate(() => { cameraZoom = .62; const u = units.filter(u => u.hp > 0 && u.div52); let x = 0, y = 0; u.forEach(a => { x += a.x; y += a.y; }); centerCameraOn(x / u.length, y / u.length); renderGame(); window.__names = [...document.querySelectorAll('#dv52 .nm')].map(e => e.textContent).join(', ') + ' | ups: ' + Object.keys(factions.player.upgrades).filter(k => factions.player.upgrades[k]).length; });
  console.log(await p.evaluate(() => window.__names)); await p.waitForTimeout(800);
  await p.screenshot({ path: shot }); console.log('errs', JSON.stringify(errs.slice(0, 5))); await b.close();
})();
