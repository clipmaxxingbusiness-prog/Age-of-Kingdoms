import sys, os; sys.path.insert(0, '/home/claude/work/prev3d')
import bskin
P = lambda stone, stoned, plaster, timber, roof, roof2, thatch=None, woodl=None, woodd=None: {'#a39d90': stone, '#7d786d': stoned, '#eadfc6': plaster, '#5a3b22': timber, '#4a5c78': roof, '#3b4a63': roof2, **({'#c2a35a': thatch} if thatch else {}), **({'#8a5f33': woodl} if woodl else {}), **({'#5f4023': woodd} if woodd else {}), '#cfc9bb': stone, '#8d877a': stoned}
PRE = {
 'west': P('#b8b0a0', '#948c7c', '#eadfc6', '#5a3b22', '#a9472f', '#8d3a28', '#b5532f'),
 'brick': P('#a85a42', '#8a4632', '#eadfc6', '#3a2a1c', '#3d4452', '#2f3542'),
 'tudor': P('#a39d90', '#7d786d', '#f2ead6', '#33241a', '#5a6068', '#484e56', '#c2a35a'),
 'norse': P('#8d8a84', '#6d6a64', '#a8895a', '#3a2a1c', '#5a4630', '#46361f', '#a8934e', '#7a5230', '#5a3a20'),
 'byz': P('#d8c8a0', '#b8a880', '#efe4c8', '#5a3b22', '#b5532f', '#9a432a'),
 'islam': P('#d8c28e', '#b8a070', '#f0e6cc', '#6a4a2a', '#2a7a8a', '#1f6070', '#c8b070', '#a88a58'),
 'turk': P('#d8d0b8', '#b8b098', '#f4f0e0', '#5a3b22', '#7a8896', '#66747f'),
 'china': P('#9a9a96', '#7a7a76', '#b5372a', '#3a2218', '#2f4a4a', '#243a3a', '#c8b070'),
 'japan': P('#9a9a96', '#7a7a76', '#f0e8d4', '#2a1c14', '#3a3a42', '#2c2c34', '#a8a060'),
 'korea': P('#9a9a96', '#7a7a76', '#f0e8d4', '#2a3a5a', '#3a4a5a', '#2c3a4a', '#a8a060'),
 'india': P('#d89a6a', '#b87a50', '#e8d8b0', '#5a3b22', '#c8602a', '#a8502a'),
 'sea': P('#8a8a80', '#6a6a60', '#d8c898', '#5a3a20', '#b89850', '#98783a', '#c8a850', '#8a5a30', '#6a4020'),
 'steppe': P('#8a7a60', '#6a5a44', '#e8dcc0', '#5a3b22', '#8a6a40', '#6a4a2a', '#b89a60', '#8a6a40', '#6a4a2a'),
 'meso': P('#a8a090', '#8a8272', '#d8c8a0', '#5a3b22', '#b89850', '#987a38', '#b89850'),
 'andean': P('#b0a898', '#8e8678', '#d8c8a8', '#5a3b22', '#c8a860', '#a88a48', '#c8a860'),
 'roman': P('#d6cbb0', '#b3a78a', '#ead9b8', '#5a3b22', '#b5452e', '#963a28', '#b5532f'),
 'punic': P('#e2cfa4', '#bfa878', '#f2e8d0', '#5a3b22', '#8a3a98', '#6a2a78', '#b89a60'),
 'sahara': P('#d2a874', '#b0804a', '#d8b27c', '#6a4526', '#c8995e', '#a87a46', '#b89a50', '#8a5a2a', '#6a4526'),
 'classic': P('#e0d8c8', '#bcb4a4', '#f0e8d8', '#5a3b22', '#c06a40', '#a8583a'),
 'iber': P('#d8c8a0', '#b8a880', '#f4ead0', '#5a3b22', '#c0603a', '#a04a2a'),
 'slav': P('#8d877a', '#6d675a', '#a8895a', '#3a2a1c', '#6a4a2a', '#563a1e', '#a8934e', '#7a5230', '#5a3a20'),
 'celt': P('#8d8a84', '#6d6a64', '#c8b078', '#3a2a1c', '#a8934e', '#8a7a3e', '#b8a45a', '#7a5230', '#5a3a20'),
 'maya': P('#b0b0a0', '#8e8e80', '#e0d4b0', '#5a3b22', '#b89850', '#987a38', '#b89850'),
}
FAM = {'britons': 'tudor', 'saxons': 'tudor', 'celts': 'celt', 'byzantines': 'byz', 'armenians': 'byz', 'georgians': 'byz', 'bulgarians': 'byz', 'papal': 'iber',
 'aztecs': 'meso', 'mayans': 'maya', 'chinese': 'china', 'shu': 'china', 'wei': 'china', 'wu': 'china', 'koreans': 'korea', 'japanese': 'japan', 'jurchens': 'china', 'khitans': 'china',
 'turks': 'turk', 'mongols': 'steppe', 'huns': 'steppe', 'cumans': 'steppe', 'tatars': 'steppe', 'persians': 'islam', 'saracens': 'islam', 'berbers': 'islam', 'malians': 'islam', 'ethiopians': 'islam',
 'vikings': 'norse', 'danes': 'norse', 'varangians': 'norse', 'spanish': 'iber', 'portuguese': 'iber', 'catalans': 'iber', 'sicilians': 'iber', 'italians': 'classic',
 'romans': 'roman', 'athenians': 'classic', 'spartans': 'classic', 'syracusans': 'classic', 'carthaginians': 'punic', 'numidians': 'sahara',
 'teutons': 'brick', 'poles': 'brick', 'bohemians': 'brick', 'lithuanians': 'brick', 'magyars': 'slav', 'slavs': 'slav', 'burgundians': 'west',
 'indians': 'india', 'dravidians': 'india', 'bengalis': 'india', 'gurjaras': 'india', 'khmer': 'sea', 'malay': 'sea', 'burmese': 'sea', 'vietnamese': 'sea',
 'incas': 'andean', 'mapuche': 'andean', 'muisca': 'andean', 'tupi': 'sea', 'taino': 'sea'}
