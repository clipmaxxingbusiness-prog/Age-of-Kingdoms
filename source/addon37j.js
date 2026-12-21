// ======================================================================
// v45.0 — CAMPAIGN: "Genghis Khan" (c. 1181 – 1220)
// Rescue of Börte from the Merkits (early 1180s); Khalakhaljid Sands and the Baljuna Covenant (1203); Chakirmaut / the Naimans (1204);
// Yehuling (1211) against the Jin; the siege of Zhongdu (1213–15); Khwarazm: Otrar, Bukhara, Samarkand (1219–20).
// ======================================================================
(function () {
    const X = window.MAPX33, C = window.C37; if (!X || !C || typeof registerCampaign !== 'function') return;
    const { crowd, riders, S, group, hero, boss, W, WA, stream } = C, L = X.layouts;
    L.gen_selenga = {
        params: { label: 'The Selenga valley (c. 1181)', pal: 'steppe', rock: 'dry', wood: 0.5, deer: 2 },
        spawn: { player: [.16, .72], bot_1: [.8, .28] },
        paint(g) {
            g.edgeWalls({ n: 4, s: 4, w: 3, e: 4 }, 'cliff', [['w', .72, .14], ['e', .28, .12]]);
            g.band([[.0, .5], [.2, .46], [.42, .5], [.6, .44], [.8, .5], [1.0, .46]], 3.4, 'water', { wob: .7 }); g.ford(.3, .48, 5, 5); g.ford(.7, .46, 5, 5);
            g.hill(.16, .72, 9, .5); g.hill(.8, .28, 9, .6); g.hill(.46, .2, 8, .4); g.hill(.5, .86, 8, .4);
            g.band([[.16, .72], [.3, .58], [.5, .46], [.66, .36], [.8, .28]], 2.6, 'dirt', { wob: .5 });
        },
        forests: [[.34, .86, 8], [.7, .78, 8], [.3, .2, 8]]
    };
    L.gen_sands = {
        params: { label: 'Khalakhaljid Sands (1203)', pal: 'steppe', rock: 'sand', wood: 0.2, deer: 1 },
        spawn: { player: [.8, .66], bot_1: [.2, .3] },
        paint(g) {
            g.edgeWalls({ n: 3, s: 3, w: 3, e: 3 }, 'cliff', [['w', .3, .12], ['e', .66, .1]]);
            g.blob(.5, .5, 8, 6, 'sand'); g.blob(.3, .7, 6, 4, 'sand'); g.blob(.7, .3, 6, 4, 'sand');
            g.blob(.14, .14, 6, 5, 'water', { wob: .4 });           // Lake Baljuna, in the north-west
            g.shore(1, 'sand');
            g.hill(.8, .66, 8, .5); g.hill(.2, .3, 8, .5); g.hill(.5, .18, 7, .4); g.hill(.5, .86, 7, .4);
            g.band([[.8, .66], [.6, .52], [.42, .4], [.28, .28], [.16, .18]], 2.6, 'dirt', { wob: .5 });
        },
        forests: [[.36, .84, 6], [.64, .14, 6]]
    };
    L.gen_chakirmaut = {
        params: { label: 'Chakirmaut (1204)', pal: 'steppe', rock: 'dry', wood: 0.6, deer: 1.6 },
        spawn: { player: [.18, .6], bot_1: [.82, .38], bot_2: [.84, .74] },
        paint(g) {
            g.edgeWalls({ n: 5, s: 5, w: 3, e: 5 }, 'cliff', [['w', .6, .14], ['e', .38, .12], ['e', .74, .12]]);
            g.band([[.52, .0], [.5, .3], [.56, .55], [.5, .8], [.54, 1.0]], 2.6, 'water', { wob: .8 }); g.ford(.51, .34, 5, 5); g.ford(.54, .62, 5, 5);
            g.hill(.18, .6, 9, .5); g.hill(.82, .38, 9, .8); g.hill(.84, .74, 8, .6); g.hill(.4, .2, 8, .5);
            g.band([[.18, .6], [.36, .52], [.51, .34], [.68, .4], [.82, .38]], 2.6, 'dirt', { wob: .5 }); g.band([[.54, .62], [.7, .72], [.84, .74]], 2.4, 'dirt', { wob: .5 });
        },
        forests: [[.34, .84, 8], [.66, .12, 8]]
    };
    L.gen_yehuling = {
        params: { label: 'Yehuling, Wild Fox Ridge (1211)', pal: 'steppe', rock: 'dry', wood: 0.6, deer: 1.2 },
        spawn: { player: [.16, .52], bot_1: [.84, .46] },
        paint(g) {
            g.edgeWalls({ n: 4, s: 4, w: 3, e: 4 }, 'cliff', [['w', .52, .16], ['e', .46, .14]]);
            g.band([[.4, .0], [.44, .3], [.38, .55], [.44, .8], [.4, 1.0]], 2.4, 'water', { wob: .8 }); g.ford(.42, .34, 6, 5); g.ford(.4, .66, 6, 5);
            g.band([[.58, .1], [.62, .35], [.6, .6], [.64, .88]], 5, 'cliff', { wob: 1.4, seed: 5 });
            g.where((fx, fy) => Math.abs(fx - .61) < .03 && Math.abs(fy - .46) < .07, 'dirt', { force: true });
            g.hill(.16, .52, 8, .4); g.hill(.84, .46, 10, .8); g.hill(.3, .2, 8, .4); g.hill(.3, .84, 8, .4);
            g.band([[.16, .52], [.3, .5], [.42, .34], [.6, .46], [.84, .46]], 2.6, 'dirt', { wob: .4 });
        },
        forests: [[.76, .8, 8], [.76, .16, 8], [.26, .7, 8]]
    };
    L.gen_zhongdu = {
        params: { label: 'Zhongdu (Beijing, 1213–15)', pal: 'steppe', rock: 'dry', wood: 0.8, deer: 1 },
        spawn: { player: [.18, .52], bot_1: [.82, .5] },
        paint(g) {
            g.edgeWalls({ n: 4, s: 4, w: 3, e: 4 }, 'cliff', [['w', .52, .14]]);
            g.band([[.52, .0], [.56, .3], [.5, .55], [.56, .8], [.52, 1.0]], 2.6, 'water', { wob: .7 }); g.ford(.54, .34, 5, 5); g.ford(.54, .7, 5, 5);
            g.hill(.82, .5, 10, .7); g.hill(.18, .52, 9, .5); g.hill(.4, .2, 8, .4); g.hill(.4, .86, 8, .4);
            g.band([[.18, .52], [.36, .5], [.54, .34], [.7, .44], [.82, .5]], 2.6, 'dirt', { wob: .5 });
        },
        forests: [[.34, .76, 10], [.66, .84, 10], [.66, .14, 10]]
    };
    L.gen_samarkand = {
        params: { label: 'Samarkand (1220)', pal: 'oasis', rock: 'sand', wood: 0.6, deer: 0.8 },
        spawn: { player: [.18, .52], bot_1: [.82, .5], bot_2: [.82, .16] },
        paint(g) {
            g.edgeWalls({ n: 5, s: 5, w: 3, e: 5 }, 'cliff', [['w', .52, .14], ['e', .16, .1]]);
            g.band([[.5, .0], [.54, .3], [.48, .55], [.54, .8], [.5, 1.0]], 2.8, 'water', { wob: .7 }); g.ford(.52, .36, 5, 5); g.ford(.52, .7, 5, 5);
            g.hill(.82, .5, 10, .8); g.hill(.18, .52, 8, .4); g.hill(.82, .16, 8, .5); g.hill(.36, .84, 8, .4);
            g.band([[.18, .52], [.34, .48], [.52, .36], [.68, .46], [.82, .5]], 2.6, 'dirt', { wob: .4 }); g.band([[.68, .44], [.78, .3], [.82, .16]], 2.4, 'dirt', { wob: .4 });
        },
        forests: [[.34, .22, 10], [.66, .8, 10], [.9, .7, 8]]
    };

    C.reg({
        id: 'genghis', civ: 'mongols', title: 'Genghis Khan', years: '1181 – 1220', carry: { cap: 5 }, easyUnit: 'cavalry_archer',
        blurb: ['Temüjin is born around 1162 on the banks of the Onon, the son of a minor chieftain who is poisoned by Tatars when the boy is nine. Abandoned by his clan, he grows up hunting marmots and fish with his mother and brothers. His first wife is kidnapped on the wedding day. He has no army, no land and no friends.',
            'Forty years later he will rule an empire from the Pacific Ocean to the Caspian. This campaign follows his rise: the rescue of Börte, the darkest year at the Baljuna lake, the conquest of the steppe, the war against the Jin of northern China and the first strike at the Muslim empire of Khwarazm.',
            'You play the Mongols: mounted archers, the fastest army in the world, in the hands of the best organiser it has ever known. Your enemies are bigger. Your enemies are slower.'],
        epilogue: 'Genghis Khan died in August 1227 during the campaign against the Western Xia. His sons and grandsons conquered China, Persia, Russia and parts of Europe, and ruled the largest contiguous land empire in history. Modern historians still argue over whether he was a monster, a genius or both. He remains, in Mongolia, the founding father.',
        missions: [
            {
                id: 'm1', layout: 'gen_selenga', title: 'The Stolen Bride', year: 'c. 1181', place: 'The Selenga river', size: 'medium', noBase: true, noTCOK: true,
                briefing: ['Temüjin is about twenty. Not long after his marriage to Börte, a band of Merkit raiders takes her away. They carry her off to the Merkit camp in the north.',
                    'Temüjin has no army. But he has a father\'s old friend, Toghrul, Khan of the Keraits, and a boyhood sworn brother, Jamukha, who is now a rising chief of his own tribe. Each lends him ten thousand men.',
                    'No base. Ride to the Merkit camp, cross the Selenga at the fords and rescue Börte before the Merkits flee.'],
                hint: 'You have light cavalry and horse archers. The Merkits are scattered over a wide area: hit each group, one at a time.',
                scene: { seed: 1101, tone: 'night', ground: 'land', horizon: .45, items: [riders(.2, .78, 10, '#3a2a1a', 1, 1.15), { k: 'fire', x: .82, y: .72, s: 1.2 }, { k: 'tent', x: .74, y: .74, s: 1.2, col: '#8a7a5a' }, { k: 'tent', x: .86, y: .78, s: 1.2, col: '#7a6a4a' }, { k: 'hero', x: .46, y: .88, s: 2, cloak: '#5a2a1a' }] },
                start: { age: 2, res: { food: 0, wood: 0, gold: 0, stone: 0 } },
                setup: [hero('cavalry_archer', 'Temüjin', 'temujin', 3, 1.4), group([['cavalry_archer', 14], ['scout', 6], ['spearman', 10], ['knight', 6], ['archer', 8]], 'player', 'ptc')].flat(),
                enemies: [{ civ: 'cumans', diff: 'moderate' }],
                lose: { tcLost: false, tag: 'temujin', tagText: 'Temüjin has fallen.', allDead: true },
                ambushes: [
                    { id: 'a1', at: { fx: .3, fy: .58 }, type: ['cavalry_archer', 'spearman'], n: 6, r: 280, msg: 'Merkit pickets at the first ford!' },
                    { id: 'a2', at: { fx: .52, fy: .42 }, type: ['cavalry_archer', 'kipchak', 'spearman'], n: 8, r: 300, msg: 'A Merkit war-party!' },
                    { id: 'a3', at: { fx: .7, fy: .36 }, type: ['kipchak', 'cavalry_archer'], n: 8, r: 300, msg: 'Merkit guards at the second ford!' }],
                objectives: [{ text: 'Reach the Merkit camp in the north-east with Temüjin', type: 'reach', at: { fx: .72, fy: .36 }, r: 240, tag: 'temujin' }, { text: 'Free Börte: destroy the Merkit camp', type: 'destroyTCs', after: 'o0' }],
                triggers: [
                    { when: { time: 3 }, do: [{ msg: 'No base. Cross the Selenga and find the Merkit camp.' }] },
                    W('m1', 200, 'The Merkits mount up!', group([['cavalry_archer', 8], ['kipchak', 4], ['spearman', 6]], 'enemy', 'etc', 'ptc')),
                    WA('m2', 'o0', 20, 'The Merkit chief tries to run with the captives!', group([['kipchak', 6], ['cavalry_archer', 8]], 'enemy', 'etc', 'ptc'))],
                victory: { title: 'Börte is free', text: ['In a night raid Temüjin\'s riders scatter the Merkits; he finds Börte in the confusion, calling his name. She is expecting a child: Jochi, whom Temüjin will accept as his eldest son all his life, although whispers about his birth will plague the family and poison the succession.', 'More important is what Temüjin has learned: that an army with a good plan, a fast horse and loyal allies can beat a much larger enemy. And his friendship with Jamukha has made him many enemies.'], scene: { seed: 1102, tone: 'dawn', ground: 'land', items: [riders(.2, .78, 8, '#3a2a1a', 1, 1.15), { k: 'hero', x: .55, y: .9, s: 2.1, cloak: '#5a2a1a' }, { k: 'tent', x: .8, y: .72, s: 1.2, col: '#8a7a5a' }] } }
            },
            {
                id: 'm2', layout: 'gen_sands', title: 'The Baljuna Covenant', year: '1203', place: 'Khalakhaljid Sands and Lake Baljuna', size: 'medium', noBase: true, noTCOK: true,
                briefing: ['Twenty years on, Temüjin has been elected Genghis Khan of the Mongols — by his own followers, but not by all the steppe. Toghrul, the Ong Khan of the Keraits and Temüjin\'s old ally, has turned against him under pressure from Jamukha, and the two armies meet in the Khalakhaljid Sands.',
                    'It is a hard-fought day, and Genghis loses it. His army is shattered and his men flee in all directions. With a few thousand riders he retreats north to a small lake, Baljuna, where he finds the last of his loyal followers.',
                    'Hold the dunes long enough to cover the retreat, then ride for the lake in the north-west with Genghis alive. At Baljuna he will make a promise.'],
                hint: 'You are outnumbered four to one. Fight on the dunes, delay the enemy for 6 minutes, then run for the lake. Genghis (★) must reach it.',
                scene: { seed: 1111, tone: 'storm', ground: 'land', horizon: .5, items: [riders(.2, .78, 8, '#3a2a1a', 1, 1.15), riders(.7, .74, 10, '#5a2a1a', -1, 1.0), { k: 'hero', x: .5, y: .9, s: 2.1, cloak: '#5a2a1a' }, { k: 'tree', x: .1, y: .64, s: 1.4 }] },
                start: { age: 3, res: { food: 0, wood: 0, gold: 0, stone: 0 } },
                setup: [hero('cavalry_archer', 'Genghis Khan', 'temujin', 3.5, 1.4), group([['cavalry_archer', 16], ['knight', 8], ['spearman', 10], ['archer', 10], ['scout', 4]], 'player', 'ptc')].flat(),
                enemies: [{ civ: 'tatars', diff: 'hard' }],
                lose: { tcLost: false, tag: 'temujin', tagText: 'Genghis Khan has been killed or taken.', allDead: true },
                objectives: [{ text: 'Cover the retreat: hold for 6 minutes', type: 'survive', secs: 360 }, { text: 'Ride for Lake Baljuna (north-west) with Genghis alive', type: 'reach', at: { fx: .17, fy: .17 }, r: 220, tag: 'temujin', after: 'o0' }],
                triggers: [
                    W('k1', 20, 'The Kerait army charges the dunes!', group([['keshik', 8], ['cavalry_archer', 14], ['spearman', 8]], 'enemy', 'etc', 'ptc')),
                    W('k2', 140, 'Jamukha\'s riders on the flank!', group([['keshik', 10], ['cavalry_archer', 12], ['archer', 8]], 'enemy', 'etc', 'ptc')),
                    W('k3', 250, 'The Ong Khan\'s son commits the guard!', group([['keshik', 12], ['cavalry_archer', 14]], 'enemy', 'etc', 'ptc')),
                    { id: 'run', when: { obj: 'o0' }, do: [{ msg: 'The retreat is covered — now run for the lake!', tone: 'red' }, ...group([['keshik', 8], ['cavalry_archer', 10]], 'enemy', 'etc', 'ptc')] },
                    { id: 'bal', when: { obj: 'o1' }, do: [{ dialog: { kick: 'Event', title: 'The muddy water', scene: { seed: 1112, tone: 'dusk', ground: 'land', items: [{ k: 'hero', x: .5, y: .9, s: 2.3, cloak: '#5a2a1a' }, crowd(.2, .9, 8, 1.1, '#6a5a3a')] }, text: ['At the little lake Baljuna there is not enough clean water for the men to drink. Genghis takes the muddy water in his hands and swears before heaven: "If I succeed, I will share the sweetness and the bitterness with you all, as this water."', 'Those who drank are remembered as the Baljuna Covenanters — nineteen, or fewer, or a few hundred, depending on the source. Every one of them will become a general or a minister of the empire.'] } }] }],
                victory: { title: 'The darkest hour', text: ['From Baljuna Genghis rebuilds. By autumn he takes the Kerait camp by surprise at the Jej\'er Heights. The Ong Khan dies on the run, killed by a Naiman sentry who does not recognise him.', 'Genghis now has all of the eastern steppe. The Naimans in the west are the only ones who can still stop him.'], scene: { seed: 1113, tone: 'dawn', ground: 'land', items: [{ k: 'hero', x: .5, y: .9, s: 2.2, cloak: '#5a2a1a' }, riders(.2, .8, 6, '#3a2a1a', 1, 1.1)] } }
            },
            {
                id: 'm3', layout: 'gen_chakirmaut', title: 'Chakirmaut', year: '1204', place: 'Mount Naqu, Naiman lands', size: 'medium',
                briefing: ['The Naiman Tayang Khan, lord of the western steppe, has joined with Jamukha and the surviving Merkits against Genghis. Their army is bigger than his; their camp on the western steppe is strong. Genghis has spent the winter reorganising his army — dividing it into tens, hundreds and thousands, with commanders chosen for ability and not birth.',
                    'The enemy has two armies: the Naimans in the north-east, Jamukha\'s tribe in the south-east. Build up, prepare for the attack and see who blinks first.'],
                hint: 'Jamukha doesn\'t like Tayang Khan, and does not trust him. After a few minutes of fighting he will quarrel and leave, weakening the southern army.',
                scene: { seed: 1121, tone: 'dawn', ground: 'land', horizon: .46, mountains: 1.4, items: [riders(.2, .8, 10, '#3a2a1a', 1, 1.15), crowd(.06, .9, 10, 1.1, '#6a5a3a'), { k: 'flag', x: .1, y: .86, s: 1.4, col: '#6a1a1a' }, { k: 'tent', x: .8, y: .72, s: 1.3, col: '#8a7a5a' }] },
                start: { age: 3, res: { food: 600, wood: 400, gold: 400, stone: 100 } },
                enemies: [{ civ: 'cumans', diff: 'hard' }, { civ: 'tatars', diff: 'moderate' }],
                objectives: [{ text: 'Raise an army of 40 military units', type: 'army', n: 40 }, { text: 'Break the Naiman and Tatar attacks (kill 60)', type: 'kills', n: 60, required: true }, { text: 'Destroy Tayang Khan\'s camp', type: 'destroyTCs' }],
                triggers: [
                    { when: { time: 2 }, do: [hero('cavalry_archer', 'Genghis Khan', 'temujin', 3, 1.3)] },
                    W('c1', 260, 'The Naimans advance — their army is enormous!', group([['kipchak', 10], ['cavalry_archer', 12], ['spearman', 10]], 'bot_1', 'etc', 'ptc')),
                    W('c2', 420, 'Jamukha\'s riders strike from the south!', group([['keshik', 8], ['cavalry_archer', 12], ['spearman', 8]], 'bot_2', 'etc', 'ptc')),
                    { id: 'jam', when: { time: 520 }, do: [{ msg: 'Jamukha, who despises Tayang Khan\'s caution, quarrels with the Naimans and rides away with his tribe!', tone: 'green' }, { debuff: { owner: 'bot_2', speed: .6, atk: .5 } }] },
                    W('c3', 640, 'Tayang Khan commits everything!', group([['kipchak', 14], ['cavalry_archer', 12], ['spearman', 10], ['knight', 6]], 'bot_1', 'etc', 'ptc'))],
                endChoice: { kick: 'Choice', title: 'Jamukha, my sworn brother', scene: { seed: 1122, tone: 'dusk', ground: 'land', items: [{ k: 'hero', x: .36, y: .9, s: 2, cloak: '#5a2a1a' }, { k: 'hero', x: .66, y: .9, s: 2, cloak: '#3a3a5a', dir: -1 }] }, text: ['Two years later Jamukha is betrayed by his own followers and brought in chains to his old sworn brother. Genghis offers him a place at his side — as anda, as brother. Jamukha refuses: "There cannot be two suns in the sky." He asks for only one thing: to die without the shedding of blood.', 'What does Genghis do?'], choices: [
                    { text: 'Grant the request, with honour (history)', note: 'Jamukha dies with a broken back and is buried with respect. The army sees a just master.', set: { honour: true }, pick: 'honour' },
                    { text: 'Spare him, against his will', note: 'Jamukha lives, but the noble Mongol lords say Genghis is too lenient. -100 gold, +veteran guards.', set: { honour: false }, pick: 'spare', do: [{ res: { gold: -100 } }] }] },
                victory: { title: 'The steppe is one', text: ['Tayang Khan is killed in the battle; Kuchlug, his son, escapes westward and will make trouble later. Jamukha\'s followers drift away.', 'In the spring of 1206, a quriltai on the Onon river proclaims Temüjin "Genghis Khan", Universal Ruler. For the first time every Mongol and Tatar tribe has a single leader.'], scene: { seed: 1123, tone: 'day', ground: 'land', items: [riders(.2, .8, 10, '#3a2a1a', 1, 1.15), { k: 'flag', x: .3, y: .84, s: 1.6, col: '#6a1a1a' }, crowd(.5, .9, 10, 1.1, '#6a5a3a')] } }
            },
            {
                id: 'm4', layout: 'gen_yehuling', title: 'Wild Fox Ridge', year: '1211', place: 'Yehuling, northern China', size: 'medium', noBase: true, noTCOK: true,
                briefing: ['The Jin dynasty, ruled by Jurchens, controls northern China and has treated the steppe tribes as vassals for a century — taxing them, killing their khans and making them slave labour. In 1211 Genghis leads 60,000 men over the Gobi and into Jin territory.',
                    'Near the Great Wall, at Yehuling, a Jin army several times the size of his own — infantry, armoured cavalry and men with fire-lances and bombs — waits in a good position. Genghis has no siege engines and no way of storming walled towns. The only way is to destroy the Jin army in the open.',
                    'No base. The Mongol armies are light and fast: use that. General Jebe is on the flank.'],
                hint: 'Lure the Jin army out of its position with feigned retreats. Your horse archers hit and run, then your heavy cavalry charge when their lines break. Jebe\'s flank column arrives about three minutes in.',
                scene: { seed: 1131, tone: 'storm', ground: 'land', horizon: .45, mountains: 1.5, items: [riders(.2, .78, 10, '#3a2a1a', 1, 1.15), crowd(.62, .84, 14, 1.0, '#8a1a1a'), { k: 'flag', x: .74, y: .66, s: 1.5, col: '#8a1a1a' }, { k: 'cliff', side: 'r', h: 90, col: '#2a2a24' }] },
                start: { age: 3, res: { food: 0, wood: 0, gold: 0, stone: 0 } },
                setup: [hero('cavalry_archer', 'Genghis Khan', 'temujin', 3, 1.3), group([['cavalry_archer', 24], ['mangudai', 8], ['knight', 10], ['spearman', 10], ['archer', 14], ['scout', 6]], 'player', 'ptc')].flat(),
                enemies: [{ civ: 'jurchens', diff: 'hard' }],
                lose: { tcLost: false, tag: 'temujin', tagText: 'Genghis Khan has fallen.', allDead: true },
                objectives: [{ text: 'Break the Jin field army (kill 80)', type: 'kills', n: 80, required: true }, { text: 'Storm the Jin camp', type: 'destroyTCs', after: 'o0' }],
                triggers: [
                    { when: { time: 2 }, do: [...group([['iron_pagoda', 8], ['grenadier', 10], ['knight', 12], ['spearman', 16], ['crossbowman', 12]], 'enemy', 'etc', 'ptc'), { msg: 'The Jin army is moving out of its camp in great columns.', tone: 'red' }] },
                    W('j1', 160, 'The Jin heavy cavalry — iron-clad riders!', group([['knight', 10], ['iron_pagoda', 6], ['grenadier', 8]], 'enemy', 'etc', 'ptc')),
                    { id: 'jebe', when: { time: 190 }, do: [{ msg: 'Jebe\'s column strikes the Jin flank from the hills!', tone: 'green' }, { spawn: { type: 'cavalry_archer', owner: 'player', n: 10, at: { fx: .6, fy: .08 } } }, { spawn: { type: 'mangudai', owner: 'player', n: 6, at: { fx: .6, fy: .08 } } }, { spawn: { type: 'knight', owner: 'player', n: 6, at: { fx: .6, fy: .92 } } }] },
                    W('j2', 300, 'More Jin infantry: crossbowmen and iron pagodas!', group([['grenadier', 10], ['crossbowman', 12], ['spearman', 12], ['iron_pagoda', 6]], 'enemy', 'etc', 'ptc'))],
                victory: { title: 'The Jin are shattered', text: ['The Jin army is annihilated. The Mongol chronicles say the dead lay in heaps for miles. Jebe, by a daring ruse, takes the Juyong Pass in the Great Wall; the way to Zhongdu, the Jin capital, is open.', 'Genghis has learned how to use his horsemen against walls: he will need engineers, siege weapons and Chinese defectors. He will find all three.'], scene: { seed: 1132, tone: 'dusk', ground: 'land', items: [riders(.3, .8, 10, '#3a2a1a', 1, 1.15), { k: 'fire', x: .7, y: .74, s: 1.3 }, { k: 'flag', x: .3, y: .84, s: 1.5, col: '#6a1a1a' }] } }
            },
            {
                id: 'm5', layout: 'gen_zhongdu', title: 'The Siege of Zhongdu', year: '1213 – 1215', place: 'Zhongdu (modern Beijing)', size: 'medium',
                briefing: ['Zhongdu, the Jin capital, is a vast walled city of hundreds of thousands of people, protected by moats and towers. The Mongols besiege it twice. In 1214 the emperor Xuanzong buys a truce with gold, silk and a princess; then he moves the court to Kaifeng. Genghis is furious: this is treason.',
                    'In 1215 you return with an army of engineers — Chinese siege-masters and Khitan renegades — to take Zhongdu once and for all. Raise a camp and build rams and trebuchets. The Jin will try to relieve the city from the south.'],
                hint: 'Siege weapons are everything here. Bring rams to the gate and trebuchets for the towers. Keep your horse archers back to screen against the Jin relief columns.',
                scene: { seed: 1141, tone: 'day', ground: 'land', horizon: .46, items: [{ k: 'castle', x: .78, y: .58, s: 1.1, col: '#4a2a20' }, { k: 'wall', x: .56, x2: .98, y: .64, s: .8, col: '#4a2a20' }, { k: 'treb', x: .4, y: .74, s: 1.3 }, { k: 'treb', x: .3, y: .78, s: 1.1 }, riders(.1, .84, 8, '#3a2a1a', 1, 1.15)] },
                start: { age: 4, res: { food: 800, wood: 900, gold: 600, stone: 400 } },
                enemies: [{ civ: 'jurchens', diff: 'hard', age: 4 }],
                objectives: [{ text: 'Build a Siege Workshop and train 4 trebuchets', type: 'train', unit: 'trebuchet', n: 4 }, { text: 'Take Zhongdu: destroy the imperial city\'s Town Center', type: 'destroyTCs' }],
                triggers: [
                    { when: { time: 4 }, do: [hero('cavalry_archer', 'Genghis Khan', 'temujin', 3, 1.3), { msg: 'Raise siege weapons: Zhongdu is the greatest walled city in the world.' }] },
                    W('z1', 300, 'The Jin garrison sorties!', group([['iron_pagoda', 6], ['grenadier', 8], ['spearman', 10]], 'enemy', 'etc', 'ptc')),
                    W('z2', 540, 'A relief army marches from the south!', group([['knight', 10], ['iron_pagoda', 8], ['crossbowman', 12], ['grenadier', 8]], 'enemy', { fx: .5, fy: .96 }, 'ptc')),
                    { id: 'hunger', when: { time: 660 }, do: [{ msg: 'Famine in the city: the Jin garrison is weakened.', tone: 'green' }, { debuff: { owner: 'enemy', atk: .85, speed: .9 } }] },
                    W('z3', 780, 'A final desperate sortie!', group([['iron_pagoda', 8], ['grenadier', 10], ['knight', 8]], 'enemy', 'etc', 'ptc'))],
                victory: { title: 'Zhongdu falls', text: ['In June 1215 the garrison of Zhongdu surrenders. The city is sacked; the great palaces burn for a month. A Khitan scholar, Yelü Chucai, is taken into the khan\'s household and will become the empire\'s first great administrator: "an empire may be conquered from the saddle," he tells Genghis, "but it cannot be ruled from it."', 'In the west, the Khwarazmian Shah has begun to take an interest in the activities of the Mongol merchants.'], scene: { seed: 1142, tone: 'fire', ground: 'land', items: [{ k: 'castle', x: .68, y: .58, s: .9, col: '#4a2a20' }, { k: 'fire', x: .68, y: .6, s: 1.8 }, riders(.1, .84, 8, '#3a2a1a', 1, 1.15)] } }
            },
            {
                id: 'm6', layout: 'gen_samarkand', title: 'The Gates of Samarkand', year: 'March 1220', place: 'Samarkand, Transoxiana', size: 'medium',
                briefing: ['In 1218 a Mongol caravan of 450 merchants is massacred at Otrar by the Khwarazmian governor, on suspicion of spying. Genghis sends an embassy to demand the governor; the Shah has the ambassador beheaded. It is war.',
                    'The Mongol armies — now enlarged with Turkic and Chinese contingents, engineers and defectors — cross the Syr Darya in 1219. They take Otrar, then Bukhara (February 1220), and finally march on Samarkand, the richest city of the Muslim East, defended by 110,000 men, including 20 war elephants.',
                    'Build your camp, raise siege weapons and reduce Samarkand. The Shah, Muhammad II, has already fled.'],
                hint: 'Persian war elephants are formidable but slow; stakes and archers handle them. Two enemies: the Khwarazmian city (south-east) and Turkic Kangli troops (north-east).',
                scene: { seed: 1151, tone: 'dusk', ground: 'land', horizon: .46, items: [{ k: 'castle', x: .78, y: .58, s: 1, col: '#3a5a6a' }, { k: 'wall', x: .56, x2: .98, y: .64, s: .8, col: '#3a5a6a' }, riders(.12, .8, 10, '#3a2a1a', 1, 1.15), { k: 'treb', x: .4, y: .76, s: 1.2 }, { k: 'flag', x: .16, y: .86, s: 1.5, col: '#6a1a1a' }] },
                start: { age: 4, res: { food: 800, wood: 900, gold: 700, stone: 400 } },
                enemies: [{ civ: 'persians', diff: 'hard', age: 4 }, { civ: 'turks', diff: 'moderate' }],
                objectives: [{ text: 'Raise 40 military units', type: 'army', n: 40 }, { text: 'Take Samarkand: destroy the citadel\'s Town Center', type: 'destroyTCs' }],
                triggers: [
                    { when: { time: 4 }, do: [hero('cavalry_archer', 'Genghis Khan', 'temujin', 3, 1.3)] },
                    W('s1', 300, 'The Khwarazmian garrison sorties with war elephants!', group([['war_elephant', 3], ['knight', 8], ['archer', 10], ['spearman', 10]], 'bot_1', 'etc', 'ptc')),
                    W('s2', 480, 'Kangli Turkish horse archers hit your camp!', group([['sipahi', 8], ['janissary', 6], ['cavalry_archer', 10]], 'bot_2', 'etc', 'ptc')),
                    W('s3', 720, 'A great sortie — the whole garrison!', group([['war_elephant', 4], ['knight', 12], ['archer', 12], ['spearman', 12]], 'bot_1', 'etc', 'ptc'))],
                endChoice: { kick: 'Choice', title: 'The fate of Samarkand', scene: { seed: 1152, tone: 'fire', ground: 'land', items: [{ k: 'fire', x: .6, y: .7, s: 1.6 }, { k: 'hero', x: .3, y: .9, s: 2.1, cloak: '#5a2a1a' }] }, text: ['Samarkand falls. Chroniclers record that the Turkic soldiers who had served the Shah are put to death, that the citizens are marched out of the city, and that craftsmen, engineers and scholars are separated from the crowd and sent east to Mongolia.', 'The Mongols\' reputation spreads faster than their cavalry; some cities now surrender at the first demand. What does Genghis do about the craftsmen?'], choices: [
                    { text: 'Send them east (as history records)', note: 'Mongolia gains writers, engineers and doctors. Fewer unwilling soldiers.', pick: 'craftsmen' },
                    { text: 'Release them against a ransom', note: '+500 gold, and the Khan is called "just" by merchants.', pick: 'ransom', do: [{ res: { gold: 500 } }] }] },
                victory: { title: 'The Universal Ruler', text: ['Samarkand falls. By 1221 the whole of the Khwarazmian Empire — Merv, Nishapur, Herat, Urgench — lies in ruins, and the Shah, Muhammad II, dies, alone and poor, on an island in the Caspian Sea.', 'Genghis Khan turns home. He will die in 1227, still on campaign. He has made himself the ruler of the greatest empire the world has yet seen.'], scene: { seed: 1153, tone: 'day', ground: 'land', items: [{ k: 'castle', x: .66, y: .58, s: .9, col: '#3a5a6a' }, riders(.1, .8, 10, '#3a2a1a', 1, 1.15), { k: 'flag', x: .3, y: .84, s: 1.7, col: '#6a1a1a' }] } }
            }
        ]
    }, { tab: 'asia', at: [105.0, 48.0], region: { c: [92.0, 44.0], w: 62 }, missions: { m1: [107.5, 50.2, 'r'], m2: [114.5, 48.9, 'b'], m3: [100.0, 47.5, 'b'], m4: [114.8, 41.0, 'l'], m5: [116.4, 39.9, 'b'], m6: [66.96, 39.65, 'b'] } });
})();
