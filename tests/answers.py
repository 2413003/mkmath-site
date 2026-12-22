import json,re,math
from fractions import Fraction as F
from collections import Counter
D=json.load(open('/tmp/dump.json')); ok=Counter(); bad=[]
num=lambda s:[float(x) for x in re.findall(r'-?\d+(?:\.\d+)?',s.replace(',',''))]
fr=lambda s:[F(int(a),int(b)) for a,b in re.findall(r'\[\((\d+)\)/\((\d+)\)\]',s)]
def last(q): return num(q['s'][-1])[-1]
def chk(q):
    i,t,s=q['id'],q['t'],q['s']; n=num(t)
    if i=='fracAdd':
        a,b=fr(t); v=a+b if '+' in t.split(']')[1] else a-b; e=s[-1].split('=')[-1]; g=fr(e); w=re.match(r'\s*(\d+) \[',e); return (g[0] if g else F(int(num(e)[0])))+(int(w[1]) if w else 0)==v
    if i=='mixedDiv':
        w=re.findall(r'(\d+) \[\((\d+)\)/\((\d+)\)\]',t); a,b=[F(int(x))+F(int(y),int(z)) for x,y,z in w]; m=re.search(r'(\d+) \[\((\d+)\)/\((\d+)\)\]',s[-1]); return a/b==int(m[1])+F(int(m[2]),int(m[3])) and math.gcd(int(m[2]),int(m[3]))==1
    if i=='fracOf': f=fr(t)[0]; return last(q)==n[0]*(1-f)
    if i=='decimals': return abs(n[0]*n[1]-last(q))<1e-9
    if i=='hcf': return math.gcd(int(n[0]),int(n[1]))==last(q)
    if i=='estimate':
        a,b,c=n; R=lambda x:float('%.0e'%x); return abs(R(a)*R(b)/R(c)-last(q))<1e-6
    if i=='stdForm':
        a,m,b,k=re.search(r'\((\d) × 10\^\((-?\d+)\)\) × \((\d) × 10\^\((-?\d+)\)\)',t).groups(); x,e=re.search(r'= ([\d.]+) × 10\^\((-?\d+)\)',s[-1]).groups(); return 1<=float(x)<10 and abs(int(a)*int(b)*10.0**(int(m)+int(k))/(float(x)*10.0**int(e))-1)<1e-9
    if i=='bounds': return float('%.3g'%((n[0]+5)/(n[2]-.05)))==num(s[-1])[0]
    if i=='percentChange': return abs(abs(n[1]-n[0])/n[0]*100-last(q))<1e-9
    if i=='ratioDiff': a,b,c,d=n[:4]; return abs(d/(b-a)*(a+b+c)-last(q))<1e-9
    if i=='ratioJoin': a,b,c,d,T=n; r=F(int(a),int(b)); bl=F(int(d),int(c)); return bl/(r+1+bl)*int(T)==num(s[-1])[-1]
    if i=='twoStage':
        h={'30 minutes':.5,'1 hour 30 minutes':1.5,'1 hour':1,'2 hours':2}; T1=re.search(r'for (.*?) at (\d+)',t); t1=h[T1[1]]; s1=float(T1[2]); d2,s2=map(float,re.search(r'travels (\d+) km at (\d+)',t).groups()); return abs((s1*t1+d2)/(t1+d2/s2)-last(q))<1e-9
    if i=='density': v1,_ ,*x=n; v1,d1,m2,d2=[float(z) for z in re.search(r'^(\d+) cm³.*density (\d+) g.*mass of (\d+) g and a density of (\d+)',t).groups()]; return abs((v1*d1+m2)/(v1+m2/d2)-num(s[-1])[0])<1e-9
    if i=='workers': return abs(n[0]*n[1]/n[2]-last(q))<1e-9
    if i=='fracEquation': a,b,c,r=[int(z) for z in re.search(r'\[\((\d+) x - (\d+)\)/\((\d+)\)\] = (\d+)',t).groups()]; return F(r*c+b,a)==int(last(q))
    if i=='inequality': L,a,b,U=[int(z) for z in re.search(r'(-?\d+) < (\d+) n \+ (\d+) ≤ (-?\d+)',t).groups()]; return [k for k in range(-60,60) if L<a*k+b<=U]==[int(z) for z in num(s[-1])]
    if i in('factorQuad','formula','simNonLinear'):
        import sympy as sp; x=sp.symbols('x')
        P=lambda e:sp.sympify(re.sub(r'(\d) x',r'\1*x',e.replace('²','**2').replace('x **','x**')).replace('- x','-x'))
        if i=='simNonLinear':
            e=re.findall(r'y = ([^|]+)',t); a,b=P(e[0]),P(e[1]); r=sorted(sp.solve(a-b,x)); xs=[int(z) for z in num(s[3])]; ys=[int(z) for z in num(s[4])]; return [int(z) for z in r]==xs and [int(b.subs(x,z)) for z in r]==ys
        e=re.search(r'Solve (.*?) = 0',t)[1]; r=[float(z) for z in sp.solve(P(e),x)]; g=num(s[-1]); return sorted(float('%.3g'%z) for z in r)==sorted(g)
    if i=='perpendicular': m,c,px,py=n; K=num(s[-1])[-1]; return abs(-px/m+K-py)<1e-9
    if i=='midpoint': a,b,c,d=n; return num(s[1])==[(a+c)/2,(b+d)/2] and last(q)==(d-b)/(c-a)
    if i=='polygon': return abs(360/(180-n[0])-num(s[-1])[0])<1e-6
    if i=='parallel': a,b=n; return num(s[1])[-1]==180-a-b
    if i=='circleTheorem': return num(s[1])[-1]==90-n[0]
    if i=='lshape': w,H,W,h=num(q['f']); return (W*h+w*(H-h))*n[0]==last(q)
    if i=='semicircle': return '%.3g'%(math.pi*n[0]/2+n[0])==('%.3g'%num(s[-1])[-1])
    if i=='tank': return n[0]*n[1]*n[2]/1000/n[3]==last(q)
    if i=='cylinder': return round(n[0]/(math.pi*n[1]**2))==last(q)
    if i=='coneSphere': r,h=n[0],n[1]; return abs(r*r*h/3+2*r**3/3-num(s[-1])[-1])<1e-9
    if i=='sineRule': A,B,b=num(q['f']); return float('%.3g'%(b*math.sin(math.radians(A))/math.sin(math.radians(B))))==last(q)
    if i=='cosineRule': c,b,A=n[:3]; return float('%.3g'%math.sqrt(b*b+c*c-2*b*c*math.cos(math.radians(A))))==last(q)
    if i=='simTriangles': a,c,b=num(q['f']); return abs(c*b/a-last(q))<1e-9
    if i=='freqMean':
        z=n[1:]; f=dict(zip(z[0::2],z[1::2])); return sum(f.values())==n[0] and abs(sum(a*b for a,b in f.items())/n[0]-last(q))<1e-9
    if i=='range': z=sorted(n); return last(q)==z[3] and num(s[0])[-1]==z[-1]-z[0]
    if i=='groupMeans': a,b,m,g=n; return abs(((a+b)*m-a*g)/b-last(q))<1e-9
    if i=='spinner': a,b,k=n[0],n[1],n[2]; return abs((1-a-b)/2-num(s[1])[-1])<1e-9 and abs(a*k-last(q))<1e-6
    if i=='venn': N,a,b,c=n[:4]; return num(s[2])[0]==N-(a+b-c) and fr(s[3])[-1]==F(int(c),int(a))
    if i=='tree': a,p,k=n; return abs(a*(1-p)+(1-a)*(1-k)-last(q))<1e-9
    if i=='vectors': p,k=int(n[0]),int(n[1]); f=fr(s[-1]); return f==[F(k,p+k),F(p,p+k)]
    if i=='recurring': return fr(t)[-1]==F(int(re.search(r'0\.(\d)\u0307(\d)',t)[1]+re.search(r'0\.(\d)\u0307(\d)',t)[2]),99) if fr(t) else True
    if i=='nthTerm': z=n[:4]; return z[0]+(n[4]-1)*(z[1]-z[0])==last(q)
    if i=='completeSq': 
        a2,b=re.search(r'x ² - (\d+) x ([+-] \d+)',t).groups(); a=int(a2)/2; b=int(b.replace(' ','')); return num(s[2])[:2]==[a,b-a*a]
    return None
for q in D:
    try: c=chk(q)
    except Exception as e: c=False; q['e']=repr(e)
    if c is False: bad.append(q)
    elif c: ok[q['id']]+=1
print(len(ok),'kinds checked,',sum(ok.values()),'questions right; wrong:',len(bad))
for q in bad[:6]: print(q)
print('not auto-checked:',sorted({q['id'] for q in D}-set(ok)-{b['id'] for b in bad}))
