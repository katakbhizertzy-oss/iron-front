# Slices the provided sprite sheets (JPG) into transparent atlases + manifest.json
import numpy as np, json, os
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
UP='/mnt/user-data/uploads/'
ROOT='/home/claude/iron-front'; A=ROOT+'/assets'
SH=dict(bg='1467196',ui='1467199',tiles='1467195',boss='1467194',fx='1467185',veh='1467193',proj='1467184',enemy='1467179',wpn='1467183',player='1467175')
IM={k:np.array(Image.open(UP+v+'.jpg').convert('RGB')) for k,v in SH.items()}
def bgcol(a):
    b=np.concatenate([a[:14].reshape(-1,3),a[-14:].reshape(-1,3),a[:,:14].reshape(-1,3),a[:,-14:].reshape(-1,3)]);return np.median(b,axis=0)
BG={k:bgcol(v) for k,v in IM.items()}
def comps(sh,box,thr=36,dil=6,minarea=300,fill=False,nowhite=False):
    x0,y0,x1,y1=box; a=IM[sh][y0:y1,x0:x1]
    m=np.sqrt(((a.astype(np.float32)-BG[sh])**2).sum(-1))>thr
    if nowhite: m&=~(a.min(-1)>195)
    m=ndi.binary_opening(m,iterations=1)
    lab,n=ndi.label(ndi.binary_dilation(m,iterations=dil)); res=[]
    for i,sl in enumerate(ndi.find_objects(lab)):
        c=(lab[sl]==i+1)&m[sl]
        if c.sum()<minarea: continue
        if fill: c=ndi.binary_fill_holes(c)
        yy,xx=np.where(c); ya,yb,xa,xb=yy.min(),yy.max()+1,xx.min(),xx.max()+1
        c=c[ya:yb,xa:xb]; rgb=a[sl][ya:yb,xa:xb]
        im=Image.fromarray(np.dstack([rgb,(c*255).astype(np.uint8)]),'RGBA')
        X0=x0+sl[1].start+xa;Y0=y0+sl[0].start+ya
        res.append(dict(img=im,cx=X0+(xb-xa)/2,cy=Y0+(yb-ya)/2,y1=Y0+(yb-ya),area=int(c.sum())))
    return res
def band(sh,box,**k): return sorted(comps(sh,box,**k),key=lambda s:s['cx'])
def one(sh,box,**k):
    r=comps(sh,box,**k)
    if not r: print('MISSING',sh,box); return []
    return [max(r,key=lambda s:s['area'])]
def rows_of(sp,gap=40):
    sp=sorted(sp,key=lambda s:s['y1']);rows=[];cur=[]
    for s in sp:
        if cur and s['y1']-np.mean([c['y1'] for c in cur])>gap: rows.append(cur);cur=[]
        cur.append(s)
    rows.append(cur);return [sorted(r,key=lambda s:s['cx']) for r in rows]
CAT={}
def R(cat,name,sprs,scale,anchor=('C',)):
    out=[]
    for s in sprs:
        im=s['img'];w,h=im.size;nw,nh=max(1,round(w*scale)),max(1,round(h*scale))
        im2=im.resize((nw,nh),Image.LANCZOS)
        if anchor[0]=='L': ax,ay=anchor[1]*scale,nh
        elif anchor[0]=='B': ax,ay=nw/2,nh
        else: ax,ay=nw/2,nh/2
        out.append((im2,ax,ay))
    CAT.setdefault(cat,{})[name]=out
    return len(out)
def crop(sh,box,size):
    return dict(img=Image.fromarray(IM[sh][box[1]:box[3],box[0]:box[2]]).convert('RGBA').resize(size,Image.LANCZOS))
# ---------- PLAYER
rowsP=[(20,250),(255,495),(500,720),(730,970),(985,1210),(1220,1438)]
P=[band('player',(0,a,2576,b),thr=34,dil=1,minarea=2500) for a,b in rowsP]
print('player rows',[len(r) for r in P])
S=.21;AN=('L',55)
for nm,sl in [('idle',P[0][0:6]),('walk',P[0][6:12]),('run',P[1][0:8]),('jump',P[1][8:13]),('crouch',P[1][13:15]),('shoot',P[2][8:14]),('crouchshoot',P[3][1:2]),('jumpshoot',P[3][2:3]),('roll',P[3][3:4]),('aimup',P[3][7:8]),('aimupshoot',P[3][8:10]),('jumpaimup',P[3][10:11]),('grenade',P[4][0:6]),('hurt',P[5][1:2]),('death',P[5][0:6]),('victory',P[5][6:12])]:
    R('player',nm,sl,S,AN)
