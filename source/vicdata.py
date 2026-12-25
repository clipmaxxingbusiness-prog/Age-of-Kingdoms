"""0.6.1 Victorian rosters (fact-checked against the AoE III wiki).  Writes /home/claude/work/vic_roster.json
Slots (generic ids the game already has):  M militia(Musketeer) P spearman(Pikeman) R archer(Rifleman) G hand_cannoneer(Grenadier) H scout(Hussar)
C knight(Cuirassier) D camel_rider(Dragoon) F scorpion(Falconet) W mangonel(Field Cannon/Culverin) T trebuchet(Mortar) B bombard_cannon(Heavy Cannon)
Every nation lists the slots it does NOT have (lacks), renames of slots it does have, and its own units.
A unit is X(id, name, icon, cls, building, age, role, hat, ...); old=True re-uses an already baked sprite (vic.UNIQUE)."""
import json, sys
sys.path.insert(0, '/home/claude/work/prev3d')
SLOTID = dict(M='militia', P='spearman', R='archer', G='hand_cannoneer', H='scout', C='knight', D='camel_rider', F='scorpion', W='mangonel', T='trebuchet', B='bombard_cannon')
ARTY = 'FWTB'
def X(i, n, ic, cls, bld, age, role=None, hat=None, coat=None, pants=None, hc=None, ex=None, skin=None, old=False, fort=False, **mods):
    d = dict(id=i, name=n, icon=ic, cls=cls, bld=bld, age=age, old=old, fort=fort, mods=mods)
    if not old: d['spec'] = dict(role=role, hat=hat, coat=coat, pants=pants, hc=hc or {}, ex=ex or {}, skin=skin)
    return d
def SH(i, n, ic, cls, age, shape, **mods):    # shared artillery sprite
    return dict(id=i, name=n, icon=ic, cls=cls, bld='foundry', age=age, old=False, fort=False, mods=mods, shared=shape)

# --------------------------------------------------------------------------- europeans
R = {}
def nat(cid, name, fx, txt, lacks='', ren=None, ages=None, units=None):
    R[cid] = dict(name=name, fx=fx, txt=txt, lacks=list(lacks), ren=ren or {}, ages=ages or {}, units=units or [])
nat('britons', 'British', [dict(stat='range', who='ranged', mult=1.10)], ['+10% range for all gunpowder & ranged units', 'Skirmishers, Longbowmen and the Royal Navy'], 'PCB', dict(R='Skirmisher'), None, [
    X('vu_redcoat_guard', 'Guards Grenadier', '💂', 'gren', 'fort', 3, old=True, fort=True, hp=1.25, atk=1.1, gold=15),
    X('vu_highland_rifle', 'Highland Sharpshooter', '🏴', 'rifle', 'fort', 3, old=True, fort=True, rng=1.15, atk=1.2, gold=20),
    X('v_longbowman', 'Longbowman', '🏹', 'bow', 'range', 2, 'bow', 'slouch', coat='#6a7a4a', ex=dict(), hc=dict(hc1='#4a3a24', hc2='#6a7a4a')),
    SH('v_rocket', 'Rocket', '🚀', 'rocket', 4, 'rocket')])
nat('franks', 'French', [dict(stat='atk', who='cavalry', mult=1.12), dict(stat='hp', who='cavalry', mult=1.1)], ['+12% cavalry attack, +10% cavalry HP', 'Coureurs des Bois, Cuirassiers and fine artillery'], 'G', dict(R='Skirmisher'), None, [
    X('vu_voltigeur', 'Voltigeur', '🎖️', 'rifle', 'fort', 3, old=True, fort=True, spd=1.12, atk=1.1, gold=15),
    X('vu_old_guard', 'Old Guard', '🐻', 'gren', 'fort', 3, old=True, fort=True, hp=1.35, atk=1.2, gold=25),
    X('v_coureur', 'Coureur des Bois', '🦌', 'rifle', 'range', 2, 'rifle', 'hood', coat='#7a5a3a', pants='#5a4a30', hc=dict(hc1='#7a5a3a'))])
