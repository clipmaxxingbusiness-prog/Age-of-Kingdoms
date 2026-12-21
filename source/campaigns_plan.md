# Age of Kingdoms campaign plan (agreed 2026-12-20)

Format goals: 10 campaigns (6 European, 4 Asian), up to 10 missions each (aim 5-8), historical with alt-history branches.
Design: AoE2 missions + Crusader Kings-style event/choice screens between missions + Cossacks 3-style illustrated intros and in-mission encounter choices.
Campaign data = files (missions, events, choices, flags) so the AoE3 version can reuse it.

## European main six (chosen by user)
1. The Catalan Company (1302-1311) - Roger de Flor, Byzantium, murder, revenge, Halmyros flood, Duchy of Athens
2. Mindaugas of Lithuania (1230s-1263) - Saule 1236, Livonian/Teutonic Orders, convert for crown or stay pagan
3. The Hauteville brothers (1040s-1130) - Normans to kings of Sicily, Civitate 1053, Roger II crowned 1130
4. Alexander Nevsky (1240-1242) - Neva, Peipus (Battle on the Ice), Pope's offer vs submitting to the Horde
5. Henry IV and Canossa (1073-1084) - Investiture Controversy, Canossa or fight
6. Mohi 1241 - Bela IV vs the Mongols, shelter the Cumans or not (Mongols as terrifying invaders)

## Saved for expansions / DLC
- 1066: Three Kings (Hardrada / Harold Godwinson / William) - Fulford, Stamford Bridge, Hastings
- Geza and Istvan (955-1000) - Lechfeld, Roman vs Orthodox Christianity
- (not chosen: Brian Boru / Clontarf; Alexios Komnenos; Dandolo / 4th Crusade)

## Asian four (chosen by user, 2026-12-20)
1. Jalal ad-Din Mingburnu (1220-1231) - last Khwarezmian prince vs the Mongols, Parwan, Indus escape
2. The Mongol invasions of Japan (1274 / 1281) - Hakata, kamikaze typhoon (playable from Japanese side; maybe a Mongol-Korean side too)
3. Korea: either Goryeo vs the Mongols (1231-1270) or Yi Seong-gye (1359-1392: Red Turbans, Hwangsan 1380, Wihwado 1388 turn-back choice, Joseon 1392) - Wihwado must be a mission
4. A Genghis Khan campaign (user insists - universally known). Angle TBD.

## Saved ideas (not chosen)
Zhu Yuanzhang/Red Turbans, Yue Fei, Siege of Xiangyang, Zhao Kuangyin 960, Genpei War, Jayavarman VII, Tran Hung Dao/Bach Dang, Anawrahta, Rajendra Chola, Razia Sultana, Kublai vs Ariq Boke

## UI notes (user, 2026-12-20)
- Flags: per-civ colours where there is a real tradition, red+gold otherwise; keep flagpole. Mongol flag = blue field, white fire/sun/crescent (user supplied reference).
- Campaign menu: AoE2-style map of Europe/Asia with pins and flags per campaign; battles shown as two crossed flags (e.g. Magyars vs Mongols for Mohi).
- Plan: flags in the world + campaign screens, round crests for tiny UI icons (decide later).

## Decisions (Dec 20, evening)
- Flags final (preview-only so far). Italians = Duchy of Milan quartered flag (eagle + biscione). Britons = English St George cross.
- New civ **Catalans** (v35): Almogàver (UU), Desperta Ferro! (UT), infantry +8% speed from Feudal, Barracks -25% cost, team: infantry +1 tile sight; Senyera flag; Catalan Romanesque buildings. Used for Catalan Company campaign (opponents: Byzantines, Turks, Franks (Athens), Italians (Genoa)).
- NEXT: campaign engine (data-driven missions, choice/event screens, flags carried between missions), then Catalan Company missions.

