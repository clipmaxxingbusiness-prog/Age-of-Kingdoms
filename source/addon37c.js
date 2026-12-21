// ======================================================================
// v45.0 — CAMPAIGN: "The Hauteville Brothers" (1041 – 1139)
// History checked from memory + Wikipedia, Dec 2026: Montemaggiore 4 May 1041; Civitate 18 Jun 1053 (Leo IX captured); Cerami 1063 (Roger, 136 knights);
// Bari siege Aug 1068 – Apr 1071; Dyrrhachium 18 Oct 1081 (Varangian Guard destroyed, Sikelgaita); Roger II crowned 25 Dec 1130; Galluccio 22 Jul 1139 (Treaty of Mignano 25 Jul) (Innocent II captured).
// ======================================================================
(function () {
    const X = window.MAPX33, C = window.C37; if (!X || !C || typeof registerCampaign !== 'function') return;
    const { crowd, riders, S, group, hero, boss, W, WA, stream } = C, L = X.layouts;
    L.hau_melfi = {
        params: { label: 'Apulia — Melfi (1041)', pal: 'med', rock: 'lime', wood: 0.8, deer: 1 },
        spawn: { player: [.2, .6], bot_1: [.84, .28] },
        paint(g) {
            g.edgeWalls({ n: 4, s: 4, w: 4, e: 4 }, 'cliff', [['e', .28, .12], ['w', .6, .12]]);
            g.band([[.52, .0], [.5, .25], [.56, .5], [.5, .75], [.54, 1.0]], 2.6, 'water', { wob: .8 }); g.ford(.5, .3, 4, 4); g.ford(.55, .6, 4, 4);
            g.hill(.2, .6, 10, .8); g.hill(.84, .28, 9, .6); g.hill(.34, .2, 8, .5); g.hill(.7, .8, 8, .5);
            g.band([[.2, .6], [.38, .5], [.5, .3], [.7, .3], [.84, .28]], 2.4, 'dirt', { wob: .5 });
        },
        forests: [[.34, .82, 12], [.7, .56, 12], [.4, .22, 12], [.9, .6, 10]]
    };
    L.hau_civitate = {
        params: { label: 'Civitate, on the Fortore (1053)', pal: 'med', rock: 'lime', wood: 0.4, deer: 1.2 },
        spawn: { player: [.2, .56], bot_1: [.82, .42] },
        paint(g) {
            g.edgeWalls({ n: 3, s: 3, w: 3, e: 3 }, 'cliff', [['e', .42, .14], ['w', .56, .14]]);
            g.band([[.52, .0], [.5, .3], [.56, .55], [.5, .8], [.53, 1.0]], 2.4, 'water', { wob: .8 }); g.ford(.51, .34, 5, 5); g.ford(.55, .6, 5, 5);
            g.hill(.2, .56, 8, .45); g.hill(.82, .42, 9, .7); g.hill(.66, .16, 7, .4); g.hill(.3, .86, 7, .4);
            g.band([[.2, .56], [.4, .5], [.51, .34], [.7, .42], [.82, .42]], 2.4, 'dirt', { wob: .5 });
        },
        forests: [[.4, .8, 10], [.66, .74, 10], [.3, .22, 10]]
    };
    L.hau_cerami = {
        params: { label: 'Cerami, Sicily (1063)', pal: 'med', rock: 'lime', wood: 0.7, deer: 0.8 },
        spawn: { player: [.18, .7], bot_1: [.82, .26] },
        paint(g) {
            g.edgeWalls({ n: 5, s: 5, w: 4, e: 4 }, 'cliff', [['e', .26, .12], ['w', .7, .12]]);
            g.band([[.0, .4], [.2, .42], [.42, .44], [.6, .5], [.8, .6], [1.0, .6]], 2.2, 'water', { wob: .7 }); g.ford(.28, .43, 4, 4); g.ford(.7, .56, 4, 4);
            g.hill(.18, .7, 10, .95); g.hill(.82, .26, 10, .7); g.hill(.5, .72, 8, .6); g.hill(.46, .2, 8, .6); g.hill(.9, .8, 7, .5);
            g.band([[.18, .7], [.34, .56], [.5, .46], [.66, .4], [.82, .26]], 2.4, 'dirt', { wob: .5 });
        },
        forests: [[.3, .86, 10], [.64, .8, 10], [.34, .2, 10]]
    };
    L.hau_bari = {
        params: { label: 'Bari (1068–71)', pal: 'med', rock: 'lime', wood: 0.6, deer: 0.8 },
        spawn: { player: [.2, .46], bot_1: [.8, .5] },
        paint(g) {
            const coast = fy => 0.9 + 0.012 * Math.sin(fy * 17) + 0.05 * Math.exp(-Math.pow((fy - 0.5) / 0.2, 2));
            g.where((fx, fy) => fx > coast(fy), 'water'); g.blob(.96, .5, 4, 9, 'water'); g.shore(1, 'sand');
            g.edgeWalls({ n: 4, s: 4, w: 4 }, 'cliff', [['w', .46, .12]]);
            g.band([[.55, .0], [.52, .3], [.58, .5], [.52, .75], [.56, 1.0]], 2.4, 'water', { wob: .6 }); g.ford(.53, .35, 4, 4); g.ford(.56, .62, 4, 4);
            g.hill(.2, .46, 9, .6); g.hill(.8, .5, 7, .5); g.hill(.35, .85, 8, .4); g.hill(.35, .14, 8, .4);
            g.band([[.2, .46], [.4, .46], [.53, .4], [.7, .46], [.8, .5]], 2.4, 'dirt', { wob: .4 });
        },
        forests: [[.3, .26, 10], [.3, .72, 10], [.7, .8, 10]]
    };
    L.hau_dyrrhachium = {
        params: { label: 'Dyrrhachium (1081)', pal: 'med', rock: 'lime', wood: 0.8, deer: 1 },
        spawn: { player: [.4, .58], bot_1: [.12, .44] },
        paint(g) {
            const coast = fy => 0.06 + 0.012 * Math.sin(fy * 15) + 0.03 * Math.exp(-Math.pow((fy - 0.45) / 0.15, 2));
            g.where((fx, fy) => fx < coast(fy), 'water'); g.shore(1, 'sand');
            g.edgeWalls({ n: 4, s: 4, e: 4 }, 'cliff', [['e', .5, .16]]);
            g.band([[.6, .0], [.64, .25], [.58, .55], [.64, .8], [.6, 1.0]], 2.4, 'water', { wob: .7 }); g.ford(.63, .3, 4, 4); g.ford(.6, .62, 4, 4);
            g.hill(.12, .44, 8, .7); g.hill(.4, .58, 8, .5); g.hill(.8, .22, 8, .5); g.hill(.82, .8, 8, .5);
            g.band([[.12, .44], [.3, .5], [.45, .54], [.63, .3], [.9, .5]], 2.4, 'dirt', { wob: .5 });
        },
        forests: [[.3, .84, 10], [.34, .2, 10], [.74, .6, 12], [.9, .2, 10]]
    };
    L.hau_galluccio = {
        params: { label: 'Galluccio, Campania (1139)', pal: 'euro', rock: 'grey', wood: 1.2, deer: 1 },
        spawn: { player: [.2, .66], bot_1: [.8, .34] },
        paint(g) {
            g.edgeWalls({ n: 5, s: 5, w: 4, e: 4 }, 'cliff', [['e', .34, .12], ['w', .66, .12]]);
            g.band([[.46, .0], [.5, .3], [.44, .55], [.5, .8], [.46, 1.0]], 2.4, 'water', { wob: .8 }); g.ford(.49, .36, 4, 4); g.ford(.46, .68, 4, 4);
            g.hill(.2, .66, 10, .8); g.hill(.8, .34, 10, .8); g.hill(.62, .8, 8, .6); g.hill(.36, .16, 8, .6);
            g.band([[.2, .66], [.36, .6], [.49, .4], [.66, .38], [.8, .34]], 2.4, 'dirt', { wob: .5 });
        },
        forests: [[.34, .86, 14], [.7, .12, 14], [.62, .5, 12], [.14, .3, 12]]
    };

    C.reg({
        id: 'hauteville', civ: 'sicilians', title: 'The Hauteville Brothers', years: '1041 – 1139', carry: { cap: 5 }, easyUnit: 'knight',
        blurb: ['In 1016 forty Norman pilgrims, returning from Jerusalem, stop at Salerno and help beat off a raid by Saracen pirates. The grateful Lombards beg them to stay. Word spreads in Normandy that southern Italy is a land of rich, weak princes.',
            'Twelve sons of a minor knight, Tancred de Hauteville, will take their chance. Over a century they and their sons turn mercenary bands into a duchy and then a kingdom — fighting Byzantines, Lombards, Arabs and a Pope, and borrowing something from each of them.',
            'You play the Normans of the south: heavy cavalry, sworn serjeants and fast-learning castle builders.'],
        epilogue: 'The Kingdom of Sicily Roger created, with its Latin, Greek and Arabic chancery and its mosaic-covered chapels, was one of the most remarkable states of the medieval world. It lasted until the Hohenstaufen took it in 1194 — and its cultural wealth shaped the European Renaissance.',
        missions: [
            {
                id: 'm1', layout: 'hau_melfi', title: 'The Mercenaries of Melfi', year: '1041', place: 'Apulia, Melfi and the Ofanto', size: 'medium',
                briefing: ['The Lombard cities of Apulia have rebelled against the Byzantine Empire and hired a band of Norman knights to fight for them. Their leaders are two of the Hauteville brothers: William "Iron Arm" and Drogo, sons of Tancred. They are all landless younger sons, and an army of Byzantine soldiers stands between them and what they want.',
                    'Build a base at Melfi, raise your horsemen and prove at Montemaggiore that a few hundred men on big horses can break an empire\'s provincial army.'],
                hint: 'Knights are expensive but devastating. Keep spearmen in front of them: the Byzantines have cataphracts and archers.',
                scene: { seed: 401, tone: 'dawn', ground: 'land', horizon: .5, mountains: .9, items: [riders(.22, .78, 8, '#4a4a52', 1, 1.2), crowd(.08, .9, 8, 1.1), { k: 'flag', x: .12, y: .86, s: 1.3, col: '#b5262a' }, { k: 'castle', x: .84, y: .5, s: .55, col: '#2e2018' }, { k: 'tree', x: .94, y: .64, s: 1.5 }] },
                start: { age: 2, res: { food: 450, wood: 400, gold: 200, stone: 100 } },
                enemies: [{ civ: 'byzantines', diff: 'standard' }],
                objectives: [{ text: 'Train 12 knights', type: 'train', unit: 'knight', n: 12 }, { text: 'Break the Catepan\'s army (kill 40)', type: 'kills', n: 40, required: true }, { text: 'Destroy the Byzantine camp', type: 'destroyTCs' }],
                triggers: [
                    { when: { time: 5 }, do: [{ msg: 'Build a Stable and train knights. Byzantine scouts are already on the road.' }] },
                    W('r1', 300, 'Byzantine skirmishers approach!', group([['spearman', 8], ['archer', 6]], 'enemy', 'etc', 'ptc')),
                    W('r2', 540, 'The Catepan\'s cataphracts are coming — hold the ford!', group([['cataphract', 8], ['spearman', 10], ['archer', 8]], 'enemy', 'etc', 'ptc')),
                    W('r3', 800, 'Michael Doukeianos himself leads the last attack!', group([['cataphract', 10], ['varangian', 8], ['archer', 8]], 'enemy', 'etc', 'ptc'))],
                victory: { title: 'Montemaggiore', text: ['On 4 May 1041 the Norman horse break the Byzantine army at Montemaggiore, as they did twice already that spring. The Catepan is replaced; Constantinople sends a bigger army and a new governor, and loses them too.', 'The Lombards want to hire the Normans again. The Normans are beginning to think the land itself is worth keeping.'], scene: { seed: 402, tone: 'day', ground: 'land', items: [riders(.3, .78, 8, '#4a4a52', 1, 1.2), { k: 'flag', x: .2, y: .84, s: 1.4, col: '#b5262a' }, crowd(.5, .9, 8, 1.1)] } }
            },
            {
                id: 'm2', layout: 'hau_civitate', title: 'Civitate', year: '18 June 1053', place: 'Civitate, on the River Fortore', size: 'medium', noBase: true, noTCOK: true,
                briefing: ['The Normans have made themselves hated: they plunder monasteries, take lands and set up counts. Pope Leo IX, a German and a soldier-pope, has gathered a crusade against them — Italian levies and some seven hundred Swabian heavy infantry under Hermann of Swabia — and marched into Apulia.',
                    'Humphrey de Hauteville, Richard of Aversa and Robert Guiscard — the youngest brother, who has the best head for war — have brought their knights to the plain by the Fortore. They are heavily outnumbered, but they are all cavalry.',
                    'No base: this is a battle, with the army you start with. Break the Italian wing, then turn on the Swabians. The Pope himself is in the camp.'],
                hint: 'The Italian levy on the left will break first. Break it, wheel, and hit the Swabian infantry in the flank and rear.',
                scene: { seed: 411, tone: 'storm', ground: 'land', horizon: .45, mountains: .6, items: [riders(.2, .76, 9, '#4a4a52', 1, 1.25), crowd(.62, .82, 10, 1.15, '#e8e8e8'), { k: 'flag', x: .78, y: .68, s: 1.4, col: '#e8e8e8' }, { k: 'tree', x: .08, y: .6, s: 1.6 }] },
                start: { age: 3, res: { food: 0, wood: 0, gold: 0, stone: 0 } },
                setup: [group([['knight', 28], ['serjeant', 10], ['spearman', 12], ['archer', 8], ['skirmisher', 8]], 'player', 'ptc')].flat(),
                enemies: [{ civ: 'teutons', diff: 'moderate' }, { civ: 'italians', diff: 'moderate' }],
                lose: { tcLost: false, allDead: true, allDeadText: 'The Norman army has been cut to pieces.' },
                objectives: [{ text: 'Break the papal host and take Pope Leo IX captive (kill the Pope\'s guard commander)', type: 'killTag', tag: 'leo' }, { text: 'Optional: rout the Swabians and Italians (kill 60)', type: 'kills', n: 60 }],
                triggers: [
                    { when: { time: 2 }, do: [boss('priest', 'Pope Leo IX (captured when his guard is dead)', 'leo', 3, 1, 'bot_1'), ...group([['spearman', 18], ['militia', 14], ['crossbowman', 10], ['teutonic_knight', 8]], 'bot_1', 'etc', 'ptc'), ...group([['spearman', 14], ['archer', 10], ['knight', 8], ['militia', 12]], 'bot_2', { fx: .8, fy: .55 }, 'ptc'), { msg: 'The papal army is drawn up on the plain. Charge when ready.', tone: 'red' }] },
                    W('res', 200, 'Reserves arrive from the camp.', group([['spearman', 10], ['crossbowman', 8], ['knight', 4]], 'bot_1', 'etc', 'ptc')),
                    { id: 'hint', when: { time: 30 }, do: [{ msg: 'Humphrey holds the centre, Guiscard leads the right: smash the Italians first.' }] }],
                victory: { title: 'The Pope in chains', text: ['The Italian levies break at the first charge. The Swabians, brave to the last, are cut down where they stand. Pope Leo IX is taken to Benevento as an honoured prisoner and, within a year, is dead.', 'Soon his successors recognise what the sword has settled: Robert Guiscard is confirmed Duke of Apulia and Calabria and — one day — of Sicily as well.'], scene: { seed: 412, tone: 'dusk', ground: 'land', items: [riders(.2, .78, 8, '#4a4a52', 1, 1.2), { k: 'hero', x: .66, y: .9, s: 2, cloak: '#e8e8e8' }, { k: 'fire', x: .84, y: .7, s: 1 }] } }
            },
            {
                id: 'm3', layout: 'hau_cerami', title: 'A Hundred and Thirty-Six Knights', year: '1063', place: 'Cerami, Sicily', size: 'medium', noBase: true, noTCOK: true,
                briefing: ['Robert Guiscard\'s youngest brother Roger has been fighting for Sicily for two years. The island is divided among Arab emirs, and Muslim reinforcements have come from Africa. At Cerami, in the hills, a Sicilian-and-Zirid army many times larger than yours blocks the road to Troina.',
                    'Roger has 136 knights and a few foot soldiers. Tradition says the odds were forty to one. The one thing in his favour is that Arab armies of the time hate close combat with heavy lancers.',
                    'No base; no reinforcements. Use the hills. Do not let them surround you — and charge when their line is broken.'],
                hint: 'The enemy comes in waves from the ridge. Fight on the hill, destroy each wave, then charge the camp. Knights beat their light cavalry in a straight charge.',
                scene: { seed: 421, tone: 'day', ground: 'land', horizon: .45, mountains: 1.4, items: [riders(.2, .8, 8, '#4a4a52', 1, 1.25), crowd(.7, .82, 14, 1.0, '#d8c070'), { k: 'crescent', x: .8, y: .68, s: 1.3 }, { k: 'crescent', x: .88, y: .66, s: 1.1 }, { k: 'tree', x: .08, y: .6, s: 1.6 }] },
                start: { age: 3, res: { food: 0, wood: 0, gold: 0, stone: 0 } },
                setup: [hero('knight', 'Roger de Hauteville', 'roger', 3, 1.4), group([['knight', 30], ['serjeant', 12], ['spearman', 6], ['archer', 6]], 'player', 'ptc')].flat(),
                enemies: [{ civ: 'saracens', diff: 'moderate' }],
                lose: { tcLost: false, tag: 'roger', tagText: 'Count Roger has fallen.', allDead: true },
                objectives: [{ text: 'Hold the hill and break their attacks (kill 50)', type: 'kills', n: 50, required: true }, { text: 'Storm the Saracen camp', type: 'destroyTCs', after: 'o0' }],
                triggers: [
                    W('a1', 20, 'Saracen light horse on the ridge!', group([['cavalry_archer', 10], ['skirmisher', 8], ['archer', 8]], 'enemy', 'etc', 'ptc')),
                    W('a2', 130, 'A great host pours down the valley!', group([['mameluke', 8], ['cavalry_archer', 10], ['spearman', 12], ['archer', 10]], 'enemy', 'etc', 'ptc')),
                    { id: 'george', when: { time: 220 }, do: [{ dialog: { kick: 'Event', title: 'The knight on the white horse', scene: { seed: 422, tone: 'dawn', ground: 'land', items: [{ k: 'hero', x: .5, y: .88, s: 2.4, cloak: '#e8e8e8' }, riders(.15, .82, 8, '#4a4a52', 1, 1.2)] }, text: ['In the thick of the fighting a rider in white armour is seen at the head of the Norman charge — the standard-bearer says it is Saint George. Whoever he is, the knights ride out of that moment as if they could not die.', 'Do the knights take heart?'], choices: [{ text: 'Charge now, with the saint at the front!', note: '+8 knights from the baggage guard join the charge and the enemy loses heart (-20% damage).', pick: 'george', do: [{ spawn: { type: 'knight', owner: 'player', n: 8, at: 'ptc' } }, { debuff: { owner: 'enemy', atk: .8 } }, { msg: 'Saint George! Saint George!', tone: 'green' }] }, { text: 'Hold the hill and let them break on it', note: 'Fewer men are lost, but no extra help comes.', pick: 'hold', do: [{ msg: 'The line holds.', tone: 'green' }] }] } }] },
                    W('a3', 330, 'The Saracen camp stirs: another army!', group([['mameluke', 10], ['spearman', 14], ['cavalry_archer', 12]], 'enemy', 'etc', 'ptc'))],
                victory: { title: 'Cerami', text: ['The Normans charge down the hill, the Saracen line breaks, and the whole host flees. Nobody afterwards believes the numbers — but Troina is saved and the road to Palermo is open.', 'Roger sends four captured camels to the Pope as a gift. In 1072 Palermo itself will fall to his brother Robert\'s army and his own.'], scene: { seed: 423, tone: 'dusk', ground: 'land', items: [riders(.3, .8, 8, '#4a4a52', 1, 1.2), { k: 'flag', x: .2, y: .84, s: 1.4, col: '#b5262a' }, { k: 'fire', x: .8, y: .72, s: 1 }] } }
            },
            {
                id: 'm4', layout: 'hau_bari', title: 'The Last Byzantine City', year: '1068 – 1071', place: 'Bari, Apulia', size: 'medium',
                briefing: ['Bari is the Byzantine capital in Italy: a walled city on a promontory, with a strong garrison and a harbour that the imperial fleet can reach. Robert Guiscard has been trying to take it for years, and in 1068 he settles in for a siege.',
                    'Build a proper camp, raise siege weapons and cut the city off from the sea. A Byzantine relief fleet will eventually try to reach the city. Be ready to meet it on the beach.'],
                hint: 'Bari\'s walls are strong. Rams and mangonels do the work; keep your spearmen in front of them against sorties.',
                scene: { seed: 431, tone: 'dawn', ground: 'sea', horizon: .5, items: [{ k: 'castle', x: .78, y: .56, s: .7, col: '#2a1c12' }, { k: 'ship', x: .55, y: .72, s: 1, flag: '' }, { k: 'ship', x: .7, y: .78, s: .8, flag: '' }, { k: 'tent', x: .2, y: .72, s: 1.3, col: '#d8c8a0' }, { k: 'treb', x: .4, y: .7, s: 1.2 }, crowd(.08, .9, 10, 1.1)] },
                start: { age: 3, res: { food: 700, wood: 700, gold: 400, stone: 250 } },
                enemies: [{ civ: 'byzantines', diff: 'hard', res: { food: 1500, wood: 1500, gold: 1500, stone: 1000 } }],
                objectives: [{ text: 'Build a Siege Workshop and train 3 battering rams', type: 'train', unit: 'battering_ram', n: 3 }, { text: 'Hold the siege lines against the relief force', id: 'relief', type: 'holdFor', after: 'o0', secs: 240 }, { text: 'Take Bari: destroy the city\'s Town Center', type: 'destroyTCs' }],
                triggers: [
                    { when: { time: 5 }, do: [{ msg: 'Raise rams at a Siege Workshop. Bari\'s garrison will sortie against your camp.' }] },
                    W('s1', 360, 'The Bari garrison sorties!', group([['cataphract', 6], ['spearman', 10], ['archer', 8]], 'enemy', 'etc', 'ptc')),
                    { id: 'fleet', when: { after: { obj: 'o0', secs: 30 } }, do: [{ msg: 'The Byzantine relief fleet lands soldiers on the beach!', tone: 'red' }, ...group([['varangian', 10], ['cataphract', 8], ['archer', 10], ['spearman', 12]], 'enemy', { fx: .78, fy: .85 }, 'ptc')] },
                    WA('fleet2', 'o0', 150, 'A second landing from the sea!', group([['cataphract', 8], ['spearman', 12], ['archer', 8]], 'enemy', { fx: .78, fy: .15 }, 'ptc'))],
                victory: { title: 'Bari surrenders', text: ['On 16 April 1071, after nearly three years, Bari surrenders. The last Byzantine possession in southern Italy, five centuries after Justinian, is gone.', 'Duke Robert\'s eyes turn east — to the Empire itself.'], scene: { seed: 432, tone: 'day', ground: 'sea', items: [{ k: 'castle', x: .74, y: .58, s: .7, col: '#2a1c12' }, { k: 'flag', x: .74, y: .46, s: 1.3, col: '#b5262a' }, crowd(.1, .9, 10, 1.1)] } }
            },
            {
                id: 'm5', layout: 'hau_dyrrhachium', title: 'The Varangians at Dyrrhachium', year: '18 October 1081', place: 'Dyrrhachium (Durrës), Albania', size: 'medium',
                briefing: ['Robert Guiscard has crossed the Adriatic with perhaps 15,000 men and besieged the great Byzantine port of Dyrrhachium. Emperor Alexios Komnenos comes to save it with a larger army: Turks, Franks, Bulgars — and the Varangian Guard, the Emperor\'s Scandinavian and English axemen.',
                    'Guiscard\'s wife Sikelgaita rides with the army in armour, and the camp is full of rumours that the Venetian fleet has already beaten the Normans at sea. Build your siege camp. When the Emperor arrives, you will have to fight him with the wall of Dyrrhachium at your back.'],
                hint: 'The Varangians will charge ahead of the rest of the Byzantine army. Let them tire themselves, then hit them with cavalry from the flank.',
                scene: { seed: 441, tone: 'storm', ground: 'coast', horizon: .45, mountains: 1, items: [{ k: 'castle', x: .16, y: .58, s: .7, col: '#2a1c12' }, crowd(.5, .82, 14, 1.05, '#d8c8a0'), { k: 'flag', x: .7, y: .66, s: 1.3, col: '#6a1a8a' }, riders(.3, .76, 6, '#4a4a52', 1, 1.2), { k: 'ship', x: .06, y: .9, s: .8, flag: '' }] },
                start: { age: 3, res: { food: 700, wood: 600, gold: 400, stone: 200 } },
                enemies: [{ civ: 'byzantines', diff: 'hard' }],
                objectives: [{ text: 'Break the Emperor\'s army (kill 50)', type: 'kills', n: 50, required: true }, { text: 'Take Dyrrhachium: destroy the city\'s Town Center', type: 'destroyTCs' }],
                triggers: [
                    { when: { time: 5 }, do: [{ msg: 'Prepare: the Emperor\'s army will arrive in about six minutes.' }] },
                    W('e1', 330, 'Alexios\' vanguard — Turkish horse archers!', group([['cavalry_archer', 10], ['archer', 8]], 'enemy', { fx: .95, fy: .5 }, 'ptc')),
                    W('e2', 480, 'The Varangian Guard advances in a column — they have outrun their support!', group([['varangian', 18], ['spearman', 8]], 'enemy', { fx: .95, fy: .5 }, 'ptc')),
                    { id: 'sik', when: { time: 540 }, do: [{ msg: 'Sikelgaita rallies the wavering line with a spear in her fist!', tone: 'green' }, { spawn: { type: 'knight', owner: 'player', n: 8, at: 'ptc' } }] },
                    W('e3', 700, 'The Emperor commits his heavy cavalry!', group([['cataphract', 12], ['spearman', 12], ['archer', 10]], 'enemy', { fx: .95, fy: .5 }, 'ptc')),
                    W('e4', 900, 'The last reserves!', group([['cataphract', 12], ['varangian', 8], ['archer', 10]], 'enemy', { fx: .95, fy: .5 }, 'ptc'))],
                victory: { title: 'The Guard is destroyed', text: ['The Varangians, pushed back at the end of a long run, take refuge in a chapel of St Michael — and the Normans burn it down around them. Alexios flees. Dyrrhachium falls the next February.', 'Robert intends to march on Constantinople. Instead a message arrives from Italy: the Pope is besieged in Rome by the German Emperor Henry IV, and needs him.'], scene: { seed: 442, tone: 'fire', ground: 'land', items: [{ k: 'fire', x: .6, y: .72, s: 1.4 }, riders(.2, .8, 8, '#4a4a52', 1, 1.2), { k: 'flag', x: .16, y: .84, s: 1.4, col: '#b5262a' }] } }
            },
            {
                id: 'm6', layout: 'hau_galluccio', title: 'The Pope Again', year: '22 July 1139', place: 'Galluccio, Campania', size: 'medium',
                briefing: ['On Christmas Day 1130, in the cathedral of Palermo, Roger II — Count Roger\'s son and Guiscard\'s nephew — was crowned King of Sicily by an antipope. Pope Innocent II never accepted it; he has called on Germany, Naples and the Normans\' rebel barons to bring the usurper down.',
                    'In July 1139 Innocent himself leads a papal army south, and Roger II\'s son, Duke Roger of Apulia, with only about a thousand knights, lays an ambush near Galluccio. History is about to repeat itself, eighty-six years after Civitate.',
                    'Raise your camp in the hills and draw the papal army into the valley. Then close the trap.'],
                hint: 'The Pope has more soldiers than you and no scouts. Strike the vanguard, hold the pass, and the rest will pile up behind it.',
                scene: { seed: 451, tone: 'dawn', ground: 'land', horizon: .45, mountains: 1.3, items: [{ k: 'castle', x: .82, y: .6, s: .55, col: '#2a1c12' }, riders(.2, .8, 9, '#4a4a52', 1, 1.25), crowd(.58, .84, 12, 1.05, '#e8e8e8'), { k: 'flag', x: .74, y: .7, s: 1.4, col: '#e8e8e8' }] },
                start: { age: 4, res: { food: 700, wood: 600, gold: 500, stone: 300 } },
                enemies: [{ civ: 'italians', diff: 'hard' }],
                objectives: [{ text: 'Take Innocent II captive: break his guard (kill his commander)', type: 'killTag', tag: 'inn' }, { text: 'Destroy the papal camp', type: 'destroyTCs' }],
                triggers: [
                    { when: { time: 5 }, do: [boss('priest', 'Pope Innocent II (captured when his guard is dead)', 'inn', 3, 1), { msg: 'The papal army is marching through the valley. Strike when they are strung out.' }] },
                    W('p1', 300, 'The papal vanguard on the road!', group([['crossbowman', 10], ['spearman', 12], ['knight', 4]], 'enemy', 'etc', 'ptc')),
                    W('p2', 540, 'The Pope\'s main column!', group([['genoese_crossbowman', 10], ['knight', 8], ['spearman', 14]], 'enemy', 'etc', 'ptc')),
                    W('p3', 780, 'The rearguard comes up in a hurry!', group([['genoese_crossbowman', 10], ['knight', 10], ['spearman', 12], ['archer', 8]], 'enemy', 'etc', 'ptc'))],
                victory: { title: 'The Treaty of Mignano', text: ['Innocent II is taken, with his cardinals, and treated with great respect. Three days later, on 25 July 1139, at Mignano, he recognises Roger II as King of Sicily, Duke of Apulia and Prince of Capua.', 'The Hauteville brothers\' children have what their fathers fought for: a kingdom whose crown the Pope himself has blessed.'], scene: { seed: 452, tone: 'day', ground: 'land', items: [{ k: 'hero', x: .4, y: .9, s: 2.1, cloak: '#e8e8e8' }, { k: 'flag', x: .6, y: .8, s: 1.6, col: '#b5262a' }, riders(.1, .84, 8, '#4a4a52', 1, 1.2)] } }
            }
        ]
    }, { tab: 'europe', at: [14.6, 37.8], region: { c: [16.6, 39.6], w: 15 }, missions: { m1: [15.65, 40.95, 'l'], m2: [15.2, 41.65, 't'], m3: [14.55, 37.85, 'b'], m4: [16.87, 41.12, 'r'], m5: [19.45, 41.32, 'r'], m6: [14.1, 41.3, 'l'] } });
})();
