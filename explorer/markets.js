'use strict'
// Данные справочника «Где купить еду». Правила заполнения:
// - только факт с источником; чего не знаем — null, [] или 'unknown', без догадок;
// - budget.tier меняется с 'unknown' только вместе с budget.basis = {date, text, sources};
// - цена: {scope:'market'|'district'|'city', product, unit, min, max, period:'ГГГГ-ММ[-ДД]', sources:[...]};
//   цены по району или городу лежат только в AREA_PRICES и не переносятся на отдельный рынок;
// - point.confirmed:true только когда объект на карте однозначно тот самый (тогда есть ссылка на маршрут).
const MARKET_CHECKED='2026-12-31'
const MARKET_TYPES={dehkan:'Дехканский (продуктовый)',mixed:'Продукты и другие товары',wholesale:'Оптово-розничный комплекс'}
const BUDGET_TIERS={low:'Дешевле среднего',mid:'Средний уровень',high:'Дороже среднего',unknown:'Нет сопоставимых цен'}
const PARKING={free:'бесплатная',paid:'платная',unknown:'условия не подтверждены'}

const msrc=(publisher,title,url,published=null,via=null)=>({publisher,title,url,published,updated:null,checked:MARKET_CHECKED,via})
const osm=(ref,title)=>msrc('OpenStreetMap, ODbL',title,'https://www.openstreetmap.org/'+ref)
const DUET='прочитано помощником Duet (задание 08)'
const EXCERPT='по выписке для проекта от'
const MARKET_SOURCES={
 osmChorsu:osm('way/174498975','Объект «Chorsu bozor»'),
 osmAlay:osm('way/31961842','Объект «Oloy Bozori» и остановки рядом'),
 osmMirabad:osm('relation/2222436','Объект «Mirobod bozori» (Госпитальный)'),
 osmFarhad:osm('node/1765152786','Объект «Farhod bozori» и остановки рядом'),
 osmAvia:osm('way/458004203','Объект «Aviasozlar bozori» и остановки рядом'),
 osmFoodCity:osm('way/825133525','Объект «Food City bozori»'),
 osmParkent:osm('way/539582695','Объект «Parkent Bozori», ул. Паркент, 74'),
 osmYunusabad:osm('way/101154097','Объект «Yunusobod dehqon bozori»'),
 chorsuCity:msrc('Хокимият города Ташкента','Рынок «Чорсу»','https://tashkent.uz/ru/city/interesting-places/2','2024-07-04'),
 domeCity:msrc('Хокимият города Ташкента','Купол базара Чорсу','https://tashkent.uz/ru/city/interesting-places/103','2025-11-24'),
 uzum:msrc('Uzum Media','Рынки Ташкента','https://uzum.uz/media/rynki-tashkenta/','2024-08-28',DUET),
 came:msrc('CAME (поставщик парковочного оборудования)','Проект «Алайский базар», 2018','https://camerussia.com/projects/alajskij-bazar-tashkent/','2018-09'),
 belka:msrc('Travelbelka, путеводитель','Алайский базар','https://travelbelka.ru/ekskursii/mesta/alayskiy-bazar/','2026-10-07'),
 aviaSite:msrc('АО «Aviasozlar dehqon bozori»','Официальный сайт рынка','https://www.aviasozlar-bozori.uz/en/'),
 aviaContacts:msrc('АО «Aviasozlar dehqon bozori»','Адрес и контакты (узб.)','http://aviasozlar-bozori.uz/uz/contacts'),
 aviaNews:msrc('UzNews','Хокимият о работах возле рынка «Авиасозлар»','https://uznews.uz/ru/news/109729','2026-05-14'),
 aviaParking:msrc('Vaib.uz','Работы на месте будущей парковки у «Кадышева»','https://vaib.uz/2026/05/15/na-kadysheva-uzhe-vovsyu-delayut-parkovku-na-meste-snesyonnyh-ryadov-ostalsya-glavnyj-vopros-ona-budet-platnoj/','2026-05-15'),
 farhad2gis:msrc('2ГИС','Карточка «Фархадский рынок»','https://2gis.uz/tashkent/firm/70000001037485230',null,DUET),
 farhadRoad:msrc('Spot','«Зелёный коридор» возле Фархадского рынка','https://spot.uz/ru/2026/11/17/farhad-market-green','2026-11-17'),
 fairs:msrc('Zamon.uz со ссылкой на хокимият','Предновогодние ярмарки на 11 дехканских рынках','https://zamon.uz/ru/2026/12/28/dlya-novogodnego-stola-nedorogie-produkty-v-11-rynkah-tashkenta-otkrylis-yarmarki','2026-12-28'),
 sale:msrc('Газета.uz','35 рынков и торговых комплексов выставят на продажу','https://www.gazeta.uz/ru/2026/07/30/markets/','2026-07-30'),
 noClose:msrc('Газета.uz','Хоким: ни один из этих рынков не закроют','https://www.gazeta.uz/ru/2026/08/21/bazars/','2026-08-21'),
 kuylyukFire:msrc('Газета.uz','Работа рынка «Куйлюк» частично ограничена из-за пожарных нарушений','https://www.gazeta.uz/ru/2026/08/06/kuylyuk/','2026-08-06'),
 kuylyukStop:msrc('Газета.uz','Оптовый рынок «Куйлюк» закрывается на реконструкцию','https://www.gazeta.uz/ru/2024/01/05/qoyliq/','2024-01-05'),
 kuylyukEnd:msrc('Газета.uz','Оптовый рынок «Куйлюк» ликвидируется','https://www.gazeta.uz/ru/2024/03/14/qoyliq/','2024-03-14'),
 kuylyuk2gis:msrc('2ГИС','Поиск «Куйлюк рынок»','https://2gis.uz/tashkent/search/%D0%9A%D1%83%D0%B9%D0%BB%D1%8E%D0%BA%20%D1%80%D1%8B%D0%BD%D0%BE%D0%BA',null,DUET),
 foodName:msrc('Газета.uz','Food City под названием «Новый Куйлюкский дехканский рынок»','https://www.gazeta.uz/ru/2021/12/09/food-city/','2021-12-09'),
 foodParking:msrc('Podrobno.uz','Как выглядит новый рынок «Куйлюк»','https://podrobno.uz/cat/obchestvo/kak-vyglyadit-novyy-rynok-kuylyuk-tsentr-raspredeleniya-produktov-pitaniya-foodcity-foto/','2021-12-10'),
 foodAd:msrc('UzNews (рекламный материал)','Продавцы «Куйлюка» в Food City','https://uznews.uz/ru/news/70775','2024-01-08'),
 basket:msrc('Kursiv Uzbekistan по данным Open Data Tashkent','Средняя продуктовая корзина на базарах по районам, февраль 2026','https://uz.kursiv.media/2026-04-21/bazarnaya-ekonomika-v-kakom-rajone-tashkenta-samye-dorogie-rynki/','2026-04-21'),
 skoka:msrc('SKOKA, CC BY 4.0','Где дешевле: расчётная корзина, декабрь 2026','https://skoka.uz/gid/gde-deshevle',null,EXCERPT),
 skokaMethod:msrc('SKOKA','Метод расчёта цен','https://skoka.uz/o-cenah',null,EXCERPT),
 frank:msrc('Frank.uz со ссылкой на Минэкономфин','Оптовые цены в Ташкенте, 29 декабря','https://frank.uz/news/optovye-ceny-na-produkty-v-tashkente-pered-novym-godom-29-dekabrya','2026-12-29',EXCERPT),
 govMarkets:msrc('Gov.uz','Янги Куйлюк — это Food City; Чорсу — Eski juva','https://gov.uz/uz/imv/news/view/252318','2026-11-25',EXCERPT),
 korzinkaStores:msrc('Korzinka, официальный сайт','Поиск всех магазинов','https://www.korzinka.uz/ru/stores',null,EXCERPT),
 korzinkaCatalog:msrc('Korzinka, официальный сайт','Каталог акций','https://www.korzinka.uz/ru/catalog',null,EXCERPT),
 korzinkaApp:msrc('Korzinka, официальный сайт','Приложение и банковские карты','https://www.korzinka.uz/app/ru',null,EXCERPT),
 korzinkaYusuf:msrc('Яндекс Карты','Korzinka, ул. Юсуфа Хос Ходжиба, 1','https://yandex.uz/maps/org/korzinka_uz/196460743950/?lang=ru',null,EXCERPT),
 korzinkaRakat:msrc('Яндекс Карты','Korzinka, массив Ракат, 9','https://yandex.kz/maps/ru/org/korzinka/232010653453/?lang=ru',null,EXCERPT),
 korzinkaAitmatov:msrc('Яндекс Карты','Korzinka, ул. Чингиза Айтматова, 71А','https://yandex.kz/maps/ru/org/korzinka/174523499203/?lang=ru',null,EXCERPT),
 magnitChannel:msrc('MAGNIT, официальный канал','Филиал и режим работы','https://t.me/UZmagnit',null,EXCERPT),
 magnitPages:msrc('Golden Pages','MAGNIT, адрес 2А','https://www.goldenpages.uz/company/?Id=69627','2026-11-12',EXCERPT),
 magnitTop:msrc('Top.uz','MAGNIT, адрес 2, терминал','https://top.uz/company/magnit-supermarket-tojiboy-ota-ooo-supermarket',null,EXCERPT),
 havasSite:msrc('Havas, официальный сайт','Сеть магазинов','https://havasfood.uz/ru/',null,EXCERPT),
 havasNews:msrc('Havas, официальный сайт','Открытие дискаунтеров','https://havasfood.uz/ru/novosti/129-130-havas-diskaunterlari-ochilishi/',null,EXCERPT)
}

