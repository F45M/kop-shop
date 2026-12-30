'use strict'
// The browser and the static build use the same page templates.
function shop({products,inventory,sections,finishes,categories},page,browser=false){
const $=s=>document.querySelector(s)
const panel=browser&&$('dialog'), main=browser&&$('main')
const detail=products.find(p=>p.slug===page)
let backTo='catalog.html'
if(browser){
  const previous=JSON.parse(sessionStorage.getItem('kop-return')||'null')
  sessionStorage.removeItem('kop-return')
  if(previous?.to===location.pathname&&/^catalog\.html(\?|$)/.test(previous.from)){
    history.replaceState({backTo:previous.from},'')
  }
  backTo=history.state?.backTo||backTo
}
const key='kop-shop-v1'
const initial=()=>({lang:0,fav:[],cart:{},sold:{},selected:{},order:null,pickup:false})
function read(){
  try {return JSON.parse(localStorage.getItem(key)) || initial()} catch {return initial()}
}
let state=browser?read():initial()
function save(){localStorage.setItem(key,JSON.stringify(state))}
const empty=()=>({category:0,query:'',min:'',max:'',available:false,sort:0})
let filters=browser&&page==='catalog'?urlFilters():empty(), evening=!!state.evening, active='', undo=null, slide=0, submitting=false
const t=(uz,ru)=>state.lang?ru:uz
const tr=pair=>pair.split('|')[state.lang]
const amount=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ') + t(' so‘m',' сум')
const model=id=>products[id-1]
const selected=p=>inventory[state.selected[p.id]]||p.options[0]
const stock=o=>o.stock-(state.sold[o.sku]||0)
const color=o=>finishes[o.code][state.lang]
const category=id=>categories[id][state.lang]
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const icons={
  globe:'<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.2" ry="10"/><path d="M2 12h20"/>',
  heart:'<path d="M12 21S2 14.6 2 8.6A5.5 5.5 0 0 1 12 5.4 5.5 5.5 0 0 1 22 8.6C22 14.6 12 21 12 21Z"/>',
  bag:'<path d="M4 7.5h16l1 14H3zM8.5 9V6a3.5 3.5 0 0 1 7 0v3"/>',
  search:'<circle cx="10.5" cy="10.5" r="7.6"/><path d="m16.3 16.3 5 5"/>',
  menu:'<path d="M2 7h20M2 16h20"/>', close:'<path d="m5 5 14 14M19 5 5 19"/>',
  plus:'<path d="M3 12h18M12 3v18"/>', minus:'<path d="M3 12h18"/>',
  sun:'<circle cx="12" cy="12" r="4.5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  moon:'<path d="M20.9 14A9.2 9.2 0 0 1 10 3a9.2 9.2 0 1 0 10.9 11Z"/>',
  filter:'<path d="M2 7h4m5 0h11M2 17h11m5 0h4"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
  arrow:'<path d="M2 12h20m-7-7 7 7-7 7"/>',back:'<path d="M22 12H2m7-7-7 7 7 7"/>',
  check:'<path d="m3 13 6 6L21 5"/>',up:'<path d="M12 22V2m-7 7 7-7 7 7"/>',
  out:'<path d="M5 19 19 5M6 5h13v13"/>',
  truck:'<path d="M3 18H1V5h13v13H8m6-10h5l4 6v4h-2m-7 0h2"/><circle cx="5.5" cy="18" r="2.3"/><circle cx="18.5" cy="18" r="2.3"/>'
}
const icon=id=>`<svg aria-hidden="true" viewBox="0 0 24 24" class="icon" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${icons[id]}</svg>`
const btn=(action,label,cls='',extra='')=>`<button type="button" data-act="${action}" class="${cls}" ${extra}>${label}</button>`
const tool=(act,img,label,cls='',extra='')=>btn(act,icon(img),'tool '+cls,`aria-label="${label}" title="${label}" ${extra}`)
const heart=id=>tool('fav:'+id,'heart',state.fav.includes(id)?t('Saqlanganlardan olib tashlash','Убрать из избранного'):t('Saqlash','В избранное'),'heart',`aria-pressed="${state.fav.includes(id)}"`)
const logo=()=>`<a href="index.html" class="logo"><img width="36" height="36" alt="" src="assets/mark.svg">Ko'p Shop</a>`
const titleFor=key=>sections[key][state.lang]
const labels=()=>['catalog','delivery','help'].map(titleFor)
const selectedSection=detail?'catalog':page
const links=(keys=['index','catalog','about','delivery','help'])=>keys.map(s=>
  `<a href="${s}.html"${s===selectedSection?' aria-current="'+(detail?'location':'page')+'"':''}>${titleFor(s)}</a>`).join('')
const favoriteLink=()=>`<a href="favorites.html" data-act="favorites" class="tool ${state.fav.length?'marked':''}" aria-label="${titleFor('favorites')}" title="${titleFor('favorites')}">${icon('heart')}</a>`
const productLink=o=>model(o.id).slug+'.html#'+o.sku
function catalogLink(f=empty()){
  const params=new URLSearchParams()
  for(const [key,value] of Object.entries(f))if(value)params.set(key,value)
  return 'catalog.html'+(params.size?'?'+params:'')
}
function urlFilters(){
  const params=new URLSearchParams(location.search)
  const price=k=>/^\d{1,9}$/.test(params.get(k))?params.get(k):''
  const cat=Number(params.get('category')),sort=Number(params.get('sort'))
  return {
    query:params.get('query')||'',category:categories[cat]?cat:0,
    min:price('min'),max:price('max'),sort:[1,-1].includes(sort)?sort:0,
    available:params.get('available')==='true'
  }
}
const totalCount=()=>Object.values(state.cart).reduce((a,b)=>a+b,0)
const themeLabel=()=>evening?t('Kunduzgi mavzuga o‘tish','Включить светлую тему'):t('Tungi mavzuga o‘tish','Включить тёмную тему')
const themeIcon=()=>evening?'sun':'moon'
function applyTheme(){
  const root=document.documentElement
  root.dataset.theme=evening?'night':'day'
  document.querySelector('meta[name=theme-color]').content=getComputedStyle(root).getPropertyValue('--paper').trim()
}
function languages(){
  const label=t('Tilni tanlash','Выбрать язык')
  const options=['O‘zbekcha','Русский'].map((name,i)=>btn('lang:'+i,
    name+(i===state.lang?icon('check'):''),'',
    `lang="${i?'ru':'uz'}" aria-pressed="${i===state.lang}"`))
  return `<div class="language">
    ${btn('language',icon('globe'),'tool',`aria-label="${label}" aria-expanded="false" aria-controls="language-list"`)}
    <div id="language-list" role="group" aria-label="${label}" hidden>${options.join('')}</div>
  </div>`
}
function setLanguageOpen(open){
  $('#language-list').hidden=!open
  $('[data-act=language]').setAttribute('aria-expanded',String(open))
}
function header(){
  return `${tool('menu','menu',t('Menyu','Меню'),'hamb','aria-haspopup="dialog"') }${logo()}<nav>${links()}</nav>
  <div class="actions">${languages()}
  ${tool('theme',themeIcon(),themeLabel(),'theme')}${tool('search','search',t('Qidirish','Поиск'))}${favoriteLink()}
  ${btn('cart',icon('bag')+`<span id="count">${totalCount()}</span>`,'tool cart',`aria-label="${t('Savat','Корзина')} (${totalCount()})"`)}</div>`
}
function footer(){
  const shopTitle=titleFor('catalog'), infoTitle=t('Xaridorlarga','Покупателям')
  return `<div class="footmain">
    <div class="footbrand">${logo()}<p>${t('Toshkent, O‘zbekiston','Ташкент, Узбекистан')}</p></div>
    <nav aria-label="${shopTitle}">
      <h2><a href="catalog.html">${shopTitle}</a></h2>
      ${categories.slice(1).map((names,i)=>`<a href="catalog.html?category=${i+1}">${names[state.lang]}</a>`).join('')}
    </nav>
    <nav aria-label="${infoTitle}">
      <h2>${infoTitle}</h2>
      ${links(['about','delivery','help','favorites'])}
      ${state.order?btn('last',t('Oxirgi buyurtma','Последний заказ')):''}
    </nav>
    ${tool('top','up',t('Yuqoriga','Наверх'))}
  </div>
  <div class="footmeta"><span>© Ko'p Shop</span><a href="sitemap.html">${titleFor('sitemap')}</a></div>`
}
const buy=(o,cls='')=>btn('add:'+o.sku,stock(o)?t('Savatga qo‘shish','В корзину')+icon('bag'):t('Sotib bo‘lindi','Распродано'),'primary '+cls,stock(o)?'':'disabled')
function hero(){
  return `<section class="hero">
    <div class="scene">
      <img fetchpriority="high" src="assets/day.webp" alt="${t('Deraza yonidagi sharsimon chiroq','Шарообразная лампа у окна')}">
      <img src="assets/night.webp" alt="">
    </div>
    <div class="intro">
      <h1>${t('Bir chiroq.<br>Ikki kayfiyat','Одна лампа.<br>Два настроения')}<span>.</span></h1>
    </div>
  </section>`
}
function card(o){
  const p=model(o.id)
  return `<article><a href="${productLink(o)}"><img loading="lazy" width="448" height="560" src="${o.img}" alt="${p.name} · ${color(o)}">
    <div class="cardline"><h3>${p.name}</h3><span>${p.options.map(v=>`<i style="background:${finishes[v.code][2]}"></i>`).join('')}</span></div>
    <span>${stock(o)?amount(o.price):t('Sotib bo‘lindi','Распродано')}</span></a>
    ${heart(p.id)}${stock(o)?tool('add:'+o.sku,'plus',t('Savatga qo‘shish','В корзину')+' · '+p.name+' · '+color(o),'quick'):''}</article>`
}
function results(f=filters){
  const clean=s=>s.toLowerCase().replace(/[\s-]/g,'')
  const q=clean(f.query)
  const rows=[]
  for(const p of products){
    if(f.category && p.cat!==f.category) continue
    const options=p.options.filter(o=>(clean(p.name).includes(q)||clean(o.sku).includes(q))&&o.price>=+f.min&&(!f.max||o.price<=+f.max)&&(!f.available||stock(o)>0))
    if(options.length)rows.push(options.find(o=>o===selected(p)&&stock(o))||options.find(stock)||options[0])
  }
  if(f.sort) rows.sort((a,b)=>(a.price-b.price)*f.sort)
  return rows
}
const noResults=()=>`<div class="blank"><h3>${t('Hech narsa topilmadi','Ничего не найдено')}</h3>${btn('clear',t('Filtrlarni tozalash','Сбросить фильтры'),'line')}</div>`
function catalog(){
  const rows=results(), f=filters
  const applied=f.query||f.min||f.max||f.available||f.sort
  return `<section id="catalog">${crumbs(titleFor('catalog'))}<div class="bar"><h1>${labels()[0]}<sup>${rows.length}</sup></h1>
  <div class="tabs">${categories.map((a,i)=>btn('cat:'+i,a[state.lang],'',`aria-pressed="${f.category===i}"`)).join('')}</div>
  ${btn('filter',icon('filter')+t('Filtrlar','Фильтры'),'filter'+(applied?' on':''))}</div>
  ${applied&&rows.length?`<div class="applied">${[esc(f.query),f.min||f.max?amount(+f.min)+' – '+(f.max?amount(+f.max):'∞'):'',f.available?t('Sotuvda','В наличии'):'',f.sort?sortLabels()[f.sort]:''].filter(Boolean).join(' · ')}${btn('clear',icon('close')+t('Tozalash','Сбросить'),'line')}</div>`:''}
  ${rows.length?`<div class="grid">${rows.map(card).join('')}</div>`:noResults()}</section>`
}
function crumbs(label,parent=''){
  return `<nav class="crumbs" aria-label="${t('Sahifa yo‘li','Путь по сайту')}">
    <a href="index.html">${titleFor('index')}</a>${parent}<span aria-current="page">${label}</span></nav>`
}
const moreLink=(href,text)=>`<a class="more" href="${href}">${text}${icon('arrow')}</a>`
function home(){
  const picks=[2,6,9,11]
  return hero()+`<section class="collection">
    <div class="bar"><h2>${t('Chiroq turlari','Виды светильников')}</h2>
    ${moreLink('catalog.html',t('Barcha 12 model','Все 12 моделей'))}</div>
    <div class="grid">${picks.map(id=>{
      const p=model(id)
      return `<a class="type" href="catalog.html?category=${p.cat}">
        <img loading="lazy" src="${p.options[0].img}" width="448" height="560" alt="">
        <h3>${category(p.cat)}${icon('out')}</h3></a>`
    }).join('')}</div>
  </section>
  <section class="teaser">
    <img src="assets/studio.webp" width="1536" height="1024" loading="lazy" alt="${studioAlt()}">
    <div><h2>${t('Chiroq qanday yaraladi?','Как рождается светильник?')}</h2>
      <p>${t('Oy 01 uchun turli asoslarni sinab ko‘rdik. Kun yorug‘ida travertinning mayda g‘ovaklari ko‘rinadi. Oqshomda esa mis asos chiroq nurini stolga qaytaradi.','Для Oy 01 мы попробовали разные основания. Днём на травертине видны мелкие поры. А вечером медь отражает свет лампы на столешницу.')}</p>
      ${moreLink('about.html',titleFor('about'))}</div>
  </section>`
}
const studioAlt=()=>t('Ustaxonadagi Oy 01, eskiz va tosh namunalari','Oy 01, эскиз и образцы камня на столе мастерской')
function about(){
  return `<section class="story">${crumbs(titleFor('about'))}
    <div class="storylead"><div><h1>${titleFor('about')}</h1>
    <p>${t("Ko'p Shop — Toshkentdagi chiroq dizayni ustaxonasi. Uyda kechqurun qayerda kitob o‘qishingiz, ovqatlanishingiz yoki ishlashingiz biz uchun muhim.","Ko'p Shop — мастерская света в Ташкенте. Когда мы придумываем светильник, сначала представляем, где вы будете читать, ужинать или работать.")}</p></div>
    <img src="assets/studio.webp" width="1536" height="1024" alt="${studioAlt()}"></div>
    <div class="notes"><h2>${t('Oy 01 tarixi','История Oy 01')}</h2>
    <div><p>${t('Birinchi eskizda faqat shar va silindr bor edi. Chiroqni kichik tumba ustiga sig‘dirish uchun sharning diametrini 24 santimetr qilib tanladik.','На первом эскизе были только шар и цилиндр. Мы выбрали шар диаметром 24 сантиметра, чтобы рядом с лампой на тумбе ещё осталось место для книги.')}</p>
    <p>${t('Mat shisha lampochkani yashiradi va nurni bir tekis tarqatadi. Asosni esa xonadagi materiallarga moslab tanlashingiz mumkin.','Матовое стекло скрывает лампочку и мягко рассеивает свет. Основание можно подобрать к материалам в комнате. Нам нравится, как светлый камень смотрится на тёмном дереве.')}</p>
    ${moreLink('oy-01.html',t('Oy 01 ni ko‘rish','Посмотреть Oy 01'))}</div></div>
  </section>`
}
function delivery(){
  const methods=[
    [courier(),amount(30000),when({pickup:false}),t('1 000 000 so‘mdan boshlab yetkazish bepul. Manzilni buyurtma berayotganda kiriting.','От 1 000 000 сум доставим бесплатно. Укажите адрес в Ташкенте при оформлении.')],
    [pickup(),free(),when({pickup:true}),t('Buyurtma berayotganda olib ketishni tanlang. Faqat ism va telefon raqami kerak.','Выберите самовывоз при оформлении. Понадобятся только имя и телефон.')]]
  return `<section class="story">${crumbs(titleFor('delivery'))}<h1>${titleFor('delivery')}</h1>
    <div class="methods">${methods.map(([title,cost,when,copy])=>`<section><h2>${title}</h2><strong>${cost}</strong><div><b>${when}</b><p>${copy}</p></div></section>`).join('')}</div>
    <div class="notes"><h2>${pay()}</h2><div><p>${t('Olib ketish manzili misol sifatida berilgan. Buyurtma faqat brauzerda saqlanadi, pul yechilmaydi.','Адрес самовывоза приведён для примера. Заказ сохраняется только в браузере, деньги не списываются.')}</p>${moreLink('catalog.html',titleFor('catalog'))}</div></div>
  </section>`
}
function help(){
  const questions=[
    [t('Qaysi yorug‘lik mos?','Как выбрать свет?'),t('Yotoqxona uchun 2 700 K li iliq chiroqni tanlang. 3 000 K oshxona stoliga mos keladi. Ish stoli uchun esa 4 000 K li yo‘naltirilgan chiroq qulay.','Для спальни подойдёт тёплый свет 2 700 К. Над обеденным столом попробуйте 3 000 К. Для рабочего стола выбирайте направленный свет 4 000 К.')],
    [t('O‘lchamlarni qayerdan topsam bo‘ladi?','Где найти размеры?'),t('Modelni oching va surat ostidagi “O‘lchamlar” tugmasini bosing.','Откройте модель и выберите “Размеры” под фото.')],
    [t('Rangni qanday tanlayman?','Как поменять отделку?'),t('Model sahifasida rangni tanlang. Narx, surat va mavjud miqdor yangilanadi.','Нажмите на образец отделки на странице модели. Фотография, цена и остаток обновятся.')],
    [t('Boshqa shaharga yetkazib berasizmi?','Вы доставляете в другие города?'),t('Hozircha faqat Toshkentda yetkazamiz.','Сейчас доступна доставка только по Ташкенту.')],
    [t('Qanday to‘layman?','Как оплатить?'),t('To‘lov mahsulotni olganda. Sayt pul yechmaydi.','Оплата при получении. Сайт не списывает деньги.')],
    [t('Buyurtma qayerda saqlanadi?','Где найти заказ?'),t('Oxirgi buyurtma shu brauzerda saqlanadi. Havola sahifa pastida paydo bo‘ladi.','Последний заказ хранится в этом браузере. После оформления ссылка появится внизу страницы.')]
  ]
  return `<section class="story">${crumbs(titleFor('help'))}<h1>${titleFor('help')}</h1>
    <div class="support"><img src="assets/night.webp" alt="Oy 01"><div>
    ${questions.map(([q,a],i)=>`<details ${i===0?'open':''}><summary>${q}${icon('plus')}</summary><p>${a}</p></details>`).join('')}
    <details id="storage"><summary>${t('Saqlangan ma’lumotlarni qanday o‘chiraman?','Как удалить сохранённые данные?')}${icon('plus')}</summary>
    <p>${t('Savat, saqlangan chiroqlar va oxirgi buyurtmani shu brauzerdan o‘chirishingiz mumkin. Til va mavzu saqlanadi.','Из этого браузера можно удалить корзину, избранное и последний заказ. Язык и тема сохранятся.')}</p>
    ${btn('reset',t('Ma’lumotlarni tozalash','Очистить данные магазина'),'line')}</details>
    ${moreLink('delivery.html',titleFor('delivery'))}</div></div></section>`
}
function sitemap(){
  return `<section class="story">${crumbs(titleFor('sitemap'))}<h1>${titleFor('sitemap')}</h1>
  <div class="map"><nav>${links(['index','catalog','about','delivery','help','favorites'])}</nav>
  ${[1,2,3,4].map(cat=>`<div><a href="catalog.html?category=${cat}">${category(cat)} ${icon('out')}</a>
  ${products.filter(p=>p.cat===cat).map(p=>`<a href="${p.slug}.html">${p.name}</a>`).join('')}</div>`).join('')}</div></section>`
}
const sizeLabel=()=>t('O‘lchamlar','Размеры')
const unit=()=>t(' sm',' см')
function gallery(p,o){
  const tabs=[t('Surat','Фото'),sizeLabel()]
  if(o.sku==='KS-01-SA') tabs.push(t('Kunduz','День'),t('Oqshom','Вечер'))
  const src=[o.img,o.img,'assets/day.webp','assets/night.webp'][slide]
  return `<div class="gallery"><div class="frame ${slide===1?'measure':slide>1?'room':''}"><img src="${src}" alt="${p.name} · ${color(o)}">
    ${slide===1?`<span class="width">${p.w+unit()}</span><span class="height">${p.h+unit()}</span>`:''}</div>
    <div class="tabs">${tabs.map((s,i)=>btn('slide:'+i,s,'',`aria-pressed="${i===slide}"`)).join('')}</div></div>`
}
function product(o){
  const p=model(o.id)
  const info=[
    [sizeLabel(),p.w+' × '+p.h+unit()+' '+t('(eni × bo‘yi)','(Ш × В)')],
    [t('Material','Материал'),[tr(p.material),o.base&&tr(o.base)].filter(Boolean).join(', ')],
    [t('Quvvat manbai','Питание'),[1,4].includes(p.cat)?t('Rozetka, 220 V','Розетка, 220 В'):t('Sim orqali, 220 V','От сети, 220 В')],
    [t('Rang harorati','Температура света'),p.k+' K']
  ]
  return `<section class="page">${crumbs(p.name,`<a class="back" href="${esc(backTo)}">${labels()[0]}</a>`)}
    <div class="detail">${gallery(p,o)}
    <div class="spec"><small>${category(p.cat)} &nbsp; / &nbsp; ${o.sku}</small><h1>${p.name}</h1>
    <p>${tr(p.desc)}</p>
    <div class="finishes">${p.options.map(v=>btn('choose:'+v.sku,`<i style="background:${finishes[v.code][2]}"></i>${color(v)}`,stock(v)?'':'sold',`aria-pressed="${o===v}"`)).join('')}</div>
    <div class="stock">${stock(o)?t('Sotuvda · '+stock(o)+' dona','В наличии · '+stock(o)+' шт.'):t('Bu rang tugadi. Boshqa rangni tanlang.','Эта отделка закончилась. Выберите другую.')}</div>
    <div class="purchase"><strong>${amount(o.price)}</strong>${buy(o)}${heart(p.id)}</div>
    <a href="delivery.html" class="delivery">${icon('truck')}${t('Toshkent, 1–2 kun','Ташкент, 1–2 дня')} · ${o.price>=1000000?t('Bepul','Бесплатно'):amount(30000)}</a>
    <dl>${info.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div></div>
    <h2>${t('Mos chiroqlar','Сочетаются с моделью')}</h2>
    <div class="grid">${products.filter(x=>x.id!==p.id&&x.cat===p.cat).map(x=>card(selected(x))).join('')}</div></section>`
}
function favorites(){
  return `<section class="page">${crumbs(titleFor('favorites'))}
  <h1>${t('Saqlanganlar','Избранное')}<sup>${state.fav.length}</sup></h1>
  ${state.fav.length?`<div class="grid">${state.fav.map(id=>card(selected(model(id)))).join('')}</div>`:
    `<div class="blank">${icon('heart')}<p>${t('Siz hali chiroq saqlamadingiz.','Вы пока не добавили светильники.')}</p><a class="line" href="catalog.html">${labels()[0]}</a></div>`}</section>`
}
function current(){
  if(!detail)return null
  const variant=browser&&inventory[location.hash.slice(1)]
  return variant?.id===detail.id?variant:selected(detail)
}
function view(){
  const o=current()
  const content=o?product(o):({index:home,catalog,about,delivery,help,sitemap,favorites})[page]()
  const label=detail?.name||(page==='index'?t('Dizayner chiroqlari','Дизайнерские светильники'):titleFor(page))
  return {title:label+" — Ko'p Shop",header:header(),footer:footer(),content}
}
function render(){
  const html=view()
  applyTheme()
  document.documentElement.lang=t('uz','ru')
  document.title=html.title
  $('header').innerHTML=html.header
  $('footer').innerHTML=html.footer
  main.innerHTML=html.content
  if(page==='catalog'){
    const a=$('.tabs [aria-pressed=true]')
    if(a)a.parentElement.scrollLeft=Math.max(0,a.offsetLeft-a.parentElement.offsetLeft-12)
  }
}
function refreshCatalog(){
  location.assign(catalogLink(filters))
}
function start(){
  // Keep bookmarks made before the storefront was split into pages.
  const old=location.hash.slice(1)
  if(page==='index'){
    if(['catalog','delivery','help','favorites'].includes(old))return location.replace(old+'.html')
    const item=inventory[old.split('/')[1]]
    if(old.startsWith('product/')&&item?.sku)return location.replace(productLink(item))
  }
  const o=current()
  if(o&&state.selected[o.id]!==o.sku){state.selected[o.id]=o.sku;save()}
  render()
}
function closePanel(){
  if(panel.open)panel.close()
  active=''
  panel.innerHTML=''
  document.body.classList.remove('locked')
}
function openPanel(name,title,content,focus,keep=false){
  const before=panel.querySelector('.scroll')?.scrollTop||0
  panel.innerHTML=`<div class="panelhead"><h2 id="panelTitle">${title}</h2>${tool('close','close',t('Yopish','Закрыть'))}</div>${content}`
  active=name
  panel.className=name
  document.body.classList.add('locked')
  if(!panel.open)panel.showModal()
  const field=focus&&panel.querySelector(focus)
  ;(field||$('.panelhead button')).focus({preventScroll:true})
  if(keep&&$('.scroll'))$('.scroll').scrollTop=before
}
if(browser){
panel.addEventListener('cancel',e=>{e.preventDefault();closePanel()})
panel.addEventListener('click',e=>{
  const r=panel.getBoundingClientRect()
  if(e.target===panel&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))closePanel()
})
}
const sortLabels=()=>({0:t('Katalog tartibida','По порядку'),1:t('Arzondan qimmatga','Сначала дешевле'),'-1':t('Qimmatdan arzonga','Сначала дороже')})
function showFilter(search=false){
  const f=filters
  openPanel('filters',search?t('Qidirish','Поиск'):t('Filtrlar','Фильтры'),`<form id="filterForm">
    <div class="scroll">
    <label>${t('Model yoki artikul','Модель или артикул')}<input type="search" name="query" value="${esc(f.query)}" placeholder="Oy 01, KS-01-SA"></label>
    <label>${t('Tur','Категория')}<select name="category">${categories.map((a,i)=>`<option value="${i}" ${i===f.category?'selected':''}>${a[state.lang]}</option>`).join('')}</select></label>
    <div class="range">${['min','max'].map((k,i)=>`<label>${i?t('Gacha, so‘m','До, сум'):t('Dan, so‘m','От, сум')}<input type="number" min="0" max="999999999" inputmode="numeric" name="${k}" value="${f[k]}" placeholder="${i?'1 540 000':'0'}"></label>`).join('')}</div>
    <label class="check"><input name="available" type="checkbox" ${f.available?'checked':''}> ${t('Faqat sotuvda borlari','Только в наличии')}</label>
    <label>${t('Saralash','Сортировка')}<select name="sort">${Object.entries(sortLabels()).map(([i,text])=>`<option value="${i}" ${+i===f.sort?'selected':''}>${text}</option>`).join('')}</select></label>
    </div><div class="panelbottom">${btn('clear',t('Tozalash','Сбросить'),'line')}<button class="primary" id="apply"></button></div></form>`,search?'input':'select')
  const readFilters=()=>{
    const d=Object.fromEntries(new FormData($('#filterForm')))
    return {...d,category:+d.category,sort:+d.sort,available:!!d.available}
  }
  const update=()=>{
    $('#apply').textContent=t('Ko‘rsatish','Показать')+' ('+results(readFilters()).length+')'
  }
  update()
  $('#filterForm').oninput=update
  $('#filterForm').onsubmit=e=>{e.preventDefault();filters=readFilters();closePanel();refreshCatalog()}
}

