# per-civ parameters for Barracks (b), Archery Range (a), Stable (s)
G = {}
def C(cid, b, a, s=None): G[cid] = (b, a, s)
RT = '#b5532f'; DK = '#4a5c78'
# ---------------- Western Europe
C('britons', dict(wall='timber', roof='gable', porch='arch', tower='round', dev='lion', c1='#b5372a', c2='#e8e0c8', props=('rack','dummy','barrel')),
             dict(shape='shed', roof='gable', target='round', props=('hay','rack','barrel')),
             dict(shape='barn', roof='gable', bc='#9a9488', tower='none'))
C('saxons', dict(wall='log', roof='thatch', porch='door', w=7.0, d=3.4, wh=2.3, bh=0, gable='antlers', dev='disc', c1='#c8a830', c2='#4a3a2a', props=('rack','dummy','hay'), shx=(-2.6,-1.6,1.6,2.6)),
            dict(shape='shed', roof='thatch', awall='log', rc='#c2a35a', target='straw', nt=4, props=('hay','barrel','rack')),
            dict(shape='barn', wall='log', roof='thatch', bh=0.0, wh=2.4, loft=False))
C('burgundians', dict(wall='brick', roof='hip', rc='#8a3a2a', rh=2.0, porch='gate', tower='belfry', dev='saltire', c1='#a82a2e', c2='#e8d890', props=('rack','banner','barrel'), tx=-2.6),
                 dict(shape='shed', roof='hip', rc='#8a3a2a', awall='brick', target='round', props=('rack','banner','hay')),
                 dict(shape='barn', wall='brick', roof='hip', rc='#8a3a2a', bc='#8a8478', tower='belfry'))
C('goths', dict(wall='stone', roof='thatch', wc='#9a9488', rc='#a8884a', porch='door', w=6.6, d=3.6, wh=2.3, gable='antlers', dev='chevron', c1='#4a6a3a', c2='#e0d8b8', props=('rack','dummy','brazier')),
           dict(shape='wall', wc='#8a8478', tower='square', target='straw', props=('hay','rack','brazier')),
           dict(shape='barn', wall='stone', roof='thatch', wh=2.2, bh=0.0, loft=False))
C('franks', dict(wall='plaster', roof='gable', rc='#3a4a6a', porch='arch', tower='square', dev='fleur', c1='#2c5ca6', c2='#e8c840', props=('rack','banner','barrel'), rh=1.9),
            dict(shape='shed', roof='gable', rc='#3a4a6a', target='round', props=('banner','rack','hay')),
            dict(shape='barn', roof='gable', rc='#3a4a6a', tower='square'))
C('teutons', dict(wall='brick', wc='#b8b0a0', roof='hip', rc='#6a2a22', rh=2.2, porch='gate', tower='belfry', tower2=True, dev='cross', c1='#222222', c2='#f0f0e8', props=('rack','dummy','barrel'), w=6.4, d=3.8),
             dict(shape='wall', wc='#b8b0a0', tower='belfry', target='round', props=('rack','barrel','hay'), nt=4),
             dict(shape='barn', wall='brick', wc='#b8b0a0', roof='hip', rc='#6a2a22', bc='#8a8478'))
C('lithuanians', dict(wall='log', roof='thatch', wc='#6a4a2c', porch='door', w=6.6, d=3.8, wh=2.3, tower='watch', th=3.6, dev='bend', c1='#a82a2e', c2='#e8e0c8', props=('rack','dummy','brazier'), tx=-2.4),
                 dict(shape='open', w=6.4, tc='#c8b890', target='round', nt=4, props=('hay','rack','brazier')),
                 dict(shape='hut', rc='#c2a35a', hc='#6a4a2a', w=5.6))
C('poles', dict(wall='brick', roof='gable', rc='#b5532f', gc='#f0e8d0', porch='arch', tower='square', dev='eagle', c1='#c8302a', c2='#f0f0f0', props=('rack','banner','drum'), rh=1.9, wc='#c8a08a'),
           dict(shape='shed', roof='gable', rc='#b5532f', awall='brick', target='round', nt=4, props=('rack','banner','hay')),
           dict(shape='barn', wall='brick', roof='gable', rc='#b5532f', tower='none'))
