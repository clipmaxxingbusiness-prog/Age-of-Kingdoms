// v41.0 — CAMPAIGN: "The Admiral and the Island" (Hispaniola, 1492–1495). A tutorial campaign: every mission teaches a different kind of mission.
(function () {
    if (typeof registerCampaign !== 'function') return;
    const SH = { k: 'ship', flag: '' };
    const crowd = (x, y, n, s) => ({ k: 'army', x, y, w: n, rows: 2, s: s || 1.05, shield: '#c9b27a' });
    const C = {
        id: 'columbus', civ: 'spanish', title: 'The Admiral and the Island', years: '1492 – 1495', carry: { cap: 5 }, easyUnit: 'crossbowman',
        blurb: ['In the winter of 1492 three small ships reach an island the Admiral believes is the edge of Asia. The people who live there call it Ayiti, and their world is about to change for ever.',
            'This is the training campaign: each of its five missions is a different kind of battle — a landing, an escort, a march with no base, a siege, and finally all of them at once. You play the Spanish. Crossbows, pikes and a few noisy arquebuses face the Taíno and Kalinago warriors, who fight with clubs, arrows and poison.',
            'The campaign tells it from the expedition\'s side but does not pretend that it ended well for the island: read the epilogue.'],
        epilogue: 'Within a generation the Taíno of Hispaniola had been devastated by imported disease, forced labour and war; by the 1540s only a few thousand remained of perhaps several hundred thousand. Their food (cassava, maize, sweet potato), their words (hurricane, hammock, canoe, barbecue, tobacco) and their descendants live on across the Caribbean.',
        missions: [
            // ------------------------------------------------------------------ 1. LANDING
            {
                id: 'c1', layout: 'col_landfall', title: 'Landfall', year: '6 December 1492', place: 'Môle Saint-Nicolas, north-west Hispaniola', size: 'medium', noBase: true, noTCOK: true,
                briefing: ['After two months at sea and a hard autumn among the islands, the Santa María, the Niña and the Pinta drop anchor in a deep bay. The land is green beyond belief — and the people on the beach have vanished into the trees.',
                    'The Admiral wants a foothold ashore. Land your men, raise a fortified camp, and be ready: painted warriors are gathering inland. (The chronicles record mostly cautious first meetings; this is the mission where the tribes do not wait to find out who you are.)'],
                hint: 'Tutorial: select a ship, sail it close to the beach, press Unload. Villagers (the ones with tools) can build a Town Center, houses and a Barracks.',
                scene: { seed: 101, tone: 'dawn', ground: 'sea', horizon: .5, sunX: .72, items: [{ k: 'ship', x: .26, y: .7, s: 1.5, flag: '' }, { k: 'ship', x: .55, y: .76, s: 1.1, flag: '' }, { k: 'ship', x: .8, y: .68, s: .85, flag: '' }, { k: 'tree', x: .08, y: .52, s: 1.6 }, { k: 'tree', x: .14, y: .55, s: 1.3 }, { k: 'tree', x: .93, y: .5, s: 1.4 }] },
                start: { age: 2, res: { food: 250, wood: 450, gold: 100, stone: 150 }, pop: 30 },
                setup: [
                    { ship: { type: 'transport_ship', name: 'Santa María', at: { fx: .13, fy: .55 }, cargo: [{ type: 'militia', n: 1, hpMul: 3.5, atkMul: 1.3, tag: 'columbus', name: 'Cristóbal Colón' }, { type: 'crossbowman', n: 4 }, { type: 'militia', n: 3 }, { type: 'villager', n: 2 }] } },
                    { ship: { type: 'transport_ship', name: 'Niña', at: { fx: .12, fy: .62 }, cargo: [{ type: 'arquebusier', n: 4 }, { type: 'spearman', n: 3 }, { type: 'villager', n: 3 }] } },
                    { ship: { type: 'transport_ship', name: 'Pinta', at: { fx: .13, fy: .69 }, cargo: [{ type: 'crossbowman', n: 2 }, { type: 'spearman', n: 3 }, { type: 'militia', n: 2 }, { type: 'villager', n: 3 }] } },
                    { centerOn: { fx: .1, fy: .6 } }],
                enemies: [{ civ: 'taino', team: 2, diff: 'standard' }],
                lose: { tcLost: false, tag: 'columbus', tagText: 'The Admiral has fallen — the expedition is lost.', allDead: true },
                objectives: [
                    { text: 'Land at least 20 men on the beach', type: 'landed', n: 20 },
                    { text: 'Raise the first camp: build a Town Center on the shore (marked)', type: 'found', building: 'town_center', at: 'ptc', r: 650, after: undefined },
                    { id: 'hold', text: 'Hold the beachhead', type: 'holdFor', after: 'o1', secs: 480 },
                    { text: 'Break the warriors who attack the camp (kill 40)', type: 'kills', n: 40 }],
                triggers: [
                    { when: { time: 4 }, do: [{ msg: 'Select a ship, sail close to the shore and press "Unload".' }] },
                    { when: { ashore: 6 }, do: [{ msg: 'Your villagers can now build. Raise a Town Center where the marker shows.' }] },
                    { id: 'w0', when: { all: [{ ashore: 12 }, { time: 80 }] }, do: [{ msg: 'Painted warriors watch from the tree line!', tone: 'red' }, { spawn: { type: 'macana_warrior', owner: 'enemy', n: 6, at: 'etc', attack: 'ptc' } }] },
                    { when: { obj: 'o1' }, do: [{ msg: 'The camp stands. Build houses for more men, and a Barracks to train soldiers.', tone: 'green' }] },
                    { id: 'w1', when: { after: { obj: 'o1', secs: 40 } }, do: [{ msg: 'The warriors come in force!', tone: 'red' }, { spawn: { type: 'macana_warrior', owner: 'enemy', n: 8, at: 'etc', attack: 'ptc' } }, { spawn: { type: 'kalinago_archer', owner: 'enemy', n: 3, at: 'etc', attack: 'ptc' } }] },
                    { id: 'w2', when: { after: { obj: 'o1', secs: 200 } }, do: [{ msg: 'Poison arrows! Kill the archers first — their wounds keep burning.', tone: 'red' }, { spawn: { type: 'macana_warrior', owner: 'enemy', n: 10, at: 'etc', attack: 'ptc' } }, { spawn: { type: 'kalinago_archer', owner: 'enemy', n: 6, at: 'etc', attack: 'ptc' } }] },
                    { id: 'w3', when: { after: { obj: 'o1', secs: 380 } }, do: [{ msg: 'The last great charge of the war-chief!', tone: 'red' }, { spawn: { type: 'macana_warrior', owner: 'enemy', n: 14, at: 'etc', attack: 'ptc' } }, { spawn: { type: 'kalinago_archer', owner: 'enemy', n: 8, at: 'etc', attack: 'ptc' } }] }],
                victory: { title: 'A foothold', text: ['The camp holds. The warriors withdraw into the hills, and the Admiral names the island Hispaniola — the Spanish Island.', 'The local cacique Guacanagarí, whose lands lie along the coast, has watched the fighting. He will soon send word.'], scene: { seed: 102, tone: 'day', ground: 'coast', items: [{ k: 'castle', x: .7, y: .58, s: .5, col: '#3a2a1a' }, { k: 'ship', x: .25, y: .52, s: .8, flag: '' }, crowd(.1, .9, 10), { k: 'tree', x: .93, y: .72, s: 1.6 }] } }
            },
            // ------------------------------------------------------------------ 2. ESCORT / NEGOTIATE
            {
                id: 'c2', layout: 'col_cacique', title: "The Cacique's Gift", year: '22 December 1492', place: 'The north coast of Hispaniola', size: 'medium', noBase: true, noTCOK: true,
                briefing: ['Guacanagarí, cacique of Marién, has invited the Admiral to his village. The road runs along the coast through jungle and across a river. Not every chief on the island likes visitors, and raiders from the south-east hills have been watching the road.',
                    'This is a mission with no base: you have only the men you brought. Escort Columbus to the village and speak with the cacique, then bring him back alive. How you speak to the cacique will be remembered.'],
                hint: 'Tutorial: your army is small. Keep the Admiral (named, with the ★) behind your soldiers. If he dies, you lose.',
                scene: { seed: 111, tone: 'day', ground: 'coast', horizon: .45, items: [{ k: 'path', x0: .2, x1: .72 }, { k: 'tree', x: .08, y: .58, s: 1.7 }, { k: 'tree', x: .92, y: .6, s: 1.9 }, { k: 'tent', x: .78, y: .6, s: 1.3, col: '#c8b078' }, { k: 'tent', x: .86, y: .62, s: 1.1, col: '#b89c64' }, { k: 'smoke', x: .8, y: .56, s: .7 }, { k: 'hero', x: .3, y: .88, s: 2, cloak: '#7a1a1a' }, crowd(.1, .9, 7)] },
                start: { age: 2, res: { food: 100, wood: 100, gold: 50, stone: 0 } },
                setup: [{ spawn: { type: 'militia', owner: 'player', n: 1, at: 'ptc', hpMul: 3.5, atkMul: 1.3, tag: 'columbus', name: 'Cristóbal Colón' } },
                    { spawn: { type: 'arquebusier', owner: 'player', n: 4, at: 'ptc' } }, { spawn: { type: 'crossbowman', owner: 'player', n: 5, at: 'ptc' } }, { spawn: { type: 'militia', owner: 'player', n: 4, at: 'ptc' } }, { spawn: { type: 'spearman', owner: 'player', n: 3, at: 'ptc' } }],
                enemies: [{ civ: 'taino', team: 1, diff: 'easiest' }, { civ: 'taino', team: 2, diff: 'moderate' }],
                lose: { tcLost: false, tag: 'columbus', tagText: 'The Admiral has been cut down.', allDead: true },
                ambushes: [
                    { id: 'a1', at: { fx: .34, fy: .55 }, type: ['macana_warrior', 'kalinago_archer'], n: 6, r: 280, msg: 'Raiders burst from the jungle!' },
                    { id: 'a2', at: { fx: .56, fy: .50 }, type: ['macana_warrior', 'macana_warrior', 'kalinago_archer'], n: 8, r: 300, msg: 'Ambush at the river!' },
                    { id: 'a3', at: { fx: .70, fy: .45 }, type: ['macana_warrior', 'kalinago_archer'], n: 6, r: 280, msg: 'More raiders ahead!' }],
                objectives: [
                    { text: "Escort Columbus to Guacanagarí's village (east)", type: 'reach', at: { fx: .82, fy: .41 }, r: 250, tag: 'columbus' },
                    { text: 'Bring Columbus safely back to the beach', type: 'reach', at: { fx: .15, fy: .63 }, r: 240, tag: 'columbus', after: 'o0' },
                    { text: 'Optional: slay the raiders (kill 20)', type: 'kills', n: 20 }],
                triggers: [
                    { when: { time: 4 }, do: [{ msg: 'Keep the Admiral alive. Follow the road east.' }] },
                    { id: 'parley', when: { near: { fx: .82, fy: .41, r: 250, tag: 'columbus' } }, do: [{
                        dialog: {
                            kick: 'Parley', title: 'The village of Guacanagarí', scene: { seed: 112, tone: 'day', ground: 'land', items: [{ k: 'tent', x: .55, y: .64, s: 1.7, col: '#c8b078' }, { k: 'hero', x: .3, y: .9, s: 2, cloak: '#7a1a1a' }, { k: 'hero', x: .72, y: .88, s: 2, cloak: '#2a6a3a' }, { k: 'smoke', x: .55, y: .58, s: .8 }] },
                            text: ['The cacique receives the Admiral on a carved stool. He wears a gold ornament and says through the interpreter that the Spaniards are welcome — but he says nothing of the raiders, or of what he hopes to gain.', 'What does Columbus do?'],
                            choices: [
                                { text: 'Exchange gifts: hawk-bells, red caps and glass beads', note: 'Friendship. Guacanagarí gives guides who will join you in the next missions.', set: { friend: true, pressed: false, feared: false }, pick: 'gifts', do: [{ msg: 'Guacanagarí embraces the Admiral. His warriors will walk with you.', tone: 'green' }, { spawn: { type: 'macana_warrior', owner: 'player', n: 5, at: { tag: 'columbus', dx: 40, dy: 40 }, name: 'Taíno escort' } }] },
                                { text: 'Press him for gold and a guide', note: 'Take 400 gold now. The cacique cools, and raiders gather on the road back.', set: { friend: false, pressed: true, feared: false }, pick: 'gold', do: [{ res: { gold: 400 } }, { msg: 'The cacique hands over gold — and sends no guides.', tone: 'amber' }, { spawn: { type: 'macana_warrior', owner: 'enemy', n: 8, at: { fx: .6, fy: .5 }, attack: 'ptc' } }] },
                                { text: 'Fire the arquebuses to show your strength', note: 'Awe and fear: your men gain 3 arquebusiers next mission, but no goodwill.', set: { friend: false, pressed: false, feared: true }, pick: 'thunder', do: [{ msg: 'The thunder echoes. The villagers flee into the trees.', tone: 'red' }, { cheer: true }] }
                            ]
                        }
                    }] },
                    { id: 'ret', when: { after: { obj: 'o0', secs: 20 } }, do: [{ msg: 'Scouts report raiders on the coast road behind you!', tone: 'red' }, { ambush: { id: 'ret', at: { fx: .42, fy: .52 }, type: ['macana_warrior', 'kalinago_archer'], n: 9, r: 420, msg: 'The raiders strike from the rear!' } }] }],
                victory: { title: 'The Admiral returns', text: ['Columbus reaches the shore with most of his men. Three days later, on Christmas night, the Santa María runs aground on a reef. With the cacique\'s help the crew salvages her timbers — and a fort of 39 men, La Navidad, will be built from the wreck.', 'What the Admiral said to Guacanagarí will matter.'], scene: { seed: 113, tone: 'dusk', ground: 'sea', items: [{ k: 'ship', x: .3, y: .74, s: 1.2, flag: '' }, { k: 'fire', x: .66, y: .8, s: 1.1 }, crowd(.55, .9, 9)] } }
            },
            // ------------------------------------------------------------------ 3. NO BASE: THE MARCH
            {
                id: 'c3', layout: 'col_cibao', title: 'Into the Cibao', year: 'March 1494', place: 'The Cibao mountains', size: 'medium', noBase: true, noTCOK: true,
                briefing: f => ['La Navidad is a ruin: the garrison was killed while the Admiral was in Spain. A new town, La Isabela, has been founded on the coast, but the men are sick and the gold they were promised is somewhere in the mountains — the Cibao.',
                    f.friend ? 'The cacique\'s gift of guides has paid off: four Taíno warriors know the passes.' : (f.pressed ? 'Guacanagarí gave gold but not guides; the passes will have to be found the hard way.' : 'The thunder of your arquebuses is the talk of the island — and not everyone listened to it with respect.'),
                    'You have no base. March a column through the mountains, find the gold, and raise a fort in the Cibao. Hidden warriors of the cacique Caonabo, the Lord of the Golden House, guard every pass.'],
                hint: 'Tutorial: there is no base and no easy reinforcement. Scout with a fast unit before you march the column. Some enemy groups only show themselves when you come close.',
                scene: { seed: 121, tone: 'storm', ground: 'land', horizon: .5, mountains: 2, items: [{ k: 'cliff', side: 'l', h: 150, col: '#0e1a10' }, { k: 'cliff', side: 'r', h: 120, col: '#0e1a10' }, { k: 'path', x0: .3, x1: .6 }, { k: 'tree', x: .16, y: .7, s: 1.8 }, { k: 'tree', x: .84, y: .72, s: 2 }, crowd(.34, .9, 11, 1.2), { k: 'hero', x: .5, y: .88, s: 2.1, cloak: '#7a1a1a' }] },
                start: { age: 3, res: { food: 400, wood: 700, gold: 150, stone: 300 }, pop: 50 },
                setup: [{ spawn: { type: 'militia', owner: 'player', n: 1, at: 'ptc', hpMul: 3.5, atkMul: 1.3, tag: 'columbus', name: 'Cristóbal Colón' } },
                    { spawn: { type: 'militia', owner: 'player', n: 1, at: 'ptc', hpMul: 3, atkMul: 1.5, tag: 'ojeda', name: 'Alonso de Ojeda' } },
                    { spawn: { type: 'villager', owner: 'player', n: 8, at: 'ptc' } }, { spawn: { type: 'arquebusier', owner: 'player', n: 8, at: 'ptc' } }, { spawn: { type: 'crossbowman', owner: 'player', n: 8, at: 'ptc' } },
                    { spawn: { type: 'spearman', owner: 'player', n: 6, at: 'ptc' } }, { spawn: { type: 'knight', owner: 'player', n: 4, at: 'ptc' } }, { spawn: { type: 'militia', owner: 'player', n: 4, at: 'ptc' } }],
                enemies: [{ civ: 'taino', team: 2, diff: 'moderate' }],
                lose: { tcLost: false, tag: 'columbus', tagText: 'The Admiral has fallen in the mountains.', allDead: true },
                ambushes: [
                    { id: 'm1', at: { fx: .26, fy: .66 }, type: ['macana_warrior', 'kalinago_archer'], n: 6, r: 300, msg: 'Ambush in the first pass!' },
                    { id: 'm2', at: { fx: .30, fy: .53 }, type: ['macana_warrior', 'macana_warrior', 'kalinago_archer'], n: 8, r: 300, msg: 'Warriors in the ferns!' },
                    { id: 'm3', at: { fx: .14, fy: .40 }, type: ['kalinago_archer', 'macana_warrior'], n: 8, r: 300, msg: 'Poison arrows from the cliffs!' },
                    { id: 'm4', at: { fx: .52, fy: .40 }, type: ['macana_warrior', 'kalinago_archer'], n: 9, r: 320, msg: 'The valley is full of warriors!' },
                    { id: 'm5', at: { fx: .64, fy: .38 }, type: ['macana_warrior', 'macana_warrior', 'kalinago_archer'], n: 10, r: 320, msg: "Caonabo's guards!" },
                    { id: 'm6', at: { fx: .78, fy: .25 }, type: ['kalinago_archer', 'macana_warrior'], n: 10, r: 340, msg: 'The gold valley is guarded!' }],
                objectives: [
                    { text: 'Scout the Cibao: find two of the three places marked "?"', type: 'explore', n: 2, sites: [{ id: 's1', fx: .30, fy: .55, r: 200, name: 'abandoned Taíno gardens' }, { id: 's2', fx: .62, fy: .36, r: 200, name: "the border village of Caonabo's people" }, { id: 's3', fx: .42, fy: .20, r: 200, name: 'a stream with gold in its gravel' }] },
                    { text: 'Raise Fort Santo Tomás: build a Town Center at the marked place', type: 'found', building: 'town_center', at: { fx: .84, fy: .17 }, r: 300, after: 'o0' },
                    { text: 'Hold the fort while its palisade goes up', type: 'holdFor', after: 'o1', secs: 150 },
                    { text: 'Optional: break Caonabo\'s guards (kill 30)', type: 'kills', n: 30 }],
                triggers: [
                    { when: { time: 3 }, do: [{ msg: 'No base here. Find the "?" places, then raise the fort.' }] },
                    { when: { all: [{ flag: 'friend' }, { time: 2 }] }, do: [{ spawn: { type: 'macana_warrior', owner: 'player', n: 4, at: 'ptc', name: 'Taíno guide' } }, { msg: 'Four Taíno guides join the column.', tone: 'green' }] },
                    { when: { all: [{ flag: 'pressed' }, { time: 2 }] }, do: [{ res: { gold: 300 } }] },
                    { when: { all: [{ flag: 'feared' }, { time: 2 }] }, do: [{ spawn: { type: 'arquebusier', owner: 'player', n: 3, at: 'ptc' } }] },
                    { id: 'f1', when: { after: { obj: 'o1', secs: 15 } }, do: [{ msg: "Caonabo's warriors come down on the new fort!", tone: 'red' }, { spawn: { type: 'macana_warrior', owner: 'enemy', n: 9, at: 'etc', attack: 'ptc' } }, { spawn: { type: 'kalinago_archer', owner: 'enemy', n: 4, at: 'etc', attack: 'ptc' } }] },
                    { id: 'f2', when: { after: { obj: 'o1', secs: 85 } }, do: [{ spawn: { type: 'macana_warrior', owner: 'enemy', n: 12, at: 'etc', attack: 'ptc' } }, { spawn: { type: 'kalinago_archer', owner: 'enemy', n: 6, at: 'etc', attack: 'ptc' } }] }],
                victory: { title: 'Santo Tomás stands', text: ['The little timber fort in the Cibao will hold the gold country for the Crown — and make the Spaniards the neighbours of a cacique who will not forget it.', 'Ojeda is left in command with fifty men. The Admiral turns back to the coast. Caonabo is already gathering his warriors.'], scene: { seed: 122, tone: 'dawn', ground: 'land', mountains: 1.6, items: [{ k: 'castle', x: .6, y: .6, s: .5, col: '#2a1a10' }, crowd(.1, .9, 9), { k: 'tree', x: .9, y: .7, s: 1.8 }] } }
            },
            // ------------------------------------------------------------------ 4. DEFEND
            {
                id: 'c4', layout: 'col_santotomas', title: 'The Siege of Santo Tomás', year: 'Spring 1494', place: 'Fort Santo Tomás, the Cibao', size: 'medium',
                briefing: ['Caonabo has surrounded the fort. For thirty days Alonso de Ojeda\'s small garrison defends the palisade on its hill, short of food and short of sleep, while Caonabo\'s men drift in from both ends of the valley.',
                    'This is a defence: hold the fort. Build walls, towers and soldiers on the hill, and watch for the war-chief himself — if he shows his face, the siege may be broken.'],
                hint: 'Tutorial: soldiers on the hill hit harder (high ground). Enemy waves grow when you kill many of them and when time passes. Poison drips for several seconds; archers first.',
                scene: { seed: 131, tone: 'dusk', ground: 'land', horizon: .52, items: [{ k: 'castle', x: .5, y: .62, s: .85, col: '#1f140c' }, { k: 'fire', x: .2, y: .76, s: .9 }, { k: 'fire', x: .82, y: .78, s: .9 }, crowd(.1, .92, 6, 1.2), crowd(.72, .92, 7, 1.2), { k: 'torch', x: .35, y: .6, s: .9 }, { k: 'torch', x: .66, y: .6, s: .9 }] },
                start: { age: 3, res: { food: 500, wood: 600, gold: 250, stone: 300 }, pop: 20 },
                setup: [{ spawn: { type: 'militia', owner: 'player', n: 1, at: 'ptc', hpMul: 3, atkMul: 1.5, tag: 'ojeda', name: 'Alonso de Ojeda' } },
                    { spawn: { type: 'villager', owner: 'player', n: 6, at: 'ptc' } }, { spawn: { type: 'crossbowman', owner: 'player', n: 7, at: 'ptc' } }, { spawn: { type: 'spearman', owner: 'player', n: 7, at: 'ptc' } }, { spawn: { type: 'arquebusier', owner: 'player', n: 5, at: 'ptc' } }],
                enemies: [{ civ: 'taino', team: 2, diff: 'moderate' }, { civ: 'taino', team: 2, diff: 'moderate' }],
                lose: { allDead: true },
                objectives: [
                    { text: 'Hold Fort Santo Tomás (survive 12 minutes)', type: 'survive', secs: 720 },
                    { text: 'Optional: slay the besiegers (kill 60)', type: 'kills', n: 60 }],
                triggers: [
                    { when: { time: 5 }, do: [{ msg: 'The fort must not fall. Build towers and walls on the hill.' }] },
                    { id: 'w1', when: { time: 70 }, do: [{ msg: 'Warriors in the valley!', tone: 'red' }, { spawn: { type: 'macana_warrior', owner: 'bot_1', n: 8, at: 'etc', attack: 'ptc' } }] },
                    { id: 'w2', when: { all: [{ kills: 8 }, { time: 140 }] }, do: [{ msg: 'A second host comes down from the west.', tone: 'red' }, { spawn: { type: 'macana_warrior', owner: 'bot_2', n: 10, at: { fx: .16, fy: .2 }, attack: 'ptc' } }, { spawn: { type: 'kalinago_archer', owner: 'bot_2', n: 4, at: { fx: .16, fy: .2 }, attack: 'ptc' } }] },
                    { id: 'hunger', when: { time: 240 }, do: [{
                        dialog: {
                            kick: 'Event', title: 'Hungry men', scene: { seed: 132, tone: 'night', ground: 'land', items: [{ k: 'fire', x: .5, y: .78, s: 1.4 }, crowd(.25, .9, 8, 1.3)] },
                            text: ['The stores are low and the men are hungry. Ojeda proposes a sortie to the river to bring in cassava and fish before the next assault.', 'What does he do?'],
                            choices: [{ text: 'Send out a foraging party', note: '+300 food now, but raiders will strike the foragers at the river.', do: [{ res: { food: 300 } }, { spawn: { type: 'macana_warrior', owner: 'bot_1', n: 8, at: { fx: .46, fy: .76 }, attack: 'ptc' } }, { msg: 'The foragers return — followed by warriors.', tone: 'amber' }] },
                                { text: 'Keep everyone inside and share what remains', note: 'No risk, no food. Tighten your belts.', do: [{ msg: 'The men go to bed hungry but unharmed.', tone: 'amber' }] }]
                        }
                    }] },
                    { id: 'w3', when: { time: 300 }, do: [{ msg: 'Caonabo himself leads the assault!', tone: 'red' }, { spawn: { type: 'macana_warrior', owner: 'bot_1', n: 1, at: 'etc', hpMul: 5, atkMul: 1.8, tag: 'caonabo', name: 'Caonabo', attack: 'ptc' } }, { spawn: { type: 'macana_warrior', owner: 'bot_1', n: 12, at: 'etc', attack: 'ptc' } }, { spawn: { type: 'kalinago_archer', owner: 'bot_1', n: 6, at: 'etc', attack: 'ptc' } }, { obj: { type: 'killTag', tag: 'caonabo', optional: true, text: 'Optional: strike down Caonabo', then: [{ setFlag: 'caonabo_down' }, { msg: 'Caonabo has fallen — the warriors waver.', tone: 'green' }] } }] },
                    { id: 'rel', when: { time: 420 }, do: [{ msg: 'A relief column arrives from La Isabela!', tone: 'green' }, { spawn: { type: 'arquebusier', owner: 'player', n: 5, at: 'edge:s' } }, { spawn: { type: 'crossbowman', owner: 'player', n: 4, at: 'edge:s' } }] },
                    { id: 'w4', when: { time: 520 }, do: [{ msg: 'The final assault from both sides!', tone: 'red' }, { spawn: { type: 'macana_warrior', owner: 'bot_1', n: 14, at: 'etc', attack: 'ptc' } }, { spawn: { type: 'macana_warrior', owner: 'bot_2', n: 12, at: { fx: .16, fy: .2 }, attack: 'ptc' } }, { spawn: { type: 'kalinago_archer', owner: 'bot_2', n: 8, at: { fx: .16, fy: .2 }, attack: 'ptc' } }] }],
                victory: { title: 'The siege is broken', text: ['After thirty days the warriors melt back into the hills. Ojeda will repay Caonabo within the year: with a trick, not a battle — he persuades the chief to be fitted with shining iron "bracelets" and carries him off in chains.', 'The island has learned that the Spaniards can be hurt, and the Spaniards that the island will not be quiet.'], scene: { seed: 133, tone: 'dawn', ground: 'land', items: [{ k: 'castle', x: .5, y: .6, s: .8, col: '#2a1a10' }, crowd(.1, .9, 8), crowd(.66, .9, 6)] } }
            },
            // ------------------------------------------------------------------ 5. EVERYTHING
            {
                id: 'c5', layout: 'col_vegareal', title: 'The Vega Real', year: '27 March 1495', place: 'The great plain of the Vega Real', size: 'medium', noBase: true, noTCOK: true,
                briefing: f => ['Two years of hunger, tribute and burned villages have brought the caciques together. Guarionex and his brother Manicaotex lead thousands of warriors down to the Vega Real to push the Spaniards into the sea.',
                    'You command everything the Admiral and his brother Bartolomé could gather: a few hundred men, twenty horsemen, and a pack of war dogs. The campaign\'s mission types all meet here, one after another.',
                    f.friend ? 'Guacanagarí, who has never forgotten the gifts and the courtesy, may still send men.' : 'Guacanagarí\'s court is cool toward you; he will have to be asked, and asked well.'],
                hint: 'Finale: (1) Land from the ships. (2) Scout the plain. (3) Escort the Admiral to the cacique. (4) Break through the ambushes to the hill. (5) Hold it. (6) Destroy the host\'s camp.',
                scene: { seed: 141, tone: 'storm', ground: 'land', horizon: .5, mountains: 1, items: [{ k: 'army', x: .02, y: .9, w: 12, rows: 3, s: 1.2, shield: '#c9b27a' }, { k: 'horse', x: .3, y: .86, s: 1.6, col: '#2a1a10' }, { k: 'horse', x: .4, y: .88, s: 1.6, col: '#2a1a10' }, { k: 'army', x: .56, y: .62, w: 26, rows: 3, s: .6, shield: '#8a3a1a' }, { k: 'fire', x: .8, y: .6, s: .7 }, { k: 'smoke', x: .84, y: .54, s: .8 }] },
                start: { age: 3, res: { food: 300, wood: 300, gold: 200, stone: 100 }, pop: 60 },
                setup: [
                    { ship: { type: 'transport_ship', name: 'Santa Clara', at: { fx: .31, fy: .06 }, cargo: [{ type: 'militia', n: 1, hpMul: 3.5, atkMul: 1.3, tag: 'columbus', name: 'Cristóbal Colón' }, { type: 'militia', n: 1, hpMul: 2.8, atkMul: 1.4, tag: 'bartolome', name: 'Bartolomé Colón' }, { type: 'crossbowman', n: 4 }, { type: 'arquebusier', n: 4 }] } },
                    { ship: { type: 'transport_ship', name: 'San Juan', at: { fx: .37, fy: .05 }, cargo: [{ type: 'knight', n: 5 }, { type: 'arquebusier', n: 5 }] } },
                    { ship: { type: 'transport_ship', name: 'Marigalante', at: { fx: .43, fy: .06 }, cargo: [{ type: 'spearman', n: 6 }, { type: 'crossbowman', n: 4 }] } },
                    { centerOn: { fx: .37, fy: .08 } }],
                enemies: [{ civ: 'taino', team: 2, diff: 'moderate' }, { civ: 'taino', team: 1, diff: 'easiest' }],
                lose: { tcLost: false, tag: 'columbus', tagText: 'The Admiral has fallen on the Vega Real.', allDead: true },
                ambushes: [
                    { id: 'v1', at: { fx: .42, fy: .36 }, type: ['macana_warrior', 'kalinago_archer'], n: 8, r: 300, msg: 'Warriors on the ridge!' },
                    { id: 'v2', at: { fx: .46, fy: .47 }, type: ['macana_warrior', 'macana_warrior', 'kalinago_archer'], n: 10, r: 300, msg: 'Ambush at the foot of the hill!' },
                    { id: 'v3', at: { fx: .56, fy: .52 }, type: ['macana_warrior', 'kalinago_archer'], n: 9, r: 300, msg: 'The host\'s vanguard!' }],
                objectives: [
                    { text: '1. Land the army on the beach (18 men ashore)', type: 'landed', n: 18 },
                    { text: '2. Scout the plain: find the places marked "?"', type: 'explore', n: 2, after: 'o0', sites: [{ id: 'h1', fx: .46, fy: .30, r: 230, name: "the Taíno scouts' ridge" }, { id: 'h2', fx: .66, fy: .58, r: 230, name: "the host's camp-fires" }] },
                    { text: '3. Take Columbus to Guacanagarí to ask for warriors (west)', type: 'reach', at: { fx: .20, fy: .45 }, r: 240, tag: 'columbus', after: 'o1' },
                    { text: '4. Fight through to the Santo Cerro hill in the middle of the plain', type: 'reach', at: { fx: .50, fy: .50 }, r: 230, after: 'o2' },
                    { text: '5. Hold the hill against the host', type: 'holdFor', after: 'o3', secs: 300 },
                    { text: '6. Break the host: destroy the great cacique\'s camp (south-east)', type: 'destroyTCs', after: 'o4' },
                    { text: 'Optional: slay the war-leader Guarionex', type: 'killTag', tag: 'guarionex', optional: true },
                    { text: 'Optional: break the host (kill 80)', type: 'kills', n: 80 }],
                triggers: [
                    { when: { time: 3 }, do: [{ msg: 'Land your men: select a ship, sail close to the shore, and press Unload.' }] },
                    { id: 'ask', when: { near: { fx: .20, fy: .45, r: 240, tag: 'columbus' } }, do: [{
                        dialog: {
                            kick: 'Parley', title: 'Guacanagarí again', scene: { seed: 142, tone: 'day', ground: 'land', items: [{ k: 'tent', x: .6, y: .64, s: 1.6, col: '#c8b078' }, { k: 'hero', x: .3, y: .9, s: 2, cloak: '#7a1a1a' }, { k: 'hero', x: .7, y: .88, s: 2, cloak: '#2a6a3a' }] },
                            text: ['The cacique listens in silence. His people have suffered too; some of his own villages have fled. Whatever he gives now, he gives with open eyes.', 'How does Columbus ask?'],
                            choices: [
                                { text: 'Ask as a friend, and remind him of the gifts', note: 'If you were friends earlier: 12 warriors join you. Otherwise: 5.', pick: 'ask', do: [{ spawn: { type: 'macana_warrior', owner: 'player', n: 5, at: { tag: 'columbus', dx: 50, dy: 30 }, name: 'Taíno ally' } }, { msg: "Guacanagarí's warriors join the army.", tone: 'green' }] },
                                { text: 'Pay in gold and trade goods', note: '-200 gold: 8 warriors join you.', pick: 'pay', do: [{ res: { gold: -200 } }, { spawn: { type: 'macana_warrior', owner: 'player', n: 8, at: { tag: 'columbus', dx: 50, dy: 30 }, name: 'Taíno ally' } }, { msg: 'The warriors take the gold and the field.', tone: 'green' }] },
                                { text: 'Demand obedience as a vassal of the Crown', note: 'No warriors, but he does not oppose you. +200 food of tribute.', pick: 'demand', do: [{ res: { food: 200 } }, { msg: 'Guacanagarí stays at home, silent.', tone: 'amber' }] }]
                        }
                    }] },
                    { when: { all: [{ flag: 'friend' }, { obj: 'o2' }] }, do: [{ spawn: { type: 'macana_warrior', owner: 'player', n: 7, at: { tag: 'columbus', dx: -50, dy: 30 }, name: 'Taíno friend' } }] },
                    { id: 'v4', when: { after: { obj: 'o3', secs: 15 } }, do: [{ msg: 'The host comes down on the hill!', tone: 'red' }, { spawn: { type: 'macana_warrior', owner: 'enemy', n: 14, at: 'etc', attack: 'ptc' } }, { spawn: { type: 'kalinago_archer', owner: 'enemy', n: 6, at: 'etc', attack: 'ptc' } }] },
                    { id: 'v5', when: { after: { obj: 'o3', secs: 100 } }, do: [{ spawn: { type: 'macana_warrior', owner: 'enemy', n: 18, at: 'etc', attack: 'ptc' } }, { spawn: { type: 'kalinago_archer', owner: 'enemy', n: 8, at: 'etc', attack: 'ptc' } }] },
                    { id: 'v6', when: { after: { obj: 'o3', secs: 190 } }, do: [{ msg: 'Guarionex leads his picked warriors!', tone: 'red' }, { spawn: { type: 'macana_warrior', owner: 'enemy', n: 1, at: 'etc', hpMul: 5, atkMul: 1.8, tag: 'guarionex', name: 'Guarionex', attack: 'ptc' } }, { spawn: { type: 'macana_warrior', owner: 'enemy', n: 20, at: 'etc', attack: 'ptc' } }, { spawn: { type: 'kalinago_archer', owner: 'enemy', n: 10, at: 'etc', attack: 'ptc' } }] },
                    { when: { obj: 'o4' }, do: [{ msg: 'The host is broken on the hill. Now finish it: charge the camp!', tone: 'green' }, { cheer: true }] }],
                victory: { title: 'The plain is lost', text: ['Outnumbered fifty to one, the horsemen and the arquebuses break the host in an afternoon. Guarionex flees into the mountains; Manicaotex is later captured.', 'It is a military victory and the beginning of a long catastrophe: a tribute of gold and cotton is imposed on every adult on the island, and the Admiral\'s enemies in Spain begin to ask what he has really done.'], scene: { seed: 143, tone: 'dusk', ground: 'land', items: [{ k: 'fire', x: .7, y: .74, s: 1.3 }, { k: 'smoke', x: .75, y: .7, s: 1 }, crowd(.1, .9, 9), { k: 'horse', x: .4, y: .88, s: 1.6, col: '#1a1008' }] } }
            }
        ]
    };
    // the training campaign comes first in the list
    const old = window.CAMPAIGNS || {}, keep = Object.assign({}, old);
    Object.keys(old).forEach(k => delete old[k]);
    registerCampaign(C);
    Object.keys(keep).forEach(k => { old[k] = keep[k]; });
})();
