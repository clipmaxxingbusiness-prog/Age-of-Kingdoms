// usage: node menu_stage.js <html> <civ> <out.png>
const { chromium } = require('playwright');
const [html, civ, out] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--force-device-scale-factor=1'] }); const p = await b.newPage({ viewport: { width: 2560, height: 1440 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/*', r => /^(file|data|blob):/.test(r.request().url()) ? r.continue() : r.abort());
  await p.goto('file://' + html, { waitUntil: 'load' }); await p.addStyleTag({ path: '/tmp/tw/out.css' }); await p.waitForTimeout(1500);
  await p.evaluate((civ) => { skirmishConfig.mapSize = 'small'; skirmishConfig.playerCiv = civ; skirmishConfig.mapType = 'euro'; skirmishConfig.bots = [{ civ: "franks", color: '#ef4444', team: 2 }]; startSkirmishBattle(); document.getElementById('main-menu-overlay').classList.add('hidden'); }, civ);
  await p.waitForTimeout(4000);
  await p.evaluate(() => {
    window.updateSimulation = function () {};
    const tc = buildings.find(b => b.owner === 'player' && b.type === 'town_center'); const P = { x: tc.x + 700, y: tc.y + 500 }; const MW = (mapGrid[0] || []).length * TILE_SIZE, MH = mapGrid.length * TILE_SIZE; if (P.x > MW - 1400) P.x = MW - 1400; if (P.y > MH - 900) P.y = MH - 900; window.__MAP = [MW, MH, P.x, P.y];
    const woodTpl = resourcesList.filter(r => r.type === 'wood').slice(0, 12), goldTpl = resourcesList.find(r => r.type === 'gold'), stoneTpl = resourcesList.find(r => r.type === 'stone'), foodTpl = resourcesList.find(r => r.type === 'food' && r.berry29 !== undefined);
    const keepWood = woodTpl.map(r => JSON.parse(JSON.stringify(r)));
    // clear the stage
    projectiles.length=0; particles.length=0; floatingTexts.length=0; for (const k of Object.keys(window)) { try { const v=window[k]; if (Array.isArray(v) && /decal|scar|mark|patch|ground/i.test(k)) v.length=0; } catch(e){} } for (const k of Object.keys(window)) { try { const v = window[k]; if (Array.isArray(v) && v.length && v[0] && typeof v[0] === 'object' && v[0].tribe !== undefined) v.length = 0; } catch (e) {} } try { SITES50.length = 0; } catch (e) {} units.length = 0; buildings.length = 0; resourcesList.length = 0; animals.length = 0; relics.length = 0;
    // flat grass all around
    const c0 = Math.floor(P.x / TILE_SIZE) - 60, r0 = Math.floor(P.y / TILE_SIZE) - 40;
    for (let r = r0; r < r0 + 80; r++) for (let c = c0; c < c0 + 120; c++) if (mapGrid[r] && mapGrid[r][c] !== undefined) mapGrid[r][c] = TERRAIN.GRASS;
    tcache21.clear();
    for (let r = 0; r < fogGrid.length; r++) for (let c = 0; c < fogGrid[r].length; c++) fogGrid[r][c] = 2;
    let id = 900000; const B = (t, x, y, flip) => { const b = createBuilding(t, 'player', P.x + x, P.y + y, true); b.flip = flip ? 1 : 0; buildings.push(b); return b; };
    const U = (t, x, y, f) => { const u = createUnit(t, 'player', P.x + x, P.y + y); u.facing = f; u.state = 'idle'; units.push(u); return u; };
    const R = (tpl, x, y, extra) => { const r = JSON.parse(JSON.stringify(tpl)); r.id = id++; r.x = P.x + x; r.y = P.y + y; Object.assign(r, extra || {}); resourcesList.push(r); return r; };
    // ---------------- buildings (back to front); world offsets from view centre
    const OX = 0, OY = 0;
    B('castle', 250, -235); B('watch_tower', -30, -275); B('watch_tower', 540, -255);
    B('mill', -430, -215); B('monastery', -210, -245);
    [[500, -20], [450, 95]].forEach((q, i) => B('house', q[0], q[1], i % 2));
    B('stable', 330, 210, 1);
    const rnd = (() => { let s = 5; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();
    const grove = (cx, cy, n, rx, ry) => { for (let i = 0; i < n; i++) { const a = rnd() * 6.28, d = Math.sqrt(rnd()); const t = keepWood[Math.floor(rnd() * keepWood.length)]; if (t) R(t, cx + Math.cos(a) * d * rx, cy + Math.sin(a) * d * ry); } };
    grove(-520, -40, 26, 90, 190); grove(-380, 300, 14, 170, 40); grove(560, 280, 14, 90, 60); grove(-560, -300, 10, 70, 40);
    if (goldTpl) for (let i = 0; i < 3; i++) R(goldTpl, 100 + i * 44, 300);
    if (stoneTpl) for (let i = 0; i < 2; i++) R(stoneTpl, 470 + i * 44, 330);
    if (foodTpl) for (let i = 0; i < 4; i++) R(foodTpl, -250 + (i % 2) * 40, 290 + Math.floor(i / 2) * 34);
    const U2 = (t, o, x, y, f, st) => { const u = createUnit(t, o, P.x + x, P.y + y); u.facing = f; u.state = st || 'idle'; units.push(u); return u; };
    const rows = 9, mine = [], foes = [];
    for (let row = 0; row < 3; row++) for (let i = 0; i < rows; i++) {
      const t = row === 0 ? 'spearman' : row === 1 ? 'militia' : 'archer';
      const jy = (rnd() - .5) * 6;
      mine.push(U2(t, 'player', -52 - row * 40 + (i % 2) * 7, -110 + i * 28 + jy, 0.05 + (rnd() - .5) * .2));
      foes.push(U2(t, 'bot_1', 14 + row * 40 + (i % 2) * 7, -110 + i * 28 + jy, Math.PI - .05 + (rnd() - .5) * .2));
    }
    for (let i = 0; i < rows; i++) { const a = mine[i * 3], b = foes[i * 3]; a.state = 'attacking'; a.targetEntityId = b.id; b.state = 'attacking'; b.targetEntityId = a.id; }
    for (let i = 0; i < 3; i++) { U2('knight', 'player', -250 + i * 34, -165 - i * 26, 0.45, 'moving'); U2('knight', 'bot_1', 190 - i * 34, 175 + i * 26, Math.PI + 0.45, 'moving'); }
    for (let i = 0; i < 4; i++) { U2('knight', 'player', -360 - i * 8, 120 + i * 40, 0.1); U2('knight', 'bot_1', 300 + i * 8, -90 + i * 40, Math.PI - 0.1); }
    const deer0 = Object.keys(ANIMAL_DEFS).includes('deer') ? 'deer' : Object.keys(ANIMAL_DEFS)[0];
    for (let i = 0; i < 0; i++) animals.push({ id: id++, type: deer, x: P.x - 1000 + i * 50, y: P.y + 80 + (i % 2) * 40, homeX: P.x - 1000, homeY: P.y + 80, state: 'idle', facing: 0.5, hp: 50, maxHp: 50, radius: 12 });
    window.STAGE = P;
  });
  // render big
  await p.evaluate(() => {
    const dpr = 1; viewportWidth = 2560; viewportHeight = 1440; canvas.width = 2560; canvas.height = 1440; canvas.style.width = '2560px'; canvas.style.height = '1440px';
    cameraZoom = 2.2; camera.x = STAGE.x - 1280 / 2.2; camera.y = STAGE.y - 720 / 2.2;
  });
  await p.waitForTimeout(1500);
  await p.evaluate(() => { renderGame(); });
  const data = await p.evaluate(() => {
    const W = 2560, H = 1440, o = document.createElement('canvas'); o.width = W; o.height = H; const x = o.getContext('2d'); x.drawImage(canvas, 0, 0);
    // bloom
    x.save(); x.filter = 'blur(14px)'; x.globalCompositeOperation = 'screen'; x.globalAlpha = 0.22; x.drawImage(canvas, 0, 0); x.restore();
    // golden-hour grade
    let g = x.createLinearGradient(W, 0, 0, H); g.addColorStop(0, 'rgba(255,196,110,0.38)'); g.addColorStop(0.55, 'rgba(255,170,90,0.04)'); g.addColorStop(1, 'rgba(40,60,110,0.34)');
    x.globalCompositeOperation = 'soft-light'; x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'source-over';
    // distance haze
    g = x.createLinearGradient(0, 0, 0, H * 0.42); g.addColorStop(0, 'rgba(214,200,170,0.22)'); g.addColorStop(1, 'rgba(226,214,186,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H * 0.42);
    // light shafts
    x.globalCompositeOperation = 'screen';
    for (let i = 0; i < 6; i++) { const sx = W * (0.45 + i * 0.11), w = 120 + (i % 3) * 70; g = x.createLinearGradient(sx, 0, sx - 520, H); g.addColorStop(0, 'rgba(255,226,160,0.16)'); g.addColorStop(0.7, 'rgba(255,226,160,0.02)'); g.addColorStop(1, 'rgba(255,226,160,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(sx, 0); x.lineTo(sx + w, 0); x.lineTo(sx + w - 520, H); x.lineTo(sx - 520, H); x.closePath(); x.fill(); }
    x.globalCompositeOperation = 'source-over';
    // dust along the line of contact
    { let sd = 7; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
      for (let i = 0; i < 16; i++) { const cx = 1240 + (r() - .5) * 90, cy = 430 + i * 36 + (r() - .5) * 30, rad = 60 + r() * 60; g = x.createRadialGradient(cx, cy, 4, cx, cy, rad); g.addColorStop(0, 'rgba(214,190,140,0.10)'); g.addColorStop(1, 'rgba(214,190,140,0)'); x.fillStyle = g; x.fillRect(cx - rad, cy - rad, rad * 2, rad * 2); }
      // arrows in the air
      x.lineCap = 'round';
      for (let i = 0; i < 34; i++) { const blue = i % 2 === 0; const x0 = blue ? 1040 + r() * 150 : 1330 + r() * 150, y0 = 450 + r() * 520, x1 = blue ? 1330 + r() * 170 : 1000 + r() * 160, y1 = y0 + (r() - .5) * 160, mx = (x0 + x1) / 2, my = Math.min(y0, y1) - 70 - r() * 110;
        const t = 0.25 + r() * 0.5, bx = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * mx + t * t * x1, by = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * my + t * t * y1, t2 = t + 0.13, ex = (1 - t2) * (1 - t2) * x0 + 2 * (1 - t2) * t2 * mx + t2 * t2 * x1, ey = (1 - t2) * (1 - t2) * y0 + 2 * (1 - t2) * t2 * my + t2 * t2 * y1;
        x.strokeStyle = 'rgba(40,26,14,0.85)'; x.lineWidth = 2.8; x.beginPath(); x.moveTo(bx, by); x.lineTo(ex, ey); x.stroke(); x.strokeStyle = 'rgba(235,225,200,0.9)'; x.lineWidth = 1; x.beginPath(); x.moveTo(ex - (ex - bx) * .25, ey - (ey - by) * .25); x.lineTo(ex, ey); x.stroke(); } }
    g = x.createLinearGradient(0, 0, 0, H * 0.26); g.addColorStop(0, 'rgba(8,5,2,0.55)'); g.addColorStop(1, 'rgba(8,5,2,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H * 0.26);
    // calm, dark left third for the menu
    g = x.createLinearGradient(0, 0, W * 0.42, 0); g.addColorStop(0, 'rgba(8,5,2,0.62)'); g.addColorStop(1, 'rgba(8,5,2,0)'); x.fillStyle = g; x.fillRect(0, 0, W * 0.42, H);
    // vignette
    g = x.createRadialGradient(W * 0.6, H * 0.5, H * 0.42, W * 0.55, H * 0.5, H * 1.05); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,6,2,0.62)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    return o.toDataURL('image/png');
  });
  require('fs').writeFileSync(out, Buffer.from(data.split(',')[1], 'base64')); console.log('ok', JSON.stringify(errs.slice(0, 3))); await b.close();
})();
