import re,sys,json,time,html,urllib.parse,subprocess
UA="VortexMuseum/1.0 (https://ryadsaka.com; contact@ryadsaka.com) polite, 1 req per 2 s"
def get(u,out=None):
    for k in range(6):
        time.sleep(4)
        r=subprocess.run(['curl','-s','-L','-m','60','-A',UA,'-w','\n%{http_code} %header{retry-after}']+(['-o',out] if out else [])+[u],capture_output=True); t=r.stdout.decode('utf8','replace'); code,_,ra=t.rsplit('\n',1)[1].partition(' ')
        if code!='429': break
        w=int(ra) if ra.strip().isdigit() else 60*(k+1); print('   429, attente',w,flush=True); time.sleep(w)
    return code,(t.rsplit('\n',1)[0] if not out else '')
def cat(name):
    c,h=get('https://commons.wikimedia.org/wiki/Category:'+urllib.parse.quote(name.replace(' ','_')))
    files=[]
    for m in re.finditer(r'<li class="gallerybox".*?</li>',h,re.S):
        b=m[0]; f=re.search(r'href="/wiki/(File:[^"]+)"',b); s=re.search(r'src="([^"]+)"',b); d=re.search(r'([\d,]+) × ([\d,]+)',b)
        if f and s: files.append((html.unescape(urllib.parse.unquote(f[1])),s[1],d and (int(d[1].replace(',','')),int(d[2].replace(',','')))))
    subs=[html.unescape(urllib.parse.unquote(x)) for x in re.findall(r'class="CategoryTreeItem">.*?href="/wiki/Category:([^"]+)"',h,re.S)]
    return c,files,subs
if __name__=='__main__':
    c,f,s=cat(sys.argv[1]); print(c,len(f),len(s)); [print(x) for x in f[:12]]; print(s[:40])
