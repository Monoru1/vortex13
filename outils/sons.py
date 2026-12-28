import json,os,subprocess,shutil,re
from meta import meta
N={'ford-gt40':('GT40_(1965)','Une GT40 de 1965.'),'lamborghini-countach':('Countach','Une Countach au ralenti, puis en accélération.'),'ferrari-f40':('Ferrari_F40_-','Une F40.'),'ferrari-laferrari':('LaFerrari','Une LaFerrari.'),'mclaren-p1':('M1xuT','Une P1.'),'porsche-918-spyder':('918_Spy','Une 918 Spyder.'),'bugatti-chiron-ss-300':('Bugatti_Chiron','Une Chiron de série, même W16.'),'bugatti-veyron':('Veyron_Grand','Une Veyron Grand Sport, au départ de la course de côte de Goodwood.'),'mclaren-f1':('F1_GTR','Une F1 GTR de course, de 1995 : le même V12 BMW, sans silencieux de route.'),'ferrari-250-gto':('Breadvan','La 250 GT Breadvan de 1961 : une cousine, animée par le même V12 de 3 litres.'),'jaguar-e-type':('D-Type','Une Type D de 1956 : son aînée de course, même famille de six-cylindres.'),'porsche-911-carrera-rs':('911R','Une 911 R de 1967 : une ancêtre de course, au six-cylindres plus petit.'),'koenigsegg-jesko':('Koenigsegg_Agera','Une Agera, le modèle qui la précède.'),'alfa-romeo-carabo':('Tipo_33_2_Daytona','Une Alfa Romeo 33/2 de course, de 1968 : le même V8.')}
d=json.load(open('sounds.json')); O='/home/claude/vortex13/public/sons'; os.makedirs(O,exist_ok=True); R=[]
skip={'ferrari-250-gto'} if not os.path.exists('snd/ferrari-250-gto.mp3.ok') else set()
ORDER=re.findall(r'slug: "([^"]+)", room',open('/home/claude/vortex13/src/data/cars.ts').read())
for s in ORDER:
    if s not in N or s in skip or not os.path.exists(f'sndout/{s}.mp3'): continue
    k=[f for f in d if N[s][0] in f][0]; m=meta(k); shutil.copy(f'sndout/{s}.mp3',O); R.append({'car':s,'file':k,'author':m['author'].replace(' (YouTube)',', YouTube'),'license':m['license'],'note':N[s][1]}); print(s,m['author'],m['license'],'|',m['desc'][:120])
json.dump(R,open('/home/claude/vortex13/src/data/sons.json','w'),indent=0,ensure_ascii=False)
