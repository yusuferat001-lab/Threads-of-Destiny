"""simulateKapsamliHayat.ts çıktılarını (her biri bir JSON dizisi) raporlar.

Kullanım:
  # önce (çağ/meslek başına, paralel):  SIM_MESLEK="Tüccar" SIM_N=400 SIM_OUT=sonuc/Tüccar.json npx tsx scripts/simulateKapsamliHayat.ts
  python3 scripts/analizKapsamliHayat.py scripts/sonuc > rapor.md
Bölümler: genel özet, ölüm nedenleri, on yıllık gelir/gider tabloları (kalem payları), olay kaynakları,
bot sayaçları, sağlık değişimi (bot/olay/yıl hattı), "Borç ve yoksulluk" etiket kontrolü.
"""
import json, glob, collections, statistics as st, sys
import os
S=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'sonuc')
L=[]
for f in glob.glob(S+'/*.json'): L+=json.load(open(f))
ERA={'Orta Çağ':'OC','Sanayi Devrimi':'SD'}
def key(k): return (ERA[k['cag']],k['meslek'])
combos=sorted({key(k) for k in L})
G={}
def grp(f):
    if f.startswith('bankadisi'): return 'Banka dışı (dinamik)'
    if f=='kayitsiz': return 'Kayıtsız'
    if f.endswith('Yollari'): return 'Meslek yolları'
    if f.startswith(('ortaCag','sanayi')): return 'Meslek ana'
    if f in('sosyallesme',): return 'Sosyalleşme mekânı'
    if f in('aile','evlilikVeAile','iliskiler'): return 'Aile/evlilik/ilişki'
    if f.startswith('evcilHayvan'): return 'Evcil hayvan'
    if f in('genel','komikGaripOlaylar','komikOlumler','esyaVeGizem','buyuluOlaylar'): return 'Genel/komik/gizem'
    if f in('kureselOlaylar','vebaHastaligi','yolculuk') or f.startswith('bolgesel'): return 'Dünya/bölge/yolculuk/veba'
    if f.startswith('hizip'): return 'Hizip'
    if f in('hapis','aranmaSeviyesi'): return 'Hapis/aranma'
    return 'Sistem (vergi/otorite/geç takip/sağlık/yatkınlık/mülk)'
def pct(a,b): return 100*a/b if b else 0
out=[]
P=out.append
P('# GENEL ÖZET')
P(f'Toplam ömür: {len(L)}  hata: {sum(1 for k in L if k["hata"])}')
P('| çağ-meslek | n | ort ölüm yaşı | medyan | <40 ölüm % | servet medyan | servet p90 | servet<0 % | evli % | çocuk ort | maks çalışan ort | mülk ort | mağaza alım ort | sosyal ort | skor medyan |')
P('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|')
for c in combos:
    ks=[k for k in L if key(k)==c]
    ys=[k['olumYasi'] for k in ks]; sv=sorted(k['servetSon'] for k in ks)
    P(f"| {c[0]}-{c[1]} | {len(ks)} | {st.mean(ys):.1f} | {st.median(ys):.0f} | {pct(sum(y<40 for y in ys),len(ys)):.0f} | {st.median(sv):.0f} | {sv[int(.9*len(sv))]:.0f} | {pct(sum(s<0 for s in sv),len(sv)):.0f} | {pct(sum(k['evlendi'] for k in ks),len(ks)):.0f} | {st.mean(k['cocuk'] for k in ks):.1f} | {st.mean(k['maksCalisan'] for k in ks):.1f} | {st.mean(k['mulkSayisi'] for k in ks):.1f} | {st.mean(k['magazaAlim'] for k in ks):.1f} | {st.mean(k['sosyal'] for k in ks):.1f} | {st.median(k['skor'] for k in ks):.0f} |")
# ölüm nedeni
P('\n# ÖLÜM NEDENLERİ (ilk 6 kelime, %)')
def neden(n):
    n=(n or '?').lower()
    for kw,lab in [('yaşın','yaşlılık'),('huzur','yaşlılık'),('borç','borç/yoksulluk'),('savaş','savaş yarası'),('ayyaş','ayyaşlık'),('veba','veba'),('yaralar','savaş yarası'),('idam','idam/ceza'),('hapis','hapis'),('sağlık','sağlık/hastalık'),('hasta','sağlık/hastalık'),('ağır','sağlık/hastalık')]:
        if kw in n: return lab
    return 'diğer'
for c in combos:
    ks=[k for k in L if key(k)==c]
    cnt=collections.Counter(neden(k['olumNedeni']) for k in ks)
    P(f"{c[0]}-{c[1]}: "+', '.join(f"{a} {pct(b,len(ks)):.0f}%" for a,b in cnt.most_common(6)))
