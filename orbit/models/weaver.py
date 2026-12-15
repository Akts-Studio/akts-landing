"""Generate Sculta-Pipe patterns for the fox cartographer. Z up, facing -Y."""
import math, pathlib
from math import sin,cos,pi
ink='.035,.065,.10'
navy='.057,.14,.19'
teal='.056,.35,.39'
sea='.08,.53,.53'
bronze='.61,.29,.10'
gold='.96,.63,.24'
hide='.28,.125,.067'
russet='.77,.29,.079'
ivory='.99,.81,.53'
black='.016,.023,.036'
line=[]
def add(n,f,c):line.append(f'{n} = {f} | color({c})')
def fmt(t):
 if isinstance(t,(tuple,list)):
  a,b=('(',')') if isinstance(t,tuple) else ('[',']')
  return a+','.join(map(fmt,t))+b
 return str(round(t,5))
def shape(n,rows,c,wave=0):
 seq=[]
 for row in rows:
  z,x,y,w,h,*more=row
  pts=[]
  for i in range(24):
   a=i*pi/12
   r=1+wave*cos(8*a+.2)*(.1 if len(more) else 1)
   pts.append((x+w*r*cos(a),y+h*r*sin(a)))
  seq.append((z,pts))
 add(n,'loft('+fmt(seq)+') | smooth(angle=49)',c)
def ell(n,x,y,z,a,b,d,c,rot=0):
 add(n,f'sphere(1) | scale({a},{b},{d}) | rot(0,{rot},0) | move({x},{y},{z}) | smooth()',c)
def path(n,pts,r,c):add(n,f'tube({fmt(pts)},r={r}) | smooth()',c)
def cloth(n,rows,c,t=.006):add(n,f'sheet({fmt(rows)},t={t}) | smooth(angle=59)',c)
def belt(n,z,w,h,H,c,y=0,x=0):
 shape(n,[(z-H/2,x,y,w,h),(z+H/2,x,y,w,h)],c)
shape('coat',[(.566,0,.018,.278,.207),(.63,0,.02,.266,.2),(.82,0,0,.197,.151),(.94,0,0,.162,.134),(1.14,0,0,.213,.151),(1.28,0,0,.236,.137),(1.34,0,0,.121,.104)],navy,.037)
shape('hem',[(.58,0,.018,.28,.21),(.598,0,.018,.278,.208)],gold,.037)
belt('waist',.901,.192,.16,.095,hide)
belt('piping',.927,.193,.16,.009,bronze)
for i,k in [(-1,'L'),(1,'R')]:
 x=.115*i
 shape('leg'+k,[(.19,x,0,.058,.064),(.33,x,0,.072,.075),(.39,x,-.018,.075,.081),(.44,x,-.013,.081,.09),(.49,x,0,.073,.089),(.68,x,0,.108,.118),(.8,x,0,.088,.097)],ink,.034)
 shape('boot'+k,[(.034,x,-.04,.084,.15),(.081,x,-.045,.09,.16),(.119,x,-.041,.084,.14),(.16,x,0,.068,.073),(.288,x,0,.08,.086),(.33,x,0,.083,.09)],hide)
 belt('sole'+k,.026,.089,.16,.048,black,-.045,x)
 for j,z in enumerate([.17,.27,.325]):belt('strapBoot'+str(j)+k,z,.083,.092,.023,bronze if j==1 else ink,0,x)
 x=.282*i
 shape('arm'+k,[(.799,x,-.049,.061,.061),(.89,x,-.038,.075,.084),(.975,x,-.012,.068,.071),(1.04,x,0,.086,.087),(1.15,.263*i,0,.093,.103),(1.234,.231*i,0,.103,.109),(1.285,.207*i,0,.077,.096)],teal,.043)
 shape('bracer'+k,[(.773,x,-.057,.067,.069),(.938,x,-.027,.081,.09)],hide)
 for j,z in enumerate([.793,.822,.933]):belt('wrist'+str(j)+k,z,.075 if j!=2 else .084,.079 if j!=2 else .093,.014,gold if j!=1 else ink,-.05 if j!=2 else -.028,x)
 ell('hand'+k,x,-.063,.737,.064,.057,.076,hide)
 for j in range(4):
  X=x+i*(j-1.5)*.029;z=.669+[0,-.011,-.006,.006][j]
  ell('finger'+str(j)+k,X,-.079,z,.017,.029,.053,hide)
  ell('tip'+str(j)+k,X,-.082,z-.03,.016,.027,.026,bronze)
 ell('thumb'+k,x-i*.056,-.103,.714,.023,.031,.053,bronze,i*22)
 for j in range(4):
  path('seam'+str(j)+k,[(i*(.044+j*.028),-.176+j*.014,.601),(i*(.04+j*.021),-.15+j*.01,.73),(i*(.038+j*.017),-.14+j*.009,.86)],.003,teal)
