"""Author and licence of every Commons file used, read from its own page."""
import re,html,os,json,hashlib,urllib.parse,sys
from commons import get
os.makedirs('pages',exist_ok=True)
def page(f):
    p='pages/'+hashlib.md5(f.encode()).hexdigest()
    if not os.path.exists(p):
        c,h=get('https://commons.wikimedia.org/wiki/'+urllib.parse.quote(f.replace(' ','_')))
        if c!='200' or len(h)<5000: return ''
        open(p,'w').write(h)
    return open(p).read().replace('&#95;','_')
T=lambda x:re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>','',re.sub(r'<style.*?</style>','',x,flags=re.S)))).strip()
def meta(f):
    h=page(f); b=h[h.find('mw-content-text'):]; L=[]
    L=[T(x) for x in re.findall(r'licensetpl_short"[^>]*>(.*?)</span>',b)]
    cell=lambda k:(re.search(r'id="fileinfotpl_'+k+r'"[^>]*>.*?</td>\s*<td[^>]*>(.*?)</td>\s*</tr>',b,re.S) or [0,''])[1]
    a=T(cell('aut')); a=re.sub(r'\s*\(?(talk|contact|discussion).*$','',a) if len(a)>60 else a; d=T(cell('desc')) or T((re.search(r'<td class="description">(.*?)</td>',b,re.S) or [0,''])[1])
    return {'file':f,'license':(sorted(set(L),key=lambda x:(0 if x in('CC0','Public domain') else 1 if 'CC BY' in x and 'SA' not in x else 2 if 'CC BY-SA' in x else 3,x))+[None])[0],'all':sorted(set(L)),'author':a[:90],'desc':d[:260],'date':T(cell('date'))[:40]}
