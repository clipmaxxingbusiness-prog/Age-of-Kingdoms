// ======================================================================
// v45.0 — CAMPAIGN: "Mindaugas of Lithuania" (1236 – 1263)
// History checked Dec 2026: Saule 22 Sep 1236 (Vykintas; Volkwin killed; 48–60 knights); Mindaugas baptised 1251, crowned 6 Jul 1253;
// Durbe 13 Jul 1260 (Master Burchard von Hornhausen killed, Curonians changed sides); Mindaugas murdered autumn 1263 by Daumantas & Treniota.
// ======================================================================
(function () {
    const X = window.MAPX33, C = window.C37; if (!X || !C || typeof registerCampaign !== 'function') return;
    const { crowd, riders, S, group, hero, boss, W, WA, stream, noise } = C, L = X.layouts, sf = noise;
    // ------------------------------------------------------------------ maps
    // 1. Saule: forest and bog; the Order comes from the north-east along a causeway-road
    L.min_saule = {
        params: { label: 'Saule, Samogitia (1236)', pal: 'euro', rock: 'mossy', wood: 1.4, deer: 0.8 },
        spawn: { player: [.18, .62], bot_1: [.84, .22] },
        paint(g) {
            g.edgeWalls({ n: 4, s: 4, w: 4, e: 4 }, 'cliff', [['e', .24, .12], ['w', .62, .12]]);
            g.blob(.5, .48, 13, 8, 'water', { wob: .5 }); g.blob(.38, .3, 6, 5, 'water'); g.blob(.62, .72, 7, 5, 'water');
            g.band([[.84, .22], [.7, .34], [.55, .46], [.4, .56], [.26, .62]], 2.8, 'dirt', { wob: .4 }); g.ford(.5, .47, 6, 4);
            g.hill(.18, .62, 9, .6); g.hill(.84, .22, 9, .6); g.hill(.3, .2, 8, .5); g.hill(.7, .85, 8, .5);
        },
        forests: [[.3, .78, 16], [.2, .4, 14], [.6, .2, 14], [.75, .6, 14], [.45, .9, 12]]
    };
    // 2. Voruta / Tverai: a hill-fort country on a river; Mindaugas in the west, the coalition in the east
    L.min_coalition = {
        params: { label: 'Lithuania proper (1249–50)', pal: 'euro', rock: 'mossy', wood: 1.2, deer: 1 },
        spawn: { player: [.2, .5], bot_1: [.82, .3], bot_2: [.8, .78] },
        paint(g) {
            g.edgeWalls({ n: 4, s: 4, w: 4, e: 4 }, 'cliff', [['n', .5, .12], ['s', .5, .12]]);
            g.band([[.5, .0], [.46, .22], [.54, .45], [.47, .7], [.52, 1.0]], 2.6, 'water', { wob: .8 });
            g.ford(.47, .26, 4, 4); g.ford(.53, .5, 4, 4); g.ford(.49, .78, 4, 4);
            g.hill(.2, .5, 10, .8); g.hill(.82, .3, 9, .6); g.hill(.8, .78, 9, .6); g.hill(.34, .2, 8, .5); g.hill(.34, .82, 8, .5);
            g.band([[.2, .5], [.4, .5], [.54, .45], [.7, .38], [.82, .3]], 2.4, 'dirt', { wob: .5 }); g.band([[.54, .46], [.66, .64], [.8, .78]], 2.2, 'dirt', { wob: .5 });
        },
        forests: [[.34, .62, 14], [.3, .34, 14], [.62, .2, 14], [.66, .88, 12], [.9, .55, 10]]
    };
    // 3. The King's Road: forest road west -> east, ravine crossings
    L.min_road = {
        params: { label: 'The road to Navahrudak (1253)', pal: 'euro', rock: 'mossy', wood: 1.5, deer: 1.2 },
        spawn: { player: [.1, .7], bot_1: [.5, .1], bot_2: [.92, .3] },
        paint(g) {
            g.edgeWalls({ n: 5, s: 5, w: 3, e: 3 }, 'cliff', [['w', .7, .1], ['e', .3, .1]]);
            g.band([[.32, .0], [.34, .3], [.3, .55], [.36, .8], [.33, 1.0]], 2.4, 'water', { wob: .7 }); g.ford(.33, .62, 4, 4);
            g.band([[.66, .0], [.62, .25], [.68, .5], [.63, .75], [.66, 1.0]], 2.4, 'water', { wob: .7 }); g.ford(.65, .4, 4, 4);
            g.hill(.5, .1, 9, .6); g.hill(.92, .3, 9, .6); g.hill(.5, .8, 9, .5); g.blob(.5, .5, 4, 3, 'cliff');
            g.band([[.1, .7], [.25, .64], [.33, .62], [.5, .56], [.65, .4], [.8, .34], [.92, .3]], 2.6, 'dirt', { wob: .4 });
        },
        forests: [[.2, .4, 16], [.45, .3, 16], [.5, .78, 16], [.8, .6, 14], [.78, .12, 12], [.15, .9, 12]]
    };
    // 4. Durbe: open ground between a lake (Durbe) and a swamp
    L.min_durbe = {
        params: { label: 'Durbe, Courland (1260)', pal: 'euro', rock: 'grey', wood: 0.9, deer: 1 },
        spawn: { player: [.22, .66], bot_1: [.8, .3] },
        paint(g) {
            g.edgeWalls({ n: 3, s: 3, w: 3, e: 3 }, 'cliff', [['e', .5, .14], ['w', .66, .14]]);
            g.blob(.5, .18, 10, 5, 'water'); g.shore(1, 'sand'); g.blob(.52, .86, 11, 4, 'water');
            g.hill(.22, .66, 9, .55); g.hill(.8, .3, 9, .55); g.hill(.5, .5, 6, .35);
            g.band([[.22, .66], [.45, .54], [.62, .42], [.8, .3]], 2.6, 'dirt', { wob: .5 });
        },
        forests: [[.34, .86, 12], [.66, .7, 12], [.7, .1, 12], [.3, .3, 12]]
    };
    // 5. Bryansk: forest steppe with the Desna river and a hill-city
    L.min_bryansk = {
        params: { label: 'Bryansk on the Desna (1263)', pal: 'euro', rock: 'mossy', wood: 1.5, deer: 1 },
        spawn: { player: [.16, .56], bot_1: [.84, .46] },
        paint(g) {
            g.edgeWalls({ n: 4, s: 4, w: 3, e: 4 }, 'cliff', [['w', .56, .12]]);
            g.band([[.64, .0], [.6, .3], [.66, .52], [.6, .78], [.64, 1.0]], 3.2, 'water', { wob: .8 }); g.ford(.6, .25, 4, 4); g.ford(.65, .75, 4, 4);
            g.hill(.84, .46, 10, .9); g.hill(.16, .56, 8, .5); g.hill(.4, .2, 8, .5); g.hill(.4, .85, 8, .5);
            g.band([[.16, .56], [.4, .5], [.6, .27], [.72, .36], [.84, .46]], 2.4, 'dirt', { wob: .5 });
        },
        forests: [[.3, .3, 16], [.34, .76, 16], [.5, .55, 12], [.9, .8, 12], [.88, .15, 12]]
    };

    // ------------------------------------------------------------------ campaign
    const WAVES_COAL = stream('w', 270, 70, 10, i => [].concat(
        group([['militia', 5 + Math.min(6, i)], ['spearman', 3 + Math.min(5, i)]], 'bot_1', 'etc', 'ptc'),
        i % 2 ? group([['archer', 4 + Math.min(4, i)], ['knight', 2 + Math.floor(i / 2)]], 'bot_2', { fx: .8, fy: .78 }, 'ptc') : []), 'Rival dukes march on Voruta from the east!');
    C.reg({
        id: 'mindaugas', civ: 'lithuanians', title: 'Mindaugas of Lithuania', years: '1236 – 1263', carry: { cap: 5 }, easyUnit: 'militia',
        blurb: ['In the thirteenth century Lithuania is a country of forests, hill-forts and pagan dukes, ringed by enemies: German crusading knights from the north and west, Rus princes to the east and south, and the Mongol Horde behind them.',
            'Mindaugas is a duke among dukes who will become something no Lithuanian has been before: a king. This campaign follows his rise — a victory in the bog at Saule, a war against his own kinsmen, a crown paid for with baptism, and the long war with the Order that he could not control.',
            'Lithuanians fight best in their own woods: spearmen, light horse, and the leitis, the heavy raiding horseman of the Baltic forests.'],
        epilogue: 'Treniota ruled for a year and was himself murdered; the Lithuanian state outlived all of them. Within a century the Grand Dukes of Lithuania ruled from the Baltic nearly to the Black Sea — and the last pagan realm in Europe held out against the crusaders until 1387.',
        missions: [
            {
                id: 'm1', layout: 'min_saule', title: 'The Bog at Saule', year: '22 September 1236', place: 'Near Saule (Šiauliai), Samogitia', size: 'medium',
                briefing: ['Pope Gregory IX has proclaimed a crusade against Lithuania. German pilgrims, the Sword Brothers of Riga under Master Volkwin, and levies from Pskov have gathered a host of perhaps three thousand — heavy cavalry, mostly — and ridden south to make Samogitia Christian by fire.',
                    'Duke Vykintas of Samogitia has called every spear he can find. The crusaders are marching through country they do not know: forest, bog and river meadow. Hold your camp, let the knights come on to the soft ground, and teach them what horses do in a swamp.'],
                hint: 'The knights are strong on firm ground and helpless in mud. When the rain turns the meadow to bog, keep your spearmen between them and your camp and let them wade in.',
                scene: { seed: 301, tone: 'storm', ground: 'marsh', horizon: .5, mountains: .5, items: [{ k: 'tree', x: .08, y: .6, s: 1.8 }, { k: 'tree', x: .9, y: .62, s: 1.7 }, { k: 'path', x0: .3, x1: .75 }, riders(.62, .74, 6, '#7a7a7a', -1), crowd(.14, .9, 12, 1.15, '#5a4630'), { k: 'flag', x: .12, y: .86, s: 1.3, col: '#8a1a1a' }] },
                start: { age: 2, res: { food: 400, wood: 450, gold: 150, stone: 100 } },
                enemies: [{ civ: 'teutons', diff: 'standard' }],
                objectives: [{ text: 'Raise a levy: train 20 military units', type: 'army', n: 20 }, { text: 'Break the crusader column (kill 45)', type: 'kills', n: 45, required: true }, { text: 'Burn the crusaders\' fort', type: 'destroyTCs' }],
                triggers: [
                    { when: { time: 5 }, do: [{ msg: 'Vykintas gathers the levy. Build a Barracks, train spearmen, and wait for the knights.' }] },
                    W('r1', 300, 'Crusader foragers on the road!', group([['militia', 6], ['spearman', 6]], 'enemy', 'etc', 'ptc')),
                    W('r2', 500, 'The main crusader column comes down the road — heavy horse!', group([['knight', 8], ['spearman', 10], ['crossbowman', 6]], 'enemy', 'etc', 'ptc')),
                    { id: 'mud', when: { time: 540 }, do: [{ flood: .5 }, { msg: 'The rain has turned the meadow to bog — the knights are floundering!', tone: 'green' }, { debuff: { owner: 'enemy', cavalry: true, speed: .4, atk: .75 } }] },
                    W('r3', 780, 'Volkwin himself leads the last charge!', [].concat(group([['knight', 10], ['teutonic_knight', 4], ['crossbowman', 8]], 'enemy', 'etc', 'ptc')))],
                victory: { title: 'The Master is dead', text: ['Volkwin and some fifty of his knights lie dead in the marsh. The Order of the Sword Brothers has ceased to exist: its few survivors will join the Teutonic Knights next year.', 'The Semigallians, Curonians and Selonians the Order had spent thirty years subduing begin to rebel. In the south, a duke named Mindaugas watches how the north falls apart — and begins to think bigger.'], scene: { seed: 302, tone: 'dawn', ground: 'marsh', items: [crowd(.1, .9, 10, 1.2), { k: 'flag', x: .14, y: .84, s: 1.4, col: '#8a1a1a' }, { k: 'tree', x: .9, y: .7, s: 1.8 }] } }
            },
            {
                id: 'm2', layout: 'min_coalition', title: 'The Coalition', year: '1249 – 1250', place: 'Lithuania, around Voruta', size: 'medium',
                briefing: ['Thirteen years have passed and Mindaugas is the strongest duke in Lithuania — which is exactly the problem. His nephews Tautvilas and Edivydas, and Vykintas of Samogitia, have joined with Danylo of Galicia-Volhynia and the Livonian Order to bring him down.',
                    'Hold your hill-forts and break the coalition one army at a time. Somewhere in the Order\'s ranks there is a man who might be bought — and the price will be something no Lithuanian duke has ever paid.'],
                hint: 'Two enemies attack from different directions: the rival dukes from the north-east, the Order and Rus from the south-east. Walls and towers help; so does striking the weaker one first.',
                scene: { seed: 311, tone: 'dusk', ground: 'land', horizon: .5, items: [{ k: 'castle', x: .74, y: .58, s: .8, col: '#26180f' }, { k: 'smoke', x: .74, y: .5, s: 1 }, { k: 'tree', x: .1, y: .64, s: 1.7 }, crowd(.1, .9, 10, 1.15), riders(.55, .76, 5, '#2a2018', -1)] },
                start: { age: 2, res: { food: 500, wood: 500, gold: 250, stone: 150 } },
                carryNote: 'Veterans of Saule join you.',
                enemies: [{ civ: 'lithuanians', diff: 'standard' }, { civ: 'teutons', diff: 'moderate' }],
                objectives: [{ text: 'Reach the Castle Age', type: 'age', age: 3 }, { text: 'Hold out against the coalition (12 minutes)', type: 'survive', secs: 720 }, { text: 'Destroy the rebel dukes\' camp', type: 'destroyTCs', after: 'o1' }],
                triggers: [].concat([{ when: { time: 5 }, do: [{ msg: 'Build up fast: the coalition will march in about four minutes.' }] }], WAVES_COAL, [
                    { id: 'andrew', when: { time: 420 }, do: [{ dialog: { kick: 'Choice', title: 'A price for peace', scene: { seed: 312, tone: 'dusk', ground: 'land', items: [{ k: 'tent', x: .5, y: .66, s: 1.6, col: '#c9c0a0' }, { k: 'hero', x: .36, y: .9, s: 2, cloak: '#e6e6e6' }, { k: 'hero', x: .66, y: .9, s: 2, cloak: '#5a1a14', dir: -1 }] }, text: ['A rider comes under a white flag. Andreas von Stirlande, the Master of the Livonian Order, will break with the coalition — if the Lithuanian duke is baptised and gives the Order a share of Samogitia\'s western lands.', 'Mindaugas weighs it. The crown of a king is dangling at the end of the offer; so is a promise that his enemies will have no more crusaders to lead.'], choices: [
                        { text: 'Accept baptism (as history records, 1251)', note: 'A Livonian contingent joins you now. Later in the campaign the old pagan lords mutter.', set: { baptised: true }, pick: 'baptised', do: [{ spawn: { type: 'teutonic_knight', owner: 'player', n: 5, at: 'ptc' } }, { spawn: { type: 'knight', owner: 'player', n: 4, at: 'ptc' } }, { msg: 'Livonian knights ride in to your camp. Their banners are on your side now.', tone: 'green' }] },
                        { text: 'Refuse: the old gods have served well enough', note: 'Samogitian clan-bands rally to the pagan cause, but the Order keeps fighting you.', set: { baptised: false }, pick: 'pagan', do: [{ spawn: { type: 'leitis', owner: 'player', n: 8, at: 'ptc' } }, { res: { food: 300, wood: 300 } }, { msg: 'The forest clans bring their best horsemen.', tone: 'green' }, { spawn: { type: 'knight', owner: 'enemy', n: 8, at: 'etc', attack: 'ptc' } }] }] } }] },
                    { when: { time: 300 }, do: [{ obj: { id: 'x_reb', text: 'Optional: kill the rebel dukes\' army (60 kills)', type: 'kills', n: 60, optional: true } }] }]),
                victory: { title: 'The dukes are broken', text: ['The coalition falls apart. Tautvilas flees to Danylo\'s court at Halych; Edivydas is driven out; Vykintas will die within a few years.', 'Mindaugas is master of Lithuania — and a letter from Pope Innocent IV is on its way, promising a crown.'], scene: { seed: 313, tone: 'day', ground: 'land', items: [{ k: 'castle', x: .6, y: .56, s: .9, col: '#2a1c12' }, crowd(.1, .9, 10, 1.15), { k: 'flag', x: .2, y: .84, s: 1.3, col: '#8a1a1a' }] } }
            },
            {
                id: 'm3', layout: 'min_road', title: 'The King\'s Road', year: '6 July 1253', place: 'The road to Navahrudak (Novogrudok)', size: 'medium', noBase: true, noTCOK: true,
                briefing: f => ['The Pope\'s legate has come with a crown. Mindaugas, Duke of Lithuania, will be anointed King on 6 July 1253 at Navahrudak, his strongest castle on the Rus frontier — and half of Europe\'s enemies would like him not to get there.', f.baptised ? 'Because you accepted baptism, the Livonian master sends an escort of knights beside the royal party. Pagan lords in the forest, however, grumble that their duke has sold his gods.' : 'The legate has come to a pagan, and Livonian knights will not ride at your side. But your forest lords are loyal, and they know every path.',
                    'You have no base. Lead the royal party and its guard along the forest road and across two river fords. The crown must not fall into anyone else\'s hands. If Mindaugas dies, the road ends there.'],
                hint: 'Keep Mindaugas (★) in the middle of the column and scout ahead with your fastest riders. Ambushers wait at both fords and the ridge.',
                scene: { seed: 321, tone: 'day', ground: 'land', horizon: .45, mountains: .8, items: [{ k: 'path', x0: .1, x1: .8 }, { k: 'tree', x: .08, y: .6, s: 1.8 }, { k: 'tree', x: .92, y: .62, s: 1.9 }, { k: 'castle', x: .88, y: .5, s: .5, col: '#2a1c12' }, { k: 'hero', x: .42, y: .9, s: 2.1, cloak: '#8a1a1a' }, crowd(.1, .9, 10, 1.1), riders(.56, .84, 5, '#3a2a1a', 1)] },
                start: { age: 2, res: { food: 100, wood: 100, gold: 50, stone: 0 } },
                setup: [hero('militia', 'Mindaugas', 'mindaugas', 3.5, 1.3), group([['leitis', 6], ['spearman', 8], ['archer', 6], ['militia', 6], ['villager', 3]], 'player', 'ptc'), { spawn: { type: 'knight', owner: 'player', n: 3, at: 'ptc' } }].flat(),
                enemies: [{ civ: 'slavs', team: 2, diff: 'moderate' }, { civ: 'lithuanians', team: 2, diff: 'standard' }],
                lose: { tcLost: false, tag: 'mindaugas', tagText: 'The king has fallen on the road — there will be no coronation.', allDead: true },
                ambushes: [
                    { id: 'a1', at: { fx: .28, fy: .62 }, type: ['spearman', 'archer', 'militia'], n: 8, r: 300, msg: 'Rus horsemen in the pines!' },
                    { id: 'a2', at: { fx: .34, fy: .5 }, type: ['knight', 'spearman'], n: 8, r: 300, msg: 'Ambush at the first river!' },
                    { id: 'a3', at: { fx: .5, fy: .56 }, type: ['archer', 'militia', 'militia'], n: 9, r: 300, msg: 'Pagan lords bar the way!' },
                    { id: 'a4', at: { fx: .64, fy: .42 }, type: ['knight', 'archer', 'spearman'], n: 10, r: 320, msg: 'The second ford is held against you!' },
                    { id: 'a5', at: { fx: .78, fy: .34 }, type: ['knight', 'knight', 'spearman', 'archer'], n: 10, r: 320, msg: 'Danylo\'s riders — the castle is in sight!' }],
                objectives: [{ text: 'Cross both rivers and reach Navahrudak (marked, far east) with Mindaugas alive', type: 'reach', at: { fx: .91, fy: .3 }, r: 230, tag: 'mindaugas' }, { text: 'Hold the castle while the legate prepares the crown (60 seconds)', type: 'holdFor', after: 'o0', secs: 60 }, { text: 'Optional: break the ambushers (kill 35)', type: 'kills', n: 35 }],
                triggers: [
                    { when: { time: 3 }, do: [{ msg: 'No base here. March east along the forest road to Navahrudak.' }] },
                    { when: { all: [{ flag: 'baptised' }, { time: 2 }] }, do: [{ spawn: { type: 'teutonic_knight', owner: 'player', n: 4, at: 'ptc' } }, { msg: 'Four Livonian knights ride with the royal party.', tone: 'green' }] },
                    { when: { all: [{ noflag: 'baptised' }, { time: 2 }] }, do: [{ spawn: { type: 'leitis', owner: 'player', n: 4, at: 'ptc' } }] },
                    WA('end', 'o0', 8, 'Raiders try to burn the castle gate during the ceremony!', group([['knight', 6], ['spearman', 8], ['archer', 6]], 'enemy', { fx: .72, fy: .5 }, 'ptc'))],
                victory: { title: 'The crown of Lithuania', text: ['On 6 July 1253 Mindaugas kneels at Navahrudak and is crowned King of Lithuania, with his wife Morta at his side. He is the first and last king his country will ever have.', 'But a baptised king rules pagan dukes, and the Order keeps its eyes on the land it was promised.'], scene: { seed: 322, tone: 'day', ground: 'land', items: [{ k: 'castle', x: .6, y: .56, s: .9, col: '#2a1c12' }, { k: 'flag', x: .6, y: .7, s: 1.6, col: '#c9a020' }, crowd(.1, .9, 10, 1.15)] } }
            },
            {
                id: 'm4', layout: 'min_durbe', title: 'The Day of Durbe', year: '13 July 1260', place: 'Lake Durbe, Courland', size: 'medium', noBase: true, noTCOK: true,
                briefing: ['The peace of 1251 is wearing thin. In the west, the Samogitians have never accepted baptised rule, and the Teutonic Order has marched with its Livonian branch, Danish vassals, Estonian and Curonian levies to finish the pagans for good.',
                    'Master Burchard von Hornhausen leads the army; Curonians march in his column against their will. Meet him in the open ground by Lake Durbe. Fight hard, hold your line — and be ready to take advantage when the Curonians decide which side they are on.',
                    'This is a pure battle: no base, no reinforcements — only what you bring.'],
                hint: 'Kill Master Burchard (named, heavy armour) to win. The Curonian levies will switch sides about two minutes into the battle: be ready to use them.',
                scene: { seed: 331, tone: 'day', ground: 'land', horizon: .42, mountains: .5, items: [{ k: 'tree', x: .08, y: .62, s: 1.8 }, riders(.62, .74, 7, '#6a6a6a', -1, 1.15), crowd(.1, .9, 14, 1.1, '#6a4a2a'), { k: 'flag', x: .74, y: .62, s: 1.3, col: '#f0f0f0' }] },
                start: { age: 3, res: { food: 0, wood: 0, gold: 0, stone: 0 } },
                setup: [group([['leitis', 12], ['spearman', 20], ['archer', 12], ['skirmisher', 10], ['militia', 14], ['knight', 8]], 'player', 'ptc')].flat(),
                enemies: [{ civ: 'teutons', diff: 'moderate' }],
                lose: { tcLost: false, allDead: true, allDeadText: 'The Samogitian host has been destroyed.' },
                objectives: [{ text: 'Kill Master Burchard von Hornhausen', type: 'killTag', tag: 'burchard' }, { text: 'Optional: break the crusader host (kill 70)', type: 'kills', n: 70 }],
                triggers: [
                    { when: { time: 2 }, do: [boss('teutonic_knight', 'Master Burchard', 'burchard', 4, 1.4), ...group([['teutonic_knight', 8], ['knight', 14], ['crossbowman', 14], ['spearman', 18], ['militia', 14]], 'enemy', 'etc', 'ptc'), { msg: 'The Order\'s banners on the hill — Burchard is at the head of the host.', tone: 'red' }] },
                    { id: 'cur', when: { time: 130 }, do: [{ msg: 'The Curonians turn their spears on the Germans!', tone: 'green' }, { spawn: { type: 'spearman', owner: 'player', n: 14, at: { tag: 'burchard' } } }, { spawn: { type: 'skirmisher', owner: 'player', n: 8, at: { tag: 'burchard', dx: 120 } } }] },
                    W('res', 260, 'Danish and Estonian reserves charge!', group([['knight', 8], ['archer', 10], ['spearman', 10]], 'enemy', 'etc', 'ptc')),
                    { id: 'hint', when: { time: 20 }, do: [{ msg: 'Keep your spearmen in front of the leitis until the Order\'s horse is committed.' }] }],
                victory: { title: 'Durbe', text: ['Master Burchard, Marshal Henry Botel and perhaps one hundred and fifty knights lie dead on the field. It is the worst defeat the Order suffers in the whole Baltic crusade.', 'Samogitia, Courland and Prussia rise. The Great Prussian Revolt will rage for fourteen years — and, at his court, Mindaugas\' nephew Treniota whispers that the king\'s Christian peace has cost the pagans their moment.'], scene: { seed: 332, tone: 'dusk', ground: 'land', items: [crowd(.1, .9, 12, 1.1), { k: 'flag', x: .22, y: .84, s: 1.3, col: '#8a1a1a' }, { k: 'fire', x: .8, y: .72, s: 1.2 }] } }
            },
            {
                id: 'm5', layout: 'min_bryansk', title: 'The Bryansk Campaign', year: 'Autumn 1263', place: 'Bryansk on the Desna', size: 'medium',
                briefing: ['By 1261 Mindaugas has broken the peace with the Order and probably given up his baptism, but he has turned east: the Rus city of Bryansk, whose prince has defied him. His queen Morta has died; he has taken her sister as his wife — a woman already married to Duke Daumantas of Nalšia, who is serving in the very army marching on Bryansk.',
                    'Build a camp near the Desna, take the city, and keep one eye on your own commanders. A great army is also a great opportunity.'],
                hint: 'Bryansk stands on a hill beyond the river. Bring siege weapons or plenty of rams.',
                scene: { seed: 341, tone: 'dusk', ground: 'land', horizon: .45, items: [{ k: 'castle', x: .8, y: .56, s: .9, col: '#1e140c' }, { k: 'smoke', x: .8, y: .5, s: 1.1 }, riders(.3, .76, 8, '#3a2a1a', 1, 1.2), crowd(.1, .9, 12, 1.15), { k: 'hero', x: .46, y: .9, s: 2, cloak: '#4a1a1a' }] },
                start: { age: 3, res: { food: 700, wood: 700, gold: 500, stone: 300 } },
                enemies: [{ civ: 'slavs', diff: 'hard' }],
                objectives: [{ text: 'Reach the Castle Age (siege weapons)', type: 'age', age: 3 }, { text: 'Cross the Desna: build a Town Center near the river (marked)', type: 'found', building: 'town_center', at: { fx: .46, fy: .45 }, r: 320 }, { text: 'Take Bryansk: destroy the city\'s Town Center', type: 'destroyTCs' }],
                triggers: [
                    { when: { time: 5 }, do: [{ msg: 'Your army is large. Raise a base quickly: the Rus will be reinforced.' }] },
                    W('b1', 330, 'Rus relief columns approach!', group([['knight', 6], ['spearman', 10], ['archer', 8]], 'enemy', 'etc', 'ptc')),
                    W('b2', 690, 'A second host from Chernigov!', group([['knight', 10], ['crossbowman', 8], ['spearman', 12]], 'enemy', 'etc', 'ptc')),
                    { id: 'dau', when: { time: 540 }, do: [{ dialog: { kick: 'Event', title: 'Daumantas turns back', scene: { seed: 342, tone: 'night', ground: 'land', items: [{ k: 'tent', x: .5, y: .66, s: 1.6, col: '#8a7a5a' }, { k: 'fire', x: .3, y: .8, s: 1 }, { k: 'hero', x: .72, y: .9, s: 2.1, cloak: '#2a2a2a', dir: -1 }] }, text: ['A rider reports that Duke Daumantas of Nalšia and his men have struck their tents in the night and ridden west. Treniota\'s men have gone with them.', 'The king\'s tent is quiet. In the capital, the knives are coming out. But Bryansk first.'], choices: [{ text: 'Press the siege: take Bryansk before the army loses heart', note: '+400 wood and stone for rams and towers.', pick: 'press', do: [{ res: { wood: 400, stone: 400 } }] }, { text: 'Send riders home to warn the court', note: 'Eight horsemen leave; the camp is weaker.', pick: 'warn', do: [{ spawn: { type: 'knight', owner: 'enemy', n: 6, at: 'etc', attack: 'ptc' } }] }] } }] }],
                victory: { title: 'Bryansk falls', text: ['The city of Bryansk falls to Lithuania and the army turns for home, laden with plunder.', 'Mindaugas will not enjoy it. In the autumn of 1263, Daumantas and Treniota murder the king and two of his sons. Treniota seizes the throne and is himself killed within a year. The first Lithuanian crown is gone — but the state he built has come to stay.'], scene: { seed: 343, tone: 'day', ground: 'land', items: [{ k: 'castle', x: .7, y: .56, s: .8, col: '#2a1c12' }, crowd(.1, .9, 12, 1.1), { k: 'flag', x: .4, y: .84, s: 1.4, col: '#8a1a1a' }] } }
            }
        ]
    }, { tab: 'europe', at: [23.8, 55.2], region: { c: [28.0, 55.2], w: 22 }, missions: { m1: [23.5, 56.0, 'l'], m2: [22.0, 55.2, 'b'], m3: [26.2, 53.9, 'b'], m4: [21.4, 56.6, 't'], m5: [34.4, 53.3, 'b'] } });
})();