function bill(){
  const items=Object.entries(state.cart).map(([sku,qty])=>({sku,qty,price:inventory[sku].price}))
  const subtotal=items.reduce((sum,i)=>sum+i.price*i.qty,0)
  const left=Math.max(0,1000000-subtotal)
  const shipping=state.pickup||!subtotal||!left?0:30000
  return {items,subtotal,shipping,total:subtotal+shipping,left,pickup:state.pickup}
}
const free=()=>t('Bepul','Бесплатно')
const pickup=()=>t('Olib ketish','Самовывоз')
const courier=()=>t('Kuryer','Курьер')
const when=b=>b.pickup?t('Ertaga · Toshkent, Sayilgoh ko‘chasi, 12','Завтра · Ташкент, ул. Сайилгох, 12'):t('Toshkent · 1–2 kun','Ташкент · 1–2 дня')
const pay=()=>t('Olganda to‘lov','Оплата при получении')
const limit=o=>t('Omborda faqat '+stock(o)+' dona.','В наличии только '+stock(o)+' шт.')
function totals(b,showGap=false){
  return `<div class="totals">
   <div>${t('Mahsulotlar','Товары')}<span>${amount(b.subtotal)}</span></div>
   <div>${b.pickup?pickup():labels()[1]}<span>${b.shipping||!b.subtotal?amount(b.shipping):free()}</span></div>
   ${showGap&&b.subtotal&&!b.pickup?`<p>${b.left?t('Bepul yetkazish uchun yana ','До бесплатной доставки ещё ')+amount(b.left):t('Yetkazish bepul','Доставка бесплатная')}</p>`:''}
   <strong>${t('Jami','Итого')}<span>${amount(b.total)}</span></strong></div>`
}
function lines(b,edit=false){
  return b.items.map(({sku,price,qty})=>{
    const o=inventory[sku],p=model(o.id)
    return `<div class="row"><img src="${o.img}" alt=""><div><b>${p.name}</b>
    <small>${color(o)}${edit?'':' × '+qty}</small>
    ${edit?`<div class="qty">${tool('minus:'+sku,'minus',t('Kamaytirish','Уменьшить'),'',qty<=1?'disabled':'')}${qty}${tool('add:'+sku,'plus',t('Ko‘paytirish','Увеличить'))}</div>`:''}</div>
    <div>${amount(qty*price)}${edit?btn('remove:'+sku,t('Olib tashlash','Удалить'),'line'):''}</div></div>`
  }).join('')
}
function showCart(message='',focus=null){
  const b=bill()
  const notice=undo?`<div class="undo">${model(inventory[undo.sku].id).name} · ${t('Olib tashlandi','Удалено')} ${btn('undo',t('Qaytarish','Вернуть'),'line')}</div>`:''
  openPanel('cartPanel',t('Savat','Корзина')+' ('+totalCount()+')',`<div class="scroll">${notice}
  ${b.items.length?lines(b,true):`<div class="blank">${icon('bag')}<h3>${t('Savat bo‘sh','Корзина пуста')}</h3></div>`}</div>
  <div class="panelbottom"><div role="alert">${message}</div>${totals(b,true)}
  ${b.items.length?btn('checkout',t('Rasmiylashtirish','Оформить заказ')+icon('arrow'),'primary'):''}
  ${btn('continue',b.items.length?t('Xaridni davom ettirish','Продолжить покупки'):labels()[0],'line')}</div>`,focus,active==='cartPanel')
}
function change(sku,n){
  const o=inventory[sku],qty=(state.cart[sku]||0)+n
  const selector=`[data-act="${n>0?'add':'minus'}:${sku}"]`
  if(qty>stock(o)){showCart(limit(o),selector);return}
  if(qty>0)state.cart[sku]=qty
  else{
    undo={sku,qty:state.cart[sku]}
    delete state.cart[sku]
  }
  save()
  $('#count').textContent=totalCount()
  $('.actions .cart').setAttribute('aria-label',t('Savat','Корзина')+' ('+totalCount()+')')
  showCart('',qty?selector:'[data-act=undo]')
}