nat('spanish', 'Spanish', [dict(stat='hp', who='military', mult=1.08)], ['+8% HP for all military units', 'Rodeleros, Lanceros and Guerrilleros'], 'GHB', dict(R='Skirmisher', C='Lancer'), None, [
    X('vu_guerrilla', 'Guerrillero', '🗡️', 'rifle', 'fort', 3, old=True, fort=True, spd=1.15, hp=1.1),
    X('vu_lancero', 'Lancero', '🐎', 'hcav', 'fort', 3, old=True, fort=True, hp=1.3, atk=1.4, gold=25),
    X('v_rodelero', 'Rodelero', '🛡️', 'sword', 'barracks', 1, 'sword', 'bicorne', coat='#8a2a2a', pants='#e4dcc4', ex=dict(shield='round', shcol=['#6a3a1a', '#c9a24a']))])
nat('portuguese', 'Portuguese', [dict(stat='range', who='siege', mult=1.15)], ['+15% artillery range', 'Organ Guns, Cassadores and Royal Dragoons'], 'HCG', dict(R='Cassador'), None, [
    X('vu_dragao_real', 'Dragão Real', '🏇', 'drag', 'fort', 3, old=True, fort=True, hp=1.2, atk=1.15, gold=20),
    SH('v_organ', 'Organ Gun', '🎺', 'organ', 2, 'organ')])
nat('burgundians', 'Dutch', [dict(stat='cost', who='villager', mult=0.9)], ['Settlers cost 10% less', 'Halberdiers, Ruyters and rich bankers'], 'PHG', dict(R='Skirmisher'), None, [
    X('vu_stadholder_guard', 'Stadholder Guard', '🧡', 'gren', 'fort', 3, old=True, fort=True, hp=1.25, atk=1.1, gold=20),
    X('vu_ruyter', 'Ruyter', '🏇', 'drag', 'stable', 2, old=True, hp=1.15, atk=1.2, gold=15),
    X('v_halberdier', 'Halberdier', '🪓', 'polearm', 'barracks', 1, 'polearm', 'tricorne', coat='#1f3a66', pants='#e6e1d3')])
nat('teutons', 'Germans', [dict(stat='atk', who='infantry', mult=1.10)], ['+10% infantry attack', 'Doppelsöldners, Uhlans and Jägers'], 'PHG', dict(R='Skirmisher'), None, [
    X('vu_jaeger', 'Jäger', '🦌', 'rifle', 'fort', 3, old=True, fort=True, rng=1.1, atk=1.2, gold=15),
    X('vu_uhlan', 'Uhlan', '🐎', 'hcav', 'stable', 2, old=True, hp=1.25, atk=1.35, gold=25),
    X('v_doppel', 'Doppelsöldner', '⚔️', 'heavy', 'barracks', 2, 'sword', 'pickel', coat='#8a2a2a', pants='#c9a24a', ex=dict(great=True, two=True, swl=1.3, sww=1.5), hc=dict())])
nat('slavs', 'Russians', [dict(stat='hp', who='infantry', mult=1.12)], ['+12% infantry HP', 'Streltsy, Cossacks, Oprichniks'], 'PG', dict(C='Oprichnik', R='Strelet'), None, [
    X('vu_streltsy', 'Streltsy Guard', '🔫', 'musk', 'barracks', 1, old=True, hp=1.2, atk=1.15, gold=15),
    X('vu_cossack', 'Cossack', '🐎', 'hcav', 'stable', 2, old=True, spd=1.1, atk=1.4, hp=1.2, gold=20),
    X('v_cav_archer_ru', 'Cavalry Archer', '🏹', 'bcav', 'stable', 2, 'cbow', 'kalpak', coat='#3c5a38', pants='#6a4a2a'),
    X('vu_old_believer', 'Old Believer Guard', '☦️', 'gren', 'fort', 3, 'gren', 'mitre', coat='#5a2a2a', fort=True, hp=1.3, atk=1.1, gold=20)])