EAST = {'mongols', 'tatars', 'chinese', 'shu', 'wei', 'wu', 'koreans', 'japanese', 'jurchens', 'khitans', 'vietnamese', 'burmese', 'khmer', 'malay'}
FLAT = {'carthaginians', 'saracens', 'berbers', 'persians', 'numidians', 'malians', 'ethiopians', 'turks', 'indians', 'bengalis', 'gurjaras', 'dravidians', 'aztecs', 'mayans', 'incas'}
def style_patch(cid):
    import bld, bld_a, bld_b, civ_tc
    from bld import bx, PLASTER, TIMBER
    from r3d import hexc
    import numpy as np
    post = hexc('#b5372a') if cid in EAST else hexc('#8a6a40')
    def timber2(S, x0, y0, z0, w, h, d, plaster=None, beam=None, step=1.1, brace=True):
        bx(S, x0, y0, z0, w, h, d, plaster if plaster is not None else PLASTER)
        for x in np.arange(x0 + 0.15, x0 + w, step): bx(S, x - 0.06, y0, z0 + d, 0.12, h, 0.05, post)
        for z in np.arange(z0 + 0.15, z0 + d, step): bx(S, x0 - 0.05, y0, z - 0.06, 0.05, h, 0.12, post)
        bx(S, x0 - 0.02, y0 + h - 0.12, z0 + d, w + 0.04, 0.12, 0.06, post)
    def roof_east(S, cx, y0, cz, span, length, rh, col=None, ov=0.3, thick=0.13, ridge='z', gable=None, gcol2=None, rows=7):
        from bld import SLATE, SLATE2
        w, d = (span, length) if ridge == 'z' else (length, span)
        civ_tc.lroof(S, cx, y0, cz, w + 1.0, d + 1.0, rh * 1.1, col if col is not None else SLATE, SLATE2, 5, 1.3)
    def roof_flat(S, cx, y0, cz, span, length, rh, col=None, ov=0.3, thick=0.13, ridge='z', gable=None, gcol2=None, rows=7):
        from bld import STONE, STONED
        w, d = (span, length) if ridge == 'z' else (length, span)
        bx(S, cx - w / 2 - 0.2, y0, cz - d / 2 - 0.2, w + 0.4, 0.3, d + 0.4, STONED)
        for (a, b, c, e) in ((cx - w / 2 - 0.2, cz + d / 2 + 0.0, w + 0.4, 0.2), (cx - w / 2 - 0.2, cz - d / 2 - 0.2, w + 0.4, 0.2), (cx - w / 2 - 0.2, cz - d / 2 - 0.2, 0.2, d + 0.4), (cx + w / 2, cz - d / 2 - 0.2, 0.2, d + 0.4)): bx(S, a, y0 + 0.3, b, c, 0.35, e, STONE)
    if cid in EAST or cid in FLAT:
        for m in (bld, bld_a, bld_b):
            m.timber = timber2; m.roof = roof_east if cid in EAST else roof_flat
