'use strict'
const categories=['Продукты','Транспорт','Дом','Досуг']
const colors=['#c6f374','#a899fa','#ffb585','#7dd6e8']
const initial=[
 [23,85000,0,'Покупки на рынке'],[22,24000,1,'Поездка на такси'],[20,310000,2,'Коммунальные услуги'],
 [18,95000,3,'Кино и кафе'],[17,48000,0,'Овощи и фрукты'],[14,195000,0,'Супермаркет'],
 [12,55000,1,'Проездной'],[10,135000,3,'Книги'],[8,62000,0,'Завтрак'],[6,110000,2,'Бытовые мелочи'],
 [3,210000,0,'Продукты на неделю'],[2,32000,1,'Такси']
].map(([d,amount,c,note])=>({date:'2026-12-'+String(d).padStart(2,'0'),amount,category:categories[c],note}))
function valid(row){
 const {date,amount,category,note}=row
 if(!/^20\d\d-\d\d-\d\d$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)throw Error('Неверная дата')
 if(!Number.isInteger(amount)||amount<1||amount>999999999)throw Error('Укажите целую сумму от 1 до 999999999')
 if(!categories.includes(category))throw Error('Неизвестная категория')
 if(!note.trim()||note.length>80||/[\r\n]/.test(note)||/^[\s]*[=+\-@]/.test(note))throw Error('Проверьте описание. Оно должно быть однострочным и без формул.')
 return row
}
function totals(rows){
 const amounts=categories.map(c=>rows.filter(r=>r.category===c).reduce((sum,r)=>sum+r.amount,0))
 return {amounts,sum:amounts.reduce((a,b)=>a+b,0)}
}
const maxBytes=2000000
const header='date,amount,category,note'
function encode(rows){
 return [header,...rows.map(r=>[r.date,r.amount,r.category,'"'+r.note.replaceAll('"','""')+'"'].join(','))].join('\r\n')
}
function decode(text){
 const lines=text.replace(/^\uFEFF/,'').split(/\r?\n/)
 const first=lines.shift()
 const semi=first===header.replaceAll(',',';')
 if(!semi&&first!==header)throw Error('Нужен заголовок '+header+' или date;amount;category;note')
 const rows=[]
 for(const [i,line] of lines.entries()){
  if(!line.trim())continue
  try{
   const match=line.match(semi?/^([^;]+);(\d+);([^;]+);(?:"((?:[^"]|"")*)"|([^";]*))$/:/^([^,]+),(\d+),([^,]+),(?:"((?:[^"]|"")*)"|([^",]*))$/)
   if(!match)throw Error('Неверный формат CSV')
   const [,date,amount,category,quoted,plain]=match
   rows.push(valid({date,amount:Number(amount),category,note:quoted===undefined?plain:quoted.replaceAll('""','"')}))
  }catch(e){throw Error('Строка '+(i+2)+' · '+e.message)}
 }
  if(!rows.length||rows.length>5000)throw Error('Нужно от 1 до 5000 записей')
 return rows
}
if(typeof module!=='undefined')module.exports={maxBytes,initial,valid,totals,encode,decode}
else init()
function init(){
 const $=id=>document.getElementById(id)
 const form=$('form'),panel=$('panel'),confirm=$('confirm'),key='budget.lens.v1'
 const money=n=>n.toLocaleString('ru-RU')+' сум'
 let entries=initial,editing=null,action=null
 const say=s=>$('message').textContent=s
 let writable=false
 try{
  const raw=localStorage.getItem(key)
  if(raw!==null){
   try{entries=JSON.parse(raw).map(valid)}
   catch{
    const backup=key+'.backup.'+Date.now()
    localStorage.setItem(backup,raw)
    const message='Повреждённые данные сохранены отдельно в '+backup
    say(message)
   }
  }
  writable=true
 }catch{
  const message='Запись отключена. Изменения останутся в этой вкладке.'
  say(message)
 }
 $('month').value=entries[0]?.date.slice(0,7)||'2026-12'
 categories.forEach(c=>form.elements.category.add(new Option(c,c)))
 function render(){
  const month=$('month').value
  const rows=entries.filter(r=>r.date.slice(0,7)===month).sort((a,b)=>b.date.localeCompare(a.date))
  const {amounts,sum}=totals(rows)
  $('sum').textContent=money(sum)
  $('info').textContent='Операций за месяц · '+rows.length
  $('chart').innerHTML=categories.map((c,i)=>'<div class="row"><i style="background:'+colors[i]+'"></i>'+c+'<strong>'+money(amounts[i])+'</strong></div><div class="track"><div style="background:'+colors[i]+';width:'+(sum?amounts[i]/sum*100:0)+'%"></div></div>').join('')
  const [year,m]=month.split('-').map(Number)
  const days=Array.from({length:new Date(year,m,0).getDate()},(_,i)=>rows.filter(r=>Number(r.date.slice(-2))===i+1).reduce((s,r)=>s+r.amount,0))
  $('daily').innerHTML=days.map((n,i)=>'<span class="'+(n?'':'empty')+'" title="'+(i+1)+' · '+money(n)+'" style="height:'+n/Math.max(1,...days)*100+'%"></span>').join('')
  $('breakdown').textContent=days.flatMap((n,i)=>n?[(i+1)+'.'+month.slice(-2)+' — '+money(n)]:[]).join('\n')||'Нет расходов'
  $('list').replaceChildren()
  if(!rows.length)$('list').textContent='За этот месяц расходов нет.'
  for(const row of rows){
   const el=document.createElement('div')
   el.className='entry'
   el.innerHTML='<i></i><div><b></b><small></small></div><strong></strong><button>Изменить</button>'
   el.querySelector('i').style.background=colors[categories.indexOf(row.category)]
   el.querySelector('b').textContent=row.note
   el.querySelector('small').textContent=row.date.split('-').reverse().join('.')+' · '+row.category
   el.querySelector('strong').textContent=money(row.amount)
   el.querySelector('button').setAttribute('aria-label','Изменить · '+row.note+' · '+row.date)
   el.querySelector('button').onclick=()=>open(row)
   $('list').append(el)
  }
 }
 function store(next,notice){
  entries=next
  try{if(!writable)throw Error('Запись отключена');localStorage.setItem(key,JSON.stringify(next));say(notice)}catch{say('Изменения доступны до закрытия страницы.')}
  render()
 }
 function open(row){
  editing=row
  form.reset()
  $('heading').textContent=row?'Изменить расход':'Новый расход'
  $('remove').hidden=!row
  for(const [name,value] of Object.entries(row||{date:$('month').value+'-01'}))form.elements[name].value=value
  form.elements.note.setCustomValidity('')
  panel.showModal()
 }
 function ask(question,detail,callback){
  $('question').textContent=question;$('detail').textContent=detail
  action=callback;confirm.returnValue='';confirm.showModal()
 }
 confirm.onclose=()=>{if(confirm.returnValue==='yes')action()}
 $('add').onclick=()=>open(null)
 $('close').onclick=()=>panel.close()
 $('month').onchange=()=>{if(!$('month').value||!$('month').validity.valid)$('month').value='2026-12';render()}
 $('remove').onclick=()=>ask('Удалить расход?',editing.note+' · '+money(editing.amount),()=>{
  store(entries.filter(r=>r!==editing),'Расход удалён.');panel.close()
 })
 form.elements.note.oninput=()=>form.elements.note.setCustomValidity('')
 form.onsubmit=e=>{
  e.preventDefault()
  const data=Object.fromEntries(new FormData(form))
  data.amount=Number(data.amount)
  try{valid(data)}catch(err){form.elements.note.setCustomValidity(err.message);form.reportValidity();return}
  $('month').value=data.date.slice(0,7)
  store(editing?entries.map(r=>r===editing?data:r):[data,...entries],'Расход сохранён.')
  panel.close()
 }
 $('export').onclick=()=>{
  if(!entries.length){say('Список пуст. Добавьте расход перед экспортом.');return}
  if(entries.length>5000){say('Для обмена CSV допустимо до 5000 записей.');return}
  const a=document.createElement('a')
  a.download='budget.csv';a.href=URL.createObjectURL(new Blob(['\uFEFF'+encode(entries)],{type:'text/csv;charset=utf-8'}))
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
 $('import').onclick=()=>$('file').click()
 $('file').onchange=async()=>{
  const file=$('file').files[0]
  if(!file)return
  try{
   if(file.size>maxBytes)throw Error('Файл больше 2 МБ')
   const rows=decode(await file.text())
   ask('Заменить список расходов?','Будет загружено '+rows.length+' записей за все месяцы. Текущие записи заменятся.',()=>{
    $('month').value=rows[0].date.slice(0,7);store(rows,'Импортировано · '+rows.length)
   })
  }catch(e){say(e.message)}finally{$('file').value=''}
 }
 render()
}
