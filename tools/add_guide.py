"""Build one static guide and update only the library and XML sitemap.
Run at the repository root with python3 tools/add_guide.py article.json
Use --example to print the input format. No passwords, network or dependencies.
"""
import datetime, hashlib, html, json, re, sys
from pathlib import Path
from urllib.parse import quote, urlparse
from xml.etree import ElementTree as ET

SITE = 'https://arshadalileghari.github.io'
HUB = SITE + '/guides/'
BASE = Path('guides/prevent-duplicate-crm-records/index.html')
ICON = '<svg aria-hidden="true"><use href="#go"/></svg>'
CATEGORIES = ('Automation', 'SaaS', 'E-commerce', 'Search', 'Web & mobile')
THEMES = ('lime','lilac','peach','blue')
esc = lambda x: html.escape(str(x),quote=True)
pack = lambda obj: json.dumps(obj,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
def digest(name):
    return hashlib.sha256(Path(name).read_bytes()).hexdigest()[:12]

def fmtdate(day):
    d = datetime.date.fromisoformat(day)
    return f'<time datetime="{day}">{d.strftime("%b")} {d.day}, {d.year}</time>'

def check(a):
    if not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)+',a['slug']):
        raise ValueError('Use a lowercase, hyphenated slug')
    datetime.date.fromisoformat(a['date'])
    if a['category'] not in CATEGORIES or a['theme'] not in THEMES or a['art'] not in ART:
        raise ValueError('Check category, theme and illustration')
    if a['topic'] not in ('web','integrations','mobile','automation','commerce','wordpress','management','staff','takeover','general'):
        raise ValueError('Unknown brief type')
    for field,kind in [('related','guides'),('service','services'),('case','work')]:
        if not re.fullmatch('/'+kind+r'/[a-z0-9-]+/',a[field][0]):
            raise ValueError('Use a verified site path for '+field)
    if len(a['sources']) < 2 or any(urlparse(u).scheme!='https' or not urlparse(u).hostname for u,_ in a['sources']):
        raise ValueError('Provide the primary sources')
    if (len(a['sections'])<3 or len(a['checks'])<4 or len(a['states'])<2 or
        len(a['labels'])!=3 or any(len(s)!=5 for s in a['states'])):
        raise ValueError('Missing sections, tests or example states')
    if len(a['message'])>150 or re.search(r'[\r\n]',a['message']):
        raise ValueError('Check the length and formatting of the WhatsApp prompt')

def crumbs(name=None,slug=None):
    links=[('Arshad Ali Leghari',SITE+'/'),('Guides',HUB)]
    if name: links.append((name,HUB+slug+'/'))
    return {'@context':'https://schema.org','@type':'BreadcrumbList',
        'itemListElement':[{'@type':'ListItem','position':i,'name':n,'item':u}
                           for i,(n,u) in enumerate(links,1)]}

def frame(d,body,schema,hub=False):
    s=BASE.read_text(encoding='utf-8')
    head=s.split('<title>')[0]
    title,desc=esc(d['title']),esc(d['description'])
    url=HUB if hub else HUB+d['slug']+'/'
    og='website' if hub else 'article'
    image=SITE+'/assets/social/portfolio-v1.jpg'
    head+=f'''<title>{title}</title>
  <meta name="description" content="{desc}">
  <link rel="canonical" href="{url}">
  <meta name="theme-color" content="#f6f5f0">
  <meta property="og:type" content="{og}">
  <meta property="og:title" content="{title}">
  <meta property="og:description" content="{desc}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="{image}">
  <meta property="og:image:alt" content="Arshad Ali Leghari. Web, mobile and AI automation portfolio.">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="{image}">
  '''
    head+=s[s.index('<link rel="icon"'):s.index('<script type="application/ld+json"')]
    head+=''.join('<script type="application/ld+json">'+pack(m)+'</script>\n  ' for m in schema)
    head+=s[s.index('<script defer'):s.index('<body ')]
    topic=d['topic']
    css='guide-hub' if hub else 'guide-page'
    head+=f'<body data-inquiry="{topic}" data-interest="{topic}" class="reading {css} theme-{d["theme"]}">\n  '
    head+=s[s.index('<a href="#main"'):s.index('<article>')]
    foot=s[s.index('<section id="contact"'):]
    foot=re.sub(r'(id="invite-title">.*?</h2><p>).*?(</p>)',lambda m:m[1]+esc(d['ask'])+m[2],foot)
    foot=foot.replace('data-brief="integrations"',f'data-brief="{topic}"')
    msg=quote('Hi Arshad, '+d['message'],safe='')
    page=re.sub(r'(https://wa\.me/923353445523\?text=)[^"]+',lambda m:m[1]+msg,head+body+'\n    '+foot)
    if page.count('https://wa.me/923353445523?text='+msg)!=2: raise ValueError('Review contact template')
    return page

