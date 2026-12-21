// Reuse the v13 rig and its original 64px fallback. No second bundled texture.
export async function skinOf(T){
  const source=await fetch('../moonrise/scripts/moonrise-walk.js?v=1').then(r=>r.text())
  const url=source.match(/data:image\/png;base64,[A-Za-z0-9+\/=]+/)?.[0]
  if(!url)throw Error('Missing companion skin')
  const skin=await new T.TextureLoader().loadAsync(url)
  skin.colorSpace=T.SRGBColorSpace;skin.magFilter=skin.minFilter=T.NearestFilter
  return skin
}
export function actor(T,world,skin=null){
  const {Object3D,Mesh,Geometry,Attribute,Material}=T;
  const mat=new Material({map:skin,alphaTest:.5});
  const root=new Object3D(), rig=new Object3D();
  root.add(rig);world.add(root);root.visible=false;
  // All textures are the existing companion's 64x64 fallback skin, including its second layers.
  let current=0
  function box(parent,w,h,d,u,v,extra=0){
    const x=w/2+extra,y=h/2+extra,z=d/2+extra;
    const sets=[
      [[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z],u+d,v+d,w,h],
      [[x,-y,-z],[-x,-y,-z],[-x,y,-z],[x,y,-z],u+2*d+w,v+d,w,h],
      [[-x,-y,-z],[-x,-y,z],[-x,y,z],[-x,y,-z],u,v+d,d,h],
      [[x,-y,z],[x,-y,-z],[x,y,-z],[x,y,z],u+d+w,v+d,d,h],
      [[-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z],u+d,v,w,d],
      [[-x,-y,-z],[x,-y,-z],[x,-y,z],[-x,-y,z],u+d+w,v,w,d]
    ], pos=[],uv=[],idx=[];
    for(const [a,b,c,e,U,V,W,H] of sets){
      const i=pos.length/3;
      pos.push(...a,...b,...c,...e);
      uv.push(U/64,1-(V+H)/64,(U+W)/64,1-(V+H)/64,(U+W)/64,1-V/64,U/64,1-V/64);
      idx.push(i,i+1,i+2,i,i+2,i+3);
    }
    const geo=new Geometry();geo.setAttribute('position',new Attribute(pos,3));geo.setAttribute('uv',new Attribute(uv,2));geo.setIndex(idx);
    if(!skin && extra)return
    const colors=[0xd79764,0x1bc0bf,0x118c92,0x118c92,0x354765,0x354765]
    const m=skin?mat:new Material({color:colors[current]??0xffffff})
    parent.add(new Mesh(geo,m))
    current++
  }
  function limb(x,y,w,h,d,u,v,U,V,overlay=.2){
    const pivot=new Object3D(),body=new Object3D();pivot.position.set(x,y,0);body.position.y=-h/2;pivot.add(body);rig.add(pivot);
    box(body,w,h,d,u,v);box(body,w,h,d,U,V,overlay);return pivot;
  }
  const head=limb(0,32,8,8,8,0,0,32,0,.45),body=limb(0,24,8,12,4,16,16,16,32);
  const arms=[limb(-5.5,24,3,12,4,40,16,40,32),limb(5.5,24,3,12,4,32,48,48,48)];
  const legs=[limb(-2,12,4,12,4,0,16,0,32),limb(2,12,4,12,4,16,48,0,48)];
  rig.scale.setScalar(1/16);

  // A teal jacket and a navy hood for the visitor, distinct from the companion.
  if(!skin){
    function detail(parent,x,y,z,w,h,d,color){
      const child=new Object3D();child.position.set(x,y,z);parent.add(child)
      box(child,w,h,d,0,0)
      child.children[0].material.color.setHex(color)
    }
    detail(head,0,-1,0,8.2,2.5,8.2,0x203553)
    detail(head,0,-4,-3,8.2,7.9,2.5,0x203553)
    detail(head,0,-4,3.9,8.1,2.6,.5,0x233047)
    for(const i of [-1,1])detail(head,i*1.9,-4,4.3,1.1,1.15,.3,0x90ffff)
    detail(body,0,-5,-2.4,6,8,2,0x264367)
    detail(body,0,-4,-3.5,4,1,.25,0x65f7eb)
  }
  rig.scale.setScalar(skin?.054:.056)
  head.position.y=24
  head.children.forEach(part=>part.position.y+=8)
  const shadeGeo=new Geometry(),ring=[0,0,0],tris=[]
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8
    ring.push(.37*Math.sin(a),0,.27*Math.cos(a));tris.push(0,i+1,1+(i+1)%16)
  }
  shadeGeo.setAttribute('position',new Attribute(ring,3));shadeGeo.setIndex(tris)
  const shade=new Mesh(shadeGeo,new Material({color:0x130a20,transparent:true,opacity:.4,depthWrite:false}))
  shade.position.y=.012;root.add(shade)
  let clock=0,phase=0
  function pose(o,angle,speed,dt,wave=false,look=0,tilt=0){
    shade.visible=o.ground&&o.shadow&&o.y%1!==.5
    clock+=dt;phase+=dt*speed*2.35
    const swing=Math.sin(phase)*Math.min(.72,speed*.17)
    legs[0].rotation.x=arms[1].rotation.x=-swing
    legs[1].rotation.x=arms[0].rotation.x=swing
    arms[0].rotation.z=wave?-2.25+Math.sin(clock*14)*.41:-.06
    arms[1].rotation.z=.06
    head.rotation.y=look;head.rotation.x=tilt
    rig.scale.y=(skin?.054:.056)*(o.low?.8:1)
    body.rotation.x=o.low?.25:0
    root.position.set(o.x,o.y,o.z)
    root.rotation.y=angle
  }
  return {root,pose}
}
