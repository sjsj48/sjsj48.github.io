// Reuse the v13 rig and its original 64px fallback. No second bundled texture.
export async function skinOf(T){
  const source=await fetch('../moonrise/scripts/moonrise-walk.js?v=1').then(r=>r.text())
  const url=source.match(/data:image\/png;base64,[A-Za-z0-9+\/=]+/)?.[0]
  if(!url)throw Error('Missing companion skin')
  const skin=await new T.TextureLoader().loadAsync(url)
  skin.colorSpace=T.SRGBColorSpace;skin.magFilter=skin.minFilter=T.NearestFilter
  return skin
}
export function actor(T,world,skin=null,slim=true){
  const {Object3D,Mesh,Geometry,Attribute,Material}=T;
  const mat=skin&&new Material({map:skin,alphaTest:.5,vertexColors:true});
  const root=new Object3D(), rig=new Object3D();
  root.add(rig);world.add(root);root.visible=false;
  // Minecraft's 64×64 layout. The front of the character faces local +Z.
  function box(parent,w,h,d,u,v,extra=0,color){
    const x=w/2+extra,y=h/2+extra,z=d/2+extra;
    const sets=[
      [[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z],u+d,v+d,w,h],
      [[x,-y,-z],[-x,-y,-z],[-x,y,-z],[x,y,-z],u+2*d+w,v+d,w,h],
      [[-x,-y,-z],[-x,-y,z],[-x,y,z],[-x,y,-z],u,v+d,d,h],
      [[x,-y,z],[x,-y,-z],[x,y,-z],[x,y,z],u+d+w,v+d,d,h],
      [[-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z],u+d,v,w,d],
      [[-x,-y,-z],[x,-y,-z],[x,-y,z],[-x,-y,z],u+d+w,v,w,d]
    ], pos=[],uv=[],idx=[],colors=[];
    const light=[.87,.79,.69,.73,1,.5]
    for(const [a,b,c,e,U,V,W,H] of sets){
      const i=pos.length/3;
      const l=light[i/4]
      for(let j=0;j<4;j++)colors.push(l,l,l)
      pos.push(...a,...b,...c,...e);
      uv.push(U/64,1-(V+H)/64,(U+W)/64,1-(V+H)/64,(U+W)/64,1-V/64,U/64,1-V/64);
      idx.push(i,i+1,i+2,i,i+2,i+3);
    }
    const geo=new Geometry();geo.setAttribute('position',new Attribute(pos,3));geo.setAttribute('uv',new Attribute(uv,2));geo.setIndex(idx);
    geo.setAttribute('color',new Attribute(colors,3))
    parent.add(new Mesh(geo,mat||new Material({color,vertexColors:true})))
  }
  function limb(x,y,w,h,d,u,v,U,V,color,top=0){
    const pivot=new Object3D(),part=new Object3D()
    pivot.position.set(x,y,0);part.position.y=top-h/2;pivot.add(part);rig.add(pivot)
    box(part,w,h,d,u,v,0,color)
    if(skin)box(part,w,h,d,U,V,h===8?.45:.2)
    return pivot
  }
  // Place the shoulder joint inside the sleeve, so raising it never detaches the arm.
  const w=slim?3:4,x=4+w/2
  const head=limb(0,24,8,8,8,0,0,32,0,0xd79764,8)
  const body=limb(0,24,8,12,4,16,16,16,32,0x1bc0bf)
  const arms=[limb(-x,22,w,12,4,40,16,40,32,0x118c92,2),limb(x,22,w,12,4,32,48,48,48,0x118c92,2)]
  const legs=[limb(-2,12,4,12,4,0,16,0,32,0x354765),limb(2,12,4,12,4,16,48,0,48,0x354765)]
  rig.scale.setScalar(skin?.054:.056)

  // A teal jacket and a navy hood for the visitor, distinct from the companion.
  if(!skin){
    function detail(parent,x,y,z,w,h,d,color){
      const child=new Object3D();child.position.set(x,y,z);parent.add(child)
      box(child,w,h,d,0,0,0,color)
    }
    detail(head,0,7,0,8.2,2.5,8.2,0x203553)
    detail(head,0,4,-3,8.2,7.9,2.5,0x203553)
    detail(head,0,4,3.9,8.1,2.6,.5,0x233047)
    for(const i of [-1,1])detail(head,i*1.9,4,4.3,1.1,1.15,.3,0x90ffff)
    detail(body,0,-5,-2.4,6,8,2,0x264367)
    detail(body,0,-4,-3.5,4,1,.25,0x65f7eb)
  }
  const shadeGeo=new Geometry(),ring=[0,0,0],tris=[]
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8
    ring.push(.37*Math.sin(a),0,.27*Math.cos(a));tris.push(0,i+1,1+(i+1)%16)
  }
  shadeGeo.setAttribute('position',new Attribute(ring,3));shadeGeo.setIndex(tris)
  const shade=new Mesh(shadeGeo,new Material({color:0x130a20,transparent:true,opacity:.4,depthWrite:false}))
  shade.position.y=.012;root.add(shade)
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
  let clock=0,phase=0,gait=0,duck=0,air=0,greeting=0,turn=0,previous
  function pose(o,angle,speed,dt,wave=false,look=0,tilt=0){
    const fresh=previous!==o
    if(fresh){
      previous=o
      clock=phase=gait=greeting=turn=air=0
      duck=+!!o.low
    }
    const blend=1-Math.exp(-dt*14)
    const dx=o.x-root.position.x,dz=o.z-root.position.z
    const forward=dx*Math.sin(angle)+dz*Math.cos(angle)
    const side=dx*Math.cos(angle)-dz*Math.sin(angle)
    const sideways=fresh||speed<.15?0:clamp(Math.atan2(side,Math.abs(forward)),-.56,.56)
    turn+=(sideways-turn)*blend
    clock+=dt
    duck+=(+!!o.low-duck)*blend
    air+=((o.ground?0:1)-air)*blend
    greeting+=((wave?1:0)-greeting)*(1-Math.exp(-dt*10))
    // Ease out when blocked. Backpedalling reverses the stride without reversing the gaze.
    const stride=clamp(speed*.16,0,.78)*(forward< -Math.abs(side)*.3&&!fresh?-1:1)
    gait+=(stride-gait)*blend
    if(o.ground&&speed>.04)phase+=dt*(3.8+speed*2.14)
    if(Math.abs(gait)<.005&&speed<.04)phase=0
    const swing=Math.sin(phase)*gait*(1-air*.6)
    const kick=air*(.23+clamp((o.vy||0)*.02,-.13,.13))
    const right=-swing-kick-.49*duck,left=swing+kick-.49*duck
    // The lowest corner of the rigid boots stays on the terrain even mid-stride.
    const reach=a=>12*Math.cos(a)+2*Math.abs(Math.sin(a))
    const hip=Math.max(reach(right),reach(left)),back=-5*duck
    legs[0].rotation.x=right;legs[1].rotation.x=left
    for(const leg of legs){leg.position.y=hip;leg.position.z=back}
    const lean=.8*duck+.075*Math.abs(gait)*(1-duck)
    const neck=hip-1.8*duck+12*Math.cos(lean),front=back+12*Math.sin(lean)
    body.rotation.x=lean
    body.position.set(0,neck,front);head.position.copy(body.position)
    for(const arm of arms){
      arm.position.y=neck-2*Math.cos(lean)
      arm.position.z=front-2*Math.sin(lean)
    }
    const sway=.05+.025*Math.sin(clock*2.5)+air*.26
    const lift=.22*duck+.11*air
    arms[0].rotation.set((swing-lift)*(1-greeting),.29*greeting,
      -sway*(1-greeting)+(-2.14+.24*Math.sin(clock*10.5))*greeting,'YXZ')
    arms[1].rotation.set(-swing-lift,0,sway)
    head.rotation.set(clamp(tilt,-1,1),clamp(look-turn,-1.04,1.04),0,'YXZ')
    shade.visible=o.ground&&o.shadow&&o.y%1!==.5
    root.position.set(o.x,o.y,o.z)
    root.rotation.y=angle+turn
  }
  function dispose(){
    world.remove(root)
    const materials=new Set()
    root.traverse(part=>{
      if(part.isMesh){part.geometry.dispose();materials.add(part.material)}
    })
    for(const m of materials)m.dispose()
    root.clear()
  }
  return {root,pose,dispose}
}
