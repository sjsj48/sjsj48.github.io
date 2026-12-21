// Keep only the chosen 64px texture for this tab. Never send credentials to a skin service.
const skinKey='sjsj48.crystal.visitor.v1'
const panel=$('panel')
let selected=null,candidate=null,request=null,saving=false
const instructions={
  desktop:[
    ['单击锁定鼠标，移动转向','Esc|释放鼠标'],
    ['前进 / 左移 / 后退 / 右移','W|A|S|D'],
    ['跳跃 / 潜行 / 疾跑','空格|Shift|Ctrl'],
    ['全屏','@full'],
    ['切换视角','F5|V'],
    ['自由观察时上升 / 下降','空格|Shift'],
    ['与小水晶打招呼 / 开关导览','E|G'],
    ['操作帮助 / 访客皮肤','H|K'],
    ['回出生点 / 退出探索','R|X']
  ],
  mobile:[
    ['移动，推到底疾跑','左手拖动摇杆'],
    ['全屏','@full'],
    ['转动视角','任意空白处拖动'],
    ['跳跃 / 按住潜行','@jump|@down'],
    ['切换视角','@view'],
    ['自由观察时上升 / 下降','@jump|@down'],
    ['打招呼 / 开关导览','@talk|@guide'],
    ['操作帮助 / 访客皮肤','@book|@shirt'],
    ['回出生点 / 退出探索','@reset|@exit']
  ]
}
function tutorial(device){
  for(const id in instructions)$(id).setAttribute('aria-pressed',device===id)
  const rows=instructions[device].map(([tip,keys])=>{
    const row=document.createElement('p'),lhs=document.createElement('span'),rhs=document.createElement('span')
    lhs.textContent=tip
    for(const value of keys.split('|')){
      const icon=value.startsWith('@')
      const node=document.createElement(icon?'i':value.length>5?'span':'kbd')
      if(icon)node.dataset.icon=value.slice(1)
      else node.textContent=value
      rhs.append(node)
    }
    row.append(lhs,rhs)
    return row
  })
  $('steps').replaceChildren(...rows)
  icons($('steps'))
}
for(const device in instructions)$(device).onclick=()=>tutorial(device)
function openPanel(skin){
  if(panel.open||!['play','orbit','closed','loading'].includes(state))return
  $('panelTitle').textContent=skin?'访客皮肤':'操作帮助'
  $('manualPage').hidden=skin;$('skinPage').hidden=!skin
  if(skin){
    $('playerName').value=selected?.name||''
    preview(selected)
    report(selected?'当前穿着这套皮肤。':'输入玩家名，先预览再穿上。')
  }else tutorial(matchMedia('(pointer:coarse)').matches?'mobile':'desktop')
  if(state!=='loading')send('pause')
  panel.showModal()
  panel.scrollTop=0
}
$('manual').onclick=()=>openPanel(false)
$('closet').onclick=()=>openPanel(true)
$('dismiss').onclick=$('gotIt').onclick=()=>panel.close()
panel.addEventListener('cancel',e=>{if(saving)e.preventDefault()})
panel.addEventListener('click',e=>{
  if(e.target!==panel||saving)return
  const b=panel.getBoundingClientRect()
  if(e.clientX<b.x||e.clientX>b.right||e.clientY<b.y||e.clientY>b.bottom)panel.close()
})
panel.addEventListener('close',()=>{
  request?.abort();request=null
  if(state==='orbit'||state==='play')send('resume')
  if(state==='orbit'&&pending&&awake())enter(true)
  if(state==='play'){frame.focus();frame.contentDocument.querySelector('canvas')?.focus({preventScroll:true})}
})
function readSelection(){
  try{
    const s=JSON.parse(sessionStorage.getItem(skinKey))
    if(s&&typeof s.name==='string'&&/^[A-Za-z0-9_]{1,16}$/.test(s.name)&&typeof s.slim==='boolean'&&
       typeof s.url==='string'&&s.url.length<90000&&/^data:image\/png;base64,[a-zA-Z0-9+/]+=*$/.test(s.url))return s
  }catch{}
  return null
}
function select(s){
  selected=s
  $('skinName').textContent=s?.name||'访客皮肤'
  $('closet').title=s?'访客皮肤 · '+s.name:'更换访客皮肤'
  try{if(s)sessionStorage.setItem(skinKey,JSON.stringify(s));else sessionStorage.removeItem(skinKey)}catch{}
}
select(readSelection())
window.currentVisitor=()=>selected
function report(msg,error=false){
  $('skinStatus').textContent=msg
  $('skinStatus').classList.toggle('error',error)
}
function refreshControls(){
  $('lookup').disabled=$('playerName').disabled=!!request||saving
  $('lookup').lastElementChild.textContent=request?'读取中…':'读取正版皮肤'
  $('defaultSkin').disabled=(!selected&&!candidate)||saving||!!request
  $('wear').disabled=!candidate||candidate===selected||!!request||saving
  $('dismiss').disabled=saving
}
let back=false
$('rotateSkin').onclick=()=>{back=!back;preview(candidate,true)}
async function preview(s,rotate=false){
  if(!rotate)back=false
  $('rotateSkin').hidden=!s
  $('rotateSkin').textContent=back?'查看正面':'查看背面'
  $('outfit').setAttribute('aria-label',back?'皮肤背面':'皮肤正面')
  candidate=s;refreshControls()
  $('outfitName').textContent=s?.name||'默认访客'
  const ctx=$('outfit').getContext('2d')
  ctx.clearRect(0,0,16,32)
  if(!s){
    const rect=(c,...r)=>{ctx.fillStyle=c;ctx.fillRect(...r)}
    rect('#d79764',4,0,8,8);rect('#203553',4,0,8,2);rect('#233047',4,3,8,3)
    rect('#90ffff',6,4,1,1);rect('#90ffff',9,4,1,1)
    rect('#118c92',1,8,14,12);rect('#1bc0bf',4,8,8,12);rect('#354765',4,20,8,12)
    return
  }
  const image=new Image()
  image.src=s.url
  try{await image.decode()}catch{
    if(candidate===s){preview(null);report('皮肤图片加载失败，请重新读取。',true)}
    return
  }
  if(candidate!==s)return
  const w=s.slim?3:4
  // Front of both the base and outer layers, including slim arm and sleeve UVs.
  for(const [x,y,a,b,u,v,U,V] of [
    [4,0,8,8,8,8,40,8],[4,8,8,12,20,20,20,36],
    [4-w,8,w,12,44,20,44,36],[12,8,w,12,36,52,52,52],
    [4,20,4,12,4,20,4,36],[8,20,4,12,20,52,4,52]
  ]){
    const depth=y===0?8:4
    const du=back?a+depth:0,dest=back?16-x-a:x
    ctx.drawImage(image,u+du,v,a,b,dest,y,a,b)
    ctx.drawImage(image,U+du,V,a,b,dest,y,a,b)
  }
}
$('findSkin').onsubmit=async e=>{
  e.preventDefault()
  if(request||saving)return
  const task=request=new AbortController()
  refreshControls();report('正在查找公开皮肤…')
  try{
    const {lookup}=await import('./skin.js?v=16')
    const {url,name,slim}=await lookup($('playerName').value,task.signal)
    if(request!==task)return
    report((slim?'纤细':'经典')+'手臂 · 预览中')
    await preview({name,slim,url})
  }catch(e){
    if(request===task){preview(selected);report(e instanceof TypeError?'暂时无法加载，请稍后重试。':e.message,true)}
  }finally{if(request===task){request=null;refreshControls()}}
}
$('playerName').oninput=()=>{
  if(candidate!==selected)preview(selected)
  report('输入玩家名，先预览再穿上。')
}
async function wear(s){
  if(saving||request)return
  saving=true;refreshControls()
  try{
    await frame?.contentWindow?.applyVisitor?.(s)
    select(s)
    panel.close()
  }catch{report('更换失败，已保留原皮肤。请重试。',true)}
  finally{saving=false;refreshControls()}
}
$('wear').onclick=()=>wear(candidate)
$('defaultSkin').onclick=()=>wear(null)
route()
