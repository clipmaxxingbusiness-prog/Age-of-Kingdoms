// ======================================================================
// v45.0 — CAMPAIGN: "Alexander Nevsky" (1240 – 1242)
// Neva 15 Jul 1240; Koporye fortress taken 1241; Pskov liberated Mar 1242; Battle on the Ice 5 Apr 1242 (the cracking ice is a later legend).
// ======================================================================
(function () {
    const X = window.MAPX33, C = window.C37; if (!X || !C || typeof registerCampaign !== 'function') return;
    const { crowd, riders, S, group, hero, boss, W, WA, stream } = C, L = X.layouts;
    L.nev_neva = {
        params: { label: 'The Neva and the Izhora (1240)', pal: 'euro', rock: 'mossy', wood: 1.5, deer: 0.8 },
        spawn: { player: [.18, .74], bot_1: [.76, .36] },
        paint(g) {
            g.where((fx, fy) => fy < 0.1 + 0.02 * Math.sin(fx * 14), 'water'); g.shore(1, 'sand');
            g.band([[.0, .3], [.3, .32], [.55, .34], [.8, .3], [1.0, .26]], 3.2, 'water', { wob: .5 });
            g.band([[.76, .28], [.78, .5], [.74, .72], [.78, 1.0]], 2.4, 'water', { wob: .6 }); g.ford(.77, .62, 4, 4);
            g.edgeWalls({ s: 4, w: 4, e: 4 }, 'cliff', [['w', .74, .12]]);
            g.hill(.18, .74, 9, .5); g.hill(.76, .36, 7, .5); g.hill(.48, .84, 8, .4);
            g.band([[.18, .74], [.4, .6], [.58, .48], [.7, .42], [.76, .36]], 2.2, 'dirt', { wob: .4 });
        },
        forests: [[.34, .8, 16], [.5, .64, 14], [.6, .9, 14], [.9, .7, 12], [.2, .5, 12]]
    };
    L.nev_koporye = {
        params: { label: 'Koporye (1241)', pal: 'euro', rock: 'mossy', wood: 1.3, deer: 0.8 },
        spawn: { player: [.2, .62], bot_1: [.82, .36] },
        paint(g) {
            g.edgeWalls({ n: 4, s: 4, w: 4, e: 4 }, 'cliff', [['w', .62, .12], ['e', .36, .12]]);
            g.blob(.5, .3, 6, 4, 'water'); g.blob(.46, .78, 7, 4, 'water');
            g.band([[.52, .35], [.55, .55], [.5, .72]], 2, 'water', { wob: .5 }); g.ford(.53, .5, 4, 4);
            g.hill(.82, .36, 10, 1); g.hill(.2, .62, 8, .5); g.hill(.6, .85, 8, .4);
            g.band([[.2, .62], [.38, .56], [.55, .45], [.7, .42], [.82, .36]], 2.2, 'dirt', { wob: .4 });
        },
        forests: [[.34, .86, 14], [.36, .22, 14], [.7, .72, 14], [.9, .62, 12]]
    };
    L.nev_pskov = {
        params: { label: 'Pskov on the Velikaya (1242)', pal: 'euro', rock: 'grey', wood: 1.0, deer: 1 },
        spawn: { player: [.16, .56], bot_1: [.78, .46] },
        paint(g) {
            g.edgeWalls({ n: 4, s: 4, w: 3, e: 4 }, 'cliff', [['w', .56, .12]]);
            g.band([[.5, .0], [.54, .3], [.58, .5], [.66, .62], [.7, .78], [.68, 1.0]], 3.2, 'water', { wob: .7 }); g.ford(.54, .24, 4, 4); g.ford(.68, .72, 4, 4);
            g.band([[.58, .5], [.72, .44], [.94, .5]], 2.2, 'water', { wob: .5 });
            g.hill(.78, .46, 8, .9); g.hill(.16, .56, 8, .5); g.hill(.38, .2, 8, .5); g.hill(.34, .86, 8, .4);
            g.band([[.16, .56], [.36, .5], [.54, .24], [.66, .36], [.78, .46]], 2.4, 'dirt', { wob: .5 });
        },
        forests: [[.34, .72, 14], [.4, .3, 14], [.86, .82, 12], [.9, .16, 12]]
    };
    L.nev_peipus = {
        params: { label: 'Lake Peipus (1242)', pal: 'snow', rock: 'ice', wood: 0.8, deer: 0.6 },
        spawn: { player: [.78, .56], bot_1: [.18, .4] },
        paint(g) {
            g.blob(.5, .5, 22, 30, 'sand', { wob: .1 });   // the frozen lake
            g.edgeWalls({ n: 3, s: 3, w: 3, e: 3 }, 'cliff', [['w', .4, .14], ['e', .56, .14]]);
            g.hill(.78, .56, 8, .5); g.hill(.18, .4, 8, .5); g.hill(.5, .5, 4, .3);
            g.band([[.78, .56], [.6, .5], [.4, .45], [.18, .4]], 2.4, 'dirt', { wob: .4 });
            g.blob(.46, .22, 3, 3, 'cliff'); g.blob(.54, .8, 3, 3, 'cliff');   // reed-islands on the ice
        },
        forests: [[.88, .3, 12], [.86, .8, 12], [.08, .7, 12], [.1, .18, 10]]
    };

    C.reg({
        id: 'nevsky', civ: 'slavs', title: 'Alexander Nevsky', years: '1240 – 1242', carry: { cap: 5 }, easyUnit: 'spearman',
        blurb: ['In 1240 Rus lies broken. The Mongols have burned Kiev, and the princes of the south pay tribute to the Horde. In the north, the wealthy trading city of Novgorod has been spared — and now two Catholic powers think the moment has come to take its lands.',
            'Alexander, the twenty-year-old son of Prince Yaroslav, has been placed on Novgorod\'s throne. In three campaigns he will face the Swedes, the Livonian Order and the Bishop of Dorpat; in the end he will give tribute to the Horde to keep the west at bay.',
            'You play the Slavs: boyar cavalry, spearmen and archers, backed by the militias of the Rus cities.'],
        epilogue: 'The Church later made Alexander a saint; Soviet cinema later made him a national hero. Historians have argued ever since over how decisive the Neva and the Ice really were — but the result was a border that lasted for centuries, and a prince who had understood that survival meant fighting in the west and bowing in the east.',
        missions: [
            {
                id: 'm1', layout: 'nev_neva', title: 'The Neva', year: '15 July 1240', place: 'The mouth of the Izhora', size: 'medium', noBase: true, noTCOK: true,
                briefing: ['A Swedish fleet under the jarl Birger has sailed up the Neva and landed at the mouth of the Izhora. The Swedes plan to build a fort, close the river to Novgorod\'s trade and, perhaps, take Ladoga. They are waiting for the Finns to join them and have pitched camp in the open.',
                    'Alexander has barely three hundred of his own retinue and the Ladoga militia. He decides to strike before the enemy can dig in. Move fast, hit the camp from the forest, and do not let the Swedes get back to their ships in good order.'],
                hint: 'You are fewer than the enemy. Come through the forest from the south and hit the camp hard; their knights are the real threat, so kill the horsemen first.',
                scene: { seed: 501, tone: 'dawn', ground: 'coast', horizon: .45, items: [{ k: 'ship', x: .7, y: .66, s: .9, flag: '' }, { k: 'ship', x: .85, y: .72, s: .7, flag: '' }, { k: 'tent', x: .56, y: .76, s: 1.3, col: '#c8b888' }, { k: 'tent', x: .64, y: .8, s: 1.1, col: '#d8c898' }, riders(.14, .84, 7, '#6a2a1a', 1, 1.1), crowd(.06, .9, 10, 1.1), { k: 'tree', x: .28, y: .7, s: 1.8 }] },
                start: { age: 2, res: { food: 0, wood: 0, gold: 0, stone: 0 } },
                setup: [hero('boyar', 'Alexander Yaroslavich', 'alexander', 3, 1.5), group([['boyar', 10], ['spearman', 14], ['archer', 10], ['militia', 12], ['skirmisher', 8]], 'player', 'ptc')].flat(),
                enemies: [{ civ: 'vikings', diff: 'moderate' }],
                lose: { tcLost: false, tag: 'alexander', tagText: 'The prince has been killed.', allDead: true, time: 780, timeText: 'The Swedes have fortified their camp.' },
                objectives: [{ text: 'Storm the Swedish camp before it is fortified (13 minutes)', type: 'destroyTCs' }, { text: 'Optional: scatter the Swedish landing force (kill 40)', type: 'kills', n: 40 }],
                triggers: [
                    { when: { time: 2 }, do: [boss('knight', 'Birger Jarl', 'birger', 3, 1.2), ...group([['knight', 8], ['spearman', 14], ['archer', 10], ['militia', 12]], 'enemy', 'etc', null), { msg: 'The Swedish camp is at the river mouth — attack from the forest!', tone: 'green' }] },
                    W('a1', 150, 'The Swedes are forming up!', group([['spearman', 10], ['archer', 6]], 'enemy', 'etc', 'ptc')),
                    W('a2', 330, 'Birger\'s knights counter-charge!', group([['knight', 8], ['spearman', 8]], 'enemy', 'etc', 'ptc')),
                    { id: 'spear', when: { dead: 'birger' }, do: [{ msg: 'Alexander\'s own spear has marked Birger\'s face: the Swedish leader is down!', tone: 'green' }] }],
                victory: { title: 'The Neva', text: ['The Swedes are routed before they can build their fort. Their dead are carried to the ships under truce; some of their ships sail away with more bodies than living men. Birger himself is wounded, according to legend, by Alexander\'s spear.', 'The Novgorodians give the young prince a name that he will keep for ever: Alexander "of the Neva" — Nevsky.'], scene: { seed: 502, tone: 'day', ground: 'coast', items: [{ k: 'ship', x: .75, y: .7, s: .8, flag: '' }, riders(.2, .82, 7, '#6a2a1a', 1, 1.1), { k: 'flag', x: .1, y: .84, s: 1.4, col: '#a01820' }] } }
            },
            {
                id: 'm2', layout: 'nev_koporye', title: 'Koporye', year: '1241', place: 'Koporye, Votic lands', size: 'medium',
                briefing: ['Novgorod\'s boyars quarrelled with Alexander and drove him out within a year of the Neva. He had barely arrived at his father\'s court in Pereslavl when the Livonian Order took Pskov and, in the Votic lands, began to build a fortress at Koporye — a base only a few days from Novgorod itself.',
                    'Now the boyars are begging him to come back. Alexander agrees, on his own terms. He raises an army, builds a camp near Koporye and begins the assault on the German fort.'],
                hint: 'The fort stands on a hill. Bring rams and mangonels; the German knights will sortie against your camp, so keep your spearmen near your siege machines.',
                scene: { seed: 511, tone: 'storm', ground: 'land', horizon: .5, items: [{ k: 'castle', x: .8, y: .58, s: .7, col: '#1e2028' }, { k: 'smoke', x: .8, y: .5, s: 1 }, crowd(.08, .9, 10, 1.1), riders(.3, .78, 6, '#6a2a1a', 1, 1.1), { k: 'tree', x: .94, y: .68, s: 1.7 }] },
                start: { age: 3, res: { food: 600, wood: 700, gold: 300, stone: 250 } },
                enemies: [{ civ: 'teutons', diff: 'standard', age: 3 }],
                objectives: [{ text: 'Build a Siege Workshop and train 2 battering rams', type: 'train', unit: 'battering_ram', n: 2 }, { text: 'Storm Koporye: destroy the fortress\'s Town Center', type: 'destroyTCs' }],
                triggers: [
                    { when: { time: 5 }, do: [{ msg: 'Build rams. The Germans will sortie when your camp is exposed.' }] },
                    W('s1', 360, 'German knights sortie from the fort!', group([['teutonic_knight', 4], ['knight', 4], ['crossbowman', 8], ['spearman', 8]], 'enemy', 'etc', 'ptc')),
                    W('s2', 660, 'The garrison tries to break out!', group([['teutonic_knight', 6], ['knight', 6], ['crossbowman', 8]], 'enemy', 'etc', 'ptc'))],
                endChoice: { kick: 'Choice', title: 'The traitors of Koporye', scene: { seed: 512, tone: 'dusk', ground: 'land', items: [{ k: 'castle', x: .74, y: .58, s: .6, col: '#1e2028' }, { k: 'hero', x: .36, y: .9, s: 2, cloak: '#a01820' }] }, text: ['The fortress is razed to the ground. In its cellars, the Vodian and Chud villagers who sided with the Germans wait to learn their fate. The German knights are prisoners; Alexander will send them in chains to Novgorod.', 'The local lords urge swift punishment. What will Alexander do?'], choices: [
                    { text: 'Hang the traitors, pardon the rest', note: 'As the chronicle records. The country is quiet, and fear holds. Next mission: more gold, fewer volunteers.', set: { harsh: true }, pick: 'harsh' },
                    { text: 'Pardon the villagers and take their oath', note: 'The Vods send guides and spearmen with the army: 8 extra spearmen in the next mission.', set: { harsh: false }, pick: 'mercy' }] },
                victory: { title: 'Koporye is razed', text: ['The fort is destroyed to its foundations. The Germans in it are either dead or in chains. Koporye will be rebuilt later, in stone; for now the road to Novgorod from the west is free.', 'Next: Pskov, held by the Order since 1240.'], scene: { seed: 513, tone: 'fire', ground: 'land', items: [{ k: 'fire', x: .7, y: .74, s: 1.4 }, crowd(.1, .9, 10, 1.1), { k: 'flag', x: .3, y: .84, s: 1.4, col: '#a01820' }] } }
            },
            {
                id: 'm3', layout: 'nev_pskov', title: 'Pskov', year: 'March 1242', place: 'Pskov, on the Velikaya', size: 'medium',
                briefing: f => ['Two German bailiffs and a handful of knights hold Pskov for the Order, with a garrison. The citizens are sullen; Alexander\'s brother Andrei has arrived from Suzdal with a strong cavalry force. The Order and Bishop Hermann of Dorpat will not leave Pskov without a fight, and they have an army marching to relieve it.', f.harsh ? 'The north remembers Koporye: few Vodian guides come with your army.' : 'The Vodian guides who swore to Alexander at Koporye show him the back roads into the Pskov lands.', 'Take the city before the relief army arrives, and spare its people.'],
                hint: 'Suzdalian reinforcements (Andrei\'s riders) arrive a few minutes into the mission.',
                scene: { seed: 521, tone: 'day', ground: 'snow', horizon: .45, items: [{ k: 'castle', x: .78, y: .58, s: .9, col: '#1e2028' }, { k: 'wall', x: .6, x2: .98, y: .62, s: .7, col: '#2a2a30' }, crowd(.06, .9, 12, 1.1), riders(.34, .78, 6, '#6a2a1a', 1, 1.1)] },
                start: { age: 3, res: { food: 700, wood: 700, gold: 400, stone: 300 } },
                enemies: [{ civ: 'teutons', diff: 'hard', age: 3 }],
                objectives: [{ text: 'Raise a strong army (30 military units)', type: 'army', n: 30 }, { text: 'Free Pskov: destroy the Order\'s hold (Town Center)', type: 'destroyTCs' }],
                triggers: [
                    { when: { all: [{ noflag: 'harsh' }, { time: 3 }] }, do: [{ spawn: { type: 'spearman', owner: 'player', n: 8, at: 'ptc' } }, { msg: 'Eight Vodian spearmen join your army.', tone: 'green' }] },
                    { when: { all: [{ flag: 'harsh' }, { time: 3 }] }, do: [{ res: { gold: 300 } }] },
                    { id: 'andrei', when: { time: 240 }, do: [{ msg: 'Andrei Yaroslavich\'s Suzdalian cavalry arrives!', tone: 'green' }, { spawn: { type: 'boyar', owner: 'player', n: 6, at: 'ptc' } }, { spawn: { type: 'knight', owner: 'player', n: 6, at: 'ptc' } }] },
                    W('s1', 420, 'The garrison sorties!', group([['teutonic_knight', 4], ['spearman', 10], ['crossbowman', 8]], 'enemy', 'etc', 'ptc')),
                    W('s2', 720, 'The Bishop of Dorpat\'s relief column!', group([['knight', 8], ['spearman', 12], ['crossbowman', 10]], 'enemy', { fx: .98, fy: .2 }, 'ptc'))],
                victory: { title: 'Pskov is free', text: ['The Pskovians open the gates. The two German bailiffs are sent in chains to Novgorod; the garrison is expelled or killed. Alexander does not plunder the city.', 'The Order has lost its bridgehead. Now it can either retreat — or pay for the loss in blood. The bishop\'s army is already marching east over the ice of Lake Peipus.'], scene: { seed: 522, tone: 'dawn', ground: 'snow', items: [{ k: 'castle', x: .7, y: .58, s: .8, col: '#2a2a30' }, { k: 'flag', x: .7, y: .44, s: 1.4, col: '#a01820' }, crowd(.1, .9, 12, 1.1)] } }
            },
            {
                id: 'm4', layout: 'nev_peipus', title: 'Battle on the Ice', year: '5 April 1242', place: 'Lake Peipus, Raven\'s Rock', size: 'medium', noBase: true, noTCOK: true,
                briefing: ['On the morning of 5 April 1242, an army of German knights, Danish vassals, Estonian foot and the bishop\'s men advances across the frozen lake in the wedge formation of heavy horse that the Rus call "the pig". Alexander has put his army along the shore near Raven\'s Rock: archers and foot in the centre, cavalry hidden in the woods on both flanks.',
                    'The plan is to let the wedge hit the centre and be slowed by the Novgorodian line. Then the flank cavalry close the net. The ice is still strong enough for riders — but only just.',
                    'No base. Hold the centre, keep Alexander alive, and bring the ambush cavalry in at the right moment.'],
                hint: 'Hold the line in the centre with the foot soldiers. Your cavalry arrives on both flanks after about two minutes. If the Knights get through the centre, you lose the battle.',
                scene: { seed: 531, tone: 'dawn', ground: 'snow', horizon: .42, mountains: .3, items: [riders(.3, .72, 8, '#6a6a70', 1, 1.25), crowd(.7, .86, 12, 1.1), { k: 'flag', x: .78, y: .72, s: 1.4, col: '#a01820' }, { k: 'tree', x: .94, y: .62, s: 1.6 }] },
                start: { age: 3, res: { food: 0, wood: 0, gold: 0, stone: 0 } },
                setup: [hero('boyar', 'Alexander Yaroslavich', 'alexander', 3, 1.5), group([['spearman', 24], ['archer', 20], ['militia', 14], ['skirmisher', 10]], 'player', 'ptc')].flat(),
                enemies: [{ civ: 'teutons', diff: 'hard' }],
                lose: { tcLost: false, tag: 'alexander', tagText: 'Alexander has fallen — the host is lost.', allDead: true },
                objectives: [{ text: 'Break the Knights\' charge on the centre (kill 40)', type: 'kills', n: 40, required: true }, { text: 'Drive the Germans from the ice: destroy their camp', type: 'destroyTCs', after: 'o0' }],
                triggers: [
                    { when: { time: 3 }, do: [{ msg: 'Hold the line. The wedge is coming across the ice.', tone: 'amber' }] },
                    W('w1', 30, 'The German wedge advances across the ice!', group([['teutonic_knight', 10], ['knight', 14], ['spearman', 12], ['crossbowman', 10]], 'enemy', 'etc', 'ptc')),
                    { id: 'flankL', when: { time: 130 }, do: [{ msg: 'The ambush cavalry sweeps in on the left flank!', tone: 'green' }, { spawn: { type: 'boyar', owner: 'player', n: 8, at: { fx: .62, fy: .12 } } }, { spawn: { type: 'knight', owner: 'player', n: 6, at: { fx: .62, fy: .12 } } }] },
                    { id: 'flankR', when: { time: 150 }, do: [{ msg: 'And on the right!', tone: 'green' }, { spawn: { type: 'boyar', owner: 'player', n: 8, at: { fx: .62, fy: .9 } } }, { spawn: { type: 'knight', owner: 'player', n: 6, at: { fx: .62, fy: .9 } } }] },
                    { id: 'ice', when: { time: 210 }, do: [{ flood: .35 }, { debuff: { owner: 'enemy', cavalry: true, speed: .55, atk: .8 } }, { msg: 'The ice groans under the horses — legend says it breaks; the German wedge is bogged down!', tone: 'green' }] },
                    W('w2', 270, 'Estonian and Danish reserves charge!', group([['spearman', 14], ['archer', 10], ['knight', 6]], 'enemy', 'etc', 'ptc'))],
                victory: { title: 'Peipus', text: ['The wedge is surrounded and cut to pieces. Perhaps four hundred Germans are killed and fifty captured; the Livonian chroniclers say twenty knights fell. The survivors flee, pursued over the ice for miles.', 'The Order signs a peace giving up all its claims on Novgorod. Alexander will serve the Horde, as the Rus princes must — but the western frontier of the Rus will hold for centuries.'], scene: { seed: 532, tone: 'day', ground: 'snow', items: [riders(.3, .76, 8, '#6a6a70', 1, 1.2), crowd(.6, .88, 12, 1.1), { k: 'flag', x: .46, y: .72, s: 1.5, col: '#a01820' }] } }
            }
        ]
    }, { tab: 'europe', at: [31.4, 57.5], region: { c: [29.0, 58.7], w: 9 }, missions: { m1: [30.55, 59.82, 'r'], m2: [29.05, 59.7, 'l'], m3: [28.33, 57.82, 'b'], m4: [27.7, 58.4, 'r'] } });
})();
