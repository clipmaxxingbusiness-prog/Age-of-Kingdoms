// ======================================================================
// CAMPAIGN DATA — "The Catalan Company" (1302–1311)
// Plain data (no engine code): portable to the later 3D version.
// History fact-checked Dec 2026 (Wikipedia/Muntaner/Miller/Setton). Dates: Cyzicus Oct 1303, Philadelphia May 1304, Iron Gate 15 Aug 1304, Adrianople 30 Apr 1305, Apros Jul 1305, Gallipoli held to 1307, Halmyros 15 Mar 1311.
// ======================================================================
registerCampaign({
    carry: { cap: 5 },
    id: 'catalan', civ: 'catalans', title: 'The Catalan Company', years: '1302 – 1311',
    blurb: ['Peace has broken out in Sicily, and thousands of Almogàvers — hard mountain soldiers of the Crown of Aragon — are suddenly unemployed.',
        'Led by the adventurer Roger de Flor, they sell their swords to the Byzantine Emperor. What begins as a rescue of Anatolia ends in betrayal, vengeance and a duchy won on a drowned battlefield.'],
    epilogue: 'The Catalans held the Duchy of Athens for most of a century. Their war cry — "Desperta ferro!" (Awake, iron!) — was remembered long after.',
    missions: [
        {
            id: 'm1', layout: 'cat_messina', title: 'The War Is Over', year: '1302', place: 'Messina, Sicily', map: 'river', size: 'medium',
            briefing: ['The Peace of Caltabellotta has ended the War of the Sicilian Vespers. For twenty years you fought for Aragon and Sicily; now kings sign treaties and mercenaries are an embarrassment.',
                'Roger de Flor, once a Templar sergeant and now a captain of the Almogàvers, needs a camp, an army and a patron. Build up at Messina, gather your Almogàvers, and drive off the Angevin raiders who still prowl the coast.'],
            scene: { seed: 11, tone: 'dawn', ground: 'sea', horizon: .55, sunX: .3, items: [{ k: 'ship', x: .27, y: .64, s: 1.25, flag: 'senyera' }, { k: 'ship', x: .55, y: .7, s: .9, flag: 'senyera' }, { k: 'castle', x: .84, y: .58, s: .7, flag: 'senyera' }, { k: 'hero', x: .12, y: .93, s: 1.9, cloak: '#a8201a', shield: 'senyera' }] },
            start: { res: { food: 400, wood: 400, gold: 200, stone: 100 } },
            enemies: [{ civ: 'franks', diff: 'standard' }],
            objectives: [{ text: 'Reach the Feudal Age', type: 'age', age: 2 }, { text: 'Train 15 Almogàvers', type: 'train', unit: 'almogavar', n: 15 }, { text: 'Destroy the Angevin camp', type: 'destroyTCs' }],
            triggers: [
                { when: { time: 5 }, do: [{ msg: 'Build a Barracks: Catalan Barracks cost 25% less and train Almogàvers from the Feudal Age.' }] },
                { id: 'r1', when: { time: 300 }, do: [{ msg: 'Angevin raiders on the road!', tone: 'red' }, { spawn: { type: 'militia', owner: 'enemy', n: 8, at: 'etc', attack: 'ptc' } }] },
                { id: 'r2', when: { time: 600 }, do: [{ msg: 'A second Angevin column approaches.', tone: 'red' }, { spawn: { type: 'spearman', owner: 'enemy', n: 10, at: 'etc', attack: 'ptc' } }] }
            ],
            victory: { title: 'Messina is quiet', text: ['The raiders are broken. Word of your Almogàvers travels fast — and so does an offer from the east.', 'Emperor Andronikos II Palaiologos, hard pressed by the Turks in Anatolia, wants to hire the Company. Roger must name his price.'], scene: { seed: 12, tone: 'day', ground: 'land', items: [{ k: 'army', x: .12, y: .86, w: 14, rows: 3, s: 1.1, shield: '#e6b800' }, { k: 'flag', x: .5, y: .82, s: 2.2, kind: 'senyera' }] } },
            endChoice: {
                kick: 'Choice', title: "Roger's price", scene: { seed: 13, tone: 'dusk', ground: 'sea', items: [{ k: 'ship', x: .5, y: .72, s: 1.6, flag: 'senyera' }] },
                text: ['Andronikos offers the Company four months of pay in advance and the usual rates. Roger, ever ambitious, wants more. What does he ask for?'],
                choices: [
                    { text: 'Gold, paid in advance', note: 'Start the next mission with 600 extra gold.', set: { gold_first: true, megas_doux: false }, pick: 'gold' },
                    { text: 'The title of Megas Doux and the Emperor\'s niece in marriage', note: 'A Byzantine contingent fights beside you at Philadelphia — and the Greeks will resent it.', set: { megas_doux: true, gold_first: false }, pick: 'title' }
                ]
            }
        },
        {
            id: 'm2', layout: 'cat_philadelphia', title: 'Relief of Philadelphia', year: 'May 1304', place: 'Anatolia, near Philadelphia', map: 'steppe', size: 'medium',
            briefing: f => ['The Company has crossed the sea and, in the autumn of 1303, crushed the Turks at Cyzicus — then spent a hard winter plundering the very Greeks it came to defend. Now it is May 1304. The Turkish emirs have pressed the Greek cities of Anatolia for a generation, and Philadelphia is starving behind its walls.',
                f.megas_doux ? 'Roger, now Megas Doux, brings a Byzantine detachment — grumbling Greek officers who have never seen an Almogàver charge.' : 'The Emperor\'s gold is in your chests; the Greek garrison of Philadelphia has no illusions about who is saving whom.',
                'Hold the road, then break the Turkish siege camp. Philadelphia must not fall.'],
            scene: { seed: 21, tone: 'day', ground: 'land', horizon: .46, mountains: 1.5, items: [
 { k: 'path', x0: .2, x1: .72 },
 { k: 'wall', x: .56, x2: .98, y: .6, s: .85, col: '#4a3a2c' }, { k: 'castle', x: .86, y: .5, s: .8, col: '#3a2e24', flag: '' },
 { k: 'smoke', x: .93, y: .46, s: 1 },
 { k: 'tent', x: .3, y: .66, s: 1.1, col: '#c8a878' }, { k: 'tent', x: .38, y: .69, s: 1.3, col: '#b89868' }, { k: 'tent', x: .46, y: .66, s: 1, col: '#c8a878' }, { k: 'crescent', x: .32, y: .66, s: 1 }, { k: 'crescent', x: .47, y: .66, s: .9 },
 { k: 'treb', x: .52, y: .68, s: 1.2 }, { k: 'fire', x: .41, y: .7, s: .7 },
 { k: 'army', x: .12, y: .72, w: 5, rows: 1, s: 1.1, col: '#5a1a14', horse: true, dir: -1 },
 { k: 'army', x: .04, y: .88, w: 11, rows: 3, s: 1.05, shield: '#e6b800' }, { k: 'flag', x: .08, y: .86, s: 1.3, col: '#e6b800', kind: 'senyera' }] },
            start: { age: 2, res: { food: 500, wood: 500, gold: 300, stone: 150 } },
            setup: [{ spawn: { type: 'almogavar', owner: 'player', n: 12, at: 'ptc' } }],
            enemies: [{ civ: 'byzantines', team: 1, diff: 'easiest' }, { civ: 'turks', diff: 'standard' }],
            lose: { allyTC: true, allyText: 'Philadelphia has fallen to the Turks.' },
            objectives: [{ text: 'Keep Philadelphia (the allied Town Center) standing', type: 'flag', flag: '__never', hidden: true }, { text: 'Defeat the Turkish assault (kill 40 enemies)', type: 'kills', n: 40 }, { text: 'Destroy the Turkish siege camp', type: 'destroyTCs' }],
            triggers: [
                { when: { time: 8 }, do: [{ msg: 'Philadelphia (your ally) must not fall.' }, { spawn: { type: 'spearman', owner: 'ally', n: 6, at: 'base' } }] },
                { id: 'g1', when: { all: [{ flag: 'megas_doux' }, { time: 10 }] }, do: [{ spawn: { type: 'knight', owner: 'player', n: 4, at: 'ptc' } }, { msg: 'Byzantine cavalry join your banner.', tone: 'green' }] },
                { id: 'g2', when: { all: [{ flag: 'gold_first' }, { time: 10 }] }, do: [{ res: { gold: 600 } }, { msg: 'The Emperor\'s gold arrives.', tone: 'green' }] },
                { id: 'a1', when: { time: 240 }, do: [{ msg: 'Turkish horse archers on the ridge!', tone: 'red' }, { spawn: { type: 'cavalry_archer', owner: 'enemy', n: 10, at: 'etc', attack: 'ptc' } }] },
                { id: 'a2', when: { time: 540 }, do: [{ msg: 'The main Turkish host is moving!', tone: 'red' }, { spawn: { type: 'cavalry_archer', owner: 'enemy', n: 12, at: 'etc', attack: 'ptc' } }, { spawn: { type: 'spearman', owner: 'enemy', n: 12, at: 'etc', attack: 'ptc' } }] }
            ],
            victory: { title: 'The siege is lifted', text: ['The gates of Philadelphia open and starving citizens wave from the walls. The Turkish emir withdraws east.', 'Roger\'s men are heroes — and Greek officers begin counting the cost of their pay.'], scene: { seed: 22, tone: 'dawn', ground: 'land', items: [{ k: 'castle', x: .7, y: .56, s: 1, col: '#3a2e24', flag: 'senyera' }, { k: 'army', x: .1, y: .86, w: 12, rows: 3, s: 1.1, shield: '#e6b800' }] } }
        },
        {
            id: 'm3', layout: 'cat_irongates', title: 'The Iron Gates', year: 'August 1304', place: 'Taurus Mountains', map: 'mountain', size: 'medium',
            briefing: ['The Turks have retreated into the mountains. The road to the sea runs through narrow passes and fortified towns. Roger wants the passes cleared before the autumn snows.',
                'Your men are hungry and unpaid. The Greek towns along the road are rich and poorly defended, and the Company has a reputation to keep up.'],
            scene: { seed: 31, tone: 'storm', ground: 'land', horizon: .5, mountains: 2.4, items: [
 { k: 'cliff', side: 'l', h: 90, w: 360, col: '#4a4650' }, { k: 'cliff', side: 'r', h: 110, w: 330, col: '#423e48' },
 { k: 'path', x0: .35, x1: .5, col: 'rgba(170,150,120,.55)' },
 { k: 'wall', x: .43, x2: .57, y: .55, s: .7, col: '#2a2830' },
 { k: 'fire', x: .3, y: .6, s: .6 }, { k: 'fire', x: .68, y: .62, s: .6 },
 { k: 'army', x: .3, y: .66, w: 5, rows: 2, s: .6, col: '#5a1a14', horse: true, dir: -1 },
 { k: 'army', x: .12, y: .86, w: 9, rows: 4, s: 1.1, shield: '#e6b800' }, { k: 'flag', x: .14, y: .84, s: 1.3, col: '#e6b800', kind: 'senyera' },
 { k: 'tree', x: .78, y: .84, s: 1.6 }, { k: 'tree', x: .86, y: .8, s: 1.3 }] },
            start: { age: 3, res: { food: 600, wood: 600, gold: 400, stone: 300 } },
            setup: [{ spawn: { type: 'almogavar', owner: 'player', n: 20, at: 'ptc' } }],
            enemies: [{ civ: 'turks', diff: 'standard' }, { civ: 'turks', diff: 'standard' }],
            objectives: [{ text: 'Destroy both Turkish strongholds', type: 'destroyTCs' }, { text: 'Optional: spare the Greek village (do not lose Almogàvers to plunder)', type: 'flag', flag: '__x', hidden: true }],
            triggers: [
                { id: 'p1', when: { time: 420 }, do: [{ dialog: { kick: 'Event', title: 'Hungry men, rich villages', scene: { seed: 32, tone: 'dusk', ground: 'land', items: [{ k: 'fire', x: .7, y: .7, s: 1.2 }, { k: 'army', x: .1, y: .85, w: 9, rows: 2, s: 1.2 }] }, text: ['A Greek village by the road has barns full of grain. The men have not been paid for months and mutter that Greeks are as good as Turks when you are hungry.', 'What do you allow?'], choices: [{ text: 'Let the Company plunder it', note: '+500 food and gold now. The Greeks will remember.', set: { plundered: true }, pick: 'plunder', do: [{ res: { food: 500, gold: 300 } }, { msg: 'The village burns.', tone: 'red' }] }, { text: 'Forbid it — pay from Roger\'s own chest', note: '-250 gold. Discipline and goodwill.', set: { plundered: false }, pick: 'discipline', do: [{ res: { gold: -250 } }, { msg: 'The grateful Greeks send grain and guides.', tone: 'green' }, { res: { food: 200 } }] }] } }] },
                { id: 'w1', when: { time: 300 }, do: [{ msg: 'Turkish bands descend from the passes!', tone: 'red' }, { spawn: { type: 'cavalry_archer', owner: 'enemy', n: 8, at: 'etc', attack: 'ptc' } }] }
            ],
            victory: { title: 'The passes are open', text: ['The Turks are driven beyond the Taurus. Anatolia is safe for now, and the Company is paid in part — and cheated in part.', 'But in Constantinople Emperor Andronikos begins to wonder how long he can afford his saviours.'], scene: { seed: 33, tone: 'dawn', ground: 'land', mountains: 2, items: [{ k: 'army', x: .2, y: .84, w: 12, rows: 3, s: 1.1, shield: '#e6b800' }] } }
        },
        {
            id: 'm4', layout: 'cat_adrianople', title: 'The Banquet at Adrianople', year: 'April 1305', place: 'Adrianople', map: 'river', size: 'medium',
            briefing: f => ['In April 1305 Roger de Flor rode to Adrianople to meet the young co-emperor Michael IX. The Emperor\'s court had grown tired of the Catalans, and there were old scores with the Alan mercenaries of the chieftain Girgon.',
                f.plundered ? 'The ruined Greek villages behind you have not helped your case at court.' : 'Your discipline in the Taurus won you friends — few of them in this room.',
                'Roger is dining with his escort when the Alans close the doors. Get Roger out of the city alive — history says he was murdered here. History can be argued with.'],
            scene: { seed: 41, tone: 'night', ground: 'land', horizon: .52, items: [
 { k: 'hall' },
 { k: 'torch', x: .2, y: .5, s: 1.2 }, { k: 'torch', x: .4, y: .5, s: 1.2 }, { k: 'torch', x: .6, y: .5, s: 1.2 }, { k: 'torch', x: .8, y: .5, s: 1.2 },
 { k: 'table', x: .5, y: .72, s: 1.1 },
 { k: 'man', x: .3, y: .62, s: 1.2, col: '#1a2a4a' }, { k: 'man', x: .4, y: .62, s: 1.2, col: '#1a2a4a' }, { k: 'man', x: .6, y: .62, s: 1.2, col: '#1a2a4a' }, { k: 'man', x: .7, y: .62, s: 1.2, col: '#1a2a4a' },
 { k: 'hero', x: .5, y: .64, s: 1.7, cloak: '#a8201a', shield: 'senyera' },
 { k: 'army', x: .06, y: .94, w: 3, rows: 1, s: 1.8, col: '#0a0a14' }, { k: 'army', x: .78, y: .94, w: 3, rows: 1, s: 1.8, col: '#0a0a14' }] },
            start: { age: 3, res: { food: 300, wood: 300, gold: 300, stone: 100 } },
            noTCOK: true,
            setup: [{ spawn: { type: 'knight', owner: 'player', n: 1, at: 'ptc', hpMul: 3, atkMul: 1.4, tag: 'roger', name: 'Roger de Flor' } }, { spawn: { type: 'almogavar', owner: 'player', n: 18, at: 'ptc' } }],
            enemies: [{ civ: 'cumans', diff: 'moderate' }],
            lose: { tcLost: false, tag: 'roger', tagText: 'Roger de Flor has been cut down — as the chroniclers record.' },
            objectives: [{ text: 'Get Roger de Flor out of the city (to the east gate)', type: 'reach', at: { fx: 0.86, fy: 0.5 }, r: 260, tag: 'roger' }, { text: 'Hold out until your army can follow (survive 6 minutes)', type: 'survive', secs: 360 }],
            triggers: [
                { id: 'al1', when: { time: 20 }, do: [{ msg: 'The doors are barred — the Alans attack!', tone: 'red' }, { spawn: { type: 'knight', owner: 'enemy', n: 8, at: 'ptc', spread: 160, attack: 'ptc' } }] },
                { id: 'al2', when: { time: 150 }, do: [{ spawn: { type: 'cavalry_archer', owner: 'enemy', n: 14, at: 'etc', attack: 'ptc' } }, { msg: 'More Alans pour in!', tone: 'red' }] }
            ],
            victory: { title: 'Roger lives', text: ['Against all the chronicles, Roger breaks through the cordon and rides out under the stars. The Alans find the banquet table empty.', 'This changes everything: the Company will not be leaderless in the storm to come.'], scene: { seed: 42, tone: 'dawn', ground: 'land', items: [{ k: 'hero', x: .4, y: .88, s: 2.2, cloak: '#a8201a', shield: 'senyera' }, { k: 'army', x: .62, y: .84, w: 8, rows: 2, s: 1.1, shield: '#e6b800' }] } },
            after: [], endChoice: {
                kick: 'Choice', title: 'Vengeance or reason?', scene: { seed: 43, tone: 'fire', ground: 'land', items: [{ k: 'fire', x: .5, y: .78, s: 1.5 }] },
                text: ['The Greek court has betrayed you. The Company is furious. Roger — alive in this telling — must decide what comes next.'],
                choices: [{ text: 'Fortify Gallipoli and hold the peninsula', note: 'Defensive start, stronger walls in the next mission.', set: { fortify: true }, pick: 'fortify' }, { text: 'Burn Thrace and make them pay', note: 'More troops, less defence.', set: { fortify: false }, pick: 'burn' }]
            }
        },
        {
            id: 'm5', layout: 'cat_gallipoli', title: 'Gallipoli', year: '1305 – 1307', place: 'Gallipoli, Thracian Chersonese', map: 'lake', size: 'medium',
            briefing: ['The Company seizes Gallipoli, a fortified peninsula on the Dardanelles, and makes it their home. They no longer serve the Emperor; they serve themselves.',
                'Michael IX raises an army against you, and Genoese galleys prowl the straits. Build walls, build towers, and make the Greeks understand what a Catalan fortress can do.'],
            scene: { seed: 51, tone: 'day', ground: 'coast', horizon: .46, shore: .22, mountains: .8, items: [
 { k: 'ship', x: .62, y: .5, s: .8, flag: '', dir: -1 }, { k: 'ship', x: .8, y: .56, s: 1, flag: '', dir: -1 }, { k: 'ship', x: .46, y: .52, s: .6, flag: '', dir: -1 },
 { k: 'wall', x: .1, x2: .62, y: .73, s: .9, col: '#2c2a30' }, { k: 'castle', x: .33, y: .72, s: 1.05, col: '#2c2a30', flag: 'senyera' },
 { k: 'tent', x: .72, y: .8, s: 1.1, col: '#c8a878' }, { k: 'tent', x: .8, y: .84, s: 1.3, col: '#c8a878' }, { k: 'fire', x: .76, y: .86, s: .6 },
 { k: 'army', x: .1, y: .92, w: 10, rows: 2, s: 1.2, shield: '#e6b800' }] },
            start: { age: 3, res: { food: 700, wood: 700, gold: 400, stone: 600 } },
            enemies: [{ civ: 'byzantines', diff: 'moderate' }, { civ: 'italians', team: 2, diff: 'standard' }],
            objectives: [{ text: 'Survive until the relief force arrives (14 minutes)', type: 'survive', secs: 840 }, { text: 'Destroy the Byzantine siege camp', type: 'destroyTCs' }],
            triggers: [
                { when: { all: [{ flag: 'fortify' }, { time: 4 }] }, do: [{ res: { stone: 400, wood: 300 } }, { msg: 'Gallipoli\'s old walls are repaired: extra stone and timber.', tone: 'green' }] },
                { when: { all: [{ noflag: 'fortify' }, { time: 4 }] }, do: [{ spawn: { type: 'almogavar', owner: 'player', n: 15, at: 'ptc' } }, { msg: 'Your raiders return from Thrace with loot.', tone: 'green' }] },
                { id: 'w1', when: { time: 360 }, do: [{ msg: 'Michael IX is marching on Gallipoli!', tone: 'red' }, { spawn: { type: 'knight', owner: 'enemy', n: 8, at: 'etc', attack: 'ptc' } }, { spawn: { type: 'spearman', owner: 'enemy', n: 14, at: 'etc', attack: 'ptc' } }] },
                { id: 'w2', when: { time: 660 }, do: [{ msg: 'The Genoese land men on the shore!', tone: 'red' }, { spawn: { type: 'archer', owner: 'enemy', n: 14, at: 'etc', attack: 'ptc' } }, { spawn: { type: 'knight', owner: 'enemy', n: 6, at: 'etc', attack: 'ptc' } }] }
            ],
            victory: { title: 'Apros is yours', text: ['The Greek army is broken in the field at Apros and Gallipoli stands. For two years the Company will terrorise Thrace and Macedonia.', 'But a free company needs a patron — or a country of its own.'], scene: { seed: 52, tone: 'dusk', ground: 'land', items: [{ k: 'army', x: .12, y: .86, w: 13, rows: 3, s: 1.1, shield: '#e6b800' }, { k: 'flag', x: .6, y: .82, s: 2.4, kind: 'senyera' }] } },
            endChoice: { kick: 'Choice', title: 'A new patron? (1307)', scene: { seed: 53, tone: 'day', ground: 'land', items: [{ k: 'hero', x: .3, y: .9, s: 2, cloak: '#2a4f8a' }] }, text: ['Two years on, the Company has outlived Roger de Flor, Berenguer d\'Entença and a dozen emperors\' plans. In 1307 an envoy, Thibaut de Cépoy, arrives for Charles of Valois, who claims Constantinople through his wife, Catherine of Courtenay. He offers money and a banner. Historically the Company swore to Valois on paper and then went on doing as it pleased; here you decide how far to trust him.'], choices: [{ text: 'Accept the Valois alliance', note: 'Frankish knights fight beside you in the final battle — but they will not be yours to command.', set: { valois: true }, pick: 'valois' }, { text: 'Stay independent', note: 'Fewer troops, no strings.', set: { valois: false }, pick: 'indep' }] }
        },
        {
            id: 'm6', layout: 'cat_raid', title: 'The Great Raid', year: '1306 – 1307', place: 'Thrace and Macedonia', map: 'river', size: 'medium',
            briefing: ['The Company roams Thrace and Macedonia, living off the land and taking fortified towns when it suits them. Greeks call the raids the "Catalan Vengeance".',
                'Break the three Byzantine strongholds that threaten your road west — and bring your winter quarters through to Thessaly.'],
            scene: { seed: 61, tone: 'fire', ground: 'land', horizon: .5, items: [{ k: 'fire', x: .66, y: .72, s: 1.6 }, { k: 'smoke', x: .3, y: .74, s: 1.2 }, { k: 'army', x: .08, y: .88, w: 12, rows: 3, s: 1.1, shield: '#e6b800' }, { k: 'castle', x: .86, y: .58, s: .7, col: '#1a0e0a' }] },
            start: { age: 3, res: { food: 700, wood: 600, gold: 500, stone: 300 } },
            setup: [{ spawn: { type: 'almogavar', owner: 'player', n: 24, at: 'ptc' } }],
            enemies: [{ civ: 'byzantines', diff: 'moderate' }, { civ: 'byzantines', diff: 'moderate' }, { civ: 'byzantines', diff: 'standard' }],
            objectives: [{ text: 'Destroy all three Byzantine strongholds', type: 'destroyTCs' }, { text: 'Win the battles: kill 120 enemy soldiers', type: 'kills', n: 120 }],
            triggers: [{ when: { all: [{ flag: 'valois' }, { time: 6 }] }, do: [{ spawn: { type: 'knight', owner: 'player', n: 8, at: 'ptc' } }, { msg: 'Valois\' French knights join the Company.', tone: 'green' }] }],
            victory: { title: 'Thrace is silent', text: ['Three fortresses lie in ruins. The Company turns west, looking for land that cannot be taken back.', 'In August 1307 the Company settles at Cassandreia; in 1309 it marches into Thessaly. A year later the Frankish Duke of Athens, Walter of Brienne, hires it for six months against his Thessalian enemies — and will refuse to pay.'], scene: { seed: 62, tone: 'dawn', ground: 'land', items: [{ k: 'army', x: .2, y: .86, w: 12, rows: 3, s: 1.1, shield: '#e6b800' }] } }
        },
        {
            id: 'm7', layout: 'cat_copais', title: 'The Drowned Plain', year: '15 March 1311', place: 'Halmyros / the Cephissus plain', map: 'lake', size: 'medium',
            briefing: ['The Duke of Athens, Walter of Brienne, hired the Company to fight for him, then refused to pay — and ordered them to leave. Historians still argue where the battle was fought: modern scholars say Halmyros in Thessaly; the Catalan chronicler Muntaner, who told the famous tale of the flooded plain, puts it on the marshes of the Cephissus. This mission follows Muntaner.',
                'Walter rides against you with the finest heavy cavalry in Greece. In the open field his knights will crush you. But the plain is low and the river is near, and the Catalans have been breaking dams and ditches for weeks.',
                'Dig in, hold the line, and when the French charge — open the dikes at the marked place and let the water do the work.'],
            scene: { seed: 71, tone: 'dawn', ground: 'flood', horizon: .46, mountains: 1.1, items: [
 { k: 'reeds', x: .06, y: .58, s: 1.4 }, { k: 'reeds', x: .32, y: .54, s: 1 }, { k: 'reeds', x: .9, y: .6, s: 1.5 }, { k: 'reeds', x: .55, y: .52, s: .8 },
 { k: 'army', x: .5, y: .64, w: 6, rows: 2, s: 1.1, col: '#1a2a4a', horse: true, dir: -1 }, { k: 'flag', x: .62, y: .64, s: 1.1, col: '#1a2a8a', kind: '' },
 { k: 'army', x: .06, y: .86, w: 9, rows: 3, s: 1.2, shield: '#e6b800' }, { k: 'flag', x: .1, y: .84, s: 1.3, col: '#e6b800', kind: 'senyera' },
 { k: 'horse', x: .78, y: .82, s: 1.8, col: '#1a2a4a', dir: -1 }] },
            start: { age: 3, res: { food: 700, wood: 700, gold: 500, stone: 300 } },
            setup: [{ spawn: { type: 'almogavar', owner: 'player', n: 30, at: 'ptc' } }, { spawn: { type: 'archer', owner: 'player', n: 10, at: 'ptc' } }],
            enemies: [{ civ: 'franks', diff: 'hard' }],
            flood: .55,
            objectives: [{ text: 'Open the dikes (move a unit to the marked dike on the east side)', id: 'dike', type: 'reach', at: { fx: 0.5, fy: 0.5 }, r: 220 }, { text: 'Destroy the Duke\'s army and his camp', type: 'destroyTCs' }],
            triggers: [
                { id: 'chg', when: { time: 420 }, do: [{ msg: 'The French knights are forming up! Open the dikes!', tone: 'red' }, { spawn: { type: 'knight', owner: 'enemy', n: 14, at: 'etc', attack: 'ptc' } }, { spawn: { type: 'spearman', owner: 'enemy', n: 14, at: 'etc', attack: 'ptc' } }] },
                { id: 'flood', when: { obj: 'dike' }, do: [{ flood: 1 }, { msg: 'The dikes break — the plain floods! The French horses sink in the mud!', tone: 'green' }, { debuff: { owner: 'enemy', cavalry: true, speed: .35, atk: .7 } }] },
                { id: 'chg2', when: { time: 780 }, do: [{ spawn: { type: 'knight', owner: 'enemy', n: 10, at: 'etc', attack: 'ptc' } }] }
            ],
            victory: { title: 'Halmyros', text: ['The proud French chivalry flounders in the mud and dies. Walter of Brienne falls, and with him the flower of Frankish Greece.', 'The Catalan Company has won a duchy. They will rule Athens and Thebes for most of a century.'], scene: { seed: 72, tone: 'day', ground: 'marsh', items: [{ k: 'flag', x: .5, y: .82, s: 2.8, kind: 'senyera' }, { k: 'army', x: .1, y: .88, w: 10, rows: 3, s: 1.2, shield: '#e6b800' }] } }
        }
    ]
});
window.CAMPAIGNS_SOON = [
    { title: 'Mindaugas of Lithuania', years: '1230s – 1263', civ: 'lithuanians' }, { title: 'The Hauteville Brothers', years: '1040s – 1130', civ: 'sicilians' }, { title: 'Alexander Nevsky', years: '1240 – 1242', civ: 'slavs' },
    { title: 'Canossa', years: '1073 – 1084', civ: 'teutons' }, { title: 'Mohi 1241', years: '1241', civ: 'magyars' }, { title: 'Jalal ad-Din', years: '1220 – 1231', civ: 'persians' },
    { title: 'The Mongol Invasions of Japan', years: '1274 – 1281', civ: 'japanese' }, { title: 'Yi Seong-gye', years: '1359 – 1392', civ: 'koreans' }, { title: 'Genghis Khan', years: '1180s – 1227', civ: 'mongols' }
];
