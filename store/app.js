'use strict'
const items = [
 {name:'Такт 01', photo:'gold', price:890000, wireless:true, desc:'Мягкие амбушюры полностью закрывают уши. Складное оголовье, до 32 часов работы и разъём для кабеля.'},
 {name:'Такт Мини', photo:'air', price:590000, wireless:true, desc:'Компактные вкладыши с микрофоном и зарядным футляром. До 5 часов работы без подзарядки.'},
 {name:'Такт Поп', photo:'pop', price:240000, wireless:false, desc:'Лёгкие накладные наушники с регулируемой дужкой. Кабель длиной 1,2 м и разъём 3,5 мм.'},
 {name:'Такт Студио', photo:'pro', price:1190000, wireless:false, desc:'Закрытая модель для домашней студии. Съёмный кабель длиной 3 м и переходник на 6,3 мм.'}
]
function selectItems(mode,sort){
 return items.map((p,i)=>({...p,i})).filter(p=>mode===0||p.wireless===(mode===1)).sort((a,b)=>(a.price-b.price)*sort)
}
function total(cart){return cart.reduce((sum,n,i)=>sum+n*items[i].price,0)}
if(typeof module!=='undefined')module.exports={items,selectItems,total}
else init()
function init(){
 const $=id=>document.getElementById(id)
 const dialog=document.querySelector('dialog'),view=$('view'),cart=items.map(()=>0)
 const money=n=>n.toLocaleString('ru-RU')+' сум'
 const label=p=>p.wireless?'Беспроводные':'Проводные'
 let mode=0
 function grid(){
  $('filters').innerHTML=['Все','Беспроводные','Проводные'].map((s,i)=>'<button data-filter="'+i+'" aria-pressed="'+(mode===i)+'">'+s+'</button>').join('')
  $('grid').innerHTML=selectItems(mode,Number($('sort').value)).map(p=>'<button class="product" data-id="'+p.i+'"><img alt="" src="'+p.photo+'.webp"><small>'+label(p)+'</small><strong>'+p.name+'</strong><b>'+money(p.price)+'</b><i aria-hidden="true">↗</i></button>').join('')
 }
 function show(html){
  const y = view.querySelector('.item') ? dialog.scrollTop : 0
  view.innerHTML=html
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=y
 }
 function product(i){
  const p=items[i]
  show('<img src="'+p.photo+'.webp" alt=""><small>'+label(p)+'</small><h2 id="heading">'+p.name+'</h2><p>'+p.desc+'</p><strong>'+money(p.price)+'</strong><button data-add="'+i+'">В корзину</button>')
 }
 function bag(){
  $('bag').querySelector('span').textContent=cart.reduce((s,v)=>s+v,0)
  show('<h2 id="heading">Корзина</h2>'+(total(cart)?cart.map((n,i)=>n?'<div class="item"><img src="'+items[i].photo+'.webp" alt=""><div><b>'+items[i].name+'</b><small>'+money(n*items[i].price)+'</small></div><div class="qty"><button data-down="'+i+'" aria-label="Уменьшить количество '+items[i].name+'">−</button>'+n+'<button data-add="'+i+'" aria-label="Добавить ещё '+items[i].name+'">+</button></div></div>':'').join('')+'<div class="row total" role="status">Итого <b>'+money(total(cart))+'</b></div><p>Это демонстрация. Заказ никуда не отправляется.</p>':'<p>Здесь пока пусто. Выберите наушники в каталоге.</p>')+'<button data-back>Вернуться к товарам</button>')
 }
 $('sort').onchange=grid
 $('feature').onclick=()=>product(0)
 $('bag').onclick=bag
 $('filters').onclick=e=>{if(e.target.hasAttribute('data-filter')){mode=Number(e.target.dataset.filter);grid();$('filters').children[mode].focus()}}
 $('grid').onclick=e=>{const b=e.target.closest('button');if(b)product(Number(b.dataset.id))}
 view.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  const {add,down,back}=b.dataset
  if(back!==undefined){dialog.close();$('catalog').scrollIntoView();return}
  const i=Number(add??down)
  cart[i]=Math.max(0,cart[i]+(add===undefined?-1:1))
  bag()
  const next=view.querySelector('[data-'+(add===undefined?'down':'add')+'="'+i+'"]')||view.querySelector('[data-back]')
  next.focus({preventScroll:true});next.scrollIntoView({block:'nearest'})
 }
 grid()
}
