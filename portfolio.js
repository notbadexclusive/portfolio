'use strict'
const filters=document.getElementById('filters')
function filter(key){
 for(const button of filters.children)button.setAttribute('aria-pressed',button.dataset.filter===key)
 for(const card of document.querySelectorAll('.card'))card.hidden=key!=='all'&&card.dataset.type!==key
}
filters.onclick=e=>{if(e.target.dataset.filter)filter(e.target.dataset.filter)}
document.querySelectorAll('a[href="#games"],a[href="#work"],a[href="#top"]').forEach(a=>a.addEventListener('click',()=>filter('all')))
window.addEventListener('hashchange',()=>{if(location.hash==='#games'){filter('all');document.getElementById('games').scrollIntoView()}})
const actions=document.getElementById('actions'),messages=document.getElementById('dialogue')
const issues=[['vpn','Не работает VPN'],['print','Не печатает принтер'],['audio','Нет звука в гарнитуре']]
const scopes=['Только у меня','У всего отдела']
function say(text,answer=false){
 const p=document.createElement('p')
 p.textContent=text
 if(answer)p.className='answer'
 messages.append(p)
}
function option(label,run){
 const b=document.createElement('button')
 b.textContent=label;b.onclick=run
 actions.append(b)
}
function start(focus=false){
 actions.replaceChildren();messages.replaceChildren()
 say('Что случилось?')
 for(const [id,label] of issues)option(label,()=>{
  say(label,true);say('У кого возникла проблема?')
  actions.replaceChildren()
  scopes.forEach((scope,i)=>option(scope,()=>{
   say(scope,true);say('Черновик готов. Проверьте данные и сохраните заявку в учебной очереди.')
   actions.replaceChildren()
   const open=document.createElement('a')
   open.href='servicedesk/index.html?issue='+id+'&scope='+i
   open.textContent='Проверить заявку ↗'
   actions.append(open);option('Сначала',()=>start(true));open.focus({preventScroll:true})
  }))
  option('Сначала',()=>start(true));actions.firstChild.focus({preventScroll:true})
 })
 if(focus)actions.firstChild.focus({preventScroll:true})
}
start()
