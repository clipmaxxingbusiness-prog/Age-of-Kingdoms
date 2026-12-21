// ======================================================================
// v45.0 — CAMPAIGN: "Canossa" (1073 – 1084) — Henry IV and the Investiture Controversy
// Harzburg escape Aug 1073; Langensalza/Homburg 9 Jun 1075; Canossa 25–28 Jan 1077; Elster/Hohenmölsen 15 Oct 1080 (Rudolf mortally wounded);
// Rome taken Mar 1084, Henry crowned emperor 31 Mar 1084 by Clement III; Robert Guiscard approached and Henry withdrew (May 1084).
// ======================================================================
(function () {
    const X = window.MAPX33, C = window.C37; if (!X || !C || typeof registerCampaign !== 'function') return;
    const { crowd, riders, S, group, hero, boss, W, WA, stream } = C, L = X.layouts;
    L.can_harz = {
        params: { label: 'The Harz forest (1073)', pal: 'alpine', rock: 'grey', wood: 1.7, deer: 1 },
        spawn: { player: [.82, .2], bot_1: [.5, .5], bot_2: [.2, .16] },
        paint(g) {
            g.edgeWalls({ n: 4, s: 4, w: 3, e: 4 }, 'cliff', [['e', .2, .1], ['w', .82, .12], ['s', .14, .12]]);
            g.band([[.0, .4], [.3, .36], [.55, .3], [.78, .38], [1.0, .5]], 2.4, 'water', { wob: .8 }); g.ford(.3, .37, 4, 4); g.ford(.7, .34, 4, 4);
            g.blob(.5, .5, 4, 3, 'cliff'); g.hill(.82, .2, 8, .8); g.hill(.3, .7, 8, .6); g.hill(.6, .85, 8, .5);
            g.band([[.82, .2], [.7, .34], [.55, .5], [.38, .62], [.24, .74], [.14, .82]], 2.4, 'dirt', { wob: .4 });
        },
        forests: [[.66, .6, 16], [.4, .22, 16], [.3, .5, 16], [.5, .8, 16], [.86, .62, 14], [.14, .6, 12]]
    };
    L.can_unstrut = {
        params: { label: 'The Unstrut at Homburg (1075)', pal: 'euro', rock: 'grey', wood: 1.0, deer: 1 },
        spawn: { player: [.2, .62], bot_1: [.82, .36] },
        paint(g) {
            g.edgeWalls({ n: 3, s: 3, w: 3, e: 3 }, 'cliff', [['e', .36, .14], ['w', .62, .14]]);
            g.band([[.56, .0], [.52, .3], [.58, .55], [.54, .8], [.56, 1.0]], 2.6, 'water', { wob: .8 }); g.ford(.53, .34, 4, 4); g.ford(.57, .62, 4, 4);
            g.hill(.2, .62, 9, .55); g.hill(.82, .36, 9, .7); g.hill(.4, .2, 8, .4); g.hill(.66, .84, 8, .4);
            g.band([[.2, .62], [.4, .55], [.53, .34], [.7, .38], [.82, .36]], 2.4, 'dirt', { wob: .5 });
        },
        forests: [[.34, .84, 12], [.7, .16, 12], [.38, .36, 10], [.9, .7, 10]]
    };
    L.can_alps = {
        params: { label: 'The Mont Cenis pass (January 1077)', pal: 'snow', rock: 'ice', wood: 0.7, deer: 0.5 },
        spawn: { player: [.08, .78], bot_1: [.5, .18], bot_2: [.9, .26] },
        paint(g) {
            g.edgeWalls({ n: 7, s: 7, w: 3, e: 3 }, 'cliff', [['w', .78, .12], ['e', .26, .12]]);
            g.band([[.0, .5], [.2, .52], [.34, .4], [.5, .5], [.66, .36], [.84, .46], [1.0, .4]], 6.0, 'cliff', { wob: 1.8, seed: 14 });
            g.where((fx, fy) => Math.abs(fx - .26) < .02 && Math.abs(fy - .48) < .06, 'dirt', { force: true });
            g.where((fx, fy) => Math.abs(fx - .58) < .02 && Math.abs(fy - .42) < .06, 'dirt', { force: true });
            g.where((fx, fy) => Math.abs(fx - .9) < .02 && Math.abs(fy - .42) < .06, 'dirt', { force: true });
            g.band([[.08, .78], [.2, .66], [.26, .5], [.4, .6], [.58, .44], [.74, .3], [.9, .26]], 2.4, 'dirt', { wob: .4 });
            g.hill(.08, .78, 6, .5); g.hill(.9, .26, 7, .5);
        },
        forests: [[.2, .9, 10], [.5, .84, 10], [.74, .12, 8], [.4, .22, 8]]
    };
    L.can_elster = {
        params: { label: 'The White Elster (1080)', pal: 'euro', rock: 'grey', wood: 1.0, deer: 1 },
        spawn: { player: [.2, .6], bot_1: [.82, .4] },
        paint(g) {
            g.edgeWalls({ n: 3, s: 3, w: 3, e: 3 }, 'cliff', [['e', .4, .14], ['w', .6, .14]]);
            g.band([[.5, .0], [.54, .3], [.48, .55], [.54, .8], [.5, 1.0]], 3.4, 'water', { wob: 1 }); g.blob(.5, .3, 3, 5, 'water'); g.blob(.52, .7, 3, 5, 'water');
            g.ford(.52, .42, 4, 4); g.ford(.5, .56, 4, 4); g.ford(.52, .88, 4, 4);
            g.hill(.2, .6, 8, .5); g.hill(.82, .4, 9, .6); g.hill(.35, .18, 7, .4); g.hill(.68, .85, 7, .4);
            g.band([[.2, .6], [.4, .55], [.51, .5], [.66, .44], [.82, .4]], 2.4, 'dirt', { wob: .5 });
        },
        forests: [[.34, .82, 10], [.7, .18, 10], [.9, .74, 10], [.24, .26, 10]]
    };
    L.can_rome = {
        params: { label: 'Rome (1084)', pal: 'med', rock: 'lime', wood: 0.6, deer: 0.7 },
        spawn: { player: [.18, .5], bot_1: [.8, .46] },
        paint(g) {
            g.edgeWalls({ n: 4, s: 4, w: 3, e: 4 }, 'cliff', [['w', .5, .14], ['e', .46, .12], ['s', .5, .1]]);
            g.band([[.46, .0], [.5, .25], [.56, .45], [.5, .7], [.54, 1.0]], 3.4, 'water', { wob: .7 }); g.ford(.5, .3, 4, 4); g.ford(.54, .7, 4, 4);
            g.hill(.8, .46, 9, .9); g.hill(.18, .5, 8, .5); g.hill(.36, .2, 7, .4); g.hill(.36, .84, 7, .4);
            g.band([[.18, .5], [.36, .46], [.52, .35], [.66, .42], [.8, .46]], 2.4, 'dirt', { wob: .4 });
        },
        forests: [[.3, .26, 10], [.3, .76, 10], [.7, .8, 10], [.9, .16, 8]]
    };

    C.reg({
        id: 'canossa', civ: 'teutons', title: 'Canossa', years: '1073 – 1084', carry: { cap: 5 }, easyUnit: 'knight',
        blurb: ['Henry IV became King of Germany at six and Emperor-elect at sixteen. He has inherited a kingdom of quarrelsome dukes — and a Church that, under the new pope Gregory VII, claims the right to depose kings and to say who may appoint bishops.',
            'The quarrel that follows is called the Investiture Controversy. It will humiliate an emperor in the snows of the Alps, tear Germany apart in civil war, and end with an emperor in Rome and a pope under Norman guard.',
            'You play the Germans: knights, spearmen and crossbowmen, under a king who has to be as good a diplomat as a soldier.'],
        epilogue: 'Henry died in 1106, deposed by his own son. The quarrel ended only in 1122 with the Concordat of Worms, which split the difference between pope and emperor. "Going to Canossa" has meant, ever since, bowing to superior authority — usually in a more humiliating way than the original ever was.',
        missions: [
            {
                id: 'm1', layout: 'can_harz', title: 'Flight from the Harzburg', year: 'August 1073', place: 'The Harz mountains', size: 'medium', noBase: true, noTCOK: true,
                briefing: ['The Saxon nobles have risen against the young king. Henry\'s Harzburg — a castle he has built to hold them down — is under siege, and it is his people\'s hatred of the castle, as much as the Saxon dukes\', that has brought the whole of Saxony out against him.',
                    'There are not enough men to break out by force. On the night of 9 August, Henry leaves by a secret postern with a handful of companions and slips into the forest. The Saxons will be hunting him all night.',
                    'No base, no reinforcements. Lead the king through the forest and out of the Saxon lands to the loyal town of Hersfeld in the south-west.'],
                hint: 'Avoid the main road. Scouts of the Saxon dukes are in the forest, and there are ambush parties on every path. Henry (★) must survive.',
                scene: { seed: 601, tone: 'night', ground: 'land', horizon: .4, mountains: 1.8, items: [{ k: 'castle', x: .84, y: .52, s: .65, col: '#060810' }, { k: 'fire', x: .86, y: .74, s: .9 }, { k: 'tree', x: .12, y: .6, s: 2 }, { k: 'tree', x: .3, y: .66, s: 1.6 }, { k: 'hero', x: .5, y: .9, s: 2, cloak: '#2a1a2a' }, crowd(.2, .92, 6, 1.1)] },
                start: { age: 2, res: { food: 0, wood: 0, gold: 0, stone: 0 } },
                setup: [hero('knight', 'King Henry IV', 'henry', 3, 1.3), group([['knight', 6], ['spearman', 6], ['crossbowman', 5], ['militia', 4]], 'player', 'ptc')].flat(),
                enemies: [{ civ: 'saxons', diff: 'moderate' }, { civ: 'saxons', diff: 'moderate' }],
                lose: { tcLost: false, tag: 'henry', tagText: 'The king has been captured.', allDead: true },
                ambushes: [
                    { id: 'a1', at: { fx: .7, fy: .34 }, type: ['thegn', 'archer', 'militia'], n: 7, r: 280, msg: 'Saxon scouts at the stream!' },
                    { id: 'a2', at: { fx: .55, fy: .5 }, type: ['thegn', 'spearman', 'archer'], n: 8, r: 300, msg: 'A Saxon camp on the road!' },
                    { id: 'a3', at: { fx: .38, fy: .62 }, type: ['thegn', 'militia', 'archer'], n: 8, r: 300, msg: 'The woods ring with horns!' },
                    { id: 'a4', at: { fx: .26, fy: .72 }, type: ['thegn', 'knight', 'archer'], n: 9, r: 300, msg: 'Riders in the path!' }],
                objectives: [{ text: 'Reach Hersfeld in the south-west with King Henry alive', type: 'reach', at: { fx: .13, fy: .83 }, r: 220, tag: 'henry' }, { text: 'Optional: break the Saxon hunters (kill 30)', type: 'kills', n: 30 }],
                triggers: [
                    { when: { time: 3 }, do: [{ msg: 'Slip away through the forest. Avoid the road and the Saxon camps.' }] },
                    W('h1', 150, 'Saxon horsemen are on your trail!', group([['thegn', 8], ['knight', 4]], 'enemy', { fx: .85, fy: .18 }, 'ptc')),
                    W('h2', 330, 'More hunters from the camp!', group([['thegn', 8], ['archer', 6]], 'enemy', { fx: .6, fy: .55 }, 'ptc'))],
                victory: { title: 'Hersfeld', text: ['Henry reaches the Abbey of Hersfeld on foot, exhausted, with a few knights. The Saxon dukes cannot catch him: their own people no longer like the castles — the rebellion has run out of cause.', 'The king will make peace and promise to demolish the Harzburg. The Saxons, in a fit of anger, will dig up and scatter the bones of the king\'s family, buried at the castle church. Henry will not forget.'], scene: { seed: 602, tone: 'dawn', ground: 'land', items: [{ k: 'hero', x: .5, y: .9, s: 2.1, cloak: '#2a1a2a' }, crowd(.2, .9, 6, 1.1), { k: 'tree', x: .9, y: .64, s: 1.8 }] } }
            },
            {
                id: 'm2', layout: 'can_unstrut', title: 'The Unstrut', year: '9 June 1075', place: 'Langensalza / Homburg, Thuringia', size: 'medium',
                briefing: ['Two years later Henry is ready. He has raised a great army from Swabia, Bavaria, Bohemia and Lorraine. The Saxons believe that a truce holds; they have camped in the open near the Homburg, on the River Unstrut, with their dukes spread around the countryside.',
                    'Build your camp across the river, raise an army worthy of an emperor-to-be, and cross the Unstrut at the ford before the enemy can gather.'],
                hint: 'The Saxons have few knights. Their strength is their huge axemen and levy infantry. Archers and crossbowmen make a good screen for your horse.',
                scene: { seed: 611, tone: 'day', ground: 'land', horizon: .5, items: [riders(.2, .76, 8, '#5a5a62', 1, 1.2), crowd(.08, .9, 12, 1.1, '#e8e8e8'), { k: 'flag', x: .12, y: .85, s: 1.4, col: '#c01820' }, { k: 'tent', x: .72, y: .74, s: 1.4, col: '#c8b888' }, { k: 'tent', x: .82, y: .78, s: 1.2, col: '#d8c898' }] },
                start: { age: 3, res: { food: 600, wood: 600, gold: 400, stone: 200 } },
                enemies: [{ civ: 'saxons', diff: 'standard' }],
                objectives: [{ text: 'Raise an army of 35 military units', type: 'army', n: 35 }, { text: 'Break the Saxon host (kill 45)', type: 'kills', n: 45, required: true }, { text: 'Destroy the Saxon camp', type: 'destroyTCs' }],
                triggers: [
                    W('s1', 260, 'The Saxons have heard — their first levy is marching!', group([['thegn', 8], ['militia', 10], ['archer', 6]], 'enemy', 'etc', 'ptc')),
                    W('s2', 480, 'The dukes\' retinues arrive!', group([['thegn', 10], ['knight', 6], ['spearman', 10]], 'enemy', 'etc', 'ptc')),
                    W('s3', 720, 'Otto of Nordheim leads the last Saxon charge!', group([['thegn', 14], ['knight', 8], ['archer', 8]], 'enemy', 'etc', 'ptc'))],
                victory: { title: 'The Saxons are broken', text: ['The Saxon host is annihilated. Thousands lie dead on the Unstrut. The dukes surrender in October, barefoot, at Spier.', 'Henry stands at the height of his power: he has crushed his rebels and he is firmly in control. And then, in December 1075, a letter arrives from Rome: Pope Gregory VII warns him to stop selling bishoprics.'], scene: { seed: 612, tone: 'dusk', ground: 'land', items: [riders(.3, .78, 8, '#5a5a62', 1, 1.2), { k: 'flag', x: .2, y: .84, s: 1.5, col: '#c01820' }, { k: 'fire', x: .82, y: .72, s: 1 }] } }
            },
            {
                id: 'm3', layout: 'can_alps', title: 'The Road to Canossa', year: 'January 1077', place: 'The Mont Cenis pass, over the Alps', size: 'medium', noBase: true, noTCOK: true,
                briefing: ['In 1076 Henry had the German bishops declare Gregory deposed; Gregory replied by excommunicating the king and releasing his subjects from their oaths. At once the German princes, led by Rudolf of Swabia, met at Tribur and told Henry: be absolved by the Pope within a year, or lose the throne.',
                    'The pass over the Brenner is held by his enemies. Henry takes his wife Bertha and his three-year-old son across Mont Cenis, in the worst winter in living memory, and heads for Canossa, the castle of Countess Matilda of Tuscany, where the Pope has stopped on his way north.',
                    'No base. Reach Canossa before the winter kills your horses — and your supplies.'],
                hint: 'You have 12 minutes. The cold is slowly killing your column, so move fast, but keep Henry in the middle. Rebel dukes hold the pass ambushes.',
                scene: { seed: 621, tone: 'storm', ground: 'snow', horizon: .45, mountains: 2.4, items: [{ k: 'cliff', side: 'l', h: 170, col: '#cdd6dd' }, { k: 'cliff', side: 'r', h: 150, col: '#cdd6dd' }, { k: 'path', x0: .2, x1: .6 }, crowd(.2, .9, 8, 1.1, '#e8e8e8'), { k: 'hero', x: .5, y: .88, s: 2.1, cloak: '#2a1a2a' }] },
                start: { age: 3, res: { food: 0, wood: 0, gold: 0, stone: 0 } },
                setup: [hero('knight', 'King Henry IV', 'henry', 3, 1.3), group([['knight', 6], ['spearman', 6], ['crossbowman', 6], ['militia', 6], ['villager', 4]], 'player', 'ptc')].flat(),
                enemies: [{ civ: 'saxons', diff: 'moderate' }, { civ: 'italians', team: 1, diff: 'easiest' }],
                lose: { tcLost: false, tag: 'henry', tagText: 'Henry has died in the Alps.', allDead: true, time: 720, timeText: 'The year is up: Henry has lost his chance.' },
                ambushes: [
                    { id: 'a1', at: { fx: .26, fy: .56 }, type: ['spearman', 'crossbowman', 'militia'], n: 8, r: 280, msg: 'Rudolf\'s men hold the first col!' },
                    { id: 'a2', at: { fx: .38, fy: .6 }, type: ['thegn', 'crossbowman'], n: 8, r: 280, msg: 'Ambush in the snowdrifts!' },
                    { id: 'a3', at: { fx: .58, fy: .46 }, type: ['knight', 'spearman', 'crossbowman'], n: 9, r: 300, msg: 'The rebel dukes block the summit!' },
                    { id: 'a4', at: { fx: .74, fy: .32 }, type: ['knight', 'thegn', 'crossbowman'], n: 9, r: 300, msg: 'The downhill road is watched!' }],
                objectives: [{ text: 'Reach Canossa (far east) with King Henry alive', type: 'reach', at: { fx: .92, fy: .28 }, r: 240, tag: 'henry' }, { text: 'Optional: clear the rebel ambushers (kill 25)', type: 'kills', n: 25 }],
                triggers: [
                    { when: { time: 3 }, do: [{ msg: 'No base. Reach Canossa within twelve minutes: the cold is killing the column.' }] },
                    W('c1', 220, 'The cold bites: horses are dying.', [{ debuff: { owner: 'player', speed: .92, atk: .95 } }]),
                    W('c2', 420, 'Rebel horsemen at your back!', group([['knight', 6], ['thegn', 6]], 'enemy', { fx: .05, fy: .78 }, 'ptc'))],
                endChoice: { kick: 'Choice', title: 'The gate of Canossa', scene: { seed: 622, tone: 'dawn', ground: 'snow', items: [{ k: 'castle', x: .72, y: .58, s: .8, col: '#cdd6dd' }, { k: 'hero', x: .3, y: .9, s: 2.1, cloak: '#2a1a2a' }] }, text: ['The gate is closed. For three days — the 25th, 26th and 27th of January — the king of Germany stands in the courtyard in a penitent\'s wool shirt, barefoot in the snow, asking to be received. Matilda and the abbot of Cluny plead for him. On the fourth day the Pope lifts the ban.', 'Is this the best way?'], choices: [
                    { text: 'Do penance (as history records)', note: 'Gregory lifts the excommunication and the German princes lose their excuse. Your Italian bishops cheer: more help next mission.', set: { penance: true }, pick: 'penance' },
                    { text: 'Refuse to kneel; fight on', note: 'No absolution. The rebels are free to elect a rival king. Your army is angry and eager: veteran knights join, but Henry\'s legitimacy suffers.', set: { penance: false }, pick: 'defy' }] },
                victory: { title: 'Canossa', text: ['The excommunication is lifted. Henry has won the first round by humbling himself — which is exactly what his enemies had intended. Within weeks, the German rebels elect Rudolf of Rheinfelden as anti-king anyway.', 'A civil war begins that will last three years.'], scene: { seed: 623, tone: 'day', ground: 'snow', items: [{ k: 'castle', x: .7, y: .58, s: .8, col: '#cdd6dd' }, { k: 'flag', x: .7, y: .44, s: 1.4, col: '#c01820' }, crowd(.1, .9, 8, 1.1, '#e8e8e8')] } }
            },
            {
                id: 'm4', layout: 'can_elster', title: 'The Right Hand of Rudolf', year: '15 October 1080', place: 'The White Elster, near Hohenmölsen', size: 'medium',
                briefing: f => ['Pope Gregory excommunicated Henry again in 1080 and recognised Rudolf as king. Henry replied by having his own antipope, Clement III, elected. Now the two armies meet on the White Elster, in the marshes of Saxony.', f.penance ? 'Your Lombard bishops have sent a contingent of crossbowmen in thanks for Canossa.' : 'Your unrepentant retinue has swelled with fighters who do not care what the Pope says.', 'The marshy river meadows slow cavalry, and Rudolf\'s Saxons are more numerous than yours. Henry\'s army is beaten in the centre but the field is not lost until the rival king himself is dead.'],
                hint: 'The enemy commander is the named knight Rudolf. Break their charge on the near bank, cross at the fords and hunt him down.',
                scene: { seed: 631, tone: 'storm', ground: 'marsh', horizon: .5, items: [riders(.2, .78, 8, '#5a5a62', 1, 1.2), crowd(.6, .84, 14, 1.0, '#8a7a5a'), { k: 'flag', x: .8, y: .7, s: 1.4, col: '#2a5a2a' }, { k: 'tree', x: .94, y: .62, s: 1.6 }] },
                start: { age: 3, res: { food: 600, wood: 600, gold: 300, stone: 200 } },
                enemies: [{ civ: 'saxons', diff: 'hard' }],
                objectives: [{ text: 'Defeat the Saxon vanguard (kill 40)', type: 'kills', n: 40, required: true }, { text: 'Kill the anti-king Rudolf of Rheinfelden', type: 'killTag', tag: 'rudolf' }],
                triggers: [
                    { when: { time: 2 }, do: [boss('knight', 'Rudolf of Rheinfelden', 'rudolf', 3, 1.3), ...group([['thegn', 12], ['knight', 8], ['spearman', 10]], 'enemy', 'etc', null)] },
                    { when: { all: [{ flag: 'penance' }, { time: 2 }] }, do: [{ spawn: { type: 'crossbowman', owner: 'player', n: 10, at: 'ptc' } }] },
                    { when: { all: [{ noflag: 'penance' }, { time: 2 }] }, do: [{ spawn: { type: 'knight', owner: 'player', n: 6, at: 'ptc' } }] },
                    W('e1', 240, 'The Saxons cross at the north ford!', group([['thegn', 10], ['spearman', 10], ['knight', 6]], 'enemy', 'etc', 'ptc')),
                    W('e2', 480, 'Rudolf commits his reserves!', group([['thegn', 12], ['knight', 8], ['archer', 8]], 'enemy', 'etc', 'ptc')),
                    { id: 'rud', when: { dead: 'rudolf' }, do: [{ msg: 'Rudolf has fallen — his right hand cut off, as the story says. The anti-king is dying.', tone: 'green' }] }],
                victory: { title: 'The anti-king is dead', text: ['Rudolf of Rheinfelden receives a mortal wound in the fight — his right hand is cut off by a sword stroke — and dies that night. A chronicler writes that this was the hand with which he swore loyalty to Henry.', 'Without their king, the Saxon rebels melt away. Henry turns south to settle his account with Rome.'], scene: { seed: 632, tone: 'day', ground: 'marsh', items: [riders(.3, .78, 8, '#5a5a62', 1, 1.2), { k: 'flag', x: .2, y: .84, s: 1.5, col: '#c01820' }, crowd(.6, .88, 10, 1.0)] } }
            },
            {
                id: 'm5', layout: 'can_rome', title: 'The Emperor in Rome', year: '1084', place: 'Rome', size: 'medium',
                briefing: ['Henry has laid siege to Rome three times; each time sickness, heat and Roman gold have driven him off. In 1084 the city finally opens its gates. Pope Gregory has fled to the Castel Sant\'Angelo, where he is besieged in turn.',
                    'Antipope Clement III will crown Henry Emperor in St Peter\'s on Palm Sunday. But Robert Guiscard, the Norman duke, is marching north with an army that is said to be thirty thousand strong, and he is coming to rescue Gregory.',
                    'You must take the Leonine City — the pope\'s fortress — before the Normans arrive in fourteen minutes.'],
                hint: 'You have 15 minutes. Siege weapons and strong infantry take Roman walls quickly. The Normans will arrive with heavy cavalry about 13 minutes in.',
                scene: { seed: 641, tone: 'dusk', ground: 'land', horizon: .48, items: [{ k: 'castle', x: .78, y: .58, s: 1, col: '#2a1c12' }, { k: 'wall', x: .56, x2: .98, y: .64, s: .7, col: '#3a2a1c' }, crowd(.06, .9, 12, 1.1, '#e8e8e8'), { k: 'treb', x: .34, y: .76, s: 1.2 }, { k: 'flag', x: .12, y: .85, s: 1.4, col: '#c01820' }] },
                start: { age: 4, res: { food: 900, wood: 900, gold: 700, stone: 500 } },
                enemies: [{ civ: 'italians', diff: 'hard', age: 4 }],
                lose: { time: 900, timeText: 'The Normans have arrived: Henry withdraws from Rome, as he did in history.' },
                objectives: [{ text: 'Take the Leonine City before Guiscard arrives (15 minutes)', type: 'destroyTCs' }, { text: 'Optional: break the Roman militia (kill 50)', type: 'kills', n: 50 }],
                triggers: [
                    { when: { time: 4 }, do: [{ msg: 'Robert Guiscard is on the march. Take the city quickly.' }] },
                    W('r1', 240, 'The Roman militia sorties!', group([['spearman', 10], ['crossbowman', 8], ['knight', 4]], 'enemy', 'etc', 'ptc')),
                    W('r2', 480, 'Matilda\'s Tuscan knights try to break through!', group([['knight', 8], ['genoese_crossbowman', 8], ['spearman', 10]], 'enemy', 'etc', 'ptc')),
                    W('n1', 780, 'The Norman banners on the southern road!', group([['serjeant', 10], ['knight', 10]], 'bot_1', { fx: .96, fy: .84 }, 'ptc'))],
                victory: { title: 'The Emperor is crowned', text: ['On 31 March 1084, Palm Sunday, Henry IV is crowned Emperor of the Romans by his antipope in St Peter\'s. Pope Gregory is still in the Castel Sant\'Angelo, besieged.', 'A few weeks later Robert Guiscard reaches Rome. Henry has already left; Guiscard\'s army frees the Pope and sacks the city, and Gregory leaves with the Normans for Salerno. He dies there the next year: "I have loved justice and hated iniquity, therefore I die in exile."'], scene: { seed: 642, tone: 'day', ground: 'land', items: [{ k: 'castle', x: .64, y: .58, s: .9, col: '#2a1c12' }, { k: 'flag', x: .64, y: .42, s: 1.5, col: '#c01820' }, crowd(.1, .9, 12, 1.1, '#e8e8e8')] } }
            }
        ]
    }, { tab: 'europe', at: [10.5, 44.6], region: { c: [9.8, 46.9], w: 34 }, missions: { m1: [10.55, 51.85, 't'], m2: [10.65, 51.1, 'l'], m3: [6.9, 45.25, 'l'], m4: [12.1, 51.15, 'r'], m5: [12.5, 41.9, 'r'] } });
})();