def build(cid):
    style_patch(cid)
    import civ_misc, looks
    bskin.install({**PRE[FAM[cid]], **civ_misc.pal_over(cid)})
    import bsheet, bld_b, bld_f
    T = os.environ.get('CIVTITLE', cid.upper()).replace('PAPAL STATES', 'PAPAL STATES').title().upper()
    os.environ['FORCE'] = '1'; os.system(f'rm -rf /tmp/bl_{cid}'); os.makedirs(f'/tmp/bl_{cid}', exist_ok=True)
    import builtins; os.environ['BLDIR'] = f'/tmp/bl_{cid}'
    sub = 'Same models, this civ\'s colours (final unique buildings come next). Preview only.'
    try:
        import civ_tc
        tc, ca = civ_tc.get(cid)
    except Exception as e:
        print('no civ_tc', e); tc, ca = None, None
    ec = list(bsheet.ECON); mi = list(bsheet.MIL)
    if cid in looks.GR: import civ_tc as _ct; civ_misc.patch_banners(looks.LOOK[cid].get('dev') or 'disc')
    CPS = dict(chinese=dict(tw=2, keep=3), shu=dict(tw=3, keep=4), wei=dict(tw=2, keep=5), wu=dict(tw=3, keep=3), jurchens=dict(tw=1, keep=2), khitans=dict(tw=2, keep=4), koreans=dict(tw=1, keep=3), vietnamese=dict(tw=2, keep=2))
    civ_tc.CP.clear(); civ_tc.CP.update(CPS.get(cid, {}))
    if cid in civ_misc.HOUSE: ec[0] = ('House', 'houses 5 population', civ_misc.HOUSE[cid], 62, 'grass')
    if cid in civ_misc.MONA: mi[5] = ('Monastery', 'religion', civ_misc.MONA[cid], mi[5][3], 'grass')
    if tc: mi[0] = ('Town Center', 'unique shape: ' + civ_tc.family(cid), tc, 44, 'grass')
    if ca:
        def ca2(ca=ca):
            S = ca()
            if cid in civ_misc.DEC: S.k = getattr(S, 'k', 1.0) * 0.88; civ_misc.DEC[cid](S)
            return S
        mi[8] = ('Castle', 'unique shape: ' + civ_tc.family(cid), ca2, 36, 'grass')
    import civs as _cv
    if cid in _cv.LACK_CAV: mi = [x for x in mi if x[0] != 'Stable']
    bsheet.sheet(T + ' BUILDINGS (1 of 2): economy and walls', sub, ec, f'/tmp/civout/{cid}_b1.png')
    bsheet.sheet(T + ' BUILDINGS (2 of 2): military and civic', sub, mi, f'/tmp/civout/{cid}_b2.png')
if __name__ == '__main__': build(sys.argv[1])
