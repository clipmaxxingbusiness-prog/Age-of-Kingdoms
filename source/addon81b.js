// ===== Cossacks-style: soldiers, horses and guns walk out of the building's door instead of popping up beside it
(function () {
  'use strict';
  let lastId = 0, watch = [];
  const SKIP = { dock: 1, farm: 1 };
  const _us = updateSimulation;
  updateSimulation = function (dt) {
    _us.apply(this, arguments);
    try {
      if (typeof nextEntityId !== 'number') return;
      if (!lastId) { lastId = nextEntityId; return; }
      if (nextEntityId > lastId) {
        for (let i = units.length - 1; i >= 0; i--) {
          const u = units[i]; if (u.id < lastId) break; if (u.__door || u.id < lastId) continue;
          let best = null, bd = 1e9;
          for (const b of buildings) {
            if (!b.queue || SKIP[b.type] || b.owner !== u.owner || b.built === false) continue;
            const d = Math.hypot(u.x - b.x, u.y - b.y); if (d < (b.size || 60) / 2 + 42 && d < bd) { bd = d; best = b; }
          }
          if (!best) continue; u.__door = 1;
          const yaw = -((best.rot | 0) % 8) * Math.PI / 4, dx = Math.sin(yaw), dy = Math.cos(yaw), S = best.size || 60;
          u.x = best.x + dx * S * 0.16; u.y = best.y + dy * S * 0.16;
          const ex = best.x + dx * (S / 2 + 26), ey = best.y + dy * (S / 2 + 26);
          u.state = 'moving'; u.targetPos = { x: ex, y: ey }; u.targetEntityId = null; u.__exit = { x: ex, y: ey, b: best.id, t: 0 }; watch.push(u);
        }
        lastId = nextEntityId;
      }
      for (let i = watch.length - 1; i >= 0; i--) {
        const u = watch[i], e = u.__exit; e.t += dt;
        if (!units.includes(u) || e.t > 6 || Math.hypot(u.x - e.x, u.y - e.y) < 12) {
          watch.splice(i, 1);
          if (units.includes(u) && u.state === 'moving' && e.t <= 6) { const b = buildings.find(q => q.id === e.b); if (b && b.rally && isFinite(b.rally.x)) u.targetPos = { x: b.rally.x + (Math.random() - 0.5) * 30, y: b.rally.y + (Math.random() - 0.5) * 30 }; else u.state = 'idle'; }
        }
      }
    } catch (er) { }
  };
})();
