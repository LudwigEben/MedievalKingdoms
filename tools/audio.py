import subprocess as sp,re,sys,glob,concurrent.futures as cf
O=sys.argv[1]+'/';S='opengameart-sound-effect';K=glob.glob('opengameart-kenney-sound-effect/50-rpg-sound-effects/*/OGG/')[0]
def g(p): 
    r=glob.glob(p,recursive=True); assert r,p; return sorted(r)[0]
J=[]
def a(n,f,ss=None,t=None,peak=-3,br='64k',st=False,extra='',loop=False): J.append((n,f,ss,t,peak,br,st,extra,loop))
M=S.replace('sound-effect','music')
a('m_explore',g('music/*59/medieval-exploration/*.mp3'),peak=-2,br='80k',st=True); a('m_battle',g('music/*59/medieval-battle/*.mp3'),peak=-2,br='80k',st=True)
a('m_inn',g('music/*69/medieval-the-old-tower-inn/*.mp3'),peak=-2,br='80k',st=True); a('m_bard',g('music/*69/medieval-the-bards-tale/*.mp3'),peak=-2,br='80k',st=True); a('m_harvest',g('music/*51/medieval-harvest-season/*.mp3'),peak=-2,br='80k',st=True)
for i,n in enumerate([1,3,5,8]): a(f'swing{i}',g(f'{S}-9/20*/sword_-*/*/sword.{n}.ogg'))
W=f'{S}-8/medieval-sound-effects-weapon-impacts/*/'
for i,n in enumerate(['Seax Norse Sword Blade on Blade','Sabre Norse Sword Blade on Blade','Dagger Norse Sword Blade on Blade','Mace Norse Sword Blade']): a(f'clash{i}',g(W+n+'.wav'),t=1.1)
for i,n in enumerate(['Axe Spear Haft on Haft','Spear Spear Haft on Haft']): a(f'thud{i}',g(W+n+'.wav'),t=.8)
G=g(f'{S}-11/grunts-male*/*.wav')
for i,(s,t) in enumerate([(6.93,.42),(8.34,.75),(29.85,.43),(38.81,.6),(42.79,.7)]): a(f'grunt{i}',G,s,t)
for i,(s,t) in enumerate([(17.43,1.15),(20.34,1.5)]): a(f'die{i}',G,s,t)
F=f'{S}-11/fantozzis-footsteps-grasssand-stone/**/'
for i,n in enumerate(['SandL1','SandR1','SandL2','SandR2']): a(f'grass{i}',g(F+f'Fantozzi-{n}.ogg'),peak=-6)
for i,n in enumerate(['StoneL1','StoneR1','StoneL2','StoneR2']): a(f'stone{i}',g(F+f'Fantozzi-{n}.ogg'),peak=-6)
D=f'{S}-11/different-steps*/**/'
for i in range(3): a(f'wood{i}',g(D+f'wood0{i+1}.ogg'),peak=-6)
a('coins',K+'handleCoins.ogg');a('book',K+'bookFlip2.ogg');a('page',K+'bookOpen.ogg');a('door',K+'doorOpen_1.ogg');a('doorclose',K+'doorClose_2.ogg');a('cloth',K+'cloth2.ogg');a('belt',K+'beltHandle1.ogg');a('latch',K+'metalLatch.ogg');a('click',K+'metalClick.ogg');a('draw',K+'drawKnife2.ogg');a('chop',K+'chop.ogg')
R=f'{S}-10/80-cc0-rpg-sfx/*/'
a('item',g(R+'item_misc_01.ogg'));a('gem',g(R+'item_gem_04.ogg'));a('lock',g(R+'lock_01.ogg'));a('stones',g(R+'stones_01.ogg'));a('growl0',g(R+'creature_roar_02.ogg'));a('growl1',g(R+'creature_monster_03.ogg'));a('whine',g(R+'creature_hurt_01.ogg'))
a('chest',g(f'{S}-10/open-chest-sfx/*.wav'));a('anvil',g(f'{S}-9/hammer-on-anvil/*.ogg'))
a('birds',g(f'{S}-10/ambient-bird-sounds/*.ogg'),peak=-6,br='56k');a('crickets',g(f'{S}-9/crickets*/*.mp3'),peak=-8,br='56k');a('fire',g(f'{S}-9/fireplace*/*.wav'),t=14,peak=-6,br='56k');a('river',g(f'{S}-9/waterflow*/*.mp3'),peak=-6,br='56k')
a('rain',g(f'{S}-8/amb-rain-loop-1/*.ogg'),t=25,peak=-6,br='64k');a('thunder',g(f'{S}-9/rain-long*/*.ogg'),t=14,peak=-3,br='56k');a('wind',g(f'{S}-11/wind/**/Wind2.ogg'),t=20,peak=-8,br='56k');a('crowd',g(f'{S}-9/crowd*/*.ogg'),t=20,peak=-8,br='56k')
def run(j):
    n,f,ss,t,peak,br,st,ex,lp=j; c=(['-ss',str(ss)] if ss else [])+(['-t',str(t)] if t else [])+['-i',f]
    e=sp.run(['ffmpeg','-hide_banner','-nostdin']+c+['-af','volumedetect','-f','null','-'],capture_output=True,text=True).stderr
    mm=re.search(r'max_volume: (-?[\d.]+)',e)
    if not mm: print('keine Lautstaerke',n,f,ss,e[-300:])
    m=float(mm[1]) if mm else 0; flt=f'volume={peak-m}dB'
    if ss is not None: flt+=f',afade=in:d=0.015,afade=out:st={max(0,t-.08)}:d=0.08'
    sp.run(['ffmpeg','-y','-hide_banner','-nostdin','-loglevel','error']+c+['-af',flt,'-map','0:a:0','-map_metadata','-1','-ac','2' if st else '1','-ar','44100' if st else '32000','-b:a',br,O+n+'.mp3'],check=True); return n
with cf.ThreadPoolExecutor(4) as x: print(len(list(x.map(run,J))))
