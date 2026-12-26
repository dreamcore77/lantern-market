from pathlib import Path
import pypdf,pdfplumber,json,re
p='source/main.pdf'
d=pypdf.PdfReader(p)
print('page labels',d.page_labels[:9],d.page_labels[-1])
assert len(d.pages)==40 and d.page_labels==['Cover','Declaration','i','ii','iii','iv','v']+list(map(str,range(1,34)))
for page in d.pages:
    assert b'/ActualText' not in page.get_contents().get_data()
toc,pics,tabs=json.loads(Path('nav.json').read_text(encoding="utf-8"))
for group,pp in [(toc,[3,4]),(pics,[5]),(tabs,[6])]:
    targets=[a.get_object()['/Dest'] for i in pp for a in d.pages[i]['/Annots']]
    assert len(targets)==2*len(group),(len(targets),len(group))
    for j,item in enumerate(group):
        pg=item[3]
        exp=pg+6 if isinstance(pg,int) else {'i':2,'iv':5,'v':6}[pg]
        assert targets[2*j]==targets[2*j+1]
        assert d.get_destination_page_number(d.named_destinations[targets[2*j]])==exp
print('verified all navigation links')
study='https://github.com/dreamcore77/lantern-market/tree/main/study'
for index in [2,33,35]:
    links=[a.get_object().get('/A',{}).get('/URI') for a in d.pages[index]['/Annots']]
    assert study in links,('Missing study link on sheet',index+1)
print('verified study links in the abstract, references and Appendix A')
with pdfplumber.open(p) as pdf:
    txt=[page.extract_text(x_tolerance=1) for page in pdf.pages]
    print('abstract',txt[2][:250])
    print('words',len(' '.join(txt).split()))
    for i,st in enumerate(txt):
        assert not re.search(r'ttttt|trailtrail|Local test',st)
        assert len(st)>100
    Path('plumber.txt').write_text('\n\n'.join(txt),encoding='utf-8')
    for s in ('When several enemies chase the same player','28.28','27.15','95%','4,800','Journey','105','109','20261223','Zhang Chaoli'):
        assert s in ' '.join(txt),s
print('text checks passed')