C('bohemians', dict(wall='plaster', roof='hip', rc='#a8442e', rh=2.0, porch='arch', tower='round', tower2=True, th=3.4, dev='lion', c1='#f0f0f0', c2='#c8302a', props=('rack','dummy','barrel'), wc='#f0e4c8'),
               dict(shape='shed', roof='hip', rc='#a8442e', target='round', props=('rack','hay','barrel')),
               dict(shape='barn', roof='hip', rc='#a8442e', tower='round'))
C('magyars', dict(wall='log', roof='thatch', wc='#8a6238', porch='door', w=7.0, d=3.4, wh=2.3, bh=0, gable='antlers', dev='stripes', c1='#a82a2e', c2='#e8e0c8', props=('rack','banner','hay'), shx=(-2.7,-1.7,1.7,2.7)),
              dict(shape='open', w=6.8, tc='#d8c8a0', target='straw', nt=4, props=('rack','hay','banner')),
              dict(shape='tent', tc='#d8c8a0', tc2='#a82a2e', c1='#a82a2e', dev='stripes'))
C('slavs', dict(wall='log', roof='thatch', wc='#9a6a3a', porch='door', w=6.2, d=4.0, wh=2.3, bh=0, tower='onion', rc='#2a7a5a', th=2.6, dev='disc', c1='#c8302a', c2='#e8d890', props=('rack','dummy','barrel')),
            dict(shape='shed', roof='thatch', awall='log', target='bird', nt=3, props=('hay','rack','barrel')),
            dict(shape='barn', wall='log', roof='thatch', bh=0, wh=1.8, loft=False, tower='none'))
C('italians', dict(wall='plaster', wc='#f0d8b0', roof='hip', rc='#b5532f', rh=1.2, porch='arcade', tower='square', rcx=0, dev='cross', c1='#c8302a', c2='#f0f0f0', props=('rack','banner','barrel'), px=0.0, w=6.6),
              dict(shape='pavilion', roof='hip', rc='#b5532f', cols=True, marble=True, target='round', props=('rack','banner','hay')),
              dict(shape='arcade', wc='#e0d0a8', roof='flat', rc='#c8b890', tower='square'))
C('papal', dict(wall='marble', roof='dome', rc='#c8a830', rh=1.8, porch='columns', marble=True, tower='belfry', rc2=None, gable='cross', dev='saltire', c1='#e8c840', c2='#f0f0f0', props=('rack','banner','brazier'), w=5.8, d=4.2),
           dict(shape='pavilion', roof='gable', rc='#c8a830', cols=True, marble=True, target='round', props=('banner','rack','brazier')),
           dict(shape='barn', wall='marble', roof='hip', rc='#a8442e', bc='#d8d0b8', tower='belfry'))
C('spanish', dict(wall='plaster', wc='#f4ecd8', roof='hip', rc='#c06a3a', rh=1.0, porch='arcade', tower='belfry', dev='quarter', c1='#b5372a', c2='#e8c830', props=('rack','dummy','barrel'), w=6.6, d=3.8),
             dict(shape='wall', wc='#e0d0a8', tower='belfry', target='round', props=('rack','hay','barrel')),
             dict(shape='court', wall='plaster', wc='#f4ecd8', roof='gable', rc='#c06a3a', tower='belfry', w=6.2, d=4.4))
C('portuguese', dict(wall='plaster', wc='#f6f0e0', roof='hip', rc='#b04a2a', rh=1.4, porch='arcade', tower='square', dev='cross', c1='#2a5aa6', c2='#f0f0f0', props=('rack','banner','crate'), w=6.2, bh=0.4),
                dict(shape='pavilion', roof='hip', rc='#b04a2a', pcol='#2a5aa6', target='round', props=('rack','banner','crate')),
                dict(shape='barn', wall='plaster', wc='#f6f0e0', roof='hip', rc='#b04a2a', tower='square'))
C('sicilians', dict(wall='stone', wc='#d6bd8a', roof='flat', rc='#d6bd8a', porch='arcade', tower='minaret', tower2=True, rcx=0, dev='chief', c1='#c8302a', c2='#e8c830', props=('rack','dummy','barrel'), w=6.2, wh=2.0, rh=1.0),
               dict(shape='wall', wc='#d6bd8a', tower='minaret', target='round', props=('hay','rack','barrel')),
               dict(shape='arcade', wc='#d6bd8a', roof='dome', rc='#c8a830'))
