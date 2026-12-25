// ======================================================================
// 0.6.0 — VICTORIAN ERA (AoE III style peoples). Off by default.
//   · toggle in Settings > "Game mode" (and a chip on the main menu); the page reloads
//   · 23 peoples (they ride on carrier ids so flags, AI, sprites and building looks keep working)
//   · NO STONE: only wood, food, gold, coal, iron. Stone nodes become iron ore, stone costs become iron.
//   · musketeers, pikemen, riflemen, grenadiers, hussars, dragoons, cuirassiers, falconets, field cannons, mortars, heavy cannons + 2 unique units per people
// ======================================================================
(function () {
    'use strict';
    const KEY = 'eaw_victorian';
    const ROSTER = {"nations":{"britons":{"name":"British","fx":[{"stat":"range","who":"ranged","mult":1.1}],"txt":["+10% range for all gunpowder & ranged units","Skirmishers, Longbowmen and the Royal Navy"],"lacks":["spearman","knight","bombard_cannon"],"ren":{"archer":"Skirmisher"},"ages":{},"un":[{"id":"vu_redcoat_guard","name":"Guards Grenadier","icon":"\ud83d\udc82","cls":"gren","bld":"fort","age":3,"old":true,"fort":true,"mods":{"hp":1.25,"atk":1.1,"gold":15},"style":"gun","kind":"i"},{"id":"vu_highland_rifle","name":"Highland Sharpshooter","icon":"\ud83c\udff4","cls":"rifle","bld":"fort","age":3,"old":true,"fort":true,"mods":{"rng":1.15,"atk":1.2,"gold":20},"style":"gun","kind":"i"},{"id":"v_longbowman","name":"Longbowman","icon":"\ud83c\udff9","cls":"bow","bld":"range","age":2,"old":false,"fort":false,"mods":{},"spec":{"role":"bow","hat":"slouch","coat":"#6a7a4a","pants":null,"hc":{"hc1":"#4a3a24","hc2":"#6a7a4a"},"ex":{},"skin":null},"style":"bow","kind":"i","role":"bow"},{"id":"v_rocket","name":"Rocket","icon":"\ud83d\ude80","cls":"rocket","bld":"foundry","age":4,"old":false,"fort":false,"mods":{},"shared":"rocket","style":"mang","kind":"w"}]},"franks":{"name":"French","fx":[{"stat":"atk","who":"cavalry","mult":1.12},{"stat":"hp","who":"cavalry","mult":1.1}],"txt":["+12% cavalry attack, +10% cavalry HP","Coureurs des Bois, Cuirassiers and fine artillery"],"lacks":["hand_cannoneer"],"ren":{"archer":"Skirmisher"},"ages":{},"un":[{"id":"vu_voltigeur","name":"Voltigeur","icon":"\ud83c\udf96\ufe0f","cls":"rifle","bld":"fort","age":3,"old":true,"fort":true,"mods":{"spd":1.12,"atk":1.1,"gold":15},"style":"gun","kind":"i"},{"id":"vu_old_guard","name":"Old Guard","icon":"\ud83d\udc3b","cls":"gren","bld":"fort","age":3,"old":true,"fort":true,"mods":{"hp":1.35,"atk":1.2,"gold":25},"style":"gun","kind":"i"},{"id":"v_coureur","name":"Coureur des Bois","icon":"\ud83e\udd8c","cls":"rifle","bld":"range","age":2,"old":false,"fort":false,"mods":{},"spec":{"role":"rifle","hat":"hood","coat":"#7a5a3a","pants":"#5a4a30","hc":{"hc1":"#7a5a3a"},"ex":{},"skin":null},"style":"gun","kind":"i","role":"rifle"}]},"spanish":{"name":"Spanish","fx":[{"stat":"hp","who":"military","mult":1.08}],"txt":["+8% HP for all military units","Rodeleros, Lanceros and Guerrilleros"],"lacks":["hand_cannoneer","scout","bombard_cannon"],"ren":{"archer":"Skirmisher","knight":"Lancer"},"ages":{},"un":[{"id":"vu_guerrilla","name":"Guerrillero","icon":"\ud83d\udde1\ufe0f","cls":"rifle","bld":"fort","age":3,"old":true,"fort":true,"mods":{"spd":1.15,"hp":1.1},"style":"gun","kind":"i"},{"id":"vu_lancero","name":"Lancero","icon":"\ud83d\udc0e","cls":"hcav","bld":"fort","age":3,"old":true,"fort":true,"mods":{"hp":1.3,"atk":1.4,"gold":25},"style":"sword","kind":"c"},{"id":"v_rodelero","name":"Rodelero","icon":"\ud83d\udee1\ufe0f","cls":"sword","bld":"barracks","age":1,"old":false,"fort":false,"mods":{},"spec":{"role":"sword","hat":"bicorne","coat":"#8a2a2a","pants":"#e4dcc4","hc":{},"ex":{"shield":"round","shcol":["#6a3a1a","#c9a24a"]},"skin":null},"style":"sword","kind":"i","role":"sword"}]},"portuguese":{"name":"Portuguese","fx":[{"stat":"range","who":"siege","mult":1.15}],"txt":["+15% artillery range","Organ Guns, Cassadores and Royal Dragoons"],"lacks":["scout","knight","hand_cannoneer"],"ren":{"archer":"Cassador"},"ages":{},"un":[{"id":"vu_dragao_real","name":"Drag\u00e3o Real","icon":"\ud83c\udfc7","cls":"drag","bld":"fort","age":3,"old":true,"fort":true,"mods":{"hp":1.2,"atk":1.15,"gold":20},"style":"lance","kind":"c"},{"id":"v_organ","name":"Organ Gun","icon":"\ud83c\udfba","cls":"organ","bld":"foundry","age":2,"old":false,"fort":false,"mods":{},"shared":"organ","style":"mang","kind":"w"}]},"burgundians":{"name":"Dutch","fx":[{"stat":"cost","who":"villager","mult":0.9}],"txt":["Settlers cost 10% less","Halberdiers, Ruyters and rich bankers"],"lacks":["spearman","scout","hand_cannoneer"],"ren":{"archer":"Skirmisher"},"ages":{},"un":[{"id":"vu_stadholder_guard","name":"Stadholder Guard","icon":"\ud83e\udde1","cls":"gren","bld":"fort","age":3,"old":true,"fort":true,"mods":{"hp":1.25,"atk":1.1,"gold":20},"style":"gun","kind":"i"},{"id":"vu_ruyter","name":"Ruyter","icon":"\ud83c\udfc7","cls":"drag","bld":"stable","age":2,"old":true,"fort":false,"mods":{"hp":1.15,"atk":1.2,"gold":15},"style":"lance","kind":"c"},{"id":"v_halberdier","name":"Halberdier","icon":"\ud83e\ude93","cls":"polearm","bld":"barracks","age":1,"old":false,"fort":false,"mods":{},"spec":{"role":"polearm","hat":"tricorne","coat":"#1f3a66","pants":"#e6e1d3","hc":{},"ex":{},"skin":null},"style":"polearm","kind":"i","role":"polearm"}]},"teutons":{"name":"Germans","fx":[{"stat":"atk","who":"infantry","mult":1.1}],"txt":["+10% infantry attack","Doppels\u00f6ldners, Uhlans and J\u00e4gers"],"lacks":["spearman","scout","hand_cannoneer"],"ren":{"archer":"Skirmisher"},"ages":{},"un":[{"id":"vu_jaeger","name":"J\u00e4ger","icon":"\ud83e\udd8c","cls":"rifle","bld":"fort","age":3,"old":true,"fort":true,"mods":{"rng":1.1,"atk":1.2,"gold":15},"style":"gun","kind":"i"},{"id":"vu_uhlan","name":"Uhlan","icon":"\ud83d\udc0e","cls":"hcav","bld":"stable","age":2,"old":true,"fort":false,"mods":{"hp":1.25,"atk":1.35,"gold":25},"style":"sword","kind":"c"},{"id":"v_doppel","name":"Doppels\u00f6ldner","icon":"\u2694\ufe0f","cls":"heavy","bld":"barracks","age":2,"old":false,"fort":false,"mods":{},"spec":{"role":"sword","hat":"pickel","coat":"#8a2a2a","pants":"#c9a24a","hc":{},"ex":{"great":true,"two":true,"swl":1.3,"sww":1.5},"skin":null},"style":"sword","kind":"i","role":"sword"}]},"slavs":{"name":"Russians","fx":[{"stat":"hp","who":"infantry","mult":1.12}],"txt":["+12% infantry HP","Streltsy, Cossacks, Oprichniks"],"lacks":["spearman","hand_cannoneer"],"ren":{"knight":"Oprichnik","archer":"Strelet"},"ages":{},"un":[{"id":"vu_streltsy","name":"Streltsy Guard","icon":"\ud83d\udd2b","cls":"musk","bld":"barracks","age":1,"old":true,"fort":false,"mods":{"hp":1.2,"atk":1.15,"gold":15},"style":"gun","kind":"i"},{"id":"vu_cossack","name":"Cossack","icon":"\ud83d\udc0e","cls":"hcav","bld":"stable","age":2,"old":true,"fort":false,"mods":{"spd":1.1,"atk":1.4,"hp":1.2,"gold":20},"style":"sword","kind":"c"},{"id":"v_cav_archer_ru","name":"Cavalry Archer","icon":"\ud83c\udff9","cls":"bcav","bld":"stable","age":2,"old":false,"fort":false,"mods":{},"spec":{"role":"cbow","hat":"kalpak","coat":"#3c5a38","pants":"#6a4a2a","hc":{},"ex":{},"skin":null},"style":"lance","kind":"c","role":"cbow"},{"id":"vu_old_believer","name":"Old Believer Guard","icon":"\u2626\ufe0f","cls":"gren","bld":"fort","age":3,"old":false,"fort":true,"mods":{"hp":1.3,"atk":1.1,"gold":20},"spec":{"role":"gren","hat":"mitre","coat":"#5a2a2a","pants":null,"hc":{},"ex":{},"skin":null},"style":"gun","kind":"i","role":"gren"}]},"turks":{"name":"Ottomans","fx":[{"stat":"hp","who":"siege","mult":1.15}],"txt":["+15% artillery HP","Janissaries, Abus Gunners and the Great Bombard"],"lacks":["militia","spearman","knight","camel_rider","scout"],"ren":{"archer":"Abus Gunner","hand_cannoneer":"Humbaraci"},"ages":{},"un":[{"id":"vu_janissary_v","name":"Janissary","icon":"\ud83c\udf19","cls":"musk","bld":"barracks","age":1,"old":true,"fort":false,"mods":{"hp":1.25,"atk":1.2,"gold":20},"style":"gun","kind":"i"},{"id":"vu_sipahi_v","name":"Sipahi","icon":"\ud83d\udc0e","cls":"hcav","bld":"stable","age":2,"old":true,"fort":false,"mods":{"hp":1.3,"atk":1.3,"gold":25},"style":"sword","kind":"c"},{"id":"v_azap","name":"Azap","icon":"\ud83d\udde1\ufe0f","cls":"sword","bld":"barracks","age":1,"old":false,"fort":false,"mods":{},"spec":{"role":"sword","hat":"fez","coat":"#6a2a2a","pants":"#e6e1d3","hc":{"hc1":"#b3262d"},"ex":{},"skin":null},"style":"sword","kind":"i","role":"sword"},{"id":"v_cav_archer_ot","name":"Cavalry Archer","icon":"\ud83c\udff9","cls":"bcav","bld":"stable","age":2,"old":false,"fort":false,"mods":{},"spec":{"role":"cbow","hat":"turban2","coat":"#2a3f7a","pants":"#b3262d","hc":{},"ex":{},"skin":null},"style":"lance","kind":"c","role":"cbow"},{"id":"v_deli","name":"Deli","icon":"\ud83d\udc34","cls":"hcav","bld":"fort","age":3,"old":false,"fort":true,"mods":{"hp":1.15,"atk":1.3,"gold":20},"spec":{"role":"hussar","hat":"kalpak","coat":"#2a3a1a","pants":null,"hc":{},"ex":{},"skin":null},"style":"sword","kind":"c","role":"hussar"},{"id":"v_great_bombard","name":"Great Bombard","icon":"\ud83d\udca3","cls":"bomb","bld":"foundry","age":4,"old":false,"fort":false,"mods":{},"shared":"bigbombard","style":"mang","kind":"w"}]},"danes":{"name":"Swedes","fx":[{"stat":"speed","who":"infantry","mult":1.06}],"txt":["+6% infantry speed","Caroleans, Hakkapeliitta and Leather Cannons"],"lacks":["hand_cannoneer","knight"],"ren":{"archer":"Skirmisher"},"ages":{},"un":[{"id":"vu_carolean","name":"Carolean","icon":"\ud83d\udc51","cls":"musk","bld":"barracks","age":2,"old":true,"fort":false,"mods":{"hp":1.25,"atk":1.2,"gold":20},"style":"gun","kind":"i"},{"id":"vu_hakkapeliitta","name":"Hakkapeliitta","icon":"\ud83d\udc0e","cls":"hcav","bld":"stable","age":2,"old":true,"fort":false,"mods":{"hp":1.25,"atk":1.35,"spd":1.05,"gold":20},"style":"sword","kind":"c"},{"id":"v_leather","name":"Leather Cannon","icon":"\ud83d\udede","cls":"leather","bld":"foundry","age":2,"old":false,"fort":false,"mods":{},"shared":"leather","style":"mang","kind":"w"}]},"italians":{"name":"Italians","fx":[{"stat":"cost","who":"building","res":"wood","mult":0.9}],"txt":["Buildings cost 10% less wood","Bersaglieri, Pavisiers and Redshirts"],"lacks":["scout","camel_rider","hand_cannoneer"],"ren":{"archer":"Skirmisher"},"ages":{},"un":[{"id":"vu_bersaglieri","name":"Bersagliere","icon":"\ud83e\udeb6","cls":"rifle","bld":"fort","age":3,"old":true,"fort":true,"mods":{"spd":1.2,"atk":1.1,"gold":15},"style":"gun","kind":"i"},{"id":"vu_redshirt","name":"Redshirt","icon":"\u2764\ufe0f","cls":"musk","bld":"fort","age":3,"old":true,"fort":true,"mods":{"hp":1.2,"atk":1.15,"gold":15},"style":"gun","kind":"i"},{"id":"v_pavisier","name":"Pavisier","icon":"\ud83d\udee1\ufe0f","cls":"sword","bld":"barracks","age":1,"old":false,"fort":false,"mods":{},"spec":{"role":"sword","hat":"slouch","coat":"#2d6a3a","pants":"#e6e1d3","hc":{},"ex":{"shield":"big","shcol":["#e8e4d8","#2d6a3a"]},"skin":null},"style":"sword","kind":"i","role":"sword"}]},"papal":{"name":"Maltese","fx":[{"stat":"armor","who":"military","add":1}],"txt":["+1 armor for all military units","Hospitallers, Fire Throwers and Sentinels"],"lacks":["spearman","archer","scout","knight","hand_cannoneer"],"ren":{"militia":"Sentinel"},"ages":{},"un":[{"id":"v_hospitaller","name":"Hospitaller","icon":"\u271a","cls":"heavy","bld":"barracks","age":2,"old":false,"fort":false,"mods":{},"spec":{"role":"sword","hat":"cuir","coat":"#a8262c","pants":"#25201d","hc":{"hc1":"#aab0b8","hc2":"#a8262c"},"ex":{"great":true,"two":true,"swl":1.35,"sww":1.5,"plate":2},"skin":null},"style":"sword","kind":"i","role":"sword"},{"id":"v_arbalester","name":"Arbalester","icon":"\ud83c\udfaf","cls":"xbow","bld":"range","age":2,"old":false,"fort":false,"mods":{},"spec":{"role":"xbow","hat":"bicorne","coat":"#a8262c","pants":"#e6e1d3","hc":{},"ex":{},"skin":null},"style":"xbow","kind":"i","role":"xbow"},{"id":"v_fire_thrower","name":"Fire Thrower","icon":"\ud83d\udd25","cls":"flame","bld":"foundry","age":2,"old":false,"fort":false,"mods":{},"spec":{"role":"flame","hat":"bearskin","coat":"#a8262c","pants":"#25201d","hc":{},"ex":{},"skin":null},"style":"gun","kind":"i","role":"flame"},{"id":"vu_hospitaller","name":"Knight Hospitaller","icon":"\u271a","cls":"hcav","bld":"fort","age":3,"old":true,"fort":true,"mods":{"hp":1.2,"atk":1.15,"gold":30},"style":"lance","kind":"c"},{"id":"vu_maltese_guard","name":"Maltese Guard","icon":"\ud83d\udee1\ufe0f","cls":"gren","bld":"fort","age":3,"old":true,"fort":true,"mods":{"hp":1.3,"atk":1.0,"gold":20},"style":"gun","kind":"i"}]},"poles":{"name":"Americans","fx":[{"stat":"hp","who":"villager","mult":1.15}],"txt":["Settlers have +15% HP","Regulars, State Militia, Sharpshooters and Gatling Guns"],"lacks":["spearman","scout","knight","bombard_cannon"],"ren":{"militia":"Regular","archer":"Sharpshooter","camel_rider":"Carbine Cavalry"},"ages":{"archer":3,"camel_rider":2},"un":[{"id":"v_state_militia","name":"State Militia","icon":"\ud83d\udd14","cls":"lmusk","bld":"barracks","age":1,"old":false,"fort":false,"mods":{},"spec":{"role":"inf","hat":"slouch","coat":"#6a5a3a","pants":"#5a4a30","hc":{"hc1":"#4a3a24","hc2":"#6a5a3a"},"ex":{},"skin":null},"style":"gun","kind":"i","role":"inf"},{"id":"vu_rough_rider","name":"Rough Rider","icon":"\ud83e\udd20","cls":"hcav","bld":"fort","age":3,"old":true,"fort":true,"mods":{"hp":1.3,"atk":1.3,"gold":25},"style":"sword","kind":"c"},{"id":"v_gatling","name":"Gatling Gun","icon":"\u2699\ufe0f","cls":"gat","bld":"foundry","age":4,"old":false,"fort":false,"mods":{},"shared":"gatling","style":"mang","kind":"w"},{"id":"v_quaker","name":"Quaker Gun","icon":"\ud83e\udeb5","cls":"quaker","bld":"foundry","age":2,"old":false,"fort":false,"mods":{},"shared":"quaker","style":"mang","kind":"w"}]},"lithuanians":{"name":"Danes","fx":[],"txt":["Age-ups cost 20% less (but no revolution)","Snaphanes, Mounted Friskyttes, Espingols and Gunboats"],"lacks":["spearman","knight"],"ren":{"archer":"Skirmisher"},"ages":{},"un":[{"id":"v_snaphane","name":"Snaphane","icon":"\ud83d\udd2b","cls":"skirm","bld":"range","age":1,"old":false,"fort":false,"mods":{},"spec":{"role":"rifle","hat":"tricorne","coat":"#8a2a2a","pants":"#e6e1d3","hc":{"hc1":"#8a2a2a","hc2":"#e8e8e8"},"ex":{},"skin":null},"style":"gun","kind":"i","role":"rifle"},{"id":"v_friskytte","name":"Mounted Friskytte","icon":"\ud83d\udc0e","cls":"lcav","bld":"stable","age":2,"old":false,"fort":false,"mods":{},"spec":{"role":"cgun","hat":"tricorne","coat":"#8a2a2a","pants":"#e6e1d3","hc":{"hc1":"#8a2a2a","hc2":"#e8e8e8"},"ex":{},"skin":null},"style":"lance","kind":"c","role":"cgun"},{"id":"v_espingol","name":"Espingol","icon":"\ud83c\udfba","cls":"organ","bld":"foundry","age":2,"old":false,"fort":false,"mods":{},"shared":"organ","style":"mang","kind":"w"}]},"catalans":{"name":"Mexicans","fx":[{"stat":"hp","who":"cavalry","mult":1.1}],"txt":["+10% cavalry HP","Soldados, Salteadors and Chinacos"],"lacks":["militia","spearman","hand_cannoneer","knight"],"ren":{"archer":"Insurgente","scout":"Chinaco"},"ages":{},"un":[{"id":"vu_soldado","name":"Soldado","icon":"\ud83c\udf35","cls":"musk","bld":"barracks","age":1,"old":true,"fort":false,"mods":{"hp":1.2,"atk":1.15,"gold":15},"style":"gun","kind":"i"},{"id":"v_salteador","name":"Salteador","icon":"\ud83d\udd2a","cls":"light","bld":"barracks","age":1,"old":false,"fort":false,"mods":{},"spec":{"role":"cutlass","hat":"slouch","coat":"#6a3a2a","pants":"#e4dcc4","hc":{"hc1":"#3a2a1a","hc2":"#b3262d"},"ex":{},"skin":null},"style":"sword","kind":"i","role":"cutlass"},{"id":"vu_charro","name":"Charro Lancer","icon":"\ud83d\udc0e","cls":"hcav","bld":"fort","age":3,"old":true,"fort":true,"mods":{"hp":1.3,"atk":1.3,"gold":25},"style":"sword","kind":"c"}]},"japanese":{"name":"Japanese","fx":[{"stat":"atk","who":"melee","mult":1.12}],"txt":["+12% melee attack","Samurai, Ashigaru Musketeers, Yumi Archers and Yabusame"],"lacks":["spearman","archer","hand_cannoneer","scout","knight","camel_rider","scorpion","mangonel","bombard_cannon"],"ren":{"militia":"Ashigaru Musketeer","trebuchet":"Morutaru"},"ages":{},"un":[{"id":"v_samurai","name":"Samurai","icon":"\u2694\ufe0f","cls":"heavy","bld":"barracks","age":2,"old":false,"fort":false,"mods":{},"spec":{"role":"katana","hat":"kabuto","coat":"#2f3f6a","pants":"#3a3a44","hc":{"hc1":"#2f3f6a"},"ex":{"two":true,"great":false},"skin":null},"style":"great","kind":"i","role":"katana"},{"id":"v_yumi","name":"Yumi Archer","icon":"\ud83c\udff9","cls":"bow","bld":"range","age":1,"old":false,"fort":false,"mods":{},"spec":{"role":"bow","hat":"jingasa","coat":"#6a3a2a","pants":"#3a3a44","hc":{"hc1":"#3a2a1c"},"ex":{},"skin":null},"style":"bow","kind":"i","role":"bow"},{"id":"v_naginata_rider","name":"Naginata Rider","icon":"\ud83c\udfc7","cls":"hcav","bld":"stable","age":2,"old":false,"fort":false,"mods":{},"spec":{"role":"lancer","hat":"kabuto","coat":"#8a2a2a","pants":"#3a3a44","hc":{"hc1":"#8a2a2a"},"ex":{},"skin":null},"style":"lance","kind":"c","role":"lancer"},{"id":"v_yabusame","name":"Yabusame","icon":"\ud83c\udff9","cls":"bcav","bld":"stable","age":2,"old":false,"fort":false,"mods":{},"spec":{"role":"cbow","hat":"jingasa","coat":"#2f3f6a","pants":"#3a3a44","hc":{},"ex":{},"skin":null},"style":"lance","kind":"c","role":"cbow"},{"id":"vu_samurai_rider","name":"Daimyo Retainer","icon":"\ud83d\udc7a","cls":"hcav","bld":"fort","age":3,"old":true,"fort":true,"mods":{"hp":1.1,"atk":1.3,"gold":30},"style":"lance","kind":"c"},{"id":"v_flaming_arrow","name":"Flaming Arrow","icon":"\ud83d\udd25","cls":"rocket","bld":"foundry","age":3,"old":false,"fort":false,"mods":{},"shared":"rocket","style":"mang","kind":"w"}]},"chinese":{"name":"Chinese","fx":[{"stat":"cost","who":"military","res":"food","mult":0.9}],"txt":["Military units cost 10% less food","Chu Ko Nu, Flying Crows and the Steppe Riders"],"lacks":["militia","knight","camel_rider","scout","scorpion","mangonel","bombard_cannon"],"ren":{"spearman":"Qiang Pikeman","archer":"Arquebusier","hand_cannoneer":"Hand Mortar","trebuchet":"Mortar"},"ages":{},"un":[{"id":"v_chu_ko_nu","name":"Chu Ko Nu","icon":"\ud83c\udff9","cls":"xbow","bld":"range","age":2,"old":false,"fort":false,"mods":{},"spec":{"role":"xbow","hat":"jingasa","coat":"#2a5a8a","pants":"#3a3a44","hc":{},"ex":{"xb":0.85},"skin":null},"style":"xbow","kind":"i","role":"xbow"},{"id":"v_changdao","name":"Changdao Swordsman","icon":"\ud83d\udde1\ufe0f","cls":"heavy","bld":"barracks","age":2,"old":false,"fort":false,"mods":{},"spec":{"role":"sword","hat":"jingasa","coat":"#8a2a2a","pants":"#3a3a44","hc":{},"ex":{"great":true,"two":true,"swl":1.4,"sww":1.0},"skin":null},"style":"sword","kind":"i","role":"sword"},{"id":"v_iron_flail","name":"Iron Flail","icon":"\u26d3\ufe0f","cls":"mace","bld":"barracks","age":2,"old":false,"fort":false,"mods":{},"spec":{"role":"flail","hat":"jingasa","coat":"#2a5a8a","pants":"#3a3a44","hc":{},"ex":{"club":"flail"},"skin":null},"style":"sword","kind":"i","role":"flail"},{"id":"v_meteor_hammer","name":"Meteor Hammer","icon":"\u2604\ufe0f","cls":"mace","bld":"barracks","age":3,"old":false,"fort":false,"mods":{},"spec":{"role":"flail","hat":"jingasa","coat":"#b3262d","pants":"#3a3a44","hc":{},"ex":{"club":"flail","clubcol":"#3a2a1c"},"skin":null},"style":"sword","kind":"i","role":"flail"},{"id":"v_steppe_rider","name":"Steppe Rider","icon":"\ud83d\udc0e","cls":"hcav","bld":"stable","age":2,"old":false,"fort":false,"mods":{},"spec":{"role":"caxe","hat":"kalpak","coat":"#6a4a2a","pants":"#3a3a44","hc":{"hc1":"#3a2a1c","hc2":"#b3262d"},"ex":{},"skin":null},"style":"sword","kind":"c","role":"caxe"},{"id":"v_flamethrower","name":"Flamethrower","icon":"\ud83d\udd25","cls":"flame","bld":"foundry","age":3,"old":false,"fort":false,"mods":{},"spec":{"role":"flame","hat":"jingasa","coat":"#8a2a2a","pants":"#3a3a44","hc":{},"ex":{},"skin":null},"style":"gun","kind":"i","role":"flame"},{"id":"v_flying_crow","name":"Flying Crow","icon":"\ud83d\udc26","cls":"rocket","bld":"foundry","age":3,"old":false,"fort":false,"mods":{},"shared":"rocket","style":"mang","kind":"w"}]},"indians":{"name":"Indians","fx":[{"stat":"hp","who":"military","mult":1.06},{"stat":"cost","who":"villager","mult":0.95}],"txt":["+6% military HP, Settlers cost 5% less","Sepoys, Rajputs, Gurkhas, Sowars and War Elephants"],"lacks":["spearman","archer","hand_cannoneer","knight","camel_rider","scorpion","mangonel","bombard_cannon"],"ren":{"militia":"Sepoy","scout":"Sowar"},"ages":{},"un":[{"id":"v_rajput","name":"Rajput","icon":"\ud83d\udee1\ufe0f","cls":"heavy","bld":"barracks","age":2,"old":false,"fort":false,"mods":{},"spec":{"role":"sword","hat":"turban2","coat":"#e8d058","pants":"#e6e1d3","hc":{"hc1":"#b3262d"},"ex":{"shield":"round","shcol":["#2a3f7a","#d6b04a"]},"skin":null},"style":"sword","kind":"i","role":"sword"},{"id":"v_gurkha","name":"Gurkha","icon":"\ud83d\udd2a","cls":"light","bld":"barracks","age":2,"old":false,"fort":false,"mods":{},"spec":{"role":"cutlass","hat":"slouch","coat":"#2a4a2a","pants":"#2a4a2a","hc":{"hc1":"#2a4a2a","hc2":"#d6b04a"},"ex":{},"skin":null},"style":"sword","kind":"i","role":"cutlass"},{"id":"v_urumi","name":"Urumi Swordsman","icon":"\ud83c\udf00","cls":"melee","bld":"barracks","age":2,"old":false,"fort":false,"mods":{},"spec":{"role":"sword","hat":"turban2","coat":"#b3262d","pants":"#e6e1d3","hc":{},"ex":{"swl":1.3},"skin":null},"style":"sword","kind":"i","role":"sword"},{"id":"v_zamburak","name":"Zamburak","icon":"\ud83d\udc2a","cls":"camel","bld":"stable","age":2,"old":false,"fort":false,"mods":{},"spec":{"role":"camelgun","hat":"turban2","coat":"#b3262d","pants":"#e6e1d3","hc":{},"ex":{},"skin":null},"style":"lance","kind":"c","role":"camelgun"},{"id":"v_howdah","name":"Howdah","icon":"\ud83d\udc18","cls":"ele_h","bld":"stable","age":3,"old":false,"fort":false,"mods":{},"spec":{"role":"howdah","hat":"turban2","coat":"#b3262d","pants":"#e6e1d3","hc":{},"ex":{},"skin":null},"style":"lance","kind":"c","role":"howdah"},{"id":"v_mahout","name":"Mahout Lancer","icon":"\ud83d\udc18","cls":"ele_m","bld":"stable","age":3,"old":false,"fort":false,"mods":{},"spec":{"role":"mahout","hat":"turban2","coat":"#e8d058","pants":"#e6e1d3","hc":{},"ex":{},"skin":null},"style":"lance","kind":"c","role":"mahout"},{"id":"v_flail_ele","name":"Flail Elephant","icon":"\ud83d\udc18","cls":"ele_f","bld":"fort","age":4,"old":false,"fort":true,"mods":{},"spec":{"role":"flailele","hat":"turban2","coat":"#2a3f7a","pants":"#e6e1d3","hc":{},"ex":{},"skin":null},"style":"lance","kind":"c","role":"flailele"},{"id":"v_siege_ele","name":"Siege Elephant","icon":"\ud83d\udc18","cls":"ele_s","bld":"fort","age":4,"old":false,"fort":true,"mods":{},"spec":{"role":"siegeele","hat":"turban2","coat":"#b3262d","pants":"#e6e1d3","hc":{},"ex":{},"skin":null},"style":"lance","kind":"c","role":"siegeele"}]},"ethiopians":{"name":"Ethiopians","fx":[{"stat":"armor","who":"infantry","add":1}],"txt":["+1 armor for infantry","Neftenya, Gascenya, Oromo and Shotel Warriors"],"lacks":["spearman","archer","hand_cannoneer","knight","camel_rider","scorpion","mangonel","bombard_cannon"],"ren":{"militia":"Neftenya Musketeer","scout":"Oromo Warrior"},"ages":{},"un":[{"id":"v_gascenya","name":"Gascenya Warrior","icon":"\ud83d\udee1\ufe0f","cls":"spear","bld":"barracks","age":2,"old":false,"fort":false,"mods":{},"spec":{"role":"spear","hat":"headband","coat":"#e8e4d8","pants":"#e8e4d8","hc":{},"ex":{"shield":"round","shcol":["#2f6a42","#d6b04a"]},"skin":null},"style":"spear","kind":"i","role":"spear"},{"id":"v_shotel","name":"Shotel Warrior","icon":"\ud83c\udf19","cls":"heavy","bld":"barracks","age":2,"old":false,"fort":false,"mods":{},"spec":{"role":"shotel","hat":"headband","coat":"#e8e4d8","pants":"#e8e4d8","hc":{},"ex":{"shield":"round","shcol":["#b3262d","#e8e4d8"]},"skin":null},"style":"sword","kind":"i","role":"shotel"},{"id":"v_jav_rider_et","name":"Javelin Rider","icon":"\ud83d\udc0e","cls":"jcav","bld":"stable","age":2,"old":false,"fort":false,"mods":{},"spec":{"role":"cjav","hat":"headband","coat":"#e8e4d8","pants":"#e8e4d8","hc":{},"ex":{},"skin":null},"style":"lance","kind":"c","role":"cjav"},{"id":"vu_neftenya_royal","name":"Royal Neftenya","icon":"\ud83d\udc51","cls":"gren","bld":"fort","age":3,"old":false,"fort":true,"mods":{"hp":1.2,"atk":1.15,"gold":20},"spec":{"role":"gren","hat":"kepi","coat":"#2f6a42","pants":"#e8e4d8","hc":{},"ex":{},"skin":null},"style":"gun","kind":"i","role":"gren"}]},"malians":{"name":"Hausa","fx":[{"stat":"speed","who":"cavalry","mult":1.08}],"txt":["+8% cavalry speed","Fulani Archers, Lifidi Knights and Raiders"],"lacks":["spearman","hand_cannoneer","camel_rider","knight","mangonel","bombard_cannon"],"ren":{"archer":"Hausa Gunner","scout":"Raider"},"ages":{},"un":[{"id":"v_fulani","name":"Fulani Archer","icon":"\ud83c\udff9","cls":"bow","bld":"range","age":1,"old":false,"fort":false,"mods":{},"spec":{"role":"bow","hat":"turban2","coat":"#2a3a7a","pants":"#2a3a7a","hc":{"hc1":"#efe8d4"},"ex":{},"skin":null},"style":"bow","kind":"i","role":"bow"},{"id":"vu_lifidi","name":"Lifidi Knight","icon":"\ud83d\udc34","cls":"hcav","bld":"stable","age":2,"old":true,"fort":false,"mods":{"hp":1.15,"atk":1.2,"gold":25},"style":"lance","kind":"c"},{"id":"v_maigadi","name":"Maigadi","icon":"\ud83d\udee1\ufe0f","cls":"musk","bld":"fort","age":3,"old":false,"fort":true,"mods":{"hp":1.2,"atk":1.2,"gold":25},"spec":{"role":"inf","hat":"turban2","coat":"#e8e4d8","pants":"#2a3a7a","hc":{"hc1":"#2a3a7a"},"ex":{},"skin":null},"style":"gun","kind":"i","role":"inf"}]},"aztecs":{"name":"Aztecs","fx":[{"stat":"speed","who":"infantry","mult":1.08}],"txt":["+8% infantry speed","Jaguar, Eagle and Skull Knights, Puma Spearmen and Arrow Knights"],"lacks":["militia","spearman","archer","hand_cannoneer","scout","knight","camel_rider","scorpion","mangonel","bombard_cannon"],"ren":{"trebuchet":"Captured Mortar"},"ages":{},"un":[{"id":"v_puma","name":"Puma Spearman","icon":"\ud83d\udc06","cls":"spear","bld":"barracks","age":1,"old":false,"fort":false,"mods":{},"spec":{"role":"spear","hat":"headband","coat":"#c98a3a","pants":null,"hc":{"hc1":"#c0392b","hc2":"#d6b04a"},"ex":{"shield":"round","shcol":["#c0392b","#d6b04a"],"paint":"#2a8a6a"},"skin":null},"style":"spear","kind":"i","role":"spear"},{"id":"v_coyote","name":"Coyote Runner","icon":"\ud83d\udc3a","cls":"club","bld":"barracks","age":1,"old":false,"fort":false,"mods":{},"spec":{"role":"club","hat":"headband","coat":"#a86a2a","pants":null,"hc":{"hc1":"#2a8a6a"},"ex":{"club":"club"},"skin":null},"style":"sword","kind":"i","role":"club"},{"id":"v_otontin","name":"Otontin Slinger","icon":"\ud83c\udf00","cls":"sling","bld":"range","age":1,"old":false,"fort":false,"mods":{},"spec":{"role":"sling","hat":"headband","coat":"#c98a3a","pants":null,"hc":{"hc1":"#efe8d4"},"ex":{},"skin":null},"style":"jav","kind":"i","role":"sling"},{"id":"v_arrow_knight","name":"Arrow Knight","icon":"\ud83c\udff9","cls":"bow","bld":"range","age":3,"old":false,"fort":false,"mods":{},"spec":{"role":"bow","hat":"headdress","coat":"#c98a3a","pants":null,"hc":{"hc1":"#2a8a6a","hc2":"#d6b04a","hc3":"#c0392b"},"ex":{"paint":"#c0392b"},"skin":null},"style":"bow","kind":"i","role":"bow"},{"id":"v_eagle_knight","name":"Eagle Runner Knight","icon":"\ud83e\udd85","cls":"club","bld":"fort","age":3,"old":false,"fort":true,"mods":{"hp":1.1,"spd":1.1},"spec":{"role":"macua","hat":"eagle","coat":"#efe8d4","pants":null,"hc":{},"ex":{"club":"macua","shield":"round","shcol":["#efe8d4","#6a4a2a"]},"skin":null},"style":"sword","kind":"i","role":"macua"},{"id":"v_jaguar_knight","name":"Jaguar Prowl Knight","icon":"\ud83d\udc06","cls":"heavy","bld":"fort","age":3,"old":false,"fort":true,"mods":{},"spec":{"role":"macua","hat":"jaguar","coat":"#d79a2a","pants":null,"hc":{},"ex":{"club":"macua","shield":"big","shcol":["#d79a2a","#2a1a10"]},"skin":null},"style":"sword","kind":"i","role":"macua"},{"id":"v_skull_knight","name":"Skull Knight","icon":"\ud83d\udc80","cls":"heavy","bld":"fort","age":4,"old":false,"fort":true,"mods":{"hp":1.1},"spec":{"role":"mace","hat":"headdress","coat":"#2a2420","pants":null,"hc":{"hc1":"#2a2420","hc2":"#efe8d4","hc3":"#c0392b"},"ex":{"club":"mace","headcol":"#efe8d4","paint":"#efe8d4","clubcol":"#2a2420"},"skin":null},"style":"sword","kind":"i","role":"mace"}]},"incas":{"name":"Inca","fx":[{"stat":"hp","who":"infantry","mult":1.1}],"txt":["+10% infantry HP","Plumed Spearmen, Chimu Runners, Bolas Warriors and Huaraca Slingers"],"lacks":["militia","spearman","archer","hand_cannoneer","scout","knight","camel_rider","scorpion","mangonel","bombard_cannon","trebuchet"],"ren":{},"ages":{},"un":[{"id":"v_plumed","name":"Plumed Spearman","icon":"\ud83e\udeb6","cls":"spear","bld":"barracks","age":2,"old":false,"fort":false,"mods":{},"spec":{"role":"spear","hat":"headdress","coat":"#a83a2a","pants":null,"hc":{},"ex":{"shield":"round","shcol":["#a83a2a","#d6b04a"]},"skin":null},"style":"spear","kind":"i","role":"spear"},{"id":"v_chimu","name":"Chimu Runner","icon":"\ud83c\udfc3","cls":"mace","bld":"barracks","age":2,"old":false,"fort":false,"mods":{},"spec":{"role":"mace","hat":"headband","coat":"#8a4a2a","pants":null,"hc":{},"ex":{"club":"mace","headcol":"#8a8d92"},"skin":null},"style":"sword","kind":"i","role":"mace"},{"id":"v_jungle_bow","name":"Jungle Bowman","icon":"\ud83c\udff9","cls":"bow","bld":"range","age":2,"old":false,"fort":false,"mods":{},"spec":{"role":"bow","hat":"headband","coat":"#5a7a3a","pants":null,"hc":{"hc1":"#2a6a4a","hc2":"#d6b04a"},"ex":{"paint":"#2a6a4a"},"skin":null},"style":"bow","kind":"i","role":"bow"},{"id":"v_huaraca","name":"Huaraca Slinger","icon":"\ud83c\udf00","cls":"sling","bld":"range","age":2,"old":false,"fort":false,"mods":{},"spec":{"role":"sling","hat":"headband","coat":"#a83a2a","pants":null,"hc":{"hc1":"#d6b04a"},"ex":{},"skin":null},"style":"jav","kind":"i","role":"sling"},{"id":"v_bolas","name":"Bolas Warrior","icon":"\ud83e\udea2","cls":"throw","bld":"fort","age":3,"old":false,"fort":true,"mods":{"spd":1.1},"spec":{"role":"jav","hat":"headdress","coat":"#a83a2a","pants":null,"hc":{"hc1":"#c0392b","hc2":"#d6b04a","hc3":"#2a8a6a"},"ex":{"paint":"#c0392b"},"skin":null},"style":"jav","kind":"i","role":"jav"},{"id":"v_maceman","name":"Maceman","icon":"\ud83d\udd28","cls":"heavy","bld":"fort","age":3,"old":false,"fort":true,"mods":{},"spec":{"role":"mace","hat":"headdress","coat":"#d6b04a","pants":null,"hc":{},"ex":{"club":"mace","headcol":"#d6b04a","shield":"round","shcol":["#d6b04a","#a83a2a"]},"skin":null},"style":"sword","kind":"i","role":"mace"}]},"cumans":{"name":"Lakota","fx":[{"stat":"speed","who":"cavalry","mult":1.1}],"txt":["+10% cavalry speed","Cetan Bows, Axe Riders and Tokala Soldiers"],"lacks":["militia","spearman","hand_cannoneer","scout","knight","camel_rider","scorpion","mangonel","bombard_cannon"],"ren":{"trebuchet":"Captured Mortar","archer":"Wakina Rifleman"},"ages":{},"un":[{"id":"v_cetan","name":"Cetan Bow","icon":"\ud83c\udff9","cls":"bow","bld":"range","age":1,"old":false,"fort":false,"mods":{},"spec":{"role":"bow","hat":"headband","coat":"#b8935a","pants":null,"hc":{"hc1":"#c0392b","hc2":"#efe8d4"},"ex":{},"skin":null},"style":"bow","kind":"i","role":"bow"},{"id":"v_club_warrior","name":"Club Warrior","icon":"\ud83e\udeb5","cls":"club","bld":"barracks","age":1,"old":false,"fort":false,"mods":{},"spec":{"role":"club","hat":"headdress","coat":"#9a7a4a","pants":null,"hc":{"hc1":"#c0392b","hc2":"#efe8d4","hc3":"#2a8a6a"},"ex":{"club":"club"},"skin":null},"style":"sword","kind":"i","role":"club"},{"id":"v_axe_rider","name":"Axe Rider","icon":"\ud83e\ude93","cls":"lcav","bld":"stable","age":2,"old":false,"fort":false,"mods":{},"spec":{"role":"caxe","hat":"headdress","coat":"#b8935a","pants":null,"hc":{"hc1":"#c0392b","hc2":"#efe8d4","hc3":"#2a8a6a"},"ex":{},"skin":null},"style":"sword","kind":"c","role":"caxe"},{"id":"v_bow_rider","name":"Bow Rider","icon":"\ud83c\udff9","cls":"bcav","bld":"stable","age":2,"old":false,"fort":false,"mods":{},"spec":{"role":"cbow","hat":"headdress","coat":"#b8935a","pants":null,"hc":{"hc1":"#c0392b","hc2":"#d6b04a","hc3":"#efe8d4"},"ex":{},"skin":null},"style":"lance","kind":"c","role":"cbow"},{"id":"v_rifle_rider","name":"Rifle Rider","icon":"\ud83d\udd2b","cls":"gcav","bld":"stable","age":3,"old":false,"fort":false,"mods":{},"spec":{"role":"cgun","hat":"headdress","coat":"#b8935a","pants":null,"hc":{"hc1":"#2a6a4a","hc2":"#d6b04a","hc3":"#efe8d4"},"ex":{},"skin":null},"style":"lance","kind":"c","role":"cgun"},{"id":"v_tashunke","name":"Tashunke Prowler","icon":"\ud83d\udc3a","cls":"lcav","bld":"stable","age":2,"old":false,"fort":false,"mods":{"spd":1.1},"spec":{"role":"cjav","hat":"headband","coat":"#9a7a4a","pants":null,"hc":{"hc1":"#2a2420"},"ex":{},"skin":null},"style":"lance","kind":"c","role":"cjav"},{"id":"v_tokala","name":"Tokala Soldier","icon":"\ud83d\udc3a","cls":"heavy","bld":"fort","age":3,"old":false,"fort":true,"mods":{},"spec":{"role":"club","hat":"headdress","coat":"#8a6a3a","pants":null,"hc":{"hc1":"#2a2420","hc2":"#efe8d4","hc3":"#c0392b"},"ex":{"club":"club","clubcol":"#4a3a24","paint":"#2a2420"},"skin":null},"style":"sword","kind":"i","role":"club"}]},"mapuche":{"name":"Haudenosaunee","fx":[{"stat":"hp","who":"infantry","mult":1.08},{"stat":"speed","who":"infantry","mult":1.05}],"txt":["+8% infantry HP, +5% infantry speed","Aenna, Tomahawks, Forest Prowlers and Musket Riders"],"lacks":["militia","spearman","hand_cannoneer","scout","knight","camel_rider","scorpion","mangonel","bombard_cannon"],"ren":{"trebuchet":"Captured Mortar","archer":"Forest Prowler"},"ages":{"archer":3},"un":[{"id":"v_aenna","name":"Aenna","icon":"\ud83c\udff9","cls":"bow","bld":"range","age":2,"old":false,"fort":false,"mods":{},"spec":{"role":"bow","hat":"headband","coat":"#8a6a3a","pants":null,"hc":{"hc1":"#2a6a4a","hc2":"#d6b04a"},"ex":{},"skin":null},"style":"bow","kind":"i","role":"bow"},{"id":"v_tomahawk","name":"Tomahawk","icon":"\ud83e\ude93","cls":"throw","bld":"barracks","age":2,"old":false,"fort":false,"mods":{},"spec":{"role":"thrower","hat":"headband","coat":"#7a5a2a","pants":null,"hc":{"hc1":"#c0392b"},"ex":{},"skin":null},"style":"jav","kind":"i","role":"thrower"},{"id":"v_kanya","name":"Kanya Horseman","icon":"\ud83d\udc0e","cls":"lcav","bld":"stable","age":2,"old":false,"fort":false,"mods":{},"spec":{"role":"caxe","hat":"headband","coat":"#8a6a3a","pants":null,"hc":{"hc1":"#2a6a4a","hc2":"#d6b04a"},"ex":{},"skin":null},"style":"sword","kind":"c","role":"caxe"},{"id":"v_musket_rider","name":"Musket Rider","icon":"\ud83d\udd2b","cls":"gcav","bld":"stable","age":3,"old":false,"fort":false,"mods":{},"spec":{"role":"cgun","hat":"headband","coat":"#8a6a3a","pants":null,"hc":{"hc1":"#c0392b","hc2":"#efe8d4"},"ex":{},"skin":null},"style":"lance","kind":"c","role":"cgun"},{"id":"v_mohawk","name":"Mohawk Warrior","icon":"\ud83e\ude93","cls":"heavy","bld":"fort","age":3,"old":false,"fort":true,"mods":{"hp":1.1,"atk":1.2},"spec":{"role":"axe","hat":"headdress","coat":"#7a5a2a","pants":null,"hc":{"hc1":"#c0392b","hc2":"#2a2420","hc3":"#d6b04a"},"ex":{"paint":"#c0392b"},"skin":null},"style":"sword","kind":"i","role":"axe"}]}},"slot":{"militia":["musketeer","gun","i"],"spearman":["pikeman","pike","i"],"archer":["rifleman","gun","i"],"hand_cannoneer":["grenadier","gun","i"],"scout":["hussar","sword","c"],"knight":["cuirassier","lance","c"],"camel_rider":["dragoon","lance","c"],"scorpion":["falconet","mang","w"],"mangonel":["cannon","mang","w"],"trebuchet":["mortar","mang","w"],"bombard_cannon":["heavy_cannon","mang","w"]},"stem":{"musketeer":"v_musketeer","pikeman":"v_pikeman","rifleman":"v_rifleman","grenadier":"v_grenadier","hussar":"v_hussar","cuirassier":"v_cuirassier","dragoon":"v_dragoon","falconet":"v_falconet","cannon":"v_cannon","mortar":"v_mortar","heavy_cannon":"v_heavy_cannon"},"shared":{"v_rocket":"rocket","v_organ":"organ","v_great_bombard":"bigbombard","v_leather":"leather","v_gatling":"gatling","v_quaker":"quaker","v_espingol":"organ","v_flaming_arrow":"rocket","v_flying_crow":"rocket"}};
    let on = false; try { on = localStorage.getItem(KEY) === '1'; } catch (e) { }
    const V = window.G66 = { on, ROSTER };
    if (on) { try { if (window.G64) { G64.ancient = false; G64.setEra(false); } } catch (e) { } }
    V.set = function (v) {
        try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) { }
        if (v) { try { G64.setEra(false); } catch (e) { } }
        try { location.reload(); } catch (e) { }
    };
    // turning Ancient on turns Victorian off
    try { if (window.G64 && G64.setEra) { const se = G64.setEra; G64.setEra = function (a) { if (a) { try { localStorage.setItem(KEY, '0'); } catch (e) { } } return se.apply(this, arguments); }; } } catch (e) { }

    // ------------------------------------------------------------------ UI: settings tab + main-menu chip
    function settingsTab() {
        const modal = document.getElementById('settings-modal'); if (!modal) return;
        const tabs = modal.querySelector('.s22-tabs'), body = modal.querySelector('.s22-body');
        if (!tabs || !body || document.getElementById('s66tab')) return;
        const t = document.createElement('button'); t.type = 'button'; t.className = 's22-tab'; t.id = 's66tab'; t.textContent = '🎩 Game mode';
        const page = document.createElement('div'); page.className = 's22-page'; page.id = 's66page';
        const row = (title, desc, checked, fn) => {
            const r = document.createElement('div'); r.className = 's22-row';
            r.innerHTML = '<div class="s22-lab"><b>' + title + '</b><small>' + desc + '</small></div><div class="s22-ctl"><input type="checkbox" style="width:19px;height:19px"' + (checked ? ' checked' : '') + '></div>';
            const i = r.querySelector('input'); i.onchange = () => { if (!fn(i.checked)) i.checked = !i.checked; }; page.appendChild(r);
        };
        row('Use Victorian civs', 'Off by default. Plays an Age of Empires III style game: 23 peoples (British, French, Russians, Ottomans, Aztecs, Lakota …), musketeers, cavalry and cannons. Stone is removed: only wood, food, gold, coal and iron. The page reloads.', V.on, v => {
            if (!confirm(v ? 'Turn on Victorian civs?\n\n23 new peoples, black-powder armies, and NO stone (wood, food, gold, coal, iron only).\n\nThe page reloads.' : 'Go back to the medieval game?\n\nThe page reloads.')) return false;
            V.set(v); return true;
        });
        row('Ancient Era mode', 'Switches off Victorian. See the chip on the main menu for details.', !!(window.G64 && G64.ancient), v => {
            if (!confirm(v ? 'Turn on Ancient Era mode? (Victorian turns off.) The page reloads.' : 'Turn Ancient Era mode off? The page reloads.')) return false;
            try { G64.setEra(v); } catch (e) { } try { location.reload(); } catch (e) { } return true;
        });
        body.appendChild(page); tabs.appendChild(t);
        t.onclick = () => { body.querySelectorAll('.s22-page').forEach(p => p.classList.remove('on')); tabs.querySelectorAll('.s22-tab').forEach(x => x.classList.remove('on')); page.classList.add('on'); t.classList.add('on'); };
        tabs.querySelectorAll('.s22-tab').forEach(x => { if (x !== t) x.addEventListener('click', () => { page.classList.remove('on'); t.classList.remove('on'); }); });
    }
    function chip() {
        const c = document.createElement('div'); c.id = 'victorian-chip66';
        c.style.cssText = 'position:fixed;left:14px;bottom:84px;z-index:60;background:rgba(26,21,16,.92);border:1px solid #8a6d2f;color:#e9d9a8;border-radius:8px;padding:8px 12px;font:600 13px system-ui,sans-serif;cursor:pointer;max-width:290px;box-shadow:0 2px 10px rgba(0,0,0,.5);user-select:none';
        c.innerHTML = (V.on ? '🎩 Victorian civs: <span style="color:#7be07b">ON</span>' : '🎩 Victorian civs: <span style="color:#d98a8a">OFF</span>') + '<div style="font-weight:400;font-size:11px;opacity:.8;margin-top:3px">' + (V.on ? '23 AoE III peoples, no stone. Click to go back to medieval.' : 'Click to play the 23 Age of Empires III style peoples with muskets & cannons — no stone.') + '</div>';
        c.addEventListener('click', () => { if (!confirm(V.on ? 'Go back to the medieval game?\n\nThe page reloads.' : 'Turn on Victorian civs?\n\n23 peoples, black-powder armies, NO stone (wood, food, gold, coal, iron only).\n\nThe page reloads.')) return; V.set(!V.on); });
        document.body.appendChild(c);
        setInterval(() => {
            const a = document.getElementById('ancient-chip64'); c.style.display = a ? a.style.display : 'none';
            if (window.MOBILE65) { c.style.left = 'auto'; c.style.right = '10px'; c.style.bottom = '48px'; c.style.maxWidth = '210px'; c.style.padding = '5px 8px'; c.style.fontSize = '11px'; const d = c.querySelector('div'); if (d) d.style.display = 'none'; }
        }, 400);
    }
    const bootUI = () => { chip(); setInterval(settingsTab, 700); };
    if (document.body) bootUI(); else document.addEventListener('DOMContentLoaded', bootUI);
    if (!on) return;

    // ================================================================== VICTORIAN MODE
    const NAT = ROSTER.nations, SLOT = ROSTER.slot, CARR = Object.keys(NAT);
    window.SPR56_VP = {}; CARR.forEach(c => { SPR56_VP[c] = 1; });
    const setProp = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: true, configurable: true, writable: true });
    const lockName = (o, v) => Object.defineProperty(o, 'name', { enumerable: true, configurable: true, get() { return v; }, set(x) { } });

    // ---- 0. Victorian buildings (brick, slate, chimneys): one shared set, every people shows it
    (function () {
        const D = window.SPR55_DATA = window.SPR55_DATA || {};
        const KS = ['house', 'town_center', 'barracks', 'archery', 'stable', 'siege_ws', 'blacksmith', 'market', 'tower', 'monastery', 'university', 'castle', 'tavern', 'farm', 'mill', 'lumber', 'mining', 'dock', 'wonder'];
        CARR.forEach(c => KS.forEach(k => { try { Object.defineProperty(D, c + '/b_' + k + '_s', { configurable: true, enumerable: true, get() { return D['vicb/b_' + k + '_s']; }, set(v) { } }); } catch (e) { } }));
        const sc = document.createElement('script'); sc.async = true; sc.src = 'packs/vic_b.js?v=' + (window.SPR56_V || 1); document.head.appendChild(sc);
    })();

    // ---- 0b. one Victorian settler (waistcoat, slouch hat) for every people; same animations and tool sets as before
    (function () {
        const D = window.SPR55_DATA = window.SPR55_DATA || {};
        const NS = ['villager', 'villager_axe', 'villager_pick', 'villager_hammer', 'villager_rod', 'villager_basket', 'villager_c_wood', 'villager_c_stone', 'villager_c_gold', 'villager_c_food', 'villager_c_fish'];
        CARR.forEach(c => NS.forEach(k => { try { Object.defineProperty(D, c + '/' + k, { configurable: true, enumerable: true, get() { return D['vicv/' + k]; }, set(v) { } }); } catch (e) { } }));
        const sc = document.createElement('script'); sc.async = true; sc.src = 'packs/vic_v.js?v=' + (window.SPR56_V || 1); document.head.appendChild(sc);
    })();

    // ---- 1. peoples: only the 23 carriers are listed
    Object.keys(CIV_DEFS).forEach(k => { const v = CIV_DEFS[k]; Object.defineProperty(CIV_DEFS, k, { value: v, enumerable: CARR.includes(k), configurable: true, writable: true }); });

    // ---- 2. no stone
    const noStone = cost => { if (cost && cost.stone) { cost.iron = (cost.iron || 0) + Math.round(cost.stone * 0.8); delete cost.stone; } };
    [BUILDING_DEFS, UNIT_DEFS, RESEARCH_DEFS].forEach(T => Object.keys(T).forEach(k => { const d = T[k]; if (d && d.cost) { try { noStone(d.cost); } catch (e) { } } }));
    try { Object.keys(AGES).forEach(k => { if (AGES[k] && AGES[k].cost) noStone(AGES[k].cost); }); } catch (e) { }
    Object.keys(CIV_DEFS).forEach(k => { const c = CIV_DEFS[k]; (c.bonuses || []).forEach(e => { if (e.res === 'stone') e.res = 'iron'; }); });
    try { delete MKT18.stone; } catch (e) { }
    ['mining_camp'].forEach(b => { const B = BUILDING_DEFS[b]; if (B && B.researches) B.researches = B.researches.filter(t => !/stone/.test(t)); });
    try { if (BUILDING_DEFS.town_center.researches) BUILDING_DEFS.town_center.researches = BUILDING_DEFS.town_center.researches.filter(t => t !== 'stone_wall'); } catch (e) { }
    const _cf = createFactionObj;
    createFactionObj = function () {
        const f = _cf.apply(this, arguments);
        try { if (f && f.resources) { f.resources.stone = 0; f.resources.iron = (f.resources.iron || 0) + 80; f.resources.coal = (f.resources.coal || 0) + 40; } } catch (e) { }
        return f;
    };
    // stone veins that the map generators still place become iron ore
    function sweep() {
        try { resourcesList.forEach(r => { if (r.type === 'stone') { r.type = 'iron'; } }); } catch (e) { }
        try { Object.values(factions).forEach(f => { if (f && f.resources && f.resources.stone) { f.resources.iron = (f.resources.iron || 0) + f.resources.stone; f.resources.stone = 0; } }); } catch (e) { }
        const p = document.getElementById('res-stone'); if (p) { const pill = p.parentElement; if (pill && pill.style.display !== 'none') pill.style.display = 'none'; }
    }
    setInterval(sweep, 400);
    // the AI's worker split asked for stone: nothing is left to ask for
    try { const _fnr = findNearestResource; findNearestResource = function (x, y, t) { return _fnr.call(this, x, y, t === 'stone' ? 'iron' : t); }; } catch (e) { }

    // ---- 3. ages
    const AN = { 1: ['EXPLORATION AGE', 'Exploration Age', 'Commerce Age'], 2: ['COMMERCE AGE', 'Commerce Age', 'Fortress Age'], 3: ['FORTRESS AGE', 'Fortress Age', 'Industrial Age'], 4: ['INDUSTRIAL AGE', 'Industrial Age', null] };
    Object.keys(AN).forEach(k => { if (AGES[k]) { AGES[k].name = AN[k][0]; AGES[k].nextName = AN[k][2]; } });
    try { Object.assign(AGE_SHORT17, { 1: 'Exploration Age', 2: 'Commerce Age', 3: 'Fortress Age', 4: 'Industrial Age' }); } catch (e) { }
    try { Object.assign(AGE_NAMES, { 1: 'Exploration Age', 2: 'Commerce Age', 3: 'Fortress Age' }); } catch (e) { }

    // ---- 4. groups: gunpowder foot soldiers count as infantry; artillery is "siege"
    try {
        UNIT_GROUPS.infantry = (k, d) => !d.canGather && !d.isCavalry && !d.isPriest && !d.isSiege && !d.naval;
        UNIT_GROUPS.siege = (k, d) => !!d.isSiege;
    } catch (e) { }

    // ---- 5. the unit slots (musketeer, pikeman, …)
    window.__ORIG66 = {}; ['militia', 'spearman', 'archer', 'scout', 'knight', 'camel_rider', 'scorpion', 'cavalry_archer', 'war_elephant', 'bombard_cannon', 'hand_cannoneer'].forEach(k => { if (UNIT_DEFS[k]) __ORIG66[k] = JSON.parse(JSON.stringify(UNIT_DEFS[k])); });
    const S = {
        militia: dict => Object.assign(dict, { name: 'Musketeer', icon: '🔫', cost: { food: 50, wood: 30 }, trainTime: 9, hp: 72, atk: 12, armor: 1, range: 150, speed: 100, rof: 0.7, isRanged: true, projKind: 'shot', projSpeed: 520, ageReq: 1, bonusVs: [] }),
        spearman: dict => Object.assign(dict, { name: 'Pikeman', icon: '🔱', cost: { food: 40, wood: 25 }, trainTime: 8, hp: 85, atk: 8, armor: 2, range: 44, speed: 100, ageReq: 1, bonusVs: [{ vs: 'cavalry', add: 14 }] }),
        archer: dict => Object.assign(dict, { name: 'Rifleman', icon: '🎯', cost: { food: 35, wood: 25, coal: 15 }, trainTime: 9, hp: 58, atk: 15, armor: 0, range: 205, speed: 106, rof: 0.55, isRanged: true, projKind: 'shot', projSpeed: 600, ageReq: 2, bonusVs: [] }),
        hand_cannoneer: dict => Object.assign(dict, { name: 'Grenadier', icon: '💣', cost: { food: 50, gold: 25, iron: 20, coal: 25 }, trainTime: 11, hp: 85, atk: 22, armor: 1, range: 115, speed: 100, rof: 0.55, isRanged: true, splash: 34, radius: 14, projKind: 'shot', projSpeed: 420, ageReq: 3, bonusVs: [] }),
        scout: dict => Object.assign(dict, { name: 'Hussar', icon: '🐎', cost: { food: 70, gold: 20 }, trainTime: 10, hp: 115, atk: 12, armor: 2, speed: 165, ageReq: 1 }),
        knight: dict => Object.assign(dict, { name: 'Cuirassier', icon: '🐴', cost: { food: 75, gold: 50, iron: 35 }, trainTime: 14, hp: 205, atk: 21, armor: 5, speed: 135, ageReq: 3 }),
        camel_rider: dict => Object.assign(dict, { name: 'Dragoon', icon: '🏇', cost: { food: 65, wood: 10, gold: 25, coal: 15 }, trainTime: 12, hp: 112, atk: 13, armor: 1, range: 125, speed: 150, rof: 0.6, isRanged: true, isCavalry: true, isCamel: false, projKind: 'shot', projSpeed: 520, ageReq: 2, bonusVs: [] }),
        scorpion: dict => Object.assign(dict, { name: 'Falconet', icon: '💥', cost: { wood: 80, iron: 40, coal: 30 }, trainTime: 16, hp: 70, atk: 13, range: 235, speed: 84, rof: 0.6, isSiege: true, isRanged: true, splash: 30, radius: 14, projKind: 'cannon', projSpeed: 480, ageReq: 2, bonusVs: [{ vs: 'building', add: 6 }] }),
        mangonel: dict => Object.assign(dict, { name: 'Field Cannon', icon: '💥', cost: { wood: 120, iron: 60, coal: 55 }, trainTime: 20, hp: 95, atk: 24, range: 275, speed: 72, rof: 0.4, isSiege: true, isRanged: true, splash: 50, radius: 18, projKind: 'cannon', projSpeed: 440, ageReq: 3, bonusVs: [{ vs: 'building', add: 16 }] }),
        trebuchet: dict => Object.assign(dict, { name: 'Mortar', icon: '💣', cost: { wood: 140, iron: 90, coal: 90 }, trainTime: 24, hp: 90, atk: 30, range: 345, speed: 62, rof: 0.3, isSiege: true, isRanged: true, splash: 72, radius: 20, projKind: 'cannon', projSpeed: 330, ageReq: 3, bonusVs: [{ vs: 'building', add: 25 }] }),
        bombard_cannon: dict => Object.assign(dict, { name: 'Heavy Cannon', icon: '💣', cost: { wood: 200, iron: 130, coal: 150 }, trainTime: 28, hp: 145, atk: 40, range: 305, speed: 58, rof: 0.3, isSiege: true, isRanged: true, splash: 70, radius: 22, projKind: 'cannon', projSpeed: 380, ageReq: 4, bonusVs: [{ vs: 'building', add: 60 }] })
    };
    // capture the untouched medieval defs: nation units are cloned from these
    const NAME = {}, SLOTREN = {}, AGEOV = {};
    const SH_SHAPE = ROSTER.shared || {};
    const curCiv = () => { try { return factions.player && factions.player.civ; } catch (e) { return null; } };
    const civOfOwner = o => { try { return factions[o] && factions[o].civ; } catch (e) { return null; } };
    Object.keys(S).forEach(k => {
        const d = UNIT_DEFS[k]; if (!d) return; const t = S[k]({});
        Object.keys(t).forEach(kk => { if (kk === 'name') return; setProp(d, kk, t[kk]); });
        Object.defineProperty(d, 'name', { enumerable: true, configurable: true, get() { const r = SLOTREN[k]; const c = curCiv(); return (r && c && r[c]) || t.name; }, set(x) { } });
        NAME[k] = t.name; setProp(d, '__base48', t.name); delete d.reqTech;
    });
    lockName(UNIT_DEFS.villager, 'Settler'); NAME.villager = 'Settler';
    const nm66 = (owner, key) => { const r = SLOTREN[key]; const c = civOfOwner(owner); if (r && c && r[c]) return r[c]; return NAME[key]; };
    try { const un = window.UNITNAME30; window.UNITNAME30 = function (owner, key) { if (NAME[key]) return nm66(owner, key); return un ? un(owner, key) : (UNIT_DEFS[key] || {}).name; }; } catch (e) { }

    // ---- 5b. unit classes: how each kind of soldier behaves (base def + stat tweaks)
    const SO = (slot, o) => [slot, d => Object.assign(S[slot](d), o)];
    const AR = o => ['archer', d => Object.assign(d, { ageReq: 1, isRanged: true }, o)];
    const MI = o => ['militia', d => Object.assign(d, { ageReq: 1 }, o)];
    const AT = o => ['scorpion', d => Object.assign(d, { isSiege: true, isRanged: true, projKind: 'cannon', bonusVs: [{ vs: 'building', add: 8 }] }, o)];
    const EL = (o, ranged) => ['war_elephant', d => Object.assign(d, { ageReq: 3, isCavalry: true }, ranged ? { isRanged: true } : {}, o)];
    const CT = {
        musk: ['militia', S.militia], pike: ['spearman', S.spearman], rifle: ['archer', S.archer], gren: ['hand_cannoneer', S.hand_cannoneer], hus: ['scout', S.scout], cuir: ['knight', S.knight], drag: ['camel_rider', S.camel_rider],
        lmusk: SO('militia', { cost: { food: 40, wood: 25 }, hp: 62, atk: 10, range: 140, speed: 104 }),
        skirm: AR({ icon: '🪃', cost: { food: 35, wood: 30 }, trainTime: 7, hp: 60, atk: 9, armor: 1, range: 150, speed: 112, projKind: 'javelin' }),
        bow: AR({ cost: { food: 30, wood: 35 }, trainTime: 8, hp: 55, atk: 10, armor: 0, range: 185, speed: 108 }),
        sling: AR({ icon: '🌀', cost: { food: 35, wood: 20 }, trainTime: 7, hp: 50, atk: 9, armor: 0, range: 145, speed: 112, projKind: 'javelin' }),
        throw: AR({ icon: '🪓', cost: { food: 45, wood: 25 }, trainTime: 8, hp: 62, atk: 14, armor: 0, range: 95, speed: 114, projKind: 'javelin' }),
        xbow: AR({ cost: { food: 40, wood: 40, gold: 10 }, trainTime: 9, hp: 50, atk: 4, rof: 2.4, armor: 0, range: 150, speed: 106, ageReq: 2 }),
        flame: AR({ icon: '🔥', cost: { food: 45, coal: 30 }, trainTime: 10, hp: 85, atk: 7, rof: 2.0, armor: 1, range: 62, speed: 98, splash: 18, radius: 12, projKind: 'shot', ageReq: 2 }),
        melee: MI({ cost: { food: 50, gold: 15 }, hp: 88, atk: 12, armor: 1, range: 28, speed: 104 }),
        light: MI({ cost: { food: 45, wood: 15 }, hp: 70, atk: 11, armor: 0, range: 28, speed: 114 }),
        club: MI({ icon: '🪵', cost: { food: 45, gold: 10 }, hp: 80, atk: 13, armor: 0, range: 28, speed: 110 }),
        mace: MI({ icon: '🔨', cost: { food: 55, gold: 20 }, hp: 100, atk: 14, armor: 1, range: 28, speed: 104 }),
        sword: MI({ cost: { food: 50, gold: 20 }, hp: 95, atk: 13, armor: 2, range: 28, speed: 102 }),
        heavy: MI({ cost: { food: 65, gold: 40 }, trainTime: 12, hp: 125, atk: 19, armor: 3, range: 28, speed: 96 }),
        spear: ['spearman', d => Object.assign(d, { icon: '🔱', cost: { food: 40, wood: 25 }, hp: 78, atk: 8, armor: 1, range: 44, speed: 106, ageReq: 1, bonusVs: [{ vs: 'cavalry', add: 12 }] })],
        polearm: ['spearman', d => Object.assign(d, { icon: '🪓', cost: { food: 45, wood: 30, gold: 5 }, hp: 100, atk: 10, armor: 2, range: 46, speed: 98, ageReq: 1, bonusVs: [{ vs: 'cavalry', add: 16 }] })],
        hcav: ['knight', d => Object.assign(S.knight(d), { cost: { food: 75, gold: 35, iron: 10 }, hp: 150, atk: 17, armor: 3, speed: 150, ageReq: 2 })],
        lcav: ['scout', d => Object.assign(S.scout(d), { cost: { food: 65, gold: 15 }, hp: 105, atk: 14, armor: 1, speed: 168, ageReq: 1 })],
        bcav: ['cavalry_archer', d => Object.assign(d, { icon: '🏹', cost: { wood: 45, gold: 40 }, hp: 75, atk: 9, armor: 0, range: 160, speed: 150, ageReq: 2 })],
        jcav: ['cavalry_archer', d => Object.assign(d, { icon: '🎯', cost: { food: 55, wood: 30, gold: 20 }, hp: 90, atk: 11, armor: 1, range: 120, speed: 158, projKind: 'javelin', ageReq: 2 })],
        gcav: ['camel_rider', d => Object.assign(S.camel_rider(d), { name: 'x', cost: { food: 65, gold: 30, coal: 10 }, hp: 100, atk: 14, range: 135, speed: 150, ageReq: 3 })],
        camel: ['camel_rider', d => Object.assign(S.camel_rider(d), { name: 'x', icon: '🐪', cost: { food: 70, gold: 30, coal: 15 }, hp: 118, atk: 15, range: 130, speed: 142, isCamel: true, ageReq: 2 })],
        ele_m: EL({ icon: '🐘', cost: { food: 150, gold: 60, iron: 20 }, hp: 380, atk: 22, armor: 3, speed: 100 }),
        ele_h: EL({ icon: '🐘', cost: { food: 140, gold: 60, coal: 30 }, hp: 360, atk: 16, armor: 3, range: 150, rof: 0.7, speed: 98, projKind: 'shot', projSpeed: 520 }, true),
        ele_f: EL({ icon: '🐘', cost: { food: 200, gold: 100, iron: 60 }, hp: 540, atk: 32, armor: 5, speed: 92, ageReq: 4, splash: 30, radius: 18 }),
        ele_s: EL({ icon: '🐘', cost: { food: 180, gold: 90, iron: 60, coal: 60 }, hp: 420, atk: 34, armor: 3, range: 280, rof: 0.35, speed: 86, projKind: 'cannon', splash: 45, radius: 18, ageReq: 4, bonusVs: [{ vs: 'building', add: 20 }] }, true),
        rocket: AT({ icon: '🚀', cost: { wood: 100, iron: 40, coal: 60 }, trainTime: 18, hp: 60, atk: 20, range: 300, rof: 0.35, speed: 80, splash: 55, radius: 18, ageReq: 3 }),
        organ: AT({ icon: '🎺', cost: { wood: 110, iron: 50, coal: 40 }, trainTime: 17, hp: 80, atk: 6, rof: 2.0, range: 165, speed: 82, splash: 26, radius: 12, projKind: 'shot', ageReq: 2 }),
        leather: AT({ icon: '🛞', cost: { wood: 60, iron: 20, coal: 15 }, trainTime: 12, hp: 55, atk: 11, range: 215, rof: 0.6, speed: 90, splash: 24, radius: 12, ageReq: 2 }),
        quaker: AT({ icon: '🪵', cost: { wood: 50, iron: 15 }, trainTime: 10, hp: 40, atk: 9, range: 210, rof: 0.55, speed: 92, splash: 22, radius: 12, ageReq: 2 }),
        gat: AT({ icon: '⚙️', cost: { wood: 100, iron: 80, coal: 60 }, trainTime: 20, hp: 75, atk: 7, rof: 3.0, range: 190, speed: 80, splash: 14, radius: 10, projKind: 'shot', ageReq: 4 }),
        bomb: ['bombard_cannon', d => Object.assign(S.bombard_cannon(d), { name: 'x', icon: '💣', cost: { wood: 240, iron: 160, coal: 190 }, trainTime: 32, hp: 160, atk: 55, range: 330, rof: 0.22, speed: 50, splash: 90, radius: 24, ageReq: 4 })]
    };
    // ---- 6. each people's own units
    const BMAPT = { barracks: 'barracks', range: 'barracks', stable: 'stable', foundry: 'siege_workshop' };   // v78: one Barracks for melee AND ranged infantry (no separate Rifle Range)
    const OWN = {}, ALLIDS = [], OWNER = {};
    const ORIG = {}; ['militia', 'spearman', 'archer', 'scout', 'knight', 'camel_rider', 'scorpion', 'cavalry_archer', 'war_elephant', 'bombard_cannon', 'hand_cannoneer'].forEach(k => { if (window.__ORIG66 && __ORIG66[k]) ORIG[k] = __ORIG66[k]; });
    const BT = { barracks: ['militia', 'spearman'], archery_range: ['archer', 'hand_cannoneer'], stable: ['scout', 'camel_rider', 'knight'], siege_workshop: ['scorpion', 'mangonel', 'trebuchet', 'bombard_cannon'] };
    const castleList = [];
    CARR.forEach(c => {
        const n = NAT[c]; const fort = []; OWN[c] = [];
        n.un.forEach(u => {
            let d;
            if (u.shared) { const ct = CT[u.cls]; d = JSON.parse(JSON.stringify(ORIG[ct[0]])); ct[1](d); }
            else if (CT[u.cls]) { const ct = CT[u.cls]; d = JSON.parse(JSON.stringify(ORIG[ct[0]])); ct[1](d); }
            else { console.warn('[66] unknown class', u.cls, u.id); return; }
            delete d.isUnique; delete d.reqTech; delete d.name;
            lockName(d, u.name); const m = u.mods || {};
            d.ageReq = u.age; d.__nat66 = c; d.__cls66 = u.cls;
            if (m.hp) d.hp = Math.round(d.hp * m.hp); if (m.atk) d.atk = Math.round(d.atk * m.atk); if (m.spd) d.speed = Math.round(d.speed * m.spd); if (m.rng && d.range > 60) d.range = Math.round(d.range * m.rng);
            d.cost = Object.assign({}, d.cost); if (m.gold) d.cost.gold = (d.cost.gold || 0) + m.gold;
            if (u.icon && u.cls.indexOf('musk') < 0 && !/^(rifle|gren|hus|cuir|drag|pike)$/.test(u.cls)) d.icon = u.icon;
            d.cnt64 = d.cnt64 || 1;
            UNIT_DEFS[u.id] = d; NAME[u.id] = u.name; OWN[c].push(u.id); OWNER[u.id] = c;
            try { if (typeof SOLDIER !== 'undefined') { const bk = CT[u.cls][0]; if (SOLDIER[bk]) SOLDIER[u.id] = SOLDIER[bk]; } } catch (e) { }
            if (u.fort) { d.isUnique = c; d.__unique66 = CT[u.cls][0]; d.ageReq = Math.max(u.age, 3); fort.push(u.id); castleList.push(u.id); }
            else { ALLIDS.push(u.id); const b = BMAPT[u.bld]; if (b && BT[b] && !BT[b].includes(u.id)) BT[b].push(u.id); }
        });
        // renamed generic units + age overrides, per people
        Object.keys(n.ren || {}).forEach(k => { (SLOTREN[k] = SLOTREN[k] || {})[c] = n.ren[k]; });
        Object.keys(n.ages || {}).forEach(k => { (AGEOV[c] = AGEOV[c] || {})[k] = n.ages[k]; });
        const cd = CIV_DEFS[c];
        cd.name = n.name; cd.units = fort; cd.techs = []; cd.team = []; cd.bonuses = n.fx.slice(); cd.noUnits = ['cavalry_archer', 'battering_ram', 'skirmisher', 'longbowman'].filter(x => UNIT_DEFS[x]); cd.noTechs = [];
        cd.bonusText = '• ' + n.txt.join('\n• ') + '\n• Your units: ' + n.un.map(u => u.name).join(', ') + '\n• No stone: wood, food, gold, coal & iron';
        cd.startVillagers = 0;
    });
    // hide each people's own units from everybody else; hide the generic units a people does not have
    const BASELACK = ['eagle_scout', 'cavalry_archer', 'battering_ram', 'skirmisher', 'crossbowman', 'arquebusier', 'war_elephant'];
    CARR.forEach(c => { CIV_DEFS[c].lacks = BASELACK.concat(NAT[c].lacks || [], ALLIDS.filter(id => OWNER[id] !== c)); });
    BUILDING_DEFS.castle.trains = castleList;
    try { BUILDING_DEFS.castle.name = 'Fort'; } catch (e) { }
    // ages that differ per people (e.g. Sharpshooters arrive in the third age)
    try { const _ult = unitLockText17; unitLockText17 = function (u, fac) { const r = _ult.apply(this, arguments); if (r) return r; const o = fac && AGEOV[fac.civ]; if (o && o[u] && (fac.age || 1) < o[u]) return 'Requires ' + ((window.AGE_SHORT17 && AGE_SHORT17[o[u]]) || ('Age ' + o[u])); return r; }; } catch (e) { }

    // v78: the old Rifle Range units (archers, hand cannoneers…) now train at the Barracks; the Range itself is gone
    BT.archery_range.forEach(k => { if (!BT.barracks.includes(k)) BT.barracks.push(k); }); BT.archery_range.length = 0;
    CARR.forEach(c => { const cd = CIV_DEFS[c]; cd.noBuildings = (cd.noBuildings || []).concat(['archery_range']); });
    // ---- 7. buildings
    const B = BUILDING_DEFS, setB = (k, o) => { if (B[k]) Object.assign(B[k], o); };
    setB('barracks', { name: 'Barracks', icon: '🏛️', trains: BT.barracks });
    setB('archery_range', { name: 'Rifle Range (unused)', icon: '🎯', trains: [], ageReq: 99 });
    setB('stable', { name: 'Cavalry Stable', trains: BT.stable, ageReq: 1 });
    setB('siege_workshop', { name: 'Artillery Foundry', icon: '💥', trains: BT.siege_workshop, ageReq: 2 });
    try { const rr = (B.archery_range.researches || []).slice(); B.barracks.researches = (B.barracks.researches || []).concat(rr.filter(t => !(B.barracks.researches || []).includes(t))); B.archery_range.researches = []; } catch (e) { }
    setB('castle', { name: 'Fort', icon: '🏯', cost: { wood: 200, iron: 360, gold: 100 }, ageReq: 3 });
    setB('university', { name: 'Academy' }); setB('blacksmith', { name: 'Armory' }); setB('monastery', { name: 'Church' }); setB('watch_tower', { name: 'Blockhouse' });
    setB('farm', { name: 'Plantation' }); setB('tavern', { name: 'Saloon' }); setB('market', { name: 'Market' }); setB('lumber_camp', { name: 'Lumber Camp' }); setB('town_center', { name: 'Town Center' });
    try { B.town_center.trains = ['villager']; } catch (e) { }
    // the computer players pick from what their people really has (never a unit another people owns)
    try {
        const _apu = aiPickUnit;
        aiPickUnit = function (fac, bld, fallback, chance) {
            const tr = (BUILDING_DEFS[bld.type].trains || []).filter(k => UNIT_DEFS[k] && !civLacks(fac.civ, k) && !(typeof unitLockText17 === 'function' && unitLockText17(k, fac)));
            if (!tr.length) return _apu.apply(this, arguments);
            const own = tr.filter(k => OWNER[k] === fac.civ || (UNIT_DEFS[k].isUnique === fac.civ));
            const pool = (own.length && Math.random() < 0.55) ? own : tr;
            const ok = pool.filter(k => canAfford(fac.id, unitCost(k, fac.id)));
            const pick = ok.length ? ok : pool; return pick[Math.floor(Math.random() * pick.length)];
        };
    } catch (e) { }
    // ---- 7b. the navy: AoE III ships with new 3D models; every people gets the ones it really had
    (function () {
        const D = window.SPR55_DATA = window.SPR55_DATA || {};
        const sc = document.createElement('script'); sc.async = true; sc.src = 'packs/vic_ships.js?v=' + (window.SPR56_V || 1); document.head.appendChild(sc);
        // [slot id, name, icon, sprite base (null = per-tier base below), stat tweaks, unique-to carrier]
        const NV = [
            ['fishing_ship', 'Fishing Boat', '⛵', 'ship_v_fish', {}],
            ['transport_ship', 'Fluyt', '🚢', 'ship_v_fluyt', {}],
            ['trade_cog', 'Merchantman', '🚢', 'ship_v_merch', {}],
            ['galley', 'Caravel', '⛵', ['ship_v_brig', ['war_galley', 'galleon']], { hp: 150, atk: 9, range: 190 }],
            ['fire_galley', 'Fire Brig', '🔥', ['ship_v_fire', ['fire_ship', 'fast_fire_ship']], {}],
            ['demo_raft', 'Powder Ketch', '💣', ['ship_v_ketch', ['demolition_ship', 'heavy_demolition_ship']], {}],
            ['cannon_galleon', 'Monitor', '🛡️', ['ship_v_mon', ['elite_cannon_galleon']], { ageReq: 4 }],
            ['longboat', 'Gunboat', '🔱', 'ship_v_gun', { hp: 140, atk: 8, range: 200, ageReq: 2, cost: { wood: 90, gold: 45 } }, 'lithuanians'],
            ['turtle_ship', 'Atakebune', '🏯', 'ship_v_atake', { ageReq: 3 }, 'japanese'],
            ['dromon', 'Xebec', '🏴‍☠️', 'ship_v_xebec', { ageReq: 2, cost: { wood: 100, gold: 60 } }, 'turks'],
            ['thirisadai', 'Dhow', '⛵', 'ship_v_dhow', { ageReq: 2 }, 'indians'],
            ['caravel', 'Junk', '🏮', 'ship_v_junk', { ageReq: 2 }, 'chinese'],
            ['v_war_canoe', 'War Canoe', '🛶', 'ship_v_canoe', { hp: 100, atk: 6, range: 140, ageReq: 1, cost: { wood: 80 } }, null, 'galley']
        ];
        const ALLSHIP = [], UNQ = {};
        NV.forEach(([id, name, icon, spr, tw, uq, clone]) => {
            if (clone) { UNIT_DEFS[id] = JSON.parse(JSON.stringify(UNIT_DEFS[clone])); delete UNIT_DEFS[id].isUnique; delete UNIT_DEFS[id].reqTech24; if (BUILDING_DEFS.dock.trains.indexOf(id) < 0) BUILDING_DEFS.dock.trains.push(id); }
            const d = UNIT_DEFS[id]; if (!d) return;
            lockName(d, name); d.icon = icon; NAME[id] = name; delete d.reqTech;
            Object.keys(tw).forEach(k => { d[k] = (k === 'cost') ? Object.assign({}, tw[k]) : tw[k]; });
            if (uq) { d.isUnique = uq; UNQ[id] = uq; OWNER[id] = uq; } else if (uq === undefined) { delete d.isUnique; }
            ALLSHIP.push(id);
            (window.__SHIPTABS || []).forEach(t => { t[id] = spr; });
        });
        // which people has which ships
        const EURO = ['fishing_ship', 'transport_ship', 'trade_cog', 'galley', 'fire_galley', 'demo_raft', 'cannon_galleon'];
        const NAVY = { turks: EURO.concat('dromon'), japanese: EURO.concat('turtle_ship'), indians: EURO.concat('thirisadai'), chinese: EURO.concat('caravel'), lithuanians: EURO.concat('longboat'),
            aztecs: ['fishing_ship', 'v_war_canoe'], incas: ['fishing_ship', 'v_war_canoe'], cumans: ['fishing_ship', 'v_war_canoe'], mapuche: ['fishing_ship', 'v_war_canoe'], ethiopians: [], malians: [] };
        CARR.forEach(c => { const ok = NAVY[c] || EURO; const lack = ALLSHIP.filter(id => ok.indexOf(id) < 0); CIV_DEFS[c].lacks = (CIV_DEFS[c].lacks || []).concat(lack); });
        V.NAVY = NAVY;
    })();

    const UN66 = {};
    CARR.forEach(c => { UN66[c] = {}; NAT[c].un.forEach(u => { UN66[c][u.id] = [u.cls, u.name]; }); });
    V.UN = UN66; V.OWN = OWN; V.OWNER = OWNER; V.SLOTREN = SLOTREN; V.CT = CT;

    // ---- 8. upgrades: AoE III names. Per-unit-line medieval upgrades become Veteran / Guard / Imperial group upgrades
    const E = (stat, who, add) => ({ stat, who, add });
    const TF = {
        // town center
        loom: ['Great Coat'], wheelbarrow: ['Water Power'], hand_cart: ['Steam Power'], town_watch: ['Town Watch'], town_patrol: ['Gas Lighting'], hunting_dogs: ['Steel Traps'], foraging_baskets: ['Cannery'],
        pack_mules: ['Mass Production'], sturdy_tools: ['Frontiersmen'], town_militia: ['Levy'],
        // lumber / mining / mill
        double_bit_axe: ['Gang Saw'], bow_saw: ['Log Flume'], two_man_saw: ['Circular Saw'], gold_mining: ['Placer Mines'], gold_shaft: ['Amalgamation'],
        horse_collar: ['Seed Drill'], heavy_plow: ['Artificial Fertilizer'], crop_rotation: ['Gardening'],
        // barracks
        man_at_arms: ['Veteran Infantry', 'Infantry have +10 HP and +2 attack', [E('hp', 'infantry', 10), E('atk', 'infantry', 2)]],
        long_swordsman: ['Guard Infantry', 'Infantry have +15 HP and +3 attack', [E('hp', 'infantry', 15), E('atk', 'infantry', 3)]],
        two_handed_swordsman: ['Imperial Infantry', 'Infantry have +15 HP, +3 attack and +1 armor', [E('hp', 'infantry', 15), E('atk', 'infantry', 3), E('armor', 'infantry', 1)]],
        squires: ['Military Drummers'], arson: ['Incendiary Grenades'], supplies: ['Conscription'], gambesons: ['Padded Coats'],
        // rifle range
        crossbowman: ['Veteran Marksmen', 'Gun and bow units have +10 HP and +2 attack', [E('hp', 'ranged', 10), E('atk', 'ranged', 2)]],
        arbalester: ['Guard Marksmen', 'Gun and bow units have +15 HP and +3 attack', [E('hp', 'ranged', 15), E('atk', 'ranged', 3)]],
        thumb_ring: ['Paper Cartridge'], parthian_tactics: ['Ranged Cavalry Caracole'], veteran_gunner: ['Veteran Grenadiers', 'Grenadiers: +30 HP, +8 attack'],
        // stable
        light_cavalry: ['Veteran Cavalry', 'Cavalry have +10 HP and +2 attack', [E('hp', 'cavalry', 10), E('atk', 'cavalry', 2)]],
        hussar: ['Guard Cavalry', 'Cavalry have +15 HP and +3 attack', [E('hp', 'cavalry', 15), E('atk', 'cavalry', 3)]],
        cavalier: ['Imperial Cavalry', 'Cavalry have +20 HP, +4 attack and +1 armor', [E('hp', 'cavalry', 20), E('atk', 'cavalry', 4), E('armor', 'cavalry', 1)]],
        bloodlines: ['Cavalry Breeding'], husbandry: ['Mass Cavalry'],
        // armory
        forging: ['Socket Bayonet'], iron_casting: ['Bayonet Drill'], blast_furnace: ['Bayonet Charge'], fletching: ['Flint Lock'], bodkin_arrow: ['Counter Infantry Rifling'], bracer: ['Rifled Barrels'],
        scale_mail: ['Infantry Breastplate'], chain_mail: ['Guard Breastplate'], plate_mail: ['Imperial Breastplate'], scale_barding: ['Cavalry Cuirass'], chain_barding: ['Guard Cuirass'], plate_barding: ['Imperial Cuirass'],
        padded_archer: ['Skirmisher Coats'], leather_archer: ['Guard Skirmisher Coats'], ring_archer: ['Imperial Skirmisher Coats'],
        // church
        sanctity: ['Bastion'], fervor: ['Mission Fervor'], block_printing: ['Mercantilism'], illumination: ['Standing Army'], cleric: ['Veteran Missionaries'], bishop: ['Guard Missionaries'],
        redemption: ['Mass Conversion'], atonement: ['Absolution'], herbal_medicine: ['Field Hospital'], faith: ['Fanaticism'], heresy: ['Inquisition'], theocracy: ['Divine Right'],
        // market
        caravan: ['Trade Routes'], coinage: ['Stock Exchange'], banking: ['Central Bank'], guilds: ['Trade Monopoly'],
        // academy
        masonry: ['Reinforced Walls'], architecture: ['Engineering Corps'], treadmill_crane: ['Steam Cranes'], ballistics: ['Rapid Fire'], heated_shot: ['Incendiary Rounds'], arrow_slits: ['Gun Ports'],
        guard_tower: ['Fortified Blockhouse'], keep: ['Heavy Blockhouse'], siege_engineers: ['Artillery Corps'], chemistry: ['Chemistry'],
        // dock
        gillnets: ['Fishing Nets'], careening: ['Copper Plating'], dry_dock: ['Steam Dry Dock'], shipwright: ['Ironclad Hulls'], war_galley: ['Frigates'], galleon: ['Ships of the Line'], fire_ship: ['Fire Brigs'],
        fast_fire_ship: ['Fast Fire Brigs'], demolition_ship: ['Powder Ketch'], heavy_demolition_ship: ['Heavy Powder Ketch'],
        // artillery foundry
        onager: ['Veteran Artillery', 'Artillery have +20 HP and +2 attack', [E('hp', 'siege', 20), E('atk', 'siege', 2)]],
        siege_onager: ['Guard Artillery', 'Artillery have +30 HP, +3 attack and +15 range', [E('hp', 'siege', 30), E('atk', 'siege', 3), E('range', 'siege', 15)]],
        heavy_scorpion: ["Gunner's Quadrant", 'Artillery reach 20 farther', [E('range', 'siege', 20)]],
        counterweight_trebuchet: ['Imperial Artillery', 'Artillery have +40 HP, +5 attack and +20 range', [E('hp', 'siege', 40), E('atk', 'siege', 5), E('range', 'siege', 20)]],
        siege_bombard: ['Heated Shot', 'Artillery deal +6 attack and bigger blasts', [E('atk', 'siege', 6)]]
    };
    const HIDE = new Set(['stone_wall', 'stone_mining', 'stone_shaft', 'fortified_wall', 'champion', 'pikeman', 'halberdier', 'macana_veteran', 'macana_champion', 'seasoned_scout', 'elite_skirmisher', 'heavy_cavalry_archer',
        'paladin_upgrade', 'heavy_camel', 'capped_ram', 'siege_ram']);
    Object.keys(TF).forEach(id => { const t = RESEARCH_DEFS[id]; if (!t) return; const r = TF[id]; try { setProp(t, 'name', r[0]); } catch (e) { } if (r[1]) t.desc = r[1]; if (r[2]) t.effects = r[2]; });
    // the Fort: four AoE III upgrades instead of the medieval civ techs
    const FORT = { hill_castle: ['Hill Castle', '🏰', { food: 300, wood: 250 }, 3, 'Buildings have +15% HP', [{ stat: 'hp', who: 'building', mult: 1.15 }]],
        mountain_castle: ['Mountain Castle', '⛰️', { food: 400, wood: 300, iron: 100 }, 3, 'Towers & forts deal +4 attack', [{ stat: 'atk', who: 'tower', add: 3 }]],
        revetment: ['Revetment', '🧱', { wood: 300, iron: 150 }, 3, 'Buildings have +15% more HP', [{ stat: 'hp', who: 'building', mult: 1.15 }]],
        star_fort: ['Star Fort', '⭐', { wood: 500, iron: 300, gold: 200 }, 4, 'Towers & forts deal +5 attack, buildings +15% HP', [{ stat: 'atk', who: 'tower', add: 5 }, { stat: 'hp', who: 'building', mult: 1.15 }]] };
    Object.keys(FORT).forEach(id => { const f = FORT[id]; RESEARCH_DEFS[id] = { name: f[0], icon: f[1], cost: f[2], time: 28, age: f[3], req: null, desc: f[4], effects: f[5], std: true }; });
    Object.keys(BUILDING_DEFS).forEach(bk => { const bd = BUILDING_DEFS[bk]; if (!bd.researches) return; bd.researches = bd.researches.filter(id => { const t = RESEARCH_DEFS[id]; return t && !HIDE.has(id) && !t.civReq && !/^elite_/.test(id); }); });
    BUILDING_DEFS.castle.researches = Object.keys(FORT);

    // ---- 9. cannon recoil: the gun kicks back when it fires, then rolls forward again; a puff of smoke
    (function () {
        const KICK = { scorpion: 5, mangonel: 8, trebuchet: 3, bombard_cannon: 11 };
        const BYCLS = { rocket: 2, organ: 3, leather: 5, quaker: 5, gat: 1.5, bomb: 13 };
        const rec = (u, def) => {
            if (!def || !def.isSiege || !def.isRanged) return null;
            const cd = u.attackCooldown || 0, now = performance.now() / 1000;
            if (cd > (u.__pcd66 || 0) + 0.04) { u.__rt66 = now; try { if (u.targetEntityId !== undefined || true) { const f = u.facing || 0, R = (u.radius || 12); spawnParticle(u.x + Math.cos(f) * R * 1.3, u.y + Math.sin(f) * R * 0.7 - 5, '#e9e6df', 4); spawnParticle(u.x + Math.cos(f) * R * 1.5, u.y + Math.sin(f) * R * 0.8 - 6, '#8a8780', 2); } } catch (e) { } }
            u.__pcd66 = cd;
            const t = now - (u.__rt66 || -9); if (t < 0 || t > 0.55) return null;
            const mag = (def.__cls66 && BYCLS[def.__cls66]) || KICK[u.type] || 6;
            const k = t < 0.06 ? t / 0.06 : Math.pow(1 - (t - 0.06) / 0.49, 2);
            const f = u.facing || 0, o = mag * k;
            return [-Math.cos(f) * o, -Math.sin(f) * o * 0.62 - (u.type === 'trebuchet' ? 1.5 * k : 0)];
        };
        const wrap = nm => { try { const o = window[nm] || eval(nm); } catch (e) { } };
        try { const _f9 = drawFoot9; drawFoot9 = function (u, def, fac, col) { const r = rec(u, def); if (!r) return _f9.apply(this, arguments); ctx.save(); ctx.translate(r[0], r[1]); try { return _f9.apply(this, arguments); } finally { ctx.restore(); } }; } catch (e) { console.warn('[66] recoil hook', e); }
    })();
    // ---- 11. Cossacks-style mines: ore is a patch on the ground; a Mine on it takes 10 workers (25 with upgrades) who walk in and vanish
    (function () {
        const ORES = ['gold', 'iron', 'coal'], CAPS = [10, 15, 20, 25], MR = 210, RATE = 0.7;
        const UPG = [null, { food: 500, gold: 300 }, { food: 800, gold: 500, wood: 400 }, { food: 1200, gold: 800, wood: 600 }];
        try { Object.assign(BUILDING_DEFS.mining_camp, { name: 'Mine', icon: '⛏️', cost: { wood: 100, gold: 100 } }); } catch (e) { }
        const isMine = b => b.type === 'mining_camp' && b.built;
        // v78: a Mine is built ON the ore patch, so ore (gold / iron / coal) must not count as "something in the way" for it (trees, berries and rock still do)
        try {
            const _ivm = isValidBuildLocation;
            isValidBuildLocation = function (wx, wy, size) {
                if (typeof buildPlacementType === 'undefined' || buildPlacementType !== 'mining_camp' || size !== BUILDING_DEFS.mining_camp.size) return _ivm(wx, wy, size);
                const hid = [];
                try { resourcesList.forEach(r => { if (ORES.indexOf(r.type) >= 0 && r.amount > 0 && Math.abs(r.x - wx) < size + 80 && Math.abs(r.y - wy) < size + 80) { hid.push([r, r.amount]); r.amount = 0; } }); } catch (e) { }
                try { return _ivm(wx, wy, size); } finally { hid.forEach(h => { h[0].amount = h[1]; }); }
            };
        } catch (e) { }
        const capOf = b => CAPS[Math.min(3, (b.lvl66 || 1) - 1)];
        const nodeOf = id => resourcesList.find(r => r.id === id);
        const MINED = new Set();
        let lastToast = 0; const say = (m, t) => { const n = performance.now(); if (n - lastToast > 2500) { lastToast = n; try { showToast(m, t || 'amber'); } catch (e) { } } };
        function cover(owner, node, needRoom) {
            let best = null, bd = 1e9;
            buildings.forEach(b => { if (b.owner !== owner || !isMine(b)) return; const d = Math.hypot(b.x - node.x, b.y - node.y); if (d > MR || d >= bd) return; if (needRoom && (b.in66 || []).length >= capOf(b)) return; best = b; bd = d; });
            return best;
        }
        function enter(u, b) {
            const f = factions[u.owner]; if (u.carryAmount && u.carryType && f) { f.resources[u.carryType] = (f.resources[u.carryType] || 0) + u.carryAmount; } u.carryAmount = 0;
            b.in66 = b.in66 || []; b.in66.push(u); MINED.add(b); garrisoned.add(u.id); const i = units.indexOf(u); if (i >= 0) units.splice(i, 1);
            selectedEntities = selectedEntities.filter(e => e.id !== u.id); delete u._toMine66; u.state = 'idle'; u.targetPos = null; u.targetEntityId = null;
            if (u.owner === 'player') try { SoundEngine.playSFX('ui'); } catch (e) { }
        }
        function eject(b, list) {
            list = list || (b.in66 || []).slice(); if (!b.in66) return 0;
            list.forEach((u, i) => {
                b.in66.splice(b.in66.indexOf(u), 1); garrisoned.delete(u.id); const a = Math.PI * 0.3 + i * 0.5;
                u.x = b.x + Math.cos(a) * (b.size / 2 + 22); u.y = b.y + Math.sin(a) * (b.size / 2 + 22) + 6; u.state = 'idle'; u.targetPos = null; u.targetEntityId = null; units.push(u);
                try { refreshUnitStats(u); } catch (e) { }
            });
            if (!b.in66.length) MINED.delete(b); try { updatePopCaps(); } catch (e) { } return list.length;
        }
        function sendTo(u, b, ore, nodeId) { u._toMine66 = b.id; u._ore66 = ore; u._node66 = nodeId; u.state = 'moving'; u.targetEntityId = null; u.targetPos = { x: b.x, y: b.y + b.size / 2 + 6 }; }
        function tick(dt) {
            [...units].forEach(u => {
                if (!UNIT_DEFS[u.type] || !UNIT_DEFS[u.type].canGather) return;
                if (u._toMine66 != null) {
                    const b = buildings.find(x => x.id === u._toMine66);
                    if (!b || !isMine(b) || (b.in66 || []).length >= capOf(b)) { delete u._toMine66; if (b && isMine(b) && u.owner === 'player') say('This mine is full', 'rose'); return; }
                    if (Math.hypot(u.x - b.x, u.y - b.y) < b.size / 2 + 30) enter(u, b); else if (u.state !== 'moving') { u.state = 'moving'; u.targetPos = { x: b.x, y: b.y + b.size / 2 + 6 }; }
                    return;
                }
                if (u.state !== 'gathering') return;
                const node = nodeOf(u.targetEntityId); if (!node || ORES.indexOf(node.type) < 0) return;
                const m = cover(u.owner, node, true);
                if (m) { sendTo(u, m, node.type, node.id); return; }
                if (u.owner === 'player' && factions.player && !factions.player.isAI66) {
                    if (cover(u.owner, node, false)) say('That mine is full. Upgrade it or build another.', 'rose'); else say('Build a Mine on the ore patch first', 'amber');
                    u.state = 'idle'; u.targetEntityId = null;
                }
            });
            const mult = {};
            MINED.forEach(b => {
                if (!buildings.includes(b)) { eject(b, null); MINED.delete(b); return; }
                const f = factions[b.owner]; if (!f) return;
                if (mult[b.owner] === undefined) mult[b.owner] = (unitStat('villager', b.owner, 'gatherGold') || 1);
                (b.in66 || []).slice().forEach(w => {
                    let node = nodeOf(w._node66);
                    if (!node || node.amount <= 0) { node = resourcesList.find(r => r.type === w._ore66 && r.amount > 0 && Math.hypot(r.x - b.x, r.y - b.y) <= MR); if (!node) { eject(b, [w]); return; } w._node66 = node.id; }
                    const a = Math.min(node.amount, RATE * mult[b.owner] * dt); node.amount -= a; f.resources[w._ore66] = (f.resources[w._ore66] || 0) + a;
                });
            });
        }
        try { const _uu = updateUnits; updateUnits = function (dt) { try { tick(dt); } catch (e) { console.warn('[66] mines', e); } return _uu.apply(this, arguments); }; } catch (e) { }
        try { const _upc = updatePopCaps; updatePopCaps = function () { _upc.apply(this, arguments); buildings.forEach(b => { if (b.in66 && b.in66.length) { const f = factions[b.owner]; if (f) f.pop += b.in66.length; } }); }; } catch (e) { }
        // right-click a Mine with workers selected: they go in
        try {
            const _irc = issueRightClickCommand;
            issueRightClickCommand = function (wx, wy) {
                const vs = selectedEntities.filter(e => e.entityType === 'unit' && e.owner === 'player' && UNIT_DEFS[e.type].canGather);
                const m = vs.length ? buildings.find(b => b.owner === 'player' && isMine(b) && Math.abs(wx - b.x) <= b.size / 2 && Math.abs(wy - b.y) <= b.size / 2) : null;
                if (!m) return _irc.apply(this, arguments);
                let node = null, bd = 1e9; resourcesList.forEach(r => { if (ORES.indexOf(r.type) < 0 || r.amount <= 0) return; const d = Math.hypot(r.x - m.x, r.y - m.y); if (d <= MR && d < bd) { node = r; bd = d; } });
                if (!node) { say('There is no ore near this mine', 'rose'); return; }
                let n = 0, room = capOf(m) - (m.in66 || []).length;
                vs.forEach(u => { if (n < room) { sendTo(u, m, node.type, node.id); n++; } });
                if (n < vs.length) say('Only ' + n + ' fit: the mine is almost full', 'amber');
                try { SoundEngine.playSFX('ui'); } catch (e) { }
            };
        } catch (e) { }
        // clicking a Mine: how many are inside, leave, upgrade
        try {
            const _rcp = refreshCommandPanel;
            refreshCommandPanel = function () {
                _rcp.apply(this, arguments);
                const b = selectedEntities[0]; if (!b || b.entityType !== 'building' || b.type !== 'mining_camp' || !b.built || b.owner !== 'player') return;
                const grid = document.getElementById('command-grid'), hc = document.getElementById('hover-cost'); if (!grid) return;
                const n = (b.in66 || []).length, lvl = b.lvl66 || 1, cap = capOf(b), nx = UPG[lvl];
                grid.appendChild(createCommandButton('⛏️', 'Miners', n + ' / ' + cap, true, () => { }, () => { hc.textContent = 'Workers inside the mine. Right-click the mine with villagers selected to send them in.'; }));
                grid.appendChild(createCommandButton('🚪', 'Everyone out', 'Leave', n === 0, () => { eject(b); refreshCommandPanel(); }, () => { hc.textContent = 'All miners leave the mine'; }));
                if (nx) grid.appendChild(createCommandButton('⬆️', 'Deeper shafts', 'Level ' + (lvl + 1) + ': ' + CAPS[lvl] + ' miners', !canAfford('player', nx), () => { if (!canAfford('player', nx)) return; spendResources('player', nx); b.lvl66 = lvl + 1; try { SoundEngine.playSFX('research'); } catch (e) { } showToast('Mine upgraded: now holds ' + CAPS[lvl] + ' miners', 'emerald'); refreshCommandPanel(); }, () => { hc.textContent = 'Upgrade this mine: ' + Object.keys(nx).map(k => nx[k] + ' ' + k).join(', '); }));
            };
        } catch (e) { }
        // a badge over every mine you own: ⛏ workers / capacity
        try {
            const _da = drawAtmosphere;
            drawAtmosphere = function () {
                _da.apply(this, arguments);
                buildings.forEach(b => {
                    if (!isMine(b) || b.owner !== 'player' || !isVisibleAt(b.x, b.y)) return;
                    const txt = '⛏ ' + (b.in66 || []).length + '/' + capOf(b) + '  Lv' + (b.lvl66 || 1), ty = b.y - b.size / 2 - 14;
                    ctx.font = 'bold 12px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(b.x - 40, ty - 12, 80, 17); ctx.fillStyle = '#fde68a'; ctx.fillText(txt, b.x, ty + 1);
                });
            };
        } catch (e) { }
        // ore is a flat patch of dark earth, not a pile of rocks
        try {
            const _drn = drawResourceNode;
            drawResourceNode = function (res) {
                if (ORES.indexOf(res.type) < 0 || !window.FLATORE66) return _drn.apply(this, arguments);   // v78: ore is drawn with the real 3D rock/ore models again (the flat brown patch looked like dirt with dots)
                const ratio = Math.max(0.35, res.amount / (res.maxAmount || res.amount || 1)), R = (res.radius || 18) * (0.9 + 0.3 * ratio), id = res.id || 1;
                const base = res.type === 'coal' ? ['#16161b', '#2c2c35', '#4a4a56'] : res.type === 'iron' ? ['#4a3426', '#8a4a2a', '#9aa6bd'] : ['#4a3a1c', '#b8902a', '#ffd84a'];
                ctx.save(); ctx.translate(res.x, res.y);
                ctx.fillStyle = 'rgba(20,12,6,0.45)'; ctx.beginPath(); ctx.ellipse(0, 2, R * 1.25, R * 0.8, 0, 0, 6.283); ctx.fill();
                ctx.fillStyle = base[0]; ctx.beginPath(); ctx.ellipse(0, 0, R * 1.1, R * 0.68, 0, 0, 6.283); ctx.fill();
                let sd = id * 9301 + 49297; const rnd = () => { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; };
                for (let i = 0; i < 9; i++) { const a = rnd() * 6.283, d = Math.sqrt(rnd()) * 0.9, x = Math.cos(a) * R * d, y = Math.sin(a) * R * d * 0.6, w = 2 + rnd() * 3.2; ctx.fillStyle = i % 3 ? base[1] : base[2]; ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.6, rnd(), 0, 6.283); ctx.fill(); }
                ctx.restore();
            };
        } catch (e) { }
        V.mines = { eject, MINED, capOf };
    })();

    // ---- 10. revolutions (AoE III: Definitive Edition lists). 1000 food + 1000 wood + 1000 gold, once per game, from the Town Center
    (function () {
        const M = (stat, who, mult) => ({ stat, who, mult }), A = (stat, who, add) => ({ stat, who, add });
        const REV = {
            canada: ['Canada', '🍁', null, [A('atk', 'villager', 6), M('hp', 'villager', 1.15)], 'Settlers fight back: +6 attack and +15% HP for Settlers'],
            haiti: ['Haiti', '✊', null, [M('hp', 'military', 1.10)], 'Maroon fighters: +10% HP for all soldiers'],
            south_africa: ['South Africa', '🦁', null, [M('gatherWood', 'villager', 1.15), M('gatherGold', 'villager', 1.15), M('gatherFarm', 'villager', 1.15)], 'Settlers gather 15% faster'],
            usa: ['United States', '🦅', 'poles', [M('hp', 'military', 1.05)], 'You become the Americans: Regulars, State Militia, Sharpshooters, Gatling Guns. +5% soldier HP'],
            rev_france: ['Revolutionary France', '🇫🇷', null, [M('atk', 'infantry', 1.15), M('speed', 'infantry', 1.05)], 'Levée en masse: +15% infantry attack, +5% infantry speed'],
            argentina: ['Argentina', '🐎', null, [M('speed', 'cavalry', 1.10), M('gatherForage', 'villager', 1.10)], 'Gauchos: +10% cavalry speed, +10% food gathering'],
            chile: ['Chile', '⚔️', null, [M('atk', 'cavalry', 1.20)], 'Hussars of Death: +20% cavalry attack'],
            gran_colombia: ['Gran Colombia', '🌎', null, [M('hp', 'military', 1.08), M('atk', 'infantry', 1.05)], 'Independence Guards: +8% soldier HP, +5% infantry attack'],
            mexico: ['Mexico', '🌵', 'catalans', [M('hp', 'cavalry', 1.08)], 'You become the Mexicans: Soldados, Salteadors, Chinacos. +8% cavalry HP'],
            peru: ['Peru', '🦙', null, [M('hp', 'military', 1.05), M('atk', 'military', 1.05)], 'Bolívar leads the way: +5% soldier HP and attack'],
            barbary: ['Barbary States', '🏴‍☠️', null, [M('gatherGold', 'villager', 1.20), M('atk', 'ranged', 1.10)], 'Corsairs: +20% gold gathering, +10% ranged attack'],
            brazil: ['Brazil', '🌴', null, [M('trainTime', 'military', 0.85)], 'Voluntários da Pátria: soldiers train 15% faster'],
            indonesia: ['Indonesia', '🐘', null, [M('hp', 'melee', 1.12)], 'Javanese warriors: +12% melee HP'],
            egypt: ['Egypt', '🏺', null, [M('atk', 'cavalry', 1.15)], 'Mamelukes: +15% cavalry attack'],
            finland: ['Finland', '🌲', null, [M('speed', 'infantry', 1.10), M('range', 'ranged', 1.10)], 'Karelian Jägers: +10% infantry speed, +10% ranged range'],
            hungary: ['Hungary', '🏰', null, [M('hp', 'building', 1.20), M('atk', 'tower', 1.15)], 'Border fortresses: +20% building HP, +15% tower attack'],
            romania: ['Romania', '🐺', null, [M('speed', 'cavalry', 1.08), M('hp', 'cavalry', 1.08)], 'Roșiori: +8% cavalry speed and HP'],
            baja: ['Baja California', '🏜️', null, [M('gatherGold', 'villager', 1.15), M('atk', 'ranged', 1.05)], 'Walker\'s filibusters: +15% gold gathering, +5% ranged attack'],
            yucatan: ['Yucatán', '🌶️', null, [M('hp', 'infantry', 1.10), M('gatherFarm', 'villager', 1.10)], 'Henequen hacendados: +10% infantry HP, +10% farm gathering'],
            maya: ['Maya', '🗿', null, [M('hp', 'military', 1.08), M('speed', 'infantry', 1.05)], 'Cruzob warriors: +8% soldier HP, +5% infantry speed'],
            california: ['California', '🐻', null, [M('atk', 'cavalry', 1.12), M('gatherGold', 'villager', 1.10)], 'Gold Rush and Lancers: +12% cavalry attack, +10% gold gathering'],
            texas: ['Texas', '🤠', null, [M('atk', 'siege', 1.12), M('hp', 'building', 1.10)], 'Remember the Alamo: +12% artillery attack, +10% building HP'],
            central_america: ['Central America', '🌋', null, [M('gatherForage', 'villager', 1.10), M('hp', 'infantry', 1.08)], 'Federal Republic: +10% food gathering, +8% infantry HP']
        };
        const RLIST = { britons: ['canada', 'haiti', 'south_africa', 'usa'], franks: ['canada', 'haiti', 'rev_france', 'usa'], spanish: ['argentina', 'chile', 'gran_colombia', 'mexico', 'peru'],
            portuguese: ['barbary', 'brazil', 'gran_colombia', 'indonesia', 'peru'], burgundians: ['brazil', 'indonesia', 'south_africa', 'usa'], teutons: ['argentina', 'gran_colombia', 'hungary'],
            slavs: ['finland', 'hungary', 'romania'], turks: ['barbary', 'egypt', 'hungary', 'romania'], danes: ['finland', 'usa'], italians: ['argentina', 'barbary', 'brazil', 'usa'],
            papal: ['barbary', 'hungary'], catalans: ['baja', 'yucatan', 'maya', 'california', 'texas', 'central_america'] };
        const COST = { food: 1000, wood: 1000, gold: 1000 };
        Object.keys(REV).forEach(id => { const r = REV[id]; RESEARCH_DEFS['rev66_' + id] = { name: 'Revolution: ' + r[0], icon: r[1], cost: {}, time: 1, age: 1, req: null, desc: r[4], hide: true, effects: r[3].map(e => Object.assign({ hide: true }, e)) }; });
        function reskin(fac, old, nw) {   // the new people keeps what the old people had built: unit art of the old unique units carries over
            const D = window.SPR55_DATA || {}, U = window.SPR56_UNI || {};
            Object.keys(D).forEach(k => { if (k.indexOf(old + '/u_') === 0) { const nk = nw + k.slice(old.length); if (!(nk in D)) { try { Object.defineProperty(D, nk, { configurable: true, enumerable: true, get() { return D[k]; }, set(v) { } }); } catch (e) { } } } });
            if (U[old]) { U[nw] = U[nw] || {}; Object.keys(U[old]).forEach(id => { if (!U[nw][id]) U[nw][id] = U[old][id]; }); }
        }
        function doRevolt(owner, id) {
            const fac = factions[owner], r = REV[id]; if (!fac || !r || fac.rev66) return false;
            if (!canAfford(owner, COST)) return false;
            spendResources(owner, COST);
            fac.rev66 = id; const old = fac.civ; fac.mother66 = old;
            if (r[2] && CIV_DEFS[r[2]]) { reskin(fac, old, r[2]); fac.civ = r[2]; }
            fac.upgrades = fac.upgrades || {}; fac.upgrades['rev66_' + id] = true; refreshAllStats(owner);
            const tc = buildings.find(b => b.owner === owner && b.type === 'town_center' && b.built);
            if (tc) {
                ['militia', 'militia', 'militia', 'militia', 'hand_cannoneer', 'hand_cannoneer', 'scout', 'scout'].forEach((t, i) => {
                    if (!UNIT_DEFS[t] || civLacks(fac.civ, t)) return; const a = i * 0.8;
                    const u = createUnit(t, owner, tc.x + Math.cos(a) * (tc.size / 2 + 30), tc.y + Math.sin(a) * (tc.size / 2 + 30)); units.push(u);
                });
            }
            try { updatePopCaps(); } catch (e) { }
            if (owner === 'player') { showToast(r[1] + ' ' + r[0] + '! The revolution has begun: ' + r[4], 'emerald'); try { SoundEngine.playSFX('ageup'); } catch (e) { } try { refreshCommandPanel(); } catch (e) { } }
            else if (isAllied(owner, 'player')) showToast('Your ally rose up as ' + r[0] + '!', 'amber'); else showToast('The ' + (fac.name || 'enemy') + ' empire rose up as ' + r[0] + '!', 'amber');
            return true;
        }
        function openRevolt() {
            const fac = factions.player; const opts = RLIST[fac.civ] || []; if (!opts.length || fac.rev66) return;
            let ov = document.getElementById('rev66'); if (ov) ov.remove();
            ov = document.createElement('div'); ov.id = 'rev66'; ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.65);z-index:99999;display:flex;align-items:center;justify-content:center;font-family:inherit';
            const box = document.createElement('div'); box.style.cssText = 'background:#1c1510;border:2px solid #b8923a;border-radius:10px;padding:18px 22px;max-width:560px;width:92%;color:#e8d9b4';
            box.innerHTML = '<div style="font-size:22px;color:#e8c36a;margin-bottom:4px">✊ Revolution</div><div style="font-size:13px;opacity:.85;margin-bottom:12px">Break away and become a new nation. Costs <b>1000 food, 1000 wood and 1000 gold</b>. You keep everything you have built. One time only.</div>';
            opts.forEach(id => {
                const r = REV[id], b = document.createElement('button'); const ok = canAfford('player', COST);
                b.style.cssText = 'display:block;width:100%;text-align:left;margin:6px 0;padding:9px 12px;background:' + (ok ? '#33271a' : '#222') + ';border:1px solid #8a6d2e;border-radius:6px;color:#f0e2bd;cursor:' + (ok ? 'pointer' : 'not-allowed') + ';opacity:' + (ok ? 1 : .55);
                b.innerHTML = '<div style="font-size:16px">' + r[1] + ' <b>' + r[0] + '</b></div><div style="font-size:12px;opacity:.85">' + r[4] + '</div>';
                b.onclick = () => { if (!canAfford('player', COST)) { showToast('You need 1000 food, 1000 wood and 1000 gold', 'rose'); return; } ov.remove(); doRevolt('player', id); };
                box.appendChild(b);
            });
            const c = document.createElement('button'); c.textContent = 'Not now'; c.style.cssText = 'margin-top:10px;padding:6px 14px;background:#2a2a2a;border:1px solid #555;border-radius:6px;color:#ddd;cursor:pointer'; c.onclick = () => ov.remove(); box.appendChild(c);
            ov.appendChild(box); ov.onclick = e => { if (e.target === ov) ov.remove(); }; document.body.appendChild(ov);
        }
        try {
            const _rcp = refreshCommandPanel;
            refreshCommandPanel = function () {
                _rcp.apply(this, arguments);
                const f = selectedEntities[0]; if (!f || f.entityType !== 'building' || f.type !== 'town_center' || !f.built || f.owner !== 'player') return;
                const fac = factions.player; if (!RLIST[fac.civ] || fac.rev66) return;
                const grid = document.getElementById('command-grid'), hc = document.getElementById('hover-cost'); if (!grid) return;
                const locked = (fac.age || 1) < 2;
                grid.appendChild(createCommandButton('✊', 'Revolution', '1000 each', locked, () => openRevolt(), () => { hc.textContent = locked ? 'Needs the Commerce Age' : 'Become a new nation: 1000 food, 1000 wood, 1000 gold'; }));
            };
        } catch (e) { console.warn('[66] revolution button', e); }
        // computer players revolt too, once rich enough in the Fortress Age
        setInterval(() => {
            try {
                Object.keys(factions).forEach(id => {
                    const f = factions[id]; if (!f || f.isHuman || id === 'player' || f.rev66 || f.defeated || !RLIST[f.civ] || (f.age || 1) < 3) return;
                    const R = f.resources || {}; if (R.food < 1300 || R.wood < 1300 || R.gold < 1300 || Math.random() > 0.3) return;
                    const o = RLIST[f.civ]; doRevolt(id, o[Math.floor(Math.random() * o.length)]);
                });
            } catch (e) { }
        }, 5000);
        // Danes (AoE III wiki): age-ups are 20% cheaper, and they cannot revolt
        (function () {
            const isAge = c => { try { return Object.keys(AGES).some(k => AGES[k] && AGES[k].cost === c); } catch (e) { return false; } };
            const cheap = (o, c) => { const f = factions[o]; if (!f || f.civ !== 'lithuanians' || !isAge(c)) return c; const r = {}; Object.keys(c).forEach(k => { r[k] = Math.round(c[k] * 0.8); }); return r; };
            try { const _ca = canAfford; canAfford = function (o, c) { return _ca.call(this, o, cheap(o, c)); }; } catch (e) { }
            try { const _sp = spendResources; spendResources = function (o, c) { return _sp.call(this, o, cheap(o, c)); }; } catch (e) { }
            try { const _ft = formatCostText; formatCostText = function (c) { return _ft.call(this, (factions.player && factions.player.civ === 'lithuanians') ? cheap('player', c) : c); }; } catch (e) { }
        })();
        V.REV = REV; V.RLIST = RLIST; V.doRevolt = doRevolt;
    })();
    document.title = 'Empires at War: Victorian';
    setInterval(() => { try { document.querySelectorAll('h1,h2,div,span').forEach(e => { if (e.children.length === 0 && /^\s*MEDIEVAL\s*$/.test(e.textContent)) e.textContent = 'VICTORIAN'; }); } catch (e) { } }, 1500);
    console.log('[0.7.4] Victorian mode on: ' + CARR.length + ' peoples, no stone');
})();
