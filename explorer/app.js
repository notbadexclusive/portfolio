'use strict'
const routes=[
 ['Старый город','История',90,'Чорсу → медресе Кукельдаш → площадь Хаст-Имам'],
 ['Парки и фонтаны','Природа',60,'Парк Навои → набережная → парк у озера'],
 ['По следам модернизма','Архитектура',75,'Гостиница «Узбекистан» → площадь Амира Темура → сквер'],
 ['Зелёный день','Природа',120,'Ботанический сад → аллея деревьев → оранжереи'],
 ['Вдоль канала','Архитектура',45,'Анхор → мост у парка → набережная'],
 ['Старинные улочки','История',60,'Улица Заркайнар → квартал у Чорсу → старый базар']
]
function choose(theme,max){return routes.filter(r=>(!theme||r[1]===theme)&&(!max||r[2]<=max))}
function reorder(list,index,step){
 const to=index+step
 if(index<0||index>=list.length||to<0||to>=list.length)return list
 const updated=list.slice()
 ;[updated[index],updated[to]]=[updated[to],updated[index]]
 return updated
}
function total(list){return list.reduce((sum,i)=>sum+routes[i][2],0)}
if(typeof module!=='undefined')module.exports={routes,choose,reorder,total}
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
   return '<article>'+photo(i)+'<div class="content"><small>'+r[1]+' · '+r[2]+' мин</small><h3>'+r[0]+'</h3><p>'+r[3]+'</p><button class="add '+(selected?'selected':'')+'" data-id="'+i+'" aria-pressed="'+selected+'">'+(selected?'✓ В маршруте':'＋ Добавить')+'</button></div></article>'
  }).join('')||'<p>Для этих условий нет прогулок. Измените тему или время.</p>'
  for(const btn of $('routes').querySelectorAll('button'))btn.setAttribute('aria-label',btn.textContent+' · '+routes[btn.dataset.id][0])
  $('jump').textContent='Мой день · '+list.length
  $('summary').textContent=list.length?list.length+' · '+total(list)+' мин':'Добавьте прогулку из списка.'
  $('order').innerHTML=list.map((i,n)=>'<li><strong>'+routes[i][0]+'</strong><span>'+routes[i][2]+' мин</span><div class="actions">'+[-1,1,0].map((step,j)=>'<button data-step="'+step+'" data-id="'+i+'" aria-label="'+['Выше','Ниже','Убрать'][j]+' '+routes[i][0]+'" '+(step&& !routes[list[n+step]]?'disabled':'')+'>'+['↑','↓','×'][j]+'</button>').join('')+'</div></li>').join('')
 }
 $('topics').onclick=e=>{const b=e.target.closest('button');if(!b)return;theme=b.dataset.theme;render();$('topics').querySelector('[aria-pressed=true]').focus()}
 $('duration').onchange=render
 function update(e){
  const b=e.target.closest('button');if(!b)return
  const id=Number(b.dataset.id),step=Number(b.dataset.step)
  if(step)list=reorder(list,list.indexOf(id),step)
  else list=list.includes(id)?list.filter(i=>i!==id):[...list,id]
  try{if(!writable)throw Error('Запись отключена');localStorage.setItem(key,JSON.stringify(list))}catch{$('plan').querySelector('.hint').textContent='Сохранение недоступно. Маршрут действует до закрытия страницы.'}
  render()
  const target=(step&&e.currentTarget.querySelector('[data-id="'+id+'"][data-step="'+step+'"]:not(:disabled)'))||e.currentTarget.querySelector('[data-id="'+id+'"]:not(:disabled)')||$('jump')
  target.focus({preventScroll:true})
 }
 $('routes').onclick=update;$('order').onclick=update
 render()
}