function checkout(){
  submitting=false
  const b=bill()
  if(!b.items.length)return showCart()
  openPanel('checkout',t('Rasmiylashtirish','Оформление'),`<form id="checkout" autocomplete="off">
    <div class="scroll">
    <div class="customer">
    <p class="note">${t('Buyurtma faqat brauzerda saqlanadi. Pul yechilmaydi.','Заказ сохранится только в браузере. Деньги не спишутся.')}</p>
    <div class="method">${[courier(),pickup()].map((s,i)=>`<label><input type="radio" name="method" value="${i}" ${i===+b.pickup?'checked':''}>${s}</label>`).join('')}</div>
    <p id="when">${when(b)}</p>
    <div class="formtitle"><b>${t('Kontaktlar','Контакты')}</b>${btn('fill',t('Namuna bilan to‘ldirish','Заполнить пример'),'line')}</div>
    <label>${t('Ism','Имя')}<input name="client" required maxlength="80" pattern=".*\\S.*" placeholder="Aziza"></label>
    <label>${t('Telefon','Телефон')}<span class="phone">+998<input required type="tel" name="phone" inputmode="tel" placeholder="90 123 45 67" maxlength="20"></span></label>
    <label id="address" ${b.pickup?'hidden':''}>${t('Toshkentdagi manzil','Адрес в Ташкенте')}<input name="address" maxlength="200" ${b.pickup?'disabled':''} required pattern=".*\\S.*"></label>
    </div>
    <div class="review">
    <div class="formtitle"><b>${t('Buyurtma','Состав заказа')}</b>${btn('cart',t('O‘zgartirish','Изменить'),'line')}</div>
    ${lines(b)}<div id="cost">${totals(b)}</div><p>${pay()}</p>
    <button class="primary" id="confirm">${t('Buyurtmani tasdiqlash','Подтвердить заказ')}${icon('arrow')}</button></div></div></form>`)
  const form=$('#checkout')
  form.onchange=e=>{
    if(e.target.name!=='method')return
    state.pickup=e.target.value==='1'
    save()
    $('#address').hidden=state.pickup
    form.elements.address.disabled=state.pickup
    $('#when').textContent=when(bill())
    $('#cost').innerHTML=totals(bill())
  }
  form.elements.phone.oninput=e=>e.target.setCustomValidity('')
  form.onsubmit=e=>{
    e.preventDefault()
    const phone=form.elements.phone
    const digits=phone.value.replace(/[\s()-]/g,'')
    if(!/^(?:\+?998)?\d{9}$/.test(digits)){
      phone.setCustomValidity(t('9 ta raqam kiriting','Введите 9 цифр номера'))
      phone.reportValidity()
      return
    }
    if(submitting||active!=='checkout')return
    submitting=true
    $('#confirm').disabled=true
    const next=bill(),stored=read()
    if(JSON.stringify(state.cart)!==JSON.stringify(stored.cart)||JSON.stringify(stored.sold)!==JSON.stringify(state.sold)){
      state=stored;render();showCart(t('Savat yangilandi','Корзина обновилась'));return
    }
    for(const i of next.items){
      const o=inventory[i.sku]
      if(i.qty>stock(o))return showCart(limit(o))
    }
    for(const {sku,qty} of next.items)state.sold[sku]=(state.sold[sku]||0)+qty
    state.order={...next,num:'KS-'+Date.now().toString().slice(-8)}
    state.cart={}
    undo=null
    save()
    render()
    lastOrder()
  }
}
function lastOrder(){
  const b=state.order
  openPanel('receipt',t('Buyurtma','Заказ'),`<div class="scroll"><h3>${icon('check')} ${t('Saqlandi','Сохранён')} № ${b.num}</h3>
    <p>${t('Faqat shu brauzerda. Pul yechilmadi va buyurtma yuborilmadi.','Только в этом браузере. Деньги не списаны, заказ никуда не отправлен.')}</p>
    ${lines(b)}${totals(b)}<p>${b.pickup?pickup():courier()} · ${when(b)}</p><p>${pay()}</p></div>
    <div class="panelbottom">${btn('continue',labels()[0],'primary')}</div>`)
}
if(!browser)return view()
window.addEventListener('pageshow',e=>{
  if(e.persisted){
    state=read()
    evening=!!state.evening
    closePanel()
    start()
  }
})
window.addEventListener('hashchange',()=>{slide=0;start()})
document.addEventListener('focusin',e=>{
  if(!e.target.closest('.language')&&!$('#language-list').hidden)setLanguageOpen(false)
})
document.addEventListener('keydown',e=>{
  const list=$('#language-list')
  if(e.key==='Escape'&&!list.hidden){
    setLanguageOpen(false)
    $('[data-act=language]').focus()
    return
  }
  if(!e.target.closest('.language')||!['ArrowDown','ArrowUp'].includes(e.key))return
  e.preventDefault()
  setLanguageOpen(true)
  const items=[...list.querySelectorAll('button')]
  const i=items.indexOf(e.target)
  const next=e.key==='ArrowDown'?i+1:(i<=0?items.length-1:i-1)
  items[next%items.length].focus()
})
document.addEventListener('click',e=>{
  if(!e.target.closest('.language')&&!$('#language-list').hidden)setLanguageOpen(false)
  if(active==='receipt'&&e.detail>1){e.preventDefault();return}
  const link=e.target.closest('a')
  if(link){
    if(page==='catalog'&&link.closest('article')&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey){
      sessionStorage.setItem('kop-return',JSON.stringify({to:link.pathname,from:catalogLink(filters)}))
    }
    return
  }
  const el=e.target.closest('[data-act]')
  if(!el||e.metaKey||e.ctrlKey||e.shiftKey)return
  e.preventDefault()
  const [act,arg]=el.dataset.act.split(':')
  const focus=()=>document.querySelector(`[data-act="${el.dataset.act}"]`)?.focus({preventScroll:true})
  switch(act){
    case 'language':
      setLanguageOpen($('#language-list').hidden);break
    case 'lang':
      state.lang=+arg;save();render()
      $('[data-act=language]').focus({preventScroll:true});break
    case 'menu':
      openPanel('menu',t('Menyu','Меню'),`<nav class="scroll">${links(['index','catalog','favorites','delivery','help','about'])}</nav>`)
      break
    case 'top':scrollTo(0,0);$('header .logo').focus();break
    case 'search':case 'filter':showFilter(act==='search');break
    case 'clear':filters=empty();closePanel();refreshCatalog();break
    case 'cat':filters.category=+arg;refreshCatalog();focus();break
    case 'theme':{
      evening=!evening
      state.evening=evening
      save()
      applyTheme()
      el.innerHTML=icon(themeIcon())
      el.title=themeLabel()
      el.setAttribute('aria-label',el.title)
      break
    }
    case 'choose':
      history.replaceState(history.state,'','#'+arg)
      state.selected[current().id]=arg;save();slide=0;render();focus();break
    case 'slide':
      slide=+arg;$('.gallery').outerHTML=gallery(model(current().id),current());focus();break

    case 'fav':{
      const fromCard=el.closest('article')
      state.fav=state.fav.includes(+arg)?state.fav.filter(id=>id!==+arg):[...state.fav,+arg]
      save()
      if(page==='favorites')main.innerHTML=favorites()
      else document.querySelectorAll(`[data-act="fav:${arg}"]`).forEach(b=>b.outerHTML=heart(+arg))
      $('[data-act=favorites]').classList.toggle('marked',!!state.fav.length)
      const next=fromCard?.isConnected?fromCard.querySelector('.heart'):$('main .heart')||$('.back')
      next?.focus({preventScroll:true})
      break
    }
    case 'cart':showCart();break
    case 'add':change(arg,1);break
    case 'minus':change(arg,-1);break
    case 'remove':change(arg,-state.cart[arg]);break
    case 'undo':{const {sku,qty}=undo;undo=null;change(sku,qty);break}
    case 'continue':closePanel();if(!totalCount())location.assign('catalog.html');break
    case 'checkout':checkout();break
    case 'fill':{
      const fields=$('#checkout').elements
      fields.client.value='Aziza'
      fields.phone.value='90 000 00 00'
      fields.phone.setCustomValidity('')
      fields.address.value=t('Toshkent, Sinov ko‘chasi, 1','Ташкент, ул. Тестовая, 1')
      break
    }
    case 'last':lastOrder();break
    case 'reset':openPanel('reset',t('Ma’lumotlar tozalansinmi?','Очистить данные магазина?'),`<div class="scroll"><p>${t('Savat, saqlanganlar va buyurtma o‘chiriladi. Ombor tiklanadi.','Корзина, избранное и заказ будут удалены. Остатки восстановятся.')}</p>${btn('resetYes',t('Tozalash','Очистить'),'primary')}</div>`);break
    case 'resetYes':
      state={...initial(),lang:state.lang,evening};filters=empty();undo=null;save();location.assign('index.html');break
    case 'close':closePanel()
  }
})
start()
}

if(typeof module!=='undefined')module.exports=shop
else shop(shopData,document.body.dataset.page,true)


