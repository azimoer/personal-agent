// Fictional review data. Day offsets keep the example useful on any review date.
function loadExamples(){
 projects.push('城市漫游 App','春日品牌季')
 const schedule=[
 ['09:00','交互稿内部评审',true,-5,'城市漫游 App'],
 ['15:00','建立地图标注规范',true,-5,'城市漫游 App'],
 ['10:30','访谈记录归类',true,-4,'城市漫游 App'],
 ['14:30','对比两组导航动效',true,-3,'Orbit'],
 ['09:30','检查长标题与大字号',true,-2,'Orbit'],
 ['16:30','收集印刷色样',true,-2,'春日品牌季'],
 ['11:00','定稿主视觉色板',true,-1,'春日品牌季'],
 ['10:30','原型可用性测试',false,1,'城市漫游 App'],
 ['14:00','整理测试反馈',false,1,'城市漫游 App'],
 ['09:00','春日海报第一轮评审',false,2,'春日品牌季'],
 ['13:00','输出深浅两套图标',false,3,'Orbit'],
 ['10:00','地图页开发交付',false,4,'城市漫游 App'],
 ['14:00','动效样片确认',false,5,'春日品牌季'],
 ['15:30','小尺寸图标走查',false,7,'Orbit'],
 ['11:00','城市漫游 1.0 复盘',false,9,'城市漫游 App'],
 ['14:30','校对白色打样稿',false,12,'春日品牌季'],
 ['16:00','归档品牌视觉资产',false,-9,'视觉研究'],
 ['10:00','项目启动会',true,-12,'Orbit']
 ]
 tasks.push(...schedule)
 tasks[1][5]='高';tasks[1][6]=dateCode(now)
 tasks[2][5]='高';tasks[2][6]=dateCode(stamp(1))
 tasks[3][4]='春日品牌季'
 const add=(title,project,text,tag,asset)=>{
  tags.push(tag)
  return notes.push([title,project,text,asset])-1
 }
 art.push(['城市漫游 · 路线卡','界面','地图上只展示下一站、距离和剩余时间。'])
 const map=add('地图卡片的三种状态','城市漫游 App','收起时只留下一站和步行距离。轻扫展开路线摘要，再次上拉显示沿途地点。\n\n测试重点：单手操作时，返回地图是否需要重复拖动？','地图 手势 交互',3)
 const key=add('主视觉配色实验','春日品牌季','用暖橙色表现傍晚的光，深紫色收住画面的底部。\n\n在浅色背景上试了两版标题。保留深色字，先看信息，再看图形。','色彩 海报',1)
 const margin=add('卡片间距与对齐规则','Orbit','主面板左右留白保持一致。工作台模块标题对齐，摘要控制在两行以内。\n\n下一次评审：用长项目名和窄窗口验证换行。','界面 间距')
 const idea=add('把路过的店铺存成散步路线','城市漫游 App','可以把沿路拍的招牌按步行顺序排成一条线，点开某一站就能回看那天的照片。','灵感 地图')
 const poster=add('海报的标题放在哪里？','春日品牌季','先用一行大字确定视觉重心，次要信息沿网格右侧对齐。','版式 字体',2)
 const decision=add('工作台为何采用两排布局','Orbit','目标是先看见今天要做什么，再找到资料。\n\n项目任务占上排一半。保留右侧两列给日志和知识库，减少跨模块查找时的跳转。\n\n验证：在 13 英寸笔记本上检查六块内容能否同时辨认。','决策 工作台')
 relations.push([map,idea],[key,poster],[margin,decision],[decision,0],[margin,1],[poster,2])
 recent.unshift({i:idea,title:notes[idea][0],type:'想法 · 今天 10:42'},
  {task:1,title:tasks[1][1],type:'待办 · 今天 09:18'},
  {i:key,title:notes[key][0],type:'设计参考 · 昨天 18:07'})
 recent.push({i:map,title:notes[map][0],type:'笔记 · 本周',archived:true})
 journals.push(['本周 · 周三','在公园做了一次声音采集','树叶、脚步和自行车铃声。下次把这段声音配给城市漫游的路线回放。'])
 memories.push('设计评审时，先展示用户路径和关键交互，再展开视觉细节。')
 ;[435,470,408,495,455,486,470].forEach((min,i)=>{
  const wake=dateCode(stamp(i-6)),bed=dateCode(stamp(i-7))
  const from=Date.parse(bed+'T23:30'),to=from+(min+10)*60000
  nights.unshift({wake,bed,start:'23:30',end:new Date(to).toTimeString().slice(0,5),from,to,min,awake:10,quality:'较好',memo:'演示记录，可编辑',sample:true})
 })
 sleep={min:nights[0].min}
}
loadExamples()

function mapPoster(){
 return `<svg class="art" viewBox="0 0 260 260" preserveAspectRatio="xMidYMid slice">
 <rect width="260" height="260" fill="#e6ebdc"/>
 <path d="M-12 20L80 106T133 188L239 284" stroke="#b6dceb" fill="none" stroke-width="30"/>
 <path d="M-10 119L139 62L290 101M49 -10L81 95L46 260M236 -15L139 62L177 260M0 173L275 124M124 0L130 60L11 251" stroke="white" stroke-width="8" fill="none"/>
 <path d="M56 151L81 95L139 62L193 76" fill="none" stroke="#635eb6" stroke-width="5" stroke-linejoin="round"/>
 <circle cx="56" cy="151" r="8" stroke="white" stroke-width="4" fill="#635eb6"/>
 <circle cx="193" cy="76" r="9" stroke="white" stroke-width="4" fill="#dd693e"/>
 <rect x="23" y="166" width="214" height="67" rx="15" fill="#fff"/>
 <text x="38" y="192" font-size="14" fill="#242633">滨河步道</text>
 <text x="38" y="211" font-size="11" fill="#606277">步行 12 分钟 · 850 m</text>
 <circle cx="204" cy="199" r="17" fill="#635eb6"/><path d="M197 205L210 192M200 192H210V202" fill="none" stroke="white" stroke-width="2"/>
 </svg>`
}
