#!/bin/bash
# usage: mk_hd.sh OUTDIR civ...   merges hi/<civ> (units) + hib/<civ> (buildings) and builds packs
OUT=$1; shift
for c in "$@"; do
  d=/home/claude/work/hdm/spr_$c; rm -rf $d; mkdir -p $d
  cp /home/claude/work/hi/$c/* $d/ 2>/dev/null
  cp /home/claude/work/hib/$c/* $d/ 2>/dev/null
  rm -f $d/_bdone
done
cd /home/claude/work/prev3d && SPRFMT=/home/claude/work/hdm/spr_%s PQ=${PQ:-78} python3 mk_packs.py $OUT "$@"