C('catalans', dict(wall='stone', wc='#c8b898', roof='gable', rc='#c8683a', rh=1.2, porch='gate', tower='square', dev='stripes', c1='#e8c830', c2='#c8302a', props=('rack','banner','barrel'), w=6.2, wh=2.0, bh=0.0, gc='#c8b898'),
              dict(shape='shed', roof='gable', rc='#c8683a', awall='plaster', target='round', props=('banner','rack','hay')),
              dict(shape='barn', wall='stone', wc='#c8b898', roof='gable', rc='#c8683a'))
# ---------------- Byzantine / Caucasus / Balkans
C('byzantines', dict(wall='marble', roof='dome', rc='#a8482e', rh=1.7, porch='arcade', marble=True, tower='none', dev='star', c1='#6a2a8a', c2='#e8c840', props=('rack','banner','brazier'), w=6.2, d=4.2, gable='cross'),
                dict(shape='pavilion', roof='dome', rc='#a8482e', cols=True, marble=True, target='round', props=('rack','banner','lantern')),
                dict(shape='arcade', wc='#f0ece0', roof='dome', rc='#a8482e'))
C('armenians', dict(wall='stone', wc='#c0866a', roof='cone', rc='#9a7a5a', rh=1.8, porch='gate', tower='none', dev='star', c1='#b5372a', c2='#e8a030', props=('rack','dummy','barrel'), w=5.2, d=4.4, pc='#a06a50'),
               dict(shape='wall', wc='#c0866a', tower='round', target='round', props=('hay','rack','barrel')),
               dict(shape='barn', wall='stone', wc='#c0866a', roof='hip', rc='#9a7a5a', bc='#a06a50'))
C('bulgarians', dict(wall='timber', wc='#f0e4c8', beam='#3a5a2a', roof='hip', rc='#a8442e', rh=2.0, porch='arch', tower='belfry', dev='lion', c1='#2a7a3a', c2='#e8e0c8', props=('rack','dummy','banner')),
                dict(shape='shed', roof='hip', rc='#a8442e', target='round', props=('hay','rack','banner')),
                dict(shape='barn', roof='hip', rc='#a8442e', beam='#3a5a2a', tower='none'))
C('georgians', dict(wall='stone', wc='#bdb4a0', roof='hip', rc='#8a4a32', rh=2.4, porch='gate', tower='square', th=4.2, tx=-2.4, dev='cross', c1='#c8302a', c2='#f0f0f0', props=('rack','banner','barrel'), w=5.8, d=3.8),
                dict(shape='wall', wc='#bdb4a0', tower='square', target='round', nt=4, props=('rack','banner','hay')),
                dict(shape='arcade', wc='#bdb4a0', roof='flat', rc='#bdb4a0', tower='square'))
# ---------------- Classical
C('romans', dict(wall='marble', wc='#ece0c8', roof='hip', rc='#b5532f', rh=0.6, porch='columns', marble=True, portico_cols=5, dev='star', c1='#a82a2e', c2='#e8d890', props=('rack','dummy','banner'), w=6.4, d=4.0, wh=1.8),
             dict(shape='pavilion', roof='hip', rc='#b5532f', cols=True, marble=True, target='round', props=('rack','banner','hay')),
             dict(shape='arcade', wc='#ece0c8', roof='flat', rc='#c8b890'))
C('athenians', dict(wall='marble', roof='gable', rc='#d8cdb0', gc='#f0ece0', rh=1.1, porch='columns', marble=True, portico_cols=6, dev='disc', c1='#2a5aa6', c2='#f0f0f0', props=('rack','dummy','barrel'), w=6.6, d=4.0, wh=1.9),
               dict(shape='pavilion', roof='gable', rc='#d8cdb0', cols=True, marble=True, target='round', props=('hay','rack','lantern'), gc='#f0ece0'),
               dict(shape='barn', wall='marble', roof='gable', rc='#d8cdb0', bc='#e8e0d0', gc='#f0ece0'))
C('spartans', dict(wall='stone', wc='#a49880', roof='gable', rc='#8a6a4a', rh=0.9, porch='door', tower='none', dev='chevron', c1='#a82a2e', c2='#c8a850', props=('rack','dummy','brazier'), w=5.6, d=3.8, wh=2.0, shx=(-2.2,-1.5,-0.8,1.5,2.2)),
              dict(shape='open', w=6.0, tc='#a49880', target='straw', nt=3, props=('rack','hay','brazier')),
              dict(shape='barn', wall='stone', wc='#a49880', roof='gable', rc='#8a6a4a', bc='#8a8070', wh=1.4, rh=1.0, loft=False))
