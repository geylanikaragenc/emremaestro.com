from pathlib import Path as P
import json,html
site=json.loads(P('data/site.json').read_text())
cast=json.loads(P('data/karakterler.json').read_text())
episodes=site['diziler'][0]['bolumler']
url='https://emremaestro.com'
maps=['/'];feed=[]
def page(path,title,desc,image,body,schema):
 target=P(path.strip('/'));target.mkdir(exist_ok=True,parents=True)
 maps.append(path)
 title=html.escape(title+' · Emre Maestro Studio');desc=html.escape(desc)
 obj=json.dumps({'@context':'https://schema.org','url':url+path,**schema},ensure_ascii=False).replace('<',r'\u003c')
 (target/'index.html').write_text(f'''<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self'; frame-src https://drive.google.com; object-src 'none'; base-uri 'none'; form-action 'none'">
<title>{title}</title><meta name="description" content="{desc}"><link rel="canonical" href="{url}{path}">
<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:url" content="{url}{path}"><meta property="og:image" content="{url}{image}">
<link rel="stylesheet" href="/css/site.css?v=3"><link rel="icon" href="/favicon.ico">
<script type="application/ld+json">{obj}</script></head>
<body><main class="em-page"><nav><a href="/">← Emre Maestro Studio</a> · <a href="/#izle">Tüm bölümler</a> · <a href="/#karakterler">Karakterler</a></nav>
{body}
<nav><a href="/#evren">Hikâye rotası</a> · <a href="/feed.xml">RSS</a> · <a href="/#sen-yaz">Sen yaz</a></nav>
</main><script src="/js/episode.js?v=2"></script></body></html>''')
for b in episodes:
 if b.get('yakinda'):continue
 n=b['no'];title='ANAHTAR · Bölüm '+str(n)+(' · '+b['ad'] if b.get('ad') else '')
 path=f'/anahtar/{n}/'
 image='/img/karakter/'+b.get('kapak','kaan')+'-boy.webp'
 drive='https://drive.google.com/file/d/'+b['drive']
 more=''.join(f'<a class="btn kucuk" href="/anahtar/{x["no"]}/">'+('← Önceki' if x['no']<n else 'Sonraki →')+'</a>' for x in episodes if not x.get('yakinda') and abs(x['no']-n)==1)
 page(path,title,b['ozet'],image,f'''<div class="em-feature"><div class="oynatici" id="frame">
 <img class="poster" src="{image}" alt=""><button class="btn altin" id="play" data-no="{n}">▶ Oynat</button></div>
 <div><p class="ust-yazi">Mini dizi · {n} / {len(episodes)}</p><h1>{html.escape(title)}</h1><p>{html.escape(b['ozet'])}</p>
 <a class="btn altin" href="/#bolum/{n}">Listede aç</a> <a class="btn" id="external" target="_blank" rel="noopener noreferrer" href="{drive}/view">Drive’da izle ↗</a>
 <p class="mut kucuk-yazi">Oynatınca Google Drive’a bağlanırsın. Son açtığın bölüm bu tarayıcıda saklanır. Ana sayfada listeni temizleyebilirsin.</p>
 <nav>{more}</nav></div></div>''',{'@type':'TVEpisode','name':title,'episodeNumber':n,'partOfSeries':{'@type':'TVSeries','name':'ANAHTAR'},'video':{'@type':'VideoObject','name':title,'description':b['ozet'],'thumbnailUrl':url+image,'embedUrl':drive+'/preview'}})
 feed.insert(0,f'<item><title>{html.escape(title)}</title><description>{html.escape(b["ozet"])}</description><link>{url}{path}</link><guid>{url}{path}</guid></item>')
relations={'kaan':['nermin','defne','efe','bora','zeynep'],'defne':['kaan','hilmi'],'nermin':['kaan','turan'],'turan':['selim','nermin'],'hilmi':['defne','kaan'],'bora':['kaan'],'efe':['kaan'],'zeynep':['kaan'],'selim':['turan']}
for c in cast:
 name=html.escape(c['ad']);key=c['id'];image=f'/img/sayfa/{key}.webp'
 links=''.join(f'<a class="btn kucuk" href="/karakter/{a["id"]}/">{html.escape(a["ad"])} · {html.escape(a["rol"])}</a>' for a in cast if a['id'] in relations.get(key,[]))
 page(f'/karakter/{key}/',c['ad']+' · ANAHTAR',c['kisa'],image,f'''<p class="ust-yazi">ANAHTAR · {c['yas']} yaşında</p><h1>{name}</h1><h2>{html.escape(c['rol'])}</h2><p>{html.escape(c['kisa'])}</p>
 <img class="em-still" src="{image}" width="1376" height="768" alt="{name} karakter çizimleri ve ifadeleri">
 <nav><a href="{image}" download>Çizimi indir ↓</a><a href="/img/karakter/{key}-boy.webp" download>Boy görselini indir ↓</a><button class="btn kucuk" id="wall" data-person="{key}">Telefon duvar kâğıdı ↓</button></nav>
 <h2>Hikâyedeki bağlantılar</h2><nav>{links}</nav>''',{'@type':'Person','name':c['ad'],'description':c['kisa'],'image':url+image})
P('sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'<url><loc>{url}{p}</loc></url>\n' for p in maps)+'</urlset>\n')
P('feed.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>ANAHTAR · Emre Maestro Studio</title><link>https://emremaestro.com/</link><description>Yeni bölümler</description>'+''.join(feed)+'</channel></rss>\n')