nat('turks', 'Ottomans', [dict(stat='hp', who='siege', mult=1.15)], ['+15% artillery HP', 'Janissaries, Abus Gunners and the Great Bombard'], 'MPCDH', dict(R='Abus Gunner', G='Humbaraci'), None, [
    X('vu_janissary_v', 'Janissary', '🌙', 'musk', 'barracks', 1, old=True, hp=1.25, atk=1.2, gold=20),
    X('vu_sipahi_v', 'Sipahi', '🐎', 'hcav', 'stable', 2, old=True, hp=1.3, atk=1.3, gold=25),
    X('v_azap', 'Azap', '🗡️', 'sword', 'barracks', 1, 'sword', 'fez', coat='#6a2a2a', pants='#e6e1d3', hc=dict(hc1='#b3262d')),
    X('v_cav_archer_ot', 'Cavalry Archer', '🏹', 'bcav', 'stable', 2, 'cbow', 'turban2', coat='#2a3f7a', pants='#b3262d'),
    X('v_deli', 'Deli', '🐴', 'hcav', 'fort', 3, 'hussar', 'kalpak', coat='#2a3a1a', fort=True, hp=1.15, atk=1.3, gold=20),
    SH('v_great_bombard', 'Great Bombard', '💣', 'bomb', 4, 'bigbombard')])
nat('danes', 'Swedes', [dict(stat='speed', who='infantry', mult=1.06)], ['+6% infantry speed', 'Caroleans, Hakkapeliitta and Leather Cannons'], 'GC', dict(R='Skirmisher'), None, [
    X('vu_carolean', 'Carolean', '👑', 'musk', 'barracks', 2, old=True, hp=1.25, atk=1.2, gold=20),
    X('vu_hakkapeliitta', 'Hakkapeliitta', '🐎', 'hcav', 'stable', 2, old=True, hp=1.25, atk=1.35, spd=1.05, gold=20),
    SH('v_leather', 'Leather Cannon', '🛞', 'leather', 2, 'leather')])
nat('italians', 'Italians', [dict(stat='cost', who='building', res='wood', mult=0.9)], ['Buildings cost 10% less wood', 'Bersaglieri, Pavisiers and Redshirts'], 'HDG', dict(R='Skirmisher'), None, [
    X('vu_bersaglieri', 'Bersagliere', '🪶', 'rifle', 'fort', 3, old=True, fort=True, spd=1.2, atk=1.1, gold=15),
    X('vu_redshirt', 'Redshirt', '❤️', 'musk', 'fort', 3, old=True, fort=True, hp=1.2, atk=1.15, gold=15),
    X('v_pavisier', 'Pavisier', '🛡️', 'sword', 'barracks', 1, 'sword', 'slouch', coat='#2d6a3a', pants='#e6e1d3', ex=dict(shield='big', shcol=['#e8e4d8', '#2d6a3a']))])
nat('papal', 'Maltese', [dict(stat='armor', who='military', add=1)], ['+1 armor for all military units', 'Hospitallers, Fire Throwers and Sentinels'], 'PRHCG', dict(M='Sentinel'), None, [
    X('v_hospitaller', 'Hospitaller', '✚', 'heavy', 'barracks', 2, 'sword', 'cuir', coat='#a8262c', pants='#25201d', ex=dict(great=True, two=True, swl=1.35, sww=1.5, plate=2), hc=dict(hc1='#aab0b8', hc2='#a8262c')),
    X('v_arbalester', 'Arbalester', '🎯', 'xbow', 'range', 2, 'xbow', 'bicorne', coat='#a8262c', pants='#e6e1d3'),
    X('v_fire_thrower', 'Fire Thrower', '🔥', 'flame', 'foundry', 2, 'flame', 'bearskin', coat='#a8262c', pants='#25201d'),
    X('vu_hospitaller', 'Knight Hospitaller', '✚', 'hcav', 'fort', 3, old=True, fort=True, hp=1.2, atk=1.15, gold=30),
    X('vu_maltese_guard', 'Maltese Guard', '🛡️', 'gren', 'fort', 3, old=True, fort=True, hp=1.3, atk=1.0, gold=20)])