C('syracusans', dict(wall='stone', wc='#d8c08a', roof='gable', rc='#c06a3a', gc='#e8d8b0', rh=1.1, porch='columns', portico_cols=4, tower='square', tx=-2.6, dev='star', c1='#2a5aa6', c2='#e8d890', props=('rack','dummy','barrel'), w=6.2, wh=1.9),
                 dict(shape='pavilion', roof='gable', rc='#c06a3a', cols=True, target='round', props=('rack','hay','barrel')),
                 dict(shape='barn', wall='stone', wc='#d8c08a', roof='gable', rc='#c06a3a', bc='#c8b078'))
C('carthaginians', dict(wall='stone', wc='#d0b088', roof='flat', rc='#d0b088', porch='gate', tower='round', tower2=True, th=3.2, dev='crescent', c1='#7a2a8a', c2='#e8c830', props=('rack','banner','barrel'), w=6.0, wh=2.2),
                   dict(shape='wall', wc='#d0b088', tower='round', target='round', nt=4, props=('hay','rack','banner'), c1='#7a2a8a'),
                   dict(shape='arcade', wc='#d0b088', roof='flat', rc='#d0b088', tower='round'))
# ---------------- Norse
C('vikings', dict(wall='log', wc='#6a4426', roof='thatch', rc='#8a6a3a', porch='door', w=7.6, d=3.4, wh=2.4, bh=0, gable='dragon', dev='disc', c1='#c8302a', c2='#e8d890', props=('rack','dummy','barrel'), shx=(-3.0,-2.2,-1.4,1.4,2.2,3.0)),
              dict(shape='shed', roof='thatch', awall='log', rc='#8a6a3a', target='round', nt=4, props=('hay','rack','banner')),
              dict(shape='barn', wall='log', wc='#6a4426', roof='thatch', rc='#8a6a3a', bh=0, wh=2.4, loft=False, gable='dragon'))
C('danes', dict(wall='timber', wc='#6a3a28', beam='#1f160e', roof='gable', rc='#2a2218', rh=2.0, porch='door', w=6.8, d=3.6, gable='dragon', dev='cross', c1='#c8302a', c2='#f0f0f0', props=('rack','dummy','barrel'), bc='#5a5a58', shx=(-2.6,-1.6,1.6,2.6)),
             dict(shape='shed', roof='gable', rc='#2a2218', awall='timber', wc='#6a3a28', target='round', props=('rack','hay','banner')),
             dict(shape='barn', wall='timber', wc='#6a3a28', beam='#1f160e', roof='gable', rc='#2a2218', gable='dragon'))
C('varangians', dict(wall='stone', wc='#8a8a88', roof='gable', rc='#3a4a5a', rh=1.7, porch='arch', tower='round', dev='quarter', c1='#c8302a', c2='#e8d890', props=('rack','dummy','banner'), w=6.4, shx=(-2.6,-1.8,1.8,2.6)),
                dict(shape='wall', wc='#8a8a88', tower='round', target='round', props=('rack','hay','banner')),
                dict(shape='barn', wall='stone', wc='#8a8a88', roof='gable', rc='#3a4a5a'))
# ---------------- Celt
C('celts', dict(shape='hut', hc='#9a9488', rc='#c2a35a', c1='#2a7a4a', huts=((0,0,2.5,1.5),(-3.4,1.7,1.3,1.0),(3.3,1.4,1.3,1.0))),
           dict(shape='open', w=6.2, tc='#c8b890', target='bird', nt=3, props=('hay','rack','banner'), c1='#2a7a4a', dev='checker'),
           dict(shape='round', rc='#c2a35a', hc='#9a9488'))
# ---------------- East Asia
C('chinese', dict(wall='plaster', wc='#f0e4c8', roof='lroof', rc='#3a4a5a', rh=1.4, curve=1.4, porch='gate', tower='pagoda', dev='disc', c1='#c8302a', c2='#e8c830', props=('drum','rack','banner'), plinth=True, pc='#b5372a'),
              dict(shape='pavilion', roof='lroof', rc='#3a4a5a', rh=1.3, target='gong', props=('rack','banner','lantern')),
              dict(shape='court', wall='plaster', wc='#f0e4c8', roof='lroof', rc='#3a4a5a', tower='pagoda'))
