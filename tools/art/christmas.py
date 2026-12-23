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
        if glow: out+=f"<ellipse cx='{wx+5}' cy='{top+19}' rx='22' ry='34' fill='url(#g)'/>"
        else: out+=f"<rect x='{wx}' y='{top+9}' width='10' height='20' rx='2' fill='#ffc44d' stroke='{INK}' stroke-width='2.5' {NS}/><path d='M{wx+3} {top+11.5}h4v7h-4z' fill='#fff0b8'/>"
    return out
# An evergreen: three snowy tiers and a trunk. soft=True is a faraway one: a flat, pale shape with no outline.
def tree(x, base, h=62, w=25, soft=False):
    tiers=[(0,.46,.62),(.24,.72,.8),(.48,1,1)]            # top, bottom (share of the height) and width of each tier
    if soft:
        return f"<path d='M{x} {base-h}L{x+w/2} {base}H{x-w/2}Z' fill='{FAR_TREE}'/>"
    y=lambda f: round(base-h+f*h,1)
    s=f"<path d='M{x-2.5} {y(.95)}H{x+2.5}V{base+16}H{x-2.5}Z' fill='#5b3d3a' stroke='{INK}' stroke-width='2' {NS}/>"
    for a,b,k in reversed(tiers):
        r=round(w/2*k,1)
        s+=f"<path d='M{x} {y(a)}L{x+r} {y(b)}H{x-r}Z' fill='#2f6d5c' stroke='{INK}' stroke-width='2.5' {NS}/>"
        c=(b-a)*.42; q=round(r*.42,1)
        s+=f"<path d='M{x} {y(a)}L{x+q} {y(a+c)}L{x} {y(a+c*.72)}L{x-q} {y(a+c)}Z' fill='#f4f8ff'/>"
    return s
FAR,FAR_TREE,FAR_SNOW="#6d88bd","#5f7ab0","#93aad4"
# Cottages and trees keep to the sides: the middle of the picture stays quiet behind the games.
houses=[(132,104),(190,100),(330,90),(990,110),(1046,112)]
trees=[(30,112,70,28),(62,110,54,22),(110,104,60,25),(262,92,64,26),(292,92,48,20),(396,94,56,23),
       (940,116,56,23),(966,114,70,27),(1122,98,66,27),(1152,96,50,21),(1184,96,72,28)]
far_trees=[(445,58),(462,56),(477,60),(735,54),(752,52),(770,52)]
far="M-10 40C60 6 120 0 190 26S330 60 430 40 560 22 640 30 760 48 830 34 950 0 1030 10 1150 44 1210 22V210H-10Z"
back="M-10 62C90 26 210 18 330 46S520 96 640 66 860 18 990 40 1150 70 1210 50V210H-10Z"
front="M-10 120C150 72 330 70 520 104S860 150 1010 100 1170 84 1210 92V210H-10Z"
svg="<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 200' preserveAspectRatio='none'>"
svg+=("<defs><linearGradient id='b' x2='0' y2='1'><stop offset='0' stop-color='#d3e0f4'/><stop offset='.55' stop-color='#a9bee2'/></linearGradient>"
      "<linearGradient id='f' x2='0' y2='1'><stop offset='0' stop-color='#fafcff'/><stop offset='1' stop-color='#d5e2f5'/></linearGradient></defs>")
# far ridge: close to the sky's own colour and with no outline, so it reads as distance
svg+=f"<path d='{far}' fill='{FAR}'/><path d='M95 14C120 4 150 8 176 20 150 18 130 26 95 14ZM945 14C975 0 1010 2 1045 14 1010 12 985 24 945 14Z' fill='{FAR_SNOW}'/>"
for x,b in far_trees: svg+=tree(x,b+14,34,13,soft=True)
svg+=f"<path d='{back}' fill='url(#b)' stroke='{INK}' stroke-width='4' {NS}/>"
for x,b,h,w in trees: svg+=tree(x,b,h,w)
for x,b in houses: svg+=cottage(x,b)+windows(x,b)
svg+=f"<path d='{front}' fill='url(#f)' stroke='{INK}' stroke-width='6' {NS}/>"
svg+="<path d='M-10 170C250 140 520 150 760 168S1100 176 1210 160V210H-10Z' fill='#cfddf2'/></svg>"
glow="<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 200' preserveAspectRatio='none'><defs><radialGradient id='g'><stop offset='0' stop-color='#ffd984' stop-opacity='.95'/><stop offset='.4' stop-color='#ffb347' stop-opacity='.45'/><stop offset='1' stop-color='#ff9a3c' stop-opacity='0'/></radialGradient></defs>"
for x,b in houses:
    glow+=windows(x,b,glow=True)
    glow+=f"<ellipse cx='{x+20}' cy='{b+8}' rx='46' ry='22' fill='url(#g)' opacity='.6'/>"      # firelight on the snow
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
