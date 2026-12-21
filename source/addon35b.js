// v41.0 — hand-shaped maps for the Columbus campaign (Hispaniola, 1492–1495)
(function () {
    const X = window.MAPX33; if (!X) return; const L = X.layouts;
    const J = { pal: 'jungle', rock: 'mossy' };
    const surf = (fy, s) => 0.014 * Math.sin(fy * 13 + s) + 0.01 * Math.sin(fy * 31 + s * 2);

    // ---- 1. Landfall: a bay on the west, a sandy beach, jungle and hills inland, the cacique's village in the north-east
    L.col_landfall = {
        params: Object.assign({ label: 'Hispaniola — the landing (1492)', wood: 1.4, deer: 0.5 }, J),
        spawn: { player: [.30, .60], bot_1: [.80, .26] },
        paint(g) {
            const coast = fy => 0.20 + surf(fy, 1) + 0.05 * Math.exp(-Math.pow((fy - 0.6) / 0.16, 2)) * -1 + 0.06 * Math.exp(-Math.pow((fy - 0.12) / 0.1, 2));
            g.where((fx, fy) => fx < coast(fy), 'water');
            g.blob(.1, .62, 7, 14, 'water');                    // the bay the three ships lie in
            g.shore(2, 'sand');
            g.edgeWalls({ n: 4, e: 5, s: 5 }, 'cliff', [['s', .5, .12], ['e', .3, .1], ['n', .6, .1]]);
            g.band([[.2, .30], [.35, .27], [.55, .33], [.66, .5], [.62, .78], [.7, .96]], 2.2, 'water', { wob: .6 });   // a river from the hills to the bay
            g.ford(.52, .31, 4, 4); g.ford(.64, .6, 4, 4);
            g.hill(.80, .26, 12, .8); g.hill(.9, .5, 9, .6); g.hill(.55, .12, 9, .5); g.hill(.45, .84, 10, .5);
            g.band([[.31, .6], [.45, .5], [.6, .4], [.72, .3]], 2.4, 'dirt', { wob: .5 });
        },
        forests: [[.42, .70, 16], [.55, .60, 14], [.4, .35, 14], [.72, .62, 14], [.6, .2, 12]]
    };

    // ---- 2. The road to the cacique: along the north coast to Guacanagarí's village, a raiders' hill to the south-east
    L.col_cacique = {
        params: Object.assign({ label: 'Hispaniola — the north coast (1492)', wood: 1.3, deer: 0.6 }, J),
        spawn: { player: [.13, .64], bot_1: [.84, .40], bot_2: [.55, .84] },
        paint(g) {
            const coast = fy => 0.09 + surf(fy, 3) + 0.09 * Math.exp(-Math.pow((fy - 0.7) / 0.22, 2));
            g.where((fx, fy) => fx < coast(fy), 'water'); g.where((fx, fy) => fy > 0.94 + surf(fx, 5), 'water');
            g.shore(2, 'sand');
            g.edgeWalls({ n: 5, e: 4, s: 3 }, 'cliff', [['n', .42, .12], ['e', .4, .12]]);
            g.band([[.46, .1], [.47, .3], [.5, .5], [.44, .7], [.46, .93]], 2.4, 'water', { wob: .7 });
            g.ford(.47, .35, 4, 4); g.ford(.49, .56, 4, 4);
            g.blob(.3, .3, 4, 3, 'cliff'); g.blob(.66, .62, 4, 3, 'cliff');
            g.hill(.55, .84, 11, .8); g.hill(.84, .40, 9, .5); g.hill(.28, .82, 10, .5); g.hill(.7, .2, 9, .55);
            g.band([[.14, .64], [.3, .55], [.47, .52], [.64, .46], [.84, .41]], 2.4, 'dirt', { wob: .5 });
        },
        forests: [[.3, .74, 14], [.58, .3, 14], [.66, .72, 12], [.8, .6, 12], [.24, .4, 12]]
    };

    // ---- 3. Into the Cibao: a mountain valley; the coast and La Isabela far in the south-west, the gold country in the north-east
    L.col_cibao = {
        params: Object.assign({ label: 'Hispaniola — the Cibao mountains (1494)', wood: 1.2, deer: 0.5 }, J),
        spawn: { player: [.12, .87], bot_1: [.58, .30] },
        paint(g) {
            g.where((fx, fy) => fy > 0.95 + surf(fx, 2) || fx < 0.03, 'water'); g.shore(1, 'sand');
            g.edgeWalls({ n: 5, e: 5, w: 4, s: 3 }, 'cliff', [['e', .2, .1]]);
            // two long ridges with narrow passes make the road wind
            g.band([[.02, .66], [.2, .62], [.32, .7], [.48, .66], [.6, .74], [.78, .7], [.96, .78]], 4.6, 'cliff', { wob: 1.6, seed: 11 });
            g.band([[.04, .38], [.2, .42], [.36, .36], [.52, .46], [.7, .4], [.84, .48], [.98, .42]], 4.2, 'cliff', { wob: 1.6, seed: 17 });
            g.where((fx, fy) => Math.abs(fx - .26) < .02 && Math.abs(fy - .66) < .07, 'grass', { force: true });
            g.where((fx, fy) => Math.abs(fx - .66) < .02 && Math.abs(fy - .74) < .07, 'grass', { force: true });
            g.where((fx, fy) => Math.abs(fx - .12) < .02 && Math.abs(fy - .4) < .07, 'grass', { force: true });
            g.where((fx, fy) => Math.abs(fx - .58) < .02 && Math.abs(fy - .44) < .07, 'grass', { force: true });
            g.band([[.3, .22], [.5, .18], [.72, .22], [.88, .12]], 2.0, 'water', { wob: .6 });   // gold-bearing streams
            g.ford(.42, .2, 4, 4); g.ford(.78, .21, 4, 4);
            g.hill(.84, .14, 10, .7); g.hill(.58, .30, 9, .6); g.hill(.2, .52, 8, .5); g.hill(.5, .56, 8, .5); g.hill(.84, .6, 9, .5);
            g.band([[.12, .87], [.26, .7], [.3, .54], [.4, .4], [.58, .44], [.66, .3], [.84, .16]], 2.2, 'dirt', { wob: .5 });
        },
        forests: [[.4, .84, 14], [.2, .6, 12], [.8, .86, 12], [.3, .3, 12], [.7, .5, 12], [.9, .3, 10]]
    };

    // ---- 4. Santo Tomás: a timber fort on a hill in a valley, the besiegers' camp at the head of the valley
    L.col_santotomas = {
        params: Object.assign({ label: 'Hispaniola — Fort Santo Tomás (1494)', wood: 1.3, deer: 0.5 }, J),
        spawn: { player: [.46, .62], bot_1: [.80, .18], bot_2: [.16, .20] },
        paint(g) {
            g.edgeWalls({ n: 6, e: 5, w: 5, s: 5 }, 'cliff', [['s', .5, .14], ['n', .8, .1], ['n', .16, .1], ['e', .3, .1]]);
            g.band([[.02, .76], [.2, .72], [.38, .8], [.55, .74], [.74, .8], [.98, .72]], 2.4, 'water', { wob: .7 });
            g.ford(.3, .76, 4, 4); g.ford(.64, .77, 4, 4);
            g.blob(.26, .44, 3, 2.5, 'cliff'); g.blob(.68, .44, 3, 3, 'cliff');
            g.hill(.46, .62, 9, .95); g.hill(.8, .18, 10, .7); g.hill(.16, .2, 9, .6); g.hill(.14, .6, 8, .5); g.hill(.84, .62, 8, .5);
            g.band([[.46, .66], [.56, .5], [.7, .34], [.8, .2]], 2.2, 'dirt', { wob: .5 }); g.band([[.46, .6], [.34, .44], [.2, .26]], 2.2, 'dirt', { wob: .5 });
        },
        forests: [[.32, .9, 12], [.6, .9, 12], [.26, .32, 12], [.62, .26, 12], [.5, .4, 10], [.9, .45, 10]]
    };

    // ---- 5. The Vega Real: the great plain; a coast with a bay in the north, the Santo Cerro hill in the middle, the Taíno host in the south-east
    L.col_vegareal = {
        params: Object.assign({ label: 'Hispaniola — the Vega Real (1495)', wood: 0.9, deer: 1.2 }, J),
        spawn: { player: [.36, .16], bot_1: [.80, .80], bot_2: [.20, .46] },
        paint(g) {
            const coast = fx => 0.07 + 0.012 * Math.sin(fx * 14) + 0.07 * Math.exp(-Math.pow((fx - 0.28) / 0.17, 2));
            g.where((fx, fy) => fy < coast(fx), 'water'); g.shore(2, 'sand');
            g.edgeWalls({ e: 4, w: 4, s: 4 }, 'cliff', [['w', .46, .12], ['s', .8, .1]]);
            g.band([[.55, .14], [.5, .34], [.6, .52], [.52, .72], [.58, .94]], 2.5, 'water', { wob: .8 });
            g.ford(.52, .3, 4, 4); g.ford(.58, .56, 4, 4); g.ford(.55, .82, 4, 4);
            g.hill(.5, .5, 10, .9); g.hill(.8, .8, 10, .5); g.hill(.2, .46, 9, .5); g.hill(.85, .3, 9, .5); g.hill(.3, .8, 9, .5);
            g.blob(.72, .46, 3, 2.5, 'cliff'); g.blob(.38, .62, 3, 2.5, 'cliff');
            g.band([[.36, .16], [.44, .34], [.5, .5], [.66, .66], [.8, .8]], 2.6, 'dirt', { wob: .5 });
        },
        forests: [[.26, .34, 12], [.7, .22, 12], [.4, .88, 12], [.88, .56, 10], [.64, .4, 8]]
    };
})();