C('shu', dict(wall='plaster', wc='#b0402e', roof='lroof', rc='#2a6a4a', rh=1.5, curve=1.5, porch='gate', tower='pagoda', w=7.0, d=3.4, th=3.4, dev='star', c1='#2a7a4a', c2='#e8c830', props=('drum','rack','banner'), plinth=True, pc='#8a2a1e'),
         dict(shape='pavilion', roof='lroof', rc='#2a6a4a', pcol='#8a2a1e', target='round', props=('rack','banner','hay')),
         dict(shape='court', wall='plaster', wc='#b0402e', roof='lroof', rc='#2a6a4a', tower='pagoda'))
C('wei', dict(wall='stone', wc='#9a9a96', roof='lroof', rc='#2a3a6a', rh=1.3, curve=1.3, porch='gate', tower='watch', tower2=True, w=5.4, d=4.4, th=3.4, dev='fess', c1='#2a4a9a', c2='#e8e0c8', props=('drum','rack','banner'), plinth=True),
         dict(shape='wall', wc='#9a9a96', tower='square', rc='#2a3a6a', target='round', nt=4, props=('rack','banner','hay')),
         dict(shape='court', wall='stone', wc='#9a9a96', roof='lroof', rc='#2a3a6a', tower='square'))
C('wu', dict(wall='timber', wc='#f4ecd8', beam='#7a2a1e', roof='lroof', rc='#a8301e', rh=1.4, curve=1.6, porch='steps', stilt=True, tower='none', dev='sun', c1='#c8302a', c2='#e8c830', props=('drum','rack','banner'), w=5.8),
        dict(shape='platform', wc='#b0a898', rc='#a8301e', target='round', props=('rack','banner','hay')),
        dict(shape='court', wall='plaster', wc='#f4ecd8', roof='lroof', rc='#a8301e', pcol='#7a2a1e', tower='none'))
C('jurchens', dict(wall='log', wc='#5a3a22', roof='hip', rc='#6a6a60', rh=1.5, porch='door', tower='watch', th=3.4, dev='disc', c1='#2a5a8a', c2='#e8e0c8', props=('rack','dummy','brazier'), w=6.4, d=3.8, wh=2.3, bh=0),
                dict(shape='open', w=6.4, tc='#8a7a60', target='straw', nt=4, props=('rack','hay','brazier')),
                dict(shape='barn', wall='log', wc='#5a3a22', roof='hip', rc='#6a6a60', bh=0, wh=2.2, rh=1.4, loft=False))
C('khitans', dict(shape='tent', tc='#e8dcc0', tc2='#2a5a8a', c1='#2a5a8a', tents=((0,0,2.4,2.2),(-3.4,1.4,1.3,1.4),(3.4,1.6,1.4,1.5))),
             dict(shape='open', w=6.0, tc='#e8dcc0', target='straw', nt=3, props=('rack','hay','banner'), c1='#2a5a8a'),
             dict(shape='tent', tc='#e8dcc0', tc2='#2a5a8a', c1='#2a5a8a'))
C('japanese', dict(wall='plaster', wc='#f6f0e2', beam='#2a2018', roof='lroof', rc='#3a3a42', rh=1.1, curve=1.2, porch='steps', plinth=True, tower='none', dev='sun', c1='#c8302a', c2='#f0f0f0', props=('rack','banner','dummy'), w=6.4, d=4.0, wh=1.5, bh=0.0, tips=False),
               dict(shape='pavilion', roof='lroof', rc='#3a3a42', rh=1.0, pcol='#2a2018', target='straw', nt=3, props=('rack','banner','lantern')),
               dict(shape='court', wall='plaster', wc='#f6f0e2', roof='lroof', rc='#3a3a42', tower='none'))
C('koreans', dict(wall='plaster', wc='#f0e8d0', roof='lroof', rc='#3a6a5a', rc2='#5a8a6a', rh=1.3, curve=1.3, porch='gate', plinth=True, tower='chhatri', dev='crescent', c1='#2a5aa6', c2='#c8302a', props=('drum','rack','banner'), pc='#b5372a'),
              dict(shape='pavilion', roof='lroof', rc='#3a6a5a', pcol='#b5372a', target='round', nt=3, props=('rack','lantern','banner')),
              dict(shape='court', wall='plaster', wc='#f0e8d0', roof='lroof', rc='#3a6a5a', tower='chhatri'))
