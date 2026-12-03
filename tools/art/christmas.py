# Generates the Christmas hills, window glow and snowflake tiles (run from the repo root; writes the
# data: URLs into christmas-game/theme.css and shared/kit.css in place of the previous ones).
import urllib.parse, random, re, sys
INK="#0c1230"
def enc(svg): return urllib.parse.quote(svg, safe=" =:/'(),.-;#").replace('#','%23').replace('"',"'")
NS="vector-effect='non-scaling-stroke'"
# Cottages are drawn ~2.3x taller than they look: the hills picture is squashed to fit --hill.
def cottage(x, base, w=40, h=42, roof=36):
    top=base-h
    s=f"<path d='M{x+w*0.66} {top-roof*0.4}V{top-roof*0.95}H{x+w*0.66+10}V{top-roof*0.25}Z' fill='#8a4b3c' stroke='{INK}' stroke-width='3' {NS}/>"
    s+=f"<path d='M{x} {base+60}V{top}H{x+w}V{base+60}Z' fill='#6b4060' stroke='{INK}' stroke-width='4' {NS}/>"
    s+=f"<path d='M{x-9} {top+6}L{x+w/2} {top-roof}L{x+w+9} {top+6}Z' fill='#c8463d' stroke='{INK}' stroke-width='4' {NS}/>"
    s+=f"<path d='M{x-6} {top-2}L{x+w/2} {top-roof}L{x+w+6} {top-2}L{x+w*0.7} {top-roof*0.45}L{x+w*0.5} {top-roof*0.62}L{x+w*0.28} {top-roof*0.4}Z' fill='#f4f8ff' stroke='{INK}' stroke-width='2.5' {NS}/>"
    return s
def windows(x, base, w=40, h=42, glow=False):
    top=base-h; out=""
    for wx in (x+7, x+w-17):
        if glow: out+=f"<ellipse cx='{wx+5}' cy='{top+19}' rx='20' ry='30' fill='url(#g)'/>"
        else: out+=f"<rect x='{wx}' y='{top+9}' width='10' height='20' rx='2' fill='#ffd27a' stroke='{INK}' stroke-width='2.5' {NS}/>"
    return out
houses=[(140,104),(196,100),(630,124),(1000,110),(1052,112)]
back="M-10 62C90 18 210 6 330 40S520 96 640 58 860 4 990 34 1150 70 1210 44V210H-10Z"
front="M-10 120C150 72 330 70 520 104S860 150 1010 100 1170 84 1210 92V210H-10Z"
svg="<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 200' preserveAspectRatio='none'>"
svg+=f"<path d='{back}' fill='#c9d8ef' stroke='{INK}' stroke-width='5' {NS}/>"
for x,b in houses: svg+=cottage(x,b)+windows(x,b)
svg+=f"<path d='{front}' fill='#f2f6ff' stroke='{INK}' stroke-width='6' {NS}/>"
svg+="<path d='M-10 170C250 140 520 150 760 168S1100 176 1210 160V210H-10Z' fill='#dbe6f6'/></svg>"
glow="<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 200' preserveAspectRatio='none'><defs><radialGradient id='g'><stop offset='0' stop-color='#ffd27a' stop-opacity='.8'/><stop offset='1' stop-color='#ffb347' stop-opacity='0'/></radialGradient></defs>"
for x,b in houses: glow+=windows(x,b,glow=True)
glow+="</svg>"
def flakes(size, n, rmin, rmax, seed):
    random.seed(seed); s=f"<svg xmlns='http://www.w3.org/2000/svg' width='{size}' height='{size}'><g fill='#fff'>"
    for _ in range(n):
        x,y=random.uniform(0,size),random.uniform(0,size); r=random.uniform(rmin,rmax); o=random.uniform(.6,1)
        s+=f"<circle cx='{x:.0f}' cy='{y:.0f}' r='{r:.1f}' opacity='{o:.2f}'/>"
    return s+"</g></svg>"
url=lambda svg: f'url("data:image/svg+xml,{enc(svg)}")'
land=url(svg)+' bottom center / max(100%, 1100px) 100% no-repeat'
lights=url(glow)+' bottom center / max(100%, 1100px) 100% no-repeat'
f1,f2,f3=url(flakes(320,22,2.2,3.6,1)),url(flakes(460,12,3.8,6,2)),url(flakes(600,6,6,9,3))
t=open('christmas-game/theme.css').read()
t=re.sub(r'\.kit-land \{ background: url\("[^"]*"\)[^;]*;', lambda m: '.kit-land { background: '+land+';', t)
t=re.sub(r'(\.kit-land::after \{ content: ""; position: absolute; inset: 0; background: )url\("[^"]*"\)[^;]*;', lambda m: m.group(1)+lights+';', t)
open('christmas-game/theme.css','w').write(t)
k=open('shared/kit.css').read()
for sel,f in [('.kit-snow i {',f1),('.kit-snow i:nth-child(2) {',f2),('.kit-snow i:nth-child(3) {',f3)]:
    i=k.index(sel); j=k.index('background-image: ',i)+len('background-image: '); e=k.index('; animation',j)
    k=k[:j]+f+k[e:]
open('shared/kit.css','w').write(k)
print("ok")
