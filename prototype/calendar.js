const stamp=d=>new Date(now.getFullYear(),now.getMonth(),now.getDate()+d)
const dateCode=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
const offset=iso=>(Date.parse(iso)-Date.parse(dateCode(now)))/86400000
const dateLabel=d=>stamp(d).toLocaleDateString('zh-CN',{month:'short',day:'numeric',weekday:'short'})
const monday=d=>d-(stamp(d).getDay()+6)%7
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const weekday='一二三四五六日'
let mode='日',selected=0,project=-1,anchor=null
const projects=['Orbit','视觉研究','个人']
const archived=new Set()
tasks.forEach((t,i)=>t.push(0,i===3?'视觉研究':'Orbit'))
tasks.push(['10:00','海报配色实验',false,1,'视觉研究'],['16:30','原型走查',false,2,'Orbit'],['14:00','整理上周素材',true,-1,'视觉研究'])
function choose(d,view=mode){selected=d;anchor=null;mode=view;render()}
function showTask(i){project=-1;selected=tasks[i][3];mode='日';anchor=null;go(9)}
function moveDate(n){
 const d=stamp(selected)
 if(mode==='月'){
  anchor??=d.getDate()
  const last=new Date(d.getFullYear(),d.getMonth()+n+1,0)
  last.setDate(Math.min(anchor,last.getDate()))
  selected=offset(dateCode(last))
 }else selected+=n*(mode==='周'?7:1)
 render()
}
function matchesProject(t){return project<0?!archived.has(t[4]):t[4]===projects[project]}
function events(k){
 return tasks.map((t,i)=>({t,i})).filter(({t})=>matchesProject(t)&&t[3]===k)
 .sort((a,b)=>(a.t[0]==='待定'?'':a.t[0]).localeCompare(b.t[0]==='待定'?'':b.t[0]))
}
function eventChip({t,i}){
 const label=(t[2]?'✓ ':'')+(t[5]==='高'?'! ':'')+(t[0]==='待定'?'':t[0]+' ')+t[1]
 return '<button class="chip clip color'+(projects.indexOf(t[4])%3)+(t[2]?' done':'')+'" title="'+attr(t[4]+' · '+label)+'" onclick="newTask('+i+')">'+esc(label)+'</button>'
}
function monthView(compact){
 const first=selected-stamp(selected).getDate()+1,start=monday(first)
 const end=offset(dateCode(new Date(stamp(first).getFullYear(),stamp(first).getMonth()+1,0)))
 const n=Math.ceil((end-start+1)/7)*7
 return '<div class="monthGrid" style="--weeks:'+n/7+'">'+seq(7,i=>'<small>'+weekday[i]+'</small>')+seq(n,j=>{
  const k=start+j,list=events(k)
  const cls='cell'+(k<first||k>end?' out':'')+(k===selected?' picked':'')+(k===0?' current':'')
  const dots=list.slice(0,3).map(({t})=>'<i class="color'+projects.indexOf(t[4])%3+'"></i>').join('')
  return '<div class="'+cls+'"><button class="number" aria-label="'+dateLabel(k)+'，'+list.length+'项，查看当天" onclick="choose('+k+',\'日\')"><span>'+stamp(k).getDate()+'</span>'+(compact?'<div>'+dots+'</div>':'')+'</button>'+
  (compact?'':list.slice(0,n===42?1:2).map(eventChip).join('')+(list.length>(n===42?1:2)?btn('另 '+(list.length-(n===42?1:2))+' 项',"choose("+k+",'日')",'flat more'):''))+'</div>'
 })+'</div>'
}
function weekView(compact){
 const start=monday(selected)
 const head=seq(7,i=>btn(weekday[i]+'<strong>'+stamp(start+i).getDate()+'</strong>',"choose("+(start+i)+",'日')",'weekDay '+(start+i===selected?'sel':'')+(start+i===0?' current':'')))
 const groups=compact?['全天','上午','下午','晚上']:['全天',...Array.from({length:24},(_,i)=>String(i).padStart(2,'0')+':00')]
 const slot=(t)=>t[0]==='待定'?0:compact?(t[0]<'12:00'?1:t[0]<'18:00'?2:3):1+Number(t[0].slice(0,2))
 const cells=groups.map((g,r)=>'<div class="slot" data-time="'+g+'">'+g+'</div>'+seq(7,i=>{
  const k=start+i,list=events(k).filter(({t})=>slot(t)===r)
  const time=compact?['待定','09:00','14:00','19:00'][r]:r===0?'待定':g
  return '<div class="block '+(k===selected?'picked':'')+'">'+(list.length?compact?btn(list.length+' 项',"choose("+k+",'日')",'count color'+projects.indexOf(list[0].t[4])%3):list.map(eventChip).join(''):'<button class="blank" aria-label="'+dateLabel(k)+g+' 添加任务" onclick="newTask(-1,'+k+',\''+time+'\')"></button>')+'</div>'
 })).join('')
 return '<div class="weekGrid" data-range="week'+start+'-'+project+'"><div class="weekDay"></div>'+head+cells+'</div>'
}
function dayView(compact){
 const today=events(selected)
 const due=tasks.map((t,i)=>({t,i})).filter(({t})=>matchesProject(t)&&!t[2]&&t[6]&&(offset(t[6])===selected||selected===0&&offset(t[6])<0)&&t[3]!==selected)
 const list=[...due,...today]
 function line({t,i}){
  const deadline=t[6]&&!t[2]?(offset(t[6])<0?'逾期 ': '截止 ')+t[6].slice(5):''
  return `<div class="eventLine"><time>${t[3]===selected?t[0]==='待定'?'全天':t[0]:'到期'}</time><input aria-label="完成任务" class="check" type="checkbox" ${t[2]?'checked':''} onchange="tasks[${i}][2]=this.checked;render()">${btn((t[5]==='高'?'! ':'')+esc(t[1]),'newTask('+i+')','flat clip '+(t[2]?'done':''))}<small class="clip">${esc(t[4])} ${deadline}</small></div>`
 }
 if(compact)return '<div class="agenda">'+(list.map(line).join('')||'<div class="muted">当天没有安排，可以添加任务。</div>')+'</div>'
 const all=[...due,...today.filter(({t})=>t[0]==='待定')]
 return '<div class="dayTop">'+(all.map(line).join('')||btn('＋ 添加全天任务',"newTask(-1,selected,'待定')",'flat'))+'</div><div class="weekGrid hours" data-range="day'+selected+'-'+project+'">'+seq(24,h=>{
  const hour=String(h).padStart(2,'0'),time=hour+':00'
  const group=today.filter(({t})=>t[0].slice(0,2)===hour)
  return '<div class="slot" data-time="'+time+'">'+time+'</div><div class="block">'+(group.length?group.map(line).join(''):'<button class="blank" aria-label="'+time+' 添加任务" onclick="newTask(-1,selected,\''+time+'\')"></button>')+'</div>'
 })+'</div>'
}
function calendar(compact=false){
 const d=stamp(selected),a=stamp(monday(selected)),b=stamp(monday(selected)+6)
 const short=d=>(d.getMonth()+1)+'/'+d.getDate()
 const label=mode==='月'?d.getFullYear()+' 年 '+(d.getMonth()+1)+' 月':mode==='周'?a.getFullYear()+' · '+short(a)+' – '+short(b):dateLabel(selected)
 const tabs=['月','周','日'].map(v=>btn(v,"choose(selected,'"+v+"')",mode===v?'sel':'flat')).join('')
 const options=projects.map((p,i)=>{
  const group=tasks.filter(t=>t[4]===p)
  return '<option value="'+i+'" '+(project===i?'selected':'')+'>'+esc(p)+' '+group.filter(t=>t[2]).length+'/'+group.length+(archived.has(p)?' · 已归档':'')+'</option>'
 }).join('')
 const references=notes.map((n,i)=>project>=0&&noteProjects(n).includes(projects[project])?btn(esc(n[0]),'openNote('+i+')','flat'):'').join('')
 const start=mode==='周'?monday(selected):selected
 const group=tasks.filter(t=>matchesProject(t)&&(mode==='月'?dateCode(stamp(t[3])).slice(0,7)===dateCode(d).slice(0,7):t[3]>=start&&t[3]<start+(mode==='周'?7:1)))
 return `<div class="calendar ${compact?'mini':'full'}">
 <div class="calbar"><button aria-label="上一${mode}" onclick="moveDate(-1)">‹</button><strong>${label}</strong><button aria-label="下一${mode}" onclick="moveDate(1)">›</button>${btn('今天','choose(0)','flat')}<div class="seg">${tabs}</div></div>
 <div class="calendarBody">${mode==='月'?monthView(compact):mode==='周'?weekView(compact):dayView(compact)}</div>
 <div class="foot"><select aria-label="项目筛选" onchange="project=+this.value;render()"><option value="-1">全部项目</option>${options}</select><small>完成 ${group.filter(t=>t[2]).length}/${group.length}</small>${btn('＋ 任务','newTask()','primary')}</div>
 ${compact?'':references?'<div>项目参考 '+references+'</div>':''}</div>`
}
function planner(){
 return '<div class="row"><h1>项目任务</h1>'+btn('项目管理','manageProjects()','push')+btn('＋ 项目','newProject()')+'</div><section class="card">'+calendar()+'</section>'
}
function manageProjects(){
 modal('项目管理',projects.map((p,i)=>'<div class="row line">'+btn(esc(p),'project='+i+';closeBox();render()','flat')+btn(archived.has(p)?'恢复':'归档','toggleArchive('+i+')','push')+'</div>').join('')+'<small>归档后从全部项目排期隐藏，仍可单独筛选。</small>')
}
function toggleArchive(i){
 const p=projects[i];archived.has(p)?archived.delete(p):archived.add(p)
 project=-1;closeBox();render();manageProjects()
}
function newProject(){
 modal('创建项目','<form onsubmit="event.preventDefault();addProject(this.entry.value)"><input name="entry" placeholder="项目名称" required><small id="warn"></small><button class="primary">创建</button></form>')
}
function addProject(value){
 const p=value.trim()
 if(!p||projects.includes(p)){$('#warn').textContent='请填写不重复的项目名';return}
 project=projects.push(p)-1;closeBox();render()
}
function projectOptions(current){
 return projects.map(p=>'<option '+(p===current?'selected':'')+'>'+esc(p)+'</option>').join('')
}
function newTask(i=-1,k=selected,time='15:00',title=''){
 const t=tasks[i]||[time,title,false,k,projects[project]||'Orbit']
 modal(i<0?'添加任务':'编辑任务',`<form onsubmit="event.preventDefault();commitTask(this,${i})">
  任务<input name="task" required value="${attr(t[1])}">
  所属项目<select name="project">${projectOptions(t[4])}</select>
  <div class="pair"><label>计划日期<input type="date" required name="date" value="${dateCode(stamp(t[3]))}"></label>
  <label>时间 · 留空为全天<input type="time" name="time" value="${t[0]==='待定'?'':t[0]}"></label></div>
  <div class="pair"><label>优先级<select name="priority">${['普通','高','低'].map(p=>'<option '+(p===t[5]?'selected':'')+'>'+p+'</option>').join('')}</select></label>
  <label>截止日期<input name="due" type="date" value="${t[6]||''}"></label></div>
  <label><input type="checkbox" name="finished" ${t[2]?'checked':''}> 已完成</label>
  <button class="primary" style="float:right">保存任务</button></form>`)
}
function commitTask(f,i){
 selected=offset(f.date.value);anchor=null
 const t=[f.time.value||'待定',f.task.value,f.finished.checked,selected,f.project.value,f.priority.value,f.due.value]
 if(i<0)tasks.push(t)
 else{tasks[i]=t;recent.forEach(r=>{if(r.task===i)r.title=t[1]})}
 if(project>=0||archived.has(t[4]))project=projects.indexOf(t[4])
 closeBox();render()
}