# ---------------- Steppe
C('mongols', dict(shape='tent', tc='#f2ecdc', tc2='#2f5a8a', c1='#2f5a8a'),
             dict(shape='open', w=6.0, tc='#f2ecdc', target='straw', nt=3, props=('rack','hay','banner')),
             dict(shape='tent', tc='#f2ecdc', tc2='#2f5a8a', c1='#2f5a8a'))
C('huns', dict(shape='tent', tc='#5a4a3a', tc2='#a82a2e', c1='#a82a2e', skulls=True, tents=((0,0,2.1,2.0),(-3.4,1.6,1.4,1.5),(3.3,1.5,1.2,1.3))),
          dict(shape='open', w=6.2, tc='#5a4a3a', target='bird', nt=3, props=('rack','hay','brazier')),
          dict(shape='tent', tc='#5a4a3a', tc2='#a82a2e', c1='#a82a2e', skulls=True))
C('cumans', dict(shape='tent', tc='#d6b888', tc2='#b5372a', c1='#b5372a', tents=((0,0,2.3,2.3),(-3.3,1.8,1.2,1.3),(3.3,1.6,1.3,1.4))),
            dict(shape='open', w=6.0, tc='#d6b888', target='round', nt=4, props=('rack','hay','barrel')),
            dict(shape='tent', tc='#d6b888', tc2='#b5372a', c1='#b5372a'))
C('tatars', dict(shape='tent', tc='#ece4cc', tc2='#2a7a5a', c1='#2a7a5a', tents=((0,0,2.2,2.5),(-3.2,1.2,1.5,1.6),(3.2,1.5,1.2,1.3))),
            dict(shape='open', w=6.0, tc='#ece4cc', target='straw', nt=4, props=('rack','hay','banner'), c1='#2a7a5a'),
            dict(shape='tent', tc='#ece4cc', tc2='#2a7a5a', c1='#2a7a5a'))
# ---------------- Turks / Islamic
C('turks', dict(wall='stone', wc='#d4c8a8', roof='dome', rc='#3a6a9a', rh=1.7, porch='arcade', tower='minaret', dev='crescent', c1='#c8302a', c2='#f0f0f0', props=('rack','banner','barrel'), w=6.2, wh=2.0),
           dict(shape='pavilion', roof='dome', rc='#3a6a9a', cols=True, marble=True, target='round', props=('rack','banner','hay')),
           dict(shape='arcade', wc='#d4c8a8', roof='dome', rc='#3a6a9a', tower='minaret'))
C('persians', dict(wall='plaster', wc='#e8d8b0', roof='dome', rc='#2a8a9a', rh=1.6, porch='gate', tower='minaret', tower2=True, dev='sun', c1='#2a8a9a', c2='#e8c830', props=('rack','dummy','banner'), pc='#2a8a9a', w=5.8),
              dict(shape='pavilion', roof='dome', rc='#2a8a9a', cols=True, target='round', props=('rack','lantern','hay')),
              dict(shape='arcade', wc='#e8d8b0', roof='dome', rc='#2a8a9a'))
C('saracens', dict(wall='plaster', wc='#f0e8d0', roof='flat', rc='#e0d4b0', porch='arcade', tower='minaret', dev='crescent', c1='#2a7a4a', c2='#f0f0f0', props=('rack','banner','barrel'), w=6.4, wh=2.0),
              dict(shape='wall', wc='#f0e8d0', tower='minaret', target='round', props=('rack','hay','banner'), c1='#2a7a4a'),
              dict(shape='arcade', wc='#f0e8d0', roof='flat', rc='#e0d4b0'))
C('ethiopians', dict(wall='stone', wc='#7a7468', roof='flat', rc='#7a7468', porch='steps', tower='none', gable='cross', dev='cross', c1='#2a7a3a', c2='#e8c830', props=('rack','banner','drum'), w=5.6, d=4.2, wh=2.0),
                 dict(shape='platform', wc='#7a7468', rc='#c8b060', target='round', props=('rack','banner','hay')),
                 dict(shape='court', wall='stone', wc='#7a7468', roof='flat', rc='#7a7468', tower='none'))
C('malians', dict(wall='adobe', wc='#b89060', roof='flat', rc='#b89060', porch='door', tower='square', rcx=0, tx=-2.4, th=3.4, dev='stripes', c1='#2a7a3a', c2='#e8c830', props=('rack','dummy','drum'), w=6.0, wh=2.1),
               dict(shape='wall', wc='#b89060', tower='square', target='straw', props=('hay','rack','drum')),
               dict(shape='court', wall='adobe', wc='#b89060', roof='flat', rc='#b89060', tower='square'))
