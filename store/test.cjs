'use strict'
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const list=require('./data.js')
const {search,conflicts,change,total,validate,generation}=require('./app.js')
const lookup=id=>list.find(p=>p.id===id)
const kit=require('./kit.js')
test('Every item has a unique photo, credit, price and structured specs',()=>{
 assert.equal(list.length,34)
 assert.equal(new Set(list.map(p=>p.id)).size,list.length)
 assert.equal(new Set(list.map(p=>p.url)).size,list.length)
 for(const p of list){
  assert.ok(/^[\w-]+$/.test(p.id)&&p.author&&p.license&&Number.isInteger(p.price)&&p.price>0)
  assert.ok(/^https:/.test(p.url)&&/^https:/.test(p.licenseUrl))
  assert.equal(p.specs.length,p.category==='pc'?5:p.category==='monitor'?4:3)
  const photo=fs.readFileSync(path.join(__dirname,'photos',p.id+'.webp'))
  assert.equal(photo.toString('ascii',8,12),'WEBP')
 }
})
test('Latin and Cyrillic units, aliases, generation and model numbers',()=>{
 const ids=q=>search(list,q).map(p=>p.id)
 assert.deepEqual(ids('i5 8500'),['cpu-8500'])
 assert.deepEqual(ids('RTX-3060 12 гб'),['gpu-3060'])
 assert.deepEqual(ids('hdd 1тб'),['disk-toshiba'])
 assert.deepEqual(ids('hitachi'),['disk-hitachi'])
 assert.deepEqual(ids('GPU 24 GB'),['gpu-4090'])
 assert.deepEqual(ids('LGA1700 cpu'),['cpu-13600kf'])
 assert.equal(ids('videokarta').length,4)
 assert.deepEqual(list.filter(p=>p.category==='cpu').map(generation).sort((a,b)=>a-b),['4','6','8','11','13'])
})
test('Budget boundary and empty results',()=>{
 assert.equal(search(list,'',1).length,0)
 assert.equal(search(list,'Toshiba',390000).length,1)
 assert.equal(search(list,'Toshiba',389999).length,0)
 assert.equal(search(list,'unknown',0).length,0)
})
test('Cart totals, clamping and removal',()=>{
 const c={}
 change(c,'arc',2);change(c,'disk-970',1)
 assert.equal(total(list,c),2*lookup('arc').price+lookup('disk-970').price)
 change(c,'arc',-3);change(c,'disk-970',300)
 assert.deepEqual(c,{'disk-970':99})
 change(c,'disk-970',-99);assert.equal(total(list,c),0)
})
test('Invalid persisted cart cannot change totals',()=>{
 for(const invalid of ['{','null','[]','{"arc":100}','{"pulse":-2}','{"foo":1}','{"studio":1.3}'])assert.deepEqual(validate(list,invalid),{})
 assert.deepEqual(validate(list,'{"arc":1,"bad":2}'),{arc:1})
})
test('Board checks distinguish socket generations, DIMM and SO-DIMM',()=>{
 const flags=(...ids)=>conflicts(ids.map(lookup)).map(x=>x[0])
 assert.deepEqual(flags('cpu-6500','mb-z390a'),['pair'])
 assert.deepEqual(flags('cpu-8500','mb-z390a','ram-hyperx'),[])
 assert.deepEqual(flags('ram-kingston24','mb-z390a'),['memory'])
 assert.deepEqual(flags('ram-corsair','mb-z390a'),['memory'])
 assert.deepEqual(flags('cpu-13600kf','mb-z690a','ram-corsair'),['bios'])
})

test('Generation search is limited to matching CPUs in Russian and Uzbek',()=>{
 for(const q of ['8 поколение','8-е поколение','8-avlod','i5 8 поколения'])assert.deepEqual(search(list,q).map(x=>x.id),['cpu-8500'])
 assert.deepEqual(search(list,'11-е поколение').map(x=>x.id),['cpu-11400'])
})

test('The complete setup and monitor prices agree with the parts list',()=>{
 const builds=kit.expand(list).filter(p=>p.kit)
 assert.equal(builds.length,6)
 assert.equal(builds[0].price,18393960)
 assert.equal(builds[1].price,14967960)
 for(const b of builds)assert.equal(b.price,14967960+(b.display?827000+lookup(b.display.id).price:0))
 assert.equal(search(list,'G402')[0].id,'build-hero')
 assert.equal(search(list,'240 Гц монитор').length,1)
 assert.equal(search(list,'B120N')[0].id,'build-hero')
})
