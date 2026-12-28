"""film_vortex.py BASE OUT desktop|phone — scènes de démonstration (bibliothèque : skill filmer-une-page)."""
import sys, os
sys.path.insert(0, os.path.expanduser('~/.claude/skills/filmer-une-page/scripts'))
from film import shoot
async def musee(f):
    await f.go('/'); H = f.h
    if not f.phone: await f.move(f.w * .15, H * .4, .1); await f.move(f.w * .82, H * .35, 2.2)
    else: await f.wait(.6)
    await f.scroll(H * 1.35, 2.2); await f.wait(.4); await f.scroll(H * 2.55, 2); await f.wait(.4); await f.scroll(H * 3.7, 2); await f.wait(.4); await f.scroll(H * 4.95, 2); await f.wait(.6)
async def voiture(f):
    await f.go('/vehicules/bugatti-veyron'); H = f.h; await f.wait(.5); await f.scroll(H * 1.3, 1.6); await f.wait(.4)
    for i in (0, 1): y = await f.top(f'.n{i}'); await f.scroll(y + H * .15, 1.6); await f.wait(.7)
    y = await f.top('.studio'); await f.scroll(y + H * .12, 1.8); await f.settle(8)
    if not f.phone: await f.move(f.w * .2, H * .4, .5); await f.move(f.w * .8, H * .4, 1.8)
    b = f.p.locator('.keys button'); await f.to(b.nth(2), .6); await f.wait(2.4); await f.to(b.nth(2), .2); await f.wait(.6); await f.to(b.nth(1), .5); await f.wait(2)
async def duel(f):
    await f.go('/comparer?a=alfa-romeo-carabo&b=lamborghini-countach'); w, H = f.w, f.h; await f.move(w * .5, H * .4, .4); await f.p.mouse.down(); await f.move(w * .15, H * .4, 1.2); await f.move(w * .88, H * .4, 1.8); await f.move(w * .5, H * .4, 1); await f.p.mouse.up(); await f.wait(.4)
shoot(sys.argv[1], sys.argv[2], sys.argv[3], [musee, voiture, duel])
