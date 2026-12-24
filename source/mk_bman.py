# append window.SPR56_BP={civ:1,...} (civs that have a <civ>_b.js building pack) to packs/_manifest.js
import sys, glob, os, re
d = sys.argv[1]; civs = sorted(os.path.basename(f)[:-5] for f in glob.glob(d + '/*_b.js'))
m = open(d + '/_manifest.js').read(); m = re.sub(r'window\.SPR56_BP=.*?;\n?', '', m)
m = m.rstrip('\n') + '\nwindow.SPR56_BP={' + ','.join('"%s":1' % c for c in civs) + '};\n'; open(d + '/_manifest.js', 'w').write(m); print(len(civs), 'building packs')

# also keep the manifest that is inlined into the game (sprites56m.js) in step
j = '/home/claude/work/sprites56m.js'; t = open(j).read(); t = re.sub(r'window\.SPR56_BP=.*?;\n?', '', t).rstrip('\n')
open(j, 'w').write(t + '\nwindow.SPR56_BP={' + ','.join('"%s":1' % c for c in civs) + '};\n')