nat('poles', 'Americans', [dict(stat='hp', who='villager', mult=1.15)], ['Settlers have +15% HP', 'Regulars, State Militia, Sharpshooters and Gatling Guns'], 'PHCB', dict(M='Regular', R='Sharpshooter', D='Carbine Cavalry'), dict(R=3, D=2), [
    X('v_state_militia', 'State Militia', '🔔', 'lmusk', 'barracks', 1, 'inf', 'slouch', coat='#6a5a3a', pants='#5a4a30', hc=dict(hc1='#4a3a24', hc2='#6a5a3a')),
    X('vu_rough_rider', 'Rough Rider', '🤠', 'hcav', 'fort', 3, old=True, fort=True, hp=1.3, atk=1.3, gold=25),
    SH('v_gatling', 'Gatling Gun', '⚙️', 'gat', 4, 'gatling'), SH('v_quaker', 'Quaker Gun', '🪵', 'quaker', 2, 'quaker')])
nat('lithuanians', 'Danes', [dict(stat='hp', who='ship', mult=1.10)], ['+10% HP for all ships', 'Snaphanes, Mounted Friskyttes, Espingols and Gunboats'], 'PC', dict(R='Skirmisher'), None, [
    X('v_snaphane', 'Snaphane', '🔫', 'skirm', 'range', 1, 'rifle', 'tricorne', coat='#8a2a2a', pants='#e6e1d3', hc=dict(hc1='#8a2a2a', hc2='#e8e8e8')),
    X('v_friskytte', 'Mounted Friskytte', '🐎', 'lcav', 'stable', 2, 'cgun', 'tricorne', coat='#8a2a2a', pants='#e6e1d3', hc=dict(hc1='#8a2a2a', hc2='#e8e8e8')),
    SH('v_espingol', 'Espingol', '🎺', 'organ', 2, 'organ')])
nat('catalans', 'Mexicans', [dict(stat='hp', who='cavalry', mult=1.1)], ['+10% cavalry HP', 'Soldados, Salteadors and Chinacos'], 'MPGC', dict(R='Insurgente', H='Chinaco'), None, [
    X('vu_soldado', 'Soldado', '🌵', 'musk', 'barracks', 1, old=True, hp=1.2, atk=1.15, gold=15),
    X('v_salteador', 'Salteador', '🔪', 'light', 'barracks', 1, 'cutlass', 'slouch', coat='#6a3a2a', pants='#e4dcc4', hc=dict(hc1='#3a2a1a', hc2='#b3262d')),
    X('vu_charro', 'Charro Lancer', '🐎', 'hcav', 'fort', 3, old=True, fort=True, hp=1.3, atk=1.3, gold=25)])

# --------------------------------------------------------------------------- asians
nat('japanese', 'Japanese', [dict(stat='atk', who='melee', mult=1.12)], ['+12% melee attack', 'Samurai, Ashigaru Musketeers, Yumi Archers and Yabusame'], 'PRGHCDFW B'.replace(' ',''), dict(M='Ashigaru Musketeer', T='Morutaru'), None, [
    X('v_samurai', 'Samurai', '⚔️', 'heavy', 'barracks', 2, 'katana', 'kabuto', coat='#2f3f6a', pants='#3a3a44', ex=dict(two=True, great=False), hc=dict(hc1='#2f3f6a')),
    X('v_yumi', 'Yumi Archer', '🏹', 'bow', 'range', 1, 'bow', 'jingasa', coat='#6a3a2a', pants='#3a3a44', hc=dict(hc1='#3a2a1c')),
    X('v_naginata_rider', 'Naginata Rider', '🏇', 'hcav', 'stable', 2, 'lancer', 'kabuto', coat='#8a2a2a', pants='#3a3a44', hc=dict(hc1='#8a2a2a')),
    X('v_yabusame', 'Yabusame', '🏹', 'bcav', 'stable', 2, 'cbow', 'jingasa', coat='#2f3f6a', pants='#3a3a44'),
    X('vu_samurai_rider', 'Daimyo Retainer', '👺', 'hcav', 'fort', 3, old=True, fort=True, hp=1.1, atk=1.3, gold=30),
    SH('v_flaming_arrow', 'Flaming Arrow', '🔥', 'rocket', 3, 'rocket')])