def tile(d):
    url='/guides/'+d['slug']+'/'
    date=fmtdate(d['date']) if d.get('date') else 'Checklist'
    return f'''<a class="guide-tile theme-{d["theme"]}" href="{url}" data-category="{esc(d["category"])}">
  <div class="cover">{d.get('svg') or art(d['art'])}</div>
  <div class="chapter">{esc(d['category'])} · {date}</div>
  <div class="guide-byline"><h3>{esc(d['name'])}</h3><span class="turn">{ICON}</span></div>
  <p>{esc(d['short'])}</p>
</a>'''

def onward(kind,link):
    return f'<a href="{esc(link[0])}"><span class="chapter">{kind}</span><strong>{esc(link[1])}</strong>{ICON}</a>'

def exercise(d):
    buttons=''.join(f'<button type="button" aria-pressed="{str(i==0).lower()}">{esc(row[0])}</button>' for i,row in enumerate(d['states']))
    stats=''.join(f'<div><dt>{esc(label)}</dt><dd>{esc(value)}</dd></div>' for label,value in zip(d['labels'],d['states'][0][1:4]))
    examples=esc(pack([row[1:] for row in d['states']]))
    alternate=''.join(f'<p><strong>{esc(row[0])}.</strong> {esc(row[4])}</p>' for row in d['states'][1:])
    return f'''<span class="chapter">Interactive example · Sample data</span>
<h2>{esc(d["exercise"])}</h2><p>{esc(d["question"])}</p>
<div class="simulator" data-example="compare" data-states="{examples}">
  <div class="sim-choices" role="group" aria-label="{esc(d["exercise"])}" hidden>{buttons}</div>
  <dl class="sim-stats">{stats}</dl>
  <p class="sim-result" role="status" aria-atomic="true">{esc(d["states"][0][4])}</p>
  <button type="button" class="reset" hidden>Reset example</button>
</div><noscript>{alternate}</noscript>'''

def checklist(items):
    tile='<label><input type="checkbox"><span><svg viewBox="0 0 24 24" aria-hidden="true" fill="none"><path d="M3 12l6 6L21 5" pathLength="1" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></span>'
    return f'''<h2>Test checklist</h2><div class="paper-list">
<div class="paper-head"><h3>Checks to run</h3><span class="chapter tally" aria-live="polite" hidden>0 / {len(items)}</span></div>
<div class="meter" aria-hidden="true" hidden><span></span></div>
{''.join(tile+esc(i)+'</label>' for i in items)}
</div>'''

def refs(sources):
    anchors=''.join(f'<li><a href="{esc(url)}">{esc(label)}</a></li>' for url,label in sources)
    return f'<section class="source-note"><h2>Sources and further reading</h2><ul>{anchors}</ul></section>'

def article(d):
    check(d)
    url=HUB+d['slug']+'/'
    schema={'@context':'https://schema.org','@type':'Article','headline':d['name'],'description':d['description'],
            'author':{'@type':'Person','@id':SITE+'/#arshad','name':'Arshad Ali Leghari','url':SITE+'/'},
            'mainEntityOfPage':url,'articleSection':d['category'],'inLanguage':'en','url':url,
            'datePublished':d['date'],'dateModified':d['date'],'citation':[a[0] for a in d['sources']]}
    parts=[]
    for i,(h,*paras) in enumerate(d['sections'],1):
        parts.append((f'part-{i}',h,f'<h2>{esc(h)}</h2>'+''.join('<p>'+esc(p)+'</p>' for p in paras)))
        if i==1: parts.append(('example',d['exercise'],exercise(d)))
    parts.append(('checks','Test checklist',checklist(d['checks'])))
    anchors=''.join(f'<a href="#{key}"><span>{i:02}</span>{esc(title)}</a>' for i,(key,title,_) in enumerate(parts,1))
    prose='\n'.join(f'<section id="{key}" class="article-part">{copy}</section>' for key,_,copy in parts)
    body=f'''<article>
  <div class="shell">
    <nav class="trail chapter" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><a href="/guides/">Guides</a><span>/</span>{esc(d["category"])}</nav>
    <div class="reading-lead">
      <div class="first-lines">
        <h1>{esc(d['heading'][0])} <em>{esc(d['heading'][1])}</em></h1>
        <p>{esc(d["intro"])}</p>
        <div class="reading-actions"><a class="button ink-link" href="#example">Try the example{ICON}</a><a class="text-link" href="#checks">Test checklist{ICON}</a></div>
      </div>
      <div class="cover">{art(d['art'])}</div>
    </div>
  </div>
  <div class="shell manuscript">
    <aside><nav class="contents" aria-label="On this page"><span class="chapter">On this page</span>{anchors}</nav></aside>
    <div class="prose">
      <p class="signature-line">By <a href="/#about">Arshad Ali Leghari</a> · {fmtdate(d['date'])}</p>
      {prose}
      <section class="contextual"><span class="chapter">Related work</span>
      <p>{esc(d["context"])}</p><a class="text-link" href="{d["case"][0]}">{esc(d["case"][1])}{ICON}</a></section>
      {refs(d['sources'])}
    </div>
  </div>
  <nav class="read-next shell" aria-label="Related reading">{onward('Service',d['service'])}{onward('Guide',d['related'])}</nav>
</article>'''
    return frame(d,body,[schema,crumbs(d['name'],d['slug'])])

