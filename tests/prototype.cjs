// Run with node tests/prototype.cjs. Exercise the scripts in index.html load order.
const fs = require('node:fs')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const path = require('node:path')
const read = file=>fs.readFileSync(path.join(__dirname,'../prototype',file),'utf8')
const nodes=new Map()
function querySelector(s){
 if(s==='.full .weekGrid')return null
 if(!nodes.has(s))nodes.set(s,{dataset:{},focus(){},showModal(){},close(){}})
 return nodes.get(s)
}
const ctx=vm.createContext({document:{querySelector},assert,console})
for(const [,file,code] of read('index.html').matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)){
 vm.runInContext(file?read(file):code,ctx,{filename:file||'inline.js'})
}
vm.runInContext(`{
 function check(html){
  assert(!html.includes('undefined'))
  for(const [,src] of html.matchAll(/on[a-z]+="([^"]*)"/g))new Function('event',src)
 }
 for(const i of links){go(i);check($('main').innerHTML);assert($('main').innerHTML.includes(titles[i]))}
 assert.equal(desk().match(/panelTitle/g).length,6)
 assert.equal(home().match(/<svg/g).length,3)
 for(const v of ['月','周','日']){
  choose(0,v);check(calendar());check(calendar(true))
  moveDate(1);moveDate(-1);assert.equal(selected,0)
 }
 choose(offset('2028-01-31'),'月')
 moveDate(1);assert.equal(dateCode(stamp(selected)),'2028-02-29')
 moveDate(1);assert.equal(dateCode(stamp(selected)),'2028-03-31')
 choose(offset('2027-12-31'),'周');moveDate(1)
 assert.equal(dateCode(stamp(selected)),'2028-01-07')
 assert.equal(stamp(monday(selected)).getDay(),1)
 choose(offset('2027-05-10'),'月');assert.equal(monthView(true).match(/class="cell/g).length,42)
 choose(0,'日');go(0)
 kind='待办';draft='test-entry';saveQuick();showTask(recent[0].task)
 assert(calendar().includes('test-entry'))
 const fields=o=>Object.fromEntries(Object.entries(o).map(([k,value])=>[k,{value}]))
 const f=fields({task:'changed',date:dateCode(stamp(4)),project:'Orbit',time:'11:00',due:dateCode(stamp(6)),priority:'高'})
 f.finished={checked:false};commitTask(f,recent[0].task)
 assert.equal(selected,4);assert(calendar().includes('changed'))
 assert.equal(recent[0].title,'changed');assert.equal(tasks.at(-1)[6],dateCode(stamp(6)))
 project=1;assert(!calendar().includes('changed'));project=-1
 for(const fn of [newTask,editNote,drink,sleepForm,remind,linkNotes,quickMenu,writeJournal,()=>detail(1),()=>config(1),searchBox]){
  fn();check($('dialog').innerHTML);closeBox()
 }
 const sf=fields({bed:dateCode(stamp(-1)),start:'23:30',wake:dateCode(now),end:'07:30',awake:10,quality:'一般',memo:''})
 nights.length=0;saveSleep(sf);assert.equal(sleep.min,470);saveSleep(sf);assert.equal(nights.length,1)
 saveSleep({...sf,awake:{value:600}});assert.equal(nights.length,1)
 saveSleep({...sf,awake:{value:30}},0);assert.equal(sleep.min,450)
 ask('侧栏导航');assert.equal(chat.at(-1)[1],0)
 storeArt(0,{reason:{value:'review'},querySelectorAll:()=>[{value:0},{value:1}]})
 assert.equal(notes.filter(n=>n[3]===0).length,1)
 for(project of [0,1])assert(calendar().includes(art[0][0]))
 console.log('Orbit checks passed: navigation, views, date boundaries, forms, sleep and references')
}`,ctx)
