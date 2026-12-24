// 0.4.14 — stage plans for the story campaigns (uses addon63a DEEP63).
(function () {
    if (!window.DEEP63) return;
    const D = window.DEEP63;
    const ch = (title, text, a, b) => ({ title, text, a, b });
    // ------------------------------------------------------------------ Columbus
    const colLevy = [['spearman', 6], ['crossbowman', 6], ['scout', 3]];
    D('columbus', {
        0: { k: .9, kmul: 1.4, levy: colLevy, stages: [['camp', 'Burn the war-camps on the shore', { n: 3, t0: .35, t1: .6 }], ['hold', 'Hold the beachhead while the boats unload', { where: 'ptc', secs: 120 }], ['boss', 'Face the war-chief who rallies the island', { name: 'Caonabo, lord of the Cibao' }]] },
        1: { k: .9, levy: colLevy, stages: [['forts', 'Clear the raiders\' stockades on the road', { n: 3 }], ['survive', 'Defend the cacique\'s village from the night raid', { secs: 120 }], ['boss', 'Cut down the raider chief', { name: 'Behechio\'s war-captain' }]] },
        2: { k: 1, levy: colLevy, stages: [['forts', 'Cut through the mountain stockades', { n: 4 }], ['relief', 'Beat the war-bands of the Cibao'], ['hold', 'Hold the pass while the road is cleared', { t: .5, secs: 150 }], ['boss', 'Break the chief of the high valleys', { name: 'Caonabo' }]] },
        3: { k: 1.1, kmul: 1.5, levy: colLevy, pressure: { t0: 200, gap: 120, n: 6 }, stages: [['relief', 'Beat the first assault on the fort'], ['hold', 'Hold Santo Tomás against the siege', { where: 'ptc', secs: 180 }], ['camp', 'Sortie: burn the besiegers\' camps', { n: 3, t0: .5, t1: .7 }], ['boss', 'Kill the war-chief who leads the siege', { name: 'Caonabo' }]] },
        4: { k: 1.3, levy: colLevy, stages: [['forts', 'Break the stockades guarding the plain', { n: 4 }], ['relief', 'Crush the great army of the Vega Real'], ['hold', 'Hold the plain until the horsemen can charge', { t: .5, secs: 150 }]] }
    });
    // ------------------------------------------------------------------ Catalan Company
    const catLevy = [['almogavar', 8], ['crossbowman', 6], ['knight', 3]];
    D('catalan', {
        0: { k: 1, levy: catLevy, stages: [['forts', 'Break the Angevin picket posts', { n: 3 }], ['relief', 'Beat the Angevin sally'], ['ring', 'Storm Messina\'s gate defences', { castle: false }], ['boss', 'Defeat the captain of the garrison', { name: 'Charles of Valois\' marshal' }]] },
        1: { k: 1.1, bump: false, boostAlly: 3, levy: catLevy, stages: [['forts', 'Break the Turkish siege lines', { n: 4 }], ['relief', 'Smash the Turkish relief army'], ['camp', 'Burn the siege camps', { n: 3, t0: .4, t1: .6 }], ['ring', 'Storm the emir\'s fortified camp']] },
        2: { k: 1.2, levy: catLevy, stages: [['forts', 'Take the mountain forts', { n: 4 }], ['camp', 'Burn the supply camps', { n: 3, t0: .4, t1: .65 }], ['hold', 'Hold the pass against the counter-attack', { t: .5, secs: 150 }], ['ring', 'Break the Iron Gates']] },
        3: { k: 1, levy: catLevy, stages: [['survive', 'Survive the Alans\' treachery', { secs: 150 }], ['relief', 'Cut your way out of the camp'], ['boss', 'Kill the Alan chief who took Roger\'s life', { name: 'Girgon of the Alans' }]] },
        4: { k: 1.3, kmul: 1.6, levy: catLevy, pressure: { t0: 240, gap: 140, n: 6 }, stages: [['hold', 'Hold Gallipoli against the imperial landing', { where: 'ptc', secs: 180 }], ['relief', 'Beat the Byzantine field army'], ['camp', 'Raze the Genoese siege camp', { n: 3, t0: .45, t1: .65 }], ['ring', 'Break the walls of the enemy stronghold']] },
        5: { k: 1.4, kmul: 1.6, levy: catLevy, stages: [['forts', 'Break the border forts', { n: 5 }], ['camp', 'Burn the imperial barracks and stables', { n: 4, t0: .4, t1: .7 }], ['relief', 'Crush the Byzantine army that marches out'], ['ring', 'Storm the fortified city']] },
        6: { k: 1.7, kmul: 1.6, levy: catLevy, stages: [['forts', 'Break the Frankish outposts on the dykes', { n: 4 }], ['hold', 'Hold the causeway while the marsh is crossed', { t: .45, secs: 150 }], ['relief', 'Beat the Duke\'s heavy cavalry'], ['ring', 'Storm the ducal keep'], ['boss', 'Defeat the Duke of Athens', { name: 'Walter of Brienne', type: 'paladin' }]] }
    });
    // ------------------------------------------------------------------ Mindaugas
    const minLevy = [['spearman', 8], ['archer', 6], ['knight', 4]];
    D('mindaugas', {
        0: { k: 1, levy: minLevy, stages: [['forts', 'Break the Order\'s picket line', { n: 3 }], ['relief', 'Beat the knights in the open'], ['camp', 'Burn the Livonian camps', { n: 3, t0: .45, t1: .7 }], ['boss', 'Meet the Master of the Sword Brethren', { name: 'Master Volkwin' }]] },
        1: { k: 1.2, kmul: 1.6, levy: minLevy, pressure: { t0: 200, gap: 120, n: 6 }, stages: [['survive', 'Hold your lands against the coalition', { secs: 180 }], ['forts', 'Break the coalition\'s forward forts', { n: 4 }], ['relief', 'Beat the allied relief host'], ['ring', 'Storm the Order\'s castle']] },
        2: { k: 1.1, levy: minLevy, stages: [['forts', 'Break the ambush posts on the king\'s road', { n: 4 }], ['hold', 'Hold the crossing for the royal baggage', { t: .5, secs: 150 }], ['relief', 'Beat the rebel army'], ['boss', 'Defeat the rebel prince', { name: 'Tautvilas', type: 'knight' }]] },
        3: { k: 1.4, kmul: 1.6, levy: minLevy, stages: [['hold', 'Hold the line at Durbe', { where: 'ptc', secs: 180 }], ['relief', 'Beat the Order\'s second line'], ['camp', 'Burn the Order\'s baggage camp', { n: 3, t0: .45, t1: .65 }]] },
        4: { k: 1.4, levy: minLevy, stages: [['forts', 'Break the border forts', { n: 4 }], ['camp', 'Burn the Bryansk supply camps', { n: 3, t0: .4, t1: .65 }], ['relief', 'Beat the Russian princes\' armies'], ['ring', 'Storm Bryansk']] }
    });
    // ------------------------------------------------------------------ Hauteville
    const hauLevy = [['knight', 4], ['spearman', 6], ['archer', 4]];
    D('hauteville', {
        0: { k: 1, levy: hauLevy, stages: [['forts', 'Break the Byzantine picket posts', { n: 3 }], ['relief', 'Beat the Catepan\'s army'], ['ring', 'Storm the fortress']] },
        1: { k: 1.2, kmul: 1.5, levy: hauLevy, stages: [['hold', 'Hold the field against the papal host', { where: 'ptc', secs: 150 }], ['relief', 'Beat the Swabian infantry'], ['boss', 'Cut down the papal commander', { name: 'Gerard of Lotharingia', type: 'teutonic_knight' }]] },
        2: { k: 1, levy: hauLevy, stages: [['forts', 'Clear the Saracen look-outs', { n: 3 }], ['hold', 'Hold the ridge against the emir\'s charge', { t: .5, secs: 140 }], ['relief', 'Beat the emir\'s army'], ['ring', 'Storm the emir\'s fortified camp', { castle: false }]] },
        3: { k: 1.3, levy: hauLevy, stages: [['survive', 'Withstand the sorties from Bari', { secs: 180 }], ['forts', 'Break the siege-lines of the city', { n: 3 }], ['ring', 'Storm the city\'s defences'], ['boss', 'Capture the Catepan', { name: 'Catepan Mabrica' }]] },
        4: { k: 1.5, kmul: 1.6, levy: hauLevy, stages: [['hold', 'Hold the beachhead against the Emperor\'s army', { where: 'ptc', secs: 170 }], ['forts', 'Break the outer forts', { n: 4 }], ['relief', 'Beat the Varangian Guard'], ['ring', 'Storm Dyrrhachium']] },
        5: { k: 1.6, kmul: 1.6, levy: hauLevy, stages: [['forts', 'Break the papal outposts', { n: 4 }], ['relief', 'Beat the Pope\'s army'], ['camp', 'Burn the papal camps', { n: 3, t0: .45, t1: .7 }], ['ring', 'Storm the papal fortress']] }
    });
    // ------------------------------------------------------------------ Nevsky
    const nevLevy = [['spearman', 8], ['archer', 8], ['knight', 4]];
    D('nevsky', {
        0: { k: 1, levy: nevLevy, stages: [['camp', 'Burn the Swedish landing camps', { n: 3, t0: .4, t1: .65 }], ['hold', 'Hold the banks of the Izhora', { where: 'ptc', secs: 140 }], ['boss', 'Face the Swedish commander', { name: 'Birger Magnusson', type: 'huskarl' }]] },
        1: { k: 1.2, levy: nevLevy, stages: [['forts', 'Break the Order\'s outer forts', { n: 4 }], ['relief', 'Beat the knights who ride out'], ['ring', 'Storm Koporye']] },
        2: { k: 1.4, kmul: 1.6, levy: nevLevy, stages: [['forts', 'Break the Order\'s forts around Pskov', { n: 4 }], ['relief', 'Beat the Order\'s army'], ['camp', 'Burn the Order\'s camps', { n: 3, t0: .45, t1: .7 }], ['ring', 'Retake Pskov'], ['boss', 'Capture the Order\'s bailiff', { name: 'Vogt Hermann', type: 'teutonic_knight' }]] },
        3: { k: 1.5, kmul: 1.5, levy: nevLevy, stages: [['forts', 'Break the Order\'s advance guard', { n: 3 }], ['hold', 'Hold the shore until the knights are on the ice', { where: 'ptc', secs: 120 }], ['relief', 'Break the knights\' wedge', { mixk: 'elite', mul: 1.2 }], ['boss', 'Defeat the Master of the Order', { name: 'Hermann of Dorpat', type: 'teutonic_knight' }]] }
    });
    // ------------------------------------------------------------------ Canossa
    const canLevy = [['knight', 4], ['spearman', 8], ['archer', 6]];
    D('canossa', {
        0: { k: 1, levy: canLevy, stages: [['forts', 'Cut through the Saxon pickets', { n: 3 }], ['hold', 'Hold the road until your loyal vassals arrive', { t: .45, secs: 120 }], ['relief', 'Break the Saxon pursuit']] },
        1: { k: 1.2, levy: canLevy, stages: [['forts', 'Break the Saxon outposts', { n: 3 }], ['relief', 'Beat the Saxon host'], ['camp', 'Burn the Saxon camp', { n: 3, t0: .45, t1: .65 }], ['ring', 'Storm the Saxon stronghold']] },
        2: { k: 1.2, levy: canLevy, stages: [['forts', 'Slip through the Alpine passes', { n: 3 }], ['survive', 'Survive the snows and the ambushes', { secs: 150 }], ['boss', 'Break the margrave who blocks the road', { name: 'Margrave Ekbert' }]] },
        3: { k: 1.4, kmul: 1.6, levy: canLevy, stages: [['forts', 'Break the Saxon forts', { n: 4 }], ['hold', 'Hold the Elster crossing', { t: .5, secs: 150 }], ['relief', 'Beat the anti-king\'s army']] },
        4: { k: 1.4, tmul: 1.8, levy: canLevy, stages: [['forts', 'Break the Roman outer posts', { n: 3 }], ['relief', 'Beat the Roman militia'], ['ring', 'Storm the city walls', { castle: false }]] }
    });
    // ------------------------------------------------------------------ Mohi 1241
    const mohLevy = [['knight', 6], ['archer', 8], ['spearman', 6]];
    D('mohi', {
        0: { k: 1, levy: mohLevy, extend: 1.3, stages: [['relief', 'Break the Mongol vanguard'], ['hold', 'Hold the pass against Batu\'s advance', { where: 'ptc', secs: 200 }], ['camp', 'Raze their forward camp', { n: 3, t0: .45, t1: .65 }]] },
        1: { k: 1.3, extend: 1.3, levy: mohLevy, stages: [['hold', 'Hold the bridge on the Sajó', { where: 'ptc', secs: 180 }], ['relief', 'Beat the Mongol crossing at the ford'], ['camp', 'Burn the Mongol camps', { n: 3, t0: .45, t1: .65 }], ['boss', 'Meet the Mongol vanguard commander', { name: 'Bochek', type: 'mangudai' }]] },
        2: { k: 1.2, levy: mohLevy, stages: [['forts', 'Break the Mongol picket ring', { n: 3 }], ['survive', 'Survive the running fight through the gap', { secs: 150 }], ['hold', 'Hold the ford for the king', { t: .5, secs: 110 }]] },
        3: { k: 1.5, extend: 1.3, levy: mohLevy, stages: [['hold', 'Hold the walls of Klis', { where: 'ptc', secs: 200 }], ['relief', 'Beat the assault on the gate'], ['camp', 'Sortie: burn their siege engines', { n: 3, t0: .45, t1: .65 }], ['boss', 'Kill the Mongol commander', { name: 'Kadan', type: 'keshik' }]] }
    });
    // ------------------------------------------------------------------ Jalal ad-Din
    const jalLevy = [['cavalry_archer', 6], ['spearman', 6], ['archer', 6], ['knight', 3]];
    D('jalal', {
        0: { k: 1.3, levy: jalLevy, stages: [['forts', 'Break the Mongol picket line', { n: 3 }], ['relief', 'Beat the Mongol army in the field'], ['ring', 'Storm the Mongol camp'], ['boss', 'Defeat the Mongol general', { name: 'Shigi Qutuqu', type: 'keshik' }]] },
        1: { k: 1.4, levy: jalLevy, stages: [['forts', 'Break the Mongol cordon', { n: 3 }], ['survive', 'Hold the river-bank until the boats are ready', { secs: 150 }]] },
        2: { k: 1.4, kmul: 1.6, levy: jalLevy, stages: [['forts', 'Take the gorge forts', { n: 4 }], ['relief', 'Beat the Georgian and Armenian army'], ['camp', 'Burn the allied camps', { n: 3, t0: .45, t1: .65 }], ['ring', 'Storm the fortress of Garni']] },
        3: { k: 1.5, levy: jalLevy, stages: [['forts', 'Break the siege-lines around Ahlat', { n: 3 }], ['hold', 'Hold the shore against the relief fleet', { t: .5, secs: 150 }], ['relief', 'Beat the Ayyubid relief army'], ['ring', 'Storm Ahlat']] },
        4: { k: 1.7, kmul: 1.6, extend: 1.3, levy: jalLevy, pressure: { t0: 220, gap: 130, n: 6 }, stages: [['hold', 'Hold the field at Yassıçemen', { where: 'ptc', secs: 200 }], ['relief', 'Beat the Sultan\'s main army'], ['camp', 'Break the Seljuk camp', { n: 3, t0: .45, t1: .65 }], ['boss', 'Face the Seljuk Sultan\'s champion', { name: 'Emir Ayaz', type: 'sipahi' }]] }
    });
    // ------------------------------------------------------------------ Mongol invasions of Japan
    const jpLevy = [['samurai', 6], ['archer', 6], ['spearman', 6]];
    D('japan', {
        0: { k: 1, levy: jpLevy, stages: [['camp', 'Burn the landing camps on the beach', { n: 3, t0: .4, t1: .65 }], ['hold', 'Hold the beach at Komoda', { where: 'ptc', secs: 150 }], ['boss', 'Cut down the Korean general', { name: 'Kim Bang-gyeong', type: 'white_feather_guard' }]] },
        1: { k: 1.3, kmul: 1.6, extend: 1.3, levy: jpLevy, stages: [['hold', 'Hold the bay against the first landing', { where: 'ptc', secs: 170 }], ['relief', 'Beat the Mongol army on the shore'], ['camp', 'Burn the Mongol camps', { n: 3, t0: .45, t1: .65 }]] },
        2: { k: 1.4, levy: jpLevy, stages: [['hold', 'Hold the stone wall against the landing', { where: 'ptc', secs: 170 }], ['forts', 'Take the Mongol beachhead posts', { n: 3 }], ['relief', 'Beat the Korean and Mongol army'], ['ring', 'Storm the beachhead fortress']] },
        3: { k: 1.7, kmul: 1.6, extend: 1.3, levy: jpLevy, stages: [['hold', 'Hold the island coast', { where: 'ptc', secs: 200 }], ['relief', 'Beat the army that landed on Takashima'], ['survive', 'Survive until the kamikaze strikes', { secs: 150 }], ['boss', 'Kill the Mongol admiral', { name: 'Hong Dagu', type: 'keshik' }]] }
    });
    // ------------------------------------------------------------------ Yi Seong-gye
    const yiLevy = [['spearman', 6], ['archer', 8], ['scout', 4]];
    D('yi', {
        0: { k: 1, levy: yiLevy, stages: [['forts', 'Break the rebel outposts on the road', { n: 4 }], ['relief', 'Beat the Red Turban horde'], ['ring', 'Storm Gaegyeong\'s walls', { castle: false }]] },
        1: { k: 1.3, kmul: 1.6, levy: yiLevy, stages: [['forts', 'Break the Mongol forts on the heights', { n: 4 }], ['hold', 'Hold the heights against the counter-attack', { t: .5, secs: 150 }], ['relief', 'Beat Naghachu\'s army']] },
        2: { k: 1.5, levy: yiLevy, stages: [['forts', 'Take the pirates\' hill-forts', { n: 4 }], ['hold', 'Hold the valley mouth', { t: .5, secs: 150 }], ['relief', 'Beat the pirate fleet\'s landing party'], ['ring', 'Storm the pirates\' stronghold']] },
        3: { k: 1.6, levy: yiLevy, stages: [['forts', 'Break the Goryeo pickets', { n: 4 }], ['hold', 'Hold the crossing against the loyalists', { t: .5, secs: 150 }], ['relief', 'Beat the king\'s guard'], ['ring', 'Storm the capital\'s gate', { castle: false }]] }
    });
})();
