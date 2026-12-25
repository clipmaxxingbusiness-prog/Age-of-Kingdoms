#!/bin/bash
# usage: bake_vic_fix.sh N M  : re-bake failed nations (no _done), then unique-only pass
cd /home/claude/work
while [ ! -f hilogs/vic_worker0.done ] || [ ! -f hilogs/vic_worker1.done ]; do sleep 10; done
i=0
for c in $(python3 -c "import sys; sys.path.insert(0,'prev3d'); import vic; print(' '.join(vic.CARRIERS))"); do
  if [ $((i % $2)) -eq $1 ]; then
    if [ ! -f vic/$c/_done ]; then
      BAKE_PPM=45 BAKE_SS=2 python3 prev3d/bake_vic.py $c > hilogs/vic_$c.log 2>&1 && touch vic/$c/_done
    elif [ $(ls vic/$c | grep -c 'u_vu_.*webp') -lt 2 ]; then
      K=$(python3 -c "import json;R=json.load(open('vic_roster.json'));print(','.join('%s_0'%u['id'] for u in R['nations']['$c']['un']))")
      BAKE_PPM=45 BAKE_SS=2 python3 prev3d/bake_vic.py $c $K > hilogs/vicu_$c.log 2>&1
    fi
  fi
  i=$((i+1))
done
echo FIN > hilogs/vic_fix$1.done
