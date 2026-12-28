"""film_vortex.py BASE OUT desktop|phone [scène...] — démonstration complète des interactions.
Bibliothèque : ~/.claude/skills/filmer-une-page/scripts/film.py"""
import sys, os
sys.path.insert(0, os.path.expanduser('~/.claude/skills/filmer-une-page/scripts'))
from film import shoot

async def musee(f):
    """L'entrée, puis les quatre salles au défilement."""
    await f.go('/'); H = f.h
    if not f.phone: await f.move(f.w * .12, H * .42, .1); await f.move(f.w * .86, H * .34, 2.4)
    else: await f.wait(.8)
    for k in (1.35, 2.55, 3.75, 4.95, 6.1): await f.scroll(H * k, 2); await f.wait(.45)

async def salles(f):
    """La liste des vingt voitures : la voiture suit le nom, les filtres de salle."""
    await f.go('/collections'); H = f.h; await f.wait(.5)
    await f.scroll(H * .55, 1.4); await f.wait(.5); await f.scroll(H * 1.5, 2.2); await f.wait(.5)
    await f.scroll(0, 1.2); b = f.p.locator('.picks button')
    for i in (2, 4): await f.to(b.nth(i), .6); await f.wait(1.1)
    await f.to(f.p.get_by_role('searchbox'), .6, click=True); await f.p.keyboard.type('gandini', delay=70); [await f.frame() for _ in range(14)]; await f.wait(1.2)

async def voiture(f):
    """Une fiche entière : révélation, histoire, trois détails, moteur, studio."""
    await f.go('/vehicules/bugatti-veyron'); H = f.h; await f.wait(.6); await f.scroll(H * 1.3, 1.8); await f.wait(.5)
    for i in (0, 1, 2): y = await f.top(f'.n{i}'); await f.scroll(y + H * .16, 1.6); await f.wait(.75)
    y = await f.top('.tech'); await f.scroll(y + H * .1, 1.6); await f.wait(2.2)
    y = await f.top('.studio'); await f.scroll(y + H * .12, 1.6); await f.settle(10)
    if not f.phone: await f.move(f.w * .18, H * .42, .5); await f.move(f.w * .82, H * .38, 2)
    b = f.p.locator('.keys button')
    await f.to(b.nth(2), .6); await f.wait(2.6); await f.to(b.nth(2), .25); await f.wait(.5)
    await f.to(b.nth(1), .5); await f.wait(2); await f.to(b.nth(1), .25)
    await f.to(b.nth(0), .5); await f.wait(1.8)

async def moteurs(f):
    """Le W16 puis le V12, et la montée en régime."""
    await f.go('/moteurs'); H = f.h; await f.wait(1.2)
    p = f.p.locator('.picks button'); await f.to(p.nth(5), .7); await f.wait(2.4)
    r = f.p.locator('.dash input'); b = await r.bounding_box()
    await f.move(b['x'] + b['width'] * .1, b['y'] + b['height'] / 2, .6); await f.p.mouse.down()
    await f.move(b['x'] + b['width'] * .95, b['y'] + b['height'] / 2, 2.6); await f.p.mouse.up(); await f.wait(1.4)
    await f.to(p.nth(2), .7); await f.wait(2.6)

async def duel(f):
    """Le tube sépare deux voitures."""
    await f.go('/comparer?a=alfa-romeo-carabo&b=lamborghini-countach'); w, H = f.w, f.h
    await f.move(w * .5, H * .4, .4); await f.p.mouse.down()
    await f.move(w * .14, H * .4, 1.3); await f.move(w * .88, H * .4, 2); await f.move(w * .5, H * .4, 1); await f.p.mouse.up(); await f.wait(.5)
    await f.scroll(H * .9, 1.4); await f.wait(1)

async def frise(f):
    """1954 à 2019, une voiture après l'autre."""
    await f.go('/histoire'); H = f.h; await f.wait(.6)
    for k in (1.1, 2.2, 3.3, 4.4, 5.5): await f.scroll(H * k * .9, 1.3); await f.wait(.3)

async def galerie(f):
    """Le mur de photographies, puis une image en grand."""
    await f.go('/galerie'); await f.wait(.8); s = f.p.locator('.strip'); b = await s.bounding_box()
    y = b['y'] + b['height'] / 2
    await f.move(f.w * .8, y, .5); await f.p.mouse.down(); await f.move(f.w * .1, y, 2.2); await f.p.mouse.up(); await f.wait(.6)
    await f.to(f.p.locator('.strip button').nth(2), .7); await f.wait(1.8)
    await f.to(f.p.get_by_role('button', name='Suivante'), .6); await f.wait(1.4)

async def cinema(f):
    """Le mode cinéma : le musée se montre seul."""
    await f.go('/vehicules/ferrari-250-gto'); await f.wait(.5)
    await f.to(f.p.get_by_role('button', name='Mode cinéma'), .7); await f.wait(13)
    await f.to(f.p.get_by_role('button', name='Quitter'), .6); await f.wait(1)

S = dict(musee=musee, salles=salles, voiture=voiture, moteurs=moteurs, duel=duel, frise=frise, galerie=galerie, cinema=cinema)
only = sys.argv[4:]
shoot(sys.argv[1], sys.argv[2], sys.argv[3], [v for k, v in S.items() if not only or k in only])
