// ======================================================================
// v24.0 — UNIT ART: every land figure redrawn. New villagers (they work with real tools),
//         monks, foot soldiers and horsemen with shaded armour, two-joint legs, boots, faces,
//         beards, quivers, trails. Every unit gets a relief-shading pass when it is baked.
// ======================================================================
const OU24 = '#17100b';
const sh24 = (c, n) => shadeHexColor(c, n);
function gfill24(pts, c) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; pts.forEach(p => { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
    const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, sh24(c, 26)); g.addColorStop(0.5, c); g.addColorStop(1, sh24(c, -30)); return g;
}
function pg24(pts, c, noOut) {
    ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
    ctx.fillStyle = typeof c === 'string' ? gfill24(pts, c) : c; ctx.fill(); if (!noOut) { ctx.strokeStyle = OU24; ctx.lineWidth = 0.9; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function limb24(ax, ay, bx, by, w, c) {
    ctx.lineCap = 'round'; ctx.strokeStyle = OU24; ctx.lineWidth = w + 1.5; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    ctx.strokeStyle = sh24(c, 34); ctx.globalAlpha = 0.55; ctx.lineWidth = Math.max(0.5, w * 0.32); ctx.beginPath(); ctx.moveTo(ax - 0.35, ay - 0.45); ctx.lineTo(bx - 0.35, by - 0.45); ctx.stroke(); ctx.globalAlpha = 1;
}
const disc24 = (x, y, r, c, out) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.3); ctx.fillStyle = typeof c === 'string' ? c : c; ctx.fill(); if (out !== false) { ctx.strokeStyle = OU24; ctx.lineWidth = 0.9; ctx.stroke(); } };
const HAIR24 = { vikings: '#c9a24a', teutons: '#b8873a', goths: '#a8782e', celts: '#b5541f', britons: '#7a4a22', franks: '#5a3a1c', slavs: '#8a6a3a', mongols: '#15110e', huns: '#1b1511', chinese: '#0f0c0a', japanese: '#0f0c0a', koreans: '#0f0c0a', turks: '#1c1410', persians: '#1c1410', saracens: '#1a120d', aztecs: '#0d0a08', mayans: '#0d0a08', incas: '#0d0a08', byzantines: '#3d2a1a', spanish: '#2a1a10', italians: '#2a1a10', magyars: '#3a2a1a' };
const BEARD24 = new Set(['vikings', 'teutons', 'goths', 'celts', 'britons', 'slavs', 'turks', 'persians', 'saracens', 'byzantines', 'magyars', 'franks', 'spanish']);
function head24(u, civ, sk, y, helmKind, col, opts) {
    const o = opts || {}, hair = HAIR24[civ] || '#4a2f1a';
    // neck
    ctx.fillStyle = sh24(sk, -22); ctx.fillRect(-1.6, y + 2.6, 3.2, 3);
    // back hair
    if (!o.noHair) { ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(-0.6, y - 0.3, 4.9, Math.PI * 0.62, Math.PI * 1.9); ctx.fill(); }
    // face with a little shading
    const g = ctx.createRadialGradient(-1, y - 1.5, 0.5, 0, y, 5); g.addColorStop(0, sh24(sk, 18)); g.addColorStop(1, sh24(sk, -18));
    ctx.beginPath(); ctx.arc(0.4, y, 4.3, 0, 6.3); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OU24; ctx.lineWidth = 0.9; ctx.stroke();
    // nose, brow, eye, mouth
    ctx.fillStyle = sh24(sk, -16); ctx.beginPath(); ctx.moveTo(4.4, y + 0.3); ctx.lineTo(5.9, y + 2.0); ctx.lineTo(4.2, y + 2.3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(2.2, y - 0.3, 1.8, 1.5); ctx.fillStyle = OU24; ctx.fillRect(3.1, y - 0.2, 1, 1.3);
    ctx.fillStyle = hair; ctx.fillRect(1.8, y - 1.6, 2.9, 0.8);
    ctx.fillStyle = sh24(sk, -34); ctx.fillRect(3, y + 3.0, 1.8, 0.5);
    if (!o.noBeard && BEARD24.has(civ) && (u.id % 3 !== 0 || civ === 'vikings' || civ === 'teutons')) {
        ctx.fillStyle = hair; ctx.beginPath(); ctx.moveTo(-1.6, y + 1.4); ctx.quadraticCurveTo(0.6, y + 7.2 + (civ === 'vikings' ? 2 : 0), 4.5, y + 2); ctx.lineTo(4.7, y + 0.6); ctx.quadraticCurveTo(2, y + 3.8, -1.5, y + 0.6); ctx.closePath(); ctx.fill();
    } else if (!o.noBeard && (civ === 'mongols' || civ === 'huns' || civ === 'chinese' || civ === 'japanese') && u.id % 2) { ctx.strokeStyle = hair; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(3.6, y + 2.2); ctx.quadraticCurveTo(3.2, y + 4.4, 2.2, y + 5.6); ctx.stroke(); }
    if (helmKind) helm9(helmKind, y - 0.5, col, civ, 0);
}
// emblem on a tabard, chosen by the civ's architecture
function emblem24(sym, c, x, y) {
    ctx.fillStyle = c; ctx.strokeStyle = 'rgba(20,12,6,0.55)'; ctx.lineWidth = 0.5;
    if (sym === 'crescent') { ctx.beginPath(); ctx.arc(x, y, 2.5, 0.6, 5.7); ctx.arc(x + 1, y, 2, 5.4, 0.9, true); ctx.fill(); }
    else if (sym === 'star' || sym === 'sun') { for (let i = 0; i < 8; i++) { const a = i * 0.785; ctx.fillRect(x + Math.cos(a) * 1.4 - 0.4, y + Math.sin(a) * 1.4 - 0.4, 0.8, 0.8); } disc24(x, y, 1.2, c, false); }
    else { ctx.fillRect(x - 0.7, y - 3, 1.4, 6.4); ctx.fillRect(x - 2.2, y - 1.2, 4.4, 1.3); }
}
// ---- foot soldier -------------------------------------------------------------------
function paintFoot24(u, def, fac, col, civ, moving, ph, bob, swing, attacking, t) {
    const s = SOLDIER[u.type] || { body: '#8a8f96', cloth: 'half', helm: 'nasal', shield: null, wpn: 'sword' };
    const S = CIV19[civ] || CIV19.franks, sk = skin9(civ); let helm = s.helm;
    if (GENERIC.has(u.type) && CIV_HELM[civ]) helm = CIV_HELM[civ];
    const bare = s.body === null, bow = s.wpn === 'longbow' || s.wpn === 'crossbow' || s.wpn === 'chukonu' || s.wpn === 'javelin', big = ['bill', 'daneaxe', 'twoaxe', 'claymore', 'pike'].includes(s.wpn);
    const la = moving ? Math.sin(ph) * 0.62 : 0, lunge = attacking ? Math.max(0, swing) * 1.4 : 0, bb = bob * 0.25;
    const legC = s.cloth === 'robe' ? sh24(s.body, -30) : (bare || s.cloth === 'fur' || s.cloth === 'kilt' || s.cloth === 'loin' ? sk : (s.cloth === 'tabard' ? '#7d868f' : sh24(s.body === '#7a5634' || s.body === '#8a6a44' ? '#6a5036' : '#5f5444', 0)));
    const boot = bare ? '#6b4a2a' : '#2b1d12';
    // cape behind
    if (s.cloth === 'cloak') { const fl = moving ? Math.sin(ph + 1) * 1.5 : Math.sin(t * 2 + u.id) * 0.5; pg24([[-4, -6], [-9.5 - fl, 8 + bb * 0.3], [-1.5, 10], [0, -3]], col); ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(-6, -2); ctx.lineTo(-6.5 - fl * 0.6, 8); ctx.stroke(); }
    // quiver on the back
    if (bow && s.wpn !== 'javelin') { ctx.save(); ctx.translate(-5, -2.5 + bb); ctx.rotate(-0.35); pg24([[-1.6, -4], [1.6, -4], [1.3, 5], [-1.3, 5]], '#6a4a2a'); ctx.restore(); for (let i = 0; i < 3; i++) { ctx.strokeStyle = i % 2 ? '#e8e0c8' : sh24(col, 10); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-6.4 + i * 1.2, -7.2 + bb); ctx.lineTo(-6.8 + i * 1.2, -4.6 + bb); ctx.stroke(); } }
    // legs: two joints, far leg first
    const leg = (hx, a, far) => {
        const ka = a, kx = hx + Math.sin(ka) * 3.9, ky = 4.2 + Math.cos(ka) * 3.9, fa = a * 0.35 - (a < 0 ? 0.55 * -a : 0), fx = kx + Math.sin(fa) * 3.9, fy = ky + Math.cos(fa) * 3.9;
        const lc = far ? sh24(legC, -16) : legC; limb24(hx, 4.2, kx, ky, 3.5, lc); limb24(kx, ky, fx, fy, 3.1, lc);
        ctx.fillStyle = far ? sh24(boot, -8) : boot; ctx.beginPath(); ctx.moveTo(fx - 1.8, fy - 1.2); ctx.lineTo(fx + 3.6, fy + 0.4); ctx.lineTo(fx + 3.4, fy + 1.9); ctx.lineTo(fx - 2, fy + 1.9); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OU24; ctx.lineWidth = 0.8; ctx.stroke();
        if (!bare && s.body && s.cloth !== 'robe' && ['#8b95a0', '#b7c0c9', '#9aa4ae', '#a9b2bc'].includes(s.body)) { ctx.fillStyle = 'rgba(210,218,226,0.55)'; ctx.fillRect(kx - 1.5, ky - 0.6, 3, 1.6); }   // knee cop
    };
    leg(-2.2, -la, true); leg(2.0, la, false);
    ctx.save(); ctx.translate(lunge * 0.5, bb);
    // torso
    const tc = s.body || sk;
    if (s.cloth === 'robe') { pg24([[-7.8, 8.4], [-5.8, -5.4], [5.6, -5.4], [7.8, 8.4 + (moving ? Math.sin(ph) * 0.6 : 0)]], s.body === '#1f4d7a' ? col : s.body); ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 0.7; [-3, 0, 3].forEach(x => { ctx.beginPath(); ctx.moveTo(x, -2); ctx.lineTo(x * 1.35, 8); ctx.stroke(); }); }
    else pg24([[-6.8, 5.6], [-5.3, 0.5], [-6, -5.2], [6, -5.2], [5.3, 0.5], [6.8, 5.6]], tc);
    if (!bare && s.cloth !== 'robe') { // mail rings / plates
        ctx.strokeStyle = 'rgba(0,0,0,0.20)'; ctx.lineWidth = 0.7; ctx.beginPath(); for (let y = -3.2; y < 5; y += 2.2) { ctx.moveTo(-5.2, y); ctx.lineTo(5.2, y); } ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.12)'; for (let y = -4; y < 5; y += 2.2) for (let x = -4.6 + (y % 4 ? 1 : 0); x < 5; x += 2.2) ctx.fillRect(x, y, 0.7, 0.7);
    }
    if (bare) { ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, 3); ctx.moveTo(-3.6, -1); ctx.quadraticCurveTo(-1.5, 0.5, 0, -0.4); ctx.moveTo(3.6, -1); ctx.quadraticCurveTo(1.5, 0.5, 0, -0.4); ctx.stroke(); }
    if (s.cloth === 'tabard') { pg24([[-4.6, 7.2], [-4, -5], [4, -5], [4.6, 7.2], [0, 8.6]], col); ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-3.6, -4.2); ctx.lineTo(-4.2, 7); ctx.moveTo(3.6, -4.2); ctx.lineTo(4.2, 7); ctx.stroke(); emblem24(S.sym, '#f1ead6', 0.2, 0.8); }
    if (s.cloth === 'half') { pg24([[-6.2, 1], [6.2, 1], [6.9, 6.2], [-6.9, 6.2]], sh24(col, -6)); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-6.4, 1, 12.8, 0.9); }
    if (s.cloth === 'loin') { pg24([[-5.4, 3.2], [5.4, 3.2], [4.6, 9.6], [-4.6, 9.6]], col); ctx.fillStyle = '#e8d089'; ctx.fillRect(-5.4, 3.2, 10.8, 1.2); ctx.fillStyle = '#2d6d4a'; ctx.fillRect(-5, -5, 3, 5.5); ctx.fillStyle = '#d9a21b'; ctx.fillRect(-5, -5, 3, 1); }
    if (s.cloth === 'fur') { ctx.fillStyle = '#6b4a2b'; ctx.beginPath(); ctx.moveTo(-6.4, 2.4); ctx.lineTo(6.4, 2.4); for (let x = 6.2; x > -6.4; x -= 2.1) { ctx.lineTo(x, 8.6 + ((x * 7) % 2)); ctx.lineTo(x - 1, 6.6); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#8a6238'; ctx.beginPath(); ctx.ellipse(-4.2, -4.4, 4.2, 2.2, -0.35, 0, 6.3); ctx.fill(); ctx.stroke(); }
    if (s.cloth === 'kilt') { pg24([[-5.8, 2.4], [5.8, 2.4], [6.6, 8.4], [-6.6, 8.4]], '#2f6b3a'); ctx.fillStyle = 'rgba(200,50,40,0.85)'; for (let i = -4.6; i < 5.6; i += 3.2) ctx.fillRect(i, 2.4, 1, 6); ctx.fillRect(-6.2, 5.2, 12.4, 1); ctx.strokeStyle = '#2f6bd1'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-3.8, -3.8); ctx.lineTo(0, -0.6); ctx.lineTo(-3.2, 1.4); ctx.moveTo(3.8, -3.8); ctx.lineTo(0.8, -0.8); ctx.stroke(); }
    // belt with buckle
    if (s.cloth !== 'fur' && s.cloth !== 'kilt') { ctx.fillStyle = '#3a2615'; ctx.fillRect(-5.8, 1.6, 11.6, 1.7); ctx.fillStyle = '#d6b24a'; ctx.fillRect(-0.9, 1.5, 1.9, 1.9); }
    // team-coloured shoulder pad / sash
    pg24([[-8, -4.8], [-3.6, -6.1], [-3.2, -2.6], [-7.8, -2.4]], col); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(-7.6, -4.6, 4, 0.8);
    // off arm (shield side)
    limb24(-5.2, -4, -7.2, 0, 2.7, s.body || sk); disc24(-7.4, 0.8, 1.5, sk);
    // head
    head24(u, civ, sk, -10, helm, col);
    // weapon arm
    const aw = attacking ? swing * 0.75 : (moving ? Math.sin(ph + 1.6) * 0.2 : 0);
    ctx.save();
    if (s.shield) drawShield9(s.shield, col, civ);
    const sx = 5.2, sy = -3.6, hx = 7.4 + (bow ? 2.6 : 0), hy = bow ? -2.2 : 0.8;
    limb24(sx, sy, hx - 1, hy - 1.2, 2.9, s.body || sk); disc24(hx, hy, 1.7, sk);
    ctx.translate(hx, hy); ctx.rotate(aw);
    if (attacking && swing > 0.2 && !bow) { ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = big ? 4 : 2.5; ctx.beginPath(); ctx.arc(-1, 0, (big ? 19 : 13), -1.9, -0.35); ctx.stroke(); ctx.restore(); }
    drawWeapon9(s.wpn, u, col, t, attacking, swing);
    ctx.restore();
    ctx.restore();
}
// ---- monk ------------------------------------------------------------------------------
function paintMonk24(u, def, fac, col, civ, moving, ph, bob, swing, attacking, t) {
    const S = CIV19[civ] || CIV19.franks, sk = skin9(civ), fam = S.fam, bb = bob * 0.25, sw = moving ? Math.sin(ph) * 0.9 : 0;
    const robeC = (fam === 'pagoda' || fam === 'burma' || fam === 'japan' || fam === 'malay') ? '#d98a1e' : (fam === 'dome' || fam === 'arab' || fam === 'persian') ? '#ece6d4' : (fam === 'meso' || fam === 'maya' || fam === 'inca') ? '#e8dfc6' : (fam === 'indian' || fam === 'bengal') ? '#e9a13a' : '#6b4a2e';
    const hooded = !(fam === 'dome' || fam === 'arab' || fam === 'persian' || fam === 'pagoda' || fam === 'burma' || fam === 'japan');
    ctx.save(); ctx.translate(0, bb);
    pg24([[-7.4, 9.6 + sw * 0.5], [-5.2, -5], [5.2, -5], [7.4, 9.6 - sw * 0.5], [0, 10.4]], robeC);
    ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 0.7; [-3.5, -1, 1.8, 4].forEach(x => { ctx.beginPath(); ctx.moveTo(x * 0.6, -2); ctx.lineTo(x * 1.4, 9.4); ctx.stroke(); });
    ctx.fillStyle = col; ctx.fillRect(-5.8, 1.2, 11.6, 1.8); ctx.fillStyle = '#d6b24a'; ctx.fillRect(-0.8, 1.1, 1.6, 2);
    pg24([[-5, -5.4], [5, -5.4], [3.6, -3], [-3.6, -3]], sh24(robeC, hooded ? -22 : 10), true);   // collar / scarf
    ctx.fillStyle = '#2b1d12'; ctx.fillRect(-3.6, 9.8, 3, 1.8); ctx.fillRect(1, 9.8 - sw * 0.2, 3, 1.8);
    limb24(-4.6, -4, -6.4, 1.4, 3, robeC); disc24(-6.4, 2, 1.4, sk);
    if (hooded) { ctx.fillStyle = sh24(robeC, -26); ctx.beginPath(); ctx.arc(-0.4, -9.4, 5.6, Math.PI * 0.8, Math.PI * 2.2); ctx.fill(); ctx.strokeStyle = OU24; ctx.lineWidth = 0.9; ctx.stroke(); }
    head24(u, civ, sk, -9.8, null, col, { noHair: hooded, noBeard: false });
    if (hooded) { ctx.fillStyle = sh24(robeC, -26); ctx.beginPath(); ctx.arc(-1.4, -10.6, 5.2, Math.PI * 0.95, Math.PI * 1.75); ctx.lineTo(1.2, -9.6); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OU24; ctx.stroke(); }
    else if (fam === 'dome' || fam === 'arab' || fam === 'persian') helm9('turban', -10.3, col, civ, 0);
    else { ctx.fillStyle = '#d6b24a'; ctx.fillRect(-3.6, -13.3, 7.2, 1.3); }
    // staff with cross / crescent / wheel and the relic lantern
    const bx = 7.6, hand = [bx, 1.2];
    limb24(4.6, -3.8, hand[0] - 0.4, hand[1] - 0.4, 2.8, robeC); disc24(hand[0], hand[1], 1.5, sk);
    ctx.strokeStyle = '#4a321c'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(bx, 10); ctx.lineTo(bx, -14); ctx.stroke();
    const sym = S.sym || 'cross', gl = (attacking ? 0.5 + Math.sin(t * 14) * 0.4 : 0.15);
    ctx.fillStyle = '#e4c24a'; if (sym === 'crescent') { ctx.beginPath(); ctx.arc(bx, -15.4, 3.2, 0.7, 5.6); ctx.arc(bx + 1.2, -15.4, 2.6, 5.3, 1.0, true); ctx.fill(); }
    else if (fam === 'pagoda' || fam === 'burma' || fam === 'japan') { ctx.beginPath(); ctx.arc(bx, -15.2, 3, 0, 6.3); ctx.fill(); ctx.strokeStyle = OU24; ctx.stroke(); disc24(bx, -15.2, 1.1, '#8a3b24', false); }
    else { ctx.fillRect(bx - 0.9, -19.4, 1.8, 7); ctx.fillRect(bx - 3, -17, 6, 1.7); }
    if (attacking) { ctx.fillStyle = `rgba(255,240,150,${gl})`; ctx.beginPath(); ctx.arc(bx, -15.5, 6.5, 0, 6.3); ctx.fill(); }
    if (u.carryingRelicId) { disc24(-6.5, -1, 3.4, '#fef08a'); ctx.strokeStyle = '#ca8a04'; ctx.lineWidth = 1; ctx.stroke(); }
    ctx.restore();
}
// ---- villager -------------------------------------------------------------------------
const VIL24 = {   // per-family palette: [tunic, hose, hat kind]
    gothic: ['#9b6b3d', '#5a4630', 'cap'], timber: ['#6b8a4a', '#5a4630', 'cap'], norse: ['#8a4a3a', '#5a4a38', 'wool'], slavic: ['#b8a47a', '#5a4630', 'fur'], terra: ['#c98f3d', '#4a3a2a', 'broad'],
    dome: ['#e2d8bc', '#6a5a46', 'turban'], arab: ['#ddd0a8', '#6a5a46', 'turban'], persian: ['#4a7a8a', '#6a5a46', 'turban'], pagoda: ['#4a7ab0', '#3a3a3a', 'cone'], japan: ['#4a5f8a', '#2f2f2f', 'topknot'], burma: ['#c9a24a', '#3a3a3a', 'cone'], malay: ['#c9a24a', '#5a4630', 'wrap'],
    meso: ['#d9c9a0', '#b9a070', 'feather'], maya: ['#d9c9a0', '#b9a070', 'feather'], inca: ['#b84a3a', '#d9c9a0', 'wool'], tukul: ['#b9945a', '#8a6a3a', 'wrap'], celt: ['#6a8a58', '#5a4630', 'wool'], indian: ['#d49a3a', '#e6dcc0', 'turban'], bengal: ['#d49a3a', '#e6dcc0', 'turban'], yurt: ['#4a6f8a', '#5a4a38', 'fur'], tent: ['#8a5a3a', '#5a4a38', 'fur']
};
function villTask24(u) {
    if (u.state === 'building') return 'build'; if (u.state === 'hunting') return 'hunt';
    if (u.state === 'repairing') return 'build';
    if (u.state === 'gathering') {
        const gt = u.gatherType === 'carcass' ? 'food' : u.gatherType;
        if (gt === 'wood') return 'wood'; if (gt === 'gold' || gt === 'stone') return 'mine';
        if (gt === 'food') { const tgt = buildings.find(b => b.id === u.targetEntityId); return tgt && BUILDING_DEFS[tgt.type] && BUILDING_DEFS[tgt.type].isFarm ? 'farm' : 'forage'; }
    }
    return '';
}
function paintVillager24(u, def, fac, col, civ, moving, ph, bob, swing, attacking, t) {
    const S = CIV19[civ] || CIV19.franks, sk = skin9(civ), P = VIL24[S.fam] || VIL24.gothic, bb = bob * 0.3, la = moving ? Math.sin(ph) * 0.6 : 0;
    const task = u._task24 || '', working = !moving && task !== '', wk = working ? Math.sin(t * 7 + u.id) : 0, carry = (u.carryAmount > 0 && u.carryType) ? u.carryType : null;
    const tunic = u.id % 3 === 0 ? sh24(P[0], -10) : (u.id % 3 === 1 ? P[0] : sh24(P[0], 12)), hose = P[1], armC = tunic;
    const long = ['dome', 'arab', 'persian', 'pagoda', 'japan', 'burma', 'indian', 'bengal'].includes(S.fam);
    // legs
    const leg = (hx, a, far) => { const kx = hx + Math.sin(a) * 3.6, ky = 4.4 + Math.cos(a) * 3.6, fa = a * 0.3 - (a < 0 ? -a * 0.5 : 0), fx = kx + Math.sin(fa) * 3.6, fy = ky + Math.cos(fa) * 3.6, lc = far ? sh24(hose, -14) : hose; if (!long) { limb24(hx, 4.4, kx, ky, 3.2, lc); limb24(kx, ky, fx, fy, 2.9, lc); } else { limb24(kx, ky, fx, fy, 2.9, sh24(sk, -8)); } ctx.fillStyle = '#3a2616'; ctx.fillRect(fx - 1.6, fy - 0.8, 4.6, 2.2); ctx.strokeStyle = OU24; ctx.lineWidth = 0.7; ctx.strokeRect(fx - 1.6, fy - 0.8, 4.6, 2.2); };
    leg(-2, -la, true); leg(2, la, false);
    ctx.save(); ctx.translate(task === 'wood' && working ? Math.max(0, wk) * 0.8 : 0, bb + (task === 'farm' && working ? 1.4 : 0)); if (task === 'farm' && working) ctx.rotate(0.12 + wk * 0.04);
    // sack on the back when carrying
    if (carry) { const rc = carry === 'wood' ? '#8a5a2b' : carry === 'gold' ? '#e0b72a' : carry === 'stone' ? '#8b95a0' : carry === 'food' || carry === 'carcass' ? '#d6b04a' : '#b9a070';
        if (carry === 'wood') { for (let i = 0; i < 3; i++) limb24(-9.5 + i * 0.6, -6 + i * 2.4, -2.6 + i * 0.6, -9.6 + i * 2.8, 2, i % 2 ? '#7a4a22' : '#946033'); }
        else { ctx.save(); ctx.translate(-7.2, -3); ctx.rotate(-0.25); ctx.fillStyle = gfill24([[-4, -5], [4, 5]], carry === 'food' ? '#c9a45a' : '#a98a58'); ctx.beginPath(); ctx.ellipse(0, 0, 4.4, 5.6, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = OU24; ctx.lineWidth = 0.9; ctx.stroke(); ctx.fillStyle = rc; ctx.beginPath(); ctx.ellipse(0, -4.6, 3, 1.5, 0, 0, 6.3); ctx.fill(); ctx.stroke();
            if (carry === 'gold') { ctx.fillStyle = '#fde68a'; ctx.fillRect(-1, -6.6, 1.4, 1.2); ctx.fillRect(1, -6.2, 1.4, 1.2); } ctx.restore(); } }
    // body: tunic with belt, fold lines, civ trim, team colour sash
    if (long) { pg24([[-6.8, 8.8], [-5.2, -5.2], [5.2, -5.2], [6.8, 8.8 + (moving ? Math.sin(ph) * 0.5 : 0)]], tunic); ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 0.7; [-2.6, 0.4, 3].forEach(x => { ctx.beginPath(); ctx.moveTo(x * 0.7, -2); ctx.lineTo(x * 1.2, 8.2); ctx.stroke(); }); }
    else { pg24([[-6.2, 5.8], [-5.2, -5.2], [5.2, -5.2], [6.2, 5.8]], tunic); ctx.strokeStyle = 'rgba(0,0,0,0.16)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(-2, -3); ctx.lineTo(-2.6, 5); ctx.moveTo(2.2, -3); ctx.lineTo(2.8, 5); ctx.stroke(); }
    ctx.fillStyle = '#4a3320'; ctx.fillRect(-5.8, 1.4, 11.6, 1.7); ctx.fillStyle = '#c9a24a'; ctx.fillRect(-0.8, 1.3, 1.6, 1.9);
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-5.2, -5.2); ctx.lineTo(-2.2, -5.2); ctx.lineTo(4.6, 1.4); ctx.lineTo(2.2, 1.4); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(20,12,6,0.5)'; ctx.lineWidth = 0.6; ctx.stroke();
    ctx.fillStyle = sh24(tunic, -22); ctx.fillRect(-3.2, -5.6, 6.4, 1.6);
    // head + hat
    head24(u, civ, sk, -9.8, null, col, { noBeard: u.id % 4 === 0 });
    const hy = -10.9;
    if (P[2] === 'cap') { ctx.fillStyle = '#8a4a1f'; ctx.beginPath(); ctx.arc(0.2, hy - 0.6, 5, Math.PI * 1.02, Math.PI * 1.98); ctx.fill(); ctx.strokeStyle = OU24; ctx.lineWidth = 0.9; ctx.stroke(); ctx.fillStyle = sh24('#8a4a1f', -20); ctx.fillRect(-5, hy - 1.2, 10, 1.6); }
    else if (P[2] === 'wool') { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0.2, hy - 0.8, 4.9, Math.PI * 1.02, Math.PI * 1.98); ctx.fill(); ctx.strokeStyle = OU24; ctx.lineWidth = 0.9; ctx.stroke(); ctx.fillStyle = '#e8e0cc'; ctx.fillRect(-4.8, hy - 1.4, 9.6, 1.7); }
    else if (P[2] === 'fur') { ctx.fillStyle = '#7a5a36'; ctx.beginPath(); ctx.arc(0.2, hy - 1, 5.2, Math.PI, 0); ctx.fill(); ctx.strokeStyle = OU24; ctx.lineWidth = 0.9; ctx.stroke(); ctx.fillStyle = '#e7dcc4'; ctx.fillRect(-5.4, hy - 1.8, 10.8, 2.6); }
    else if (P[2] === 'broad') { ctx.fillStyle = '#d4b06a'; ctx.beginPath(); ctx.ellipse(0.2, hy - 1.4, 8, 2.4, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = OU24; ctx.stroke(); ctx.fillStyle = '#c29a52'; ctx.beginPath(); ctx.arc(0.2, hy - 1.8, 3.6, Math.PI, 0); ctx.fill(); ctx.stroke(); }
    else if (P[2] === 'turban') { ctx.fillStyle = '#f2eee3'; ctx.beginPath(); ctx.ellipse(0.2, hy - 2.2, 5.9, 3.7, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = OU24; ctx.lineWidth = 0.9; ctx.stroke(); ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.moveTo(-4.6, hy - 1.6); ctx.quadraticCurveTo(0, hy - 5.4, 4.8, hy - 2); ctx.stroke(); }
    else if (P[2] === 'cone') { ctx.fillStyle = '#d4a373'; ctx.beginPath(); ctx.moveTo(-8, hy - 0.4); ctx.lineTo(0.2, hy - 7.6); ctx.lineTo(8.4, hy - 0.4); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OU24; ctx.lineWidth = 0.9; ctx.stroke(); ctx.strokeStyle = 'rgba(90,50,20,0.5)'; ctx.beginPath(); ctx.moveTo(-3, hy - 1.4); ctx.lineTo(0.2, hy - 7); ctx.moveTo(3.6, hy - 1.4); ctx.lineTo(0.2, hy - 7); ctx.stroke(); }
    else if (P[2] === 'topknot') { ctx.fillStyle = '#0f0c0a'; ctx.beginPath(); ctx.arc(0.2, hy - 0.8, 4.7, Math.PI, 0); ctx.fill(); disc24(-0.4, hy - 6.2, 1.8, '#0f0c0a'); }
    else if (P[2] === 'feather') { ctx.fillStyle = '#d6b34a'; ctx.fillRect(-4.6, hy - 2.6, 9.2, 2); ctx.strokeStyle = OU24; ctx.lineWidth = 0.7; ctx.strokeRect(-4.6, hy - 2.6, 9.2, 2); [-0.5, 0, 0.5].forEach((a, i) => limb24(0.2, hy - 2.6, Math.sin(a) * 7, hy - 2.6 - Math.cos(a) * 7, 1.6, ['#22a65a', '#2a7fd0', '#d94a3a'][i])); }
    else { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0.2, hy - 1, 4.8, Math.PI * 1.02, Math.PI * 1.98); ctx.fill(); ctx.strokeStyle = OU24; ctx.lineWidth = 0.9; ctx.stroke(); ctx.fillStyle = '#e8e0cc'; ctx.fillRect(-4.8, hy - 1.7, 9.6, 1.6); }
    // arms + tool
    const armW = 2.7, shx = 4.6, shy = -3.6;
    if (task && (working || u.state === 'hunting' || u.state === 'building')) {
        const k = working ? wk : Math.sin(t * 5 + u.id) * 0.6;
        if (task === 'wood') { // two-handed felling axe, swings overhead
            const a = -1.9 + (k * 0.5 + 0.5) * 2.2, hx = 6.2, hy = -1.2; limb24(shx, shy, hx, hy, armW, armC); limb24(-3.4, shy, hx - 2, hy + 0.4, armW, armC); disc24(hx, hy, 1.6, sk);
            ctx.save(); ctx.translate(hx, hy); ctx.rotate(a); limb24(-3, 0, 12, 0, 1.8, '#7a5530'); pg24([[9, -1], [13.5, -5.4], [14.4, 4.6], [9, 1.2]], '#cfd6dd'); ctx.restore();
            if (k > 0.85) { ctx.fillStyle = '#d9b27a'; ctx.fillRect(14 + Math.random() * 3, 4 + Math.random() * 2, 1.2, 1.2); }
        } else if (task === 'mine') {
            const a = -1.7 + (k * 0.5 + 0.5) * 1.9, hx = 6, hy = -1.4; limb24(shx, shy, hx, hy, armW, armC); limb24(-3.2, shy, hx - 2, hy + 0.4, armW, armC); disc24(hx, hy, 1.6, sk);
            ctx.save(); ctx.translate(hx, hy); ctx.rotate(a); limb24(-2, 0, 11, 0, 1.7, '#6b4423'); ctx.strokeStyle = OU24; ctx.lineWidth = 3.3; ctx.beginPath(); ctx.moveTo(10, -4.4); ctx.quadraticCurveTo(14, 0, 10, 4.4); ctx.stroke(); ctx.strokeStyle = '#aeb7c0'; ctx.lineWidth = 1.8; ctx.stroke(); ctx.restore();
            if (k > 0.8) { ctx.fillStyle = '#fff2b0'; for (let i = 0; i < 3; i++) ctx.fillRect(13 + Math.random() * 5, 2 + Math.random() * 4, 1, 1); }
        } else if (task === 'farm') { // hoe: stooped, chopping at the soil
            const a = 0.2 + (k * 0.5 + 0.5) * 1.0, hx = 6.6, hy = 0.6; limb24(shx, shy, hx, hy, armW, armC); limb24(-3.2, shy, hx - 2.4, hy + 0.2, armW, armC); disc24(hx, hy, 1.6, sk);
            ctx.save(); ctx.translate(hx, hy); ctx.rotate(a); limb24(-3, 0, 12, 0, 1.6, '#7a5530'); pg24([[11, -0.8], [15, 2.6], [13.2, 4.8], [10.4, 1.4]], '#9aa4ae'); ctx.restore();
        } else if (task === 'forage') { // picking berries into a basket
            limb24(shx, shy, 6, 2.4 + (k * 0.5 + 0.5) * 2.2, armW, armC); disc24(6.2, 3.4 + (k * 0.5 + 0.5) * 2.2, 1.5, sk);
            limb24(-3.2, shy, -5.6, 3.4, armW, armC); ctx.fillStyle = '#9b6a36'; ctx.beginPath(); ctx.ellipse(-6.6, 5, 3.8, 2.2, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = OU24; ctx.lineWidth = 0.8; ctx.stroke(); ctx.fillStyle = '#c0392b'; for (let i = 0; i < 4; i++) disc24(-8 + i * 1.4, 3.7, 0.9, '#c0392b', false);
        } else if (task === 'build') { // hammer
            const a = -1.4 + (k * 0.5 + 0.5) * 1.5, hx = 6.4, hy = -1.2; limb24(shx, shy, hx, hy, armW, armC); disc24(hx, hy, 1.6, sk); limb24(-3.4, shy, -5.6, 1.6, armW, armC); disc24(-5.8, 2, 1.5, sk);
            ctx.save(); ctx.translate(hx, hy); ctx.rotate(a); limb24(-2, 0, 8, 0, 1.6, '#7a5530'); pg24([[6.6, -3.4], [11.2, -3.4], [11.2, 3.4], [6.6, 3.4]], '#8a949e'); ctx.restore();
            if (k > 0.85) { ctx.fillStyle = '#fff2b0'; ctx.fillRect(13, 2, 1.4, 1.4); ctx.fillRect(11, 4, 1, 1); }
        } else if (task === 'hunt') { // short bow
            limb24(shx, shy, 9, -2, armW, armC); disc24(9.4, -2, 1.5, sk); limb24(-3.4, shy, 3, -2.4, armW, armC);
            ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(8, -2, 8.4, -1.15, 1.15); ctx.stroke(); const pull = (u.attackCooldown > 0.6 ? 4 : 0.5); ctx.strokeStyle = '#e8e0c8'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(8 + Math.cos(1.15) * 8.4, -2 - Math.sin(1.15) * 8.4); ctx.lineTo(8 + Math.cos(1.15) * 8.4 - pull, -2); ctx.lineTo(8 + Math.cos(1.15) * 8.4, -2 + Math.sin(1.15) * 8.4); ctx.stroke();
        }
    } else {
        const sw = moving ? Math.sin(ph + 1.6) * 0.5 : Math.sin(t * 1.5 + u.id) * 0.04;
        limb24(shx, shy, shx + Math.sin(sw) * 2.4 + 1.4, shy + 5.2, armW, armC); disc24(shx + Math.sin(sw) * 2.4 + 1.6, shy + 5.8, 1.5, sk);
        limb24(-4.6, shy, -4.6 - Math.sin(sw) * 2.4 - 0.6, shy + 5.2, armW, sh24(armC, -10)); disc24(-4.6 - Math.sin(sw) * 2.4 - 0.7, shy + 5.8, 1.5, sk);
        // carried goods held in front when they walk back with a load
        if (carry === 'food' || carry === 'carcass') { ctx.fillStyle = '#c9553a'; ctx.beginPath(); ctx.ellipse(5.4, 3.2, 3.4, 2, 0.3, 0, 6.3); ctx.fill(); ctx.strokeStyle = OU24; ctx.lineWidth = 0.8; ctx.stroke(); }
        // idle hand tool so they look like workers
        if (!moving && !carry) { ctx.save(); ctx.translate(shx + 1.6, shy + 5.8); ctx.rotate(-0.9); limb24(-2, 0, 8, 0, 1.4, '#7a5530'); pg24([[6, -1.2], [9.4, -3], [9.8, 2.4], [6, 1.2]], '#aab3bb'); ctx.restore(); }
    }
    ctx.restore();
}
// ---- horses, camels and their riders --------------------------------------------------------
const RIDER24 = {
    light: { body: '#8a6b44', cloth: 'half', helm: 'hood', wpn: 'javelin', lance: 'light' }, knight: { body: '#aab2bb', cloth: 'tabard', helm: 'greathelm', shield: 'kite', lance: 'heavy' },
    paladin: { body: '#c5ccd4', cloth: 'tabard', helm: 'greathelm', shield: 'kite', lance: 'heavy', plume: true }, cata: { body: '#b3bcc6', cloth: 'tabard', helm: 'cone', shield: 'round', lance: 'heavy' },
    sipahi: { body: '#1f5f73', cloth: 'half', helm: 'turban', lance: 'heavy', pennon: '#c0392b' }, archer: { body: '#7a5a3a', cloth: 'half', helm: 'fur', wpn: 'longbow' }, hun: { body: '#6a5645', cloth: 'half', helm: 'fur', shield: 'round', lance: 'heavy' },
    mame: { body: '#8a2f2f', cloth: 'robe', helm: 'turban', shield: 'round', lance: 'heavy' }, hussar: { body: '#2f4a8a', cloth: 'half', helm: 'fur', lance: 'light', pennon: '#c0392b' }, conq: { body: '#9b7a4a', cloth: 'half', helm: 'morion', wpn: 'musket' }
};
function horse24(u, H, col, civ, moving, ph, t, attacking) {
    const S = CIV19[civ] || CIV19.franks, g = moving ? ph * 0.9 : 0, cam = !!H.camel, coat = H.coat;
    const hb = moving ? -Math.abs(Math.sin(g)) * 1.6 : Math.sin(t * 1.6 + u.id) * 0.3;
    ctx.save(); ctx.translate(0, hb);
    const tw = moving ? Math.sin(g + 1) * 3.2 : Math.sin(t * 2 + u.id) * 1.2;
    ctx.strokeStyle = OU24; ctx.lineWidth = 4.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-12.6, -0.6); ctx.bezierCurveTo(-17.5, 0 + tw, -18.4, 6 + tw, -16.5, 11); ctx.stroke();
    ctx.strokeStyle = H.mane; ctx.lineWidth = 3.2; ctx.stroke();
    const leg = (lx, off, far, front) => {
        const a = moving ? Math.sin(g + off * 3.14) * 0.74 : 0, up = moving ? Math.max(0, Math.cos(g + off * 3.14)) : 0, L1 = cam ? 6.2 : 5, L2 = cam ? 6.6 : 5;
        const kx = lx + Math.sin(a) * L1, ky = 5.6 + Math.cos(a) * L1, fa = a - (front ? -0.35 - up * 0.9 : 0.4 + up * 0.7), fx = kx + Math.sin(fa) * L2, fy = ky + Math.cos(fa) * L2;
        const lc = far ? sh24(coat, -34) : sh24(coat, -6); limb24(lx, 5.6, kx, ky, 3.4, lc); limb24(kx, ky, fx, fy, 2.4, lc);
        ctx.fillStyle = '#1f1610'; ctx.fillRect(fx - 1.7, fy - 0.4, 3.6, 2.2); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(fx - 1.8, fy - 1.8, 3.6, 1.1);   // hoof + white sock
    };
    leg(-8, 0.2, true, false); leg(8, 1.0, true, true); leg(-6, 1.15, false, false); leg(9.4, 0.05, false, true);
    // barrel with a bezier outline and shading
    const body = new Path2D(); body.moveTo(-13, 0); body.bezierCurveTo(-14.5, -6.4, -7, -7.4, 0, -6.4); body.bezierCurveTo(7, -6.8, 12, -7, 13.4, -2); body.bezierCurveTo(14, 3, 10, 8.4, 3, 8.2); body.bezierCurveTo(-4, 8.8, -12.6, 7, -13, 0);
    const bg = ctx.createLinearGradient(0, -7, 0, 9); bg.addColorStop(0, sh24(coat, 22)); bg.addColorStop(0.5, coat); bg.addColorStop(1, sh24(coat, -34)); ctx.fillStyle = bg; ctx.fill(body); ctx.strokeStyle = OU24; ctx.lineWidth = 1; ctx.stroke(body);
    ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.beginPath(); ctx.ellipse(-3, -2.8, 8, 2.1, 0, 0, 6.3); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.beginPath(); ctx.ellipse(10, 2, 2.4, 4.2, 0, 0, 6.3); ctx.fill(); ctx.beginPath(); ctx.ellipse(-9, 1.8, 2.8, 4.6, 0, 0, 6.3); ctx.fill();
    if (cam) { ctx.fillStyle = sh24(coat, 6); ctx.beginPath(); ctx.ellipse(-7.6, -7.4, 4.6, 5.8, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = OU24; ctx.lineWidth = 1; ctx.stroke(); }
    // saddle cloth / barding
    if (H.barding === 'cloth') { pg24([[-8.6, -3.6], [8.4, -3.6], [9.6, 6.4], [5, 9], [-5, 9], [-9.8, 6.4]], col); ctx.fillStyle = '#e9d9a8'; ctx.fillRect(-9.4, 6, 18.4, 1.5); emblem24(S.sym, 'rgba(240,230,200,0.9)', 0, 2); }
    else if (H.barding === 'steel') { pg24([[-9.6, -3.6], [9.6, -3.6], [10.4, 5.8], [5, 9], [-5, 9], [-10.4, 5.8]], '#a9b2bc'); ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 0.8; ctx.beginPath(); for (let x = -7; x < 8; x += 3.5) { ctx.moveTo(x, -3); ctx.lineTo(x, 8.4); } ctx.stroke(); ctx.fillStyle = col; ctx.fillRect(-10, 4.4, 20.6, 2.1); ctx.fillStyle = '#d6b24a'; ctx.fillRect(-10, -3.9, 20, 1.3); }
    else { pg24([[-5, -3.9], [5, -3.9], [5.6, 2], [-5.6, 2]], sh24(col, -14)); }
    // neck + head
    const nk = cam ? 7 : 0;
    pg24([[7.6, -2.6], [12.6, -11 - nk], [17, -8.4 - nk], [12, 3.6]], coat);
    ctx.strokeStyle = H.mane; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(11.8, -10.6 - nk); ctx.quadraticCurveTo(8, -7, 7.2, -2.4); ctx.stroke();
    if (!cam) { ctx.lineWidth = 1.6; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(11.4 - i * 1.1, -10 - nk + i * 1.7); ctx.lineTo(9.2 - i * 1.3 - Math.sin(t * 5 + i) * 0.6, -8.2 - nk + i * 2.2); ctx.stroke(); } }
    ctx.save(); ctx.translate(16.4, -9.4 - nk); ctx.rotate(0.55 + (moving ? Math.sin(g) * 0.07 : 0));
    ctx.fillStyle = H.barding === 'steel' ? '#aeb7c0' : coat; ctx.beginPath(); ctx.ellipse(2.6, 1.7, 6, 3, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = OU24; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = sh24(coat, -22); ctx.beginPath(); ctx.ellipse(6.6, 2.4, 1.9, 1.7, 0, 0, 6.3); ctx.fill(); pg24([[-1.4, -1.2], [-0.2, -5], [1.8, -1.2]], coat);
    disc24(1.7, 0.2, 0.9, OU24, false); ctx.fillStyle = '#fff'; ctx.fillRect(1.5, -0.4, 0.5, 0.5);
    if (H.barding) { ctx.strokeStyle = col; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(-0.6, -0.8); ctx.lineTo(6, 1.8); ctx.stroke(); ctx.fillStyle = '#d6b24a'; ctx.fillRect(1.2, -1.8, 1.1, 1.1); }
    if (cam) { ctx.fillStyle = sh24(coat, -14); ctx.fillRect(4.6, 3, 2.5, 1); }
    ctx.restore();
    // reins from the bit to the rider
    ctx.strokeStyle = 'rgba(40,24,12,0.8)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(21.2, -6 - nk); ctx.quadraticCurveTo(13, -4.4, 4, -9); ctx.stroke();
    ctx.restore();
}
function paintRider24(u, def, fac, col, civ, moving, ph, bob, swing, attacking, t) {
    const H = HORSE[u.type] || HORSE.knight, R = RIDER24[H.rider] || RIDER24.knight, S = CIV19[civ] || CIV19.franks, sk = skin9(civ);
    ctx.save(); ctx.scale(H.size, H.size);
    horse24(u, H, col, civ, moving, ph, t, attacking);
    const g = moving ? ph * 0.9 : 0, hb = moving ? -Math.abs(Math.sin(g)) * 1.6 : Math.sin(t * 1.6 + u.id) * 0.3, ry = -4 - (H.camel ? 4.5 : 0) + hb + bob * 0.12;
    ctx.save(); ctx.translate(-1, ry);
    // leg + stirrup
    limb24(-0.6, 4.4, 1.8, 8, 3.2, '#5d4a38'); limb24(1.8, 8, 0.4, 11.4, 2.8, '#46372a'); ctx.fillStyle = '#2b1d12'; ctx.fillRect(-1.6, 11, 4.6, 2);
    ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(-0.2, 3.6); ctx.lineTo(0.2, 11); ctx.stroke();
    const tcol = R.body;
    if (R.cloth === 'robe') pg24([[-6, 6.6], [-4.8, -5.4], [4.8, -5.4], [6.2, 6.6]], tcol); else pg24([[-4.8, 5.4], [-4.2, -5.4], [4.6, -5.4], [5.2, 5.4]], tcol);
    if (R.cloth === 'tabard') { pg24([[-4, 7], [-3.6, -5], [3.6, -5], [4, 7]], col); emblem24(S.sym, '#f1ead6', 0, 0.4); }
    if (R.cloth === 'half') { pg24([[-5, 1], [5, 1], [5.6, 5.6], [-5.6, 5.6]], sh24(col, -6)); }
    ctx.fillStyle = '#3a2615'; ctx.fillRect(-4.8, 1.4, 9.8, 1.5); ctx.fillStyle = '#d6b24a'; ctx.fillRect(-0.7, 1.3, 1.5, 1.7);
    pg24([[-7, -5], [-3, -6.2], [-2.8, -2.8], [-6.8, -2.6]], col);
    if (R.shield === 'kite') { ctx.save(); ctx.translate(-3.8, 0.4); pg24([[-3.8, -5], [3.8, -5], [3.8, 1.2], [0, 7.6], [-3.8, 1.2]], col); ctx.fillStyle = '#e9eef2'; ctx.fillRect(-0.6, -4, 1.2, 8); ctx.fillRect(-2.4, -1.4, 4.8, 1.2); ctx.restore(); }
    else if (R.shield === 'round') { disc24(-3.6, 0.6, 4.6, col); disc24(-3.6, 0.6, 1.6, '#d6b24a'); ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(-3.6, 0.6, 3.3, 0, 6.3); ctx.stroke(); }
    head24(u, civ, sk, -10, R.helm, col);
    if (R.plume) { ctx.strokeStyle = col; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(-1.4, -15.6); ctx.quadraticCurveTo(-8, -19, -10, -12); ctx.stroke(); }
    else if (H.rider === 'knight') { ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-1.4, -15.6); ctx.quadraticCurveTo(-6.4, -18, -8, -12.4); ctx.stroke(); }
    // arm and weapon
    const lz = attacking ? swing * 0.24 : (moving ? Math.sin(g) * 0.04 : 0);
    limb24(3.8, -3.4, 6.2, -0.6, 2.8, tcol); disc24(6.8, -0.4, 1.7, sk);
    ctx.save(); ctx.translate(6.8, -0.4); ctx.rotate(-0.28 + lz);
    if (R.wpn === 'longbow') { ctx.rotate(0.28); drawWeapon9('longbow', u, col, t, attacking, swing); }
    else if (R.wpn === 'musket') { ctx.rotate(0.28); drawWeapon9('musket', u, col, t, attacking, swing); }
    else if (R.lance === 'light') { limb24(-6, 0, 24, 0, 1.6, '#d9c27a'); pg24([[23, -1.4], [29, 0], [23, 1.4]], '#cfd6dd'); if (R.pennon) { const fl = Math.sin(t * 8 + u.id) * 1.6; ctx.fillStyle = R.pennon; ctx.beginPath(); ctx.moveTo(19, 0); ctx.quadraticCurveTo(24, 1 + fl, 28, 0.6 + fl); ctx.lineTo(28, 4 + fl); ctx.quadraticCurveTo(24, 5 + fl, 19, 2.6); ctx.fill(); } }
    else if (R.wpn === 'javelin') { limb24(-6, 0, 22, 0, 1.5, '#d9c27a'); pg24([[22, -1.3], [27, 0], [22, 1.3]], '#cfd6dd'); }
    else { limb24(-9, 0, 28, 0, 2.2, '#7a5530'); pg24([[27, -1.8], [34, 0], [27, 1.8]], '#cfd6dd'); ctx.fillStyle = '#c9a24a'; ctx.fillRect(2, -2.4, 1.8, 4.8);   // vamplate
        const fl = Math.sin(t * 8 + u.id) * 1.7; ctx.fillStyle = R.pennon || col; ctx.beginPath(); ctx.moveTo(21, 0); ctx.quadraticCurveTo(26, 2 + fl, 32, 1 + fl); ctx.lineTo(32, 6.4 + fl); ctx.quadraticCurveTo(26, 6.4 + fl, 21, 4.2); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OU24; ctx.lineWidth = 0.7; ctx.stroke(); }
    ctx.restore();
    ctx.restore();
    if (H.wings) { const fl = moving ? Math.sin(g) * 2.5 : Math.sin(t * 2 + u.id) * 0.8; ctx.save(); ctx.translate(-6, ry - 6); for (let side = 0; side < 2; side++) for (let i = 0; i < 7; i++) { const a = -1.2 + i * 0.2 + fl * 0.03; ctx.save(); ctx.rotate(a + side * 0.14); ctx.fillStyle = i % 2 ? '#f4efe2' : '#e3d9bf'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-3, -12 - i * 0.6, 0, -19 - i * 0.8); ctx.quadraticCurveTo(3, -12, 0, 0); ctx.fill(); ctx.strokeStyle = OU24; ctx.lineWidth = 0.6; ctx.stroke(); ctx.restore(); } ctx.restore(); }
    ctx.restore();
}
// ------------------------------------------------------------ baking with relief shading
const SPR24 = new Map(), SC24 = 2.3, SW24 = 208, OX24 = 104, OY24 = 134;
function bake24(fn, u, args) {
    const cv = document.createElement('canvas'); cv.width = cv.height = SW24; const sx = cv.getContext('2d');
    const saved = ctx; ctx = sx; sx.setTransform(SC24, 0, 0, SC24, OX24, OY24);
    try { fn(u, ...args); } finally { ctx = saved; }
    const out = document.createElement('canvas'); out.width = out.height = SW24; const ox = out.getContext('2d');
    const rim = (dx, dy, fill, alpha, sub) => {   // a crescent: the sprite minus a shifted copy of itself
        const tmp = document.createElement('canvas'); tmp.width = tmp.height = SW24; const tx = tmp.getContext('2d');
        tx.drawImage(cv, 0, 0); tx.globalCompositeOperation = 'destination-out'; tx.drawImage(cv, dx, dy);
        tx.globalCompositeOperation = 'source-in'; tx.fillStyle = fill; tx.fillRect(0, 0, SW24, SW24); ox.globalAlpha = alpha; ox.drawImage(tmp, 0, 0); ox.globalAlpha = 1;
    };
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]]) ox.drawImage(cv, dx * 2.0, dy * 2.0);
    ox.globalCompositeOperation = 'source-in'; ox.fillStyle = 'rgba(14,9,5,0.92)'; ox.fillRect(0, 0, SW24, SW24); ox.globalCompositeOperation = 'source-over'; ox.drawImage(cv, 0, 0);
    ox.globalCompositeOperation = 'source-atop';
    rim(2.2, 2.2, 'rgba(18,10,30,1)', 0.30); rim(-2.0, -2.0, 'rgba(255,248,224,1)', 0.26);
    const g = ox.createLinearGradient(0, OY24 - 70, 0, OY24 + 32); g.addColorStop(0, 'rgba(255,244,214,0.20)'); g.addColorStop(0.55, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(25,15,45,0.24)'); ox.fillStyle = g; ox.fillRect(0, 0, SW24, SW24);
    return out;
}
function wrap24(paint, special) {
    return function (u, def, fac, col, civ, moving, ph, bob, swing, attacking, t) {
        const ib = u.id % 3; let pk = 0, tk, phq = 0, tq, swq = 0, bobq;
        const task = u.type === 'villager' ? (moving ? '' : villTask24(u)) : '';
        if (moving) { pk = Math.round(((ph % 6.2832) + 6.2832) % 6.2832 / 6.2832 * 12) % 12; phq = pk * 6.2832 / 12; tk = Math.floor(t * 3) % 3; tq = tk / 3; bobq = Math.sin(phq) * 1.4; }
        else if (attacking || task) { tk = Math.floor(t * 12) % 12; tq = tk / 12; swq = Math.sin(tq * 6.2832 * 1.0 + ib * 2); bobq = 0.2; }
        else { tk = Math.floor(t * 4) % 8; tq = tk / 4; bobq = Math.sin(tq * 2 + ib) * 0.35; }
        const car = (u.carryAmount > 0 && u.carryType) ? u.carryType : (u.carryingRelicId ? 'relic' : '');
        const key = u.type + '|' + civ + '|' + col + '|' + (moving ? 'm' : attacking ? 'a' : 'i') + pk + '|' + tk + '|' + ib + '|' + task + '|' + car + (u.state === 'hunting' ? 'H' : '') + (u.attackCooldown > 0.6 ? 'p' : '');
        let spr = SPR24.get(key);
        if (!spr) {
            const proxy = Object.create(u); proxy.id = ib * 5 + 1; proxy._task24 = task;
            try { spr = bake24(paint, proxy, [def, fac, col, civ, moving, phq, bobq, swq, attacking, 1000 + tq]); }
            catch (e) { console.warn('unit bake failed', u.type, e); spr = null; }
            if (!spr) { return special(u, def, fac, col, civ, moving, ph, bob, swing, attacking, t); }
            if (SPR24.size > 900) SPR24.delete(SPR24.keys().next().value);
            SPR24.set(key, spr);
        }
        ctx.imageSmoothingEnabled = true; ctx.drawImage(spr, -OX24 / SC24, -OY24 / SC24, SW24 / SC24, SW24 / SC24);
    };
}
const _foot24 = drawFoot9, _rider24 = drawRider9;
const footNew24 = wrap24((u, def, fac, col, civ, moving, ph, bob, swing, attacking, t) => {
    if (u.type === 'villager') paintVillager24(u, def, fac, col, civ, moving, ph, bob, swing, attacking, t);
    else if (def.isPriest) paintMonk24(u, def, fac, col, civ, moving, ph, bob, swing, attacking, t);
    else paintFoot24(u, def, fac, col, civ, moving, ph, bob, swing, attacking, t);
}, _foot24);
drawFoot9 = function (u, def, fac, col, civ, moving, ph, bob, swing, attacking, t) {
    if (def.isSiege || u.type === 'organ_gun' || (u.type !== 'villager' && !def.isPriest && !SOLDIER[u.type])) return _foot24(u, def, fac, col, civ, moving, ph, bob, swing, attacking, t);
    return footNew24(u, def, fac, col, civ, moving, ph, bob, swing, attacking, t);
};
const riderNew24 = wrap24(paintRider24, _rider24);
drawRider9 = function (u, def, fac, col, civ, moving, ph, bob, swing, attacking, t) {
    const H = HORSE[u.type];
    if (!H || H.mount || !RIDER24[H.rider]) return _rider24(u, def, fac, col, civ, moving, ph, bob, swing, attacking, t);
    return riderNew24(u, def, fac, col, civ, moving, ph, bob, swing, attacking, t);
};
// villagers and monks now go through the same soldier pipeline (shadow, selection ring, flip, hit-point bar)
const _dv24 = drawUnit;
drawUnit = function (u) {
    const def = UNIT_DEFS[u.type];
    if (def && !def.naval && (u.type === 'villager' || def.isPriest)) { drawSoldier(u, def); return; }
    _dv24(u);
};
