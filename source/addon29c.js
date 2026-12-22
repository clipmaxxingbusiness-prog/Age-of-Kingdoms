// v29.0 — every civ's soldiers look like they belong to their culture; militia tiers; 2-3 random weapon/helm variants per unit
(function () {
    // ------------------------------------------------------------------ new helmets
    const _helm9 = helm9;
    const MAPR = { // cavalry & generic helm remapping by culture
        steppe: { greathelm: 'steppe', hood: 'steppe', cone: 'steppe', nasal: 'steppe', cap: 'steppe', sallet: 'steppe', kettle: 'steppe' },
        turkic: { greathelm: 'turban', hood: 'turban', cone: 'turban', nasal: 'turban', cap: 'turban', sallet: 'turban', kettle: 'turban' },
        persian: { greathelm: 'persian', hood: 'persian', cone: 'persian', nasal: 'persian', cap: 'persian', sallet: 'persian', kettle: 'persian' },
        han: { greathelm: 'chinhat', hood: 'chinhat', cone: 'chinhat', nasal: 'chinhat', cap: 'chinhat', sallet: 'chinhat', kettle: 'chinhat' },
        japan: { greathelm: 'kabuto', hood: 'kabuto', cone: 'kabuto', nasal: 'kabuto', cap: 'kabuto', sallet: 'kabuto', kettle: 'kabuto' },
        indic: { greathelm: 'turban', hood: 'turban', cone: 'turban', nasal: 'turban', cap: 'turban', sallet: 'turban', kettle: 'turban' },
        roman: { greathelm: 'galea', hood: 'galea', cone: 'galea', nasal: 'galea', cap: 'galea', kettle: 'galea' },
        american: { greathelm: 'band', hood: 'band', cone: 'band', nasal: 'band', cap: 'band', sallet: 'band', kettle: 'band' },
        africa: { greathelm: 'band', hood: 'band', cone: 'band', nasal: 'band', cap: 'band', sallet: 'band', kettle: 'band' },
        greek: { greathelm: 'corinthian', hood: 'petasos', cone: 'corinthian', nasal: 'corinthian', cap: 'attic', sallet: 'corinthian', kettle: 'attic' },
        punic: { greathelm: 'punic', hood: 'punic', cone: 'punic', nasal: 'punic', cap: 'punic', sallet: 'punic', kettle: 'punic' }
    };
    const CUL = {};
    const setC = (c, arr) => arr.forEach(k => { CUL[k] = c; });
    setC('west', ['franks', 'burgundians', 'sicilians', 'poles', 'bohemians', 'lithuanians', 'britons', 'teutons']);
    setC('iberia', ['spanish', 'portuguese', 'catalans']);
    setC('italy', ['italians', 'papal']);
    setC('north', ['vikings', 'danes', 'goths', 'saxons']);
    setC('celt', ['celts']);
    setC('slav', ['slavs', 'bulgarians', 'varangians']);
    setC('caucasus', ['georgians', 'armenians', 'byzantines']);
    setC('roman', ['romans']);
    setC('steppe', ['mongols', 'huns', 'tatars', 'cumans', 'khitans', 'jurchens', 'magyars']);
    setC('turkic', ['turks', 'saracens', 'berbers', 'numidians']);
    setC('persian', ['persians']);
    setC('africa', ['ethiopians', 'malians']);
    setC('indic', ['indians', 'bengalis', 'dravidians', 'gurjaras']);
    setC('seasia', ['khmer', 'malay', 'burmese', 'vietnamese']);
    setC('han', ['chinese', 'shu', 'wei', 'wu', 'koreans']);
    setC('japan', ['japanese']);
    setC('american', ['aztecs', 'mayans', 'incas', 'muisca', 'tupi', 'mapuche', 'taino']);
    setC('greek', ['athenians', 'spartans', 'syracusans']);
    setC('punic', ['carthaginians']);
    const cul = civ => CUL[civ] || 'west';

    helm9 = function (kind, hy, col, civ, bob) {
        const m = MAPR[cul(civ)]; if (m && m[kind]) kind = m[kind];
        const y = hy + bob;
        switch (kind) {
            case 'galea':
                ctx.fillStyle = '#b9a35a'; ctx.beginPath(); ctx.arc(0, y - 0.5, 5.2, Math.PI, 0); ctx.fill(); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.stroke();
                ctx.fillStyle = '#b9a35a'; ctx.fillRect(-5.2, y - 0.8, 2.2, 5.2); ctx.fillRect(3, y - 0.8, 2.2, 5.2);
                ctx.fillStyle = '#b3231c'; ctx.beginPath(); ctx.moveTo(-5, y - 4); ctx.quadraticCurveTo(0, y - 12.5, 5, y - 4); ctx.lineTo(3, y - 4.4); ctx.quadraticCurveTo(0, y - 9, -3, y - 4.4); ctx.closePath(); ctx.fill(); ctx.stroke(); break;
            case 'steppe':
                ctx.fillStyle = '#6a4a2c'; ctx.beginPath(); ctx.arc(0, y - 1.2, 5.3, Math.PI, 0); ctx.fill(); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.stroke();
                ctx.fillStyle = '#d9cdb0'; ctx.beginPath(); ctx.ellipse(0, y - 1.2, 6.2, 2.1, 0, 0, 6.3); ctx.fill(); ctx.stroke();
                poly9([[-0.6, y - 6], [0.6, y - 6], [1.2, y - 10.5], [-0.6, y - 9.4]], '#6a4a2c', OUT9);
                line9(-5, y - 0.4, -8, y + 3.4, '#6a4a2c', 2); break;
            case 'coif':
                ctx.fillStyle = '#a7b0b9'; ctx.beginPath(); ctx.arc(0, y - 0.2, 5.4, Math.PI * 0.92, Math.PI * 2.08); ctx.fill(); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.stroke();
                ctx.fillStyle = '#a7b0b9'; ctx.fillRect(-5.4, y - 0.4, 2.2, 6); ctx.strokeRect(-5.4, y - 0.4, 2.2, 6);
                ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 0.7; for (let i = -4; i < 4; i += 2) { ctx.beginPath(); ctx.moveTo(i, y - 4.6); ctx.lineTo(i + 1, y - 1.5); ctx.stroke(); } break;
            case 'leather':
                ctx.fillStyle = '#7a5530'; ctx.beginPath(); ctx.arc(0, y - 0.6, 5, Math.PI, 0); ctx.fill(); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.stroke();
                ctx.fillStyle = '#5a3d20'; ctx.fillRect(-5, y - 1.4, 10, 1.3); line9(-5, y - 0.4, -6.5, y + 3.2, '#7a5530', 1.8); line9(5, y - 0.4, 6.5, y + 3.2, '#7a5530', 1.8); break;
            case 'rattan':
                poly9([[-7.5, y - 1], [0, y - 8.5], [7.5, y - 1]], '#c9a85a', OUT9);
                ctx.strokeStyle = 'rgba(80,50,10,0.4)'; ctx.lineWidth = 0.7; for (let i = -5; i < 6; i += 2.5) { ctx.beginPath(); ctx.moveTo(0, y - 8); ctx.lineTo(i, y - 1.2); ctx.stroke(); } break;
            case 'headwrap':
                ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, y - 0.5, 5.2, Math.PI, 0); ctx.fill(); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.stroke();
                ctx.fillStyle = '#efe6cd'; ctx.fillRect(-5.2, y - 2.2, 10.4, 1.6); line9(-5, y - 1.4, -7.5, y + 3, '#efe6cd', 2); break;
            default: return _helm9(kind, hy, col, civ, bob);
        }
    };

    // ------------------------------------------------------------------ new shields
    const _shield9 = drawShield9;
    drawShield9 = function (kind, col, civ) {
        const known = ['kite', 'aztec', 'round', 'buckler', 'pavise'];
        if (known.includes(kind)) return _shield9(kind, col, civ);
        ctx.save(); ctx.translate(-7.2, 0);
        const rim = '#d4af37';
        if (kind === 'kalkan') {
            circ9(0, 0, 5.8, rim, OUT9); circ9(0, 0, 4.8, col, OUT9); circ9(0, 0, 1.9, '#e9e1c4', OUT9); circ9(0, 0, 0.8, rim);
            ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(0, 0, 3.4, 0.2, 2.4); ctx.stroke();
        } else if (kind === 'steppe') {
            circ9(0, 0, 5.6, '#8a6238', OUT9); circ9(0, 0, 3.8, shadeHexColor(col, -8), OUT9); circ9(0, 0, 1.6, '#d9cdb0', OUT9);
            for (let i = 0; i < 6; i++) { const a = i * 1.047; circ9(Math.cos(a) * 4.7, Math.sin(a) * 4.7, 0.7, '#e9e1c4'); }
        } else if (kind === 'dhal') {
            circ9(0, 0, 5.8, '#6e4a28', OUT9); circ9(0, 0, 4.4, col, OUT9);
            for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.78; circ9(Math.cos(a) * 3, Math.sin(a) * 3, 0.9, rim); } circ9(0, 0, 1.4, rim, OUT9);
        } else if (kind === 'rattan') {
            circ9(0, 0, 5.6, '#c9a85a', OUT9); ctx.strokeStyle = 'rgba(90,60,10,0.55)'; ctx.lineWidth = 0.8; ctx.beginPath(); for (let a = 0; a < 6.3; a += 0.9) { ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 5.4, Math.sin(a) * 5.4); } ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 3, 0, 6.3); ctx.stroke(); circ9(0, 0, 1.3, col, OUT9);
        } else if (kind === 'oval') {
            ctx.fillStyle = '#e8dcc0'; ctx.beginPath(); ctx.ellipse(0, 0.5, 4.2, 7.6, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.stroke();
            ctx.fillStyle = col; ctx.fillRect(-1, -7, 2, 15); ctx.fillStyle = '#3a2a1a'; for (let i = -5; i < 6; i += 3.3) { ctx.fillRect(-3, i, 1.6, 1.6); ctx.fillRect(1.6, i + 1, 1.6, 1.6); }
        } else if (kind === 'almond') {
            poly9([[-3.8, -6.6], [3.8, -6.6], [4.2, -1], [0, 8], [-4.2, -1]], col, OUT9); ctx.strokeStyle = rim; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(0, 6.5); ctx.moveTo(-3.4, -2); ctx.lineTo(3.4, -2); ctx.stroke(); circ9(0, -2, 1.3, rim, OUT9);
        } else if (kind === 'heater') {
            poly9([[-4.2, -6], [4.2, -6], [4.2, 0.5], [0, 8], [-4.2, 0.5]], col, OUT9);
            const h = ((civ || '').charCodeAt(0) + (civ || '').length) % 4; ctx.fillStyle = '#e9eef2';
            if (h === 0) { ctx.fillRect(-0.7, -5, 1.4, 10); ctx.fillRect(-3.2, -1.8, 6.4, 1.4); }
            else if (h === 1) { poly9([[-4.2, -1], [0, -5], [4.2, -1], [4.2, 1.2], [0, -2.8], [-4.2, 1.2]], '#e9eef2'); }
            else if (h === 2) { ctx.fillRect(-4.2, -6, 8.4, 2.6); circ9(0, 1, 1.3, '#e9eef2'); }
            else { ctx.strokeStyle = '#e9eef2'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(-3.6, -5); ctx.lineTo(3.6, 2); ctx.moveTo(3.6, -5); ctx.lineTo(-3.6, 2); ctx.stroke(); }
        } else if (kind === 'scutum') {
            ctx.fillStyle = '#b3231c'; ctx.fillRect(-4.2, -7, 8.4, 15); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.strokeRect(-4.2, -7, 8.4, 15);
            ctx.fillStyle = '#e6c04a'; ctx.beginPath(); ctx.arc(0, 0.5, 2.1, 0, 6.3); ctx.fill(); ctx.stroke();
            poly9([[-0.4, -1.2], [-3.6, -4.6], [-3, 0.6]], '#e6c04a'); poly9([[0.4, -1.2], [3.6, -4.6], [3, 0.6]], '#e6c04a'); ctx.fillStyle = '#e6c04a'; ctx.fillRect(-4.2, -7, 8.4, 1); ctx.fillRect(-4.2, 7, 8.4, 1);
        } else if (kind === 'targe') {
            circ9(0, 0, 5.6, '#6e4a28', OUT9); circ9(0, 0, 4.2, '#8a6a3a', OUT9); for (let i = 0; i < 8; i++) { const a = i * 0.785; circ9(Math.cos(a) * 3.2, Math.sin(a) * 3.2, 0.55, '#cbd5e1'); } circ9(0, 0, 1.5, '#cbd5e1', OUT9);
        } else return (ctx.restore(), _shield9('round', col, civ));
        ctx.restore();
    };

    // ------------------------------------------------------------------ new weapons
    const _wpn9 = drawWeapon9;
    drawWeapon9 = function (kind, u, col, t, attacking, swing) {
        const blade = '#e8edf2';
        switch (kind) {
            case 'scimitar': case 'tulwar': {
                const L = kind === 'tulwar' ? 14 : 17; ctx.rotate(-1.2);
                ctx.fillStyle = blade; ctx.beginPath(); ctx.moveTo(0, -0.9); ctx.bezierCurveTo(L * 0.5, -1.2, L * 0.9, -4.4, L + 1, -1.6); ctx.lineTo(L + 1.2, 0.2); ctx.bezierCurveTo(L * 0.85, -1.2, L * 0.5, 1.4, 0, 1); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OUT9; ctx.lineWidth = 0.7; ctx.stroke();
                circ9(-0.5, 0, 1.7, '#d4af37', OUT9); line9(-4.5, 0, -1, 0, '#2a1a10', 2.2); if (kind === 'tulwar') circ9(-5, 0, 1.4, '#d4af37'); return; }
            case 'dao': ctx.rotate(-1.1); ctx.fillStyle = blade; ctx.beginPath(); ctx.moveTo(0, -1.4); ctx.lineTo(11, -1.8); ctx.quadraticCurveTo(16.5, -3.4, 16, 1.4); ctx.lineTo(0, 1.4); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OUT9; ctx.lineWidth = 0.7; ctx.stroke(); ctx.fillStyle = '#c0392b'; ctx.fillRect(-1, -2.4, 1.6, 4.8); line9(-5, 0, -1, 0, '#2a1a10', 2); return;
            case 'jian': ctx.rotate(-1.2); ctx.fillStyle = blade; ctx.fillRect(0, -0.8, 18, 1.6); ctx.strokeStyle = OUT9; ctx.lineWidth = 0.6; ctx.strokeRect(0, -0.8, 18, 1.6); poly9([[18, -0.8], [20, 0], [18, 0.8]], blade, OUT9); ctx.fillStyle = '#d4af37'; ctx.fillRect(-0.6, -2.4, 1.6, 4.8); line9(-4, 0, -0.6, 0, '#c0392b', 2); return;
            case 'naginata': ctx.rotate(-1.15); line9(-6, 0, 17, 0, '#5b3a1b', 1.9); ctx.fillStyle = blade; ctx.beginPath(); ctx.moveTo(16, -1); ctx.quadraticCurveTo(22, -5.5, 27, -2); ctx.quadraticCurveTo(22, -1.5, 16, 1.2); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OUT9; ctx.lineWidth = 0.7; ctx.stroke(); return;
            case 'mace': ctx.rotate(-1.05); line9(-3, 0, 11, 0, '#6b4423', 2.2); circ9(12.5, 0, 3.2, '#9aa3ad', OUT9); for (let i = 0; i < 6; i++) { const a = i * 1.047; poly9([[12.5 + Math.cos(a) * 2.6, Math.sin(a) * 2.6], [12.5 + Math.cos(a) * 5, Math.sin(a) * 5], [12.5 + Math.cos(a + 0.4) * 2.6, Math.sin(a + 0.4) * 2.6]], '#9aa3ad', OUT9); } return;
            case 'pitchfork': ctx.rotate(-1.15); line9(-6, 0, 18, 0, '#7a5530', 2); line9(16, -3, 16, 3, '#aeb7c0', 1.4); [-3, 0, 3].forEach(y => { line9(16, y, 23, y, '#aeb7c0', 1.3); }); return;
            case 'hatchet': ctx.rotate(-1.0); line9(0, 0, 9, 0, '#6b4423', 1.9); poly9([[6.6, -0.8], [9.6, -4], [10.6, 2.6], [6.6, 0.8]], '#cfd6dd', OUT9); return;
            case 'seax': ctx.rotate(-1.15); ctx.fillStyle = blade; ctx.beginPath(); ctx.moveTo(0, -1.4); ctx.lineTo(10, -1.4); ctx.lineTo(13, 0.6); ctx.lineTo(0, 1.4); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OUT9; ctx.lineWidth = 0.7; ctx.stroke(); line9(-4, 0, 0, 0, '#5b3a1b', 2.4); return;
            case 'kris': ctx.rotate(-1.15); ctx.strokeStyle = '#dfe5ea'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, 0); for (let i = 1; i <= 6; i++) ctx.lineTo(i * 2, (i % 2 ? -1.5 : 1.5)); ctx.stroke(); line9(-4, 0, 0, 0, '#5b3a1b', 2.4); return;
            case 'shotel': ctx.rotate(-1.2); ctx.strokeStyle = '#dfe5ea'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(14, -1, 12, -9); ctx.stroke(); line9(-4, 0, 0, 0, '#5b3a1b', 2.2); return;
            case 'chakram': { ctx.rotate(-0.4); const sp = attacking ? t * 22 : 0; ctx.save(); ctx.translate(8, -1); ctx.rotate(sp); ctx.strokeStyle = '#cfd6dd'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(0, 0, 4.2, 0, 6.3); ctx.stroke(); ctx.strokeStyle = OUT9; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.arc(0, 0, 5.1, 0, 6.3); ctx.stroke(); for (let i = 0; i < 8; i++) { const a = i * 0.785; line9(Math.cos(a) * 4.2, Math.sin(a) * 4.2, Math.cos(a) * 6, Math.sin(a) * 6, '#cfd6dd', 1); } ctx.restore(); return; }
            case 'walkstick': ctx.rotate(-1.35); line9(-8, 0, 20, 0, '#7a5530', 1.9); ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 1; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(14 + i * 2, 0, 1.6, 0, 6.3); ctx.stroke(); } line9(19, 0, 22, -3, '#22a65a', 1.6); line9(19, 0, 23, -1, '#d63a3a', 1.6); line9(19, 0, 22, 2, '#f2c94c', 1.6); return;
            case 'recurve': {
                ctx.rotate(-0.15); ctx.strokeStyle = '#7a4a22'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(6, 0, 10.5, -1.15, 1.15); ctx.stroke();
                const ex = 6 + Math.cos(1.15) * 10.5, ey = Math.sin(1.15) * 10.5; ctx.beginPath(); ctx.moveTo(ex, -ey); ctx.quadraticCurveTo(ex + 2.5, -ey - 0.5, ex + 3.6, -ey - 2.4); ctx.moveTo(ex, ey); ctx.quadraticCurveTo(ex + 2.5, ey + 0.5, ex + 3.6, ey + 2.4); ctx.stroke();
                const pull = attacking ? 5 : 0.5; ctx.strokeStyle = '#e8e0c8'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(ex + 3.6, -ey - 2.4); ctx.lineTo(ex - pull, 0); ctx.lineTo(ex + 3.6, ey + 2.4); ctx.stroke();
                line9(ex - pull, 0, 16.5, 0, '#e0d3a8', 1.1); poly9([[16.5, -1.2], [19, 0], [16.5, 1.2]], '#cfd6dd', OUT9); return; }
        }
        return _wpn9(kind, u, col, t, attacking, swing);
    };

    // ------------------------------------------------------------------ kits: [militia variants], spear, arch, skirm per culture
    const W = (...a) => a;
    const KIT = {
        west:     { body: '#9aa4ae', cloth: 'tabard', helm: W('nasal', 'coif'), shield: 'heater', mil: W('sword', 'axe', 'mace'), h2: 'sallet', spear: { body: '#7a6a44', helm: 'cap', shield: 'round' }, arch: { body: '#6b7a45', helm: 'coif', wpn: 'longbow' }, skirm: { helm: 'hood' } },
        iberia:   { body: '#8f969e', cloth: 'tabard', helm: W('kettle', 'morion'), shield: 'heater', mil: W('sword', 'mace'), h2: 'morion', spear: { body: '#7a6a44', helm: 'kettle', shield: 'round' }, arch: { body: '#8a6a44', helm: 'morion', wpn: 'crossbow' }, skirm: { helm: 'hood' } },
        italy:    { body: '#b24a3a', cloth: 'tabard', helm: W('sallet', 'kettle'), shield: 'pavise', mil: W('sword', 'mace'), h2: 'sallet', spear: { body: '#6a7a8a', helm: 'sallet', shield: 'pavise' }, arch: { body: '#2f5a8a', helm: 'sallet', wpn: 'crossbow' }, skirm: { helm: 'hood' } },
        north:    { body: '#8b7a60', cloth: 'half', helm: W('cone', 'huskhelm'), shield: 'round', mil: W('axe', 'seax', 'spear'), h2: 'cone', spear: { body: '#7a6a44', helm: 'huskhelm', shield: 'round' }, arch: { body: '#5a6a3a', helm: 'hood', wpn: 'longbow' }, skirm: { helm: 'hood' } },
        celt:     { body: null, cloth: 'kilt', helm: W('woad', 'leather'), shield: 'targe', mil: W('claymore', 'axe', 'club'), h2: 'woad', spear: { body: null, cloth: 'kilt', helm: 'woad', shield: 'targe' }, arch: { body: '#4d6a30', helm: 'hood', wpn: 'longbow' }, skirm: { helm: 'woad' } },
        slav:     { body: '#8b8f96', cloth: 'half', helm: W('cone', 'kettle'), shield: 'almond', mil: W('axe', 'sword', 'mace'), h2: 'cone', spear: { body: '#7a6a44', helm: 'cone', shield: 'almond' }, arch: { body: '#7a5a3a', helm: 'fur', wpn: 'longbow' }, skirm: { helm: 'fur' } },
        caucasus: { body: '#8a7a9a', cloth: 'half', helm: W('cone', 'crest'), shield: 'round', mil: W('sword', 'mace'), h2: 'cone', spear: { body: '#7a6a44', helm: 'cone', shield: 'round' }, arch: { body: '#8a5a3a', helm: 'fur', wpn: 'recurve' }, skirm: { helm: 'fur' } },
        roman:    { body: '#a8402e', cloth: 'tabard', helm: W('galea'), shield: 'scutum', mil: W('sword'), h2: 'galea', spear: { body: '#a8402e', helm: 'galea', shield: 'scutum' }, arch: { body: '#8a6a44', helm: 'galea', wpn: 'crossbow' }, skirm: { helm: 'hood' } },
        steppe:   { body: '#7a5a3a', cloth: 'fur', helm: W('steppe', 'fur'), shield: 'steppe', mil: W('scimitar', 'mace', 'axe'), h2: 'steppe', spear: { body: '#7a5a3a', cloth: 'fur', helm: 'steppe', shield: 'steppe' }, arch: { body: '#7a5a3a', cloth: 'fur', helm: 'steppe', wpn: 'recurve' }, skirm: { cloth: 'fur', helm: 'steppe' } },
        turkic:   { body: '#3f6a7a', cloth: 'half', helm: W('turban'), shield: 'kalkan', mil: W('scimitar', 'mace', 'axe'), h2: 'turban', spear: { body: '#6a5a3a', helm: 'turban', shield: 'kalkan' }, arch: { body: '#6a4a8a', helm: 'turban', wpn: 'recurve' }, skirm: { helm: 'turban' } },
        persian:  { body: '#6a3a7a', cloth: 'half', helm: W('persian'), shield: 'kalkan', mil: W('scimitar', 'mace'), h2: 'persian', spear: { body: '#6a5a3a', helm: 'persian', shield: 'kalkan' }, arch: { body: '#2a7a7a', helm: 'persian', wpn: 'recurve' }, skirm: { helm: 'persian' } },
        africa:   { body: null, cloth: 'loin', helm: W('band', 'cap'), shield: 'oval', mil: W('spear', 'shotel', 'club'), h2: 'band', spear: { body: null, cloth: 'loin', helm: 'band', shield: 'oval' }, arch: { body: null, cloth: 'loin', helm: 'band', wpn: 'recurve' }, skirm: { body: null, cloth: 'loin', helm: 'band' } },
        indic:    { body: '#b8502a', cloth: 'half', helm: W('turban'), shield: 'dhal', mil: W('tulwar', 'mace', 'spear'), h2: 'turban', spear: { body: '#8a5a2a', helm: 'turban', shield: 'dhal' }, arch: { body: '#2a6a5a', helm: 'turban', wpn: 'recurve' }, skirm: { helm: 'turban' } },
        seasia:   { body: null, cloth: 'loin', helm: W('band', 'headwrap'), shield: 'rattan', mil: W('kris', 'spear', 'club'), h2: 'band', spear: { body: null, cloth: 'loin', helm: 'band', shield: 'rattan' }, arch: { body: null, cloth: 'loin', helm: 'band', wpn: 'longbow' }, skirm: { body: null, cloth: 'loin', helm: 'band' } },
        han:      { body: '#7d2a22', cloth: 'robe', helm: W('chinhat', 'rattan'), shield: 'rattan', mil: W('dao', 'jian', 'spear'), h2: 'chinhat', spear: { body: '#2f5a3a', cloth: 'robe', helm: 'rattan', shield: 'rattan' }, arch: { body: '#2a4a7a', cloth: 'robe', helm: 'chinhat', wpn: 'recurve' }, skirm: { cloth: 'robe', helm: 'rattan' } },
        japan:    { body: '#7a2e2e', cloth: 'half', helm: W('kabuto'), shield: null, mil: W('katana', 'naginata'), h2: 'kabuto', spear: { body: '#4a5a7a', helm: 'kabuto', shield: null, wpn: 'naginata' }, arch: { body: '#3a5a4a', helm: 'kabuto', wpn: 'recurve' }, skirm: { helm: 'kabuto' } },
        american: { body: null, cloth: 'loin', helm: W('band', 'plume'), shield: 'buckler', mil: W('macuahuitl', 'club', 'hatchet'), h2: 'plume', spear: { body: null, cloth: 'loin', helm: 'band', shield: 'buckler' }, arch: { body: null, cloth: 'loin', helm: 'plume', wpn: 'longbow' }, skirm: { body: null, cloth: 'loin', helm: 'band' } }
    };
    KIT.greek = { body: '#b08a4a', cloth: 'half', helm: W('corinthian', 'attic'), shield: 'hoplon', mil: W('xiphos', 'sword'), h2: 'corinthian', spear: { body: '#b08a4a', helm: 'corinthian', shield: 'hoplon', wpn: 'dory' }, arch: { body: '#8a6a44', helm: 'petasos', wpn: 'recurve' }, skirm: { helm: 'petasos' } };
    KIT.punic = { body: '#d8cdb0', cloth: 'half', helm: W('punic', 'leather'), shield: 'round', mil: W('sword', 'xiphos'), h2: 'punic', spear: { body: '#cfc2a0', helm: 'punic', shield: 'round', wpn: 'dory' }, arch: { body: '#8a6a44', helm: 'headwrap', wpn: 'recurve' }, skirm: { helm: 'headwrap' } };
    // per civ tweaks to colours / shields / helms
    const OVR = {
        franks: { body: '#9aa4ae' }, britons: { body: '#7a8a5a', cloth: 'half', helm: W('coif', 'kettle'), shield: 'heater' }, burgundians: { body: '#8a2a2a' }, sicilians: { body: '#a8453a', helm: W('sallet', 'nasal') },
        poles: { body: '#8a8f96', helm: W('kettle', 'cone'), shield: 'almond' }, bohemians: { body: '#6a7a6a', helm: W('kettle'), shield: 'pavise' }, lithuanians: { body: '#6a4a3a', helm: W('cone', 'kettle'), shield: 'almond' },
        teutons: { body: '#c0c8d0', helm: W('greathelm'), shield: 'heater', h2: 'greathelm' }, goths: { body: '#7a6a50', helm: W('huskhelm', 'cone') }, saxons: { body: '#9a8a6a', helm: W('cap', 'coif'), mil: W('seax', 'spear', 'axe') },
        danes: { body: '#7a7a82', mil: W('axe', 'sword', 'spear') }, vikings: { body: '#8a7a60' }, varangians: { body: '#8a8a92', helm: W('cone'), mil: W('axe', 'sword') }, bulgarians: { body: '#7a5a3a', helm: W('cone', 'fur') }, slavs: { body: '#8a6a4a' },
        georgians: { body: '#8a6a8a', helm: W('cone'), shield: 'round' }, armenians: { body: '#8a4a3a', helm: W('cone', 'fur') }, byzantines: { body: '#7a4a8a', helm: W('crest', 'cone'), shield: 'round' },
        magyars: { body: '#7a3a3a', mil: W('scimitar', 'axe') }, mongols: { body: '#3f5a8a' }, huns: { body: '#6a5645' }, tatars: { body: '#8a5a3a', mil: W('scimitar', 'mace', 'axe') }, cumans: { body: '#6a6a3a' }, khitans: { body: '#5a4a8a' }, jurchens: { body: '#4a5a4a' },
        turks: { body: '#2a5a8a', helm: W('turban') }, saracens: { body: '#2a7a5a', helm: W('turban') }, berbers: { body: '#8a6a3a', helm: W('turban', 'headwrap') }, numidians: { body: '#b8884a', helm: W('headwrap') },
        ethiopians: { mil: W('shotel', 'spear', 'club') }, malians: { mil: W('spear', 'club', 'axe'), helm: W('cap', 'band') },
        chinese: { body: '#8a2a22' }, shu: { body: '#2f6a3a' }, wei: { body: '#2a4a8a' }, wu: { body: '#a82a22' }, koreans: { body: '#2a4f8a', shield: 'round' },
        khmer: { helm: W('band', 'headwrap'), mil: W('spear', 'club', 'kris') }, malay: { mil: W('kris', 'spear') }, burmese: { helm: W('headwrap', 'band') }, vietnamese: { helm: W('rattan', 'chinhat'), shield: 'rattan', mil: W('spear', 'dao', 'club') },
        aztecs: { shield: 'aztec', helm: W('jaguar', 'eagle', 'band') }, mayans: { helm: W('plume', 'band') }, incas: { helm: W('band') }, muisca: { helm: W('band', 'plume') }, tupi: { helm: W('plume'), shield: null }, mapuche: { helm: W('band'), shield: null, mil: W('club', 'hatchet') },
        athenians: { body: '#c9b27a', helm: W('attic', 'corinthian') }, spartans: { body: '#a0302a', helm: W('corinthian'), h2: 'corinthian' }, syracusans: { body: '#b5864a', helm: W('corinthian', 'attic') }, carthaginians: { body: '#7a3a8a' },
        indians: { body: '#b8502a' }, bengalis: { body: '#2a6a5a' }, dravidians: { body: '#a85a2a' }, gurjaras: { body: '#7a3a6a' }
    };
    const hash = u => ((u.id * 2654435761) >>> 0);
    const pick = (a, h, salt) => a[(((h >>> (salt || 0)) % a.length) + a.length) % a.length];
    function tierOf(fac, list) { let t = 0; try { list.forEach((k, i) => { if (fac.upgrades && fac.upgrades[k]) t = i + 1; }); } catch (e) { } return t; }

    function look(u, civ) {
        const type = u.type; if (!['militia', 'spearman', 'archer', 'skirmisher'].includes(type)) return null;
        const c = cul(civ), K = KIT[c], O = OVR[civ] || {}, fac = factions[u.owner] || {}, h = hash(u);
        const body = O.body !== undefined ? O.body : K.body, cloth = O.cloth || K.cloth;
        const helms = O.helm || K.helm, shield = O.shield !== undefined ? O.shield : K.shield, mil = O.mil || K.mil;
        if (type === 'militia') {
            const tier = tierOf(fac, ['man_at_arms', 'long_swordsman', 'two_handed_swordsman', 'champion']);
            const wpn = pick(mil, h, 3);
            if (tier === 0) { // raw levy: leather cap, no shield, whatever tool is to hand
                const levy = c === 'north' || c === 'celt' || c === 'steppe' || c === 'american' || c === 'seasia' || c === 'africa';
                const w0 = (levy ? wpn : pick(W(wpn, 'sword', 'hatchet'), h, 5));
                return { body: body ? shadeHexColor(body, -22) : null, cloth: cloth === 'tabard' ? 'half' : cloth, helm: (body === null || c === 'steppe' || c === 'japan') ? pick(helms, h, 1) : 'leather', shield: (c === 'celt' || c === 'american' || c === 'africa' || c === 'seasia') ? shield : null, wpn: w0 };
            }
            if (tier === 1) return { body, cloth, helm: pick(helms, h, 1), shield, wpn: c === 'west' || c === 'iberia' || c === 'italy' || c === 'roman' ? 'sword' : wpn };
            if (tier === 2) return { body, cloth, helm: K.h2 || pick(helms, h, 1), shield, wpn };
            if (tier === 3) return { body, cloth, helm: K.h2 || pick(helms, h, 1), shield: null, wpn: c === 'japan' ? 'katana' : (c === 'han' ? 'dao' : (c === 'steppe' || c === 'turkic' || c === 'persian' || c === 'indic') ? 'scimitar' : (c === 'american' || c === 'africa' || c === 'seasia') ? wpn : 'claymore') };
            return { body: body ? shadeHexColor(body, 18) : null, cloth, helm: c === 'west' || c === 'iberia' || c === 'italy' ? 'crest' : (K.h2 || helms[0]), shield: null, wpn: c === 'japan' ? 'katana' : (c === 'han' ? 'dao' : (c === 'steppe' || c === 'turkic' || c === 'persian' || c === 'indic') ? 'scimitar' : (c === 'american' || c === 'africa' || c === 'seasia') ? wpn : 'claymore') };
        }
        if (type === 'spearman') {
            const S = K.spear; const tier = tierOf(fac, ['pikeman', 'halberdier']);
            return { body: S.body === undefined ? body : (O.body ? O.body : S.body), cloth: S.cloth || 'half', helm: O.spearHelm || S.helm, shield: tier >= 2 ? null : (O.shield !== undefined && c !== 'west' ? S.shield : S.shield), wpn: S.wpn || (tier === 1 ? 'pike' : (tier === 2 ? 'bill' : 'spear')) };
        }
        if (type === 'archer') {
            const A = K.arch; return { body: A.body === undefined ? body : A.body, cloth: A.cloth || 'half', helm: A.helm, shield: null, wpn: A.wpn };
        }
        const S2 = K.skirm; return { body: S2.body === undefined ? '#5d7a3a' : S2.body, cloth: S2.cloth || 'half', helm: S2.helm || 'hood', shield: c === 'steppe' || c === 'turkic' || c === 'persian' || c === 'indic' ? 'buckler' : 'buckler', wpn: 'javelin' };
    }

    Object.keys(CIV_HELM).forEach(k => delete CIV_HELM[k]);
    const _foot9 = drawFoot9;
    drawFoot9 = function (u, def, fac, col, civ, ...rest) {
        const L = look(u, civ);
        if (!L) return _foot9(u, def, fac, col, civ, ...rest);
        const orig = SOLDIER[u.type]; SOLDIER[u.type] = L;
        try { return _foot9(u, def, fac, col, civ, ...rest); } finally { SOLDIER[u.type] = orig; }
    };

    // jewellery + necklace for the Eagle Scout (walking scout)
    const _foot9b = drawFoot9;
    drawFoot9 = function (u, def, fac, col, civ, ...rest) {
        _foot9b(u, def, fac, col, civ, ...rest);
        if (u.type === 'eagle_scout') {
            ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0, -5.2, 4.2, 0.3, Math.PI - 0.3); ctx.stroke();
            [-3, 0, 3].forEach(x => circ9(x * 0.9, -2.2 + Math.abs(x) * -0.2, 0.9, ['#22a65a', '#d63a3a', '#2a7fd0'][x / 3 + 1], OUT9));
            ctx.fillStyle = '#d4af37'; ctx.fillRect(5.2, 1.4, 3.4, 1.3); ctx.fillRect(-7.4, -1.8, 2.6, 1.3);
        }
    };
    window.LOOK29 = look; window.CUL29 = cul; window.MAPHELM29 = (k, civ) => { const m = MAPR[cul(civ)]; return (m && m[k]) || k; };
    console.log('v29 looks ok');
})();
