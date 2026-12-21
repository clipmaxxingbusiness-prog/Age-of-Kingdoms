// ======================================================================
// v45.0 — CAMPAIGN: "Yi Seong-gye" (1361 – 1392) — from general to founder of Joseon
// Red Turbans took Gaegyeong Dec 1361, retaken Jan–Feb 1362 (Yi's 2,000 private horsemen); Naghachu defeated 1362; Hwangsan/Unbong 1380 (Ajibaldo);
// Wihwado withdrawal May 1388; Joseon founded July 1392.
// ======================================================================
(function () {
    const X = window.MAPX33, C = window.C37; if (!X || !C || typeof registerCampaign !== 'function') return;
    const { crowd, riders, S, group, hero, boss, W, WA, stream } = C, L = X.layouts;
    L.yi_gaegyeong = {
        params: { label: 'Gaegyeong (1362)', pal: 'euro', rock: 'mossy', wood: 1.2, deer: 0.8 },
        spawn: { player: [.2, .66], bot_1: [.78, .42] },
        paint(g) {
            g.edgeWalls({ n: 5, s: 5, w: 4, e: 5 }, 'cliff', [['w', .66, .12]]);
            g.band([[.5, .0], [.54, .3], [.5, .55], [.56, .8], [.52, 1.0]], 2.6, 'water', { wob: .7 }); g.ford(.53, .34, 4, 4); g.ford(.54, .68, 4, 4);
            g.hill(.78, .42, 9, .95); g.hill(.2, .66, 9, .5); g.hill(.4, .2, 8, .6); g.hill(.4, .88, 8, .6); g.hill(.9, .8, 7, .5);
            g.band([[.2, .66], [.36, .56], [.54, .36], [.66, .4], [.78, .42]], 2.4, 'dirt', { wob: .5 });
        },
        forests: [[.34, .86, 12], [.62, .78, 12], [.62, .14, 12], [.28, .3, 12]]
    };
    L.yi_hamhung = {
        params: { label: 'Hamhŭng plain (1362)', pal: 'euro', rock: 'grey', wood: 1.0, deer: 1.1 },
        spawn: { player: [.28, .62], bot_1: [.82, .28] },
        paint(g) {
            g.where((fx, fy) => fx > .95 + .012 * Math.sin(fy * 14), 'water'); g.shore(1, 'sand');
            g.edgeWalls({ n: 5, s: 5, w: 5 }, 'cliff', [['w', .62, .14]]);
            g.band([[.58, .0], [.56, .3], [.62, .55], [.56, .8], [.6, 1.0]], 2.6, 'water', { wob: .7 }); g.ford(.57, .36, 4, 4); g.ford(.6, .66, 4, 4);
            g.hill(.28, .62, 9, .5); g.hill(.82, .28, 9, .6); g.hill(.46, .2, 8, .5); g.hill(.46, .88, 8, .5);
            g.band([[.28, .62], [.44, .54], [.57, .36], [.7, .3], [.82, .28]], 2.4, 'dirt', { wob: .5 });
        },
        forests: [[.38, .78, 12], [.7, .72, 12], [.7, .1, 12], [.14, .3, 10]]
    };
    L.yi_hwangsan = {
        params: { label: 'Unbong, near Namwon (1380)', pal: 'jungle', rock: 'mossy', wood: 1.7, deer: 0.9 },
        spawn: { player: [.2, .72], bot_1: [.82, .26] },
        paint(g) {
            g.edgeWalls({ n: 6, s: 5, w: 4, e: 6 }, 'cliff', [['w', .72, .12], ['e', .26, .1]]);
            g.band([[.0, .4], [.2, .44], [.4, .5], [.6, .44], [.8, .52], [1.0, .5]], 5.4, 'cliff', { wob: 1.8, seed: 31 });
            g.where((fx, fy) => Math.abs(fx - .34) < .02 && Math.abs(fy - .49) < .06, 'dirt', { force: true });
            g.where((fx, fy) => Math.abs(fx - .7) < .02 && Math.abs(fy - .49) < .06, 'dirt', { force: true });
            g.band([[.46, .0], [.5, .2], [.46, .38]], 2.0, 'water', { wob: .5 });
            g.hill(.2, .72, 9, .7); g.hill(.82, .26, 9, .8); g.hill(.6, .8, 8, .5); g.hill(.3, .18, 8, .5);
            g.band([[.2, .72], [.3, .6], [.34, .49], [.5, .38], [.7, .46], [.74, .38], [.82, .26]], 2.2, 'dirt', { wob: .4 });
        },
        forests: [[.4, .84, 14], [.84, .66, 12], [.24, .3, 12], [.6, .14, 12]]
    };
    L.yi_wihwa = {
        params: { label: 'From the Yalu to Gaegyeong (1388)', pal: 'euro', rock: 'mossy', wood: 1.2, deer: 1 },
        spawn: { player: [.14, .16], bot_1: [.84, .82] },
        paint(g) {
            g.edgeWalls({ n: 3, s: 3, w: 3, e: 3 }, 'cliff', []);
            g.band([[.0, .52], [.2, .5], [.4, .54], [.6, .5], [.8, .54], [1.0, .5]], 3.2, 'water', { wob: .8 }); g.ford(.46, .52, 6, 4);   // the Imjin
            g.band([[.0, .22], [.3, .2], [.6, .24], [.8, .2], [1.0, .22]], 3.4, 'water', { wob: .8 }); g.ford(.18, .21, 5, 4);   // the Yalu
            g.hill(.14, .16, 7, .5); g.hill(.84, .82, 10, .9); g.hill(.8, .3, 8, .6); g.hill(.2, .74, 8, .5);
            g.band([[.14, .16], [.18, .22], [.3, .36], [.46, .52], [.6, .64], [.72, .76], [.84, .82]], 2.4, 'dirt', { wob: .5 });
        },
        forests: [[.4, .3, 12], [.64, .4, 12], [.3, .76, 12], [.9, .5, 10]]
    };

    C.reg({
        id: 'yi', civ: 'koreans', title: 'Yi Seong-gye', years: '1361 – 1392', carry: { cap: 5 }, easyUnit: 'archer',
        blurb: ['Goryeo, the old Korean kingdom, is falling apart in the 1360s. The Mongol overlords of the Yuan dynasty are losing China to the Ming; Red Turban rebels, Japanese pirates (wokou) and Mongol remnants raid the borders; the court is torn by the quarrels of its nobility.',
            'Yi Seong-gye, the son of a frontier lord from the north-east, rises through the ranks as the kingdom\'s best soldier: a master archer, a bold cavalry commander, a man whom the army trusts more than the king. By 1392 he will be king himself.',
            'You play the Koreans: archers and mounted archers, war wagons, spearmen and the trained soldiers of the frontier.'],
        epilogue: 'Yi Seong-gye became King Taejo of Joseon in 1392. The dynasty he founded lasted 518 years — until 1910 — making it one of the longest-ruling in world history. He moved the capital to Hanyang (today\'s Seoul) and gave Korea its borders on the Yalu and the Tumen.',
        missions: [
            {
                id: 'm1', layout: 'yi_gaegyeong', title: 'The Red Turbans', year: 'January 1362', place: 'Gaegyeong (Kaesong), the capital', size: 'medium', noBase: true, noTCOK: true,
                briefing: ['In the winter of 1361, a hundred thousand Red Turbans — Chinese rebels pushed out of their homeland by the Mongols — cross the Yalu and burn their way to the capital. King Gongmin flees south. The invaders take Gaegyeong and plunder it.',
                    'General Jeong Se-un gathers the army and marches to retake it. Among his commanders is a 26-year-old frontier captain, Yi Seong-gye, who brings two thousand of his own mounted retainers — Korean and Jurchen horsemen who are better than any other cavalry in the kingdom.',
                    'No base. Take the capital with the army you have. The Red Turban chief Pan Cheng is inside.'],
                hint: 'Break the Red Turban army in the field, then storm the city walls. Your mounted archers can pick off their foot soldiers from a distance.',
                scene: { seed: 1001, tone: 'dawn', ground: 'snow', horizon: .45, mountains: 1.2, items: [{ k: 'castle', x: .78, y: .58, s: .9, col: '#2a2420' }, { k: 'smoke', x: .78, y: .5, s: 1.1 }, riders(.2, .78, 8, '#3a2a1a', 1, 1.2), crowd(.06, .9, 12, 1.1, '#3a6aa8'), { k: 'flag', x: .14, y: .86, s: 1.4, col: '#e8e8e8' }] },
                start: { age: 3, res: { food: 0, wood: 0, gold: 0, stone: 0 } },
                setup: [hero('cavalry_archer', 'Yi Seong-gye', 'yi', 3, 1.5), group([['cavalry_archer', 14], ['knight', 10], ['archer', 16], ['spearman', 16], ['militia', 10], ['mangonel', 2]], 'player', 'ptc')].flat(),
                enemies: [{ civ: 'chinese', diff: 'moderate' }],
                lose: { tcLost: false, tag: 'yi', tagText: 'Yi Seong-gye has fallen.', allDead: true },
                objectives: [{ text: 'Break the Red Turban field army (kill 45)', type: 'kills', n: 45, required: true }, { text: 'Retake Gaegyeong: destroy the rebel headquarters', type: 'destroyTCs' }],
                triggers: [
                    { when: { time: 2 }, do: [boss('knight', 'Pan Cheng', 'pan', 3, 1.2), ...group([['chukonu', 12], ['spearman', 14], ['militia', 12], ['fire_lancer', 6]], 'enemy', 'etc', null)] },
                    W('r1', 150, 'Red Turbans pour out of the city!', group([['chukonu', 10], ['spearman', 12], ['militia', 10]], 'enemy', 'etc', 'ptc')),
                    W('r2', 360, 'Their general commits his reserves!', group([['chukonu', 12], ['fire_lancer', 8], ['spearman', 10]], 'enemy', 'etc', 'ptc')),
                    { id: 'first', when: { dead: 'pan' }, do: [{ msg: 'Pan Cheng is dead — Yi Seong-gye\'s riders are the first into the city!', tone: 'green' }] }],
                victory: { title: 'The capital is retaken', text: ['In January 1362 Gaegyeong is retaken. Yi Seong-gye\'s men are the first to enter the city; the Red Turban leader Pan Cheng is killed. Perhaps ten thousand rebels survive and flee north.', 'Yi is promoted. He is also given a reminder: the Red Turbans were ruined by the Yuan; what will become of the Koreans when the Mongols finally leave?'], scene: { seed: 1002, tone: 'day', ground: 'snow', items: [{ k: 'castle', x: .64, y: .58, s: .8, col: '#2a2420' }, riders(.2, .78, 8, '#3a2a1a', 1, 1.2), { k: 'flag', x: .64, y: .44, s: 1.4, col: '#3a6aa8' }] } }
            },
            {
                id: 'm2', layout: 'yi_hamhung', title: 'Naghachu', year: '1362', place: 'The Hamgyŏng plain, north-east Korea', size: 'medium',
                briefing: ['A Mongol commander in Manchuria, Naghachu, has a quarrel with the new Korean king and a hundred thousand men. In 1362 he crosses the Tumen and invades Hamgyong, the north-eastern province where Yi Seong-gye\'s family has lived for generations.',
                    'The local Korean commanders are routed one after another. Yi Seong-gye takes command of the defence. Build up a base on the Hamhŭng plain and raise an army before Naghachu\'s main force arrives. The Mongol general is a proud man, and proud men make mistakes.'],
                hint: 'The Mongols are mostly cavalry archers. Use your war wagons and palisades to break their charges and keep your archers behind your spearmen.',
                scene: { seed: 1011, tone: 'day', ground: 'land', horizon: .45, mountains: 1, items: [riders(.6, .76, 10, '#5a3a1a', -1, 1.0), crowd(.08, .9, 12, 1.1, '#3a6aa8'), { k: 'flag', x: .14, y: .86, s: 1.4, col: '#3a6aa8' }, { k: 'tree', x: .94, y: .62, s: 1.6 }] },
                start: { age: 3, res: { food: 600, wood: 600, gold: 400, stone: 200 } },
                enemies: [{ civ: 'mongols', diff: 'hard' }],
                objectives: [{ text: 'Train 3 War Wagons', type: 'train', unit: 'war_wagon', n: 3 }, { text: 'Break the Mongol army (kill 50)', type: 'kills', n: 50, required: true }, { text: 'Kill the Mongol commander Naghachu', type: 'killTag', tag: 'naghachu' }],
                triggers: [
                    { when: { time: 2 }, do: [hero('cavalry_archer', 'Yi Seong-gye', 'yi', 3, 1.5), boss('keshik', 'Naghachu', 'naghachu', 3, 1.3)] },
                    W('n1', 300, 'Naghachu\'s vanguard!', group([['mangudai', 10], ['cavalry_archer', 8]], 'enemy', 'etc', 'ptc')),
                    W('n2', 520, 'The Mongol main body: ten thousand horse!', group([['mangudai', 14], ['cavalry_archer', 12], ['keshik', 4]], 'enemy', 'etc', 'ptc')),
                    W('n3', 780, 'Naghachu commits his bodyguard!', group([['keshik', 8], ['mangudai', 14], ['cavalry_archer', 10]], 'enemy', 'etc', 'ptc'))],
                victory: { title: 'Naghachu retreats', text: ['The Mongol army is routed at Hamhŭng. Naghachu himself escapes with a few men, but his army is destroyed and he never invades again; later he surrenders to the Ming.', 'The north-east is quiet for the first time in thirty years. Yi Seong-gye has won a reputation as the kingdom\'s master of cavalry.'], scene: { seed: 1012, tone: 'dusk', ground: 'land', items: [crowd(.1, .9, 12, 1.1, '#3a6aa8'), { k: 'flag', x: .3, y: .84, s: 1.5, col: '#3a6aa8' }, riders(.6, .78, 6, '#5a3a1a', -1, 1.0)] } }
            },
            {
                id: 'm3', layout: 'yi_hwangsan', title: 'Hwangsan', year: 'September 1380', place: 'Unbong, near Namwon', size: 'medium',
                briefing: ['For forty years Japanese pirates — the wokou — have been raiding the Korean coast. In the late 1370s they come in hundreds of ships: they burn granaries, seize rice, carry off thousands of captives. In 1380 five hundred pirate ships enter the Geum River and land an army at Jinpo.',
                    'The court sends Yi Seong-gye, now the best-known general in Goryeo, to hunt them down. The pirates are camped on the slopes of Unbong, a mountain near Namwon. Their youthful commander Ajibaldo, barely fifteen, is said to be the best swordsman in the army.',
                    'Climb the hills with your army, break the pirates\' camp and kill their leader.'],
                hint: 'Ajibaldo wears silver armour and a mask; Yi Seong-gye can pick him off with the bow if you push him into the open. Watch for ambushes in the narrow passes.',
                scene: { seed: 1021, tone: 'dawn', ground: 'land', horizon: .45, mountains: 2.4, items: [{ k: 'cliff', side: 'l', h: 150, col: '#1a2a1a' }, { k: 'cliff', side: 'r', h: 140, col: '#1a2a1a' }, crowd(.1, .9, 12, 1.1, '#3a6aa8'), { k: 'flag', x: .14, y: .86, s: 1.4, col: '#3a6aa8' }, crowd(.7, .78, 6, 1.0, '#a02020')] },
                start: { age: 3, res: { food: 700, wood: 600, gold: 500, stone: 200 } },
                enemies: [{ civ: 'japanese', diff: 'hard' }],
                objectives: [{ text: 'Kill the pirate commander Ajibaldo', type: 'killTag', tag: 'ajibaldo' }, { text: 'Destroy the pirate camp', type: 'destroyTCs' }],
                triggers: [
                    { when: { time: 2 }, do: [hero('cavalry_archer', 'Yi Seong-gye', 'yi', 3, 1.6), boss('samurai', 'Ajibaldo', 'ajibaldo', 3, 1.5)] },
                    W('p1', 300, 'Pirate raiders in the valley!', group([['samurai', 6], ['militia', 10], ['archer', 6]], 'enemy', 'etc', 'ptc')),
                    W('p2', 520, 'The pirates charge down the hill!', group([['samurai', 8], ['spearman', 10], ['archer', 8]], 'enemy', 'etc', 'ptc')),
                    W('p3', 760, 'Ajibaldo leads his picked men!', group([['samurai', 10], ['militia', 12], ['archer', 8]], 'enemy', 'etc', 'ptc')),
                    { id: 'bow', when: { dead: 'ajibaldo' }, do: [{ msg: 'Yi Seong-gye\'s arrow strikes the silver-armoured boy commander: Ajibaldo is down!', tone: 'green' }] }],
                victory: { title: 'The battle of Hwangsan', text: ['The pirates are broken. According to the chronicles, Yi\'s arrows pick off Ajibaldo\'s helmet and then his face; of the ten thousand pirates, only seventy escape into the mountains.', 'Yi Seong-gye is the saviour of the south. He is also now powerful enough to be feared at court.'], scene: { seed: 1022, tone: 'day', ground: 'land', items: [crowd(.1, .9, 12, 1.1, '#3a6aa8'), { k: 'flag', x: .24, y: .84, s: 1.5, col: '#3a6aa8' }, { k: 'tree', x: .9, y: .62, s: 1.7 }] } }
            },
            {
                id: 'm4', layout: 'yi_wihwa', title: 'The Return from Wihwa Island', year: 'May – June 1388', place: 'From the Yalu to Gaegyeong', size: 'medium', noBase: true, noTCOK: true,
                briefing: ['The Ming have demanded that Goryeo give up its north-eastern provinces, which belonged to the Mongols. General Choe Yeong, the chief minister, persuades King U to invade the Ming province of Liaodong. Yi Seong-gye, who thinks the plan is suicidal, is given the command and sent north with 50,000 men.',
                    'In May 1388, at Wihwa Island in the Yalu river, heavy rain floods the river and the army\'s food runs out. Yi sends the king four reasons why the campaign is wrong: a small country must not attack a big one; it is the wrong season; the south is open to the pirates; and the rains have made the crossbows useless. The king does not reply.',
                    'Yi has to decide.'],
                hint: 'Cross the Imjin at the ford and reach the capital\'s outskirts. Then take the palace: Choe Yeong\'s guard is strong. You have only the army you took north with you.',
                scene: { seed: 1031, tone: 'storm', ground: 'land', horizon: .45, items: [{ k: 'path', x0: .1, x1: .7 }, riders(.2, .8, 8, '#3a2a1a', 1, 1.2), crowd(.06, .9, 12, 1.1, '#3a6aa8'), { k: 'hero', x: .5, y: .88, s: 2.1, cloak: '#3a6aa8' }, { k: 'castle', x: .88, y: .5, s: .55, col: '#2a2420' }] },
                start: { age: 3, res: { food: 0, wood: 0, gold: 0, stone: 0 } },
                setup: [hero('cavalry_archer', 'Yi Seong-gye', 'yi', 3, 1.5), group([['cavalry_archer', 14], ['knight', 10], ['archer', 18], ['spearman', 20], ['militia', 12], ['war_wagon', 3]], 'player', 'ptc')].flat(),
                enemies: [{ civ: 'koreans', diff: 'hard' }],
                lose: { tcLost: false, tag: 'yi', tagText: 'Yi Seong-gye has been cut down.', allDead: true },
                objectives: [{ text: 'Cross the Imjin at the ford (marked)', type: 'reach', at: { fx: .46, fy: .52 }, r: 200, tag: 'yi' }, { text: 'Take the capital: destroy the palace guard\'s Town Center', type: 'destroyTCs', after: 'o0' }, { text: 'Capture Choe Yeong', type: 'killTag', tag: 'choe' }],
                triggers: [
                    { when: { time: 2 }, do: [{ dialog: { kick: 'Choice', title: 'The river is in flood', scene: { seed: 1032, tone: 'storm', ground: 'flood', items: [{ k: 'hero', x: .5, y: .9, s: 2.2, cloak: '#3a6aa8' }, crowd(.1, .9, 10, 1.1, '#3a6aa8')] }, text: ['The rain has not stopped for three weeks. The camp is a quagmire; men are deserting every night. The king is deaf to his general\'s letters.', 'Yi Seong-gye sends for his friend and fellow commander Jo Min-su. "If we cross the Yalu," he says, "the dynasty is lost. If we turn back, we are rebels." Together they decide.'], choices: [
                        { text: 'Turn back at once and march on the capital', note: 'Historical. The army moves fast and surprises Gaegyeong: the palace garrison is small.', set: { swift: true }, pick: 'swift', do: [{ msg: 'The army turns south.', tone: 'green' }] },
                        { text: 'Send one last memorial to the king first', note: 'The delay lets Choe Yeong gather his guard: a bigger garrison, but your men are rested (+400 gold, +300 food).', set: { swift: false }, pick: 'wait', do: [{ res: { gold: 400, food: 300 } }, { spawn: { type: 'knight', owner: 'enemy', n: 8, at: 'etc' } }] }] } }] },
                    { when: { obj: 'o0' }, do: [boss('knight', 'Choe Yeong', 'choe', 3, 1.4), ...group([['knight', 6], ['spearman', 10], ['archer', 8]], 'enemy', 'etc', 'ptc'), { msg: 'The Imjin is crossed. Choe Yeong\'s guard awaits in the capital!', tone: 'red' }] },
                    WA('g1', 'o0', 120, 'King U\'s palace guard counter-attacks!', group([['knight', 8], ['spearman', 12], ['archer', 10]], 'enemy', 'etc', 'ptc'))],
                victory: { title: 'Yi Seong-gye turns the army around', text: ['The army marches back to Gaegyeong in a fortnight. Choe Yeong\'s guard is defeated; Choe is arrested and exiled, and later executed. King U is deposed in favour of his infant son.', 'Yi is now the most powerful man in the kingdom. In 1392, after four more years of intrigue — and the murder of the scholar Jeong Mong-ju, his last great rival, on a bridge in Gaegyeong — he is proclaimed king. The new dynasty will be called Joseon.'], scene: { seed: 1033, tone: 'dawn', ground: 'land', items: [{ k: 'hero', x: .5, y: .9, s: 2.2, cloak: '#3a6aa8' }, crowd(.1, .9, 12, 1.1, '#3a6aa8'), { k: 'castle', x: .78, y: .56, s: .8, col: '#2a2420' }, { k: 'flag', x: .78, y: .42, s: 1.4, col: '#3a6aa8' }] } }
            }
        ]
    }, { tab: 'asia', at: [127.5, 40.4], region: { c: [126.6, 37.7], w: 17 }, missions: { m1: [126.55, 37.97, 'l'], m2: [127.53, 39.92, 'r'], m3: [127.5, 35.4, 'r'], m4: [124.7, 40.1, 'l'] } });
})();