# ---------- ENEMIES
en=['soldier','mg','vest','rocket','grenadier','sniper','heavy','commander']
eb=[(8,8,636,714),(650,8,1280,714),(1294,8,1923,714),(1937,8,2570,714),(8,726,636,1432),(650,726,1280,1432),(1294,726,1923,1432),(1937,726,2570,1432)]
for nm,b in zip(en,eb):
    sp=comps('enemy',b,thr=30,dil=2,minarea=1500,nowhite=True)
    rows=rows_of(sp,40); print('enemy',nm,[len(r) for r in rows])
    R('enemy',nm+'_idle',rows[0][:1],.34,('L',50));R('enemy',nm+'_aim',rows[0][1:2],.34,('L',50))
    R('enemy',nm+'_walk',rows[1],.34,('L',50));R('enemy',nm+'_hurt',rows[-2][:1],.34,('L',50));R('enemy',nm+'_death',rows[-1],.34,('L',50))
# ---------- VEHICLES
def grp(prefix,box_x,rows,names,scale,anc,dil=3):
    for (y0,y1),nm in zip(rows,names):
        b=band('veh',(box_x[0],y0,box_x[1],y1),thr=30,dil=dil,minarea=400)
        print('veh',prefix+nm,len(b)); R('veh',prefix+nm,b,scale,anc)
grp('tank_',(20,668),[(25,145),(160,280),(295,420),(430,560),(560,695)],['idle','move','fire','hit','death'],.5,('L',75))
grp('htank_',(675,1360),[(25,145),(160,280),(295,420),(430,560),(560,695)],['idle','move','fire','hit','death'],.45,('L',100))
grp('heli_',(1370,1990),[(25,145),(160,280),(300,425),(445,570),(565,695)],['a','b','fire','hit','crash'],.5,('L',90))
grp('jeep_',(25,660),[(715,840),(855,960),(970,1095),(1100,1230)],['idle','drive','fire','death'],.42,('L',82))
grp('mech_',(1955,2490),[(715,820),(820,945),(945,1060),(1085,1230)],['idle','walk','fire','death'],.55,('L',42))
# ---------- BOSSES
def bx(name,box,scale,anc,sh='boss',**k):
    r=one(sh,box,thr=30,dil=8,minarea=300,**k); R('boss',name,r,scale,anc)
T=('L',112)
for nm,b in [('bt_idle',(20,10,250,125)),('bt_idle2',(285,10,520,125)),('bt_mv',(285,135,515,240)),('bt_fire_s',(560,135,815,240)),('bt_fire',(560,250,885,360)),('bt_msl',(885,75,1125,240)),('bt_msl2',(885,365,1125,478)),('bt_flame',(1185,270,1550,350)),('bt_flame2',(1185,385,1550,470)),
 ('bt_hit0',(1575,25,1810,125)),('bt_hit1',(1575,135,1810,240)),('bt_hit2',(1575,250,1810,360)),('bt_hit3',(1575,370,1810,480))]:
    bx(nm,b,.55,T)
for i,b in enumerate([(1865,15,2075,135),(1865,140,2075,245),(1865,260,2075,360),(1865,375,2075,480)]): bx('bt_core%d'%i,b,.55,('L',100))
H=('L',125)
for nm,b in [('bh_a',(15,500,265,600)),('bh_b',(275,500,525,600)),('bh_c',(555,500,810,600)),('bh_fire',(555,735,810,840)),('bh_msl',(1000,615,1260,720)),('bh_beam',(1270,610,1565,720)),('bh_hit',(1580,505,1810,600)),('bh_dmg1',(1835,505,2070,600)),('bh_dmg2',(1580,740,1810,840)),('bh_dmg3',(1835,745,2070,845))]:
    bx(nm,b,.6,H)
bx('bh_fall',(2095,540,2335,695),.6,('C',));bx('bh_boom',(2120,700,2355,890),.6,('C',));bx('bh_wreck',(2360,770,2550,960),.6,('C',))
M=band('boss',(0,985,1590,1200),thr=30,dil=8,minarea=1500);M2=band('boss',(0,1210,1590,1435),thr=30,dil=8,minarea=1500)
print('mech rows',len(M),len(M2))
R('boss','bm_a',M,.55,('L',80));R('boss','bm_b',M2,.55,('L',80))
for nm,b in [('bm_hit',(1600,985,1800,1200)),('bm_core',(1810,985,2000,1200)),('bm_hit2',(1600,1210,1800,1435)),('bm_open',(1805,1215,1915,1435)),('bm_dmg',(1920,1210,2095,1435)),('bm_fall',(2105,1210,2335,1435)),('bm_wreck',(2345,1330,2570,1435))]:
    bx(nm,b,.55,('C',))
