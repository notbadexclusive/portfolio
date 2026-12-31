'use strict'
// Разделы «История мест» и «Где купить продукты»: только отображение данных из history.js и markets.js.
const safe=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
const outer=(url,text,label)=>'<a href="'+safe(url)+'" target="_blank" rel="noopener noreferrer"'+(label?' aria-label="'+safe(label)+'"':'')+'>'+text+'</a>'
const ruDate=iso=>iso?iso.split('-').reverse().join('.'):''
function sourceList(ids,all){
 return '<ul class="sources">'+[...new Set(ids)].map(id=>{
  const s=all[id]
  const dates=[s.published?'опубликовано '+ruDate(s.published):'дата публикации не указана',s.updated&&s.updated!==s.published?'обновлено '+ruDate(s.updated):'',(s.via?s.via+' ':'открыто ')+ruDate(s.checked)].filter(Boolean).join(', ')
  return '<li>'+outer(s.url,safe(s.title))+' <span>'+safe(s.publisher)+' · '+safe(dates)+'</span></li>'
 }).join('')+'</ul>'
}
function openStory(id){
 const item=document.getElementById('story-'+id)
 if(!item)return
 const details=item.querySelector('details')
 details.open=true
 item.scrollIntoView({block:'start'})
 details.querySelector('summary').focus({preventScroll:true})
}
function storyHtml(p){
 const h=HISTORY[p.id]
 return '<li id="story-'+p.id+'"><small>'+safe(h.era)+'</small><h3>'+safe(p.name)+'</h3><p>'+safe(h.lead)+'</p>'+
  '<details><summary aria-label="Читать историю: '+safe(p.name)+'">Читать историю</summary>'+
  h.paragraphs.map(t=>'<p>'+safe(t)+'</p>').join('')+
  '<h4>Даты</h4><dl>'+h.dates.map(([when,what])=>'<div><dt>'+safe(when)+'</dt><dd>'+safe(what)+'</dd></div>').join('')+'</dl>'+
  '<h4>Присмотритесь</h4><ul class="look">'+h.details.map(t=>'<li>'+safe(t)+'</li>').join('')+'</ul>'+
  '<h4>Источники</h4>'+sourceList(h.sources,HISTORY_SOURCES)+'</details>'+
  '<button type="button" data-onmap="'+p.id+'" aria-label="Показать на карте: '+safe(p.name)+'">На карте</button></li>'
}
function marketHtml(m){
 const facts=(title,list,empty)=>'<h4>'+title+'</h4>'+(list.length?'<ul>'+list.map(f=>'<li>'+safe(f.text)+'</li>').join('')+'</ul>':'<p class="unknown">'+empty+'</p>')
 const spot={lat:m.point.lat,lon:m.point.lon}
 const ids=[...m.address.sources,...m.point.sources,...m.reach.sources,...m.strengths.flatMap(f=>f.sources),...m.cautions.flatMap(f=>f.sources),...m.parking.sources,...m.prices.flatMap(o=>o.sources),...(m.budget.basis?m.budget.basis.sources:[])]
 const links=m.point.confirmed
  ?outer(googleUrl([null,spot],'drive'),'Маршрут на машине','Маршрут на машине — '+m.name+', Google Maps')+outer(googleUrl([null,spot],'walk'),'Пешком','Пешком — '+m.name+', Google Maps')+outer('https://yandex.ru/maps/?pt='+m.point.lon+','+m.point.lat+'&z=17&l=map','Яндекс: точка','Яндекс: точка — '+m.name)
  :outer('https://www.openstreetmap.org/?mlat='+m.point.lat+'&mlon='+m.point.lon+'#map=16/'+m.point.lat+'/'+m.point.lon,'Примерное место (не подтверждено)','Примерное место (не подтверждено) — '+m.name)
 return '<li id="market-'+m.id+'"><small>'+safe(MARKET_TYPES[m.type])+'</small><h3>'+safe(m.name)+'</h3>'+
  '<dl class="summary"><div><dt>Где</dt><dd>'+safe(m.address.text)+'<br>'+safe(m.district)+'</dd></div>'+
  '<div><dt>Уровень цен</dt><dd class="'+(m.budget.tier==='unknown'?'unknown':'')+'">'+BUDGET_TIERS[m.budget.tier]+(m.budget.basis?' · '+safe(m.budget.basis.text)+', '+ruDate(m.budget.basis.date):'')+'</dd></div>'+
  '<div><dt>Парковка</dt><dd class="'+(m.parking.status==='unknown'?'unknown':'')+'">'+PARKING[m.parking.status]+(m.parking.date?' · '+ruDate(m.parking.date):'')+'<br><span>'+safe(m.parking.note)+'</span></dd></div></dl>'+
  '<h4>Как добраться</h4><p>'+safe(m.reach.text)+'</p><div class="ext">'+links+'</div>'+
  (place(m.id)?'<button type="button" data-route="'+m.id+'" aria-label="В маршрут на карте: '+safe(m.name)+'">В маршрут на карте</button>':'')+
  '<details><summary aria-label="Плюсы, что учесть, источники: '+safe(m.name)+'">Плюсы, что учесть, источники</summary>'+
  facts('Плюсы',m.strengths,'Подтверждённых пока нет.')+facts('Что учесть',m.cautions,'Подтверждённых замечаний не нашли — это не значит, что их нет.')+
  '<h4>Цены на этом рынке</h4>'+(m.prices.length?'<ul>'+m.prices.map(o=>'<li>'+safe(o.product)+': '+priceRange(o)+' '+safe(o.unit)+' · '+ruDate(o.period)+'</li>').join('')+'</ul>':'<p class="unknown">Сопоставимых свежих замеров нет.</p>')+
  '<h4>Источники</h4>'+sourceList(ids,MARKET_SOURCES)+'</details></li>'
}
function priceRange(o){
 const sum=n=>n.toLocaleString('ru-RU')
 return (o.approx?'около ':'')+(o.min===o.max?sum(o.min):sum(o.min)+'–'+sum(o.max))
}
function areaHtml(){
 const valid=AREA_PRICES.filter(priceValid).sort((a,b)=>a.min-b.min)
 if(!valid.length)return '<p class="unknown">Общих замеров по городу пока нет.</p>'
 return '<h3 id="area-title">Средняя корзина по районам · февраль 2026</h3><p>Это <strong>не цены конкретных рынков</strong>, а расчёт по средним ценам базаров района. С тех пор цены могли измениться.</p>'+
  '<table aria-labelledby="area-title"><thead><tr><th scope="col">Район</th><th scope="col">Сум на человека в месяц</th></tr></thead><tbody>'+valid.map(o=>'<tr><th scope="row">'+safe(o.area)+'</th><td>'+priceRange(o)+'</td></tr>').join('')+'</tbody></table>'+
  sourceList(valid.flatMap(o=>o.sources),MARKET_SOURCES)
}
const table=(label,head,rows)=>'<table aria-label="'+safe(label)+'"><thead><tr>'+head.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(([name,...cells])=>'<tr><th scope="row">'+safe(name)+'</th>'+cells.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
const sumRows=rows=>rows.map(([name,min,max])=>[name,priceRange({min,max})])
function estimateHtml(){
 const e=BASKET_ESTIMATE
 return '<h3>Расчётная оценка SKOKA · декабрь 2026</h3><p><strong>Это не замер цен на прилавках и не рейтинг рынков.</strong> Одна и та же корзина на девяти базарах: '+safe(e.items)+'. Без мяса и других продуктов.</p>'+
  table('Расчётная стоимость корзины по базарам, SKOKA, декабрь 2026',['Базар (по алфавиту)','Оценка за корзину, сум'],sumRows(e.rows))+
  '<p class="hint">Метод: средние статистические цены и назначенные базарам коэффициенты, а не одновременные наблюдения. Диапазоны пересекаются; в день покупки, с учётом дороги и количества, выгода может быть другой.</p>'+
  '<p class="hint">«Куйлюк» — название из самой модели: к старому дехканскому рынку или Food City мы его не относим. Кадышева (Авиасозлар) в расчёт не входит, места и цены для него нет.</p>'+
  '<p class="hint">Данные: '+outer('https://skoka.uz/gid/gde-deshevle','SKOKA')+', лицензия '+outer('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')+'. Изменено: перевод в таблицу и порядок по алфавиту.</p>'+
  sourceList(e.sources,MARKET_SOURCES)
}
function wholesaleHtml(){
 return '<h3>Фактический оптовый мониторинг · '+ruDate(WHOLESALE.date)+'</h3><p><strong>Это опт, а не розница.</strong> Сум за кг утром 29 декабря; с корзиной выше не сравнивайте. В рознице и в другой день цены могут быть иными.</p>'+
  WHOLESALE.markets.map(m=>'<h4>'+safe(m.name)+' · опт</h4>'+table('Оптовые цены, '+m.name,['Товар','Сум за кг'],sumRows(m.rows))).join('')+
  '<p class="hint">Цифры по публикации Frank.uz; первичное сообщение министерства не читали.</p>'+sourceList(WHOLESALE.sources,MARKET_SOURCES)
}
function shopHtml(s){
 const link=(id,text)=>outer(MARKET_SOURCES[id].url,safe(text),text+' — '+s.name)
 const list=items=>'<ul class="look">'+items.map(t=>'<li>'+safe(t)+'</li>').join('')+'</ul>'
 return '<li id="shop-'+s.id+'"><small>'+safe(s.kind)+'</small><h3>'+safe(s.name)+'</h3><div class="ext">'+s.links.map(([text,id])=>link(id,text)).join('')+'</div>'+
  '<h4>'+(s.branches.length>1?'Примеры адресов (не все и не обязательно ближайшие)':'Адрес')+'</h4><ul class="look">'+s.branches.map(b=>'<li>'+outer(MARKET_SOURCES[b.source].url,safe(b.address))+'<br><span>'+safe(b.note)+'</span></li>').join('')+'</ul>'+
  '<dl class="summary"><div><dt>Оплата</dt><dd>'+safe(s.payment)+'</dd></div><div><dt>Парковка</dt><dd>'+safe(s.parking)+'</dd></div></dl>'+
  '<h4>Плюсы</h4>'+list(s.pros)+'<h4>Минусы</h4>'+list(s.cons)+
  '<details><summary aria-label="Источники: '+safe(s.name)+'">Источники</summary>'+sourceList(s.sources,MARKET_SOURCES)+'</details></li>'
}
function initGuide(planner){
 const $=id=>document.getElementById(id)
 $('area-prices').innerHTML=areaHtml()
 $('basket-estimate').innerHTML=estimateHtml()
 $('wholesale').innerHTML=wholesaleHtml()
 $('shop-list').innerHTML=SUPERMARKETS.map(shopHtml).join('')
 $('stories').innerHTML=places.map(storyHtml).join('')
 $('stories').onclick=e=>{const b=e.target.closest('button');if(b)planner.show(b.dataset.onmap)}
 const options=(all,map)=>'<option value="">'+all+'</option>'+Object.entries(map).map(([value,text])=>'<option value="'+value+'">'+safe(text)+'</option>').join('')
 $('market-type').innerHTML=options('Все типы',MARKET_TYPES)
 $('market-tier').innerHTML=options('Любой',BUDGET_TIERS)
 const ranked=MARKETS.filter(m=>m.budget.tier!=='unknown').length
 $('tier-note').textContent=ranked?'Уровень цен присвоен '+ranked+' из '+MARKETS.length+' рынков — только по датированным замерам.':'Уровень цен пока не присвоен ни одному рынку: без сопоставимых замеров это была бы догадка.'
 $('market-list').innerHTML=MARKETS.map(marketHtml).join('')
 const apply=()=>{
  const found=filterMarkets(MARKETS,{type:$('market-type').value,tier:$('market-tier').value,query:$('market-query').value})
  for(const m of MARKETS)$('market-'+m.id).hidden=!found.includes(m)
  $('market-rows').innerHTML=found.map(m=>'<tr><th scope="row">'+safe(m.name)+'</th><td>'+safe(MARKET_TYPES[m.type])+'</td><td>'+safe(m.district)+'</td><td>'+BUDGET_TIERS[m.budget.tier]+'</td><td>'+PARKING[m.parking.status]+'</td></tr>').join('')
  $('market-count').textContent=found.length?'Показано рынков: '+found.length+' из '+MARKETS.length:'Ничего не найдено. Измените запрос или нажмите «Сбросить».'
 }
 $('market-filter').oninput=apply
 $('market-filter').onchange=apply
 $('market-filter').onsubmit=e=>e.preventDefault()
 // Событие reset приходит до очистки полей.
 $('market-filter').onreset=()=>setTimeout(apply)
 $('market-list').onclick=e=>{const b=e.target.closest('button');if(b)planner.add([b.dataset.route])}
 apply()
 const fromHash=()=>{if(location.hash.startsWith('#story-'))openStory(location.hash.slice(7))}
 addEventListener('hashchange',fromHash)
 fromHash()
}
