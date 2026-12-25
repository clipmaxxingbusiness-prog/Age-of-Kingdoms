#!/bin/bash
cd /home/claude/work
i=0
for c in vicsh2 $(python3 -c "import json;print(' '.join(json.load(open('vic_roster.json'))['nations']))"); do
  if [ $((i % $2)) -eq $1 ]; then
    BAKE_PPM=45 BAKE_SS=2 nice -n 5 python3 prev3d/bake_vic2.py $c > hilogs/vic2_$c.log 2>&1
  fi
  i=$((i+1))
done
echo FIN $1 > hilogs/vic2_worker$1.done