C('berbers', dict(wall='adobe', wc='#c89a68', roof='flat', rc='#c89a68', porch='gate', tower='square', tower2=True, th=3.2, dev='star', c1='#2a5aa6', c2='#e8c830', props=('rack','dummy','barrel'), w=5.6, d=4.2, wh=2.1),
               dict(shape='wall', wc='#c89a68', tower='square', target='round', nt=4, props=('rack','hay','barrel')),
               dict(shape='court', wall='adobe', wc='#c89a68', roof='flat', rc='#c89a68', tower='square'))
C('numidians', dict(wall='adobe', wc='#cc9c62', roof='flat', rc='#c8995e', porch='door', tower='square', tx=-2.5, th=3.2, dev='sun', c1='#2a7a3a', c2='#e8c830', props=('rack','dummy','hay'), w=6.4, d=3.4, wh=2.0),
               dict(shape='open', w=5.8, tc='#c8a878', target='straw', nt=3, props=('rack','hay','barrel'), c1='#2a7a3a'),
               dict(shape='round', rc='#b89a50', hc='#c8a878', hc2='#c8a060'))
# ---------------- India
C('indians', dict(wall='stone', wc='#c8704a', roof='flat', rc='#c8704a', porch='arcade', tower='chhatri', tower2=True, dev='sun', c1='#e8802a', c2='#f0f0f0', props=('rack','banner','drum'), w=6.4, wh=2.0),
              dict(shape='pavilion', roof='dome', rc='#e8d8b0', cols=True, marble=True, target='round', props=('rack','banner','hay')),
              dict(shape='court', wall='stone', wc='#c8704a', roof='flat', rc='#c8704a', tower='chhatri'))
C('dravidians', dict(shape='pyr', wc='#d4b88a', rc='#c8704a', tiers=4, top='tier', tc='#e0c898', c1='#a82a2e', dev='star'),
                dict(shape='platform', wc='#d4b88a', rc='#a83a2e', target='round', props=('rack','banner','hay')),
                dict(shape='arcade', wc='#d4b88a', roof='flat', rc='#d4b88a', tower='chhatri'))
C('bengalis', dict(wall='plaster', wc='#e8d8a8', roof='lroof', rc='#c8b060', rh=1.5, curve=1.1, porch='door', tower='none', dev='fleur', c1='#2a7a4a', c2='#e8c830', props=('rack','dummy','barrel'), w=6.0, d=4.0, wh=1.5, bh=0.0),
                dict(shape='pavilion', roof='lroof', rc='#c8b060', pcol='#8a5a2a', target='straw', props=('rack','hay','banner')),
                dict(shape='court', wall='plaster', wc='#e8d8a8', roof='lroof', rc='#c8b060', pcol='#8a5a2a', tower='none'))
C('gurjaras', dict(wall='stone', wc='#dcc490', roof='flat', rc='#dcc490', porch='gate', tower='chhatri', tower2=True, th=3.4, dev='disc', c1='#c8302a', c2='#e8c830', props=('rack','banner','dummy'), w=6.0, wh=2.2),
               dict(shape='wall', wc='#dcc490', tower='chhatri', target='round', nt=4, props=('rack','hay','banner')),
               dict(shape='court', wall='stone', wc='#dcc490', roof='flat', rc='#dcc490', tower='round'))
# ---------------- South-East Asia
C('khmer', dict(shape='pyr', wc='#8a8478', rc='#8a8478', tiers=3, top='prang', c1='#c8302a', dev='star', tc='#a89c88'),
           dict(shape='platform', wc='#8a8478', rc='#5a5a50', target='round', props=('rack','banner','hay')),
           dict(shape='court', wall='stone', wc='#8a8478', roof='tier', rc='#5a5a50', tower='none'))
C('malay', dict(wall='timber', wc='#a8885a', beam='#6a4a2a', roof='lroof', rc='#c8b060', rh=1.5, curve=1.2, porch='steps', stilt=True, dev='crescent', c1='#c8302a', c2='#e8c830', props=('rack','banner','barrel'), w=6.0),
            dict(shape='platform', wc='#a8885a', rc='#c8b060', target='round', props=('rack','hay','banner')),
            dict(shape='hut', rc='#c8b060', hc='#a8885a', w=5.6))