nat('chinese', 'Chinese', [dict(stat='cost', who='military', res='food', mult=0.9)], ['Military units cost 10% less food', 'Chu Ko Nu, Flying Crows and the Steppe Riders'], 'MCDHFWB', dict(P='Qiang Pikeman', R='Arquebusier', G='Hand Mortar', T='Mortar'), None, [
    X('v_chu_ko_nu', 'Chu Ko Nu', '🏹', 'xbow', 'range', 2, 'xbow', 'jingasa', coat='#2a5a8a', pants='#3a3a44', ex=dict(xb=0.85)),
    X('v_changdao', 'Changdao Swordsman', '🗡️', 'heavy', 'barracks', 2, 'sword', 'jingasa', coat='#8a2a2a', pants='#3a3a44', ex=dict(great=True, two=True, swl=1.4, sww=1.0)),
    X('v_iron_flail', 'Iron Flail', '⛓️', 'mace', 'barracks', 2, 'flail', 'jingasa', coat='#2a5a8a', pants='#3a3a44', ex=dict(club='flail')),
    X('v_meteor_hammer', 'Meteor Hammer', '☄️', 'mace', 'barracks', 3, 'flail', 'jingasa', coat='#b3262d', pants='#3a3a44', ex=dict(club='flail', clubcol='#3a2a1c')),
    X('v_steppe_rider', 'Steppe Rider', '🐎', 'hcav', 'stable', 2, 'caxe', 'kalpak', coat='#6a4a2a', pants='#3a3a44', ex=dict(), hc=dict(hc1='#3a2a1c', hc2='#b3262d')),
    X('v_flamethrower', 'Flamethrower', '🔥', 'flame', 'foundry', 3, 'flame', 'jingasa', coat='#8a2a2a', pants='#3a3a44'),
    SH('v_flying_crow', 'Flying Crow', '🐦', 'rocket', 3, 'rocket')])
nat('indians', 'Indians', [dict(stat='hp', who='military', mult=1.06), dict(stat='cost', who='villager', mult=0.95)], ['+6% military HP, Settlers cost 5% less', 'Sepoys, Rajputs, Gurkhas, Sowars and War Elephants'], 'PRGCDFWB', dict(M='Sepoy', H='Sowar'), None, [
    X('v_rajput', 'Rajput', '🛡️', 'heavy', 'barracks', 2, 'sword', 'turban2', coat='#e8d058', pants='#e6e1d3', ex=dict(shield='round', shcol=['#2a3f7a', '#d6b04a']), hc=dict(hc1='#b3262d')),
    X('v_gurkha', 'Gurkha', '🔪', 'light', 'barracks', 2, 'cutlass', 'slouch', coat='#2a4a2a', pants='#2a4a2a', hc=dict(hc1='#2a4a2a', hc2='#d6b04a')),
    X('v_urumi', 'Urumi Swordsman', '🌀', 'melee', 'barracks', 2, 'sword', 'turban2', coat='#b3262d', pants='#e6e1d3', ex=dict(swl=1.3)),
    X('v_zamburak', 'Zamburak', '🐪', 'camel', 'stable', 2, 'camelgun', 'turban2', coat='#b3262d', pants='#e6e1d3'),
    X('v_howdah', 'Howdah', '🐘', 'ele_h', 'stable', 3, 'howdah', 'turban2', coat='#b3262d', pants='#e6e1d3'),
    X('v_mahout', 'Mahout Lancer', '🐘', 'ele_m', 'stable', 3, 'mahout', 'turban2', coat='#e8d058', pants='#e6e1d3'),
    X('v_flail_ele', 'Flail Elephant', '🐘', 'ele_f', 'fort', 4, 'flailele', 'turban2', coat='#2a3f7a', pants='#e6e1d3', fort=True),
    X('v_siege_ele', 'Siege Elephant', '🐘', 'ele_s', 'fort', 4, 'siegeele', 'turban2', coat='#b3262d', pants='#e6e1d3', fort=True)])

