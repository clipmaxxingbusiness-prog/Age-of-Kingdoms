#!/bin/bash
# usage: bake8.sh civ   -> hib8/<civ>/ : facings y90,y135,y180 for every building + all five facings of the three town-center age variants (v80)
cd /home/claude/work
c=$1; out=/home/claude/work/hib8/$c; mkdir -p $out
KEYS=all; [ "$c" = goths -o "$c" = franks ] && KEYS=house,mill,farm,lumber,mining,dock,market,blacksmith,town_center,barracks,archery,stable,siege_ws,tower,monastery,university,castle,tavern,outpost,trade_post,wonder
CIVENV=""; [ "$c" = franks ] && CIVENV="CIV=franks"
TCK=town_center_a1,town_center_a2,town_center_a4
COM="env $CIVENV TCAGES=1 BAKE_REF=town_center NOWALLS=1 BAKE_Q=4 BAKE_SSB=2 BAKE_OUT=$out nice -n 5 python3 prev3d/bake_bciv.py $c"
if [ "$KEYS" = all ]; then KA=all; else KA=$KEYS,$TCK; fi
for spec in "1.5708 1.35 _y90" "3.1416 1.35 _y180" "2.356 1.0 _y135"; do set -- $spec
  env BAKE_YAW=$1 BAKE_STRAIGHT=1 BAKE_SK=$2 BAKE_SUF=$3 $COM $KA >> hib8logs/$c.log 2>&1
done
# town-center ages at the old two facings (straight, diagonal)
env BAKE_YAW=0 BAKE_STRAIGHT=1 BAKE_SK=1.35 BAKE_SUF=_s $COM $TCK >> hib8logs/$c.log 2>&1
env $COM $TCK >> hib8logs/$c.log 2>&1
# franks: the straight/diagonal sets of the other buildings are redone too so every look uses the same palette
if [ "$c" = franks ]; then
  env BAKE_YAW=0 BAKE_STRAIGHT=1 BAKE_SK=1.35 BAKE_SUF=_s $COM $KEYS >> hib8logs/$c.log 2>&1
  env $COM $KEYS >> hib8logs/$c.log 2>&1
fi
touch $out/_done