const fact=(text,...sources)=>({text,sources})
const noTier=()=>({tier:'unknown',basis:null})
const noParking=(note='Свежего подтверждения не нашли: смотрите знаки у въезда.',sources=[],date=null)=>({status:'unknown',note,sources,date})
const sale=fact('С июля 2026 года в списке на модернизацию с привлечением инвесторов. Хоким заявил, что рынки не закроют; сроки работ не названы.','sale','noClose')

const MARKETS=[
 {id:'chorsu',name:'Чорсу',aka:['Chorsu'],type:'mixed',budget:noTier(),district:'Шайхантахурский район',
  address:fact('проспект Навои, 48','uzum'),
  point:{lat:41.32623,lon:69.23686,confirmed:true,sources:['osmChorsu']},
  reach:fact('Метро «Чорсу».','domeCity'),
  strengths:[fact('Метро рядом с базаром.','domeCity'),fact('Широкий выбор: фрукты и овощи, специи, мясо и молочное, сухофрукты, орехи, а также ремесленные изделия.','chorsuCity')],
  cautions:[fact('Это и туристическая достопримечательность: закладывайте время на ряды и спрашивайте цену в нескольких местах.','chorsuCity')],
  parking:noParking('В общем поиске 2ГИС встречается платная парковка, но тариф и зона именно у Чорсу отдельно не подтверждены: смотрите табличку у въезда.'),prices:[]},
 {id:'alay',name:'Алайский (Олой)',aka:['Oloy','Алайский базар'],type:'mixed',budget:noTier(),district:'Юнусабадский район',
  address:fact('проспект Амира Темура, 40','came','belka'),
  point:{lat:41.31878,lon:69.28511,confirmed:true,sources:['osmAlay']},
  reach:fact('Рядом метро; есть остановки «Oloy bozori» на проспекте Амира Темура.','belka','osmAlay'),
  strengths:[fact('Центр города, удобно без машины.','belka'),fact('По описанию путеводителя, после реконструкции компактный; кроме продуктов есть сувениры.','belka')],
  cautions:[fact('На стоянке бывает не найти свободного места.','belka')],
  parking:{status:'paid',note:'Большая платная стоянка у рынка — по путеводителю; тариф и оператор не подтверждены.',sources:['belka','came'],date:'2026-10-07'},prices:[]},
 {id:'mirabad',name:'Мирабадский (Госпитальный)',aka:['Mirobod','Миробод','Госпитальный'],type:'dehkan',budget:noTier(),district:'Мирабадский район',
  address:fact('улица Мирабад, 43','uzum'),
  point:{lat:41.29105,lon:69.27501,confirmed:true,sources:['osmMirabad']},
  reach:fact('Остановки «Mirobod bozori» на улицах Мирабад и Нукус.','osmMirabad'),
  strengths:[fact('Торговые ряды под общим навесом.','uzum'),fact('В конце декабря 2026 года работала ярмарка со сниженными ценами (временная).','fairs')],
  cautions:[],parking:noParking(),prices:[]},
 {id:'farhad',name:'Фархадский',aka:['Farhod','Фарход'],type:'dehkan',budget:noTier(),district:'Учтепинский район',
  address:fact('Фархадская улица, 6а/6','farhad2gis'),
  point:{lat:41.28527,lon:69.18895,confirmed:true,sources:['osmFarhad']},
  reach:fact('Остановки «Farhod bozori» на улицах Фархад и Лутфий. На машине: с ноября 2026 года на улице Фархад действует «зелёный коридор» светофоров.','osmFarhad','farhadRoad'),
  strengths:[fact('В конце декабря 2026 года работала ярмарка со сниженными ценами (временная).','fairs')],
  cautions:[sale],parking:noParking(),prices:[]},
 {id:'aviasozlar',name:'Авиасозлар (Кадышева)',aka:['Кадышева','Кадышевский','Aviasozlar'],type:'dehkan',budget:noTier(),district:'Яшнабадский район',
  address:fact('улица Бешарик, 1','aviaContacts'),
  point:{lat:41.28659,lon:69.34617,confirmed:true,sources:['osmAvia']},
  reach:fact('Остановки «Aviasozlar bozori» на улицах Бешарик и Авиасозлар.','osmAvia'),
  strengths:[fact('Рынок заявляет услуги: прокат весов и тележек, камера хранения, туалеты, парковка.','aviaSite'),fact('Крупный: по данным самого рынка, больше 7 гектаров вместе с филиалами.','aviaSite')],
  cautions:[fact('В мае 2026 года власти убирали стихийные ряды возле рынка; сам рынок работал, торговцам предлагали места внутри.','aviaNews'),sale],
  parking:noParking('В мае 2026 года делали стоянку на месте стихийных рядов. Открыта ли она и платная ли, неизвестно.',['aviaParking','aviaNews','aviaSite'],'2026-05-15'),prices:[]},
 {id:'kuylyuk',name:'Куйлюк — дехканский, в городе',aka:['Qo‘yliq','Куйлюкский','старый Куйлюк'],type:'dehkan',budget:noTier(),district:'Бектемирский район',
  address:fact('Большая кольцевая дорога, блок Г (по 2ГИС, вход не подтверждён)','kuylyuk2gis'),
  point:{lat:41.2373,lon:69.3294,confirmed:false,sources:['kuylyuk2gis']},
  reach:fact('Район массива Куйлюк у Большой кольцевой. Точный вход и остановку уточните перед поездкой — готовый маршрут не даём.','kuylyuk2gis'),
  strengths:[fact('Дехканский рынок продолжает работать в городе: в конце декабря 2026 года на нём была ярмарка.','fairs')],
  cautions:[fact('Не путайте: в Food City переехала оптовая торговля (оптовый рынок остановлен в январе 2024), а не этот дехканский рынок.','kuylyukStop','kuylyukEnd','foodAd'),
   fact('5 августа 2026 года спасатели отключили электричество на части территории из-за пожарных нарушений и обещали вернуть после устранения. Сообщения о снятии ограничения мы не нашли.','kuylyukFire'),sale],
  parking:noParking(),prices:[]},
 {id:'foodcity',name:'Food City — «Новый Куйлюк»',aka:['Фуд сити','Янги Куйлюк','новый Куйлюк'],type:'wholesale',budget:noTier(),district:'Бектемирский район (по OSM; в 2021 году писали об Уртачирчикском районе)',
  address:fact('улица Мехнатабад, 82','foodAd'),
  point:{lat:41.20594,lon:69.32307,confirmed:true,sources:['osmFoodCity']},
  reach:fact('Юг города у кольцевой дороги, около 12 км по прямой от сквера Амира Темура; по карте рядом остановка «Food City SM».','osmFoodCity'),
  strengths:[fact('Есть и крупная, и мелкая торговля, холодильные склады и автостанция (из рекламного материала).','foodAd','foodName')],
  cautions:[fact('Далеко от центра; ради небольшой покупки поездка может не окупиться.','osmFoodCity')],
  parking:noParking('В 2021 году сообщали о стоянке на 3000 машин; платная ли она, не указано.',['foodParking'],'2021-12-10'),prices:[]},
 {id:'yunusabad',name:'Юнусабадский дехканский',aka:['Yunusobod','Юнусабад'],type:'dehkan',budget:noTier(),district:'Юнусабадский район',
  address:fact('Юнусабад, 3-й квартал','osmYunusabad'),
  point:{lat:41.36467,lon:69.29089,confirmed:true,sources:['osmYunusabad']},
  reach:fact('Остановки «Yunusobod dehqon bozori» на проспекте Амира Темура и улице Ахмада Дониша.','osmYunusabad'),
  strengths:[fact('В конце декабря 2026 года работала ярмарка со сниженными ценами (временная).','fairs')],
  cautions:[],parking:noParking(),prices:[]},
 {id:'parkent',name:'Паркентский',aka:['Parkent','Паркент'],type:'mixed',budget:noTier(),district:'восток города, улица Паркент',
  address:fact('улица Паркент, 74','uzum','osmParkent'),
  point:{lat:41.31463,lon:69.32286,confirmed:true,sources:['osmParkent']},
  reach:fact('Остановки «Parkent bozori» на улице Паркент.','osmParkent'),
  strengths:[fact('Продукты, одежда и хозяйственные товары в одном месте.','uzum')],
  cautions:[],parking:noParking(),prices:[]}
]