# --------------------------------------------------------------------------- africans
nat('ethiopians', 'Ethiopians', [dict(stat='armor', who='infantry', add=1)], ['+1 armor for infantry', 'Neftenya, Gascenya, Oromo and Shotel Warriors'], 'PRGCDFWB', dict(M='Neftenya Musketeer', H='Oromo Warrior'), None, [
    X('v_gascenya', 'Gascenya Warrior', '🛡️', 'spear', 'barracks', 2, 'spear', 'headband', coat='#e8e4d8', pants='#e8e4d8', ex=dict(shield='round', shcol=['#2f6a42', '#d6b04a'])),
    X('v_shotel', 'Shotel Warrior', '🌙', 'heavy', 'barracks', 2, 'shotel', 'headband', coat='#e8e4d8', pants='#e8e4d8', ex=dict(shield='round', shcol=['#b3262d', '#e8e4d8'])),
    X('v_jav_rider_et', 'Javelin Rider', '🐎', 'jcav', 'stable', 2, 'cjav', 'headband', coat='#e8e4d8', pants='#e8e4d8'),
    X('vu_neftenya_royal', 'Royal Neftenya', '👑', 'gren', 'fort', 3, 'gren', 'kepi', coat='#2f6a42', pants='#e8e4d8', fort=True, hp=1.2, atk=1.15, gold=20)])
nat('malians', 'Hausa', [dict(stat='speed', who='cavalry', mult=1.08)], ['+8% cavalry speed', 'Fulani Archers, Lifidi Knights and Raiders'], 'PGDCWB', dict(R='Hausa Gunner', H='Raider'), None, [
    X('v_fulani', 'Fulani Archer', '🏹', 'bow', 'range', 1, 'bow', 'turban2', coat='#2a3a7a', pants='#2a3a7a', hc=dict(hc1='#efe8d4')),
    X('vu_lifidi', 'Lifidi Knight', '🐴', 'hcav', 'stable', 2, old=True, hp=1.15, atk=1.2, gold=25),
    X('v_maigadi', 'Maigadi', '🛡️', 'musk', 'fort', 3, 'inf', 'turban2', coat='#e8e4d8', pants='#2a3a7a', fort=True, hp=1.2, atk=1.2, gold=25, hc=dict(hc1='#2a3a7a'))])

# --------------------------------------------------------------------------- native americans
NB = dict(bare=True)
nat('aztecs', 'Aztecs', [dict(stat='speed', who='infantry', mult=1.08)], ['+8% infantry speed', 'Jaguar, Eagle and Skull Knights, Puma Spearmen and Arrow Knights'], 'MPRGHCDFWB', dict(T='Captured Mortar'), None, [
    X('v_puma', 'Puma Spearman', '🐆', 'spear', 'barracks', 1, 'spear', 'headband', coat='#c98a3a', ex=dict(shield='round', shcol=['#c0392b', '#d6b04a'], paint='#2a8a6a'), hc=dict(hc1='#c0392b', hc2='#d6b04a')),
    X('v_coyote', 'Coyote Runner', '🐺', 'club', 'barracks', 1, 'club', 'headband', coat='#a86a2a', ex=dict(club='club'), hc=dict(hc1='#2a8a6a')),
    X('v_otontin', 'Otontin Slinger', '🌀', 'sling', 'range', 1, 'sling', 'headband', coat='#c98a3a', hc=dict(hc1='#efe8d4')),
    X('v_arrow_knight', 'Arrow Knight', '🏹', 'bow', 'range', 3, 'bow', 'headdress', coat='#c98a3a', ex=dict(paint='#c0392b'), hc=dict(hc1='#2a8a6a', hc2='#d6b04a', hc3='#c0392b')),
    X('v_eagle_knight', 'Eagle Runner Knight', '🦅', 'club', 'fort', 3, 'macua', 'eagle', coat='#efe8d4', ex=dict(club='macua', shield='round', shcol=['#efe8d4', '#6a4a2a']), fort=True, hp=1.1, spd=1.1),
    X('v_jaguar_knight', 'Jaguar Prowl Knight', '🐆', 'heavy', 'fort', 3, 'macua', 'jaguar', coat='#d79a2a', ex=dict(club='macua', shield='big', shcol=['#d79a2a', '#2a1a10']), fort=True),
    X('v_skull_knight', 'Skull Knight', '💀', 'heavy', 'fort', 4, 'mace', 'headdress', coat='#2a2420', ex=dict(club='mace', headcol='#efe8d4', paint='#efe8d4', clubcol='#2a2420'), hc=dict(hc1='#2a2420', hc2='#efe8d4', hc3='#c0392b'), fort=True, hp=1.1)])
