const pages={0:home,6:desk,7:logs,9:planner,2:knowledge,3:design,4:health,11:life,13:settings}
let logMode='全部',noteFilter='',profile=['Xu Fan','UI / 交互设计师 · 视觉设计'],memoryOn=true,scope='全部笔记'
const memories=[],relations=[[0,1]],tags=['交互 导航','交互 信息架构','视觉 排版']
function logs(){
 const list=recent.map((r,i)=>({r,i})).filter(({r})=>logMode==='全部'||(logMode==='已归档'?r.archived:logMode==='待整理'?!r.archived:r.task!=null))
 return '<div class="row"><h1>日志记录</h1>'+btn('回首页记录','go(0)','push')+'</div><div class="row">'+['全部','待整理','已归档','待办'].map(t=>btn(t,'logMode=this.textContent;render()',t===logMode?'sel':'flat')).join('')+'</div><section class="card list">'+(list.map(({r,i})=>'<div class="logLine">'+rows([r])+btn(r.archived?'恢复':'归档','recent['+i+'].archived=!recent['+i+'].archived;render()','flat')+'</div>').join('')||'<p>当前没有记录</p>')+'</section>'
}
function noteProjects(n){return [n[1],...(n[4]||[])]}
function knowledge(){
 const n=notes[idx]
 const linked=relations.filter(pair=>pair.includes(idx)).map(pair=>pair.find(i=>i!==idx))
 const source=n[1]==='链接'&&/^https?:\/\/\S+$/i.test(n[2])?'<a href="'+attr(n[2])+'" target="_blank" rel="noopener noreferrer">打开来源 ↗</a>':''
 return `<div class="row"><h1>知识库</h1>${btn('＋ 笔记','editNote(-1)','primary push')}</div>
 <div class="library"><section><input placeholder="搜索标题、正文或标签" value="${attr(noteFilter)}" oninput="noteFilter=this.value;document.getElementById('noteList').innerHTML=noteList()"><div id="noteList">${noteList()}</div></section>
 <section class="card"><div class="row"><small>${esc(noteProjects(n).join(" · "))}</small>${btn('编辑','editNote()','flat push')}</div>
 <h2 class="copy">${esc(n[0])}</h2>${n[3]!=null?poster(n[3]):''}<p class="copy">${esc(n[2])}</p>${source}
 <p class="meta">${esc(tags[idx]||'')}</p>
 <div class="row line"><strong>双向关联</strong>${btn('管理关联','linkNotes()','push flat')}</div>
 ${linked.map(i=>btn(esc(notes[i][0]),'openNote('+i+')','flat')).join('')||'<small>还没有关联笔记</small>'}
 </section></div>`
}
function noteList(){
 return notes.map((n,i)=>[n[0],n[1],n[2],tags[i]].join(' ').toLowerCase().includes(noteFilter.toLowerCase())?
 btn(esc(n[0])+'<br><small>'+esc(tags[i]||n[1])+'</small>','openNote('+i+')',idx===i?'sel':'flat'):'').reverse().join('')||'没有匹配笔记'
}
function editNote(i=idx,text=''){
 const n=notes[i]||['','笔记',text]
 modal('笔记',`<form onsubmit="event.preventDefault();storeNote(this,${i})">
 标题<input required name="heading" value="${attr(n[0])}">
 正文<textarea name="body" required>${esc(n[2])}</textarea>
 标签<input name="tags" placeholder="用空格分隔" value="${attr(tags[i]||'')}">
 归类<select name="topic"><option>${esc(n[1])}</option>${projectOptions(n[1])}</select>
 <button class="primary">保存</button></form>`)
}
function storeNote(f,i){
 if(i===-1){i=notes.length;recent.unshift({i,type:'笔记'})}
 notes[i]=[f.heading.value,f.topic.value,f.body.value,notes[i]?.[3],notes[i]?.[4]?.filter(p=>p!==f.topic.value)]
 tags[i]=f.tags.value
 recent.forEach(r=>{if(r.i===i)r.title=f.heading.value})
 noteFilter='';closeBox();openNote(i)
}
function linkNotes(){
 modal('管理双向关联','<form onsubmit="event.preventDefault();updateLinks(this)">'+notes.map((n,i)=>i===idx?'':'<label class="row line"><input type="checkbox" name="linked" value="'+i+'" '+(relations.some(r=>r.includes(i)&&r.includes(idx))?'checked':'')+'>'+esc(n[0])+'</label>').join('')+'<button class="primary">应用</button></form>')
}
function updateLinks(f){
 for(let i=relations.length-1;i>=0;i--)if(relations[i].includes(idx))relations.splice(i,1)
 for(const box of f.querySelectorAll(':checked'))relations.push([idx,+box.value])
 closeBox();render()
}
function detail(i){
 const a=art[i]
 modal(esc(a[0]),'<button class="flat zoom" onclick="this.classList.toggle(\'enlarge\')">'+poster(i)+'</button><small>点击图片切换放大预览 · '+a[1]+'</small><form onsubmit="event.preventDefault();storeArt('+i+',this)">收藏理由<textarea name="reason">'+esc(notes.find(n=>n[3]===i)?.[2]??a[2])+'</textarea>关联项目（可多选）'+projects.map((p,j)=>'<label class="row"><input type="checkbox" value="'+j+'" '+(notes.some(n=>n[3]===i&&noteProjects(n).includes(p))?'checked':'')+'>'+esc(p)+'</label>').join('')+'<p class="meta">解除关联只移除项目分类，保留笔记与原图。</p><button class="primary">保存参考笔记</button></form>')
}
function storeArt(i,f){
 const a=art[i],chosen=[...f.querySelectorAll(':checked')].map(el=>projects[+el.value])
 a[2]=f.reason.value
 let id=notes.findIndex(n=>n[3]===i)
 if(id<0)id=notes.length
 const existing=notes[id]
 notes[id]=[existing?.[0]||a[0],chosen[0]||'设计参考',a[2],i,chosen.slice(1)]
 const previous=recent.findIndex(r=>r.i===id)
 if(previous!==-1)recent.splice(previous,1)
 recent.unshift({i:id,title:notes[id][0],type:'设计参考 · '+new Date().toTimeString().slice(0,5)})
 closeBox();openNote(id)
}
function life(){
 return '<div class="row"><h1>生活</h1>'+btn('＋ 写日记','writeJournal()','push primary')+'</div><div class="grid"><section class="card">'+journals.map(([date,title,body],i)=>'<div class="line copy">'+btn('编辑','writeJournal('+i+')','flat right')+'<small>'+date+'</small><h2>'+esc(title)+'</h2>'+esc(body)+'</div>').join('')+'</section><section class="card"><h2>收藏语录</h2>'+([...favs].map(i=>'<div class="line">'+quotes[i].join(' · ')+btn('取消收藏','favs.delete('+i+');render()','flat')+'</div>').join('')||'在首页收藏每日一言')+'</section></div>'
}
function writeJournal(i=-1){
 const item=journals[i]||[day,'','']
 modal('生活日记','<form onsubmit="event.preventDefault();saveJournal(this,'+i+')"><input name="heading" placeholder="标题" required value="'+attr(item[1])+'"><textarea name="body" required placeholder="记下今天的生活">'+esc(item[2])+'</textarea><button class="primary">保存</button></form>')
}
function saveJournal(f,i){
 const row=[journals[i]?.[0]||day,f.heading.value,f.body.value]
 if(i<0)journals.unshift(row);else journals[i]=row
 closeBox();render()
}
function assistant(){
 const last=chat.at(-1)
 return `<div class="chat"><small>原型 · 本地笔记检索，未连接外部模型</small>
 <select aria-label="检索范围" onchange="scope=this.value;chat=[];render()"><option>全部笔记</option>${projects.map(p=>'<option '+(scope===p?'selected':'')+'>'+esc(p)+'</option>').join('')}</select>
 ${last?'<strong>'+esc(last[0])+'</strong><p class="copy">'+(last[1]<0?'未找到依据，请尝试其他关键词。':esc(notes[last[1]][2]))+'</p>'+(last[1]>=0?btn('来源 · '+esc(notes[last[1]][0]),'openNote('+last[1]+')','flat'):'')+
 btn('预览待办','newTask(-1,0,\'待定\',chat.at(-1)[0])')+(memoryOn?btn('保存为记忆…','memoryForm()','flat'):''):btn('试一试：侧栏导航',"ask('侧栏导航')",'flat')}</div>`
}
function ask(t){chat.push([t,notes.findIndex(n=>(scope==='全部笔记'||noteProjects(n).includes(scope))&&n.join('').toLowerCase().includes(t.toLowerCase()))]);render()}
function memoryForm(i=-1){
 modal('确认记忆','<form onsubmit="event.preventDefault();memories['+(i<0?memories.length:i)+']=this.body.value;closeBox();render()"><textarea name="body" required>'+esc(memories[i]??chat.at(-1)?.[0]??'')+'</textarea><button class="primary">确认保存</button></form>')
}
function settings(){
 return `<h1>设置</h1><div class="grid"><section class="card"><h2>个人档案</h2>
 <form onsubmit="event.preventDefault();profile=[this.person.value,this.role.value];this.querySelector('button').textContent='已保存'">
 姓名<input name="person" required value="${attr(profile[0])}">职业与兴趣<input name="role" value="${attr(profile[1])}"><button>保存档案</button></form></section>
 <section class="card"><h2>个人记忆</h2><label><input type="checkbox" ${memoryOn?'checked':''} onchange="memoryOn=this.checked;render()"> 允许保存记忆</label><p class="meta">仅在本次原型会话中管理，不向外发送。</p>
 ${memories.map((m,i)=>'<div class="line copy">'+esc(m)+btn('编辑','memoryForm('+i+')','flat')+btn('删除','memories.splice('+i+',1);render()','flat')+'</div>').join('')||'暂无记忆'}</section></div>
 <section class="card"><h2>提醒与数据</h2>${btn('调整工作提醒','go(4)')} ${btn('导出工作记录 JSON','exportWork()')}<p class="meta">导出笔记、关联、项目和任务。不包含图片原件、健康、记忆及个人日记。刷新会还原示例。</p></section>`
}
function exportWork(){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({notes,tags,relations,projects,archived:[...archived],tasks:tasks.map(([time,title,done,d,project,priority,due])=>({time,title,done,date:dateCode(stamp(d)),project,priority,due}))},null,2)],{type:'application/json'}))
 a.download='orbit-work.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function quickMenu(){
 modal('快捷面板 · 菜单栏预览','<p class="meta">快速记录　⌘ ⇧ L　　全局搜索　⌘ K</p>'+btn('回首页记录',"closeBox();go(0);document.querySelector('[name=entry]').focus()",'primary')+' '+btn('搜索','closeBox();searchBox()')+'<h2 style="margin-top:20px">今日健康</h2>'+metrics()+'<hr>'+btn('工作提醒','closeBox();go(4)'))
}
