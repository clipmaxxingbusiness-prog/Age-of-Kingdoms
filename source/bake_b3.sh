#!/bin/bash
# usage: bake_b3.sh civ...   straight (b_*_s) + optional diagonal (b_*) for the redesigned civs -> hib3/<civ>
cd /home/claude/work
for c in "$@"; do
  mkdir -p hib3/$c; CIVENV=""; [ "$c" = franks ] && CIVENV="CIV=franks"
  KEYS=all; [ "$c" = goths -o "$c" = franks ] && KEYS=house,mill,farm,lumber,mining,dock,market,blacksmith,town_center,barracks,archery,stable,siege_ws,tower,monastery,university,castle,tavern,outpost,trade_post,wonder
  env $CIVENV NOWALLS=1 BAKE_YAW=0 BAKE_STRAIGHT=1 BAKE_SK=${SK:-1.35} BAKE_SUF=_s BAKE_Q=4 BAKE_SSB=2 BAKE_OUT=/home/claude/work/hib3/$c nice -n 5 python3 prev3d/bake_bciv.py $c $KEYS > hiblogs/s_$c.log 2>&1
  if [ -n "$DIAG" ]; then env $CIVENV NOWALLS=1 BAKE_Q=4 BAKE_SSB=2 BAKE_OUT=/home/claude/work/hib3/$c nice -n 5 python3 prev3d/bake_bciv.py $c $KEYS > hiblogs/d_$c.log 2>&1; fi
done