nat('incas', 'Inca', [dict(stat='hp', who='infantry', mult=1.1)], ['+10% infantry HP', 'Plumed Spearmen, Chimu Runners, Bolas Warriors and Huaraca Slingers'], 'MPRGHCDFWBT', None, None, [
    X('v_plumed', 'Plumed Spearman', '🪶', 'spear', 'barracks', 2, 'spear', 'headdress', coat='#a83a2a', ex=dict(shield='round', shcol=['#a83a2a', '#d6b04a'])),
    X('v_chimu', 'Chimu Runner', '🏃', 'mace', 'barracks', 2, 'mace', 'headband', coat='#8a4a2a', ex=dict(club='mace', headcol='#8a8d92')),
    X('v_jungle_bow', 'Jungle Bowman', '🏹', 'bow', 'range', 2, 'bow', 'headband', coat='#5a7a3a', ex=dict(paint='#2a6a4a'), hc=dict(hc1='#2a6a4a', hc2='#d6b04a')),
    X('v_huaraca', 'Huaraca Slinger', '🌀', 'sling', 'range', 2, 'sling', 'headband', coat='#a83a2a', hc=dict(hc1='#d6b04a')),
    X('v_bolas', 'Bolas Warrior', '🪢', 'throw', 'fort', 3, 'jav', 'headdress', coat='#a83a2a', ex=dict(paint='#c0392b'), hc=dict(hc1='#c0392b', hc2='#d6b04a', hc3='#2a8a6a'), fort=True, spd=1.1),
    X('v_maceman', 'Maceman', '🔨', 'heavy', 'fort', 3, 'mace', 'headdress', coat='#d6b04a', ex=dict(club='mace', headcol='#d6b04a', shield='round', shcol=['#d6b04a', '#a83a2a']), fort=True)])
nat('cumans', 'Lakota', [dict(stat='speed', who='cavalry', mult=1.1)], ['+10% cavalry speed', 'Cetan Bows, Axe Riders and Tokala Soldiers'], 'MPGHCDFWB', dict(T='Captured Mortar', R='Wakina Rifleman'), None, [
    X('v_cetan', 'Cetan Bow', '🏹', 'bow', 'range', 1, 'bow', 'headband', coat='#b8935a', hc=dict(hc1='#c0392b', hc2='#efe8d4')),
    X('v_club_warrior', 'Club Warrior', '🪵', 'club', 'barracks', 1, 'club', 'headdress', coat='#9a7a4a', ex=dict(club='club'), hc=dict(hc1='#c0392b', hc2='#efe8d4', hc3='#2a8a6a')),
    X('v_axe_rider', 'Axe Rider', '🪓', 'lcav', 'stable', 2, 'caxe', 'headdress', coat='#b8935a', hc=dict(hc1='#c0392b', hc2='#efe8d4', hc3='#2a8a6a')),
    X('v_bow_rider', 'Bow Rider', '🏹', 'bcav', 'stable', 2, 'cbow', 'headdress', coat='#b8935a', hc=dict(hc1='#c0392b', hc2='#d6b04a', hc3='#efe8d4')),
    X('v_rifle_rider', 'Rifle Rider', '🔫', 'gcav', 'stable', 3, 'cgun', 'headdress', coat='#b8935a', hc=dict(hc1='#2a6a4a', hc2='#d6b04a', hc3='#efe8d4')),
    X('v_tashunke', 'Tashunke Prowler', '🐺', 'lcav', 'stable', 2, 'cjav', 'headband', coat='#9a7a4a', hc=dict(hc1='#2a2420'), spd=1.1),
    X('v_tokala', 'Tokala Soldier', '🐺', 'heavy', 'fort', 3, 'club', 'headdress', coat='#8a6a3a', ex=dict(club='club', clubcol='#4a3a24', paint='#2a2420'), hc=dict(hc1='#2a2420', hc2='#efe8d4', hc3='#c0392b'), fort=True)])