# Small technical illustrations. Motion uses the portfolio's existing Anime.js bundle.
ART={
 'workflow':'''<g class="layer"><rect x="63" y="74" width="120" height="150" rx="9" fill="currentColor"/><rect x="57" y="68" width="120" height="150" rx="9" fill="#fffef7"/><path d="M78 92h52M78 113h75M78 134h75"/><rect x="78" y="160" width="76" height="32" rx="16" fill="#ff7649"/><path d="M103 176h26m-8-8 8 8-8 8"/></g>
 <path d="M179 145h35q13 0 13-13V88q0-13 13-13h46m-10-10 10 10-10 10M227 135v60q0 13 13 13h46m-10-10 10 10-10 10" class="draw" pathLength="1"/><circle cx="226" cy="144" r="8" fill="currentColor"/>
 <g class="layer"><rect x="302" y="44" width="96" height="64" rx="10" fill="#fffefa"/><path d="M318 65h45m-45 21h60"/><rect x="302" y="172" width="96" height="68" rx="10" fill="#fffefa"/><path d="M318 194h64m-64 22h36"/></g><g class="pop"><circle cx="388" cy="48" r="24" fill="#dcf478"/><path d="M376 47l9 9 15-16"/></g>''',
 'launch':'''<g class="layer"><rect x="90" y="56" width="277" height="178" rx="12" fill="currentColor"/><rect x="83" y="49" width="277" height="178" rx="12" fill="#fffef7"/><path d="M83 81h277M102 65h2m12 0h2m12 0h2" stroke-width="4"/><path fill="#c7e4fd" d="M108 105h89v93h-89z"/><path d="M127 155l16 17 34-40" stroke-width="6" class="draw" pathLength="1"/><path d="M222 114h104m-104 21h63"/><rect x="222" y="162" width="109" height="35" rx="17" fill="#ddee9e"/></g>
 <g transform="translate(299 135) rotate(-13)"><g class="pop"><path d="M0 0v91l22-19 15 33 22-11-16-31 31-4Z" fill="#ff7649"/></g></g>''',
 'search':'''<g class="layer"><path d="M82 59h237v161H82z" fill="currentColor"/><rect x="76" y="53" width="237" height="161" rx="8" fill="#fffef7"/><path d="M97 76h72M97 97h112"/><path fill="#d9cffc" d="M100 160h28v32h-28zM145 136h28v56h-28zM190 114h28v78h-28z"/></g>
 <g transform="rotate(-8 298 146)"><g class="layer"><path d="m319 161 68 71" stroke-width="26"/><path d="m319 161 68 71" stroke="#ff7649" stroke-width="18"/><circle cx="282" cy="113" r="74" fill="#fffef7"/><circle cx="282" cy="113" r="61" fill="#cee8ff"/><path d="m239 135 26-24 21 7 32-38m-22 1 22-1 1 22" stroke-width="5" class="draw" pathLength="1"/></g></g>''',
 'shop':'''<g transform="rotate(-9 183 155)"><g class="layer"><path d="M104 92h162l13 144H91Z" fill="currentColor"/><path d="M97 85h162l13 144H84Z" fill="#fffef7"/><path d="M139 109V76a38 38 0 0 1 76 0v33" stroke-width="5"/><path d="M129 166h32l33-33 36 35-32 31-37-33" fill="#d9cffc"/><circle cx="182" cy="162" r="4" fill="currentColor"/></g></g>
 <g class="layer"><path d="M225 60q0-18 18-18h130q18 0 18 18v75q0 18-18 18h-85l-38 27 5-27h-12q-18 0-18-18Z" fill="#ddee9e"/><path d="M250 76h97m-97 21h67m-67 21h83" class="draw" pathLength="1"/></g><g class="pop"><circle cx="370" cy="148" r="27" fill="#fffef7"/><path d="M357 148l8 9 18-19"/></g>'''
}

