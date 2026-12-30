const fs=require('node:fs')
const path=require('node:path')
const data=require('./models.js')
const shop=require('./app.js')
const out=path.join(__dirname,'dist')
const base=new URL(process.env.SITE_URL||'http://localhost:4173/')
if(!['http:','https:'].includes(base.protocol)||base.search||base.hash)throw Error('Use an HTTP(S) base URL')
if(!base.pathname.endsWith('/'))base.pathname+='/'
const url=file=>new URL(file==='index.html'?'./':file,base).href
fs.mkdirSync(out,{recursive:true})
for(const entry of ['app.js','models.js','style.css','assets']){
  fs.cpSync(path.join(__dirname,entry),path.join(out,entry),{recursive:true})
}
function publish(file,body){
  for(const dir of [__dirname,out])fs.writeFileSync(path.join(dir,file),body)
}
const pages=[...Object.keys(data.sections),...data.products.map(p=>p.slug)]
const publicPages=pages.filter(page=>page!=='favorites')
for(const page of pages){
  const file=page+'.html'
  const html=shop(data,page)
  const detail=data.products.find(p=>p.slug===page)
  const desc=detail?detail.desc.split('|')[0]:html.title+' · Toshkent'
  const canonical=process.env.SITE_URL?`<link rel="canonical" href="${url(file)}">`:''
  publish(file,`<!doctype html>
<html lang="uz">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <meta name="theme-color" content="#F7F6F2">
  <title>${html.title}</title>
  <meta name="description" content="${desc}">
  ${page==='favorites'?'<meta name="robots" content="noindex">':canonical}
  <link rel="icon" href="assets/mark.svg">
  <script>
    try {
      if (JSON.parse(localStorage.getItem('kop-shop-v1'))?.evening) document.documentElement.dataset.theme='night'
    } catch {}
  </script>
  <link rel="stylesheet" href="style.css">
  <script defer src="models.js"></script>
  <script defer src="app.js"></script>
</head>
<body data-page="${page}"${detail?' class="product"':''}>
  <header>${html.header}</header>
  <main>${html.content}</main>
  <footer>${html.footer}</footer>
  <dialog aria-labelledby="panelTitle"></dialog>
</body>
</html>
`)
}
publish('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${publicPages.map(page=>`  <url><loc>${url(page+'.html')}</loc></url>`).join('\n')}
</urlset>
`)
publish('robots.txt',`User-agent: *
Allow: /
Sitemap: ${url('sitemap.xml')}
`)
console.log(pages.length+' pages built for '+base.href+' in '+out)
