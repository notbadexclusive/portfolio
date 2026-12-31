'use strict'
const routes=[
 ['Старый город','История',90,'Чорсу → медресе Кукельдаш → площадь Хаст-Имам'],
 ['Парки и фонтаны','Природа',60,'Парк Навои → набережная → парк у озера'],
 ['По следам модернизма','Архитектура',75,'Гостиница «Узбекистан» → площадь Амира Темура → сквер'],
 ['Зелёный день','Природа',120,'Ботанический сад → аллея деревьев → оранжереи'],
 ['Вдоль канала','Архитектура',45,'Анхор → мост у парка → набережная'],
 ['Старинные улочки','История',60,'Улица Заркайнар → квартал у Чорсу → старый базар']
]
// Координаты — объекты OpenStreetMap (ODbL), сверены с Wikidata. Это центры объектов, не входы.
const places=[
 {id:'chorsu',name:'Базар Чорсу',kind:'Старый город',lat:41.32623,lon:69.23686,osm:'way/174498975',wd:'Q13409233',note:'Крупный базар под куполом в Старом городе.'},
 {id:'kukeldash',name:'Медресе Кукельдаш',kind:'Старый город',lat:41.32343,lon:69.23601,osm:'relation/2324986',wd:'Q493304',note:'Медресе XVI века рядом с Чорсу.'},
 {id:'hazrati',name:'Комплекс Хазрати Имам',kind:'Старый город',lat:41.33731,lon:69.24008,osm:'node/13352406883',wd:'Q18604486',note:'Ансамбль мечетей и медресе.'},
 {id:'timursq',name:'Сквер Амира Темура',kind:'Центр',lat:41.31143,lon:69.27966,osm:'way/802384567',wd:'Q4421686',note:'Центральный сквер с памятником Амиру Темуру.'},
 {id:'hotel',name:'Гостиница «Узбекистан»',kind:'Центр',lat:41.31135,lon:69.28282,osm:'way/44491343',wd:'Q12902647',note:'Советский модернизм напротив сквера.'},
 {id:'temurids',name:'Музей истории Темуридов',kind:'Музеи',lat:41.31372,lon:69.27899,osm:'way/31972619',wd:'Q4120971',note:'Музей эпохи Темуридов под голубым куполом.'},
 {id:'history',name:'Музей истории Узбекистана',kind:'Музеи',lat:41.31152,lon:69.26933,osm:'way/31974956',wd:'Q1835285',note:'Государственный исторический музей.'},
 {id:'applied',name:'Музей прикладного искусства',kind:'Музеи',lat:41.30102,lon:69.25959,osm:'node/734882527',wd:'Q3330166',note:'Керамика, вышивка и резьба в старинном особняке.'},
 {id:'independence',name:'Площадь Мустакиллик',kind:'Центр',lat:41.31539,lon:69.26744,osm:'node/1857704645',wd:'Q3390317',note:'Площадь Независимости.'},
 {id:'navoi',name:'Театр имени Алишера Навои',kind:'Центр',lat:41.30922,lon:69.27151,osm:'way/31962395',wd:'Q3354568',note:'Театр оперы и балета.'},
 {id:'minor',name:'Мечеть Минор',kind:'Центр',lat:41.33549,lon:69.27524,osm:'relation/4827007',wd:'Q19899486',note:'Светлая мечеть у канала Анхор.'},
 {id:'japanese',name:'Японский сад',kind:'Парки',lat:41.33843,lon:69.28192,osm:'node/11081335412',wd:'',note:'Ландшафтный сад с водоёмом.'},
 {id:'park',name:'Национальный парк Узбекистана',kind:'Парки',lat:41.30144,lon:69.24167,osm:'way/32003705',wd:'',note:'Большой городской парк, бывший парк имени Навои.'},
 {id:'botanical',name:'Ботанический сад',kind:'Парки',lat:41.34452,lon:69.31530,osm:'relation/2529374',wd:'Q12820221',note:'Коллекция деревьев и растений.'},
 {id:'tower',name:'Ташкентская телебашня',kind:'Виды',lat:41.34559,lon:69.28475,osm:'way/325125766',wd:'Q868874',note:'Башня со смотровой площадкой.'}
]
// Места, которые есть на карте, для каждой прогулки из каталога. У канала нет одной точки.
const walkStops=[['chorsu','kukeldash','hazrati'],['park'],['hotel','timursq'],['botanical'],[],['hazrati','chorsu']]
const ME='me', MAX_POINTS=11
const place=id=>places.find(p=>p.id===id)
function addStops(list,ids){
 const out=list.slice()
 for(const id of ids)if(!out.includes(id)&&out.length<MAX_POINTS)out.push(id)
 return out
}
function setStart(list,id){
 if(list.includes(id))return [id,...list.filter(x=>x!==id)]
 return [id,...list.slice(1)]
}
function setFinish(list,id){
 if(!list.length)return [ME,id]
 if(list.length===1)return list[0]===id?list:[list[0],id]
 if(list.includes(id))return [...list.filter(x=>x!==id),id]
 return [...list.slice(0,-1),id]
}
function moveStop(list,index,step){
 if(list[index]===ME||list[index+step]===ME)return list
 return reorder(list,index,step)
}
function normalizeRoute(value){
 const ok=value&&(value.mode==='walk'||value.mode==='drive')&&Array.isArray(value.stops)&&value.stops.length<=MAX_POINTS&&value.stops.every((id,i)=>(id===ME&&i===0)||place(id))&&new Set(value.stops).size===value.stops.length
 return ok?{mode:value.mode,stops:value.stops.slice()}:null
}
function km(a,b){
 const rad=Math.PI/180, dLat=(b.lat-a.lat)*rad, dLon=(b.lon-a.lon)*rad
 const h=Math.sin(dLat/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin(dLon/2)**2
 return 12742*Math.asin(Math.sqrt(h))
}
function straightKm(points){return points.reduce((sum,p,i)=>sum+(i&&p&&points[i-1]?km(points[i-1],p):0),0)}
// Старт и финиш остаются, середина переставляется по сумме расстояний ПО ПРЯМОЙ.
function orderByProximity(list,here){
 if(list.length<4)return list
 const at=id=>id===ME?here:place(id)
 const dist=(a,b)=>at(a)&&at(b)?km(at(a),at(b)):0
 const last=list[list.length-1]
 let best=list.slice(1,-1), bestSum=Infinity
 const walk=(from,left,path,sum)=>{
  if(sum>=bestSum)return
  if(!left.length){const all=sum+dist(from,last);if(all<bestSum-1e-9){bestSum=all;best=path}return}
  for(const id of left)walk(id,left.filter(x=>x!==id),[...path,id],sum+dist(from,id))
 }
 walk(list[0],best,[],0)
 return [list[0],...best,last]
}
const latlon=p=>p.lat.toFixed(5)+','+p.lon.toFixed(5)
const lonlat=p=>p.lon.toFixed(5)+','+p.lat.toFixed(5)
// points: объекты с lat/lon; первый может быть null — тогда Google берёт местоположение устройства.
function googleUrl(points,mode){
 const q=new URLSearchParams({api:'1'})
 if(points[0])q.set('origin',latlon(points[0]))
 q.set('destination',latlon(points[points.length-1]))
 if(points.length>2)q.set('waypoints',points.slice(1,-1).map(latlon).join('|'))
 q.set('travelmode',mode==='walk'?'walking':'driving')
 return 'https://www.google.com/maps/dir/?'+q
}
// В мобильном браузере Google принимает не больше трёх промежуточных точек: делим по пять.
function parts(points,size=5){
 const out=[]
 for(let i=0;i<points.length-1;i+=size-1)out.push(points.slice(i,i+size))
 return out
}
function yandexUrl(points,mode){
 if(points.length<2||!points.every(Boolean))return null
 return 'https://yandex.ru/maps/?rtext='+points.map(latlon).join('~')+'&rtt='+(mode==='walk'?'pd':'auto')
}
function dgisUrl(from,to,mode){
 return 'dgis://2gis.ru/routeSearch/rsType/'+(mode==='walk'?'pedestrian':'car')+(from?'/from/'+lonlat(from):'')+'/to/'+lonlat(to)
}
function osrmUrl(points,mode){
 const profile=mode==='walk'?'routed-foot/route/v1/foot/':'routed-car/route/v1/driving/'
 return 'https://routing.openstreetmap.de/'+profile+points.map(lonlat).join(';')+'?overview=full&geometries=geojson&steps=true'
}
function parseRoute(data,legs){
 const route=data&&data.code==='Ok'&&data.routes&&data.routes[0]
 const line=route&&route.geometry&&route.geometry.coordinates
 if(!line||line.length<2||!Number.isFinite(route.distance)||!Number.isFinite(route.duration)||!Array.isArray(route.legs)||route.legs.length!==legs||!line.every(c=>Array.isArray(c)&&Number.isFinite(c[0])&&Number.isFinite(c[1])))throw Error('Неожиданный ответ сервиса маршрутов')
 const snap=Math.max(0,...(data.waypoints||[]).map(w=>Number(w.distance)||0))
 return {distance:route.distance,duration:route.duration,snap,line:line.map(c=>({lat:c[1],lon:c[0]})),legs:route.legs}
}
const turns={left:'Поверните налево',right:'Поверните направо','slight left':'Держитесь левее','slight right':'Держитесь правее','sharp left':'Резко налево','sharp right':'Резко направо',straight:'Продолжайте прямо',uturn:'Развернитесь'}
function stepText(step){
 const type=step.maneuver&&step.maneuver.type, mod=step.maneuver&&step.maneuver.modifier
 let text=turns[mod]||'Продолжайте путь'
 if(type==='depart')text='Начните путь'
 else if(type==='arrive')text='Вы у точки'
 else if(type==='roundabout'||type==='rotary')text='Круговое движение'+(step.maneuver.exit?', съезд '+step.maneuver.exit:'')
 else if(type==='exit roundabout'||type==='exit rotary')text='Съезжайте с кольца'
 return text+(step.name?' — '+step.name:'')
}
const length=m=>m<950?Math.round(m/10)*10+' м':(m/1000).toFixed(1).replace('.',',')+' км'
const span=sec=>{const m=Math.max(1,Math.round(sec/60));return m<60?m+' мин':Math.floor(m/60)+' ч '+m%60+' мин'}
// Web Mercator в долях мира.
const project=p=>{const s=Math.sin(p.lat*Math.PI/180);return {x:(p.lon+180)/360,y:.5-Math.log((1+s)/(1-s))/(4*Math.PI)}}
function choose(theme,max){return routes.filter(r=>(!theme||r[1]===theme)&&(!max||r[2]<=max))}
function reorder(list,index,step){
 const to=index+step
 if(index<0||index>=list.length||to<0||to>=list.length)return list
 const updated=list.slice()
 ;[updated[index],updated[to]]=[updated[to],updated[index]]
 return updated
}
function total(list){return list.reduce((sum,i)=>sum+routes[i][2],0)}
if(typeof module!=='undefined')module.exports={routes,choose,reorder,total,places,walkStops,ME,MAX_POINTS,addStops,setStart,setFinish,moveStop,normalizeRoute,km,straightKm,orderByProximity,googleUrl,parts,yandexUrl,dgisUrl,osrmUrl,parseRoute,stepText,length,span,project}
else init()
function photo(i){
 const images=[
  ['imam','Купол мечети Хаст-Имам вечером'],
  ['park','Дорожка к озеру в парке'],
  ['square','Площадь Амира Темура и гостиница «Узбекистан»'],
  ['garden','Вход в Ботанический сад Ташкента'],
  ['anhor','Канал Анхор'],
  ['chorsu','Торговые ряды базара Чорсу']
 ]
 const [file,alt]=images[i]
 const detail=i===5?'<img src="samsa.webp" alt="Самса на Чорсу">':''
 return '<div class="photo"><img src="'+file+'.webp" alt="'+alt+'">'+detail+'</div>'
}
function init(){
 const $=id=>document.getElementById(id)
 let theme='',list=[]
 const key='explorer.day.v1'
 let writable=false
 try{
  const raw=localStorage.getItem(key)
  if(raw!==null){
   try{const saved=JSON.parse(raw);if(!Array.isArray(saved)||!saved.every(i=>Number.isInteger(i)&&routes[i]))throw Error('Маршрут');list=[...new Set(saved)]}
   catch{
    const backup=key+'.backup.'+Date.now()
    localStorage.setItem(backup,raw)
    const message='Повреждённые данные сохранены отдельно в '+backup
    $('plan').querySelector('.hint').textContent=message
   }
  }
  writable=true
 }catch{
  const message='Запись отключена. Изменения останутся в этой вкладке.'
  $('plan').querySelector('.hint').textContent=message
 }
 const themes=['','История','Природа','Архитектура']
 const render=()=>{
  $('topics').innerHTML=themes.map(t=>'<button aria-pressed="'+(theme===t)+'" data-theme="'+t+'">'+(t||'Все')+'</button>').join('')
  $('routes').innerHTML=choose(theme,Number($('duration').value)).map(r=>{
   const i=routes.indexOf(r), selected=list.includes(i)
   return '<article>'+photo(i)+'<div class="content"><small>'+r[1]+' · '+r[2]+' мин</small><h3>'+r[0]+'</h3><p>'+r[3]+'</p><button class="add '+(selected?'selected':'')+'" data-id="'+i+'" aria-pressed="'+selected+'">'+(selected?'✓ В маршруте':'＋ Добавить')+'</button>'+(walkStops[i].length?'<button class="tomap" data-walk="'+i+'">Точки на карту</button>':'')+'</div></article>'
  }).join('')||'<p>Для этих условий нет прогулок. Измените тему или время.</p>'
  for(const btn of $('routes').querySelectorAll('button'))btn.setAttribute('aria-label',btn.textContent+' · '+routes[btn.dataset.id||btn.dataset.walk][0])
  $('daymap').hidden=!list.some(i=>walkStops[i].length)
  $('jump').textContent='Мой день · '+list.length
  $('summary').textContent=list.length?list.length+' · '+total(list)+' мин':'Добавьте прогулку из списка.'
  $('order').innerHTML=list.map((i,n)=>'<li><strong>'+routes[i][0]+'</strong><span>'+routes[i][2]+' мин</span><div class="actions">'+[-1,1,0].map((step,j)=>'<button data-step="'+step+'" data-id="'+i+'" aria-label="'+['Выше','Ниже','Убрать'][j]+' '+routes[i][0]+'" '+(step&& !routes[list[n+step]]?'disabled':'')+'>'+['↑','↓','×'][j]+'</button>').join('')+'</div></li>').join('')
 }
 $('topics').onclick=e=>{const b=e.target.closest('button');if(!b)return;theme=b.dataset.theme;render();$('topics').querySelector('[aria-pressed=true]').focus()}
 $('duration').onchange=render
 function update(e){
  const b=e.target.closest('button');if(!b)return
  if(b.dataset.walk!==undefined){planner.add(walkStops[b.dataset.walk]);return}
  const id=Number(b.dataset.id),step=Number(b.dataset.step)
  if(step)list=reorder(list,list.indexOf(id),step)
  else list=list.includes(id)?list.filter(i=>i!==id):[...list,id]
  try{if(!writable)throw Error('Запись отключена');localStorage.setItem(key,JSON.stringify(list))}catch{$('plan').querySelector('.hint').textContent='Сохранение недоступно. Маршрут действует до закрытия страницы.'}
  render()
  const target=(step&&e.currentTarget.querySelector('[data-id="'+id+'"][data-step="'+step+'"]:not(:disabled)'))||e.currentTarget.querySelector('[data-id="'+id+'"]:not(:disabled)')||$('jump')
  target.focus({preventScroll:true})
 }
 $('routes').onclick=update;$('order').onclick=update
 const planner=initPlanner()
 $('daymap').onclick=()=>planner.add(list.flatMap(i=>walkStops[i]))
 render()
 initGuide(planner)
}
function initPlanner(){
 const $=id=>document.getElementById(id)
 const key='explorer.route.v1'
 let state={mode:'walk',stops:[]}, writable=false, storageNote=''
 try{
  const raw=localStorage.getItem(key)
  if(raw!==null){
   let saved=null
   try{saved=normalizeRoute(JSON.parse(raw))}catch{}
   if(saved)state=saved
   else{localStorage.setItem(key+'.backup.'+Date.now(),raw);storageNote='Повреждённый маршрут сохранён отдельной копией.'}
  }
  writable=true
 }catch{storageNote='Сохранение недоступно. Маршрут действует до закрытия страницы.'}
 let here=null, built=null, picked=null, message='', busy=false, seq=0, abort=null, lastRequest=0
 const at=id=>id===ME?here:place(id)
 const nameOf=id=>id===ME?'Моё местоположение':place(id).name
 const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
 const link=(url,text)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+text+'</a>'

 // ---- карта ----
 const box=$('map'), tileLayer=$('tiles'), svg=$('lines'), pins=$('pins')
 // Тайлы OpenStreetMap требуют Referer, поэтому при открытии файлом остаётся схема.
 const tilesAllowed=/^https?:$/.test(location.protocol)
 let zoom=12, center=project({lat:41.3215,lon:69.267}), tileOk=0, tileBad=0
 const tiles=new Map()
 const size=()=>256*2**zoom
 const screen=p=>{const w=project(p);return {x:(w.x-center.x)*size()+box.clientWidth/2,y:(w.y-center.y)*size()+box.clientHeight/2}}
 function drawTiles(){
  const on=tilesAllowed&&navigator.onLine!==false
  const need=new Set()
  if(on){
   const s=size(), left=center.x*s-box.clientWidth/2, top=center.y*s-box.clientHeight/2
   for(let x=Math.floor(left/256);x*256<left+box.clientWidth;x++)for(let y=Math.floor(top/256);y*256<top+box.clientHeight;y++){
    const id=zoom+'/'+x+'/'+y;need.add(id)
    let img=tiles.get(id)
    if(!img){
     img=new Image();img.alt='';img.draggable=false
     img.onload=()=>{tileOk++;mapNote()}
     img.onerror=()=>{tileBad++;img.style.visibility='hidden';mapNote()}
     img.src='https://tile.openstreetmap.org/'+id+'.png'
     tiles.set(id,img);tileLayer.append(img)
    }
    img.style.transform='translate('+Math.round(x*256-left)+'px,'+Math.round(y*256-top)+'px)'
   }
  }
  for(const [id,img] of tiles)if(!need.has(id)){img.remove();tiles.delete(id)}
 }
 function mapNote(){
  const schematic=!tilesAllowed||navigator.onLine===false||(tileBad>0&&!tileOk)
  box.classList.toggle('schematic',schematic)
  const why=!tilesAllowed?'Страница открыта файлом: ':navigator.onLine===false?'Нет сети: ':'Подложка не загрузилась: '
  $('mapnote').textContent=schematic?why+'показана схема по координатам, без улиц. Ссылки на карты требуют интернет.':''
 }
 function draw(){
  if(!box.clientWidth)return
  drawTiles()
  for(const pin of pins.children){const p=screen(at(pin.dataset.pin));pin.style.transform='translate('+p.x+'px,'+p.y+'px)'}
  const path=points=>points.map(p=>{const q=screen(p);return q.x.toFixed(1)+','+q.y.toFixed(1)}).join(' ')
  const stops=state.stops.map(at).filter(Boolean)
  $('straight').setAttribute('points',built||stops.length<2?'':path(stops))
  $('street').setAttribute('points',built?path(built.line):'')
  $('casing').setAttribute('points',built?path(built.line):'')
  const perPixel=40075016.7*Math.cos(Math.atan(Math.sinh(Math.PI*(1-2*center.y))))/size()
  const meters=[50,100,200,500,1000,2000,5000,10000].filter(m=>m/perPixel<=110).pop()||50
  $('scale').style.width=meters/perPixel+'px';$('scale').textContent=length(meters)
 }
 function drawPins(){
  const ids=places.map(p=>p.id).concat(here?[ME]:[])
  pins.innerHTML=ids.map(id=>{
   const n=state.stops.indexOf(id), cls=['pin',n>=0?'on':'',picked===id?'picked':''].join(' ')
   return '<button type="button" class="'+cls+'" data-pin="'+id+'" aria-label="'+esc(nameOf(id))+(n>=0?', точка '+(n+1):'')+'" aria-pressed="'+(picked===id)+'" title="'+esc(nameOf(id))+'"><b>'+(n>=0?n+1:id===ME?'Я':'')+'</b><span>'+esc(nameOf(id))+'</span></button>'
  }).join('')
  draw()
 }
 function fit(ids){
  const points=(ids.length?ids:places.map(p=>p.id)).map(at).filter(Boolean).map(project)
  if(!points.length||!box.clientWidth)return
  const xs=points.map(p=>p.x), ys=points.map(p=>p.y)
  center={x:(Math.min(...xs)+Math.max(...xs))/2,y:(Math.min(...ys)+Math.max(...ys))/2}
  const need=Math.min((box.clientWidth-70)/(256*(Math.max(...xs)-Math.min(...xs)||1e-9)),(box.clientHeight-90)/(256*(Math.max(...ys)-Math.min(...ys)||1e-9)))
  zoom=Math.max(10,Math.min(points.length>1?17:15,Math.floor(Math.log2(Math.max(need,1)))))
  draw()
 }
 function zoomBy(step,x=box.clientWidth/2,y=box.clientHeight/2){
  const next=Math.max(10,Math.min(18,zoom+step));if(next===zoom)return
  const dx=x-box.clientWidth/2, dy=y-box.clientHeight/2, before=size()
  zoom=next
  center={x:center.x+dx/before-dx/size(),y:center.y+dy/before-dy/size()}
  draw()
 }
 const pan=(dx,dy)=>{center={x:center.x-dx/size(),y:center.y-dy/size()};draw()}
 const pointers=new Map();let pinch=0
 const spread=()=>{const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
 box.onpointerdown=e=>{if(e.target.closest('button,a'))return;box.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2)pinch=spread()}
 box.onpointermove=e=>{
  const prev=pointers.get(e.pointerId);if(!prev)return
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(pointers.size===1)pan(e.clientX-prev.x,e.clientY-prev.y)
  else if(pinch){const now=spread();if(now>pinch*1.4){zoomBy(1);pinch=now}else if(now<pinch/1.4){zoomBy(-1);pinch=now}}
 }
 box.onpointerup=box.onpointercancel=e=>{pointers.delete(e.pointerId);pinch=0}
 box.ondblclick=e=>{if(e.target.closest('button,a'))return;const r=box.getBoundingClientRect();zoomBy(1,e.clientX-r.left,e.clientY-r.top)}
 box.onkeydown=e=>{
  if(e.target!==box)return
  const moves={ArrowLeft:[80,0],ArrowRight:[-80,0],ArrowUp:[0,80],ArrowDown:[0,-80]}
  if(moves[e.key])pan(...moves[e.key]);else if(e.key==='+'||e.key==='=')zoomBy(1);else if(e.key==='-')zoomBy(-1);else return
  e.preventDefault()
 }
 $('zoomin').onclick=()=>zoomBy(1);$('zoomout').onclick=()=>zoomBy(-1);$('fit').onclick=()=>fit(state.stops)
 pins.onclick=e=>{const b=e.target.closest('button');if(!b)return;picked=b.dataset.pin;render();pins.querySelector('[data-pin="'+picked+'"]').focus({preventScroll:true})}

 // ---- маршрут ----
 function invalidate(){seq++;if(abort)abort.abort();abort=null;busy=false;built=null}
 function change(stops,mode=state.mode,note=''){
  invalidate();state={mode,stops};message=note
  try{if(!writable)throw Error('Запись отключена');localStorage.setItem(key,JSON.stringify(state))}catch{storageNote='Сохранение недоступно. Маршрут действует до закрытия страницы.'}
  render()
 }
 function add(ids){
  const next=addStops(state.stops,ids)
  const skipped=ids.filter(id=>!next.includes(id)).length
  change(next,state.mode,skipped?'В маршруте не больше '+MAX_POINTS+' точек, часть мест не добавлена.':next.length===state.stops.length?'Эти места уже в маршруте.':'')
  fit(state.stops)
  $('planner').scrollIntoView({block:'start'})
  $('planner-title').focus({preventScroll:true})
 }
 function locate(){
  if(!navigator.geolocation){message='Браузер не умеет определять местоположение.';render();return}
  message='Ждём разрешения браузера…';render()
  navigator.geolocation.getCurrentPosition(pos=>{
   invalidate();here={lat:pos.coords.latitude,lon:pos.coords.longitude}
   message='Местоположение определено. Оно не сохраняется.';render();fit(state.stops)
  },()=>{message='Местоположение не получено. Выберите точку старта из списка или откройте Google Maps.';render()},{timeout:10000,maximumAge:60000})
 }
 async function build(){
  const points=state.stops.map(at)
  if(points.length<2||!points.every(Boolean)||busy)return
  const wait=1100-(Date.now()-lastRequest)
  const mine=++seq, mode=state.mode
  busy=true;built=null;message='Строим маршрут по улицам…';render()
  if(wait>0)await new Promise(r=>setTimeout(r,wait))
  if(mine!==seq)return
  lastRequest=Date.now()
  const control=abort=new AbortController()
  const timer=setTimeout(()=>control.abort(),12000)
  try{
   const response=await fetch(osrmUrl(points,mode),{signal:control.signal})
   if(!response.ok)throw Error('HTTP '+response.status)
   const result=parseRoute(await response.json(),points.length-1)
   if(mine!==seq)return
   built=result;message=''
  }catch{
   if(mine!==seq)return
   message='Маршрут по улицам не построен: сервис недоступен или нет сети. Пунктир — только порядок точек. Попробуйте позже или откройте внешнюю карту.'
  }finally{clearTimeout(timer)}
  busy=false;render()
  if(built)fit(state.stops)
 }

 // ---- интерфейс ----
 function options(current,withMe){
  return '<option value="">Выберите место</option>'+(withMe?'<option value="me"'+(current===ME?' selected':'')+'>Моё местоположение</option>':'')+places.map(p=>'<option value="'+p.id+'"'+(current===p.id?' selected':'')+'>'+esc(p.name)+'</option>').join('')
 }
 function externalLinks(){
  const stops=state.stops
  if(!stops.length)return '<p class="hint">Добавьте место — появятся ссылки на навигацию.</p>'
  const ids=stops.length===1?(stops[0]===ME?null:[ME,stops[0]]):stops
  if(!ids)return '<p class="hint">Выберите, куда ехать или идти.</p>'
  const points=ids.map(at), google=points.map((p,i)=>ids[i]===ME?null:p), mode=state.mode
  let html='<h3>Открыть навигацию</h3><div class="ext">'+link(googleUrl(google,mode),'Google Maps')
  const yandex=yandexUrl(points,mode)
  if(yandex)html+=link(yandex,'Яндекс Карты')
  html+='</div>'
  if(points.length>5)html+='<p class="hint">В мобильном браузере Google берёт не более трёх промежуточных точек. Откройте по частям:</p><div class="ext parts">'+parts(google).map((part,i)=>link(googleUrl(part,mode),'Часть '+(i+1))).join('')+'</div>'
  const legs=ids.slice(1).map((id,i)=>link(dgisUrl(ids[i]===ME?null:at(ids[i]),at(id),mode),'2ГИС: '+esc(nameOf(ids[i]))+' → '+esc(nameOf(id))))
  html+='<details><summary>2ГИС (приложение, ссылки не проверены)</summary><p class="hint">Открытие этих ссылок на телефоне не проверялось. Нужно установленное приложение 2ГИС. По одному участку, без промежуточных точек.</p><div class="legs">'+legs.join('')+'</div></details>'
  if(!yandex)html+='<p class="hint">Ссылка на Яндекс Карты появится после «Определить меня».</p>'
  return html
 }
 function result(){
  const stops=state.stops, points=stops.map(at)
  if(stops.length<2)return '<p class="hint">Для линии на карте нужны минимум две точки.</p>'
  if(built){
   let html='<p class="total"><strong>'+length(built.distance)+' · '+span(built.duration)+'</strong> '+(state.mode==='walk'?'пешком, без остановок':'на машине, без пробок и парковки')+'</p>'
   if(built.snap>60)html+='<p class="hint">Линия начинается или заканчивается на ближайшей дороге: до '+length(built.snap)+' от метки.</p>'
   html+='<details><summary>Шаги по участкам</summary>'+built.legs.map((leg,i)=>'<h4>'+esc(nameOf(stops[i]))+' → '+esc(nameOf(stops[i+1]))+' · '+length(leg.distance)+' · '+span(leg.duration)+'</h4><ol class="turns">'+(leg.steps||[]).map(step=>'<li>'+esc(stepText(step))+(step.distance?' <span>'+length(step.distance)+'</span>':'')+'</li>').join('')+'</ol>').join('')+'</details>'
   return html
  }
  if(!points.every(Boolean))return '<p class="hint">Чтобы показать путь от вас на этой странице, нажмите «Определить меня». Google Maps определит старт сам.</p>'
  return '<p class="total"><strong>≈ '+length(straightKm(points)*1000)+' по прямой</strong></p><p class="hint">Пунктир показывает порядок точек. Это не путь по улицам.</p>'
 }
 function render(){
  const stops=state.stops
  for(const b of $('modes').querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.mode===state.mode)
  $('from').innerHTML=options(stops[0],true)
  $('to').innerHTML=options(stops.length>1?stops[stops.length-1]:'',false)
  $('locate').hidden=!(stops[0]===ME&&!here)
  $('stops').innerHTML=stops.map((id,n)=>{
   const role=n===0?'Старт':n===stops.length-1?'Финиш':'Остановка'
   const button=(act,label,text,off)=>'<button type="button" data-act="'+act+'" data-id="'+id+'" aria-label="'+label+': '+esc(nameOf(id))+'"'+(off?' disabled':'')+'>'+text+'</button>'
   return '<li><i>'+(n+1)+'</i><div><small>'+role+'</small><strong>'+esc(nameOf(id))+'</strong></div><div class="stop-actions">'+button('up','Раньше','↑',moveStop(stops,n,-1)===stops)+button('down','Позже','↓',moveStop(stops,n,1)===stops)+button('remove','Убрать из маршрута','×')+'</div></li>'
  }).join('')
  $('empty-route').hidden=stops.length>0
  $('reverse').disabled=stops.length<2||stops[0]===ME
  $('optimize').disabled=stops.length<4
  $('clear').disabled=!stops.length
  $('build').disabled=busy||stops.length<2||!stops.map(at).every(Boolean)
  $('build').textContent=busy?'Строим…':built?'Построить заново':'Построить по улицам'
  $('route-status').textContent=[message,storageNote].filter(Boolean).join(' ')
  $('result').innerHTML=result()
  $('external').innerHTML=externalLinks()
  $('legend').textContent=built?'Сплошная линия — маршрут по данным OpenStreetMap ('+(state.mode==='walk'?'пешком':'на машине')+').':stops.length>1?'Пунктир — прямые между точками, не маршрут.':'Нажмите метку на карте или выберите место ниже.'
  const p=picked&&picked!==ME&&place(picked)
  $('picked').hidden=!p
  $('picked').innerHTML=p?'<div><strong>'+esc(p.name)+'</strong><p>'+esc(p.note)+'</p></div><div class="pick-actions"><button type="button" data-pick="from">Отсюда</button><button type="button" data-pick="to">Сюда</button><button type="button" data-pick="toggle">'+(stops.includes(p.id)?'Убрать':'Добавить')+'</button><button type="button" data-pick="story">История</button></div>':''
  $('places').innerHTML=places.map(p=>{
   const on=stops.includes(p.id)
   return '<li><small>'+p.kind+'</small><h4>'+esc(p.name)+'</h4><p>'+esc(p.note)+'</p><div class="place-actions"><button type="button" class="'+(on?'selected':'')+'" data-place="'+p.id+'" aria-pressed="'+on+'" aria-label="'+(on?'Убрать из маршрута':'В маршрут')+': '+esc(p.name)+'">'+(on?'✓ В маршруте':'＋ В маршрут')+'</button><button type="button" data-show="'+p.id+'" aria-label="Показать на карте: '+esc(p.name)+'">На карте</button><button type="button" data-story="'+p.id+'" aria-label="История: '+esc(p.name)+'">История</button>'+link('https://www.openstreetmap.org/'+p.osm,'OSM')+'</div></li>'
  }).join('')
  drawPins()
 }
 const toggle=id=>{
  if(state.stops.includes(id))change(state.stops.filter(x=>x!==id))
  else if(state.stops.length>=MAX_POINTS)change(state.stops,state.mode,'В маршруте не больше '+MAX_POINTS+' точек.')
  else change([...state.stops,id])
 }
 $('modes').onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.mode!==state.mode)change(state.stops,b.dataset.mode)}
 const setEnd=(set,value)=>{
  if(!value){render();return}
  const next=set(state.stops,value)
  if(next.length>MAX_POINTS){change(state.stops,state.mode,'В маршруте не больше '+MAX_POINTS+' точек.');return}
  change(next);fit(state.stops)
 }
 $('from').onchange=e=>setEnd(setStart,e.target.value)
 $('to').onchange=e=>setEnd(setFinish,e.target.value)
 $('locate').onclick=locate
 $('build').onclick=build
 $('example').onclick=()=>{change(walkStops[0].slice(),'walk');fit(state.stops);$('build').focus({preventScroll:true})}
 $('reverse').onclick=()=>change(state.stops.slice().reverse())
 $('optimize').onclick=()=>{
  const next=orderByProximity(state.stops,here), same=next.join()===state.stops.join()
  change(next,state.mode,same?'Порядок уже самый короткий по прямой.':'Остановки переставлены по расстоянию по прямой. Старт и финиш на месте.')
 }
 $('clear').onclick=()=>change([],state.mode,'Маршрут очищен.')
 $('stops').onclick=e=>{
  const b=e.target.closest('button');if(!b)return
  const id=b.dataset.id, act=b.dataset.act, i=state.stops.indexOf(id)
  change(act==='remove'?state.stops.filter(x=>x!==id):moveStop(state.stops,i,act==='up'?-1:1))
  const target=$('stops').querySelector('[data-id="'+id+'"][data-act="'+act+'"]:not(:disabled)')||$('stops').querySelector('[data-id="'+id+'"]:not(:disabled)')||$('to')
  target.focus({preventScroll:true})
 }
 $('picked').onclick=e=>{
  const b=e.target.closest('button');if(!b)return
  const act=b.dataset.pick
  if(act==='story'){openStory(picked);return}
  if(act==='toggle')toggle(picked);else setEnd(act==='from'?setStart:setFinish,picked)
  $('picked').querySelector('[data-pick="'+act+'"]').focus({preventScroll:true})
 }
 $('places').onclick=e=>{
  const b=e.target.closest('button');if(!b)return
  if(b.dataset.story)openStory(b.dataset.story)
  else if(b.dataset.show)show(b.dataset.show)
  else{
   const id=b.dataset.place;toggle(id)
   $('places').querySelector('[data-place="'+id+'"]').focus({preventScroll:true})
  }
 }
 function show(id){
  picked=id;center=project(place(id));zoom=16;render()
  box.scrollIntoView({block:'center'});pins.querySelector('[data-pin="'+id+'"]').focus({preventScroll:true})
 }
 addEventListener('online',()=>{tileOk=tileBad=0;for(const img of tiles.values())img.remove();tiles.clear();mapNote();draw()})
 addEventListener('offline',()=>{mapNote();draw()})
 let fitted=false
 new ResizeObserver(()=>{if(!box.clientWidth)return;if(fitted)draw();else{fitted=true;fit(state.stops)}}).observe(box)
 render();mapNote()
 return {add,show}
}