raw=collections.Counter()
for c in combos:
    for k in [k for k in L if key(k)==c]:
        if neden(k['olumNedeni'])=='diğer': raw[(c[1],(k['olumNedeni'] or '?')[:70])]+=1
P('\nDİĞER ölüm nedeni örnekleri (ilk 25):')
for (m,n),v in raw.most_common(25): P(f'  {v} {m}: {n}')
# ONLUK TABLOLARI
def dec_tables(ks,label):
    yil=collections.defaultdict(float); gel=collections.defaultdict(lambda:collections.defaultdict(float)); gid=collections.defaultdict(lambda:collections.defaultdict(float))
    serv=collections.defaultdict(list); nli=collections.defaultdict(int); mut=collections.defaultdict(float); mutm=collections.defaultdict(float)
    ol=collections.defaultdict(lambda:collections.defaultdict(float)); kat=collections.defaultdict(lambda:collections.defaultdict(float)); borc=collections.defaultdict(float); hapis=collections.defaultdict(float)
    nalive=collections.defaultdict(int)
    for k in ks:
        for d,o in k['onluklar'].items():
            yil[d]+=o['yil']
            if o['yil']>0: nalive[d]+=1
            for a,b in o['gelir'].items(): gel[d][a]+=b
            for a,b in o['gider'].items(): gid[d][a]+=b
            if o['servetSon'] is not None: serv[d].append(o['servetSon'])
            mut[d]+=o['mutabakat']; mutm[d]+=o['mutabakatMutlak']
            for a,b in o['olay'].items(): ol[d][a]+=b
            for a,b in o['kategori'].items(): kat[d][a]+=b
            borc[d]+=o['borcluYil']; hapis[d]+=o['hapisYil']
    return dict(yil=yil,gel=gel,gid=gid,serv=serv,mut=mut,mutm=mutm,ol=ol,kat=kat,borc=borc,hapis=hapis,nalive=nalive)
def top(h,n=4,tot=None):
    tot=tot or sum(h.values()) or 1
    return ', '.join(f"{a} %{100*b/tot:.0f}" for a,b in sorted(h.items(),key=lambda x:-x[1])[:n])
DEC=['10','20','30','40','50','60','70','80','90']
P('\n# ON YILLIK TABLOLAR (yıl başına ortalama; kişi-yıl üzerinden)')
for c in combos:
    ks=[k for k in L if key(k)==c]; T=dec_tables(ks,c)
    P(f'\n## {c[0]}-{c[1]}  (n={len(ks)})')
    P('| yaş | kişi | gelir/yıl | gider/yıl | net/yıl | servet ort | servet med | gelir kaynağı % | gider kalemi % | mutab.% | borçlu yıl % |')
    P('|---|---|---|---|---|---|---|---|---|---|---|')
    for d in DEC:
        y=T['yil'].get(d,0)
        if y<30: continue
        g=sum(T['gel'][d].values()); gi=sum(T['gid'][d].values())
        sv=T['serv'][d]
        P(f"| {d}-{int(d)+9} | {T['nalive'][d]} | {g/y:.0f} | {gi/y:.0f} | {(g-gi)/y:.0f} | {st.mean(sv):.0f} | {st.median(sv):.0f} | {top(T['gel'][d],4,g)} | {top(T['gid'][d],6,gi)} | {pct(T['mut'][d],g):.1f} | {pct(T['borc'][d],y):.0f} |")
# Tüm yaşam toplam gelir/gider payı
P('\n# ÖMÜR BOYU TOPLAM PAYLAR (her çağ-meslek)')
for c in combos:
    ks=[k for k in L if key(k)==c]; T=dec_tables(ks,c)
    g=collections.defaultdict(float); gi=collections.defaultdict(float)
    for d in DEC:
        for a,b in T['gel'][d].items(): g[a]+=b
        for a,b in T['gid'][d].items(): gi[a]+=b
    yilT=sum(T['yil'].values())
    P(f"\n{c[0]}-{c[1]}: ort. ömür başı toplam gelir {sum(g.values())/len(ks):.0f}, gider {sum(gi.values())/len(ks):.0f}; yıllık gelir {sum(g.values())/yilT:.0f}")
    P('  GELİR: '+top(g,10))
    P('  GİDER: '+top(gi,14))
