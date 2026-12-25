"""Victorian roster: 23 AoE3-style nations riding on existing carrier civ ids. Writes vic_roster.json"""
import json
# id: (display name, carrier)
# each nation: name, adj, flag-ish blurb, bonuses [effects], bonus text lines, uniques [(id, name, icon, slot, mods)]
# mods: hp/atk/spd/rng multipliers, +gold/+iron/+coal cost, age
def U(i, n, ic, slot, **m): return dict(id=i, name=n, icon=ic, slot=slot, **m)
R = {
 'britons': dict(name='British', fx=[dict(stat='range', who='ranged', mult=1.10)], txt=['+10% range for all gunpowder & ranged units', 'Strong riflemen and the Royal Navy'], un=[
    U('vu_redcoat_guard', 'Guards Grenadier', '💂', 'hand_cannoneer', hp=1.25, atk=1.1, gold=15), U('vu_highland_rifle', 'Highland Sharpshooter', '🏴', 'archer', rng=1.15, atk=1.2, gold=20)]),
 'franks': dict(name='French', fx=[dict(stat='atk', who='cavalry', mult=1.12), dict(stat='hp', who='cavalry', mult=1.1)], txt=['+12% cavalry attack, +10% cavalry HP', 'Elegant artillery and cavalry'], un=[
    U('vu_voltigeur', 'Voltigeur', '🎖️', 'archer', spd=1.12, atk=1.1, gold=15), U('vu_old_guard', 'Old Guard', '🐻', 'hand_cannoneer', hp=1.35, atk=1.2, gold=25)]),
 'spanish': dict(name='Spanish', fx=[dict(stat='hp', who='military', mult=1.08)], txt=['+8% HP for all military units', 'Tough guerrillas and lancers'], un=[
    U('vu_guerrilla', 'Guerrillero', '🗡️', 'archer', spd=1.15, hp=1.1), U('vu_lancero', 'Lancero', '🐎', 'scout', hp=1.3, atk=1.4, gold=25)]),
 'portuguese': dict(name='Portuguese', fx=[dict(stat='range', who='siege', mult=1.15)], txt=['+15% artillery range', 'Cacadores and royal dragoons'], un=[
    U('vu_cacador', 'Caçador', '🎯', 'archer', rng=1.12, atk=1.15, gold=15), U('vu_dragao_real', 'Dragão Real', '🏇', 'camel_rider', hp=1.2, atk=1.15, gold=20)]),
 'burgundians': dict(name='Dutch', fx=[dict(stat='cost', who='villager', mult=0.9)], txt=['Settlers cost 10% less', 'Rich bankers and mounted ruyters'], un=[
    U('vu_stadholder_guard', 'Stadholder Guard', '🧡', 'hand_cannoneer', hp=1.25, atk=1.1, gold=20), U('vu_ruyter', 'Ruyter', '🏇', 'camel_rider', hp=1.15, atk=1.2, gold=15)]),
 'teutons': dict(name='Germans', fx=[dict(stat='atk', who='infantry', mult=1.10)], txt=['+10% infantry attack', 'Disciplined drill and jaegers'], un=[
    U('vu_jaeger', 'Jäger', '🦌', 'archer', rng=1.1, atk=1.2, gold=15), U('vu_uhlan', 'Uhlan', '🐎', 'scout', hp=1.25, atk=1.35, gold=25)]),
 'slavs': dict(name='Russians', fx=[dict(stat='hp', who='infantry', mult=1.12)], txt=['+12% infantry HP', 'Hardy conscripts and Cossacks'], un=[
    U('vu_cossack', 'Cossack', '🐎', 'scout', spd=1.1, atk=1.4, hp=1.2, gold=20), U('vu_streltsy', 'Streltsy', '🔫', 'militia', hp=1.2, atk=1.15, gold=15)]),
 'turks': dict(name='Ottomans', fx=[dict(stat='hp', who='siege', mult=1.15)], txt=['+15% artillery HP', 'Janissaries and Sipahi'], un=[
    U('vu_janissary_v', 'Janissary', '🌙', 'militia', hp=1.25, atk=1.2, gold=20), U('vu_sipahi_v', 'Sipahi', '🐎', 'scout', hp=1.3, atk=1.3, gold=25)]),
 'danes': dict(name='Swedes', fx=[dict(stat='speed', who='infantry', mult=1.06)], txt=['+6% infantry speed', 'Caroleans and Hakkapeliitta'], un=[
    U('vu_carolean', 'Carolean', '👑', 'militia', hp=1.25, atk=1.2, gold=20), U('vu_hakkapeliitta', 'Hakkapeliitta', '🐎', 'scout', hp=1.25, atk=1.35, spd=1.05, gold=20)]),
 'italians': dict(name='Italians', fx=[dict(stat='cost', who='building', res='wood', mult=0.9)], txt=['Buildings cost 10% less wood', 'Bersaglieri and Redshirts'], un=[
    U('vu_bersaglieri', 'Bersaglieri', '🪶', 'archer', spd=1.2, atk=1.1, gold=15), U('vu_redshirt', 'Redshirt', '❤️', 'militia', hp=1.2, atk=1.15, gold=15)]),
 'papal': dict(name='Maltese', fx=[dict(stat='armor', who='military', add=1)], txt=['+1 armor for all military units', 'Hospitaller knights'], un=[
    U('vu_hospitaller', 'Knight Hospitaller', '✚', 'knight', hp=1.2, atk=1.15, gold=30), U('vu_maltese_guard', 'Maltese Guard', '🛡️', 'hand_cannoneer', hp=1.3, atk=1.0, gold=20)]),
 'poles': dict(name='Americans', fx=[dict(stat='hp', who='villager', mult=1.15)], txt=['Settlers have +15% HP', 'Minutemen and Rough Riders'], un=[
    U('vu_minuteman', 'Minuteman', '🔔', 'archer', atk=1.15, rng=1.1, gold=10), U('vu_rough_rider', 'Rough Rider', '🤠', 'scout', hp=1.3, atk=1.3, gold=25)]),
 'lithuanians': dict(name='Canadians', fx=[dict(stat='speed', who='villager', mult=1.08)], txt=['Settlers move 8% faster', 'Voyageurs and Mounties'], un=[
    U('vu_voyageur', 'Voyageur', '🛶', 'archer', spd=1.1, atk=1.15, gold=10), U('vu_mountie', 'Mountie', '🍁', 'camel_rider', hp=1.2, atk=1.2, gold=20)]),
 'catalans': dict(name='Mexicans', fx=[dict(stat='hp', who='cavalry', mult=1.1)], txt=['+10% cavalry HP', 'Soldados and Charro Lancers'], un=[
    U('vu_soldado', 'Soldado', '🌵', 'militia', hp=1.2, atk=1.15, gold=15), U('vu_charro', 'Charro Lancer', '🐎', 'scout', hp=1.3, atk=1.3, gold=25)]),
 'japanese': dict(name='Japanese', fx=[dict(stat='atk', who='melee', mult=1.12)], txt=['+12% melee attack', 'Ashigaru guns and Samurai riders'], un=[
    U('vu_ashigaru', 'Ashigaru', '🎌', 'militia', hp=1.1, atk=1.2, gold=15), U('vu_samurai_rider', 'Samurai Cavalry', '⚔️', 'knight', hp=1.1, atk=1.3, gold=30)]),
 'chinese': dict(name='Chinese', fx=[dict(stat='cost', who='military', res='food', mult=0.9)], txt=['Military units cost 10% less food', 'Banner Army and Qing cavalry'], un=[
    U('vu_banner_army', 'Banner Army', '🏮', 'militia', hp=1.15, atk=1.15, gold=15), U('vu_qing_horse', 'Qing Cavalry', '🐎', 'scout', hp=1.25, atk=1.3, gold=20)]),
 'indians': dict(name='Indians', fx=[dict(stat='hp', who='military', mult=1.06), dict(stat='cost', who='villager', mult=0.95)], txt=['+6% military HP, Settlers cost 5% less', 'Sepoys and Sowars'], un=[
    U('vu_sepoy', 'Sepoy', '🔴', 'militia', hp=1.2, atk=1.1, gold=10), U('vu_sowar', 'Sowar', '🐎', 'scout', hp=1.3, atk=1.3, gold=20)]),
 'aztecs': dict(name='Aztecs', fx=[dict(stat='speed', who='infantry', mult=1.08)], txt=['+8% infantry speed', 'Arrow Knights and Eagle Runners'], un=[
    U('vu_arrow_knight', 'Arrow Knight', '🏹', 'archer', rng=1.1, atk=1.2, hp=1.1, gold=15), U('vu_eagle_runner', 'Eagle Runner', '🦅', 'scout', spd=1.2, atk=1.2, gold=15)]),
 'incas': dict(name='Inca', fx=[dict(stat='hp', who='infantry', mult=1.1)], txt=['+10% infantry HP', 'Bolas Warriors and Huaraca Slingers'], un=[
    U('vu_bolas_warrior', 'Bolas Warrior', '🪢', 'archer', atk=1.15, spd=1.1, gold=10), U('vu_huaraca', 'Huaraca Slinger', '🌀', 'militia', rng=1.1, atk=1.15, gold=10)]),
 'ethiopians': dict(name='Ethiopians', fx=[dict(stat='armor', who='infantry', add=1)], txt=['+1 armor for infantry', 'Neftenya and Gascenya riders'], un=[
    U('vu_neftenya', 'Neftenya Musketeer', '🔫', 'militia', hp=1.2, atk=1.2, gold=15), U('vu_gascenya', 'Gascenya Rider', '🐎', 'scout', hp=1.2, atk=1.3, spd=1.05, gold=15)]),
 'malians': dict(name='Hausa', fx=[dict(stat='speed', who='cavalry', mult=1.08)], txt=['+8% cavalry speed', 'Gunners and Lifidi Knights'], un=[
    U('vu_hausa_gunner', 'Hausa Gunner', '🔫', 'archer', atk=1.15, rng=1.1, gold=10), U('vu_lifidi', 'Lifidi Knight', '🐴', 'knight', hp=1.15, atk=1.2, gold=25)]),
 'cumans': dict(name='Lakota', fx=[dict(stat='speed', who='cavalry', mult=1.1)], txt=['+10% cavalry speed', 'Wakina riflemen and Axe Riders'], un=[
    U('vu_wakina', 'Wakina Rifleman', '🪶', 'archer', atk=1.15, spd=1.1, gold=10), U('vu_axe_rider', 'Axe Rider', '🪓', 'scout', atk=1.5, hp=1.2, gold=15)]),
 'mapuche': dict(name='Haudenosaunee', fx=[dict(stat='hp', who='infantry', mult=1.08), dict(stat='speed', who='infantry', mult=1.05)], txt=['+8% infantry HP, +5% infantry speed', 'Mohawk warriors and Aenna blowgunners'], un=[
    U('vu_mohawk', 'Mohawk Warrior', '🪓', 'spearman', atk=1.5, hp=1.2, spd=1.1, gold=15), U('vu_aenna', 'Aenna Rifleman', '🌲', 'archer', rng=1.1, atk=1.1, gold=10)]),
}
SLOT = {  # slot id -> (sprite base, style, kind)
 'militia': ('musketeer', 'gun', 'i'), 'spearman': ('pikeman', 'pike', 'i'), 'archer': ('rifleman', 'gun', 'i'), 'hand_cannoneer': ('grenadier', 'gun', 'i'),
 'scout': ('hussar', 'sword', 'c'), 'knight': ('cuirassier', 'lance', 'c'), 'camel_rider': ('dragoon', 'lance', 'c'),
 'scorpion': ('falconet', 'mang', 'w'), 'mangonel': ('cannon', 'mang', 'w'), 'trebuchet': ('mortar', 'mang', 'w'), 'bombard_cannon': ('heavy_cannon', 'mang', 'w')}
# sprite file stem used when baking: v_<stem>
STEM = {'musketeer': 'v_musketeer', 'pikeman': 'v_pikeman', 'rifleman': 'v_rifleman', 'grenadier': 'v_grenadier', 'hussar': 'v_hussar', 'cuirassier': 'v_cuirassier', 'dragoon': 'v_dragoon',
        'falconet': 'v_falconet', 'cannon': 'v_cannon', 'mortar': 'v_mortar', 'heavy_cannon': 'v_heavy_cannon'}
json.dump(dict(nations=R, slot=SLOT, stem=STEM), open('/home/claude/work/vic_roster.json', 'w'), indent=1)
print(len(R), 'nations', sum(len(v['un']) for v in R.values()), 'uniques')
