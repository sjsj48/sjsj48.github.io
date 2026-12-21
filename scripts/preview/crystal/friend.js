// Waypoints are viewpoints on the walkable paths, not teleport targets.
const sights=[
  [55.5,62.5,'红毯','红毯两边，藏着两条锦鲤哦！'],
  [52.5,45.5,'樱花','向左看！樱花落在灯笼上啦。'],
  [57.5,38.5,'月亮','朝楼阁抬头，金月亮就在屋檐上！'],
  [61.5,58.5,'烟花','从桥上看烟花，别眨眼！']
]
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function companion(land,rig,say){
  let pos,age,last,wait,heading,wave,crouch,since,path,stop,greeted,idle,cooldown,stalled
  function reset(){
    pos=land.body(56.5,74.5);age=wait=wave=crouch=since=idle=cooldown=stalled=0
    greeted=false;heading=Math.PI;path=[];stop=-1;last=-20
  }
  reset()
  function line(text,force=false){
    if(force||age-last>=7){last=age;say(text);wave=1.65}
  }
  function guide(){
    path=[];stop=stop>=0?-1:0;since=0;wait=0
    line(stop<0?'好呀，咱们自由逛逛。':'跟着我，先去走红毯吧！',true)
  }
  function interact(){
    if(cooldown>0)return
    cooldown=2.8
    if(stop>=0)line('下一站是'+sights[stop][2]+'，跟着我呀！',true)
    else{
      const words=['快来快来！小水晶带你去看月亮！','摸摸头！要不要拍张合影？','点一下导览，我来带路！','欢迎来到我的方块小世界！']
      line(words[Math.floor(Math.random()*words.length)],true)
      if(pos.ground)pos.vy=6
    }
  }
  function update(dt,player,moving,inviting){
    age+=dt;wave-=dt;crouch-=dt;wait-=dt;since-=dt;cooldown-=dt
    if(inviting){
      const t=Math.min(1,age/.78)
      heading=Math.PI*(1-t*t*(3-2*t))
      pos.y=2+Math.sin(Math.min(1,Math.max(0,age-.62)/.76)*Math.PI)*.62
      rig.pose(pos,heading,0,dt,age>.52)
      return
    }
    idle=moving?0:idle+dt
    const distance=dist(pos,player)
    if(!greeted&&distance<5&&age>1.5){greeted=true;line('欢迎来到我的方块小世界！')}
    if(idle>14&&stop<0){
      idle=-8;wave=1.6
      if(Math.random()<.5)crouch=1.3
      else if(pos.ground)pos.vy=6
      if(age-last>24)line('抬头看看，有烟花！')
    }
    if(stop>=0){
      const [x,z,,words]=sights[stop]
      if(Math.hypot(pos.x-x,pos.z-z)<.65&&distance<6&&wait<=0){
        line(words,true);wait=5.5;path=[];since=0
        if(++stop===sights.length)stop=-1
      }else if(wait<=0&&since<=0&&distance<10){
        path=land.route(pos,x,z);since=2.5
      }
    }else if(wait<=0&&since<=0){
      if(distance>4.1) {
        path=land.route(pos,player.x+1.3,player.z-1);since=1.4
      }else{
        since=3.5+Math.random()*4
        path=land.route(pos,player.x+(Math.random()-.5)*6,player.z-1.8-Math.random()*1.5)
        if(Math.random()<.28)crouch=.86
        else if(pos.ground&&Math.random()<.4)pos.vy=5.6
      }
    }
    while(path.length&&dist(pos,path[0])<.12)path.shift()
    const target=path[0],movingTo=target&&wait<=0&&(stop<0||distance<9)
    const face=movingTo?target:player
    const goal=Math.atan2(face.x-pos.x,face.z-pos.z)
    heading+=Math.atan2(Math.sin(goal-heading),Math.cos(goal-heading))*(1-Math.exp(-dt*10))
    const speed=movingTo?(distance>7?5.6:stop<0?2.5:3.3):0
    const x=pos.x,z=pos.z
    for(let i=0,n=Math.max(1,Math.ceil(dt*100));i<n;i++)
      land.step(pos,Math.sin(goal)*speed*dt/n,Math.cos(goal)*speed*dt/n,dt/n,crouch>0)
    stalled=speed&&Math.hypot(pos.x-x,pos.z-z)<.0001?stalled+dt:0
    if(stalled>.45){path=[];since=0;stalled=0}
    rig.pose(pos,heading,speed,dt,wave>0,movingTo?0:.26*Math.sin(age*1.8),-.09*Math.cos(age*1.2))
  }
  return {get pos(){return pos},get stop(){return stop<0?'':sights[stop][2]},reset,guide,interact,update}
}
