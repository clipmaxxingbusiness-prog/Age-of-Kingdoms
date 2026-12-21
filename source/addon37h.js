// ======================================================================
// v45.0 — CAMPAIGN: "The Mongol Invasions of Japan" (1274 – 1281)
// Tsushima 5 Nov 1274 (Sō Sukekuni); Hakata Bay 19–20 Nov 1274; the Hakata stone wall (from 1276); Kōan invasion 1281 (Shika Island, night raids, Takashima);
// typhoon 15 Aug 1281 (kamikaze) destroyed much of the Yuan fleet.
// ======================================================================
(function () {
    const X = window.MAPX33, C = window.C37; if (!X || !C || typeof registerCampaign !== 'function') return;
    const { crowd, riders, S, group, hero, boss, W, WA, stream } = C, L = X.layouts;
    L.jpn_komoda = {
        params: { label: 'Komoda beach, Tsushima (1274)', pal: 'euro', rock: 'mossy', wood: 1.6, deer: 0.8 },
        spawn: { player: [.62, .5], bot_1: [.2, .78] },
        paint(g) {
            g.where((fx, fy) => fx < .12 + .02 * Math.sin(fy * 12) + .06 * Math.exp(-Math.pow((fy - .55) / .12, 2)), 'water'); g.shore(2, 'sand');
            g.edgeWalls({ n: 5, s: 5, e: 5 }, 'cliff', [['s', .2, .1]]);
            g.hill(.62, .5, 10, .9); g.hill(.8, .24, 8, .8); g.hill(.8, .8, 8, .7); g.hill(.4, .22, 8, .5);
            g.band([[.16, .56], [.3, .54], [.45, .52], [.62, .5]], 2.4, 'dirt', { wob: .4 });
            g.band([[.2, .78], [.28, .66], [.3, .56]], 2.2, 'dirt', { wob: .4 });
        },
        forests: [[.44, .8, 14], [.46, .28, 14], [.76, .6, 14], [.9, .4, 10]]
    };
    L.jpn_hakata = {
        params: { label: 'Hakata Bay (1274)', pal: 'euro', rock: 'mossy', wood: 1.3, deer: 0.8 },
        spawn: { player: [.52, .66], bot_1: [.2, .22] },
        paint(g) {
            const coast = fx => 0.12 + 0.015 * Math.sin(fx * 15) + 0.07 * Math.exp(-Math.pow((fx - 0.5) / 0.2, 2));
            g.where((fx, fy) => fy < coast(fx), 'water'); g.shore(2, 'sand');
            g.edgeWalls({ s: 4, w: 4, e: 4 }, 'cliff', [['s', .5, .12]]);
            g.band([[.3, .2], [.34, .4], [.3, .6], [.34, .8], [.3, 1.0]], 2.2, 'water', { wob: .6 }); g.ford(.33, .46, 4, 4); g.ford(.32, .74, 4, 4);
            g.hill(.52, .66, 9, .6); g.hill(.2, .22, 8, .5); g.hill(.82, .56, 8, .6); g.hill(.14, .7, 7, .4);
            g.band([[.52, .66], [.46, .5], [.38, .38], [.28, .3], [.2, .22]], 2.4, 'dirt', { wob: .5 });
        },
        forests: [[.76, .78, 12], [.72, .34, 12], [.18, .52, 10], [.44, .9, 10]]
    };
    L.jpn_wall = {
        params: { label: 'The wall at Hakata (1281)', pal: 'euro', rock: 'mossy', wood: 1.0, deer: 0.8 },
        spawn: { player: [.5, .72], bot_1: [.86, .12] },
        paint(g) {
            const coast = fx => 0.2 + 0.012 * Math.sin(fx * 13);
            g.where((fx, fy) => fy < coast(fx) && fx < .74, 'water'); g.where((fx, fy) => fx > .74 && fy < .02, 'water'); g.shore(2, 'sand');
            g.edgeWalls({ s: 4, w: 4, e: 4 }, 'cliff', [['s', .5, .14], ['e', .12, .12]]);
            g.band([[.2, .5], [.3, .46], [.42, .5], [.54, .46], [.66, .5]], 1.4, 'sand', { wob: .1 });   // the line for the stone wall
            g.hill(.5, .72, 9, .6); g.hill(.86, .12, 7, .6); g.hill(.18, .78, 8, .5); g.hill(.84, .56, 8, .5);
            g.band([[.5, .72], [.56, .52], [.66, .34], [.78, .22], [.86, .12]], 2.4, 'dirt', { wob: .5 });
        },
        forests: [[.3, .74, 12], [.7, .8, 12], [.16, .5, 10], [.88, .42, 10]]
    };
    L.jpn_takashima = {
        params: { label: 'Takashima, Imari Bay (1281)', pal: 'euro', rock: 'mossy', wood: 1.3, deer: 0.8 },
        spawn: { player: [.76, .5], bot_1: [.18, .4], bot_2: [.2, .76] },
        paint(g) {
            g.where((fx, fy) => fx < .08 + .02 * Math.sin(fy * 11) + .05 * Math.exp(-Math.pow((fy - .58) / .2, 2)), 'water'); g.shore(2, 'sand');
            g.edgeWalls({ n: 4, s: 4, e: 4 }, 'cliff', [['e', .5, .1]]);
            g.band([[.46, .0], [.5, .3], [.44, .55], [.5, .8], [.46, 1.0]], 2.4, 'water', { wob: .7 }); g.ford(.48, .34, 4, 4); g.ford(.46, .66, 4, 4);
            g.hill(.76, .5, 10, .8); g.hill(.18, .4, 7, .4); g.hill(.2, .76, 7, .4); g.hill(.64, .16, 8, .5); g.hill(.64, .86, 8, .5);
            g.band([[.76, .5], [.6, .48], [.48, .34], [.3, .4], [.18, .4]], 2.4, 'dirt', { wob: .5 }); g.band([[.48, .66], [.34, .72], [.2, .76]], 2.4, 'dirt', { wob: .5 });
        },
        forests: [[.66, .66, 12], [.62, .32, 12], [.88, .22, 10], [.88, .78, 10]]
    };

    C.reg({
        id: 'japan', civ: 'japanese', title: 'The Mongol Invasions of Japan', years: '1274 – 1281', carry: { cap: 5 }, easyUnit: 'samurai',
        blurb: ['By the 1270s Kublai Khan has conquered China and Korea and demands that Japan submit. The Kamakura shogunate, led by the young regent Hōjō Tokimune, refuses — and beheads the Khan\'s envoys.',
            'In 1274 and again in 1281, the greatest fleets the world has ever seen cross the Sea of Japan. Against them stand a few thousand samurai, who are used to fighting one another in single combat, and a wall that has to be built in a hurry.',
            'You play the Japanese: armoured samurai archers on horseback, ashigaru spearmen and the sword-and-bow retainers of the Kyushu warriors. The enemy comes with thousands of crossbowmen, exploding bombs, drums and war-horses.'],
        epilogue: 'In the second invasion a typhoon destroyed most of the Yuan fleet — the Japanese called it kamikaze, the "divine wind", and believed for centuries that the gods protected their islands. Historians point out that the real defences, the wall and the samurai who guarded it, had already held the Mongols on the beach for two months before the storm. Kublai planned a third invasion; it never sailed.',
        missions: [
            {
                id: 'm1', layout: 'jpn_komoda', title: 'Komoda Beach', year: '5 November 1274', place: 'Tsushima island', size: 'medium', noBase: true, noTCOK: true,
                briefing: ['Nine hundred ships, 28,000 Mongol, Chinese and Korean soldiers, in the first armada Japan has ever seen. They have come first to the island of Tsushima, whose governor, Sō Sukekuni, has only about eighty horsemen and a few score retainers.',
                    'He has no hope of beating them. But a stand on the beach and a signal fire might give the mainland a day or two to prepare. Defend the hill above Komoda beach, and make the invaders pay for every yard.',
                    'No base; no reinforcements. Hold out as long as you can. Fall back to the hill-fort when your line breaks.'],
                hint: 'The first Mongol wave lands from boats. Hit them in the surf. The big wave comes in four minutes with archers and crossbowmen: have your samurai on the hill, and keep the signal fire (the marked beacon) burning.',
                scene: { seed: 901, tone: 'dawn', ground: 'coast', horizon: .46, items: [{ k: 'ship', x: .2, y: .66, s: 1, flag: '' }, { k: 'ship', x: .38, y: .72, s: .8, flag: '' }, { k: 'ship', x: .08, y: .78, s: .9, flag: '' }, riders(.6, .8, 6, '#6a2a1a', -1, 1.2), crowd(.8, .88, 6, 1.1, '#a02020'), { k: 'tree', x: .94, y: .6, s: 1.8 }] },
                start: { age: 2, res: { food: 0, wood: 0, gold: 0, stone: 0 } },
                setup: [hero('samurai', 'Sō Sukekuni', 'so', 3, 1.4), group([['samurai', 10], ['knight', 8], ['archer', 12], ['spearman', 10], ['militia', 8]], 'player', 'ptc')].flat(),
                enemies: [{ civ: 'mongols', diff: 'hard' }],
                lose: { tcLost: false, tag: 'so', tagText: 'Sō Sukekuni has fallen before the signal fire could burn.', allDead: true },
                objectives: [{ text: 'Hold the beach and hill for 7 minutes (so the beacon is seen)', type: 'survive', secs: 420 }, { text: 'Optional: make them pay (kill 45)', type: 'kills', n: 45 }],
                triggers: [
                    { when: { time: 3 }, do: [{ msg: 'Light the beacon: hold the hill above the beach.' }] },
                    W('l1', 20, 'The first boats are landing!', group([['mangudai', 8], ['chukonu', 8], ['spearman', 8]], 'enemy', { fx: .16, fy: .6 }, 'ptc')),
                    W('l2', 150, 'More landing craft: crossbowmen and exploding bombs!', group([['chukonu', 12], ['fire_lancer', 8], ['mangudai', 10]], 'enemy', { fx: .14, fy: .5 }, 'ptc')),
                    W('l3', 270, 'The main force lands — a thousand men on the beach!', group([['chukonu', 14], ['mangudai', 12], ['fire_lancer', 8], ['spearman', 10]], 'enemy', { fx: .14, fy: .56 }, 'ptc')),
                    { id: 'beacon', when: { time: 400 }, do: [{ msg: 'The beacon is seen on the mainland. The warning has been given.', tone: 'green' }] }],
                victory: { title: 'The signal fire', text: ['Sō Sukekuni and every one of his men die on the hill. But the invaders lose a day on Tsushima and another on the island of Iki — where Taira no Kagetaka does the same — and the warning reaches the Dazaifu, the shogunate\'s office in Kyushu.', 'The Mongols sail on to Hakata Bay.'], scene: { seed: 902, tone: 'dusk', ground: 'coast', items: [{ k: 'fire', x: .8, y: .6, s: 1.4 }, { k: 'ship', x: .2, y: .7, s: .9, flag: '' }, crowd(.5, .9, 4, 1.1, '#a02020')] } }
            },
            {
                id: 'm2', layout: 'jpn_hakata', title: 'Hakata Bay', year: '19 November 1274', place: 'Hakata Bay, Kyushu', size: 'medium',
                briefing: ['The Mongol fleet is in Hakata Bay. The samurai of Kyushu — the gokenin — have gathered under Shōni Kagesuke at the Dazaifu. They are individually brave, but they are used to fighting in single combat with a herald to announce the name and ancestry of each warrior. The Mongols attack as a unit, to the sound of drums and gongs; their exploding iron bombs terrify the horses.',
                    'Build a camp at Hakozaki on the bay and raise an army of samurai and spearmen. Do not charge out in single combat: keep the line.'],
                hint: 'Horses panic at the iron bombs. Keep spearmen in front and use archers behind. The Mongols are strong on the open beach but weak in forest and village streets.',
                scene: { seed: 911, tone: 'storm', ground: 'coast', horizon: .46, items: [{ k: 'ship', x: .2, y: .66, s: 1, flag: '' }, { k: 'ship', x: .4, y: .7, s: .85, flag: '' }, { k: 'ship', x: .6, y: .68, s: .9, flag: '' }, crowd(.5, .88, 12, 1.1, '#a02020'), riders(.2, .82, 6, '#6a2a1a', 1, 1.2)] },
                start: { age: 2, res: { food: 500, wood: 500, gold: 250, stone: 100 } },
                enemies: [{ civ: 'mongols', diff: 'hard' }],
                objectives: [{ text: 'Raise 25 military units', type: 'army', n: 25 }, { text: 'Hold Hakozaki against the invaders (10 minutes)', type: 'survive', secs: 600 }, { text: 'Optional: drive the invaders back (kill 60)', type: 'kills', n: 60 }],
                triggers: [
                    { when: { time: 4 }, do: [hero('samurai', 'Shōni Kagesuke', 'shoni', 3, 1.3), { msg: 'Build a Barracks, a Stable and a Watch Tower. The Mongols are landing.' }] },
                    W('h1', 150, 'The Mongol vanguard lands — hold the line!', group([['mangudai', 10], ['chukonu', 10], ['spearman', 8]], 'enemy', 'etc', 'ptc')),
                    { id: 'bombs', when: { time: 240 }, do: [{ msg: 'Iron bombs! Your horses shy from the explosions!', tone: 'red' }, { debuff: { owner: 'player', cavalry: true, speed: .85, atk: .9 } }] },
                    W('h2', 270, 'Drums and gongs — the main Mongol host advances!', group([['chukonu', 14], ['fire_lancer', 10], ['mangudai', 12]], 'enemy', 'etc', 'ptc')),
                    W('h3', 450, 'Another landing at Akasaka!', group([['chukonu', 14], ['mangudai', 14], ['spearman', 10]], 'enemy', { fx: .1, fy: .3 }, 'ptc')),
                    { id: 'wind', when: { time: 570 }, do: [{ msg: 'A wind is rising: the Mongol ships are putting out from the shore...', tone: 'green' }] }],
                victory: { title: 'The fleet departs', text: ['That night the Mongol commanders withdraw to their ships, and a storm catches the fleet at sea: over a third of the force, mostly Koreans, drowns or is lost. In the morning, Hakata Bay is empty.', 'The shogunate has learned what a Mongol army can do. It begins at once to plan for the next one.'], scene: { seed: 912, tone: 'dawn', ground: 'coast', items: [{ k: 'ship', x: .84, y: .7, s: .5, flag: '' }, crowd(.1, .9, 12, 1.1, '#a02020'), riders(.4, .8, 6, '#6a2a1a', 1, 1.2)] } }
            },
            {
                id: 'm3', layout: 'jpn_wall', title: 'The Stone Wall', year: 'June – July 1281', place: 'Hakata Bay and Shika Island', size: 'medium',
                briefing: ['In 1275 and 1279, new Mongol envoys come to demand submission. Hōjō Tokimune has them executed. And the shogunate orders every warrior in Kyushu to build a wall: a stone barrier, over twenty kilometres long and two metres high, along the beaches of Hakata Bay, with the sea on one side and archers on the other.',
                    'In June 1281 the second invasion arrives: the Korean-Mongol East Route fleet lands on Shika Island and tries to take the beach. For two months the samurai hold the wall by day and raid the Mongol ships by night in small boats.',
                    'Build your own wall of palisades and towers, raise an army and, when the time comes, raid the beachhead.'],
                hint: 'The Mongol landing parties hit the beach in waves. Build palisade walls and towers where the sand meets the land: walls make their archers and cavalry far less effective.',
                scene: { seed: 921, tone: 'day', ground: 'coast', horizon: .46, items: [{ k: 'wall', x: .1, x2: .8, y: .8, s: .45, col: '#6a6a60' }, { k: 'ship', x: .4, y: .64, s: .9, flag: '' }, { k: 'ship', x: .7, y: .68, s: .8, flag: '' }, crowd(.2, .9, 10, 1.1, '#a02020'), riders(.1, .8, 6, '#6a2a1a', 1, 1.2)] },
                start: { age: 3, res: { food: 600, wood: 800, gold: 300, stone: 500 } },
                enemies: [{ civ: 'koreans', diff: 'hard' }, { civ: 'mongols', team: 2, diff: 'moderate' }],
                objectives: [{ text: 'Build 20 palisade wall segments', type: 'build', building: 'palisade_wall', n: 20 }, { text: 'Hold the wall for 8 minutes', type: 'holdFor', after: 'o0', secs: 480 }, { text: 'Raid the Shika Island beachhead: destroy the invaders\' camp', type: 'destroyTCs', after: 'o1' }],
                triggers: [
                    { when: { time: 5 }, do: [{ msg: 'Build palisade walls along the beach. The Korean-Mongol fleet is anchored offshore.' }] },
                    W('w1', 300, 'The first Mongol landing at the beach!', group([['war_wagon', 3], ['chukonu', 10], ['spearman', 8]], 'bot_1', 'etc', 'ptc')),
                    W('w2', 540, 'A night landing — they carry fire pots!', group([['chukonu', 12], ['mangudai', 10], ['spearman', 8]], 'bot_2', 'etc', 'ptc')),
                    W('w3', 780, 'The whole East Route force comes ashore!', group([['war_wagon', 4], ['chukonu', 14], ['mangudai', 12], ['spearman', 10]], 'bot_1', 'etc', 'ptc')),
                    WA('w4', 'o1', 60, 'The invaders try to break out of their beachhead!', group([['chukonu', 12], ['spearman', 12]], 'bot_1', 'etc', 'ptc'))],
                victory: { title: 'The beachhead is burned', text: ['Kōno Michiari and Takezaki Suenaga raid the ships at night in small boats, killing their crews and burning their rigging. The Mongols cannot hold a beachhead along a wall.', 'The East Route fleet gives up and retreats to Iki, and waits for the South Route fleet — a hundred thousand Chinese from the south — to join it. Together they anchor off Takashima.'], scene: { seed: 922, tone: 'fire', ground: 'coast', items: [{ k: 'fire', x: .5, y: .7, s: 1.2 }, { k: 'ship', x: .3, y: .68, s: .9, flag: '' }, crowd(.1, .9, 10, 1.1, '#a02020')] } }
            },
            {
                id: 'm4', layout: 'jpn_takashima', title: 'The Divine Wind', year: '15 August 1281', place: 'Takashima, Imari Bay', size: 'medium',
                briefing: ['The two great fleets — over 4,000 ships — have joined at Takashima, an island in Imari Bay. They are preparing a landing in Kyushu itself. The samurai have gathered at the shore. If the Mongols land in force there will be no stopping them.',
                    'Hold the shore until the Mongols are ready to land. You cannot know that in two days a typhoon is going to hit this coast.',
                    'Build up, hold the line and see what comes.'],
                hint: 'Two enemies arrive from different sides: the Chinese South Route force in the south, the Mongol-Korean force from the north. Keep your army between them and let them come one at a time.',
                scene: { seed: 931, tone: 'storm', ground: 'coast', horizon: .46, items: [{ k: 'ship', x: .2, y: .66, s: 1.1, flag: '' }, { k: 'ship', x: .35, y: .72, s: .9, flag: '' }, { k: 'ship', x: .5, y: .66, s: 1, flag: '' }, { k: 'ship', x: .12, y: .78, s: .8, flag: '' }, crowd(.7, .88, 10, 1.1, '#a02020'), riders(.62, .8, 5, '#6a2a1a', -1, 1.2)] },
                start: { age: 3, res: { food: 700, wood: 700, gold: 400, stone: 300 } },
                enemies: [{ civ: 'mongols', diff: 'hard' }, { civ: 'chinese', diff: 'hard' }],
                objectives: [{ text: 'Hold the shore until the storm comes (10 minutes)', type: 'survive', secs: 600 }, { text: 'Destroy the stranded invasion force (kill 90)', type: 'kills', n: 90, required: true, after: 'o0' }],
                triggers: [
                    { when: { time: 4 }, do: [{ msg: 'The great fleets are at anchor off the island. Prepare the shore.' }] },
                    W('t1', 240, 'The first landing parties!', group([['chukonu', 12], ['mangudai', 10], ['spearman', 10]], 'bot_1', 'etc', 'ptc')),
                    W('t2', 300, 'The Chinese South Route force lands in the south!', group([['chukonu', 12], ['fire_lancer', 8], ['spearman', 12]], 'bot_2', 'etc', 'ptc')),
                    W('t3', 480, 'Every ship is putting men ashore!', group([['chukonu', 14], ['mangudai', 12], ['fire_lancer', 10], ['spearman', 12]], 'bot_1', 'etc', 'ptc')),
                    { id: 'typhoon', when: { obj: 'o0' }, do: [{ flood: .6 }, { debuff: { owner: 'enemy', speed: .35, atk: .45 } }, { msg: 'A typhoon! The sky goes black and the sea rises — the invasion fleet is being smashed at anchor!', tone: 'green' }, ...group([['chukonu', 14], ['spearman', 14]], 'enemy', 'etc', 'ptc')] }],
                victory: { title: 'Kamikaze', text: ['On the night of 15 August 1281 a typhoon sweeps Imari Bay. By dawn thousands of ships are wrecks; tens of thousands of men are drowned. The survivors on the beach surrender or are killed.', 'Japan calls the storm kamikaze, "the divine wind", and for seven hundred years believes it was sent by the gods. The Mongols never come again.'], scene: { seed: 932, tone: 'dawn', ground: 'coast', items: [{ k: 'ship', x: .2, y: .74, s: .7, flag: '' }, { k: 'fire', x: .4, y: .78, s: .8 }, crowd(.6, .9, 10, 1.1, '#a02020')] } }
            }
        ]
    }, { tab: 'asia', at: [130.4, 33.6], region: { c: [129.8, 33.9], w: 4.4 }, missions: { m1: [129.3, 34.35, 'l'], m2: [130.4, 33.65, 'r'], m3: [130.05, 33.64, 'l'], m4: [129.9, 33.4, 'b'] } });
})();