# Curved, pleated cape with woven edging
def fold(t,j):
 a=(j/32*2-1)*(2.14-.39*t)
 rad=.213+.232*t+.023*sin(8*a+2*t)*(.3+t)
 return (sin(a)*rad+.074*t*t,cos(a)*rad*.78+.04+t*t*.172,1.302-.905*t+.061*t*cos(3*a)+.03*t*sin(8*a))
for n,T,c in [('cape',[0,.15,.3,.5,.7,.9,1],teal),('border',[.93,.956],gold),('edge',[.975,.987],bronze)]:
 rows=[]
 for t in T:
  row=[]
  for j in range(33):
   x,y,z=fold(t,j)
   row.append((x*(1 if n=='cape' else 1.025),y*(1 if n=='cape' else 1.025),z))
  rows.append(row)
 cloth(n,rows,c)
# Crossover shoulder wrap and a brass astrolabe clasp
for j in range(3):
 pts=[]
 for a in range(25):
  a*=pi/12
  pts.append((.226*cos(a),.184*sin(a),1.288+j*.043-.044*cos(a+j*.55)+.018*sin(2*a)))
 path('scarf'+str(j),pts,.055,[teal,sea,teal][j])
path('sling',[(-.194,-.103,1.234),(-.114,-.14,1.11),(.047,-.17,1.02),(.16,-.108,.923)],.026,hide)
for j,(r,y,c) in enumerate([(.078,-.20,gold),(.062,-.216,ink),(.046,-.225,bronze)]):
 add('medal'+str(j),f'cyl({r},.019,axis=y) | move(-.129,{y},1.24)',c)
ell('light',-.129,-.241,1.24,.017,.013,.042,'.25,1,.94',24)
ell('clasp',0,-.17,.897,.048,.025,.046,gold)
# Fox face with separate floating lower jaw
shape('head',[(1.377,0,-.026,.093,.086),(1.456,0,-.017,.178,.141),(1.536,0,-.008,.224,.182),(1.64,0,0,.193,.179),(1.722,0,.007,.15,.151),(1.77,0,.02,.083,.09),(1.785,0,.022,.027,.035)],russet)
for i,k in [(-1,'L'),(1,'R')]:
 shape('ear'+k,[(1.622,.128*i,.027,.079,.084),(1.747,.17*i,.044,.068,.056),(1.886,.214*i,.066,.03,.027),(1.965,.224*i,.072,.006,.007)],russet)
 shape('tuft'+k,[(1.875,.211*i,.066,.034,.031),(1.975,.225*i,.073,.004,.005)],ink)
 cloth('inner'+k,[[(.105*i,-.03,1.706),(.16*i,-.034,1.708),(.214*i,-.007,1.707)],[(.18*i,.008,1.817),(.199*i,.007,1.827),(.218*i,.015,1.834)],[(.212*i,.044,1.907),(.218*i,.044,1.909),(.223*i,.046,1.91)]],hide)
 shape('cheek'+k,[(1.415,.083*i,-.105,.05,.05),(1.464,.112*i,-.105,.076,.062),(1.518,.151*i,-.094,.094,.076),(1.557,.189*i,-.081,.075,.039),(1.576,.238*i,-.066,.035,.023)],ivory)
 ell('eye'+k,.09*i,-.17,1.583,.032,.022,.044,black,i*13)
 ell('glint'+k,.087*i,-.191,1.6,.008,.006,.009,ivory)
 ell('brow'+k,.091*i,-.154,1.657,.045,.012,.011,ivory,-i*16)
 ell('muzzle'+k,.043*i,-.206,1.504,.066,.081,.045,ivory,i*6)
 for j in range(3):ell('dot'+str(j)+k,i*(.048+j*.012),-.286+j*.006,1.504+j*.007,.004,.004,.004,hide)
ell('nose',0,-.28,1.541,.044,.03,.024,black)
ell('mouth',0,-.206,1.461,.077,.054,.025,black)
ell('jaw',0,-.201,1.447,.084,.067,.026,ivory)
# Tilted aviator goggles resting on the brow
for i,k in [(-1,'L'),(1,'R')]:
 for j,(r,y,c) in enumerate([(.079,-.11,hide),(.069,-.13,gold),(.058,-.14,ink),(.046,-.15,navy)]):
  add('goggle'+str(j)+k,f'cyl({r},.028,axis=y) | rot(-24,0,{i*14}) | move({i*.085},{y},1.741)',c)
 ell('shine'+k,i*.085-.013,-.169,1.755,.022,.007,.006,sea,-35)
path('bridge',[(-.025,-.16,1.736),(0,-.17,1.751),(.025,-.16,1.736)],.01,gold)
pathlib.Path(__file__).with_name('pilot.pipe').write_text('\n'.join(line)+'\n')