// Наблюдения по районам: это средние по всем базарам района, а не цены конкретного рынка.
const basket=(area,value,approx=false)=>({scope:'district',area,product:'продуктовая корзина',unit:'сум на человека в месяц',min:value,max:value,approx,period:'2026-02',sources:['basket']})
const AREA_PRICES=[
 basket('Мирабадский',713000),basket('Шайхантахурский',722000),basket('Юнусабадский',750000,true),
 basket('Учтепинский',800000,true),basket('Яшнабадский',800000,true),basket('Мирзо-Улугбекский',810000)
]

// Сторонний расчёт, а не замер прилавков: не входит в prices рынков и не задаёт budget.tier.
// Порядок — по алфавиту, чтобы таблица не читалась как рейтинг.
const BASKET_ESTIMATE={period:'2026-12',sources:['skoka','skokaMethod'],
 items:'картофель 3 кг, лук 2 кг, морковь 2 кг, помидоры 2 кг, огурцы 1,5 кг, капуста 1 кг, яблоки 2 кг, кинза 2 пучка, укроп 1 пучок',
 rows:[['Алайский',196000,260000],['Бешагач',157000,208000],['Куйлюк (название в SKOKA)',138000,181000],['Мирабадский',174000,231000],['Паркентский',152000,203000],['Фархадский',157000,208000],['Чиланзарский',153000,204000],['Чорсу',179000,240000],['Юнусабадский',168000,224000]]
}
// Оптовый мониторинг (сум за кг): не сравнивать с розничной корзиной.
const WHOLESALE={date:'2026-12-29',sources:['frank','govMarkets'],markets:[
 {name:'Food City (Янги Куйлюк)',rows:[['картофель',3500,6700],['лук',3500,5200],['морковь',2800,3200],['помидоры',10000,23000],['огурцы',17000,65000],['мандарины',10000,28000]]},
 {name:'Чорсу',rows:[['говядина',75000,109000],['баранина',90000,115000]]}
]}