nat('mapuche', 'Haudenosaunee', [dict(stat='hp', who='infantry', mult=1.08), dict(stat='speed', who='infantry', mult=1.05)], ['+8% infantry HP, +5% infantry speed', 'Aenna, Tomahawks, Forest Prowlers and Musket Riders'], 'MPGHCDFWB', dict(T='Captured Mortar', R='Forest Prowler'), dict(R=3), [
    X('v_aenna', 'Aenna', '🏹', 'bow', 'range', 2, 'bow', 'headband', coat='#8a6a3a', hc=dict(hc1='#2a6a4a', hc2='#d6b04a')),
    X('v_tomahawk', 'Tomahawk', '🪓', 'throw', 'barracks', 2, 'thrower', 'headband', coat='#7a5a2a', hc=dict(hc1='#c0392b')),
    X('v_kanya', 'Kanya Horseman', '🐎', 'lcav', 'stable', 2, 'caxe', 'headband', coat='#8a6a3a', hc=dict(hc1='#2a6a4a', hc2='#d6b04a')),
    X('v_musket_rider', 'Musket Rider', '🔫', 'gcav', 'stable', 3, 'cgun', 'headband', coat='#8a6a3a', hc=dict(hc1='#c0392b', hc2='#efe8d4')),
    X('v_mohawk', 'Mohawk Warrior', '🪓', 'heavy', 'fort', 3, 'axe', 'headdress', coat='#7a5a2a', ex=dict(paint='#c0392b'), hc=dict(hc1='#c0392b', hc2='#2a2420', hc3='#d6b04a'), fort=True, hp=1.1, atk=1.2)])

if __name__ == '__main__':
    import vic, vic2
    SLOT = {'militia': ('musketeer', 'gun', 'i'), 'spearman': ('pikeman', 'pike', 'i'), 'archer': ('rifleman', 'gun', 'i'), 'hand_cannoneer': ('grenadier', 'gun', 'i'),
            'scout': ('hussar', 'sword', 'c'), 'knight': ('cuirassier', 'lance', 'c'), 'camel_rider': ('dragoon', 'lance', 'c'),
            'scorpion': ('falconet', 'mang', 'w'), 'mangonel': ('cannon', 'mang', 'w'), 'trebuchet': ('mortar', 'mang', 'w'), 'bombard_cannon': ('heavy_cannon', 'mang', 'w')}
    STEM = {'musketeer': 'v_musketeer', 'pikeman': 'v_pikeman', 'rifleman': 'v_rifleman', 'grenadier': 'v_grenadier', 'hussar': 'v_hussar', 'cuirassier': 'v_cuirassier', 'dragoon': 'v_dragoon',
            'falconet': 'v_falconet', 'cannon': 'v_cannon', 'mortar': 'v_mortar', 'heavy_cannon': 'v_heavy_cannon'}
    SHARED = {}
    for cid, n in R.items():
        n['lacks'] = [SLOTID[c] for c in n['lacks']]; n['ren'] = {SLOTID[k]: v for k, v in n['ren'].items()}; n['ages'] = {SLOTID[k]: v for k, v in n['ages'].items()}
        n['un'] = n['units']; del n['units']
        for u in n['un']:
            if u.get('shared'):
                SHARED[u['id']] = u['shared']; u['style'] = 'mang'; u['kind'] = 'w'; continue
            if u['old']:
                st, kd = vic.STYLE[vic.UNIQUE[u['id']]['role']]
            else:
                st, kd = vic2.ROLE_STYLE[u['spec']['role']]
            u['style'] = st; u['kind'] = kd
            if u['kind'] == 'cav':
                u['kind'] = 'c'
            else: u['kind'] = 'i'
            if not u['old']: u['role'] = u['spec']['role']
        # nations that only lose artillery/cavalry slots by name keep the ids hidden through lacks
    json.dump(dict(nations=R, slot=SLOT, stem=STEM, shared=SHARED), open('/home/claude/work/vic_roster.json', 'w'), indent=1)
    print(len(R), 'nations', sum(len(v['un']) for v in R.values()), 'units')
    for c, n in R.items(): print(c, len(n['un']), 'lacks', ''.join(k for k, v in SLOTID.items() if v in n['lacks']))
