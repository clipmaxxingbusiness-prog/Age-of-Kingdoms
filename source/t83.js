const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const miss = {}; 
  const all = require('fs').readFileSync('/home/claude/work/hi_civs.txt', 'utf8').trim().split('\n').concat(['goths', 'franks']);
  for (let i = 0; i < all.length; i += 10) {
    const p = await b.newPage({ viewport: { width: 800, height: 600 } });
    await p.route('**/*', r => /^(file|data|blob):/.test(r.request().url()) ? r.continue() : r.abort());
    await p.goto('file:///tmp/fin14d/empires.html', { waitUntil: 'load' }); await p.waitForTimeout(1200);
    const r = await p.evaluate(async (civs) => {
      skirmishConfig.playerCiv = civs[0]; startSkirmishBattle(); for (const c of civs) SPR55.need(c); await new Promise(r => setTimeout(r, 9000));
      const out = {}; for (const civ of civs) { factions.player.civ = civ; const ro = CAMP52.roster(civ, 1500, 3); out[civ] = ro.filter(t => !SPR55.wants({ type: t, owner: 'player' })); } return out;
    }, all.slice(i, i + 10));
    Object.assign(miss, r); await p.close();
  }
  const cnt = {}; for (const c in miss) miss[c].forEach(t => (cnt[t] = cnt[t] || []).push(c));
  for (const t in cnt) console.log(t, cnt[t].length, cnt[t].slice(0, 6).join(','));
  await b.close();
})();
