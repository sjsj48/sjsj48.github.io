// Waypoints are viewpoints on the walkable paths, not teleport targets.
const sights=[
  [55.5,62.5,'红毯','红毯两边，藏着两条锦鲤哦！'],
  [52.5,45.5,'樱花','向左看！樱花落在灯笼上啦。'],
  [57.5,38.5,'月亮','朝楼阁抬头，金月亮就在屋檐上！'],
  [61.5,58.5,'烟花','从桥上看烟花，别眨眼！']
]
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
const limit=(a,max)=>Math.max(-max,Math.min(max,a))
export function companion(land,rig,say){
  let pos,age,last,wait,heading,wave,crouch,since,path,stop,greeted,idle,cooldown,stalled
  let look,tilt,speed,waitingForPlayer,playerX,playerZ
  let strolling,strollAt
  function rest(){strolling=false;strollAt=8+Math.random()*7}
  function reset(){
    pos=land.body(56.5,74.5);age=wait=wave=crouch=since=idle=cooldown=stalled=0
    greeted=waitingForPlayer=false;heading=Math.atan2(1,3);path=[];stop=-1;last=-20
    look=tilt=speed=0
    playerX=playerZ=undefined
    rest()
  }
  reset()
  function line(text){
    last=age;say(text);wave=1.25;greeted=true
    wait=Math.max(wait,1.3)
  }
  function guide(){
    rest()
    path=[];stop=stop>=0?-1:0;since=wait=crouch=0;waitingForPlayer=false
    line(stop<0?'好呀，咱们自由逛逛。':'跟着我，先去走红毯吧！')
  }
  function hop(v){
    if(pos.ground&&!pos.low){pos.vy=v;pos.ground=false}
  }
  function interact(){
    if(cooldown>0)return
    if(strolling){path=[];rest()}
    cooldown=2.8
    if(stop>=0)line('下一站是'+sights[stop][2]+'，跟着我呀！')
    else{
      const words=['快来快来！小水晶带你去看月亮！','摸摸头！要不要拍张合影？','点一下导览，我来带路！','欢迎来到我的方块小世界！']
      line(words[Math.floor(Math.random()*words.length)])
      hop(4.6)
    }
  }
  // Walk one or two connected cells on the same side, never across the visitor.
  function stroll(player){
    const x=pos.x-player.x,z=pos.z-player.z
    const start=Math.floor(Math.random()*4)
    for(let i=0;i<4;i++){
      const [dx,dz]=[[1,0],[-1,0],[0,1],[0,-1]][(start+i)%4]
      const steps=land.route(pos,pos.x+dx*2,pos.z+dz*2)
      if(!steps.length||steps.length>2)continue
      for(const p of steps){
        if(dist(p,player)<1.9||dist(p,player)>3.9||Math.abs(p.y-pos.y)>.62||
          (p.x-player.x)*x<=0&&x!==0||(p.z-player.z)*z<=0&&z!==0)break
        path.push(p)
      }
      if(path.length){strolling=true;return}
    }
  }
  // Resolve personal space through the same collision checks as walking.
  function advance(dt,dx,dz,player){
    const n=Math.max(1,Math.ceil(dt*100))
    for(let i=0;i<n;i++){
      let x=dx/n,z=dz/n
      if(player&&Math.abs(pos.y-player.y)<1.65){
        const rx=pos.x+x-player.x,rz=pos.z+z-player.z,r=Math.hypot(rx,rz)
        if(r<.94){
          const push=Math.min(.94-r,6.5*dt/n)
          x+=push*(r?rx/r:1);z+=push*(r?rz/r:0)
        }
      }
      land.step(pos,x,z,dt/n,crouch>0)
    }
  }
  // If a visitor is standing on the guide route, try a walkway to either side.
  function detour(player){
    const occupied=p=>dist(p,player)<.95&&Math.abs(p.y-player.y)<1.65
    if(!path.some(occupied))return
    const end=path.at(-1)
    if(occupied(end))return
    const a=Math.atan2(player.x-pos.x,player.z-pos.z),dx=Math.sin(a),dz=Math.cos(a)
    for(const side of [1.6,-1.6]){
      const out=land.route(pos,pos.x+dz*side,pos.z-dx*side)
      if(!out.length||out.some(occupied))continue
      const past=land.route(out.at(-1),player.x+dz*side+dx*1.5,player.z-dx*side+dz*1.5)
      if(!past.length||past.some(occupied))continue
      const rest=land.route(past.at(-1),end.x,end.z)
      if(!rest.some(occupied)){path=out.concat(past,rest);return}
    }
  }
  function update(dt,player,moving,inviting){
    age+=dt;wave-=dt;crouch-=dt;wait-=dt;since-=dt;cooldown-=dt
    if(inviting){
      const t=Math.min(1,age/.76)
      heading=Math.PI*(1-t*t*(3-2*t))
      if(!greeted&&age>=.68){hop(4.2);greeted=true}
      advance(dt,0,0)
      const hello=age>.61&&(age<2.35||age%7.5<1.35)
      rig.pose(pos,heading,0,dt,hello,-.48*Math.sin(Math.PI*t),.05*Math.sin(age*2.2))
      return
    }
    const distance=dist(pos,player)
    if(moving&&strolling)path=[]
    if(moving||stop>=0||distance>4){
      if(idle>0||strolling)rest()
      idle=0
    }else idle+=dt
    if(!greeted&&distance<5&&age>.55)line('欢迎来到我的方块小世界！')
    if(idle>=strollAt&&wait<=0&&!path.length&&pos.ground){
      stroll(player)
      strollAt=Infinity
    }
    if(idle>19&&wait<=0&&!strolling){
      idle=0
      rest()
      if(age-last>24)line('抬头看看，有烟花！')
      else if(Math.random()<.5)crouch=.86
      else hop(4.1)
    }
    if(stop>=0){
      // Hysteresis prevents pivoting back and forth when the visitor lags behind.
      waitingForPlayer=distance>(waitingForPlayer?6:9)
      const [x,z,,words]=sights[stop]
      const near=Math.hypot(pos.x-x,pos.z-z)
      if(wait<=0&&distance<6&&(near<.56||near<1.4&&distance<1.15)){
        line(words);wait=5.5;path=[];since=0
        if(++stop===sights.length)stop=-1
      }else if(wait<=0&&!waitingForPlayer&&since<=0){
        path=land.route(pos,x,z);since=2.5
        if(distance<4)detour(player)
      }
    }else if(!strolling&&distance<2.35){
      path=[];since=0
    }else if(!strolling&&wait<=0&&since<=0&&(distance>4.1||path.length)){
      // Approach on this side of the visitor, never aim through their feet.
      const k=1.65/distance
      path=land.route(pos,player.x+(pos.x-player.x)*k,player.z+(pos.z-player.z)*k)
      since=.9
    }
    while(path.length&&dist(pos,path[0])<.15)path.shift()
    if(strolling&&!path.length)strolling=false
    const target=wait<=0&&!waitingForPlayer&&path[0]
    const face=target||player
    const goal=Math.atan2(face.x-pos.x,face.z-pos.z)
    const turn=wrap(goal-heading)
    heading+=limit(turn*(1-Math.exp(-dt*10)),dt*5.8)
    const blend=1-Math.exp(-dt*12)
    look+=(limit(wrap(goal-heading),.78)-look)*blend
    const dy=player.y+(player.low?1.24:1.62)-pos.y-(pos.low?1.17:1.51)
    const pitch=target?-.12*(target.y-pos.y):limit(-Math.atan2(dy,Math.max(.85,distance)),.58)
    tilt+=(pitch-tilt)*blend
    const pace=strolling?1.55:stop>=0?3.3:distance>7?5.6:3.5
    speed+=((target?pace:0)-speed)*blend
    const step=target?Math.min(dist(pos,target),speed*dt*Math.max(0,Math.cos(turn))):0
    const x=pos.x,z=pos.z
    let dx=Math.sin(goal)*step,dz=Math.cos(goal)*step
    // Step out of the visitor's path before they start pushing the companion backwards.
    if(!target&&moving&&distance<1.95&&playerX!==undefined&&Math.abs(pos.y-player.y)<1.65){
      const vx=player.x-playerX,vz=player.z-playerZ,length=Math.hypot(vx,vz)
      if(length>.001&&(x-player.x)*vx+(z-player.z)*vz>0){
        const side=((x-player.x)*vz-(z-player.z)*vx)/length
        const shift=Math.sign(side||1)*Math.max(0,Math.min(dt*3.5,1.18-Math.abs(side)))
        dx+=shift*vz/length;dz-=shift*vx/length
      }
    }
    playerX=player.x;playerZ=player.z
    advance(dt,dx,dz,player)
    const moved=Math.hypot(pos.x-x,pos.z-z)
    stalled=step>.001&&moved<step*.1?stalled+dt:0
    if(stalled>.45){path=[];since=0;stalled=0}
    rig.pose(pos,heading,moved/Math.max(.001,dt),dt,wave>0,look,tilt)
  }
  return {get pos(){return pos},get stop(){return stop<0?'':sights[stop][2]},reset,guide,interact,update}
}