const KORZINKA_CARD='По карточке на Яндекс Картах есть оплата картой и парковка; платность и тариф парковки не подтверждены.'
const SUPERMARKETS=[
 {id:'korzinka',name:'Korzinka',kind:'Сеть супермаркетов по всему городу',
  links:[['Найти ближайшую на официальной карте','korzinkaStores'],['Акции','korzinkaCatalog']],
  branches:[['ул. Юсуфа Хос Ходжиба, 1','korzinkaYusuf'],['Яккасарайский район, массив Ракат, 9','korzinkaRakat'],['ул. Чингиза Айтматова, 71А','korzinkaAitmatov']].map(([address,source])=>({address,source,note:KORZINKA_CARD})),
  payment:'Приложение поддерживает UZCARD, HUMO, Visa и Mastercard. Это не гарантия, что любую иностранную карту примут на каждой кассе.',
  parking:'Есть у трёх примеров по карточкам карт; платная или бесплатная — не подтверждено.',
  pros:['Широкий выбор продуктов и бытовых товаров.','Фиксированные ценники, акции, оплата банковской картой.'],
  cons:['В часы пик бывают очереди.','Цены меняются; самой низкой цены никто не обещает.'],
  sources:['korzinkaStores','korzinkaCatalog','korzinkaApp','korzinkaYusuf','korzinkaRakat','korzinkaAitmatov']},
 {id:'magnit',name:'MAGNIT',kind:'Местный супермаркет у Рисового (Ферганского) базара',
  links:[['Официальный канал','magnitChannel']],
  branches:[{address:'Мирабадский район, ул. Абдурауфа Фитрата, 2/2А',source:'magnitPages',note:'В справочниках расходится номер дома (2 и 2А): уточните у магазина. Обычный режим по каналу — 08:00–00:00, в праздники может меняться.'}],
  payment:'По справочнику есть терминал; какие карты принимают, не подтверждено.',
  parking:'Упоминается в отзывах; наличие и тариф официально не подтверждены.',
  pros:['Продукты и бытовые товары, бывают акции.','Удобен рядом с Рисовым базаром.'],
  cons:['Адрес, карты и парковку лучше проверить заранее.'],
  sources:['magnitChannel','magnitPages','magnitTop']},
 {id:'havas',name:'Havas',kind:'Дискаунтеры для базовых покупок',
  links:[['Сайт сети','havasSite']],
  branches:[{address:'Шайхантахурский район, массив Бешагач, 21',source:'havasNews',note:'Пример из официальной новости об открытии.'}],
  payment:'Оплата картой на этой точке не подтверждена.',
  parking:'Наличие и платность не подтверждены.',
  pros:['Формат дискаунтера для повседневного набора.'],
  cons:['Самая низкая цена не гарантирована: сравнивайте акции.','Про оплату и парковку на точке данных нет.'],
  sources:['havasNews','havasSite']}
]

function priceValid(o){
 return !!o&&['market','district','city'].includes(o.scope)&&!!o.product&&!!o.unit&&Number.isFinite(o.min)&&Number.isFinite(o.max)&&o.min>0&&o.max>=o.min&&/^\d{4}-\d{2}(-\d{2})?$/.test(o.period)&&Array.isArray(o.sources)&&o.sources.length>0&&o.sources.every(id=>Object.hasOwn(MARKET_SOURCES,id))
}
const fold=text=>String(text).toLocaleLowerCase('ru').replace(/ё/g,'е')
function filterMarkets(list,{type='',tier='',query=''}={}){
 const words=fold(query).split(/\s+/).filter(Boolean)
 return list.filter(m=>{
  const hay=fold([m.name,...m.aka,m.district,m.address.text].join(' '))
  return (!type||m.type===type)&&(!tier||m.budget.tier===tier)&&words.every(w=>hay.includes(w))
 })
}
if(typeof module!=='undefined')module.exports={MARKETS,MARKET_SOURCES,MARKET_TYPES,BUDGET_TIERS,PARKING,AREA_PRICES,BASKET_ESTIMATE,WHOLESALE,SUPERMARKETS,MARKET_CHECKED,priceValid,filterMarkets}
