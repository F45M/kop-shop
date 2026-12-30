const { chromium } = require('playwright')
const { pathToFileURL } = require('node:url')
const path = require('node:path')
const assert = require('node:assert/strict')
const root = path.resolve(__dirname, '..')
const url = page => pathToFileURL(path.join(root,'dist',page+'.html')).href

async function audit(page, width, height, lang) {
  await page.setViewportSize({width,height})
  for(const name of ['index','catalog','oy-01','ustun-11','delivery','help','about','favorites','sitemap']){
    await page.goto(url(name))
    if(await page.locator('html').getAttribute('lang')!==lang){
      await page.click('[data-act=language]')
      await page.click('[data-act="lang:'+(lang==='ru'?1:0)+'"]')
    }
    await page.mouse.move(0,0)
    await page.evaluate(()=>document.fonts.ready)
    const layout = await page.evaluate(()=>{
      const rect=s=>document.querySelector(s)?.getBoundingClientRect()
      const problems=[]
      const root=document.documentElement
      if(root.scrollWidth>root.clientWidth)problems.push('Page overflow')
      for(const selector of ['header','header nav','footer nav','main','.grid','.purchase','.bar','.detail','.spec','.cardline','.methods','h1']){
        for(const el of document.querySelectorAll(selector)){
          if(el.scrollWidth>el.clientWidth+1)problems.push(selector+' overflow')
        }
      }
      if(rect('footer').height>200)problems.push('Footer too tall')
      if(rect('header nav').height>32)problems.push('Header wraps')
      if(rect('.bar .tabs')?.right>rect('.bar .filter')?.left)problems.push('Filter overlap')
      if(rect('header .logo').right>rect('header nav').left && rect('header nav').width>0)problems.push('Logo overlap')
      if(rect('header nav').right>rect('.actions').left)problems.push('Navigation overlap')
      if(rect('.spec .primary')?.bottom>innerHeight)problems.push('Buy button below fold')
      if(rect('.detail') && rect('.grid article:last-child').right<rect('.grid').right-1)problems.push('Related row not filled')
      if(rect('.collection .grid')?.width>1401)problems.push('Content too wide')
      return problems
    })
    assert.deepEqual(layout,[],name+' '+width+' '+lang+' '+layout.join(', '))
    if(width===1867&&lang==='uz'&&['index','catalog','oy-01'].includes(name)){
      await page.evaluate(()=>Promise.all([...document.images].map(img=>{img.loading='eager';return img.decode()})))
      const file=key=>path.join(root,'screens',key+'-1867.png')
      await page.screenshot({path:file(name),fullPage:true})
      if(name==='index')await page.locator('footer').screenshot({path:file('footer')})
    }
  }
  console.log('OK',width,height,lang)
}
;(async()=>{
  const b=await chromium.launch({channel:process.env.PW_CHANNEL||'chrome',ignoreDefaultArgs:['--hide-scrollbars']})
  try{
    const p=await b.newPage({reducedMotion:'reduce'})
    for(const [w,h] of [[961,720],[1024,768],[1141,720],[1366,768],[1867,940],[2560,1080]]){
      for(const lang of ['uz','ru'])await audit(p,w,h,lang)
    }
  }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
