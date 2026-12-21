// ======================================================================
// v45.0 — CAMPAIGN: "Jalal ad-Din" (1221 – 1231) — the last Khwarazmshah
// Parwan 1221 (Shigi Qutuqu beaten); the Indus 24 Nov 1221 (Genghis Khan watches him leap the river); Garni 1225 (Georgians);
// Ahlat taken 2 Apr 1230 after an eight-month siege; Yassıçemen 10 Aug 1230 (beaten by Kayqubad & al-Ashraf); killed by a Kurdish bandit Aug 1231.
// ======================================================================
(function () {
    const X = window.MAPX33, C = window.C37; if (!X || !C || typeof registerCampaign !== 'function') return;
    const { crowd, riders, S, group, hero, boss, W, WA, stream } = C, L = X.layouts;
    L.jal_parwan = {
        params: { label: 'The valley of Parwan (1221)', pal: 'alpine', rock: 'dry', wood: 0.8, deer: 1 },
        spawn: { player: [.22, .56], bot_1: [.84, .36] },
        paint(g) {
            g.edgeWalls({ n: 6, s: 6, w: 4, e: 4 }, 'cliff', [['e', .36, .12], ['w', .56, .12]]);
            g.band([[.5, .0], [.54, .3], [.48, .55], [.54, .8], [.5, 1.0]], 2.4, 'water', { wob: .8 }); g.ford(.52, .34, 4, 4); g.ford(.5, .62, 4, 4);
            g.hill(.22, .56, 9, .7); g.hill(.84, .36, 9, .7); g.hill(.4, .22, 8, .6); g.hill(.66, .84, 8, .6);
            g.band([[.22, .56], [.4, .5], [.52, .36], [.7, .36], [.84, .36]], 2.4, 'dirt', { wob: .5 });
        },
        forests: [[.36, .84, 10], [.66, .16, 10], [.9, .7, 8]]
    };
    L.jal_indus = {
        params: { label: 'The bank of the Indus (1221)', pal: 'steppe', rock: 'dry', wood: 0.3, deer: 1 },
        spawn: { player: [.74, .5], bot_1: [.12, .4] },
        paint(g) {
            g.where((fx, fy) => fx > .95 + .01 * Math.sin(fy * 13), 'water'); g.where((fx, fy) => fx > .9 && fx < .95 && (fy < .2 || fy > .8), 'water');
            g.band([[.86, .0], [.9, .25]], 3, 'cliff', { wob: .8 }); g.band([[.88, 1.0], [.9, .75]], 3, 'cliff', { wob: .8 });
            g.band([[.9, .3], [.92, .5], [.9, .7]], 3.4, 'cliff', { wob: .6 });  // a cliff on the bank — the leap
            g.where((fx, fy) => Math.abs(fx - .91) < .03 && Math.abs(fy - .5) < .03, 'dirt', { force: true });
            g.edgeWalls({ n: 3, s: 3, w: 3 }, 'cliff', [['w', .4, .14]]);
            g.hill(.74, .5, 8, .5); g.hill(.12, .4, 8, .5); g.hill(.44, .2, 8, .3); g.hill(.44, .8, 8, .3);
            g.band([[.12, .4], [.4, .46], [.6, .5], [.74, .5], [.91, .5]], 2.6, 'dirt', { wob: .4 });
        },
        forests: [[.4, .66, 6], [.54, .24, 6]]
    };
    L.jal_garni = {
        params: { label: 'The Garni gorge (1225)', pal: 'alpine', rock: 'alpine', wood: 1.0, deer: 1 },
        spawn: { player: [.2, .64], bot_1: [.82, .34], bot_2: [.76, .8] },
        paint(g) {
            g.edgeWalls({ n: 6, s: 5, w: 4, e: 5 }, 'cliff', [['e', .34, .12], ['w', .64, .12], ['s', .8, .1]]);
            g.band([[.46, .0], [.44, .25], [.5, .5], [.44, .75], [.48, 1.0]], 2.4, 'water', { wob: .9 }); g.ford(.45, .3, 4, 4); g.ford(.49, .6, 4, 4);
            g.hill(.2, .64, 10, .8); g.hill(.82, .34, 10, .9); g.hill(.76, .8, 8, .6); g.hill(.36, .2, 8, .6);
            g.band([[.2, .64], [.34, .56], [.45, .3], [.62, .32], [.82, .34]], 2.4, 'dirt', { wob: .5 });
        },
        forests: [[.34, .86, 10], [.62, .56, 10], [.9, .6, 8]]
    };
    L.jal_ahlat = {
        params: { label: 'Ahlat on Lake Van (1229–30)', pal: 'steppe', rock: 'red', wood: 0.4, deer: 1 },
        spawn: { player: [.22, .56], bot_1: [.8, .48] },
        paint(g) {
            const shore = fy => 0.92 + 0.012 * Math.sin(fy * 17) + 0.04 * Math.exp(-Math.pow((fy - 0.5) / 0.22, 2));
            g.where((fx, fy) => fx > shore(fy), 'water'); g.shore(1, 'sand');
            g.edgeWalls({ n: 4, s: 4, w: 4 }, 'cliff', [['w', .56, .12]]);
            g.band([[.52, .0], [.5, .3], [.56, .55], [.5, .8], [.54, 1.0]], 2.4, 'water', { wob: .7 }); g.ford(.5, .34, 4, 4); g.ford(.55, .62, 4, 4);
            g.hill(.8, .48, 9, .8); g.hill(.22, .56, 8, .5); g.hill(.36, .18, 8, .4); g.hill(.36, .86, 8, .4);
            g.band([[.22, .56], [.4, .5], [.52, .36], [.68, .44], [.8, .48]], 2.4, 'dirt', { wob: .5 });
        },
        forests: [[.3, .78, 8], [.7, .8, 8], [.66, .16, 8]]
    };
    L.jal_yassi = {
        params: { label: 'Yassıçemen, near Erzincan (1230)', pal: 'steppe', rock: 'dry', wood: 0.4, deer: 1.2 },
        spawn: { player: [.24, .56], bot_1: [.84, .3], bot_2: [.84, .78] },
        paint(g) {
            g.edgeWalls({ n: 4, s: 4, w: 3, e: 4 }, 'cliff', [['e', .3, .12], ['e', .78, .12], ['w', .56, .14]]);
            g.band([[.56, .0], [.52, .3], [.58, .55], [.52, .8], [.56, 1.0]], 2.4, 'water', { wob: .8 }); g.ford(.54, .34, 5, 5); g.ford(.56, .64, 5, 5);
            g.hill(.24, .56, 9, .5); g.hill(.84, .3, 9, .6); g.hill(.84, .78, 9, .6); g.hill(.4, .2, 8, .4);
            g.band([[.24, .56], [.4, .5], [.54, .34], [.7, .3], [.84, .3]], 2.4, 'dirt', { wob: .5 }); g.band([[.4, .52], [.56, .64], [.7, .74], [.84, .78]], 2.4, 'dirt', { wob: .5 });
        },
        forests: [[.36, .84, 8], [.4, .2, 8], [.7, .56, 8]]
    };

    C.reg({
        id: 'jalal', civ: 'persians', title: 'Jalal ad-Din', years: '1221 – 1231', carry: { cap: 5 }, easyUnit: 'war_elephant',
        blurb: ['In 1219 Genghis Khan sends a caravan to the Khwarazmian Empire, the biggest Muslim state of the east. The governor of Otrar kills the merchants; the Shah refuses to apologise. By 1221 the Empire is in ruins, the Shah is dead on a Caspian island, and the only man still fighting is his eldest son, Jalal ad-Din Mingburnu.',
            'For ten years he will march up and down the Muslim world, always one step ahead of the Mongols and always on the edge of disaster: a victory in Afghanistan, a leap into the Indus, a kingdom won in Azerbaijan and lost to a coalition of his fellow Muslims.',
            'You play the Persians (Khwarazmians): heavy cavalry, archers and war elephants — a good army with a great general and no friends.'],
        epilogue: 'In August 1231 a Kurdish bandit whose brother Jalal had killed stabbed him in the mountains near Mayyafariqin. The Mongols were at the gates of Persia by the following year. The thirteenth-century biographer al-Nasawi, who served him, wrote that Jalal ad-Din "was brave, a good horseman and deeply attached to his people" — but "a man who never listened to advice".',
        missions: [
            {
                id: 'm1', layout: 'jal_parwan', title: 'Parwan', year: 'Spring 1221', place: 'The valley of Parwan, Afghanistan', size: 'medium',
                briefing: ['The army of the Khwarazmshah has collapsed. Samarkand and Bukhara have fallen. Jalal ad-Din has escaped to Ghazni and raised an army of 60,000 Turks, Afghans and Persians. A Mongol force under Shigi Qutuqu, Genghis Khan\'s adopted brother, has been sent to hunt him down — and is besieging the fortress of Walian.',
                    'Build your camp in the valley, raise an army and strike the Mongols hard. No Muslim army has ever beaten them in the field. Jalal ad-Din means to be the first.'],
                hint: 'The Mongols are fast light cavalry. Use your archers and war elephants to blunt the first charge, and keep your heavy horse back for the counter-attack.',
                scene: { seed: 801, tone: 'dawn', ground: 'land', horizon: .45, mountains: 2, items: [{ k: 'cliff', side: 'l', h: 130, col: '#2a2420' }, { k: 'cliff', side: 'r', h: 120, col: '#2a2420' }, crowd(.1, .9, 12, 1.1, '#2a7a3a'), riders(.4, .78, 8, '#3a2a1a', 1, 1.2), { k: 'flag', x: .14, y: .84, s: 1.4, col: '#2a7a3a' }] },
                start: { age: 3, res: { food: 600, wood: 500, gold: 400, stone: 150 } },
                enemies: [{ civ: 'mongols', diff: 'hard' }],
                objectives: [{ text: 'Raise an army of 35 military units', type: 'army', n: 35 }, { text: 'Defeat the Mongol army (kill 55)', type: 'kills', n: 55, required: true }, { text: 'Destroy the Mongol camp', type: 'destroyTCs' }],
                triggers: [
                    { when: { time: 2 }, do: [hero('knight', 'Jalal ad-Din Mingburnu', 'jalal', 3, 1.3)] },
                    W('m1', 240, 'Shigi Qutuqu\'s first column!', group([['mangudai', 10], ['cavalry_archer', 8]], 'enemy', 'etc', 'ptc')),
                    W('m2', 420, 'Mongol heavy cavalry!', group([['mangudai', 12], ['knight', 6], ['cavalry_archer', 10]], 'enemy', 'etc', 'ptc')),
                    W('m3', 640, 'Shigi Qutuqu commits everything!', group([['mangudai', 16], ['knight', 8], ['cavalry_archer', 12]], 'enemy', 'etc', 'ptc'))],
                victory: { title: 'The Mongols are beaten', text: ['The Mongols are defeated, with heavy losses. It is the first time in a generation that a Muslim army has beaten them in open battle, and the news spreads across the East.', 'But the victory splits the Muslim army: the Turkish and Afghan commanders quarrel over the plunder and one of them even strikes Jalal\'s commander with a whip. Half of his army departs the next morning, and Genghis Khan himself is on the march.'], scene: { seed: 802, tone: 'day', ground: 'land', mountains: 1.8, items: [crowd(.1, .9, 12, 1.1, '#2a7a3a'), riders(.4, .78, 8, '#3a2a1a', 1, 1.2), { k: 'flag', x: .2, y: .84, s: 1.5, col: '#2a7a3a' }] } }
            },
            {
                id: 'm2', layout: 'jal_indus', title: 'The Leap of Jalal ad-Din', year: '24 November 1221', place: 'The bank of the Indus', size: 'medium', noBase: true, noTCOK: true,
                briefing: ['Genghis Khan has caught Jalal ad-Din with his back to the Indus. The river is wide and fast, and his army is small: about four thousand men against Genghis\'s tens of thousands. Jalal ad-Din has no boats. He can only fight.',
                    'He drew up his army in a half-circle with its flanks on the river, and his own banner at the centre. The Mongols come on in a flood. When the line breaks, Jalal ad-Din will do something that Genghis Khan will remember to the end of his life.',
                    'Hold the half-circle until the line is lost, then break for the marked cliff over the river with Jalal alive.'],
                hint: 'The first objective is to hold for 7 minutes. Then fight to the marked cliff (east, on the river). Jalal ad-Din (★) must be at the cliff.',
                scene: { seed: 811, tone: 'dusk', ground: 'land', horizon: .45, items: [{ k: 'cliff', side: 'r', h: 100, col: '#241c18' }, crowd(.4, .86, 12, 1.1, '#2a7a3a'), { k: 'hero', x: .6, y: .9, s: 2.2, cloak: '#2a7a3a', dir: -1 }, riders(.2, .74, 10, '#3a2a1a', 1, 1.1)] },
                start: { age: 3, res: { food: 0, wood: 0, gold: 0, stone: 0 } },
                setup: [hero('knight', 'Jalal ad-Din Mingburnu', 'jalal', 3.5, 1.3), group([['knight', 12], ['archer', 14], ['spearman', 14], ['cavalry_archer', 8], ['war_elephant', 3]], 'player', 'ptc')].flat(),
                enemies: [{ civ: 'mongols', diff: 'hard' }],
                lose: { tcLost: false, tag: 'jalal', tagText: 'Jalal ad-Din has been killed or taken.', allDead: true },
                objectives: [{ text: 'Hold the half-circle against the Mongol host (7 minutes)', type: 'survive', secs: 420 }, { text: 'Fight to the cliff on the river (east) with Jalal ad-Din alive', type: 'reach', at: { fx: .91, fy: .5 }, r: 160, tag: 'jalal', after: 'o0' }],
                triggers: [
                    W('i1', 30, 'The Mongols are advancing in a vast crescent!', group([['mangudai', 12], ['cavalry_archer', 12], ['spearman', 8]], 'enemy', 'etc', 'ptc')),
                    W('i2', 140, 'Genghis Khan commits his reserves!', group([['mangudai', 14], ['knight', 8], ['cavalry_archer', 12]], 'enemy', 'etc', 'ptc')),
                    W('i3', 260, 'The Mongol guard — the keshik — attacks!', group([['keshik', 8], ['mangudai', 14], ['cavalry_archer', 12]], 'enemy', 'etc', 'ptc')),
                    { id: 'crack', when: { obj: 'o0' }, do: [{ msg: 'The line is breaking! To the river — Jalal ad-Din, to the cliff!', tone: 'red' }, ...group([['mangudai', 14], ['cavalry_archer', 10], ['knight', 6]], 'enemy', 'etc', 'ptc')] }],
                victory: { title: 'The leap', text: ['Jalal ad-Din throws away his shield, spurs his horse off the cliff and swims it across the Indus under a rain of arrows. On the far bank he holds up his drenched banner and shakes the water out of his quiver.', 'Genghis Khan stops his archers from following. "Such a son a father should have," he tells his sons, and adds: "He will do much harm to us yet." He forbids the army to cross.'], scene: { seed: 812, tone: 'dawn', ground: 'coast', items: [{ k: 'hero', x: .66, y: .76, s: 2, cloak: '#2a7a3a' }, riders(.3, .78, 6, '#3a2a1a', 1, 1.1)] } }
            },
            {
                id: 'm3', layout: 'jal_garni', title: 'The Gorge of Garni', year: '1225', place: 'Garni, Armenia', size: 'medium',
                briefing: ['Jalal ad-Din has spent three years in India, fighting local princes and watching the Mongols from far away. He has returned to Persia, seized Isfahan, Shiraz and Tabriz and set up a kingdom in Azerbaijan. His next target is Georgia, the strongest Christian kingdom in the Caucasus, which has been trying to make peace with the Mongols.',
                    'The Georgians have a large army under the atabeg Ivane, the Armenian commander Avag and the commander-in-chief of the Queen Rusudan, and they are marching on his base. Raise your camp in the gorge, bring up the war elephants and smash the Georgian army in the hills.'],
                hint: 'Two enemies: the Georgians (heavy knights) from the north-east, and an Armenian contingent from the south. They are not working together, so beat one at a time.',
                scene: { seed: 821, tone: 'day', ground: 'land', horizon: .45, mountains: 2.2, items: [{ k: 'castle', x: .8, y: .56, s: .7, col: '#2a2420' }, crowd(.1, .9, 12, 1.1, '#2a7a3a'), riders(.4, .8, 8, '#3a2a1a', 1, 1.2), { k: 'flag', x: .16, y: .84, s: 1.4, col: '#2a7a3a' }, { k: 'cliff', side: 'r', h: 130, col: '#1e2430' }] },
                start: { age: 3, res: { food: 700, wood: 600, gold: 500, stone: 200 } },
                enemies: [{ civ: 'georgians', diff: 'hard' }, { civ: 'armenians', diff: 'standard' }],
                objectives: [{ text: 'Train 4 War Elephants', type: 'train', unit: 'war_elephant', n: 4 }, { text: 'Break the Georgian and Armenian armies (kill 60)', type: 'kills', n: 60, required: true }, { text: 'Destroy the Georgian camp', type: 'destroyTCs' }],
                triggers: [
                    { when: { time: 2 }, do: [hero('knight', 'Jalal ad-Din Mingburnu', 'jalal', 3, 1.3)] },
                    W('g1', 300, 'The Georgian vanguard under Ivane!', group([['monaspa', 6], ['knight', 8], ['spearman', 10]], 'bot_1', 'etc', 'ptc')),
                    W('g2', 480, 'The Armenians come up the south valley!', group([['composite_bowman', 10], ['spearman', 10], ['knight', 4]], 'bot_2', { fx: .76, fy: .8 }, 'ptc')),
                    W('g3', 720, 'The whole Georgian host charges!', group([['monaspa', 10], ['knight', 12], ['spearman', 12], ['archer', 8]], 'bot_1', 'etc', 'ptc'))],
                victory: { title: 'Garni', text: ['The Georgian army is destroyed in the gorge. In March 1226 Jalal ad-Din takes Tbilisi and has its Christians put to the sword — a stain on his name that his own chronicler records without comment.', 'He is now the master of Azerbaijan, Armenia and Georgia: the strongest Muslim ruler in the East. He does not know that this is also the high-water mark of his career.'], scene: { seed: 822, tone: 'dusk', ground: 'land', items: [{ k: 'castle', x: .72, y: .58, s: .7, col: '#2a2420' }, crowd(.1, .9, 12, 1.1, '#2a7a3a'), { k: 'fire', x: .82, y: .72, s: 1 }] } }
            },
            {
                id: 'm4', layout: 'jal_ahlat', title: 'The Siege of Ahlat', year: '1229 – 2 April 1230', place: 'Ahlat, on Lake Van', size: 'medium',
                briefing: ['Ahlat, the great walled city on the shore of Lake Van, belongs to the Ayyubid prince al-Ashraf of Damascus. Jalal ad-Din has been trying to take it for years: it is the key to eastern Anatolia, and a fine base from which to resist the Mongols.',
                    'The siege goes on all through the winter of 1229–30, in deep snow, with shortages on both sides. When the city finally falls in April, the garrison will be too weak to hold its walls — and the army will be too hungry to be restrained.',
                    'Build your camp, raise rams and siege towers and starve the city out.'],
                hint: 'Ahlat\'s walls are stout. Rams and mangonels are your best tools; keep archers behind them against the garrison\'s sorties.',
                scene: { seed: 831, tone: 'storm', ground: 'snow', horizon: .45, items: [{ k: 'castle', x: .78, y: .58, s: .9, col: '#3a3430' }, { k: 'wall', x: .6, x2: .98, y: .64, s: .6, col: '#3a3430' }, crowd(.06, .9, 12, 1.1, '#2a7a3a'), { k: 'treb', x: .38, y: .76, s: 1.2 }] },
                start: { age: 3, res: { food: 700, wood: 700, gold: 400, stone: 300 } },
                enemies: [{ civ: 'saracens', diff: 'hard', age: 3 }],
                objectives: [{ text: 'Build a Siege Workshop and train 3 battering rams', type: 'train', unit: 'battering_ram', n: 3 }, { text: 'Storm Ahlat: destroy the city\'s Town Center', type: 'destroyTCs' }],
                triggers: [
                    { when: { time: 2 }, do: [hero('knight', 'Jalal ad-Din Mingburnu', 'jalal', 3, 1.3)] },
                    W('s1', 300, 'The garrison sorties!', group([['mameluke', 6], ['spearman', 10], ['archer', 8]], 'enemy', 'etc', 'ptc')),
                    W('s2', 600, 'A relief column from Damascus!', group([['mameluke', 10], ['camel_rider', 6], ['spearman', 10]], 'enemy', { fx: .96, fy: .1 }, 'ptc')),
                    { id: 'sack', when: { obj: 'o1' }, do: [{ dialog: { kick: 'Choice', title: 'The captured city', scene: { seed: 832, tone: 'fire', ground: 'land', items: [{ k: 'fire', x: .5, y: .76, s: 1.6 }, { k: 'hero', x: .3, y: .9, s: 2, cloak: '#2a7a3a' }] }, text: ['The walls are down. After eight months of cold and hunger, Jalal ad-Din\'s army wants its reward; his emirs say that no Mongol ever held back from a conquered city.', 'The citizens will not forget what comes next.'], choices: [{ text: 'Let the army plunder', note: '+800 gold now, but the neighbouring Muslim rulers will unite against you at Yassıçemen.', set: { plundered: true }, pick: 'plunder', do: [{ res: { gold: 800, food: 400 } }, { msg: 'Ahlat is sacked.', tone: 'red' }] }, { text: 'Restore order at once', note: 'The army grumbles but obeys. No extra enemies later — and Ahlat\'s elders will remember.', set: { plundered: false }, pick: 'order', do: [{ msg: 'Order is restored. The market opens.', tone: 'green' }] }] } }] }],
                victory: { title: 'Ahlat falls', text: ['The city falls on 2 April 1230. Jalal ad-Din has won an important prize, but he has made an enemy of the Ayyubid ruler of Syria, and of the Seljuk sultan of Rum, Kayqubad.', 'Both will march against him.'], scene: { seed: 833, tone: 'day', ground: 'snow', items: [{ k: 'castle', x: .72, y: .56, s: .8, col: '#3a3430' }, { k: 'flag', x: .72, y: .4, s: 1.4, col: '#2a7a3a' }, crowd(.1, .9, 12, 1.1, '#2a7a3a')] } }
            },
            {
                id: 'm5', layout: 'jal_yassi', title: 'Yassıçemen', year: '10 August 1230', place: 'Near Erzincan, Anatolia', size: 'medium',
                briefing: f => ['Sultan Kayqubad of Rum and al-Ashraf of Damascus have joined forces against Jalal ad-Din, and have bribed some of his emirs to desert on the eve of battle. ' + (f.plundered ? 'The sack of Ahlat has made things much worse: the Muslim rulers, who might otherwise have stood aside, have come in full force.' : 'The restraint at Ahlat means that fewer rulers join the coalition against you, but the Sultan\'s army is strong enough.'),
                    'Both armies are camped on the plain of Yassıçemen. Defend your camp for as long as you can: the army is not what it was, and the Mongols are only a few months away.'],
                hint: 'Two armies attack from different sides. Half your emirs will desert at the 6-minute mark — your army will be weaker for the rest of the mission.',
                scene: { seed: 841, tone: 'storm', ground: 'land', horizon: .46, items: [riders(.2, .78, 8, '#3a2a1a', 1, 1.2), crowd(.6, .84, 14, 1.0, '#b8a060'), { k: 'flag', x: .74, y: .68, s: 1.4, col: '#b81c1c' }, { k: 'flag', x: .86, y: .7, s: 1.2, col: '#2a5a8a' }] },
                start: { age: 4, res: { food: 700, wood: 600, gold: 500, stone: 200 } },
                enemies: [{ civ: 'turks', diff: 'hard' }, { civ: 'saracens', diff: 'hard' }],
                objectives: [{ text: 'Survive the coalition attack (10 minutes)', type: 'survive', secs: 600 }, { text: 'Optional: break the coalition armies (kill 70)', type: 'kills', n: 70 }],
                triggers: [
                    { when: { time: 2 }, do: [hero('knight', 'Jalal ad-Din Mingburnu', 'jalal', 3, 1.3)] },
                    { when: { time: 4 }, do: [{ msg: 'Prepare the camp: two armies are marching from east and west.' }] },
                    W('y1', 240, 'The Seljuk Sultan\'s vanguard!', group([['janissary', 6], ['sipahi', 8], ['archer', 8]], 'bot_1', 'etc', 'ptc')),
                    W('y2', 300, 'Al-Ashraf\'s Syrian cavalry!', group([['mameluke', 8], ['camel_rider', 6], ['spearman', 10]], 'bot_2', 'etc', 'ptc')),
                    { id: 'desert', when: { time: 360 }, do: [{ msg: 'Several emirs have deserted overnight! The army is wavering.', tone: 'red' }, { debuff: { owner: 'player', speed: .9, atk: .85 } }] },
                    W('y3', 450, 'The combined host moves in for the kill!', group([['janissary', 10], ['sipahi', 10], ['mameluke', 8], ['spearman', 12]], 'bot_1', 'etc', 'ptc')),
                    { id: 'plund', when: { all: [{ flag: 'plundered' }, { time: 200 }] }, do: [{ spawn: { type: 'mameluke', owner: 'bot_2', n: 8, at: 'etc', attack: 'ptc' } }] }],
                victory: { title: 'The army scatters', text: ['Jalal ad-Din\'s army breaks and flees. He escapes with a few followers into the mountains, but Kayqubad and al-Ashraf do not pursue him. They return to their own lands.', 'The Mongol army under Chormaqan will find him a year later in the mountains of Kurdistan, and an unknown Kurd will kill him on a hillside. His empire is gone: the Mongols have the whole of Persia.'], scene: { seed: 842, tone: 'dusk', ground: 'land', items: [{ k: 'hero', x: .5, y: .9, s: 2.1, cloak: '#2a7a3a' }, riders(.2, .8, 4, '#3a2a1a', 1, 1.1), { k: 'tree', x: .9, y: .66, s: 1.6 }] } }
            }
        ]
    }, { tab: 'asia', at: [61.0, 38.5], region: { c: [57.5, 36.5], w: 46 }, missions: { m1: [69.2, 35.1, 'r'], m2: [72.0, 33.9, 'b'], m3: [44.73, 40.11, 't'], m4: [42.49, 38.75, 'b'], m5: [39.5, 39.75, 'l'] } });
})();
