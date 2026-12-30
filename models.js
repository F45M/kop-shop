const finishes = {
  SA:['Qumrang','Песочный','#dbbb94'], CU:['Mis','Медный','#b96e48'], GR:['Grafit','Графитовый','#49484a'],
  RE:['Qizil','Красный','#b6301b'], IV:['Sut rang','Молочный','#f5e7ce'], BL:['Kobalt','Кобальт','#2449b2'],
  BK:['Qora','Чёрный','#252221'], BR:['Jez','Латунь','#c5a469'], BZ:['Bronza','Бронза','#9e7752'],
  WH:['Oq','Белый','#fff'], AM:['Kahrabo','Янтарный','#dda458'], SM:['Tutunrang','Дымчатый','#716860'],
  WA:['Yong‘oq','Орех','#714a31'], OA:['Eman','Дуб','#cea36e'], OL:['Zaytun','Оливковый','#74734c'], TE:['Terakota','Терракотовый','#98432f']
}
const categories = [
  ['Barchasi','Все'], ['Stol chiroqlari','Настольные'], ['Devor chiroqlari','Настенные'],
  ['Osma chiroqlar','Подвесные'], ['Pol chiroqlari','Напольные']
]
const products = [
  ['Oy',24,34,2700,'Opal shisha|Опаловое стекло',
    'Mat shisha yorug‘likni har tomonga teng tarqatadi. Yotoq yonidagi stol yoki past javon uchun.|Матовое стекло рассеивает свет во все стороны. Лампа подойдёт для прикроватной тумбы или низкого стеллажа.',
    [['SA',690,3,'Travertin|Травертин'],['CU',790,2,'Mis|Медь'],['GR',740,0,'Po‘lat|Сталь']]],
  ['Tong',25,28,2700,'Bo‘yalgan po‘lat|Окрашенная сталь',
    'Keng gumbaz yorug‘likni pastga yo‘naltiradi. Yorug‘lik stol yuzasida qoladi, ko‘zga tushmaydi.|Широкий купол закрывает лампочку от глаз и направляет свет на поверхность стола.',
    [['RE',390,5],['IV',420,2]]],
  ['Nuqta',16,36,4000,'Alyuminiy|Алюминий',
    'Buriladigan kallakni kitobga yoki daftarga qarating. Kichik taglik tor stolga ham sig‘adi.|Поворотный плафон можно направить на книгу или блокнот. Узкое основание поместится даже на небольшом столе.',
    [['BL',460,4],['GR',490,3]]],
  ['Yoy',26,27,3000,'Metall|Металл',
    'Egri tutqich chiroqni devordan uzoqlashtiradi. Kitob o‘qish uchun karavot yoniga o‘rnating.|Изогнутая ножка выносит плафон вперёд. Удобно для чтения в кровати, когда на тумбе мало места.',
    [['BK',550,2],['BR',630,3]]],
  ['Qirra',8,30,3000,'Tabiiy tosh|Натуральный камень',
    'Tosh korpusning yuqori va pastki qismidan yorug‘lik tushadi. Devorning tabiiy fakturasini ajratib ko‘rsatadi.|Два пучка света расходятся вверх и вниз от каменного корпуса и подчёркивают рельеф стены.',
    [['SA',620,3],['GR',680,1]]],
  ['Soya',26,26,2700,'Alyuminiy|Алюминий',
    'Yupqa disk ortidagi yorug‘lik devorda mayin halqa hosil qiladi. Daxliz uchun mos.|Свет из-за тонкого диска ложится мягким кольцом на стену. Подходит для прихожей.',
    [['BZ',480,6],['WH',510,2]]],
  ['Halqa',70,4,3000,'Alyuminiy, akril|Алюминий, акрил',
    'Ingichka halqa katta stolni bir tekis yoritadi. Osma simlar uzunligini sozlash mumkin.|Тонкое кольцо равномерно освещает обеденный стол. Длину подвесов можно регулировать.',
    [['BR',890,4],['BK',910,2]]],
  ['Tomchi',21,29,2700,'Rangli shisha|Цветное стекло',
    'Shisha tomchi ichida kichik oq shar yashiringan. Oshxona oroli ustiga bir nechtasini yonma-yon osing.|Капля из цветного стекла окружает матовый шар. Несколько подвесов в ряд осветят кухонный остров.',
    [['AM',740,2],['SM',780,4]]],
  ['Bulut',64,38,2700,'Opal shisha, metall|Опаловое стекло, металл',
    'Beshta shisha shar birgalikda katta, yumshoq yorug‘lik manbaini yaratadi. Mehmonxona uchun.|Пять матовых шаров дают рассеянный свет. Для гостиной или просторной столовой.',
    [['BR',1190,2],['BK',1240,1]]],
  ['Chiziq',24,148,3000,'Metall, akril|Металл, акрил',
    'Ingichka tik chiroq javon bilan devor orasiga sig‘adi va qorong‘i burchakni yoritadi.|Узкий вертикальный светильник помещается между стеллажом и стеной и подсвечивает тёмный угол.',
    [['BK',1290,3],['BR',1350,1]]],
  ['Ustun',50,142,2700,'Yog‘och, zig‘ir|Дерево, лён',
    'Yog‘och silindrlar ustidagi zig‘ir abajur yumshoq yorug‘lik beradi. Divan yoniga qo‘ying.|Льняной абажур на колонне из деревянных цилиндров даёт мягкий свет рядом с диваном.',
    [['WA',1490,2],['OA',1540,3]]],
  ['Shom',52,152,3000,'Po‘lat, jez|Сталь, латунь',
    'Qiya tutqich yorug‘likni kreslo ustiga olib chiqadi. Konussimon qalpoqni o‘zingizga moslang.|Наклонное плечо выносит свет над креслом. Конический плафон можно развернуть к книге.',
    [['OL',1090,3],['TE',1160,2]]]
].map(([name,w,h,k,material,desc,list],i)=>{
  const id=i+1, num=String(id).padStart(2,'0'), cat=Math.floor(i/3)+1
  const options=list.map(([code,price,stock,base],j)=>({
    sku:'KS-'+num+'-'+code, id, code, price:price*1000, stock, base, img:'assets/'+id+'-'+j+'.webp'
  }))
  return {id,cat,slug:name.toLowerCase()+'-'+num,name:name+' '+num,w,h,k,material,desc,options}
})
const inventory=Object.fromEntries(products.flatMap(p=>p.options.map(o=>[o.sku,o])))

const sections={
  index:['Bosh sahifa','Главная'],
  catalog:['Katalog','Каталог'],
  about:['Biz haqimizda','О нас'],
  delivery:['Yetkazib berish','Доставка'],
  help:['Yordam','Помощь'],
  favorites:['Saqlanganlar','Избранное'],
  sitemap:['Sayt xaritasi','Карта сайта']
}
const shopData={products,inventory,sections,finishes,categories}
if(typeof module!=='undefined')module.exports=shopData