def art(name):
    return f'''<svg class="diagram" viewBox="0 0 460 280" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round" focusable="false" aria-hidden="true">
 <g class="twinkle"><path d="M47 25v36M29 43h36M34 30l26 26m0-26L34 56" stroke-width="4.5"/></g>
 {ART[name]}
 <g class="twinkle"><path d="M414 153v26m-13-13h26m-22-9 18 18m0-18-18 18"/></g><circle cx="68" cy="238" r="4" fill="currentColor"/></svg>'''

def insert(hub,sitemap,d):
    """Validate the current library and prepare all three outputs in memory."""
    check(d)
    path='/guides/'+d['slug']+'/'
    u=SITE+path
    slot='<!-- newest guide -->'
    if hub.count(slot)!=1 or u in sitemap or path in hub:
        raise ValueError('Missing slot or duplicate article')
    if '<time datetime="'+d['date']+'">' in hub:
        raise ValueError('There is already a guide for that date')
    add=tile(d)
    hub=hub.replace(slot,slot+'\n'+add)
    m=re.search(r'<script type="application/ld\+json">(\{"@context":"https://schema.org","@type":"CollectionPage".*?\})</script>',hub)
    if not m: raise ValueError('Missing hub schema')
    collection=json.loads(m[1])
    items=collection['mainEntity']['itemListElement']
    if not items or any(row['url']==u or row['name']==d['name'] for row in items):
        raise ValueError('Check hub and article title')
    items.insert(0,{'@type':'ListItem','name':d['name'],'url':u})
    for i,row in enumerate(items,1): row['position']=i
    collection['dateModified']=d['date']
    hub=hub[:m.start(1)]+pack(collection)+hub[m.end(1):]
    loc='<loc>'+HUB+'</loc>'
    if sitemap.count(loc)!=1: raise ValueError('Missing hub URL')
    sitemap,n=re.subn('('+re.escape(loc)+r'\s*<lastmod>)[^<]+',lambda m:m[1]+d['date'],sitemap)
    if n!=1: raise ValueError('Missing date')
    row=f'  <url>\n    <loc>{u}</loc>\n    <lastmod>{d["date"]}</lastmod>\n  </url>\n'
    sitemap=sitemap.replace('</urlset>',row+'</urlset>')
    locs=[el.text for el in ET.fromstring(sitemap).findall('{*}url/{*}loc')]
    if len(set(locs))!=len(locs) or u not in locs: raise ValueError('Check sitemap')
    for name in ('case','service','related'):
        if SITE+d[name][0] not in locs: raise ValueError('Unknown target '+d[name][0])
    return {path.strip('/')+'/index.html':article(d),'guides/index.html':hub,'sitemap.xml':sitemap}

EXAMPLE = {
    'date':'YYYY-MM-DD','slug':'your-unique-topic','category':'Automation','topic':'integrations',
    'theme':'blue','art':'workflow','name':'Question for library and schema','title':'Unique search title',
    'heading':['First part of H1','emphasized ending'],'short':'Short library summary','description':'Unique search description',
    'intro':'Direct answer','sections':[['Heading','Paragraph','Another paragraph'],['Heading','Paragraph'],['Heading','Paragraph']],
    'exercise':'Heading','question':'What can the reader compare?','labels':['Metric 1','Metric 2','Metric 3'],
    'states':[['Option A','A','B','C','Interpretation'],['Option B','D','E','F','Interpretation']],
    'checks':['Check 1','Check 2','Check 3','Check 4'],'case':['/work/zmobility/','Read the case study'],
    'context':'A verified connection to public work. Distinguish the example from actual work.',
    'related':['/guides/prevent-duplicate-crm-records/','Related guide'],'service':['/services/crm-api-integration/','Service'],
    'sources':[['https://example.com/','Source 1'],['https://example.org/','Source 2']],
    'ask':'One question to help a buyer get started','message':'I need help with a workflow.'
}

if __name__ == '__main__':
    if len(sys.argv)!=2: sys.exit(__doc__)
    if sys.argv[1]=='--example':
        print(json.dumps(EXAMPLE,indent=2))
        sys.exit(0)
    d=json.loads(Path(sys.argv[1]).read_text(encoding='utf-8'))
    if any('example.' in u for u,_ in d['sources']): sys.exit('Replace sample sources')
    output=insert(Path('guides/index.html').read_text(encoding='utf-8'),Path('sitemap.xml').read_text(encoding='utf-8'),d)
    new=Path(next(iter(output)))
    if new.parent.exists(): sys.exit('Guide folder exists already')
    new.parent.mkdir()
    for name,contents in output.items():
        Path(name).write_text(contents,encoding='utf-8')
        print(name)