for i,b in enumerate([(2095,5,2300,115),(2095,125,2300,235),(2095,255,2310,355),(2095,365,2315,475),(2325,380,2545,475)]): bx('bt_boom%d'%i,b,.55,('C',))
# ---------- EFFECTS
Lx=(0,1290);Rx=(1295,2576)
for nm,x,y in [('spark',Lx,(30,130)),('spark2',Lx,(150,290)),('muzzle',Lx,(300,415)),('boomS',Lx,(425,575)),('rocketx',Lx,(585,745)),('fire',Lx,(755,915)),('dust',Lx,(930,1080)),('wall',Lx,(1090,1245)),('nuke',Lx,(1250,1400)),
 ('boomA',Rx,(40,210)),('boomB',Rx,(260,390)),('boomC',Rx,(410,580)),('ground',Rx,(585,745)),('smoke',Rx,(755,910)),('debris',Rx,(920,1080)),('car',Rx,(1085,1245)),('cyan',Rx,(1255,1405))]:
    b=band('fx',(x[0],y[0],x[1],y[1]),thr=22,dil=9,minarea=200);print('fx',nm,len(b));R('fx',nm,b,.4,('C',) if nm not in('wall','car','fire','dust') else ('B',))
# ---------- PROJECTILES
def prow(nm,y,scale,anc=('C',),n=None,x=(0,2576)):
    b=band('proj',(x[0],y[0],x[1],y[1]),thr=28,dil=8,minarea=60);print('proj',nm,len(b));R('proj',nm,b,scale,anc)
prow('bullets',(50,165),.14);prow('streaks',(195,300),.18);prow('tracers',(330,435),.18)
prow('grenrow',(795,905),.3);prow('flame',(920,1035),.22);prow('laser',(1035,1145),.26);prow('orb',(1145,1250),.3);prow('fireball',(1260,1400),.26)
pr=one('proj',(35,595,315,680),thr=28,dil=8,minarea=300);R('proj','rocket',pr,.12,('C',))
pr=one('proj',(420,595,760,680),thr=28,dil=8,minarea=300);R('proj','rocket_s',pr,.12,('C',))
pr=one('proj',(50,705,315,780),thr=28,dil=8,minarea=300);R('proj','missile',pr,.12,('C',))
# ---------- WEAPON ICONS
icons=[('rifle',(55,100,170,215)),('hmg',(55,380,170,497)),('shotgun',(55,665,170,780)),('rocket',(55,940,170,1055)),('flame',(55,1210,170,1325)),('laser',(1355,100,1470,215)),('gl',(1355,380,1470,497)),('special',(1355,665,1470,780))]
for nm,b in icons: R('wpn','i_'+nm,one('wpn',b,thr=25,dil=4,minarea=500,fill=True),.3,('C',))
# ---------- HUD / UI
for nm,b,sc in [('btn_left',(50,50,350,350),.3),('btn_right',(385,50,690,350),.3),('btn_crouch',(50,395,350,700),.3),('btn_jump',(385,395,690,700),.3),('btn_shoot',(50,740,350,1045),.3),('btn_aim',(385,740,690,1045),.3),('btn_grenade',(50,1095,350,1400),.3),('btn_switch',(385,1095,690,1400),.3),('btn_special',(725,1095,1025,1400),.3),('btn_pause',(1080,1155,1280,1355),.3),
 ('hp_bar',(755,50,1585,240),.17),('boss_bar',(750,275,2130,500),.17),('helmet',(1670,75,1790,205),.2),('score',(1325,520,1740,725),.17),('ammo',(1785,520,2140,720),.17),('wpn_frame',(2190,390,2525,730),.17),('panel',(750,775,1310,1055),.4)]:
    R('hud',nm,one('ui',b,thr=22,dil=5,minarea=800,fill=True),sc,('C',))
for nm,b in [('mission_complete',(1365,780,2525,1095)),('game_over',(1365,1115,2525,1400))]:
    R('ui',nm,one('ui',b,thr=22,dil=5,minarea=800,fill=True),.25,('C',))
# ---------- TILES / PROPS
ty=[148,437,727,1016,1308]
for n,y in enumerate(ty):
    R('tiles','g%d_top'%n,[crop('tiles',(14,y,130,y+124),(32,32))],1,('C',))
    R('tiles','g%d_fill'%n,[crop('tiles',(14,y+66,130,y+124),(32,16))],1,('C',))
    R('tiles','g%d_plat'%n,[crop('tiles',(14,y,130,y+62),(32,16))],1,('C',))
