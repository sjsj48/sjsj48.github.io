// Only the sandbox launcher participates in the session. No changes to the live homepage.
const $=id=>document.getElementById(id)
const here=location.pathname+location.search
document.querySelectorAll('a[href^="#"]').forEach(a=>a.href=here+a.hash)
const storeKey='sjsj48.crystal.preview.awake'
const awake=()=>document.documentElement.classList.contains('pal-awake')
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
let busy=false,count=0,last=0,frame,serial=0,timeout,state='',petAnimation
const pet=()=>$('pet-preview')?.shadowRoot
function sync(){
  try{sessionStorage.setItem(storeKey,awake()?'1':'0')}catch{}
  $('pats').textContent=awake()?'小水晶来啦！带她去看楼阁吧。':'连续点五次头像，召唤小水晶。'
}
new MutationObserver(sync).observe(document.documentElement,{attributeFilter:['class']})
function summon(){
  if(busy||awake())return
  if(pet()){pet().getElementById('start').click();return}
  busy=true
  const js=document.createElement('script')
  js.src='/scripts/interaction/crystal-companion-v18.js?v=crystal22'
  js.onload=()=>{busy=false;sync();if(pending&&frame&&state==='orbit'&&!$('panel').open)enter(true)}
  js.onerror=()=>{busy=false;$('pats').textContent='没连上，再摸五次试试。'}
  document.head.append(js)
}
document.querySelector('.portrait-frame').onclick=()=>{
  if(awake()||busy)return
  const now=performance.now()
  count=now-last<3000?count+1:1;last=now
  $('pats').textContent='摸摸头　'+count+' / 5'
  if(count===5){count=0;pending=true
    try{sessionStorage.setItem(handoff,'1')}catch{}
    summon()}
}
const handoff='sjsj48.crystal.handoff'
let pending=false
try{
  pending=sessionStorage.getItem(handoff)==='1'
  if(pending||sessionStorage.getItem(storeKey)==='1')summon()
}catch{}
function hidePal(value){
  if($('pet-preview'))$('pet-preview').hidden=value

}
function status(text=''){
  $('note').textContent=text;$('note').hidden=!text
}
function send(action){frame?.contentWindow?.postMessage({type:'moonrise',action},location.origin)}
function closeWorld(){
  serial++;clearTimeout(timeout)
  $('panel').close()
  $('stage').classList.remove('playing')
  petAnimation?.cancel()
  if(frame){
    try{frame.contentWindow.stopCrystal?.()}catch{}
    frame.remove();frame=null
  }
  hidePal(false)
  $('ask').hidden=$('quit').hidden=true
  $('chrome').hidden=false
  $('walkBtn').disabled=false
  $('walkBtn').querySelector('span').textContent='重新进入'
  $('hint').textContent='再次进入即可恢复三维场景'
  document.querySelector('.bar').hidden=true
  status();state='closed'
}
function fail(){
  closeWorld()
  status('加载失败，请检查网络或 WebGL 2 后重试。')
}
function openWorld(play=false){
  if(frame)return
  state=play?'reopen':'loading'
  frame=document.createElement('iframe')
  frame.title='新岁同游三维建筑'
  frame.allowFullscreen=true
  frame.src='/scripts/preview/crystal/viewer.html?v=16'
  $('model').append(frame)
  $('walkBtn').disabled=true
  $('hint').textContent='正在加载建筑…'
  $('walkBtn').querySelector('span').textContent='点亮楼阁中…'
  timeout=setTimeout(fail,45000)
}
function route(){
  closeWorld()
  const home=location.hash==='#home'
  $('home').hidden=!home;$('stage').hidden=home
  if(!home)openWorld()
}
async function enter(invite=false){
  if(state!=='orbit')return
  if(invite){
    pending=false
    try{sessionStorage.removeItem(handoff)}catch{}
  }
  state='entering';$('walkBtn').disabled=true
  const id=serial,actor=pet()?.getElementById('pet')
  if(invite&&actor&&!reduced){
    status('哇！这里居然可以进去诶！')
    const b=actor.getBoundingClientRect()
    const dx=innerWidth*.50-b.x-b.width/2,dy=innerHeight*.5-b.y-b.height/2
    const steps=[{offset:0,translate:'0px 0px'},{offset:.23,translate:'0px -14px',rotate:'-9deg'}]
    for(let i=1;i<=10;i++)steps.push({offset:.23+.042*i,translate:dx*i*.065+'px '+(-12*(i%2))+'px',rotate:(i%2?6:-6)+'deg'})
    // A short anticipation, then follow a parabolic arc into the model.
    for(let i=0;i<=18;i++){
      const t=i/18,x=dx*(.65+.35*t),y=dy*t-4*t*(1-t)*Math.min(168,innerHeight*.21)
      steps.push({offset:.66+.34*t,translate:x+'px '+y+'px',rotate:(-12*Math.sin(Math.PI*t))+'deg',
        scale:String(1-.94*t*t),opacity:Math.min(1,4*(1-t))})
    }
    petAnimation=actor.animate(steps,{duration:2080,fill:'forwards'})
    await petAnimation.finished.catch(()=>{})
    if(id!==serial)return
  }
  status('穿过月光，进入楼阁…')
  hidePal(true);petAnimation?.cancel()
  $('stage').classList.add('playing')
  $('chrome').hidden=true
  $('quit').hidden=false
  frame.contentWindow.inviting=invite
  send('walk')
  timeout=setTimeout(fail,25000)
}
function accept(){
  if(state!=='invite')return
  $('ask').hidden=true;state='play'
  frame.contentWindow.beginAdventure()
  frame.focus()
}
window.addEventListener('message',e=>{
  if(!frame||e.source!==frame.contentWindow||e.origin!==location.origin)return
  const s=e.data
  if(s?.type==='invite.accept')return accept()
  if(s?.type==='invite.show'&&state==='invite'){$('ask').hidden=false;return}
  if(state==='play'&&s?.type==='open.manual')return openPanel(false)
  if(state==='play'&&s?.type==='open.skin')return openPanel(true)
  if(s?.type==='leave')return closeWorld()
  if(s?.type!=='moonrise-state')return
  if(s.error||s.walkFailed)return fail()
  if(!s.ready)return
  document.querySelector('[data-cmd=toggle]').setAttribute('aria-pressed',!!s.rotating)
  if(s.walking&&state==='entering'){
    clearTimeout(timeout);status()
    state=frame.contentWindow.inviting?'invite':'play'
    frame.focus()
  }else if(state==='loading'||state==='reopen'){
    clearTimeout(timeout)
    const repeat=state==='reopen'
    state='orbit';status()
    $('hint').textContent='拖动环览 · 滚轮或双指缩放'
    $('walkBtn').disabled=false;$('walkBtn').querySelector('span').textContent='进入方块世界'
    document.querySelector('.bar').hidden=false
    if($('panel').open)send('pause')
    if(repeat)enter()
    else if(pending&&awake()&&!$('panel').open)enter(true)
  }
})
$('decline').onclick=()=>{
  $('ask').hidden=$('quit').hidden=true
  $('stage').classList.remove('playing')
  hidePal(false);$('chrome').hidden=false
  state='orbit';$('walkBtn').disabled=false;send('walk')
}
$('accept').onclick=accept
$('quit').onclick=closeWorld
$('walkBtn').onclick=()=>frame?enter():openWorld(true)
document.querySelectorAll('[data-cmd]').forEach(b=>b.onclick=()=>send(b.dataset.cmd))
window.addEventListener('hashchange',route)
window.addEventListener('pagehide',closeWorld)
window.addEventListener('pageshow',e=>{if(e.persisted)route()})
