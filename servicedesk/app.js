'use strict'
const statuses = ['Новая','В работе','Решена']
const priorities = ['Высокий','Средний','Низкий']
const seed = [
 ['Не работает VPN','Алина Соколова',0,1,'Утром клиент перестал подключаться к рабочей сети.'],
 ['Доступ к общей папке','Тимур Алиев',1,0,'Нужен доступ на чтение к папке отдела.'],
 ['Принтер зажёвывает бумагу','Ольга Ким',1,1,'Бумага застревает при двусторонней печати.'],
 ['Сброс пароля в почте','Денис Орлов',0,0,'Не удаётся войти в почтовый клиент.'],
 ['Настройка второго монитора','Малика Нурова',2,2,'Настроено расширение рабочего стола.'],
 ['Обновить браузер','Илья Волков',2,0,'Обновление не запускается автоматически.'],
 ['Нет звука в гарнитуре','София Пак',1,2,'Выбран правильный аудиовыход.'],
 ['Установка редактора PDF','Иван Белов',2,1,'Уточнить список доступных лицензий.']
].map(([subject,author,priority,status,detail],i)=>({id:1248-i,subject,author,priority,status,detail,date:new Date(2026,11,30-Math.floor(i/2),11-i,20).toISOString()}))
function filterTickets(items,query='',status='',priority=''){
 const term=query.trim().toLowerCase()
 return items.filter(t=>(status==='' || t.status===Number(status)) && (priority==='' || t.priority===Number(priority)) &&
  [t.subject,t.author,'#'+t.id].some(v=>v.toLowerCase().includes(term)))
}
function saveTicket(items,fields,id){
 const subject=fields.subject.trim(),author=fields.author.trim()
 if(!subject || !author) throw Error('Укажите тему и автора')
 const priority=Number(fields.priority),status=Number(fields.status)
 if(!priorities[priority] || !statuses[status]) throw Error('Проверьте поля заявки')
 const values={subject,author,priority,status,detail:fields.detail.trim()}
 if(id) return items.map(t=>t.id===id?{...t,...values}:t)
 return [{...values,id:Math.max(0,...items.map(t=>t.id))+1,date:new Date().toISOString()},...items]
}
function readTickets(text){
 const rows=JSON.parse(text)
 if(text===null)return seed
 if(!Array.isArray(rows)||!rows.every(t=>t&&Number.isSafeInteger(t.id)&&t.id>0&&
  typeof t.subject==='string'&&typeof t.author==='string'&&typeof t.detail==='string'&&
  Number.isInteger(t.status)&&statuses[t.status]&&Number.isInteger(t.priority)&&priorities[t.priority]&&
  typeof t.date==='string'&&Number.isFinite(Date.parse(t.date)))||new Set(rows.map(t=>t.id)).size!==rows.length)
  throw Error('Повреждённые заявки')
 return rows
}
if(typeof module!=='undefined') module.exports={seed,filterTickets,saveTicket,readTickets}
else init()
function init(){
 const $=id=>document.getElementById(id)
 const key='relay.tickets.v1',form=$('form'),editor=$('editor')
 let items=seed,editing=null
 let writable=false
 try{
  const raw=localStorage.getItem(key)
  if(raw!==null){
   try{items=readTickets(raw)}
   catch{
    const backup=key+'.backup.'+Date.now()
    localStorage.setItem(backup,raw)
    const message='Повреждённые данные сохранены отдельно в '+backup
    items=seed;$('alert').textContent=message
   }
  }else items=seed
  writable=true
 }catch{
  const message='Запись отключена. Изменения останутся в этой вкладке.'
  items=seed;$('alert').textContent=message
 }
 const icon=(i)=>'<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+['M4 4h16v16H4z M8 9h8M8 14h5','M4 5h16v14H4z M4 13h5l2 3h2l2-3h5','M12 2a10 10 0 1 0 .01 0M12 6v6l4 2','M12 2a10 10 0 1 0 .01 0M7 12l3 3 7-7'][i]+'"/></svg>'
 const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const options=(node,values,all)=>{if(all)node.add(new Option(all,''));values.forEach((s,i)=>node.add(new Option(s,i)))}
 for(const [name,values,all] of [['status',statuses,'Все статусы'],['priority',priorities,'Все приоритеты']]){
  options($(name),values,all);options(form.elements[name],values)
 }
 const render=()=>{
  const status=$('status').value
  for(const place of ['nav','stats']){
   $(place).innerHTML=['Все заявки',...statuses].map((s,i)=>{
    const n=i?items.filter(t=>t.status===i-1).length:items.length
    const value=i?String(i-1):''
    return '<button class="'+(place==='stats'?'stat':'')+'" data-filter="'+value+'" aria-pressed="'+(status===value)+'"><span class="icon c'+i+'">'+icon(i)+'</span><span>'+s+(place==='stats'?'<strong>'+n+'</strong>':'')+'</span>'+(place==='nav'?'<b>'+n+'</b>':'')+'</button>'
   }).join('')
  }
  const filtered=filterTickets(items,$('query').value,status,$('priority').value)
  $('count').textContent='Показано '+filtered.length+' из '+items.length
  $('rows').innerHTML=filtered.map(t=>{
   const initials=t.author.split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase()
   const bars=[0,1,2].map(i=>'<rect x="'+(i*5)+'" y="'+(9-i*4)+'" width="3" height="'+(5+i*4)+'" rx="1" fill="currentColor" opacity="'+(i<3-t.priority?1:.23)+'"/>').join('')
   return '<tr><td><button data-id="'+t.id+'">'+escape(t.subject)+'<small>#'+t.id+'</small></button></td><td><span class="person"><span aria-hidden="true" class="avatar c'+(t.id%4)+'">'+escape(initials)+'</span>'+escape(t.author)+'</span></td><td><span class="priority p'+t.priority+'"><svg width="14" height="14" aria-hidden="true">'+bars+'</svg>'+priorities[t.priority]+'</span></td><td><span class="badge c'+(t.status+1)+'">'+statuses[t.status]+'</span></td><td>'+new Date(t.date).toLocaleDateString('ru-RU',{day:'numeric',month:'short',year:'numeric'})+'</td></tr>'
  }).join('')||'<tr><td colspan="5">Заявок по этим условиям нет.</td></tr>'
 }
 function clear(){for(const id of ['query','priority','status'])$(id).value='';render()}
 function persist(data){
  items=data
  try{if(!writable)throw Error('Запись отключена');localStorage.setItem(key,JSON.stringify(data));$('alert').textContent=''}catch{$('alert').textContent='Изменения действуют до закрытия страницы.'}
  clear()
 }
 function open(ticket){
  form.reset();editing=ticket?.id
  $('title').textContent=ticket?'Заявка #'+editing:'Новая заявка'
  for(const f of ['subject','author','detail','priority','status'])form.elements[f].value=ticket?.[f]??(f==='priority'?1:f==='status'?0:'')
  editor.showModal()
 }
 $('new').onclick=()=>open()
 $('close').onclick=()=>editor.close()
 $('rows').onclick=e=>{const b=e.target.closest('button');if(b)open(items.find(t=>t.id===Number(b.dataset.id)))}
 for(const id of ['nav','stats'])$(id).onclick=e=>{
  const btn=e.target.closest('button');if(!btn)return
  $('status').value=btn.dataset.filter;render()
  $(id).querySelector('[aria-pressed=true]').focus()
 }
 $('query').oninput=render;$('status').onchange=render;$('priority').onchange=render;$('clear').onclick=clear
 $('reset').onclick=()=>{$('restore').returnValue='';$('restore').showModal()}
 $('restore').onclose=()=>{if($('restore').returnValue==='yes')persist(seed)}
 form.onsubmit=e=>{
  e.preventDefault()
  for(const field of [form.elements.subject,form.elements.author])if(!field.value.trim()){field.value='';field.reportValidity();return}
  persist(saveTicket(items,Object.fromEntries(new FormData(form)),editing));editor.close()
 }
 render()
 const params=new URLSearchParams(location.search)
 const issue=new Map([['vpn','Не работает VPN'],['print','Не печатает принтер'],['audio','Нет звука в гарнитуре']]).get(params.get('issue'))
 if(issue){
  const team=params.get('scope')==='1'
  open()
  form.elements.subject.value=issue
  form.elements.author.value='Демо-пользователь'
  form.elements.detail.value=team?'Проблема у всего отдела.':'Проблема у одного сотрудника.'
  form.elements.priority.value=team?'0':'1'
  history.replaceState(null,'',location.pathname+location.hash)
 }
}