# ÖLÜM yaşı hist
P('\n# ÖLÜM YAŞI DAĞILIMI')
for c in combos:
    ks=[k for k in L if key(k)==c]; b=collections.Counter(min(9,k['olumYasi']//10) for k in ks)
    P(f"{c[0]}-{c[1]}: "+' '.join(f"{i*10}s:{pct(b[i],len(ks)):.0f}%" for i in range(1,10)))
# OLAYLAR
P('\n# OLAY KAYNAKLARI — ömür başına ortalama olay (dosya bazında, çağ-meslek)')
for c in combos:
    ks=[k for k in L if key(k)==c]; T=dec_tables(ks,c)
    tot=collections.defaultdict(float)
    for d in DEC:
        for a,b in T['ol'][d].items(): tot[a]+=b
    P(f"\n{c[0]}-{c[1]}: toplam {sum(tot.values())/len(ks):.1f} olay/ömür ({sum(tot.values())/sum(T['yil'].values()):.2f}/yıl)")
    P('  dosya: '+', '.join(f"{a} {b/len(ks):.1f}" for a,b in sorted(tot.items(),key=lambda x:-x[1])[:16]))
    gt=collections.defaultdict(float)
    for a,b in tot.items(): gt[grp(a)]+=b
    P('  GRUP: '+', '.join(f"{a} {b/len(ks):.1f} (%{100*b/sum(tot.values()):.0f})" for a,b in sorted(gt.items(),key=lambda x:-x[1])))
    kt=collections.defaultdict(float)
    for d in DEC:
        for a,b in T['kat'][d].items(): kt[a]+=b
    P('  KATEGORİ: '+', '.join(f"{a} {b/len(ks):.1f}" for a,b in sorted(kt.items(),key=lambda x:-x[1])))
# onluk bazında olay (tüm meslekler, grup)
P('\n# OLAY GRUPLARI — onluk başına ortalama olay/yıl (tüm ömürler)')
for c in combos:
    ks=[k for k in L if key(k)==c]; T=dec_tables(ks,c)
    P(f'\n{c[0]}-{c[1]}')
    for d in DEC:
        y=T['yil'].get(d,0)
        if y<30: continue
        gt=collections.defaultdict(float)
        for a,b in T['ol'][d].items(): gt[grp(a)]+=b
        P(f"  {d}s: {sum(gt.values())/y:.2f}/yıl — "+', '.join(f"{a.split(' ')[0]} {100*b/sum(gt.values()):.0f}%" for a,b in sorted(gt.items(),key=lambda x:-x[1])[:5]))
# Hiç çıkmayan dosyalar
seen=collections.Counter()
for k in L:
    for d,o in k['onluklar'].items():
        for a,b in o['olay'].items(): seen[a]+=b
P('\n# TÜM DOSYALAR TOPLAM (3200 ömür) ')
P(', '.join(f"{a} {b}" for a,b in seen.most_common()))
# bot sayaçları
P('\n# BOT EYLEM SAYAÇLARI (ömür başına ort.)')
for c in combos:
    ks=[k for k in L if key(k)==c]; sc=collections.defaultdict(float)
    for k in ks:
        for a,b in k['sayaclar'].items(): sc[a]+=b
    P(f"{c[0]}-{c[1]}: "+', '.join(f"{a} {b/len(ks):.1f}" for a,b in sorted(sc.items(),key=lambda x:-x[1])))
print('\n'.join(out))

print('\n\n# ===== SAĞLIK VE ETİKET KONTROLÜ =====')
print('# SAĞLIK: onluk başına yıllık sağlık değişimi (bot / olay / yıl-hattı) ve onluk sonu sağlık ort.')
for c in combos:
    ks=[k for k in L if key(k)==c]
    agg=collections.defaultdict(lambda:[0,0,0,0,0,[]])
    for k in ks:
        for d,o in k['onluklar'].items():
            a=agg[d]; a[0]+=o['yil']; a[1]+=o['saglikBot']; a[2]+=o['saglikOlay']; a[3]+=o['saglikSistem']
            if o['saglikSon'] is not None: a[5].append(o['saglikSon'])
    print(f'\n{c[0]}-{c[1]}')
    for d in sorted(agg):
        a=agg[d]
        if a[0]<30: continue
        print(f"  {d}s: bot {a[1]/a[0]:+.2f}/yıl · olay {a[2]/a[0]:+.2f}/yıl · yıl-hattı {a[3]/a[0]:+.2f}/yıl · net {(a[1]+a[2]+a[3])/a[0]:+.2f} · onluk sonu sağlık ort {st.mean(a[5]):.0f}")
print('\n# "Borç ve yoksulluk" etiketli ölümlerde nakit durumu')
for c in combos:
    ks=[k for k in L if key(k)==c and (k['olumNedeni'] or '').startswith('Borç ve yoksulluk')]
    if not ks: continue
    pos=sum(1 for k in ks if k['paraSon']>=0)
    print(f"{c[0]}-{c[1]}: {len(ks)} ölüm etiketli; nakit>=0 olan {pos} (%{100*pos/len(ks):.0f}); ortalama son sağlık {st.mean(k['saglikSon'] for k in ks):.0f}")
tot=[k for k in L if (k['olumNedeni'] or '').startswith('Borç ve yoksulluk')]
print('TOPLAM etiketli',len(tot),'nakit>=0',sum(k['paraSon']>=0 for k in tot))