props=[('barrel_red',(2315,40,2375,140)),('barrel_green',(2380,40,2430,140)),('crate_wood',(1815,1325,1905,1425)),('crate_ammo',(2420,175,2535,270)),('sandbag',(1805,70,1920,140)),('tower_j',(1680,10,1790,275)),('palm',(1420,5,1540,140)),('bush',(1040,10,1150,135)),('rock',(915,40,1025,135)),('cactus',(1040,440,1135,560)),('rocks_d',(915,305,1025,425)),('bunker',(1565,305,1780,425)),('tower_d',(2050,80,2160,560)),('pine',(1190,880,1280,1135)),('radar',(1305,880,1405,1140)),('barbed',(1165,340,1275,425)),('sentry',(920,1165,1010,1295)),('lamp',(1060,1170,1130,1295)),('barrier',(1170,1230,1275,1290)),('barrel_rad',(2205,595,2280,715)),('hazard',(2320,600,2420,715)),('ruin1',(1815,1170,1920,1295)),('ruin2',(1940,1170,2040,1295)),('ruin3',(2065,1175,2165,1290)),('ruin4',(2185,1170,2290,1295)),('ruin5',(2320,1170,2420,1295)),('ruin6',(2445,1210,2550,1295)),('ladder',(2210,10,2275,135)),('pipes',(1200,590,1290,850)),('tank_ind',(1630,590,1760,850))]
for nm,b in props: R('tiles',nm,one('tiles',b,thr=20,dil=6,minarea=200),.3,('B',))
# ---------- PACK
DIRS=dict(player='player',enemy='enemies',boss='bosses',veh='vehicles',proj='projectiles',wpn='weapons',tiles='tiles',fx='effects',hud='hud',ui='ui')
man=dict(atlas={},anims={})
for cat,d in CAT.items():
    items=[(n,i,*f) for n,fr in d.items() for i,f in enumerate(fr)]
    items.sort(key=lambda t:-t[2].size[1]);W=1024;x=y=rh=0;pos={}
    for n,i,im,ax,ay in items:
        w,h=im.size
        if x+w+2>W: x=0;y+=rh+2;rh=0
        pos[(n,i)]=(x,y);x+=w+2;rh=max(rh,h)
    at=Image.new('RGBA',(W,y+rh+2),(0,0,0,0))
    for n,i,im,ax,ay in items: at.alpha_composite(im,pos[(n,i)])
    fn='%s/%s/%s.png'%(A,DIRS[cat],cat);at.save(fn,optimize=True);man['atlas'][cat]='assets/%s/%s.png'%(DIRS[cat],cat)
    for n,fr in d.items(): man['anims'][cat+'.'+n]=[[*pos[(n,i)],f[0].size[0],f[0].size[1],round(f[1],1),round(f[2],1)] for i,f in enumerate(fr)]
    print(cat,at.size,os.path.getsize(fn)//1024,'KB')
json.dump(man,open(ROOT+'/assets/manifest.json','w'),separators=(',',':'))
# ---------- BACKGROUNDS
bg=Image.open(UP+SH['bg']+'.jpg').convert('RGB')
cx=[(39,640),(672,1272),(1304,1904)];cy=[(52,291),(330,570),(609,849),(889,1129),(1169,1408)]
for r,(y0,y1) in enumerate(cy):
    for c,(x0,x1) in enumerate(cx):
        p=bg.crop((x0,y0,x1,y1));p=p.resize((round(p.width*270/p.height),270),Image.LANCZOS)
        p.save('%s/backgrounds/s%d_%s.jpg'%(A,r+1,['sky','far','near'][c]),quality=82)
# ---------- CONTACT SHEETS
def contact(cat,path,zoom=2):
    d=CAT[cat];rows=list(d.items())
    Wd=1500;H=sum(max([f[0].size[1] for f in fr] or [1])*zoom+30 for n,fr in rows)+10
    im=Image.new('RGB',(Wd,H),(70,80,100));dr=ImageDraw.Draw(im);y=4
    for n,fr in rows:
        dr.text((2,y),n,fill=(255,255,0));y+=12;x=4;rh=0
        for i,(f,ax,ay) in enumerate(fr):
            g=f.resize((f.size[0]*zoom,f.size[1]*zoom),Image.NEAREST)
            if x+g.size[0]>Wd: x=4;y+=rh+4;rh=0
            im.paste(g,(x,y),g);dr.text((x,y),str(i),fill=(255,0,0));x+=g.size[0]+6;rh=max(rh,g.size[1])
        y+=rh+2
    im.crop((0,0,Wd,y+4)).save(path)
for c in ['player','enemy','veh','boss','fx','proj']: contact(c,'/home/claude/cs_%s.png'%c)
