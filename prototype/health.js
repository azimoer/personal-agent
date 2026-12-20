const nights=[]
let workHours=['09:00','18:00'],snoozed=0
function health(){
 const week=seq(7,i=>{
  const key=dateCode(stamp(i-6))
  const min=nights.filter(n=>n.wake===key).reduce((sum,n)=>sum+n.min,0)
  return '<div><i style="height:'+Math.round(Math.min(min/6,115))+'px"></i><small>'+(min?(min/60).toFixed(1)+'h':'—')+'</small><br><small>'+key.slice(5)+'</small></div>'
 })
 return `<h1>健康中心</h1>${metrics()}
 <div class="grid"><section class="card"><h2>工作提醒</h2>
 ${['起身活动','饮水','远眺'].map((t,i)=>'<div class="line row">'+t+btn(timers[i]?timers[i]+' 分钟':'已关闭','config('+i+')','push')+'</div>').join('')}
 <div class="line row">工作时段 ${btn(workHours.join(' – '),'hoursForm()','push')}</div>
 ${btn('预览合并提醒','remind()','primary')}
 <p class="meta">${snoozed>Date.now()?'模拟稍后提醒 · '+new Date(snoozed).toLocaleTimeString():'仅预览提醒流程，不会发送系统通知'}</p>
 </section><section class="card"><h2>七日睡眠</h2><div class="nights">${week}</div>
 ${btn('＋ 记录睡眠','sleepForm()')}<p class="meta">按起床日汇总，补录时会替换重叠的示例。</p></section></div>
 <section class="card"><h2>睡眠记录</h2>${nights.map((n,i)=>'<div class="row line"><strong>'+n.wake+(n.sample?' · 示例':'')+'</strong>'+n.start+' – '+n.end+' · '+Math.floor(n.min/60)+'时 '+n.min%60+'分 · '+esc(n.quality)+btn('编辑','sleepForm('+i+')','flat push')+btn('删除','deleteSleep('+i+')','flat')+'</div>').join('')||'<small>可补录历史睡眠，或在同一天添加多次休息。</small>'}</section>`
}
function hoursForm(){
 modal('工作时段','<form onsubmit="event.preventDefault();workHours=[this.start.value,this.end.value];closeBox();render()">开始<input name="start" type="time" required value="'+workHours[0]+'">结束<input name="end" type="time" required value="'+workHours[1]+'"><button>保存</button></form>')
}
function drink(){
 modal('记录饮水',`<form onsubmit="event.preventDefault();water.push(+this.ml.value);closeBox();render()">
 毫升<input name="ml" type="number" min="1" value="250" required><button class="primary">添加</button>
 ${[100,350,500].map(v=>btn('+'+v,'water.push('+v+');closeBox();render()')).join(' ')}</form><br>
 ${water.length?btn('撤销上一杯 '+water.at(-1)+' ml','water.pop();closeBox();render()'):''}
 ${water.map((v,i)=>'<form class="line row" onsubmit="event.preventDefault();water['+i+']=+this.ml.value;closeBox();render()">第 '+(i+1)+' 杯 <input name="ml" type="number" min="1" style="width:110px;margin:0" required value="'+v+'"> ml<button class="push">更正</button></form>').join('')}`)
}
function sleepForm(i=-1){
 const n=nights[i]||{bed:dateCode(stamp(-1)),wake:dateCode(now),start:'23:30',end:'07:30',awake:0}
 modal('手动记录睡眠',`<form onsubmit="event.preventDefault();saveSleep(this,${i})">
 <div class="pair"><label>入睡日期<input name="bed" type="date" required value="${n.bed}"></label><label>入睡时间<input name="start" type="time" required value="${n.start}"></label></div>
 <div class="pair"><label>起床日期<input name="wake" type="date" required value="${n.wake}"></label><label>起床时间<input name="end" type="time" required value="${n.end}"></label></div>
 <div class="pair"><label>清醒分钟<input name="awake" type="number" min="0" required value="${n.awake}"></label>
 <label>自评质量<select name="quality">${['未评价','较好','一般','较差'].map(t=>'<option '+(t===n.quality?'selected':'')+'>'+t+'</option>').join('')}</select></label></div>
 备注<textarea name="memo">${esc(n.memo||'')}</textarea><p id="err" role="alert"></p><button class="primary">保存</button></form>`)
}
function saveSleep(f,i=-1){
 const n=Object.fromEntries(['bed','start','wake','end','awake','quality','memo'].map(k=>[k,f[k].value]))
 n.from=Date.parse(n.bed+'T'+n.start);n.to=Date.parse(n.wake+'T'+n.end)
 n.min=(n.to-n.from)/60000-Number(n.awake)
 if(!(n.min>0)||Number(n.awake)<0){$('#err').textContent='请检查起止日期、时间与清醒分钟';return}
 const overlaps=prev=>prev.from<n.to&&prev.to>n.from
 if(nights.some((prev,j)=>j!==i&&!prev.sample&&overlaps(prev))){$('#err').textContent='与已有记录重叠，请编辑已有记录';return}
 if(i<0)nights.push(n);else nights[i]=n
 for(let j=nights.length-1;j>=0;j--)if(nights[j].sample&&overlaps(nights[j]))nights.splice(j,1)
 updateSleep()
}
function deleteSleep(i){modal('删除这条睡眠记录？',btn('确认删除','nights.splice('+i+',1);updateSleep()'))}
function updateSleep(){
 nights.sort((a,b)=>b.to-a.to)
 const min=nights.filter(n=>n.wake===dateCode(now)).reduce((s,n)=>s+n.min,0)
 sleep=min?{min}:null;closeBox();render()
}