C('burmese', dict(wall='timber', wc='#8a4a2e', beam='#2a1a10', roof='tier', rc='#c8a830', rc2='#8a2a1e', rh=2.2, porch='steps', tower='pagoda', dev='lion', c1='#c8302a', c2='#e8c830', props=('drum','rack','banner'), w=5.8, d=4.0, wh=1.8, bh=0.0),
              dict(shape='pavilion', roof='tier', rc='#c8a830', pcol='#8a2a1e', target='gong', props=('rack','lantern','banner')),
              dict(shape='court', wall='timber', wc='#8a4a2e', roof='tier', rc='#c8a830', tower='pagoda'))
C('vietnamese', dict(wall='plaster', wc='#f0e4c8', beam='#5a3a22', roof='lroof', rc='#a85a3a', rh=1.3, curve=1.2, porch='gate', plinth=True, tower='none', dev='star', c1='#c8302a', c2='#e8c830', props=('drum','rack','banner'), w=6.2, wh=1.6, bh=0.0),
                 dict(shape='pavilion', roof='lroof', rc='#a85a3a', pcol='#6a3a22', target='straw', props=('rack','hay','lantern')),
                 dict(shape='court', wall='plaster', wc='#f0e4c8', roof='lroof', rc='#a85a3a', tower='none'))
C('tupi', dict(wall='log', wc='#8a6a3a', roof='thatch', rc='#a89048', porch='door', w=7.2, d=3.6, wh=2.0, bh=0, gable='antlers', dev='stripes', c1='#2a7a3a', c2='#e8c830', props=('rack','dummy','hay'), shx=()),
          dict(shape='open', w=6.2, tc='#8a6a3a', target='bird', nt=3, props=('rack','hay','barrel'), c1='#2a7a3a'),
          None)
C('taino', dict(shape='hut', hc='#b89868', rc='#c8b060', c1='#2a8a9a', huts=((0,0,2.0,1.5),(-3.3,1.8,1.4,1.1),(3.3,1.4,1.4,1.1))),
           dict(shape='open', w=5.6, tc='#b89868', target='straw', nt=3, props=('rack','hay','barrel'), c1='#2a8a9a'),
           None)
# ---------------- Americas
C('aztecs', dict(shape='pyr', wc='#b8b0a0', tc='#d8c8a0', rc='#a83a2e', c1='#a82a2e', dev='sun'),
            dict(shape='platform', wc='#b8b0a0', rc='#a83a2e', target='round', props=('rack','banner','brazier'), c1='#a82a2e'),
            None)
C('mayans', dict(shape='pyr', wc='#cfd0b8', tc='#e0d8b8', rc='#2a7a5a', tiers=5, top='comb', c1='#2a8a6a', dev='star'),
            dict(shape='platform', wc='#cfd0b8', rc='#2a7a5a', target='bird', props=('rack','banner','hay'), c1='#2a8a6a'),
            None)
C('incas', dict(wall='stone', wc='#9a9488', roof='thatch', rc='#c2a35a', rh=2.0, porch='gate', tower='none', dev='checker', c1='#c8302a', c2='#e8c830', props=('rack','banner','drum'), w=6.4, d=3.6, wh=2.0, bh=0.0, pc='#7a7468'),
              dict(shape='wall', wc='#9a9488', tower='none', target='round', nt=4, props=('hay','rack','banner'), c1='#c8302a'),
              None)
C('muisca', dict(shape='hut', hc='#b89a60', rc='#c8b060', c1='#c8a830', huts=((0,0,2.4,1.4),(-3.3,1.6,1.2,1.0),(3.3,1.8,1.3,1.0))),
            dict(shape='open', w=5.6, tc='#b89a60', target='round', nt=3, props=('rack','hay','banner'), c1='#c8a830'),
            None)
C('mapuche', dict(wall='adobe', wc='#7a5a32', roof='thatch', rc='#a89048', porch='door', w=6.0, d=3.4, wh=1.5, rh=2.0, bh=0, dev='star', c1='#2a5aa6', c2='#e8e0c8', props=('rack','dummy','barrel')),
             dict(shape='open', w=5.8, tc='#8a6a3a', target='straw', nt=3, props=('rack','hay','barrel'), c1='#2a5aa6'),
             dict(shape='round', rc='#a89048', hc='#8a6a3a'))
