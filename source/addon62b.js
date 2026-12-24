// =====================================================================
// 0.4.12 — GENGHIS KHAN, rebuilt.  Six long missions, each in several stages, with forts, outposts, reinforcements, timers and choices.
//   (Same maps and history as before — only the missions themselves are rewritten.)
// =====================================================================
(function () {
    const CP = window.CAMPAIGNS33 && window.CAMPAIGNS33.genghis, C = window.C37; if (!CP || !C) return;
    const { group, hero, boss, W, WA } = C, S = C.S;
    const tower = (tag, fx, fy, g, o) => ({ build: { type: 'watch_tower', owner: o || 'enemy', at: { fx, fy }, tag, hpMul: 1.25, garrison: g || ['archer', 3], guard: 260 } });
    const fort = (tag, fx, fy, n, r, type, g, o) => ({ build: { type: type || 'watch_tower', owner: o || 'enemy', at: { fx, fy }, n, r, tag, hpMul: 1.4, garrison: g || ['spearman', 2], guard: 300 } });
    const M = id => CP.missions.find(m => m.id === id);
    const at = (fx, fy) => ({ fx, fy });
    const grp = (list, owner, to, attack) => group(list, owner || 'enemy', to || 'etc', attack === undefined ? 'ptc' : attack);
    const eAt = (list, fx, fy, atk) => list.map(a => S(a[0], 'enemy', a[1], at(fx, fy), atk === false ? undefined : 'ptc'));
    const pAt = (list, fx, fy) => list.map(a => S(a[0], 'player', a[1], at(fx, fy)));

    // ----------------------------------------------------------------- 1. THE STOLEN BRIDE  (c. 1181)  — a night raid in five stages
    Object.assign(M('m1'), {
        hint: 'No base, and the Merkits are many. Put out the watch-fires BEFORE the alarm is raised (7 minutes), hold the ford so Jamukha can cross, storm the camp, free Börte — then get her out alive.',
        setup: [hero('cavalry_archer', 'Temüjin', 'temujin', 3, 1.4), group([['cavalry_archer', 12], ['scout', 6], ['spearman', 8], ['knight', 4], ['archer', 8]], 'player', 'ptc')].flat(),
        lose: { tcLost: false, tag: 'temujin', tagText: 'Temüjin has fallen.', allDead: true },
        ambushes: [
            { id: 'a1', at: at(.28, .6), type: ['cavalry_archer', 'spearman'], n: 6, r: 280, msg: 'Merkit pickets at the first ford!' },
            { id: 'a2', at: at(.44, .62), type: ['kipchak', 'spearman'], n: 6, r: 280, msg: 'Herders turn raiders — the Merkit war-party!' },
            { id: 'a3', at: at(.6, .26), type: ['kipchak', 'cavalry_archer'], n: 8, r: 300, msg: 'Merkit guards in the northern woods!' }],
        objectives: [
            { text: 'Stage 1 — Cross the Selenga at the first ford (Temüjin)', type: 'reach', at: at(.3, .56), r: 240, tag: 'temujin' },
            { text: 'Stage 2 — Put out the three Merkit watch-fires before the alarm', type: 'destroyTag', tag: 'watch', after: 'o0' },
            { text: 'Stage 3 — Hold the upper ford while Jamukha\'s riders cross', id: 'hold1', type: 'hold', at: at(.52, .42), r: 260, secs: 120, after: 'o1' },
            { text: 'Stage 4 — Break the camp\'s palisade towers (4)', type: 'destroyTag', tag: 'gate', after: 'hold1' },
            { text: 'Stage 5 — Free Börte: bring Temüjin to the captives\' tent', id: 'free', type: 'reach', at: at(.8, .3), r: 150, tag: 'temujin', after: 'o3',
                then: [{ spawn: { type: 'villager', owner: 'player', n: 1, at: at(.8, .3), tag: 'borte', name: 'Börte', hpMul: 2 } }, { setFlag: 'borte' }, { msg: 'Börte is free — but the Merkit chief is rallying every rider he has. Get her to the western bank!', tone: 'green' }, ...grp([['kipchak', 10], ['cavalry_archer', 10], ['spearman', 8]], 'enemy', 'etc', 'ptc')] },
            { text: 'Stage 6 — Escort Börte to safety (south-west bank)', type: 'reach', at: at(.16, .72), r: 240, tag: 'borte', after: 'free' },
            { text: 'Optional: burn the Merkit herds (kill 40)', type: 'kills', n: 40 }],
        triggers: [
            { when: { time: 2 }, do: [{ msg: 'Night raid. Cross the Selenga, extinguish the watch-fires, and find Börte.' },
                tower('watch', .4, .6, ['archer', 3]), tower('watch', .56, .34, ['kipchak', 3]), tower('watch', .66, .5, ['archer', 3]),
                fort('gate', .78, .3, 4, 150, 'watch_tower', ['spearman', 2]),
                ...eAt([['spearman', 6], ['kipchak', 6]], .74, .34, false)] },
            { id: 'alarm', when: { all: [{ time: 420 }, { not: { bgone: 'watch' } }] }, do: [{ msg: 'The watch-fires blaze! The Merkits are awake and coming — the chief burns the camp\'s herds and rides!', tone: 'red' }, ...grp([['kipchak', 12], ['cavalry_archer', 10], ['spearman', 10]], 'enemy', 'etc', 'ptc'), { setFlag: 'alarmed' }] },
            WA('p1', 'o0', 40, 'Merkit riders bar the way!', grp([['kipchak', 6], ['spearman', 6]], 'enemy', { fx: .46, fy: .5 }, 'ptc')),
            { id: 'toghrul', when: { obj: 'o1' }, do: [{ dialog: { kick: 'Event', title: 'Jamukha\'s riders', scene: { seed: 1103, tone: 'night', ground: 'land', items: [{ k: 'hero', x: .5, y: .9, s: 2, cloak: '#5a2a1a' }, C.riders(.2, .8, 8, '#3a2a1a', 1, 1.1)] }, text: ['The watch-fires are out. Jamukha\'s ten thousand are still crossing the lower fords and are behind schedule. Merkit war-bands have noticed the gap and are riding to the upper ford to cut your army in two.', 'Hold the ford until Jamukha\'s wing arrives.'] } }] },
            ...[0, 1, 2, 3, 4].map(i => C.WA('hf' + i, 'o1', 6 + i * 25, i === 0 ? 'Merkit war-bands storm the ford!' : null, grp([['kipchak', 5 + i], ['cavalry_archer', 4 + i], ['spearman', 5]], 'enemy', { fx: .64, fy: .3 }, 'ptc'))),
            { id: 'jam', when: { obj: 'hold1' }, do: [{ msg: 'Jamukha\'s wing has crossed! Ten thousand riders thunder up behind you.', tone: 'green' }, ...pAt([['cavalry_archer', 14], ['knight', 6], ['spearman', 8]], .4, .56)] },
            WA('c1', 'hold1', 25, 'The camp guard sorties!', grp([['keshik', 8], ['kipchak', 8], ['spearman', 8]], 'enemy', 'etc', 'ptc')),
            { id: 'dead', when: { all: [{ flag: 'borte' }, { dead: 'borte' }] }, do: [{ lose: 'Börte has been killed in the escape.' }] }],
        enemies: [{ civ: 'cumans', diff: 'hard' }]
    });
    M('m1').triggers = M('m1').triggers.flat();

    // ----------------------------------------------------------------- 2. THE BALJUNA COVENANT (1203) — a fighting retreat in four stages
    Object.assign(M('m2'), {
        hint: 'You are outnumbered. Fight on the dunes, pick up the stragglers in the centre of the sands, break the Kerait cavalry screen and run for the lake with Genghis alive. Kill Senggum and the pursuit will thin out.',
        setup: [hero('cavalry_archer', 'Genghis Khan', 'temujin', 3.5, 1.4), group([['cavalry_archer', 14], ['knight', 6], ['spearman', 8], ['archer', 8], ['scout', 4]], 'player', 'ptc')].flat(),
        objectives: [
            { text: 'Stage 1 — Cover the retreat: survive 5 minutes', type: 'survive', secs: 300 },
            { text: 'Stage 2 — Gather the stragglers in the centre of the sands (Genghis)', id: 'strag', type: 'reach', at: at(.5, .5), r: 200, tag: 'temujin', after: 'o0',
                then: [{ msg: 'The scattered rearguard rallies on their khan!', tone: 'green' }, ...pAt([['cavalry_archer', 10], ['spearman', 10], ['archer', 8], ['knight', 4]], .5, .5)] },
            { text: 'Stage 3 — Break the Kerait cavalry screen (kill 50)', type: 'kills', n: 50, required: true, after: 'strag' },
            { text: 'Stage 4 — Ride for Lake Baljuna with Genghis alive', type: 'reach', at: at(.17, .17), r: 220, tag: 'temujin', after: 'o2' },
            { text: 'Optional: kill Senggum, the Ong Khan\'s son', type: 'killTag', tag: 'senggum', optional: true }],
        triggers: [
            C.W('k1', 20, 'The Kerait army charges the dunes!', grp([['keshik', 8], ['cavalry_archer', 14], ['spearman', 8]], 'enemy', 'etc', 'ptc')),
            C.W('k2', 110, 'Jamukha\'s riders on the flank!', grp([['keshik', 10], ['cavalry_archer', 12], ['archer', 8]], 'enemy', { fx: .5, fy: .2 }, 'ptc')),
            { id: 'storm', when: { time: 170 }, do: [{ msg: 'A dust-storm rolls over the dunes — nobody can see farther than a bowshot.', tone: 'amber' }, { debuff: { owner: 'enemy', speed: .9, atk: .85 } }] },
            C.W('k3', 210, 'The Ong Khan\'s son commits the guard!', [...grp([['keshik', 12], ['cavalry_archer', 14]], 'enemy', 'etc', 'ptc'), { spawn: { type: 'keshik', owner: 'enemy', n: 1, at: 'etc', hpMul: 3, atkMul: 1.3, tag: 'senggum', name: 'Senggum', attack: 'ptc' } }]),
            { id: 'sdie', when: { dead: 'senggum', obj: 'o0' }, do: [{ msg: 'Senggum is down! The Kerait horn sounds — their pursuit falters.', tone: 'green' }, { debuff: { owner: 'enemy', speed: .85, atk: .8 } }] },
            C.WA('k4', 'strag', 20, 'A fresh Kerait column from the south!', grp([['keshik', 10], ['cavalry_archer', 14], ['spearman', 10]], 'enemy', { fx: .6, fy: .9 }, 'ptc')),
            C.WA('k5', 'strag', 90, 'Jamukha closes the net!', grp([['keshik', 10], ['cavalry_archer', 12], ['archer', 8]], 'enemy', { fx: .3, fy: .5 }, 'ptc')),
            { id: 'run', when: { obj: 'o2' }, do: [{ msg: 'The screen is broken — now run for the lake!', tone: 'red' }, ...grp([['keshik', 10], ['cavalry_archer', 12]], 'enemy', 'etc', 'ptc')] },
            { id: 'bal', when: { obj: 'o3' }, do: M('m2').triggers.find(t => t.id === 'bal').do }],
        ambushes: [{ id: 'd1', at: at(.38, .42), type: ['cavalry_archer', 'archer'], n: 8, r: 260, msg: 'Kerait scouts in the dunes!' }, { id: 'd2', at: at(.26, .3), type: ['keshik', 'cavalry_archer'], n: 10, r: 260, msg: 'The pursuit has cut ahead of you!' }]
    });

    // ----------------------------------------------------------------- 3. CHAKIRMAUT (1204) — build, scout, break the forward camps, outlast the alliance
    Object.assign(M('m3'), {
        hint: 'Two armies, two fronts. Raise a strong army, take the Naiman forward camps (they feed Tayang\'s army), and survive until Jamukha quarrels with Tayang. Then ride on the Khan\'s camp.',
        objectives: [
            { text: 'Stage 1 — Build a Barracks and a Stable', type: 'build', building: 'barracks', n: 1 },
            { text: 'Stage 1 — Raise an army of 40 military units', type: 'army', n: 40 },
            { text: 'Stage 2 — Scout the Naiman lines (find the 3 river crossings)', type: 'explore', after: 'o1', sites: [{ id: 'x1', fx: .5, fy: .2, r: 260 }, { id: 'x2', fx: .53, fy: .45, r: 260 }, { id: 'x3', fx: .52, fy: .72, r: 260 }] },
            { text: 'Stage 3 — Break the Naiman forward camps (4 forts)', type: 'destroyTag', tag: 'fwd', after: 'o2' },
            { text: 'Break the Naiman and Tatar attacks (kill 80)', type: 'kills', n: 80, required: true, after: 'o2' },
            { text: 'Stage 4 — Destroy Tayang Khan\'s camp', type: 'destroyTCs', after: 'o3' },
            { text: 'Optional: kill Tayang Khan', type: 'killTag', tag: 'tayang', optional: true }],
        triggers: [
            { when: { time: 2 }, do: [hero('cavalry_archer', 'Genghis Khan', 'temujin', 3, 1.3), fort('fwd', .68, .22, 2, 150, 'watch_tower', ['archer', 3]), fort('fwd', .66, .62, 2, 150, 'watch_tower', ['spearman', 3]),
                { build: { type: 'barracks', owner: 'bot_1', at: at(.74, .34), tag: 'fwd', hpMul: 1.2, garrison: ['spearman', 6], guard: 320 } }, { build: { type: 'stable', owner: 'bot_1', at: at(.74, .5), tag: 'fwd', hpMul: 1.2, garrison: ['kipchak', 6], guard: 320 } }, { build: { type: 'castle', owner: 'bot_1', at: at(.84, .38), tag: 'keep', hpMul: 1.0, garrison: [['archer', 6], ['spearman', 6]] } }] },
            { when: { time: 3 }, do: [{ spawn: { type: 'keshik', owner: 'bot_1', n: 1, at: at(.84, .38), hpMul: 3, atkMul: 1.3, tag: 'tayang', name: 'Tayang Khan' } }] },
            C.W('c1', 240, 'The Naimans advance — their army is enormous!', grp([['kipchak', 10], ['cavalry_archer', 12], ['spearman', 10]], 'bot_1', 'etc', 'ptc')),
            C.W('c2', 400, 'Jamukha\'s riders strike from the south!', grp([['keshik', 8], ['cavalry_archer', 12], ['spearman', 8]], 'bot_2', 'etc', 'ptc')),
            C.W('c2b', 520, 'Tatar raiders hit your herds!', grp([['kipchak', 8], ['archer', 8]], 'bot_2', { fx: .3, fy: .9 }, 'ptc')),
            { id: 'jam', when: { time: 600 }, do: [{ msg: 'Jamukha, who despises Tayang Khan\'s caution, quarrels with the Naimans and rides away with his tribe!', tone: 'green' }, { debuff: { owner: 'bot_2', speed: .6, atk: .5 } }] },
            C.W('c3', 700, 'Tayang Khan commits everything!', grp([['kipchak', 14], ['cavalry_archer', 12], ['spearman', 10], ['knight', 6]], 'bot_1', 'etc', 'ptc')),
            C.WA('c4', 'o3', 30, 'The forward camps are burning — Tayang throws in his guard!', grp([['keshik', 12], ['knight', 8], ['cavalry_archer', 12]], 'bot_1', 'etc', 'ptc')),
            { id: 'tdie', when: { dead: 'tayang', time: 20 }, do: [{ msg: 'Tayang Khan has fallen! The Naiman host loses heart.', tone: 'green' }, { debuff: { owner: 'bot_1', speed: .8, atk: .7 } }] }],
        enemies: [{ civ: 'cumans', diff: 'hard' }, { civ: 'tatars', diff: 'moderate' }]
    });

    // ----------------------------------------------------------------- 4. WILD FOX RIDGE (1211) — lure, burn the supplies, break the army, storm the camp
    Object.assign(M('m4'), {
        hint: 'The Jin outnumber you and hold the ridge. Burn their supply depots first — hungry soldiers fight badly — then lure the army across the river with your horse archers. Jebe\'s column arrives only once the supplies are gone.',
        objectives: [
            { text: 'Stage 1 — Scout the Jin positions (3 sites)', type: 'explore', sites: [{ id: 'j1', fx: .42, fy: .3, r: 240 }, { id: 'j2', fx: .6, fy: .46, r: 240 }, { id: 'j3', fx: .44, fy: .72, r: 240 }] },
            { text: 'Stage 2 — Burn the Jin supply depots (4)', type: 'destroyTag', tag: 'supply', after: 'o0' },
            { text: 'Stage 3 — Break the Jin field army (kill 120)', type: 'kills', n: 120, required: true, after: 'o1' },
            { text: 'Stage 4 — Storm the Jin camp', type: 'destroyTCs', after: 'o2' },
            { text: 'Optional: kill the Jin commander Hushahu', type: 'killTag', tag: 'hushahu', optional: true }],
        triggers: [
            { when: { time: 2 }, do: [...grp([['iron_pagoda', 8], ['grenadier', 10], ['knight', 12], ['spearman', 16], ['crossbowman', 12]], 'enemy', 'etc', 'ptc'), { msg: 'The Jin army is moving out of its camp in great columns.', tone: 'red' },
                fort('supply', .72, .22, 2, 120, 'market', null), fort('supply', .72, .72, 2, 120, 'market', null),
                { build: { type: 'watch_tower', owner: 'enemy', at: at(.62, .3), n: 3, line: 1.57, gap: 110, tag: 'ridge', hpMul: 1.3, garrison: ['crossbowman', 3], guard: 300 } },
                { build: { type: 'castle', owner: 'enemy', at: at(.76, .46), tag: 'keep', garrison: [['crossbowman', 6], ['iron_pagoda', 4]] } },
                { spawn: { type: 'knight', owner: 'enemy', n: 1, at: 'etc', hpMul: 3, atkMul: 1.3, tag: 'hushahu', name: 'Hushahu' } }] },
            { id: 'starve', when: { obj: 'o1' }, do: [{ msg: 'The supply depots are ash — the Jin army is hungry and nervous.', tone: 'green' }, { debuff: { owner: 'enemy', atk: .85, speed: .9 } }] },
            C.W('j1', 150, 'The Jin heavy cavalry — iron-clad riders!', grp([['knight', 10], ['iron_pagoda', 6], ['grenadier', 8]], 'enemy', 'etc', 'ptc')),
            C.WA('jb', 'o1', 30, 'Jebe\'s column strikes the Jin flank from the hills!', [{ cheer: 1 }, ...pAt([['cavalry_archer', 12], ['mangudai', 8]], .6, .08), ...pAt([['knight', 8]], .6, .92)]),
            C.W('j2', 360, 'More Jin infantry: crossbowmen and iron pagodas!', grp([['grenadier', 10], ['crossbowman', 12], ['spearman', 12], ['iron_pagoda', 6]], 'enemy', 'etc', 'ptc')),
            C.W('j3', 560, 'The Jin reserve — the Emperor\'s guard!', grp([['knight', 12], ['iron_pagoda', 8], ['crossbowman', 12]], 'enemy', 'etc', 'ptc'))]
    });

    // ----------------------------------------------------------------- 5. THE SIEGE OF ZHONGDU (1213–15) — a real siege
    Object.assign(M('m5'), {
        hint: 'A walled capital: towers, a gatehouse castle, sorties and a relief army. Build rams and trebuchets, take the outer towers one by one, starve the city, and crush the relief column before you storm the gates.',
        objectives: [
            { text: 'Stage 1 — Build a Barracks and a Siege Workshop', type: 'build', building: 'siege_workshop', n: 1 },
            { text: 'Stage 1 — Train 4 trebuchets', type: 'train', unit: 'trebuchet', n: 4 },
            { text: 'Stage 2 — Take the outer towers (6)', type: 'destroyTag', tag: 'outer', after: 'o1' },
            { text: 'Stage 3 — Crush the relief army (kill 80)', type: 'kills', n: 80, required: true, after: 'o2' },
            { text: 'Stage 4 — Break the Gatehouse castle', type: 'destroyTag', tag: 'keep', after: 'o2' },
            { text: 'Stage 5 — Take Zhongdu: destroy the imperial Town Center', type: 'destroyTCs', after: 'o4' },
            { text: 'Optional: sit out the Jin sorties without losing the siege camp (survive 15 min)', type: 'survive', secs: 900, optional: true }],
        triggers: [
            { when: { time: 4 }, do: [hero('cavalry_archer', 'Genghis Khan', 'temujin', 3, 1.3), { msg: 'Raise siege weapons: Zhongdu is the greatest walled city in the world.' },
                fort('outer', .62, .3, 3, 220, 'watch_tower', ['crossbowman', 3]), fort('outer', .62, .72, 3, 220, 'watch_tower', ['crossbowman', 3]),
                { build: { type: 'castle', owner: 'enemy', at: at(.7, .5), tag: 'keep', hpMul: 1.3, garrison: [['crossbowman', 8], ['iron_pagoda', 4], ['grenadier', 4]] } },
                { build: { type: 'palisade_wall', owner: 'enemy', at: at(.66, .5), n: 9, line: 1.57, gap: 52, tag: 'wall', hpMul: 1.5 } }] },
            C.W('z1', 300, 'The Jin garrison sorties!', grp([['iron_pagoda', 6], ['grenadier', 8], ['spearman', 10]], 'enemy', 'etc', 'ptc')),
            C.W('z1b', 420, 'Jin raiders strike your supply line!', grp([['knight', 8], ['crossbowman', 6]], 'enemy', { fx: .3, fy: .96 }, 'ptc')),
            { id: 'defect', when: { obj: 'o2' }, do: [{ dialog: { kick: 'Event', title: 'Khitan defectors', scene: { seed: 1143, tone: 'day', ground: 'land', items: [{ k: 'hero', x: .5, y: .9, s: 2, cloak: '#5a2a1a' }] }, text: ['With the outer towers burning, a column of Khitan and Chinese engineers rides out of the city and offers its service to the Khan. Among them is a scholar, Yelü Chucai.', 'They bring knowledge of the city\'s weak points — and ask for mercy for their families.'],
                choices: [{ text: 'Accept them; spare the families', note: '+10 trebuchet crews (units) and the siege goes faster.', set: { merciful: true }, pick: 'accept', do: [...pAt([['crossbowman', 10]], .2, .5), { msg: 'The engineers join your army.', tone: 'green' }] }, { text: 'Take them as slaves to work the engines', note: 'More troops now, but the Jin fight harder.', set: { merciful: false }, pick: 'enslave', do: [...pAt([['spearman', 12]], .2, .5), { debuff: { owner: 'enemy', atk: 1.1 } }] }] } }] },
            C.WA('z2', 'o2', 60, 'A relief army marches from the south!', grp([['knight', 12], ['iron_pagoda', 8], ['crossbowman', 12], ['grenadier', 8]], 'enemy', { fx: .5, fy: .96 }, 'ptc')),
            { id: 'hunger', when: { time: 660 }, do: [{ msg: 'Famine in the city: the Jin garrison is weakened.', tone: 'green' }, { debuff: { owner: 'enemy', atk: .85, speed: .9 } }] },
            C.W('z3', 780, 'A final desperate sortie!', grp([['iron_pagoda', 8], ['grenadier', 10], ['knight', 8]], 'enemy', 'etc', 'ptc')),
            C.WA('z4', 'o4', 20, 'The Emperor\'s Guard holds the palace!', grp([['knight', 12], ['iron_pagoda', 10], ['grenadier', 10]], 'enemy', 'etc', 'ptc'))]
    });

    // ----------------------------------------------------------------- 6. THE GATES OF SAMARKAND (1220) — two enemies, elephants, a relief force and a fleeing Shah
    Object.assign(M('m6'), {
        hint: 'Two enemies: the Kangli Turks (north-east) and the city (south-east). Destroy the Turkic camp first or they will hit your rear. Elephants fear stakes and arrows. The Shah will try to flee — keep the east road shut.',
        objectives: [
            { text: 'Stage 1 — Raise 50 military units', type: 'army', n: 50 },
            { text: 'Stage 1 — Build a Siege Workshop and train 4 trebuchets', type: 'train', unit: 'trebuchet', n: 4 },
            { text: 'Stage 2 — Destroy the Kangli Turkic camp (north-east)', type: 'destroyTag', tag: 'kangli', after: 'o0' },
            { text: 'Stage 3 — Break the city\'s outer towers (6)', type: 'destroyTag', tag: 'outer', after: 'o2' },
            { text: 'Stage 4 — Hold the east road against the Shah\'s escape (3 min)', id: 'road', type: 'hold', at: at(.9, .5), r: 300, secs: 180, clear: .6, after: 'o3' },
            { text: 'Stage 5 — Take Samarkand: destroy the citadel\'s Town Center', type: 'destroyTCs', after: 'o3' }],
        triggers: [
            { when: { time: 4 }, do: [hero('cavalry_archer', 'Genghis Khan', 'temujin', 3, 1.3),
                fort('outer', .6, .3, 3, 230, 'watch_tower', ['archer', 3], 'bot_1'), fort('outer', .6, .72, 3, 230, 'watch_tower', ['archer', 3], 'bot_1'),
                { build: { type: 'castle', owner: 'bot_1', at: at(.7, .52), tag: 'citadel', hpMul: 1.2, garrison: [['archer', 8], ['spearman', 8]] } },
                { build: { type: 'watch_tower', owner: 'bot_2', at: at(.78, .2), n: 4, r: 100, tag: 'kangli', hpMul: 1.2, garrison: ['archer', 3] } }, { build: { type: 'barracks', owner: 'bot_2', at: at(.84, .12), tag: 'kangli', garrison: [['sipahi', 6]] } }] },
            C.W('s1', 300, 'The Khwarazmian garrison sorties with war elephants!', grp([['war_elephant', 3], ['knight', 8], ['archer', 10], ['spearman', 10]], 'bot_1', 'etc', 'ptc')),
            C.W('s2', 480, 'Kangli Turkish horse archers hit your camp!', grp([['sipahi', 8], ['janissary', 6], ['cavalry_archer', 10]], 'bot_2', 'etc', 'ptc')),
            C.WA('s2b', 'o2', 40, 'With the Kangli gone, Samarkand throws open its gates for a sortie!', grp([['war_elephant', 4], ['knight', 10], ['archer', 12]], 'bot_1', 'etc', 'ptc')),
            { id: 'shah', when: { obj: 'o3' }, do: [{ msg: 'The Shah\'s household is fleeing by the east road! Cut them off!', tone: 'red' }, ...eAt([['knight', 10], ['war_elephant', 2], ['archer', 10]], .9, .5, 'ptc')] },
            C.W('s3', 760, 'A great sortie — the whole garrison!', grp([['war_elephant', 4], ['knight', 12], ['archer', 12], ['spearman', 12]], 'bot_1', 'etc', 'ptc'))]
    });
})();
