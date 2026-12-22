import sys,re,base64,subprocess
# usage: python3 mk.py OUT_EMAIL [FULL_OUT]
out=sys.argv[1]
subprocess.check_call(['python3','/home/claude/work/build29.py','/tmp/_full.html'])
h=open('/tmp/_full.html',encoding='utf8').read()
g=base64.b64encode(open('/tmp/game_lite.mp3','rb').read()).decode(); m=base64.b64encode(open('/tmp/menu_lite.mp3','rb').read()).decode()
h,n1=re.subn(r'const AOK_GAME_MUSIC="data:audio/mpeg;base64,[^"]*"','const AOK_GAME_MUSIC="data:audio/mpeg;base64,'+g+'"',h)
h,n2=re.subn(r'const AOK_MENU_MUSIC="data:audio/mpeg;base64,[^"]*"','const AOK_MENU_MUSIC="data:audio/mpeg;base64,'+m+'"',h)
print('music swaps',n1,n2)
open(out,'w',encoding='utf8').write(h)
if len(sys.argv)>2:
    import shutil; shutil.copy('/tmp/_full.html',sys.argv[2])
