// Axis-aligned hitboxes, in the litematic's native X,Y,Z coordinates.
const cube=[0,0,0,1,1,1], eps=1e-5
function boxes(s){
  if(!s)return []
  const n=s.name,p=s.props
  if(/button|redstone_wire/.test(n))return []
  if(n.endsWith('stairs')){
    const top=p.half==='top',a=top?0:.5
    const half={north:[0,0,1,.5],south:[0,.5,1,1],west:[0,0,.5,1],east:[.5,0,1,1]}
    const [x,z,X,Z]=half[p.facing]
    return [[0,.5-a,0,1,1-a,1],[x,a,z,X,a+.5,Z]]
  }
  if(n.endsWith('slab')&&p.type!=='double')return [p.type==='top'?[0,.5,0,1,1,1]:[0,0,0,1,.5,1]]
  if(n.endsWith('carpet'))return [[0,0,0,1,1/16,1]]
  if(n==='repeater')return [[0,0,0,1,.125,1]]
  if(n==='lantern')return [[.27,0,.27,.73,.86,.73]]
  if(n==='end_rod'||n==='iron_chain')return [[.39,0,.39,.61,1,.61]]
  return [cube]
}
export function terrain(model,states){
  const shapes=states.map(boxes),R=.292
  function volume(x,y,z,r,h){
    let max=-Infinity,min=Infinity
    for(let X=Math.floor(x-r);X<x+r-eps;X++)for(let Z=Math.floor(z-r);Z<z+r-eps;Z++){
      if(X<0||X>=115||Z<0||Z>=83)continue
      for(let Y=Math.max(0,Math.floor(y));Y<Math.min(59,y+h-eps);Y++){
        const id=model.field[model.at(X,Y,Z)]
        if(!id)continue
        for(const [a,b,c,A,B,C] of shapes[id]){
          if(X+A<=x-r+eps||X+a>=x+r-eps||Z+C<=z-r+eps||Z+c>=z+r-eps||Y+B<=y+eps||Y+b>=y+h-eps)continue
          max=Math.max(max,Y+B);min=Math.min(min,Y+b)
        }
      }
    }
    return {max,min}
  }
  function body(x,z){return {x,z,y:volume(x,0,z,R,7).max,vy:0,ground:true,low:false}}
  function step(o,dx,dz,dt,duck=false,jump=false){
    const h=o.low=duck||volume(o.x,o.y,o.z,R,1.82).max>o.y
    const height=h?1.48:1.82
    if(jump&&o.ground){o.vy=8.45;o.ground=false}
    function axis(x,z){
      if(x<R||x>115-R||z<R||z>83-R)return
      const base=volume(x,0,z,.06,o.y+.64).max
      if(!isFinite(base)||h&&o.ground&&base<o.y-.62)return
      const hit=volume(x,o.y,z,R,height).max
      if(hit>o.y){
        if(!o.ground||hit>o.y+.615||volume(x,hit,z,R,height).max>hit||
           volume(o.x,o.y+height,o.z,R,hit-o.y).min<Infinity)return
        o.y=hit
      }
      o.x=x;o.z=z
    }
    if(dx)axis(o.x+dx,o.z)
    if(dz)axis(o.x,o.z+dz)
    o.vy=Math.max(-35,o.vy-26*dt)
    const d=o.vy*dt
    o.ground=false
    if(d>0){
      const ceiling=volume(o.x,o.y+height,o.z,R,d).min
      if(isFinite(ceiling)){o.y=ceiling-height;o.vy=0}else o.y+=d
    }else{
      const floor=volume(o.x,o.y+d,o.z,R,-d+.0001).max
      if(isFinite(floor)){o.y=floor;o.vy=0;o.ground=true}else o.y+=d
    }
    if(!isFinite(o.y)||o.y<.01)Object.assign(o,body(57.5,77.5))
  }
  function blocked(x,y,z){return volume(x,y-.10,z,.10,.2).min<Infinity}
  // Safe, connected ground cells. Avoid ceilings, vertical drops and narrow ledges.
  const map=new Map(),key=(x,z)=>Math.floor(x)+Math.floor(z)*115
  function cell(x,z,previous){
    if(x<1||x>=114||z<1||z>=82)return
    const id=key(x,z)
    if(map.has(id))return map.get(id)
    const y=volume(x,0,z,R,previous+.65).max
    if(!isFinite(y)||Math.abs(y-previous)>1.01||volume(x,y,z,R,2).min<Infinity)return
    const node={x,y,z,links:[]}
    map.set(id,node);return node
  }
  const queue=[cell(57.5,77.5,2)]
  for(const n of queue){
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const next=cell(n.x+dx,n.z+dz,n.y)
      if(!next||Math.abs(n.y-next.y)>1.01)continue
      const middle=volume(n.x+dx*.5,0,n.z+dz*.5,R,Math.max(n.y,next.y)+.01).max
      if(middle>Math.min(n.y,next.y)+.62&&Math.abs(n.y-next.y)>.62)continue
      if(!next.links.length&&!next.queued){queue.push(next);next.queued=true}
      n.links.push(next)
    }
  }
  function route(from,x,z){
    const start=map.get(key(from.x,from.z))
    if(!start)return []
    const q=[start],seen=new Map([[start,null]])
    let best=start,dist=Infinity
    for(const node of q){
      const d=(x-node.x)**2+(z-node.z)**2
      if(d<dist){dist=d;best=node}
      if(d<.35)break
      for(const v of node.links)if(!seen.has(v)){seen.set(v,node);q.push(v)}
    }
    const path=[]
    while(best!==start){path.push(best);best=seen.get(best)}
    return path.reverse()
  }
  return {body,step,blocked,route}
}
