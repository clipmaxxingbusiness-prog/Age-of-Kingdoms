// ======================================================================
// 0.5.0 — MORALE, ROUTING and the BATTLE REPORT for grand-campaign battles
//   every army has a morale bar. Losses, being outnumbered and watching friends run all wear it down.
//   Low morale: wounded men in the thick of it turn and run. Rock bottom: the whole army breaks.
//   Routed men flee to their edge of the map and rally if morale recovers. The report shows the numbers.
// ======================================================================
(function () {
    'use strict';
    let st = null;
    const box = document.createElement('div'); box.id = 'mor64';
    box.style.cssText = 'position:fixed;top:66px;left:50%;transform:translateX(-50%);z-index:37;display:none;background:rgba(20,14,7,.88);border:1px solid #8a6528;border-radius:6px;padding:4px 10px;color:#f1e2bd;font:700 12px Georgia,serif;gap:14px;align-items:center;pointer-events:none';
    document.body.appendChild(box);
    const bar = (v, col) => '<span style="display:inline-block;width:92px;height:9px;background:#3b2a14;border-radius:5px;overflow:hidden;vertical-align:middle"><i style="display:block;height:100%;width:' + Math.max(0, Math.min(100, v)) + '%;background:' + col + '"></i></span>';
    function init(B) {
        const mk = o => ({ owner: o, start: 0, dead: 0, routed: 0, m: 100, mMin: 100, ever: new Set(), fled: new Set() });
        st = { B, t: 0, side: {}, seen: new Map(), div: {}, last: 0 };
        st.side[B.attOwner] = mk(B.attOwner); st.side[B.defOwner] = mk(B.defOwner);
        units.forEach(u => { if (st.side[u.owner] && u.hp > 0) { st.side[u.owner].start++; st.seen.set(u.id, u); const d = u.div52; if (d) { const r = st.div[d] || (st.div[d] = { id: d, owner: u.owner, t: u.type, start: 0, dead: 0, routed: new Set() }); r.start++; } } });
        window.STATS64 = { html, state: () => st };
    }
    const flee = (u, B) => { const left = u.owner === B.attOwner; return { x: left ? 140 : MAP_WIDTH - 140, y: Math.max(160, Math.min(MAP_HEIGHT - 160, u.y + (Math.random() - 0.5) * 500)) }; };
    function tick() {
        const B = window.BATTLE52; if (!B || B.over) return;
        if (!st || st.B !== B) init(B);
        const dt = 0.5; st.t += dt;
        const now = new Set(); units.forEach(u => { if (u.hp > 0) now.add(u.id); });
        // new casualties
        st.seen.forEach((u, id) => {
            if (now.has(id)) return; st.seen.delete(id);
            const S = st.side[u.owner]; if (!S) return; S.dead++;
            const d = st.div[u.div52]; if (d) d.dead++;
            const heavy = (UNIT_DEFS[u.type] && (UNIT_DEFS[u.type].isCavalry || (UNIT_DEFS[u.type].hp || 0) > 120)) ? 1.4 : 1;
            S.m -= (90 / Math.max(10, S.start)) * heavy;
        });
        const alive = {}; const list = {};
        units.forEach(u => { const S = st.side[u.owner]; if (!S || u.hp <= 0) return; (list[u.owner] = list[u.owner] || []).push(u); });
        const owners = [B.attOwner, B.defOwner];
        owners.forEach(o => {
            const S = st.side[o], mine = list[o] || [], foe = list[o === B.attOwner ? B.defOwner : B.attOwner] || [];
            const fighting = mine.filter(u => !u.rout64), foes = foe.filter(u => !u.rout64);
            alive[o] = fighting.length;
            const r = (fighting.length + 1) / (foes.length + 1);
            if (r < 0.7) S.m -= (0.7 - r) * 1.1 * dt; else if (r > 1.3) S.m += 0.25 * dt;
            // seeing friends run
            const nr = mine.filter(u => u.rout64).length; S.m -= Math.min(0.5, nr * 0.01) * dt;
            if (S.m > 100) S.m = 100; if (S.m < 0) S.m = 0; if (S.m < S.mMin) S.mMin = S.m;
            // the break
            if (S.m < 45) {
                const p = S.m < 8 ? 1 : (45 - S.m) / 45 * 0.55;
                fighting.forEach(u => {
                    if (u.rout64 || (UNIT_DEFS[u.type] && UNIT_DEFS[u.type].cls === 'siege')) return;
                    const hot = u.state === 'attacking' || u.hp < u.maxHp * 0.6;
                    if (!hot && S.m >= 8) return;
                    if (Math.random() < p * (u.hp < u.maxHp * 0.5 ? 1.4 : 0.7)) {
                        u.rout64 = { t: 0, go: flee(u, B) }; S.routed++; S.ever.add(u.id); S.m -= 0.25;
                        const d = st.div[u.div52]; if (d) d.routed.add(u.id);
                        u.state = 'moving'; u.targetEntityId = null; u.targetPos = u.rout64.go;
                    }
                });
            }
            // the rally
            mine.forEach(u => { const q = u.rout64; if (!q) return; q.t += dt; if (S.m >= 42 && q.t > 12) { u.rout64 = null; u.state = 'idle'; u.targetPos = null; u.targetEntityId = null; } });
        });
        // routers keep running
        units.forEach(u => { const q = u.rout64; if (!q || u.hp <= 0) return; if (u.state !== 'moving' || !u.targetPos) { if (Math.hypot(u.x - q.go.x, u.y - q.go.y) > 90) { u.state = 'moving'; u.targetPos = q.go; u.targetEntityId = null; } } });
        // the little panel
        const me = B.defending ? B.defOwner : B.attOwner, foeO = B.defending ? B.attOwner : B.defOwner, A = st.side[me], F = st.side[foeO];
        const col = v => v > 60 ? '#4fae4f' : v > 30 ? '#e6b84a' : '#c8402a';
        box.style.display = 'flex';
        box.innerHTML = 'Your morale ' + bar(A.m, col(A.m)) + ' <span>' + Math.round(A.m) + '</span>' + (A.routed ? '<span style="color:#ffb0a0">' + (list[me] || []).filter(u => u.rout64).length + ' running</span>' : '') + '<span style="opacity:.6">|</span>Enemy ' + bar(F.m, col(F.m)) + ' <span>' + Math.round(F.m) + '</span>' + (F.routed ? '<span style="color:#ffe9a8">' + (list[foeO] || []).filter(u => u.rout64).length + ' running</span>' : '');
        // an enemy that has broken for good: the battle is decided
        if (st.t > 20) owners.forEach(o => { if (alive[o] === 0 && (list[o] || []).length > 0 && (list[o === B.attOwner ? B.defOwner : B.attOwner] || []).length > 0 && B.t > 6) { /* addon53d ends the battle when count() hits 0 */ } });
    }
    const _drawUnit = drawUnit;
    drawUnit = function (u) {
        _drawUnit.apply(this, arguments);
        if (!u.rout64 || u.hp <= 0) return;
        ctx.save(); ctx.translate(u.x, u.y - 46); ctx.font = '700 16px Georgia'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.85)'; ctx.strokeText('🏳', 0, 0); ctx.fillText('🏳', 0, 0); ctx.restore();
    };
    function html(B, mineWon) {
        box.style.display = 'none';
        try {
            if (!st || st.B !== B) return '';
            const me = B.defending ? B.defOwner : B.attOwner, foeO = B.defending ? B.attOwner : B.defOwner, A = st.side[me], F = st.side[foeO];
            const mm = Math.floor(st.t / 60), ss = String(Math.floor(st.t % 60)).padStart(2, '0');
            const nm = t => { try { return UNIT_DEFS[t].name || t; } catch (e) { return t; } };
            const rows = Object.values(st.div).filter(d => d.owner === me).sort((a, b) => b.dead / b.start - a.dead / a.start).map(d => '<tr><td style="text-align:left">' + nm(d.t) + '</td><td>' + d.start + '</td><td>' + d.dead + '</td><td>' + d.routed.size + '</td></tr>').join('');
            const hard = Object.values(st.div).filter(d => d.owner === me && d.start >= 6).sort((a, b) => a.dead / a.start - b.dead / b.start)[0];
            return '<div style="margin:8px auto 10px;max-width:420px;font:12px Georgia,serif;color:#f1e2bd;text-align:left">'
                + '<div style="text-align:center;font:700 13px Georgia;margin-bottom:4px;color:#ffe08a">BATTLE REPORT · ' + mm + ':' + ss + '</div>'
                + '<table style="width:100%;border-collapse:collapse;text-align:center"><tr style="opacity:.75"><td></td><td>You</td><td>Enemy</td></tr>'
                + '<tr><td style="text-align:left">Men at the start</td><td>' + A.start + '</td><td>' + F.start + '</td></tr>'
                + '<tr><td style="text-align:left">Killed</td><td>' + A.dead + '</td><td>' + F.dead + '</td></tr>'
                + '<tr><td style="text-align:left">Broke and ran</td><td>' + A.ever.size + '</td><td>' + F.ever.size + '</td></tr>'
                + '<tr><td style="text-align:left">Lowest morale</td><td>' + Math.round(A.mMin) + '</td><td>' + Math.round(F.mMin) + '</td></tr></table>'
                + (rows ? '<table style="width:100%;border-collapse:collapse;text-align:center;margin-top:8px"><tr style="opacity:.75"><td style="text-align:left">Your regiments</td><td>Start</td><td>Lost</td><td>Ran</td></tr>' + rows + '</table>' : '')
                + (hard ? '<div style="text-align:center;margin-top:6px;opacity:.9">Steadiest regiment: <b>' + nm(hard.t) + '</b> (' + hard.dead + ' of ' + hard.start + ' lost)</div>' : '') + '</div>';
        } catch (e) { return ''; }
    }
    const _us = updateSimulation; let acc = 0;
    updateSimulation = function (dt) {
        const r = _us.apply(this, arguments);
        try { if (window.BATTLE52 && !window.BATTLE52.over && !(window.CS_PAUSE)) { acc += dt || 0; if (acc >= 0.5) { acc = 0; tick(); } } else if (!window.BATTLE52 || window.BATTLE52.over) { if (window.BATTLE52 && window.BATTLE52.over) box.style.display = 'none'; else if (!window.BATTLE52) box.style.display = 'none'; } } catch (e) { if (!window.__m64) { window.__m64 = 1; console.warn('morale64', e); } }
        return r;
    };
})();
