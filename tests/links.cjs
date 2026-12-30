const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const dir=path.resolve(__dirname,'../dist')
const read=name=>fs.readFileSync(path.join(dir,name),'utf8')
const files=fs.readdirSync(dir).filter(f=>f.endsWith('.html'))
const visited=new Set()
const titles=new Set()
function crawl(file){
  if(visited.has(file))return
  visited.add(file)
  const html=read(file)
  const title=html.match(/<title>(.+?)<\/title>/)[1]
  assert.ok(!titles.has(title),title)
  titles.add(title)
  assert.equal(html.match(/<h1>/g)?.length,1,file)
  for(const [,href] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
    if(/^https?:/.test(href))continue
    const name=href.split(/[?#]/)[0]
    assert.ok(fs.existsSync(path.join(dir,name)),file+' -> '+name)
    if(name.endsWith('.html'))crawl(name)
  }
}
crawl('index.html')
assert.deepEqual([...visited].sort(),files.sort())
const urls=Array.from(read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g),m=>m[1])
const base=new URL('./',urls[0])
const expected=files.filter(f=>f!=='favorites.html').map(f=>new URL(f==='index.html'?'./':f,base).href)
assert.deepEqual(urls.sort(),expected.sort())
assert.ok(read('robots.txt').includes(new URL('sitemap.xml',base).href))
console.log('OK',visited.size,'linked pages,',urls.length,'public URLs')
