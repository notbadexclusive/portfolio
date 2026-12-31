const {test}=require('node:test')
const assert=require('node:assert/strict')
const {choose,total,reorder}=require('./app.js')
test('Тема и длительность',()=>assert.deepEqual(choose('История',60).map(r=>r[0]),['Старинные улочки']))
test('Порядок и границы',()=>{assert.deepEqual(reorder([1,2],1,-1),[2,1]);assert.deepEqual(reorder([1,2],0,-1),[1,2])})
test('Итоговое время',()=>{assert.equal(total([0,1]),150);assert.equal(total([]),0)})
const app=require('./app.js')
const at=id=>app.places.find(p=>p.id===id)
test('Места: уникальны, в пределах Ташкента, с источником',()=>{
 assert.equal(new Set(app.places.map(p=>p.id)).size,app.places.length)
 for(const p of app.places){assert.ok(p.lat>41.2&&p.lat<41.42&&p.lon>69.12&&p.lon<69.45,p.id);assert.match(p.osm,/^(node|way|relation)\/\d+$/)}
 assert.equal(app.walkStops.length,app.routes.length)
 assert.ok(app.walkStops.flat().every(at))
})
test('Старт, финиш и лимит точек',()=>{
 assert.deepEqual(app.setFinish([],'hotel'),['me','hotel'])
 assert.deepEqual(app.setFinish(['hotel'],'tower'),['hotel','tower'])
 assert.deepEqual(app.setFinish(['hotel','park','tower'],'park'),['hotel','tower','park'])
 assert.deepEqual(app.setFinish(['hotel','park'],'tower'),['hotel','tower'])
 assert.deepEqual(app.setStart(['hotel','park'],'tower'),['tower','park'])
 assert.deepEqual(app.setStart(['hotel','park'],'park'),['park','hotel'])
 assert.equal(app.addStops([],app.places.map(p=>p.id)).length,app.MAX_POINTS)
 const fromMe=['me','hotel','park']
 assert.equal(app.moveStop(fromMe,1,-1),fromMe)
 assert.deepEqual(app.moveStop(fromMe,1,1),['me','park','hotel'])
})
test('Сохранённый маршрут проверяется',()=>{
 assert.deepEqual(app.normalizeRoute({mode:'drive',stops:['me','hotel']}),{mode:'drive',stops:['me','hotel']})
 for(const bad of [null,{mode:'fly',stops:[]},{mode:'walk',stops:['nope']},{mode:'walk',stops:['hotel','me']},{mode:'walk',stops:['hotel','hotel']}])assert.equal(app.normalizeRoute(bad),null)
})
test('Расстояние по прямой и порядок',()=>{
 const d=app.km(at('chorsu'),at('hazrati'))
 assert.ok(d>1.2&&d<1.4,String(d))
 assert.deepEqual(app.orderByProximity(['chorsu','tower','kukeldash','botanical']),['chorsu','kukeldash','tower','botanical'])
})
test('Ссылка Google: режим, точки, старт от устройства',()=>{
 const points=['chorsu','kukeldash','hazrati'].map(at)
 const u=new URL(app.googleUrl(points,'walk'))
 assert.equal(u.origin+u.pathname,'https://www.google.com/maps/dir/')
 assert.deepEqual(Object.fromEntries(u.searchParams),{api:'1',origin:'41.32623,69.23686',destination:'41.33731,69.24008',waypoints:'41.32343,69.23601',travelmode:'walking'})
 const me=new URL(app.googleUrl([null,at('hotel')],'drive'))
 assert.equal(me.searchParams.has('origin'),false);assert.equal(me.searchParams.get('travelmode'),'driving')
})
test('Части для мобильного Google',()=>{
 assert.deepEqual(app.parts([1,2,3,4,5,6,7,8,9,10,11]),[[1,2,3,4,5],[5,6,7,8,9],[9,10,11]])
 assert.deepEqual(app.parts([1,2,3,4,5]),[[1,2,3,4,5]])
 assert.deepEqual(app.parts([1,2,3,4,5,6]),[[1,2,3,4,5],[5,6]])
})
test('Яндекс: широта, долгота; 2ГИС и OSRM: долгота, широта',()=>{
 const a=at('chorsu'),b=at('hazrati')
 assert.equal(app.yandexUrl([a,b],'walk'),'https://yandex.ru/maps/?rtext=41.32623,69.23686~41.33731,69.24008&rtt=pd')
 assert.equal(app.yandexUrl([null,b],'drive'),null)
 assert.equal(app.dgisUrl(a,b,'drive'),'dgis://2gis.ru/routeSearch/rsType/car/from/69.23686,41.32623/to/69.24008,41.33731')
 assert.equal(app.dgisUrl(null,b,'walk'),'dgis://2gis.ru/routeSearch/rsType/pedestrian/to/69.24008,41.33731')
 assert.ok(app.osrmUrl([a,b],'walk').startsWith('https://routing.openstreetmap.de/routed-foot/route/v1/foot/69.23686,41.32623;69.24008,41.33731?'))
 assert.ok(app.osrmUrl([a,b],'drive').includes('/routed-car/route/v1/driving/'))
})
test('Ответ сервиса маршрутов проверяется',()=>{
 const ok={code:'Ok',routes:[{distance:10,duration:5,legs:[{}],geometry:{coordinates:[[69,41],[69.1,41.1]]}}],waypoints:[{distance:3},{distance:90}]}
 assert.deepEqual(app.parseRoute(ok,1).line[0],{lat:41,lon:69})
 assert.equal(app.parseRoute(ok,1).snap,90)
 for(const bad of [{},{code:'NoRoute'},{...ok,routes:[{...ok.routes[0],geometry:{coordinates:[[69,41]]}}]}])assert.throws(()=>app.parseRoute(bad,1))
 assert.throws(()=>app.parseRoute(ok,2))
})
test('Подписи шагов и величин',()=>{
 assert.equal(app.stepText({maneuver:{type:'turn',modifier:'left'},name:'A'}),'Поверните налево — A')
 assert.equal(app.stepText({maneuver:{type:'roundabout',exit:2},name:''}),'Круговое движение, съезд 2')
 assert.equal(app.length(1696.8),'1,7 км');assert.equal(app.length(94),'90 м');assert.equal(app.span(1357),'23 мин');assert.equal(app.span(3900),'1 ч 5 мин')
})
const {HISTORY,HISTORY_SOURCES}=require('./history.js')
const shop=require('./markets.js')
const isoDate=/^\d{4}-\d{2}(-\d{2})?$/
const validSource=s=>{assert.match(s.url,/^https?:\/\//);assert.ok(s.title&&s.publisher);assert.match(s.checked,isoDate);if(s.published)assert.match(s.published,isoDate)}
test('История: есть у всех 15 мест, с датами и источниками',()=>{
 assert.deepEqual(Object.keys(HISTORY).sort(),app.places.map(p=>p.id).sort())
 for(const [id,h] of Object.entries(HISTORY)){
  assert.ok(h.era&&h.lead,id);assert.ok(h.paragraphs.length>=2&&h.paragraphs.join('').length>350,id)
  assert.ok(h.dates.length&&h.details.length&&h.sources.length,id)
  for(const key of h.sources)assert.ok(HISTORY_SOURCES[key],id+' '+key)
 }
 Object.values(HISTORY_SOURCES).forEach(validSource)
 const used=new Set(Object.values(HISTORY).flatMap(h=>h.sources))
 assert.deepEqual(Object.keys(HISTORY_SOURCES).filter(k=>!used.has(k)),[])
})
test('Рынки: схема, источники, ничего не угадано',()=>{
 assert.equal(new Set(shop.MARKETS.map(m=>m.id)).size,shop.MARKETS.length)
 Object.values(shop.MARKET_SOURCES).forEach(validSource)
 for(const m of shop.MARKETS){
  assert.ok(shop.MARKET_TYPES[m.type]&&shop.BUDGET_TIERS[m.budget.tier]&&shop.PARKING[m.parking.status],m.id)
  if(m.budget.tier!=='unknown')assert.ok(m.budget.basis&&m.budget.basis.date&&m.budget.basis.sources.length,m.id+': уровень цен без основания')
  if(m.parking.status!=='unknown')assert.ok(m.parking.date&&m.parking.sources.length,m.id+': парковка без источника')
  assert.ok(m.point.lat>41.15&&m.point.lat<41.45&&m.point.lon>69.1&&m.point.lon<69.45,m.id)
  for(const fact of [m.address,m.reach,...m.strengths,...m.cautions])assert.ok(fact.text&&fact.sources.length,m.id)
  const keys=[m.address,m.point,m.reach,m.parking,...m.strengths,...m.cautions].flatMap(f=>f.sources)
  for(const key of keys)assert.ok(shop.MARKET_SOURCES[key],m.id+' '+key)
  assert.ok(m.prices.every(o=>o.scope==='market'&&shop.priceValid(o)),m.id)
 }
 assert.ok(shop.AREA_PRICES.every(o=>o.scope!=='market'&&shop.priceValid(o)))
 const good=shop.AREA_PRICES[0]
 for(const bad of [{...good,period:''},{...good,sources:[]},{...good,min:0},{...good,max:good.min-1},{...good,unit:''},{...good,scope:'guess'}])assert.equal(shop.priceValid(bad),false)
})
test('Рынки: старый и новый Куйлюк различаются, маршрут только для подтверждённой точки',()=>{
 const old=shop.MARKETS.find(m=>m.id==='kuylyuk'),fresh=shop.MARKETS.find(m=>m.id==='foodcity')
 assert.equal(old.point.confirmed,false);assert.equal(fresh.point.confirmed,true)
 assert.ok(app.km(old.point,fresh.point)>2)
})
test('Рынки: поиск и фильтры',()=>{
 const ids=f=>shop.filterMarkets(shop.MARKETS,f).map(m=>m.id)
 assert.equal(ids({}).length,shop.MARKETS.length)
 assert.deepEqual(ids({query:'кадышева'}),['aviasozlar'])
 assert.deepEqual(ids({query:'  КУЙЛЮК  '}),['kuylyuk','foodcity'])
 assert.deepEqual(ids({type:'wholesale'}),['foodcity'])
 assert.deepEqual(ids({query:'юнусабад',type:'dehkan'}),['yunusabad'])
 assert.equal(ids({tier:'unknown'}).length,shop.MARKETS.length)
 assert.deepEqual(ids({tier:'low'}),[])
})
test('Оценка, опт и супермаркеты: раздельно, с источниками, без догадок',()=>{
 const {BASKET_ESTIMATE:e,WHOLESALE:w,SUPERMARKETS:s,MARKET_SOURCES:src}=shop
 assert.equal(e.rows.length,9);assert.equal(e.period,'2026-12')
 assert.deepEqual(e.rows.map(r=>r[0]),e.rows.map(r=>r[0]).sort((a,b)=>a.localeCompare(b,'ru')))
 assert.ok(!e.rows.some(r=>/Кадыш|Авиасоз|Food City/.test(r[0])))
 for(const [,min,max] of [...e.rows,...w.markets.flatMap(m=>m.rows)])assert.ok(min>0&&max>=min)
 assert.equal(w.date,'2026-12-29')
 assert.ok(shop.MARKETS.every(m=>m.budget.tier==='unknown'&&!m.prices.length))
 assert.equal(shop.MARKETS.find(m=>m.id==='chorsu').parking.status,'unknown')
 assert.deepEqual(s.map(x=>x.id),['korzinka','magnit','havas'])
 assert.equal(new Set(s[0].branches.map(b=>b.address)).size,3)
 for(const x of s){
  assert.ok(x.payment&&x.parking&&x.pros.length&&x.cons.length,x.id)
  for(const key of [...x.sources,...x.links.map(l=>l[1]),...x.branches.map(b=>b.source)])assert.ok(src[key],x.id+' '+key)
 }
 for(const key of [...e.sources,...w.sources])assert.ok(src[key],key)
})
