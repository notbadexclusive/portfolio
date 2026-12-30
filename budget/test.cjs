const {test}=require('node:test')
const assert=require('node:assert/strict')
const {initial,totals,encode,decode,valid}=require('./app.js')
test('Суммы и пустой период',()=>{
 assert.equal(totals(initial).sum,1361000)
 assert.deepEqual(totals([]).amounts,[0,0,0,0])
})
test('Кавычки, запятые и кириллица',()=>{
 const rows=[{...initial[0],note:'Кафе "Восток", обед'},...initial]
 assert.deepEqual(decode('\uFEFF'+encode(rows)),rows)
})
test('Отклонить весь CSV при ошибке в последней строке',()=>{
 for(const row of ['2026-02-29,21,Дом,Тест','2026-02-01,-7,Дом,Тест','2026-02-01,5,Другое,Тест','2026-02-01,5,Дом,=1+2']){
  assert.throws(()=>decode(encode(initial)+'\n'+row),/Строка 14/)
 }
})
test('Границы сумм и календаря',()=>{
 assert.throws(()=>valid({...initial[0],amount:0}))
 assert.throws(()=>valid({...initial[0],amount:0.9}))
 assert.doesNotThrow(()=>valid({...initial[0],date:'2024-02-29'}))
})

test('CSV с точкой с запятой и разными знаками в описании',()=>{
 const csv='\uFEFFdate;amount;category;note\r\n2026-12-01;123;Дом;"Текст; ""пример"", 1"'
 assert.equal(decode(csv)[0].note,'Текст; "пример", 1')
 assert.throws(()=>decode(csv.replace(';123;',',123,')))
 assert.throws(()=>decode(csv.replace('Текст','=Текст')))
})

require('node:test')('5000 long descriptions fit the upload limit',()=>{
 const {maxBytes,encode,decode}=require('./app.js')
 const row={date:'2026-12-01',amount:999999999,category:'Транспорт',note:'界'.repeat(80)}
 const csv='\uFEFF'+encode(Array(5000).fill(row))
 require('node:assert/strict').ok(Buffer.byteLength(csv)<=maxBytes)
 require('node:assert/strict').deepEqual(decode(csv).at(-1),row)
})