## v36 (Dec 20): campaign engine shipped (addon33a.js engine, addon33b.js Catalan data)
- Mission data = plain objects: enemies, start, setup (spawns), objectives (age/train/army/kills/build/resource/survive/reach/destroyTCs/flag), triggers (time/flag/obj/kills/near...), actions (msg/spawn/dialog with choices/setFlag/res/attack/debuff/win/lose), victory/defeat text + painted scene specs, endChoice.
- Catalan Company: 7 missions (Messina 1302, Philadelphia 1304, Iron Gates 1304, Adrianople banquet 1305 [save Roger], Gallipoli 1305, Great Raid 1306-07, Halmyros 1311 [flood the plain]). Choices carry as flags: megas_doux/gold_first, plundered, fortify, valois.
- TODO: fact-check history; playtest balance; hero names on units; flags in-game; mission music; more painted scene items.

## v37 (Dec 20)
- Catalans: lacks eagle_scout, no camels/horse archers (matches other civs).
- History fact-checked (Cyzicus Oct 1303, Philadelphia May 1304, Iron Gate 15 Aug 1304, Adrianople 30 Apr 1305, Apros Jul 1305, Cépoy/Valois 1307, Halmyros 15 Mar 1311 + Cephissus uncertainty).
- paintScene: coast/flood grounds, wall, cliff, path, treb, reeds, crescent, hall/torch/table. M2-5, M7 scenes redone.
- M7: whole-map flood overlay (FLOOD33, mission field `flood`, action {flood:level}); dikes -> level 1.
- TODO: unique fixed map per mission (Gallipoli peninsula, Messina coast, Philadelphia hill, flooded Copais plain).

## v38 (Dec 20 evening)
- Campaign difficulty Easy/Medium(default)/Hard (hard = old tuning): AI step-down, grace period, wave sizes/timing, start res, bonus units, objective counts. Picker on briefing screen (localStorage aok_campdiff33).
- Formations (addon34a.js): Line/Square/Circle buttons; keep shape moving, shrink on deaths; circle puts siege in centre.
- Almogàver sword/spear variants; spawn/unstick fix; solids slightly bigger, gatherers stand just outside.
- Enemy label "Warlord 1 — Civ — Hostile".

## v39 notes
- Unique hand-shaped map for every Catalan mission (addon34b.js MAPX33 layouts cat_*); missions reference them via `layout:`.
- Flags: FLAGS34 (addon34c.js) used on campaign list/briefing ("forces" strip) and as waving civ flag + team-colour pennon on buildings (FLAGS34.inWorld=false reverts).
- Next: wait for user's playtest of Catalan campaign, then start campaign 2 (Mindaugas?). Later: realistic unit models, new campaign menu, touch, multiplayer.
- v39 re-release: Pause button + pause menu (addon34d), fords drawn as shallow water (addon34e, FORD34 set).
- v40: kill goals optional + auto-complete when enemies eliminated; Save/Load progress screen; difficulty notes. Design review pending user choice: veterans carry-over (capped), scripted-by-progress waves, hero-centric missions.

## v41 (21 Dec 2026)
- New civ Taíno (poison archers, macana warriors, bohío architecture), campaign-only crossbowman/arquebusier.
- Engine: noBase, ships with cargo, ambushes, explore/found/holdFor/killTag objectives, gated objectives (after), progress waves, veteran carry-over (cap 5), hero name labels.
- New first campaign "The Admiral and the Island" (Columbus, 5 missions, maps col_*). Catalan: carry-over added, missions not redesigned yet.

## v42/v43
- v42: unload only within ~2.5 tiles of land; waves every 30 s in Landfall and retarget nearest player unit; musket-ball projectile; admiral/captain/Ojeda hero looks (addon35d).
- v43: campaign map screens (addon36a = hand-drawn geography data GEO36 incl. campaign/mission lon-lat positions, addon36b = painter + UI). To add a campaign: add GEO.camp[id] {tab, at, region:{c,w}, missions:{id:[lon,lat,side]}} and GEO.soon entries in addon36a.js.
