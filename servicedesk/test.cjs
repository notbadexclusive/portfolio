const {test}=require('node:test')
const assert=require('node:assert/strict')
const {seed,filterTickets,saveTicket,readTickets}=require('./app.js')
test('Проверка сохранённых данных',()=>{
 assert.deepEqual(readTickets(JSON.stringify(seed)),seed)
 for(const text of ['[null]','{}','[{"id":1}]',JSON.stringify([seed[0],seed[0]])])assert.throws(()=>readTickets(text))
})
test('Поиск и пересечение условий',()=>{
 assert.equal(filterTickets(seed,'  АЛИНА ',1,0).length,1)
 assert.equal(filterTickets(seed,'#1248',0,0).length,0)
 assert.equal(filterTickets(seed,'vpn')[0].author,'Алина Соколова')
})
test('Создание, изменение и повторное чтение',()=>{
 const next=saveTicket(seed,{...seed[0],subject:' Нужен доступ '})
 assert.equal(next[0].id,1249)
 const updated=saveTicket(next,{...next[0],status:'2'},1249)
 assert.equal(updated[0].subject,'Нужен доступ')
 assert.equal(updated.length,9)
 assert.equal(JSON.parse(JSON.stringify(updated))[0].status,2)
 assert.equal(next[0].status,1)
})
test('Пустые поля и неверные значения',()=>{
 for(const data of [{subject:' '},{author:''},{priority:7},{status:9}])assert.throws(()=>saveTicket(seed,{...seed[0],...data}))
})
