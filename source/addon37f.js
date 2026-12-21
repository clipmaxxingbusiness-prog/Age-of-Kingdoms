// ======================================================================
// v45.0 — CAMPAIGN: "Mohi 1241" — the Mongol invasion of Hungary
// Cumans admitted 1239; Köten murdered Mar 1241; Verecke Pass 12 Mar 1241; Mohi (Sajó) 11 Apr 1241; Béla IV fled to Austria then Dalmatia;
// Mongols besieged Klis in spring 1242 and withdrew from Hungary (Ögedei had died Dec 1241).
// ======================================================================
(function () {
    const X = window.MAPX33, C = window.C37; if (!X || !C || typeof registerCampaign !== 'function') return;
    const { crowd, riders, S, group, hero, boss, W, WA, stream } = C, L = X.layouts;
    L.moh_verecke = {
        params: { label: 'The Verecke Pass (1241)', pal: 'alpine', rock: 'alpine', wood: 1.4, deer: 0.8 },
        spawn: { player: [.28, .52], bot_1: [.92, .3] },
        paint(g) {
            g.edgeWalls({ n: 7, s: 7, w: 3, e: 7 }, 'cliff', [['e', .3, .1], ['w', .52, .14]]);
            g.band([[.58, .0], [.62, .3], [.56, .5], [.62, .72], [.58, 1.0]], 8, 'cliff', { wob: 2.2, seed: 21 });       // a ridge across the valley, one gap (the pass)
            g.where((fx, fy) => Math.abs(fx - .6) < .05 && Math.abs(fy - .38) < .06, 'dirt', { force: true });
            g.where((fx, fy) => Math.abs(fx - .6) < .05 && Math.abs(fy - .38) < .06, 'dirt', { force: true });
            g.hill(.28, .52, 9, .7); g.hill(.8, .3, 8, .6); g.hill(.4, .2, 8, .6); g.hill(.4, .84, 8, .6);
            g.band([[.28, .52], [.45, .44], [.6, .38], [.78, .32], [.92, .3]], 2.4, 'dirt', { wob: .4 });
        },
        forests: [[.4, .66, 14], [.34, .28, 14], [.76, .6, 12], [.78, .12, 10], [.14, .3, 10]]
    };
    L.moh_sajo = {
        params: { label: 'The Sajó at Mohi (1241)', pal: 'euro', rock: 'grey', wood: 0.8, deer: 1.2 },
        spawn: { player: [.24, .52], bot_1: [.84, .46] },
        paint(g) {
            g.edgeWalls({ n: 3, s: 3, w: 3, e: 3 }, 'cliff', [['e', .46, .14], ['w', .52, .14]]);
            g.band([[.52, .0], [.5, .3], [.54, .5], [.5, .7], [.52, 1.0]], 3.4, 'water', { wob: .6 });
            g.ford(.52, .5, 5, 6);                                                              // the bridge
            g.band([[.52, .46], [.52, .54]], 5, 'dirt', { wob: .1, force: true });
            g.hill(.24, .52, 9, .4); g.hill(.84, .46, 9, .5); g.hill(.5, .12, 7, .3); g.hill(.5, .9, 7, .3);
            g.band([[.24, .52], [.4, .5], [.52, .5], [.7, .48], [.84, .46]], 2.6, 'dirt', { wob: .3 });
        },
        forests: [[.36, .22, 10], [.36, .82, 10], [.68, .74, 10], [.7, .2, 10]]
    };
    L.moh_breakout = {
        params: { label: 'The escape road (1241)', pal: 'euro', rock: 'grey', wood: 0.9, deer: 1 },
        spawn: { player: [.52, .5], bot_1: [.9, .3] },
        paint(g) {
            g.edgeWalls({ n: 3, s: 3, w: 3, e: 3 }, 'cliff', [['w', .5, .1]]);
            g.band([[.3, .0], [.34, .3], [.3, .55], [.36, .8], [.32, 1.0]], 2.4, 'water', { wob: .7 }); g.ford(.33, .5, 5, 5);
            g.hill(.52, .5, 7, .35); g.hill(.8, .78, 8, .4); g.hill(.8, .2, 8, .4); g.hill(.14, .3, 6, .3); g.hill(.14, .74, 6, .3);
            g.band([[.52, .5], [.4, .5], [.33, .5], [.2, .5], [.06, .5]], 2.6, 'dirt', { wob: .3 });
        },
        forests: [[.2, .22, 10], [.2, .8, 10], [.66, .2, 10], [.66, .82, 10]]
    };
    L.moh_klis = {
        params: { label: 'Klis fortress, Dalmatia (1242)', pal: 'med', rock: 'lime', wood: 0.5, deer: 0.6 },
        spawn: { player: [.54, .42], bot_1: [.84, .76] },
        paint(g) {
            g.where((fx, fy) => fx < .06 + .02 * Math.sin(fy * 15), 'water'); g.shore(1, 'sand');
            g.edgeWalls({ n: 4, s: 4, e: 4 }, 'cliff', [['e', .76, .12], ['s', .8, .12]]);
            g.blob(.54, .42, 7, 6, 'cliff', { wob: .3 });   // the crag of Klis (rock under the fort)
            g.hill(.54, .42, 9, 1); g.hill(.84, .76, 8, .5); g.hill(.3, .8, 8, .4); g.hill(.3, .16, 8, .4);
            g.band([[.84, .76], [.7, .62], [.58, .52], [.54, .42]], 2.4, 'dirt', { wob: .3 });
        },
        forests: [[.3, .5, 10], [.7, .2, 10], [.4, .86, 10]]
    };

    C.reg({
        id: 'mohi', civ: 'magyars', title: 'Mohi 1241', years: '1241 – 1242', carry: { cap: 5 }, easyUnit: 'huszar',
        blurb: ['Hungary in 1241 is one of the richest kingdoms in Europe, with a king who has quarrelled with his own barons. Béla IV has invited in 40,000 Cuman refugees from the steppes — and enraged his nobles who dislike them.',
            'Then the Mongols come. A great army under Batu and the old general Subutai, with 60,000 horsemen who have never lost a campaign, arrives at the Carpathian passes in March.',
            'This is the shortest and hardest of the campaigns: four missions of delay, defeat, escape and survival. You play the Magyars — heavy knights and the light horse of the steppe, fighting a larger and better-led enemy that fights exactly the same way you do.'],
        epilogue: 'Hungary lost between a fifth and a half of its people in 1241–42, depending on the region. Béla IV, who returned after the Mongols left, rebuilt the kingdom with stone castles and walled towns — a "second founder of the country" — and began the building programme that made Buda a fortress city.',
        missions: [
            {
                id: 'm1', layout: 'moh_verecke', title: 'The Russian Gate', year: '12 March 1241', place: 'The Verecke Pass, north-east Hungary', size: 'medium',
                briefing: ['Palatine Dionysius Tomaj has been sent to hold the Verecke Pass, the "Russian Gate" through the Carpathians, with a small force and a wall of felled trees. The warnings from the king of the Cumans, who had known the Mongols for years, have not been believed.',
                    'The mission is to delay. The king will assemble the army, but every day the Mongols spend in the passes is a day gained. Build a base behind the log wall, bring up your archers and knights and hold the pass for as long as you can.'],
                hint: 'The Mongols attack as light cavalry archers, fast and dangerous. Spearmen and walls blunt them, and your own archers can shoot back from behind palisades.',
                scene: { seed: 701, tone: 'dawn', ground: 'land', horizon: .45, mountains: 2.4, items: [{ k: 'cliff', side: 'l', h: 150, col: '#1e2430' }, { k: 'cliff', side: 'r', h: 140, col: '#1e2430' }, { k: 'path', x0: .3, x1: .7 }, crowd(.12, .9, 10, 1.1), { k: 'flag', x: .14, y: .84, s: 1.4, col: '#c01820' }, riders(.6, .74, 8, '#3a2a1a', -1, 1.0), { k: 'tree', x: .94, y: .6, s: 1.7 }] },
                start: { age: 2, res: { food: 450, wood: 500, gold: 200, stone: 150 } },
                enemies: [{ civ: 'mongols', diff: 'standard' }],
                objectives: [{ text: 'Hold the pass: survive 9 minutes', type: 'survive', secs: 540 }, { text: 'Optional: break the Mongol vanguard (kill 40)', type: 'kills', n: 40 }],
                triggers: [
                    { when: { time: 5 }, do: [{ msg: 'Build a Barracks and a Watch Tower on the road. The Mongol vanguard is only minutes away.' }] },
                    W('m1', 150, 'The Mongol vanguard attacks the log wall!', group([['mangudai', 8], ['cavalry_archer', 8], ['scout', 4]], 'enemy', 'etc', 'ptc')),
                    W('m2', 300, 'More horse archers pour through the pass!', group([['mangudai', 10], ['cavalry_archer', 10], ['spearman', 6]], 'enemy', 'etc', 'ptc')),
                    W('m3', 440, 'Batu\'s main force!', group([['mangudai', 12], ['cavalry_archer', 12], ['knight', 4]], 'enemy', 'etc', 'ptc'))],
                victory: { title: 'Time is bought', text: ['The pass falls on 12 March, as it did in history, but not before the Palatine has delayed the Mongol army, and the king has had time to summon his lords.', 'Béla IV orders the army to assemble at Pest. Not all the barons come, and the old quarrels have not gone away.'], scene: { seed: 702, tone: 'dusk', ground: 'land', mountains: 2, items: [crowd(.1, .9, 10, 1.1), { k: 'fire', x: .5, y: .74, s: 1.2 }, riders(.74, .76, 8, '#3a2a1a', -1, 1.0)] } }
            },
            {
                id: 'm2', layout: 'moh_sajo', title: 'The Bridge on the Sajó', year: '11 April 1241', place: 'Mohi, on the Sajó river', size: 'medium',
                briefing: ['Three weeks later the main Hungarian army — knights, nobles, Templars, the archbishops — has marched east and is camped behind a ring of tied-together wagons by the Sajó. The Mongols have retreated before it for weeks, and the king\'s council thinks they are afraid. Across the river, on the far bank, a Mongol army waits at the only bridge.',
                    'Just before dawn on 11 April, Prince Coloman, Archbishop Ugrin and the Master of the Templars attack the Mongols guarding the bridge. At first light the Mongols open up with catapults. Subutai is already on his way upstream with the main army to ford the river and take the camp in the rear.',
                    'Hold the bridge head with your forces. Whatever happens, the wagon camp must not be surrounded by night.'],
                hint: 'The Mongols will cross at the bridge and also at a hidden ford: after four minutes they hit your camp from the rear. Be ready.',
                scene: { seed: 711, tone: 'dawn', ground: 'land', horizon: .5, items: [riders(.2, .76, 8, '#5a5a62', 1, 1.2), crowd(.06, .9, 12, 1.1, '#e8e8e8'), { k: 'flag', x: .12, y: .86, s: 1.4, col: '#c01820' }, { k: 'treb', x: .78, y: .72, s: 1.2 }, riders(.7, .8, 6, '#3a2a1a', -1, 1.0)] },
                start: { age: 3, res: { food: 600, wood: 700, gold: 400, stone: 300 } },
                enemies: [{ civ: 'mongols', diff: 'hard', age: 3 }],
                objectives: [{ text: 'Defend the wagon camp until nightfall (8 minutes)', type: 'survive', secs: 480 }, { text: 'Optional: break the Mongol attacks (kill 60)', type: 'kills', n: 60 }],
                triggers: [
                    { when: { time: 5 }, do: [{ msg: 'The Mongols are at the bridge! Build palisades and towers; the king\'s wagon fort is your camp.' }] },
                    W('b1', 120, 'Mongol catapults begin to fire at the bridge-head!', group([['mangudai', 10], ['cavalry_archer', 10]], 'enemy', 'etc', 'ptc')),
                    W('b2', 240, 'Subutai crosses upstream — they are coming at the camp from behind!', group([['mangudai', 14], ['cavalry_archer', 12], ['knight', 4]], 'enemy', { fx: .5, fy: .06 }, 'ptc')),
                    W('b3', 340, 'The encirclement is closing!', group([['mangudai', 14], ['cavalry_archer', 14], ['spearman', 8]], 'enemy', { fx: .5, fy: .94 }, 'ptc')),
                    W('b4', 420, 'Fire arrows and catapult stones rain on the wagons!', group([['mangudai', 16], ['cavalry_archer', 14]], 'enemy', 'etc', 'ptc'))],
                victory: { title: 'Surrounded', text: ['The camp holds until the evening. But the Mongols have surrounded the wagon ring completely, and the Hungarian army, packed together, is shot to pieces by archers who stay out of reach of the knights.', 'There is, however, a gap in the Mongol line, to the west. It looks like an invitation to escape.'], scene: { seed: 712, tone: 'fire', ground: 'land', items: [{ k: 'fire', x: .5, y: .72, s: 1.6 }, crowd(.1, .9, 12, 1.1), riders(.7, .78, 8, '#3a2a1a', -1, 1.0)] } }
            },
            {
                id: 'm3', layout: 'moh_breakout', title: 'The Gap in the Line', year: '11 April 1241', place: 'West of the Sajó', size: 'medium', noBase: true, noTCOK: true,
                briefing: ['By evening, the Hungarian camp is in chaos: knights try to charge out in small groups and die; others are trampled by their own men. The Mongols have left a gap in the western side of the ring, a road to the Hungarian plain. Those who take it will be hunted down for days by archers waiting along the roadside.',
                    'King Béla himself must escape: if he is taken, Hungary is lost. Gather what is left of the army, break through the western gap and ride for the marked place at the edge of the map. Everything behind you is lost.',
                    'No base. Keep the king alive; leave the baggage; ride.'],
                hint: 'The gap leads to a killing zone. Mongol riders are waiting in ambush beside the road and at the ford. Keep the king in the middle of the column.',
                scene: { seed: 721, tone: 'fire', ground: 'land', horizon: .5, items: [{ k: 'fire', x: .8, y: .72, s: 1.6 }, riders(.2, .8, 6, '#5a5a62', -1, 1.2), { k: 'hero', x: .46, y: .9, s: 2.1, cloak: '#c01820', dir: -1 }, crowd(.1, .92, 6, 1.1), riders(.7, .72, 8, '#3a2a1a', -1, 1.0)] },
                start: { age: 3, res: { food: 0, wood: 0, gold: 0, stone: 0 } },
                setup: [hero('knight', 'King Béla IV', 'bela', 3, 1.2), group([['knight', 14], ['huszar', 6], ['spearman', 6], ['archer', 10], ['militia', 8]], 'player', 'ptc')].flat(),
                enemies: [{ civ: 'mongols', diff: 'hard' }],
                lose: { tcLost: false, tag: 'bela', tagText: 'The king is dead or taken. Hungary has lost.', allDead: true },
                ambushes: [
                    { id: 'g1', at: { fx: .4, fy: .36 }, type: ['mangudai', 'cavalry_archer'], n: 9, r: 280, msg: 'Mongol archers close in on the road!' },
                    { id: 'g2', at: { fx: .4, fy: .64 }, type: ['mangudai', 'cavalry_archer'], n: 9, r: 280, msg: 'They have the flank covered!' },
                    { id: 'g3', at: { fx: .26, fy: .42 }, type: ['mangudai', 'cavalry_archer', 'knight'], n: 10, r: 300, msg: 'The ford is held!' },
                    { id: 'g4', at: { fx: .16, fy: .6 }, type: ['mangudai', 'cavalry_archer'], n: 10, r: 300, msg: 'Fresh riders ahead!' }],
                objectives: [{ text: 'Break out to the west edge of the map with King Béla alive', type: 'reach', at: { fx: .06, fy: .5 }, r: 220, tag: 'bela' }],
                triggers: [
                    { when: { time: 2 }, do: [{ msg: 'Ride! The gap is to the west.', tone: 'red' }] },
                    W('h1', 40, 'The Mongols fall on the camp\'s rearguard!', group([['mangudai', 12], ['cavalry_archer', 10]], 'enemy', { fx: .8, fy: .5 }, 'ptc')),
                    W('h2', 150, 'Horse archers on your tail!', group([['mangudai', 10], ['cavalry_archer', 10]], 'enemy', { fx: .72, fy: .5 }, 'ptc')),
                    W('h3', 260, 'Fresh Mongol riders in pursuit!', group([['mangudai', 12], ['knight', 4]], 'enemy', { fx: .74, fy: .5 }, 'ptc'))],
                victory: { title: 'The king escapes', text: ['Béla escapes with a few companions. Most of his army — the archbishops, the Templars, the great barons and thousands of men — lie dead on the road. The Mongols reach the Danube.', 'The king flees to Austria, where Duke Frederick holds him for ransom, and then south to the Adriatic coast. He will be at Trogir by the next spring.'], scene: { seed: 722, tone: 'dawn', ground: 'land', items: [{ k: 'hero', x: .5, y: .9, s: 2.1, cloak: '#c01820', dir: -1 }, riders(.2, .78, 4, '#5a5a62', -1, 1.2), { k: 'tree', x: .1, y: .64, s: 1.7 }] } }
            },
            {
                id: 'm4', layout: 'moh_klis', title: 'The Rock of Klis', year: 'Spring 1242', place: 'Klis fortress, Dalmatia', size: 'medium',
                briefing: ['The Mongols have wintered in Hungary, crossing the frozen Danube at Christmas to take Esztergom (all but its stone citadel) and the royal capital; in the spring of 1242, one Mongol column under Kadan pursues King Béla south to the Dalmatian coast. Béla is at the island of Trogir. The great rock fortress of Klis, over the sea, holds out against Kadan\'s army.',
                    'Hold Klis. The Mongols are horse archers and have no experience of storming rock-top castles. But they are patient, and they have plenty of men.',
                    'Survive and let time do its work: a messenger from the east will arrive.'],
                hint: 'Stone walls, towers and archers on the rim of the rock make the difference. Mongol riders are useless against a steep slope: their foot soldiers are not.',
                scene: { seed: 731, tone: 'day', ground: 'coast', horizon: .45, mountains: 1.6, items: [{ k: 'castle', x: .56, y: .5, s: 1, col: '#4a4034' }, { k: 'ship', x: .1, y: .84, s: .8, flag: '' }, riders(.7, .8, 8, '#3a2a1a', -1, 1.0), { k: 'tree', x: .9, y: .6, s: 1.5 }] },
                start: { age: 3, res: { food: 600, wood: 600, gold: 400, stone: 500 } },
                enemies: [{ civ: 'mongols', diff: 'hard', age: 3 }],
                objectives: [{ text: 'Hold Klis for 12 minutes', type: 'survive', secs: 720 }, { text: 'Optional: break the siege camp (kill 60)', type: 'kills', n: 60 }],
                triggers: [
                    { when: { time: 4 }, do: [{ msg: 'Build walls and towers. The Mongols will test the rock again and again.' }] },
                    W('k1', 200, 'Kadan sends the first assault!', group([['mangudai', 10], ['cavalry_archer', 10], ['spearman', 6]], 'enemy', 'etc', 'ptc')),
                    W('k2', 380, 'Mongol dismounted archers climb the slope!', group([['mangudai', 12], ['archer', 12], ['spearman', 8]], 'enemy', 'etc', 'ptc')),
                    W('k3', 560, 'A great assault with siege engines!', group([['mangudai', 14], ['mangonel', 3], ['spearman', 10], ['cavalry_archer', 12]], 'enemy', 'etc', 'ptc')),
                    { id: 'news', when: { time: 650 }, do: [{ msg: 'Mongol riders are breaking camp: a messenger has arrived from the east...', tone: 'green' }] }],
                victory: { title: 'The Mongols leave', text: ['In the spring of 1242 the Mongols leave Hungary and do not come back. The news from the east is that the Great Khan Ögedei is dead, and the princes must return for the election of a new one.', 'Béla IV returns to a ruined country. He will rebuild it, with stone walls and a new army — and watch the east for the rest of his life.'], scene: { seed: 732, tone: 'dawn', ground: 'coast', items: [{ k: 'castle', x: .56, y: .5, s: 1, col: '#4a4034' }, { k: 'flag', x: .56, y: .26, s: 1.5, col: '#c01820' }, crowd(.1, .9, 10, 1.1)] } }
            }
        ]
    }, { tab: 'europe', at: [21.0, 47.8], region: { c: [19.6, 46.1], w: 21 }, missions: { m1: [22.9, 48.7, 'r'], m2: [20.9, 47.97, 'r'], m3: [19.2, 47.6, 'l'], m4: [16.52, 43.55, 'b'] } });
})();
