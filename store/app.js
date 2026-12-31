'use strict'
// Данные и фотографии статические. Любые пользовательские фильтры применяются локально.
const labels = {
  monitor:['Мониторы','Monitorlar'],screen:['Монитор','Monitor'],custom:['Состав сборки','Kompyuter tarkibi'],fullKit:['Полный комплект','To‘liq to‘plam'],onlyTower:['Только системный блок','Faqat tizim bloki'],
  tower:['Системный блок','Tizim bloki'],towerPrice:['За системный блок','Tizim bloki narxi'],kitPrice:['За весь комплект','To‘plam narxi'],devices:['Монитор и периферия','Monitor va qurilmalar'],devicesPrice:['За три устройства','Uchta qurilma narxi'],
  vat:['Цены примерные. Корпус и память указаны без НДС.','Narxlar taxminiy. Korpus va xotira narxlari QQSsiz.'],illustration:['Фото для примера.','Rasm namuna sifatida berilgan.'],
  'build-hero':['Полный комплект · 240 Гц','To‘liq to‘plam · 240 Hz'],inBox:['MSI 27″ QHD · Logitech G402 · Bloody B120N','MSI 27″ QHD · Logitech G402 · Bloody B120N'],configure:['Настроить комплект →','To‘plamni sozlash →'],
  'build-office':['Для учёбы и работы','O‘qish va ish uchun'],'build-economy':['Игры в Full HD','Full HD o‘yinlar'],'build-gaming':['Для игр в QHD','QHD o‘yinlar'],'build-4k':['Игры в 4K','4K o‘yinlar'],
  all:['Все товары','Barcha tovarlar'], pc:['Готовые ПК','Tayyor kompyuterlar'], cpu:['Процессоры','Protsessorlar'],
  gpu:['Видеокарты','Videokartalar'], ram:['ОЗУ','Tezkor xotira'], ssd:['SSD','SSD'], hdd:['HDD','HDD'],
  mb:['Мат. платы','Ona platalar'], psu:['Блоки питания','Quvvat bloklari'],
  back:['← Портфолио','← Portfolio'],demo:['Демомагазин · Цены примерные','Demo do‘kon · Narxlar taxminiy'],
  compare:['Сравнение','Taqqoslash'],bag:['Корзина','Savat'],add:['В корзину','Savatga'],added:['Добавлено в корзину','Savatga qo‘shildi'],
  search:['Модель или характеристика','Model yoki xususiyat'],find:['Искать','Izlash'],
  detail:['Смотреть сборку →','Batafsil →'],prev:['Предыдущий ПК','Oldingi kompyuter'],next:['Следующий ПК','Keyingi kompyuter'],
  pulse:['Игровой ПК','O‘yin kompyuteri'],arc:['Игры в 1440p','1440p o‘yinlar'],studio:['Для работы и монтажа','Ish va montaj uchun'],
  price:['Любая цена','Barcha narxlar'],upto:['До','Gacha'],sort:['По умолчанию','Tavsiya etilgan'],asc:['Сначала дешевле','Avval arzonlari'],desc:['Сначала дороже','Avval qimmatlari'],
  none:['Ничего не нашли. Попробуйте другую модель или цену.','Hech narsa topilmadi. Model yoki narxni o‘zgartiring.'],
  reset:['Сбросить фильтры','Filtrlarni tozalash'],disclaimer:['Демо магазина. Цены в сумах приведены для примера. Заказы и оплата отключены.','Demo do‘kon. So‘mdagi narxlar taxminiy. Buyurtma va to‘lov qabul qilinmaydi.'],
  credit:['Фотографии и лицензии','Suratlar va litsenziyalar'],license:['Снимки уменьшены и переведены в WebP, некоторые кадрированы. Фотографии с лицензией CC BY-SA распространяются на исходных условиях. Фото сборок и мониторов служат иллюстрациями. Точные характеристики указаны в карточках.','Suratlar kichraytirilib WebP formatiga o‘tkazilgan, ba’zilari qirqilgan. CC BY-SA suratlari asl litsenziyada tarqatiladi. Kompyuter va monitor rasmlari namunaviy. Xususiyatlar mahsulot kartasida berilgan.'],
  sum:['сум','so‘m'],close:['Закрыть','Yopish'],remove:['Убрать','Olib tashlash'],comp:['Сравнить','Taqqoslash'],selected:['В сравнении','Tanlangan'],
  other:['Сравнить можно до трёх моделей из одной категории.','Faqat bitta turdagi uchtagacha modelni taqqoslash mumkin.'],
  pick:['Выберите 2–3 товара одной категории с помощью кнопки со столбиками.','Ustunchali tugma orqali bir xil turdagi 2–3 ta mahsulotni tanlang.'],
  nextPick:['Добавить модель','Model qo‘shish'],empty:['В корзине пока пусто','Savat hozircha bo‘sh'],catalog:['В каталог','Katalogga'],
  total:['Итого','Jami'],save:['Скачать смету','Hisobni yuklash'],quote:['Смета','Hisob'],less:['Уменьшить количество','Miqdorni kamaytirish'],more:['Увеличить количество','Miqdorni oshirish'],
  warning:['Проверьте подбор','Moslikni tekshiring'],pair:['Процессор не подходит к плате','Protsessor plataga mos emas'],memory:['Память не подходит к плате','Xotira plataga mos emas'],
  bios:['С i5-13600KF проверьте версию BIOS платы Z690.','i5-13600KF uchun Z690 BIOS versiyasini tekshiring.'],
  scope:['Проверяются только пары процессор–плата и память–плата из каталога.','Faqat katalogdagi protsessor–plata va xotira–plata juftliklari tekshiriladi.'],
  sample:['Фото для примера. В смету входит системный блок без монитора.','Rasm namunaviy. Hisobga monitorsiz tizim bloki kiradi.'],
  order:['Номер модели','Model raqami'], gen:['Поколение','Avlod'], laptop:['Для ноутбука','Noutbuk uchun'], desktop:['Для ПК','Kompyuter uchun']
}
const fields={
 monitor:['Диагональ|Diagonal','Разрешение|Ekran o‘lchamlari','Частота|Chastota','Матрица|Panel'],
 pc:['Процессор|Protsessor','Видеокарта|Videokarta','ОЗУ|Xotira','Накопители|Disklar','Питание|Quvvat'],
 gpu:['Видеопамять|Videoxotira','Тип памяти|Xotira turi','Шина|Shina'],
 cpu:['Сокет|Soket','Ядра / потоки|Yadro / oqim','Базовая частота|Asosiy chastota'],
 ram:['Объём|Hajm','Тип|Tur','Скорость|Tezlik'],
 hdd:['Объём|Hajm','Интерфейс|Interfeys','Скорость|Tezlik'],
 ssd:['Объём|Hajm','Подключение|Ulanish','Формат / протокол|Format / protokol'],
 mb:['Сокет|Soket','Чипсет|Chipset','Память|Xotira'],psu:['Мощность|Quvvat','Формат|Format','Сертификат|Sertifikat']
}
const icons={all:'grid',pc:'tower',monitor:'monitor',gpu:'video',cpu:'chip',ram:'stick',ssd:'disk',hdd:'disk',mb:'board',psu:'power'}
const synonyms={monitor:'экран дисплей монитор monitor ekran display',gpu:'gpu видеокарта видео nvidia geforce',cpu:'cpu проц процессор intel',pc:'пк компьютер сборка kompyuter',mb:'motherboard материнская плата',ram:'ram память оперативная оперативка ddr',psu:'psu бп блок питания',ssd:'накопитель диск ssd',hdd:'жесткий диск винчестер hdd'}
// Нормализация и поиск по всем словам перенесены из двуязычного каталога.
const normalize = x => x.toLowerCase().replace(/(\d{1,2})(?:[ ‐‑–-]?е)?[ ‐‑–-]*(?:поколени[ея]|avlod)/g,'gen$1x').replace(/ё/g,'е').replace(/(\d)\s+(?=gb|гб|tb|тб|mhz|мгц|ti\b)/g,'$1').replace(/(\d)\s*(?:гц|hz)/g,'$1hz').replace(/гб/g,'gb').replace(/тб/g,'tb').replace(/(rtx|gtx|rx|ddr|i[3579]|lga)[\s-]+(?=\d)/g,'$1').replace(/[‐‑–-]/g,' ')
const generation=p=>p.category==='cpu'?p.id.slice(4).match(/^\d+/)[0].slice(0,-3):''
function search(items,query='',max=0){
 const words=normalize(query.trim()).split(/\s+/)
 return items.filter(p=>{
  const s=normalize([p.name,...labels[p.category],synonyms[p.category],...p.specs,...(p.keywords||[]),...(p.kit?[...p.kit.tower,...p.kit.extras].map(x=>x.name):[]),p.category==='cpu'?'gen'+generation(p)+'x поколение avlod':''].join(' '))
  if(p.kit&&words.some(w=>['hdd','ssd'].includes(w))&&!p.kit.tower.some(part=>words.every(w=>normalize(part.name).includes(w))))return false
  return (!max||p.price<=max)&&words.every(w=>s.includes(w))
 })
}
function conflicts(items){
 const warnings=[]
 for(const board of items.filter(p=>p.category==='mb')){
  for(const p of items){
   if(p.category==='cpu'){
    const ok=board.id==='mb-z390a'?p.id==='cpu-8500':p.id==='cpu-13600kf'
    if(!ok)warnings.push(['pair',p.name,board.name])
    else if(board.id==='mb-z690a')warnings.push(['bios'])
   }
   if(p.category==='ram'&&(p.specs[1].includes('SO-DIMM')||!p.specs[1].includes(board.specs[2])))warnings.push(['memory',p.name,board.name])
  }
 }
 return warnings
}
function change(cart,id,delta){
 const count=Math.min(99,(cart[id]||0)+delta)
 if(count>0)cart[id]=count
 else delete cart[id]
}
function total(items,cart){return items.reduce((sum,p)=>sum+p.price*(cart[p.id]||0),0)}
function validate(items,raw){
 let data
 try{data=JSON.parse(raw)}catch{return {}}
 return Object.fromEntries(items.filter(p=>Number.isInteger(data?.[p.id])&&data[p.id]>0&&data[p.id]<=99).map(p=>[p.id,data[p.id]]))
}
if(typeof module!=='undefined')module.exports={search,conflicts,change,total,validate,generation}
if(typeof document!=='undefined')startShop()

