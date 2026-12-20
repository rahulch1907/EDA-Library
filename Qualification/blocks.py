"""Original 1 nm engineering data. Only boundary, SREF and AREF are used."""
import struct,math,json
from pathlib import Path
def word(*v):return struct.pack('>'+len(v)*'h',*v)
def xy(*v):return struct.pack('>'+len(v)*'i',*v)
def real(v):
    if v==0:return bytes(8)
    e=math.floor(math.log(v,16))+1
    return bytes([e+64])+int(v*16**(-e)*2**56).to_bytes(7,'big')
def rec(k,t=0,b=b''):
    if len(b)%2:b+=b'\x00'
    return word(len(b)+4)+bytes([k,t])+b
def name(k,s):return rec(k,6,s.encode())
stamp=word(*(2026,12,18,0,0,0)*2)
def stream(cells):
    out=rec(0,2,word(600))+rec(1,2,stamp)+name(2,'RAHULPV')+rec(3,5,real(.001)+real(1e-9))
    for key,b in cells.items():out+=rec(5,2,stamp)+name(6,key)+b+rec(7)
    return out+rec(4)
def box(l,x,y,w,h):
    return rec(8)+rec(13,2,word(l))+rec(14,2,word(0))+rec(16,3,xy(x,y,x+w,y,x+w,y+h,x,y+h,x,y))+rec(17)
def ref(cell,x,y,n=1,m=1,pitch=0,turn=0,mirror=False):
    ar=n*m>1
    a=rec(11 if ar else 10)+name(18,cell)
    if turn or mirror:a+=rec(26,1,word(-32768 if mirror else 0))+rec(28,5,real(turn))
    if ar:a+=rec(19,2,word(n,m))
    return a+rec(16,3,xy(x,y,x+pitch*n,y,x,y+pitch*m) if ar else xy(x,y))+rec(17)
def array():
    tiles={}
    for tag in ('GOOD','OPEN'):
        cell=box(10,100,360,800,280)+box(12,350,100,300,800)
        if tag=='GOOD':cell+=box(11,400,400,200,200)
        tiles['VIA_'+tag]=cell
    tiles['QUAD']=ref('VIA_GOOD',0,0,4,4,1000)
    tiles['PATCH']=b''.join(ref('VIA_OPEN' if i==2 and j==1 else 'VIA_GOOD',1000*i,1000*j) for j in range(4) for i in range(4))
    tiles['TILE']=ref('QUAD',0,0,8,8,4000)
    tiles['ECO_TILE']=b''.join(ref('PATCH' if i==5 and j==3 else 'QUAD',4000*i,4000*j) for j in range(8) for i in range(8))
    tiles['BANK']=ref('TILE',0,0,8,8,32000)
    tiles['ECO_BANK']=b''.join(ref('ECO_TILE' if i==1 and j==4 else 'TILE',32000*i,32000*j) for j in range(8) for i in range(8))
    tiles['SENSOR']=ref('BANK',0,0,8,4,256000)+ref('ECO_BANK',2304000,0,turn=90)+ref('ECO_BANK',2048000,768000,mirror=True)
    return stream(tiles)
def layouts():
    items=[]
    def add(title,rows,ports,defect='',ratio=1,policy=''):
        cells=b'';text=[];n=0
        for j,row in enumerate(rows[::-1]):
            for i,v in enumerate(row):
                if v=='.':continue
                x=i*1800;y=j*1600
                if defect=='shift' and n==1:x+=320
                width=740 if defect=='width' and n==2 else 660
                length=180
                if v=='X':
                    cells+=box(90,x+100,y+100,1600,1400)
                cells+=box(2,x+200,y+470,1400,width)+box(5,x+810,y+180,length,1240)
                for off in (450,1350):
                    cells+=box(8,x+off-80,y+720,160,160)+box(10,x+off-180,y+490,360,560)
                if v=='X':continue
                n+=1
                d,g,s,b,model=ports[v]
                if defect=='body' and n==3:b='VSS'
                if defect=='gate' and n==2:g='FLOAT'
                text.append(f'M{n} {d} {g} {s} {b} {model} W={width}n L={length}n')
        key='PAIR_%02d'%(len(items)+1)
        spice='.SUBCKT '+key+' '+' '.join(sorted({p for r in text for p in r.split()[1:5]}))+'\n'+'\n'.join(text)+'\n.ENDS '+key
        items.append(dict(title=title,key=key,spice=spice,ratio=ratio,policy=policy,stream=stream({key:cells})))
    diff={'A':('OUTP','INP','TAIL','VSS','NMOS'),'B':('OUTN','INN','TAIL','VSS','NMOS')}
    mirror={'A':('REF','REF','VDD','VDD','PMOS'),'B':('OUT','REF','VDD','VDD','PMOS')}
    cross={'A':('Q','QB','VSS','VSS','NMOS'),'B':('QB','Q','VSS','VSS','NMOS')}
    dual=['XABBAX','XBAABX']
    add('Input stage · split fingers',dual,diff)
    add('Input stage · location skew',dual,diff,'shift')
    add('Bias stage · 1 to 2', ['XBABBABX','XBABBABX'],mirror,ratio=2)
    add('Bias stage · bulk tie',dual,mirror,'body')
    add('Sense stage · feedback',dual,cross)
    add('Bias stage · gradient exposure',['XABABX','XABABX'],mirror)
    add('Input stage · edge environment',['.ABBAX','XBAABX'],diff)
    add('Input stage · geometry spread',dual,diff,'width')
    add('Input stage · pin split',dual,diff,'gate')
    add('Bias stage · ratio audit',dual,mirror,ratio=2)
    add('Sense stage · quadrant array',['XABABX','XBABAX','XBABAX','XABABX'],cross)
    add('Input stage · 32 slices',['XABBAABBAX','XBAABBAABX']*2,diff)
    return items
def build(folder):
    folder.mkdir(exist_ok=True)
    (folder/'sensor.gds').write_bytes(array())
    records=[]
    for item in layouts():
        path=folder/item['key']
        path.with_suffix('.gds').write_bytes(item.pop('stream'))
        path.with_suffix('.sp').write_text(item['spice']+'\n')
        records.append(item)
    (folder/'devices.json').write_text(json.dumps(records,indent=2)+'\n')
if __name__=='__main__':build(Path(__file__).resolve().parent/'layout')
