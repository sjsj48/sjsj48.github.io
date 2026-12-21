import {actor,skinOf} from './actor.js?v=16'
import {terrain} from './physics.js?v=16'
import {companion} from './friend.js?v=16'

export async function createMoonriseWalk(T,world,model,states,canvas){
  const land=terrain(model,states)
  const skin=await skinOf(T)
  const pal=actor(T,world,skin)
  let player,visitorTexture,disposed=false
  async function applyVisitor(profile){
    let next
    try{
      if(profile){
        next=await new T.TextureLoader().loadAsync(profile.url)
        if(disposed||next.image.width!==64||next.image.height!==64)throw Error('Invalid visitor texture')
        next.colorSpace=T.SRGBColorSpace;next.magFilter=next.minFilter=T.NearestFilter
        next.generateMipmaps=false
      }
      const replacement=actor(T,world,next,profile?.slim??true)
      player?.dispose();visitorTexture?.dispose()
      player=replacement;visitorTexture=next
    }catch(e){next?.dispose();throw e}
  }
  try{await applyVisitor(parent.currentVisitor?.())}catch{await applyVisitor(null)}
  const ui=document.createElement('div')
  ui.id='hud';ui.hidden=true
  const actions={view:['view','第一人称'],guide:['guide','导览'],talk:['talk','招呼'],home:['reset','出生点'],full:['full','全屏'],info:['book','帮助'],closet:['shirt','皮肤']}
  ui.innerHTML='<div id="actions">'+Object.entries(actions).map(([id,[icon,name]])=>
    '<button id="'+id+'" title="'+name+'" aria-label="'+name+'"><i data-icon="'+icon+'"></i><span>'+name+'</span></button>').join('')+
    '</div><div id="joy" aria-label="移动摇杆"><i></i></div><button id="jump" aria-label="跳跃"><i data-icon="jump"></i></button><button id="duck" aria-label="潜行"><i data-icon="down"></i></button><div id="aim"></div><div id="keys">WASD 移动　·　空格跳跃　·　鼠标转向　·　H 教程</div><button id="bubble" hidden></button><div id="label" hidden>小水晶</div><div id="toast" hidden></div>'
  document.body.append(ui);window.icons?.()
  const q=id=>ui.querySelector('#'+id)
  const coarse=matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0
  ui.classList.toggle('touch',coarse)
  const abort=new AbortController()
  const listen=(on,type,fn)=>on.addEventListener(type,fn,{signal:abort.signal})
  listen(window,'pointerdown',e=>{if(e.pointerType==='touch')ui.classList.add('touch')})
  listen(window,'resize',clear)
  listen(window,'contextmenu',e=>{if(active)e.preventDefault()})
  for(const type of ['gesturestart','gesturechange','touchmove'])
    document.addEventListener(type,e=>{if(active&&e.cancelable)e.preventDefault()},{passive:false,signal:abort.signal})
  const viewNames=['第一人称','第三人称 · 背面','第三人称 · 正面','自由观察']
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
  const post=type=>parent.postMessage({type},location.origin)
  const keys=new Set(),stick={x:0,y:0}
  let active=false,invite=false,mode=0,age=0,yaw=0,pitch=.16,who,eye,free,ready=false
  let vx=0,vz=0,jump=false,drag=null,stickID=null,held=false,low=false
  let speech='',until=0,hide=0,screen=null
  function toast(text){q('toast').textContent=text;q('toast').hidden=false;hide=age+2.6}
  const npc=companion(land,pal,(text)=>{speech=text;until=age+3.6})
  function release(){
    if(document.pointerLockElement===canvas)document.exitPointerLock()
  }
  function clear(){
    keys.clear();stickID=null;stick.x=stick.y=vx=vz=0;drag=null;jump=held=low=false
    q('joy').firstElementChild.style.transform=''
  }
  function setMode(n){
    mode=n;free={x:who.x,y:eye,z:who.z}
    if(n===3)free.y+=.12
    const name=viewNames[n]
    q('view').lastElementChild.textContent='视角';q('view').setAttribute('aria-label','切换视角 · '+name);q('view').title=name
    q('aim').hidden=invite;clear()
    if(active&&!invite)toast(name)
  }
  function faceVisitor(){
    pitch=.13;setMode(2)
    toast('已换装 · 当前为正面视角')
  }
  window.applyVisitor=async profile=>{
    await applyVisitor(profile)
    if(active&&!invite)faceVisitor()
  }
  function reset(){
    who=land.body(57.5,77.5);eye=who.y+1.62;pitch=.21;yaw=0
    npc.reset();speech='';age=until=hide=0;ready=false
    setMode(0);q('toast').hidden=true
  }
  function setActive(v){
    clear();active=v;pal.root.visible=v;player.root.visible=false;ui.hidden=!v
    if(v){
      invite=!!window.inviting;reset()
      if(invite){
        for(const id of ['actions','aim','keys','joy','jump','duck'])q(id).hidden=true
      }else start()
    }else release()
  }
  function start(){
    invite=window.inviting=false
    for(const id of ['actions','aim','keys','joy','jump','duck'])q(id).hidden=false
    reset();canvas.focus({preventScroll:true})
    if(visitorTexture){
      setMode(1);toast('已换装 · 切换视角看正面')
    }else if(coarse)toast('摇杆移动 · 空白处滑动转向')
    else toast('单击锁定鼠标 · Esc 释放')
    canvas.animate([{opacity:.45},{opacity:1}],{duration:340})
  }
  window.beginAdventure=start
  function guide(){
    npc.guide();toast(npc.stop?'跟上小水晶 · '+npc.stop:'自由探索')
  }
  function talk(){
    if(invite){post('invite.accept');return}
    if(Math.hypot(npc.pos.x-who.x,npc.pos.z-who.z)>8)toast('小水晶在远处，靠近她试试')
    else npc.interact()
  }
  async function full(){
    const doc=parent.document
    try{
      if(doc.fullscreenElement||doc.webkitFullscreenElement)await (doc.exitFullscreen||doc.webkitExitFullscreen).call(doc)
      else{
        const el=doc.documentElement
        await (el.requestFullscreen||el.webkitRequestFullscreen).call(el)
      }
    }catch{toast('当前浏览器仅支持铺满窗口，可横屏体验')}
    canvas.focus()
  }
  function panel(name){
    clear();release();post('open.'+name)
  }
  for(const [id,fn] of Object.entries({view:()=>setMode((mode+1)%4),home:reset,guide,talk,bubble:talk,full,
     info:()=>panel('manual'),closet:()=>panel('skin')})){
    q(id).onclick=()=>{fn();canvas.focus({preventScroll:true})}
  }
  const codes=['KeyW','KeyA','KeyS','KeyD','Space','ShiftLeft','ShiftRight','ControlLeft','ControlRight','F5','KeyV','KeyR','KeyE','KeyG','KeyX','KeyH','KeyK']
  listen(window,'keydown',e=>{
    if(e.code==='Escape'){release();clear();return}
    if(!active||invite||!codes.includes(e.code))return
    e.preventDefault();if(e.repeat)return
    keys.add(e.code)
    if(e.code==='F5'||e.code==='KeyV')setMode((mode+1)%4)
    if(e.code==='KeyR')reset()
    if(e.code==='KeyG')guide()
    if(e.code==='KeyE')talk()
    if(e.code==='KeyH')panel('manual')
    if(e.code==='KeyK')panel('skin')
    if(e.code==='KeyX')post('leave')
    if(e.code==='Space')jump=true
  })
  listen(window,'keyup',e=>keys.delete(e.code))
  listen(window,'blur',clear)
  listen(document,'visibilitychange',()=>{if(document.hidden){clear();release()}})
  listen(document,'pointerlockchange',()=>{clear();q('keys').hidden=!!document.pointerLockElement||invite})
  function turn(dx,dy,scale){
    yaw+=dx*scale;pitch=clamp(pitch-dy*scale,-1.49,1.49)
  }
  function tryLock(){
    if(!canvas.requestPointerLock)return
    try{canvas.requestPointerLock()?.catch(()=>toast('按住画面拖动转向'))}catch{}
  }
  listen(document,'mousemove',e=>{
    if(active&&document.pointerLockElement===canvas)turn(e.movementX,e.movementY,.0024)
  })
  listen(canvas,'pointerdown',e=>{
    if(!active||drag||e.button!==0)return
    const locked=document.pointerLockElement===canvas
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,amount:0,locked}
    if(!locked)canvas.setPointerCapture(e.pointerId)
  })
  listen(canvas,'pointermove',e=>{
    if(!drag||drag.id!==e.pointerId||drag.locked||invite)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    drag.amount+=Math.hypot(dx,dy);drag.x=e.clientX;drag.y=e.clientY
    const touch=e.pointerType==='touch'
    if(touch&&Math.hypot(dx,dy)>Math.min(innerWidth,innerHeight)*.55)return
    turn(dx,dy,touch?.0055:.004)
  })
  listen(canvas,'pointerup',e=>{
    if(!drag||drag.id!==e.pointerId)return
    const {amount,locked}=drag;drag=null
    if(amount>6)return
    const x=locked?innerWidth/2:e.clientX,y=locked?innerHeight/2:e.clientY
    if(screen&&Math.abs(x-screen.x)<screen.r*.45&&Math.abs(y-screen.y)<screen.r*.64)talk()
    else if(!invite&&!locked&&e.pointerType==='mouse')tryLock()
  })
  for(const event of ['pointercancel','lostpointercapture'])
    listen(canvas,event,e=>{if(drag?.id===e.pointerId)drag=null})
  function steer(e){
    const r=q('joy').getBoundingClientRect()
    const x=(e.clientX-r.left-r.width/2)/38,y=(e.clientY-r.top-r.height/2)/38
    const k=Math.max(1,Math.hypot(x,y))
    stick.x=x/k;stick.y=y/k
    q('joy').firstElementChild.style.transform='translate('+stick.x*31+'px,'+stick.y*31+'px)'
  }
  listen(q('joy'),'pointerdown',e=>{
    if(stickID!==null)return
    stickID=e.pointerId;q('joy').setPointerCapture(stickID);steer(e)
  })
  listen(q('joy'),'pointermove',e=>{if(e.pointerId===stickID)steer(e)})
  for(const event of ['lostpointercapture','pointerup','pointercancel']){
    listen(q('joy'),event,e=>{if(e.pointerId===stickID){stickID=null;stick.x=stick.y=0;q('joy').firstElementChild.style.transform=''}})
  }
  // Each button owns its pointers independently of the camera and stick.
  for(const id of ['jump','duck']){
    const button=q(id),touches=new Set()
    listen(button,'pointerdown',e=>{
      touches.add(e.pointerId);button.setPointerCapture(e.pointerId)
      if(id==='jump')jump=held=true
      else low=true
    })
    for(const event of ['pointerup','pointercancel','lostpointercapture']){
      listen(button,event,e=>{
        if(!touches.delete(e.pointerId)||touches.size)return
        if(id==='jump')held=false
        else low=false
      })
    }
    listen(window,'blur',()=>touches.clear())
  }
  function tick(dt,quality){
    if(!active)return
    age+=dt;who.shadow=npc.pos.shadow=quality>0
    if(invite){
      npc.update(dt,who,false,true)
      if(age>1&&!ready){post('invite.show');ready=true}
      speech='快来快来！小水晶带你去看月亮！';until=age+1
      return
    }
    const duck=low||keys.has('ShiftLeft')||keys.has('ShiftRight')
    const run=Math.hypot(stick.x,stick.y)>.96||keys.has('ControlLeft')||keys.has('ControlRight')
    const f=keys.has('KeyW')-keys.has('KeyS')-stick.y
    const r=keys.has('KeyD')-keys.has('KeyA')+stick.x
    const speed=(mode===3?run?18:9:duck?1.5:run?5.62:4.3)/Math.max(1,Math.hypot(f,r))
    const a=1-Math.exp(-dt*23)
    vx+=((Math.cos(yaw)*r+Math.sin(yaw)*f)*speed-vx)*a
    vz+=((Math.sin(yaw)*r-Math.cos(yaw)*f)*speed-vz)*a
    if(mode===3){
      free.x=clamp(free.x+vx*dt,-22,137);free.z=clamp(free.z+vz*dt,-22,130)
      free.y=clamp(free.y+((held||keys.has('Space'))-duck)*speed*dt,.6,87)
    }
    const n=Math.max(1,Math.ceil(dt*100)),ox=who.x,oz=who.z
    for(let i=0;i<n;i++)land.step(who,mode===3?0:vx*dt/n,mode===3?0:vz*dt/n,dt/n,duck&&mode!==3,jump&&i===0&&mode!==3)
    jump=false
    const moved=Math.hypot(who.x-ox,who.z-oz)
    const desired=who.y+(who.low?1.24:1.62)
    eye=who.ground?clamp(eye+(desired-eye)*(1-Math.exp(-dt*19)),who.y+1.05,who.y+1.69):desired
    player.pose(who,Math.PI-yaw,moved/Math.max(dt,.001),dt,false,0,-pitch*.64)
    npc.update(dt,who,moved>.002,false)
    const destination=npc.stop||'导览'
    if(q('guide').lastElementChild.textContent!==destination){
      q('guide').setAttribute('aria-pressed',!!npc.stop)
      q('guide').lastElementChild.textContent=destination
    }
    q('toast').hidden=age>hide
    q('keys').hidden=!!document.pointerLockElement||age>6
  }
  const point=new T.Vector3(),feet=new T.Vector3()
  function cameraAt(camera,look){
    camera.near=.065
    if(invite){
      const z=78.7+Math.pow(Math.max(0,1-age/1.2),3)*4
      camera.position.set(56.5,3.5,z);look.set(56.5,2.96,74.5)
      camera.fov=innerHeight>innerWidth?57:48
    }else{
      const dx=Math.sin(yaw)*Math.cos(pitch),dz=-Math.cos(yaw)*Math.cos(pitch),dy=Math.sin(pitch)
      const origin=mode===3?free:{x:who.x,y:eye,z:who.z}
      const side=mode===2?-1:1
      let d=0
      if(mode===1||mode===2){
        for(let v=.09;v<=4.1;v+=.09){
          if(land.blocked(who.x-dx*side*v,eye-dy*side*v,who.z-dz*side*v))break
          d=v
        }
      }
      player.root.visible=mode===3||d>.68
      camera.position.set(origin.x-dx*side*d,origin.y-dy*side*d,origin.z-dz*side*d)
      look.set(camera.position.x+dx*side,camera.position.y+dy*side,camera.position.z+dz*side)
      if(d>.68)look.y-=Math.min(.12,.38/d)
      camera.fov=innerHeight>innerWidth?83:70
    }
    camera.updateProjectionMatrix();camera.lookAt(look);camera.updateMatrixWorld()
    const pos=npc.pos
    point.set(pos.x,pos.y+1.84,pos.z).project(camera);feet.set(pos.x,pos.y,pos.z).project(camera)
    const x=(point.x+1)*innerWidth/2,y=(1-point.y)*innerHeight/2
    const r=(point.y-feet.y)*innerHeight/2
    const dist=camera.position.distanceTo(pal.root.position)
    pal.root.visible=dist>1.05
    const visible=pal.root.visible&&point.z>0&&point.z<1&&Math.abs(point.x)<1&&Math.abs(point.y)<1&&dist<22
    screen=visible?{x,y:y+r/2,r:Math.max(48,r)}:null
    const show=speech&&age<until
    q('bubble').hidden=!visible||!show
    q('label').hidden=!visible||!!show
    if(visible){
      const node=q(show?'bubble':'label')
      if(show&&node.textContent!==speech)node.textContent=speech
      const edge=show?Math.min(innerWidth*.39,158):40
      node.style.left=clamp(x,edge,innerWidth-edge)+'px'
      node.style.top=Math.max(invite?58:110,y-6)+'px'
    }
    canvas.dataset.look=[yaw,pitch,Number(who.low)].join(',')
    canvas.dataset.pose=[who.x,who.y,who.z,mode,pos.x,pos.z].map(n=>n.toFixed(2)).join(',')
  }
  function dispose(){
    disposed=true
    clear();release();abort.abort();ui.remove()
    player.dispose();pal.dispose();skin.dispose();visitorTexture?.dispose()
    delete window.applyVisitor;delete window.beginAdventure
    if(parent.document.fullscreenElement)parent.document.exitFullscreen().catch(()=>{})
    else if(parent.document.webkitFullscreenElement)parent.document.webkitExitFullscreen()
  }
  return {get active(){return active},setActive,tick,cameraAt,clear,dispose}
}