function startShop(){
 const $=id=>document.getElementById(id)
 const memory={get(k){try{return localStorage.getItem('exclusive-demo.'+k)}catch{return null}},set(k,v){try{localStorage.setItem('exclusive-demo.'+k,v)}catch{}}}
 let lang=memory.get('lang')==='uz'?1:0, category='all', facet='', slide=0, compared=[], timer
 const products=Kit.expand(inventory)
 const cart=validate(products,memory.get('cart'))
 let lastKit=null
 const builds=['build-hero','pulse','build-office','arc','build-economy','studio','build-gaming','build-4k'].map(find)
 const t=k=>labels[k][lang]
 const money=n=>n.toLocaleString('ru-RU')+' '+t('sum')
 const asset=id=>'photos/'+id+'.webp'
 const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>'
 const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
 const short=p=>p.name.replace(/ (?:CMH32|HX43|KVR|HTS54).*$/,'')
 const field=(p,i)=>{const x=fields[p.category][i].split('|');return x[lang]||x[0]}
 const tag=p=>p.kit?t('fullKit'):p.category==='monitor'?t('screen')+' · '+p.specs[2]:p.category==='cpu'?(lang?generation(p)+'-avlod':generation(p)+'-е поколение'):p.category==='ram'?t(p.specs[1].includes('SO-DIMM')?'laptop':'desktop'):t(p.category)
 const select=(id,list)=>{
  const e=$(id),old=e.value
  e.innerHTML=list.map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('')
  if(old)e.value=old
  e.setAttribute('aria-label',list[0][1])
 }
 function find(id){return products.find(p=>p.id===id)}
 function language(){
  document.documentElement.lang=lang?'uz':'ru'
  $('lang').textContent=lang?'Русский':'O‘zbekcha'
  document.querySelectorAll('[data-text]').forEach(e=>e.textContent=t(e.dataset.text))
  for(const k of ['prev','next','close'])$(k).setAttribute('aria-label',t(k))
  $('q').placeholder=t('search')
  $('q').setAttribute('aria-label',t('search'))
  $('search').querySelector('button').setAttribute('aria-label',t('find'))
  select('price',[[0,t('price')],...[500000,1000000,3000000,5000000,10000000,20000000].map(v=>[v,lang?money(v)+'gacha':'До '+money(v)])])
  select('sort',[['top',t('sort')],['asc',t('asc')],['desc',t('desc')]])
  $('sources').innerHTML=inventory.map(p=>'<li>'+esc(p.name)+' — <a target="_blank" rel="noopener" href="'+esc(p.url)+'">'+esc(p.author)+'</a> · <a target="_blank" rel="noopener" href="'+esc(p.licenseUrl)+'">'+esc(p.license)+'</a></li>').join('')
  hero();render()
 }
 function hero(){
  const p=builds[slide]
  $('heroImage').src=asset(p.id)
  $('heroImage').alt=t('illustration')+' '+p.name
  $('hero').dataset.slide=p.id
  $('hero').querySelector('h1').textContent=p.name
  $('tag').textContent=t(p.id)
  $('parts').innerHTML=p.specs.slice(0,3).map(x=>'<span>'+x+'</span>').join('')
  $('from').textContent=money(p.price)
  $('inBox').textContent=p.kit?t('inBox').replaceAll(' ','\u00a0').replaceAll('\u00a0·\u00a0',' · '):''
  $('feature').textContent=t(p.kit?'configure':'detail')
  $('slides').innerHTML=builds.map((x,i)=>'<button data-slide="'+i+'" aria-label="'+x.name+'" aria-pressed="'+(i===slide)+'"></button>').join('')
 }
 function compareButton(p,long=false){
  const active=compared.includes(p.id),txt=t(active?'selected':'comp')
  return '<button data-compare="'+p.id+'" aria-pressed="'+active+'" aria-label="'+txt+' '+short(p)+'" title="'+txt+'">'+icon('bars')+(long?txt:'')+'</button>'
 }
 function addButton(p){
  return '<button class="primary" data-add="'+p.id+'" aria-label="'+t('add')+' · '+short(p)+'">'+icon('cart')+t('add')+'</button>'
 }
 function card(p){
  return '<article class="product" data-category="'+p.category+'"><button data-show="'+p.id+'"><span class="photo"><img alt="" src="'+asset(p.id)+'"></span><span class="meta">'+tag(p)+'</span><strong>'+short(p)+'</strong><span class="spec">'+p.specs.slice(0,3).join(' · ')+'</span><b class="price">'+money(p.price)+'</b></button><div class="buy">'+addButton(p)+compareButton(p)+'</div></article>'
 }
 function counter(){
  const n=Object.values(cart).reduce((a,b)=>a+b,0)
  $('bag').querySelector('b').textContent=n
  $('bag').setAttribute('aria-label',t('bag')+' '+n)
  $('compare').querySelector('b').textContent=compared.length
  $('compare').setAttribute('aria-label',t('compare')+' '+compared.length)
  $('dock').hidden=!compared.length&&!n
  $('dock').querySelector('button').textContent=compared.length?t('comp')+' · '+compared.length+' →':t('bag')+' · '+money(total(products,cart))+' →'
 }
 function render(){
  const base=search(inventory,$('q').value,+$('price').value)
  $('categories').innerHTML=Object.entries(icons).map(([k,v])=>{
   const n=k==='all'?base.length:base.filter(p=>p.category===k).length
   return '<button data-filter="'+k+'" aria-pressed="'+(k===category)+'">'+icon(v)+'<span>'+t(k)+'</span><small>'+n+'</small></button>'
  }).join('')
  let list=base.filter(p=>category==='all'||p.category===category)
  const index={monitor:2,cpu:0,gpu:0,ram:1,pc:2,mb:2}[category]
  const values=index==null?[]:[...new Set(list.map(p=>p.specs[index]))]
  if(!values.includes(facet))facet=''
  $('facets').innerHTML=values.length<2?'':values.map(v=>'<button data-facet="'+v+'" aria-pressed="'+(v===facet)+'">'+v+'</button>').join('')
  if(facet)list=list.filter(p=>p.specs[index]===facet)
  const sort=$('sort').value
  if(sort!=='top')list.sort((a,b)=>sort==='asc'?a.price-b.price:b.price-a.price)
  $('title').textContent=t(category);$('count').textContent=list.length
  $('items').innerHTML=list.map(card).join('')
  $('empty').hidden=list.length>0
  counter()
 }
 const modal=$('modal')
 function open(title,content,kind){
  $('dialogtitle').textContent=title
  $('body').innerHTML=content
  modal.className=kind
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
 }
// The catalogue has one card, while each selected kit is a separate cart line.
 function variantName(p){
  if(!p.kit)return short(p)
  return p.name+' · '+(p.towerOnly?t('onlyTower'):p.display.name)
 }
 function configure(p){
  const options=products.filter(x=>x.baseId===p.baseId)
  const line=x=>'<li><span>'+esc(Kit.deviceName(x,lang))+'</span><b>'+money(x.price)+'</b></li>'
  const subtotal=(name,n)=>'<div class="kitSum"><strong>'+name+'</strong><b>'+money(n)+'</b></div>'
  const selector='<div class="switches">'+[false,true].map(mode=>'<button data-mode="'+(mode?'tower':'full')+'" aria-pressed="'+(p.towerOnly===mode)+'">'+t(mode?'onlyTower':'fullKit')+'</button>').join('')+'</div>'
  const displays=options.filter(x=>!x.towerOnly)
  const select=p.towerOnly?'':'<label class="monitorChoice">'+t('screen')+'<select id="display">'+displays.map(x=>'<option value="'+x.id+'" '+(p.id===x.id?'selected':'')+'>'+x.display.name+' · '+x.display.specs[0]+' · '+x.display.specs[2]+'</option>').join('')+'</select></label>'
  const hardware='<section><h3>'+t('tower')+'</h3><ul>'+p.kit.tower.map(line).join('')+'</ul>'+subtotal(t('towerPrice'),p.towerPrice)+'<p class="note">'+t('vat')+'</p></section>'
  const preview=p.display?'<figure class="displayPreview"><img alt="" src="'+asset(p.display.id)+'"><figcaption>'+p.display.specs.join(' · ')+'</figcaption></figure>':''
  const peripherals=p.towerOnly?'':'<section><h3>'+t('devices')+'</h3><ul>'+p.kit.extras.map(line).join('')+line(p.display)+'</ul>'+subtotal(t('devicesPrice'),p.price-p.towerPrice)+preview+'</section>'
  const header='<div class="kitInfo"><img src="'+asset(p.baseId)+'" alt=""><div><p class="meta">'+t('custom')+'</p><p>'+p.specs.slice(0,3).join(' · ')+'</p><small>'+t('illustration')+'</small></div></div>'
  const final='<div class="kitFinal"><div><small>'+t(p.towerOnly?'towerPrice':'kitPrice')+'</small><b class="price" aria-live="polite">'+money(p.price)+'</b></div>'+addButton(p)+'</div>'
  open(p.name,'<div class="builder">'+header+selector+select+'<div class="kitDetails">'+hardware+peripherals+'</div>'+final+'</div>','details kitDialog')
  const swap=(variant,focus)=>{
   const offset=modal.scrollTop
   configure(variant)
   modal.scrollTop=offset
   $('body').querySelector(focus)?.focus({preventScroll:true})
  }
  if($('display'))$('display').onchange=e=>swap(find(e.target.value),'#display')
  $('body').querySelectorAll('[data-mode]').forEach(button=>button.onclick=()=>{
   if(button.getAttribute('aria-pressed')==='true')return
   const tower=button.dataset.mode==='tower'
   if(tower)lastKit=p.id
   swap(tower?options.find(x=>x.towerOnly):find(lastKit||p.baseId),'[data-mode][aria-pressed=true]')
  })
 }

 function detail(p){
  if(p.kit)return configure(p)
  const rows=p.specs.map((x,i)=>'<div><dt>'+field(p,i)+'</dt><dd>'+x+'</dd></div>').join('')
  open(short(p),'<div class="detail"><img src="'+asset(p.id)+'" alt="'+short(p)+'"><section><p class="meta">'+tag(p)+'</p>'+(p.name!==short(p)?'<p>'+p.name+'</p>':'')+'<dl>'+rows+'</dl>'+(p.category==='pc'||p.category==='monitor'?'<p class="note">'+t(p.category==='pc'?'sample':'illustration')+'</p>':'')+'<b class="price">'+money(p.price)+'</b><div class="buy">'+addButton(p)+compareButton(p,true)+'</div></section></div>','details')
 }
 function notify(message){
  $('toast').textContent=message;$('toast').hidden=false
  clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,2200)
 }
 function comparison(warn=false){
  const list=compared.map(find)
  const cards=list.map(p=>'<section><img src="'+asset(p.id)+'" alt=""><h3>'+short(p)+'</h3><dl>'+p.specs.map((x,i)=>'<div class="'+(list.some(o=>o.specs[i]!==x)?'diff':'')+'"><dt>'+field(p,i)+'</dt><dd>'+x+'</dd></div>').join('')+'</dl><b class="price">'+money(p.price)+'</b>'+addButton(p)+'<button class="remove" data-compare="'+p.id+'">'+t('remove')+'</button></section>').join('')
  open(t('compare'),(warn?'<p class="warn">'+t('other')+'</p>':'')+(list.length<2?'<p>'+t('pick')+'</p>':'')+'<div class="compareGrid">'+cards+'</div>'+(list.length<3?'<button data-pick>'+t(list.length?'nextPick':'catalog')+' →</button>':''),'comparison')
 }
 const chosen=()=>products.filter(p=>cart[p.id])
 const alerts=()=>conflicts(chosen()).map(([k,...models])=>[t(k),...models].join(' · '))
 function basket(){
  const y=modal.open&&modal.className==='basket'?modal.scrollTop:0
  const lines=chosen().map(p=>'<div class="row"><img src="'+asset(p.baseId||p.id)+'" alt=""><div><strong>'+variantName(p)+'</strong><p>'+money(p.price)+'</p></div><div class="quantity"><button aria-label="'+t('less')+'" data-down="'+p.id+'">−</button><b>'+cart[p.id]+'</b><button aria-label="'+t('more')+'" data-up="'+p.id+'" '+(cart[p.id]===99?'disabled':'')+'>+</button></div><button data-remove="'+p.id+'" aria-label="'+t('remove')+' '+short(p)+'">×</button></div>').join('')
  const warnings=alerts()
  const notes=warnings.length?'<div class="warn"><b>'+t('warning')+'</b><ul>'+warnings.map(x=>'<li>'+x+'</li>').join('')+'</ul></div>':''
  const scope=chosen().some(p=>p.category==='mb')?'<p class="note">'+t('scope')+'</p>':''
  open(t('bag'),(lines?lines+notes+scope+'<div class="line total"><strong>'+t('total')+'</strong><b class="price">'+money(total(products,cart))+'</b></div><p class="note">'+t('disclaimer')+'</p><button data-save class="primary">'+t('save')+' ↓</button>':'<p>'+t('empty')+'</p>')+'<button data-back>'+t('catalog')+' →</button>','basket')
  modal.scrollTop=y
 }
 function save(){
  const date=new Date().toISOString().slice(0,10)
  const lines=chosen().map(p=>(p.kit?variantName(p)+'\n'+Kit.describe(p,lang,money):p.name+' ('+p.specs.join(', ')+')')+'\n'+cart[p.id]+' × '+money(p.price)+' = '+money(cart[p.id]*p.price))
  const text=['Exclusive PC   /   '+t('quote')+'   /   '+date,...lines,t('total')+'   '+money(total(products,cart)),...alerts(),t('disclaimer')].join('\r\n\r\n')
  const url=URL.createObjectURL(new Blob(['\uFEFF'+text],{type:'text/plain;charset=utf-8'}))
  const a=document.createElement('a');a.href=url;a.download='Exclusive-PC-'+date+'.txt'
  document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),10000)
 }
 function reset(key='all'){
  category=key;facet='';$('price').value='0';$('q').value='';$('hero').hidden=false;$('sort').value='top';render()
 }
 function go(){ $('catalog').scrollIntoView({block:'start'}) }
 function cycle(index){slide=(index+builds.length)%builds.length;hero()}
 $('prev').onclick=()=>cycle(slide-1)
 $('next').onclick=()=>cycle(slide+1)
 $('lang').onclick=()=>{lang=1-lang;memory.set('lang',lang?'uz':'ru');language()}
 $('home').onclick=()=>{reset();scrollTo(0,0)}
 $('reset').onclick=()=>{reset();go()}
 $('search').onsubmit=e=>{e.preventDefault();go()}
 $('q').oninput=()=>{category='all';facet='';render();$('hero').hidden=!!$('q').value.trim()}
 $('price').onchange=$('sort').onchange=()=>render()
 $('feature').onclick=()=>detail(builds[slide])
 $('close').onclick=()=>modal.close()
 $('bag').onclick=basket
 $('compare').onclick=()=>comparison()
 $('dock').onclick=()=>compared.length?comparison():basket()
 modal.addEventListener('click',e=>{
  if(e.target===modal){const box=modal.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)modal.close()}
 })
 document.addEventListener('click',e=>{
  const button=e.target.closest('button')
  if(!button)return
  const d=button.dataset
  if(d.filter){
   category=d.filter;facet='';render()
   $('categories').querySelector('[data-filter="'+category+'"]').focus({preventScroll:true})
   go()
  }
  if(d.facet){facet=facet===d.facet?'':d.facet;render();$('facets').querySelector('[data-facet="'+d.facet+'"]')?.focus({preventScroll:true})}
  if(d.slide!=null)cycle(+d.slide)
  if(d.show)detail(find(d.show))
  if(d.compare){
   const k=d.compare
   const deleting=compared.includes(k)
   if(deleting)compared=compared.filter(id=>id!==k)
   else if(compared.length===3||(compared.length&&find(compared[0]).category!==find(k).category)){comparison(true);return}
   else compared.push(k)
   const cardButton=$('items').querySelector('[data-compare="'+k+'"]')
   if(cardButton)cardButton.outerHTML=compareButton(find(k))
   counter()
   if(modal.open&&modal.className==='comparison')comparison()
   else if(modal.open){detail(find(k));$('body').querySelector('[data-compare]').focus()}
   else{
    $('items').querySelector('[data-compare="'+k+'"]')?.focus({preventScroll:true})
    notify(t(deleting?'remove':'selected')+' · '+short(find(k)))
   }
  }
  if('pick' in d){
   modal.close()
   reset(compared.length?find(compared[0]).category:'all');go()
  }
  if('back' in d){modal.close();go()}
  if(d.add||d.up||d.down||d.remove){
   const id=d.add||d.up||d.down||d.remove
   const old=cart[id]||0
   change(cart,id,d.remove?-99:d.down?-1:1)
   memory.set('cart',JSON.stringify(cart));counter()
   if(!d.add||(modal.open&&modal.classList.contains('details'))){
    basket()
    if(d.up||d.down)$('body').querySelector('[data-'+(d.up?'up':'down')+'="'+id+'"]')?.focus({preventScroll:true})
   }else if(modal.open){
    button.textContent=t('bag')+' · '+cart[id];button.removeAttribute('data-add');button.setAttribute('aria-label',t('bag'));button.onclick=basket
   }else notify(old===99?'99 · '+short(find(id)):t('added')+' · '+short(find(id)))
  }
  if('save' in d)save()
 })
 language()
}
