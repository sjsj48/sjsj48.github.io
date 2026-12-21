/* Moonrise walking preview — activated only on demand. */
window.createMoonriseWalk=async function(T,world,model,states,canvas){
  const {Object3D,Mesh,Geometry,Attribute,Material}=T;
  const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
  const skin=await new T.TextureLoader().loadAsync('data:image/png;base64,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');
  skin.colorSpace=T.SRGBColorSpace;skin.magFilter=skin.minFilter=T.NearestFilter;
  const mat=new Material({map:skin,alphaTest:.5});
  const root=new Object3D(), rig=new Object3D();
  root.add(rig);world.add(root);root.visible=false;
  // All textures are the existing companion's 64x64 fallback skin, including its second layers.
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
    parent.add(new Mesh(geo,mat));
  }
  function limb(x,y,w,h,d,u,v,U,V,overlay=.2){
    const pivot=new Object3D(),body=new Object3D();pivot.position.set(x,y,0);body.position.y=-h/2;pivot.add(body);rig.add(pivot);
    box(body,w,h,d,u,v);box(body,w,h,d,U,V,overlay);return pivot;
  }
  const head=limb(0,32,8,8,8,0,0,32,0,.45),body=limb(0,24,8,12,4,16,16,16,32);
  const arms=[limb(-5.5,24,3,12,4,40,16,40,32),limb(5.5,24,3,12,4,32,48,48,48)];
  const legs=[limb(-2,12,4,12,4,0,16,0,32),limb(2,12,4,12,4,16,48,0,48)];
  rig.scale.setScalar(1/16);
  // Restrict the prototype to the central bridge and stage, deriving each floor height from the real model.
  const support=(x,y,z)=>states[model.field[model.at(x,y,z)]];
  function walkFloor(x,z){
    if(x<54.3||x>60.7||z<33.3||z>80.7)return null;
    x=Math.floor(x);z=Math.floor(z);
    for(let y=7;y>=1;y--){
      const b=support(x,y,z);
      if(!b||/glass|leaves|chain|lantern|end_rod|redstone|repeater|button/.test(b.name))continue;
      if(support(x,y+1,z)||support(x,y+2,z)||support(x,y+3,z))continue;
      return y+(b.name.endsWith('carpet')?1/16:b.name.endsWith('slab')&&b.props.type==='bottom'?.5:1);
    }
    return null;
  }
  let x=57.5,z=78.5,y=walkFloor(x,z),heading=Math.PI,phase=0,auto=true,active=false,jump=0,gesture=0,clock=0,wait=0,dest=0;
  const stops=[[57.5,65.5],[55.5,55.5],[59.5,43.5],[57.5,35.5],[57.5,58.5],[57.5,78.5]];
  const keys=new Set();let stick={x:0,y:0},stickID=null;
  const zh=()=>document.documentElement.lang!=='en',tr=(a,b)=>zh()?a:b;
  const hud=document.createElement('div');
  hud.hidden=true;hud.className='mw-hud';
  hud.innerHTML='<style>.mw-hud[hidden]{display:none!important}.mw-hud{position:absolute;inset:0;pointer-events:none;z-index:5;font:13px system-ui,sans-serif;color:white}.mw-actions,.mw-joy,.mw-note{position:absolute;pointer-events:auto}.mw-actions{right:10px;top:10px;display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end;max-width:60%}.mw-actions button{font:inherit;color:white;background:#17132cbf;border:1px solid #ffffff50;border-radius:18px;padding:8px 12px;touch-action:manipulation;cursor:pointer}.mw-actions button[aria-pressed=true]{background:#f4e8ff;color:#352644}.mw-joy{left:16px;bottom:16px;width:88px;height:88px;border-radius:50%;border:1px solid #ffffff65;background:#1b163b85;touch-action:none;display:grid;place-items:center}.mw-joy i{width:38px;height:38px;border-radius:50%;background:#fff9;border:1px solid white;pointer-events:none}.mw-note{left:116px;bottom:17px;pointer-events:none;text-shadow:0 1px 5px black;font-size:11px;max-width:40%}@media(pointer:fine){.mw-joy{width:72px;height:72px}.mw-note{left:102px}}@media(max-width:400px){.mw-actions button{padding:6px 8px;font-size:11px}.mw-joy{width:76px;height:76px}.mw-note{left:100px;font-size:10px}}</style><div class="mw-actions"><button data-mw="auto"></button><button data-mw="wave"></button><button data-mw="jump"></button><button data-mw="home"></button></div><div class="mw-joy" role="group" aria-label="Joystick"><i></i></div><div class="mw-note"></div>';
  document.body.append(hud);
  const q=s=>hud.querySelector(s),joy=q('.mw-joy'),knob=joy.firstElementChild;
  function update(){
    q('[data-mw=auto]').textContent=auto?tr('自动漫游','Auto walk'):tr('手动','Manual');
    q('[data-mw=auto]').setAttribute('aria-pressed',String(auto));
    q('[data-mw=wave]').textContent=tr('挥手','Wave');q('[data-mw=jump]').textContent=tr('跳跃','Jump');q('[data-mw=home]').textContent=tr('复位','Reset');
    q('.mw-note').textContent=tr('WASD / 摇杆移动 · 空格跳跃','WASD / joystick · Space to jump');
    joy.setAttribute('aria-label',tr('移动摇杆','Movement joystick'));
  }
  function manual(){if(auto){auto=false;update()}}
  function reset(){x=57.5;z=78.5;y=walkFloor(x,z);heading=Math.PI;dest=0;wait=0;jump=gesture=0;keys.clear();stick={x:0,y:0};knob.style.transform='';}
  function wave(){manual();gesture=1.6;heading=0}
  function leap(){manual();if(jump<=0)jump=.65}
  hud.addEventListener('click',e=>{
    const b=e.target.closest('[data-mw]');if(!b)return;
    switch(b.dataset.mw){case 'auto':auto=!auto;keys.clear();wait=0;update();break;case 'wave':wave();break;case 'jump':leap();break;case 'home':reset();break}
    canvas.focus({preventScroll:true});
  });
  function moveStick(e){const r=joy.getBoundingClientRect(),dx=(e.clientX-r.left-r.width/2)/(r.width*.36),dy=(e.clientY-r.top-r.height/2)/(r.height*.36),l=Math.max(1,Math.hypot(dx,dy));stick={x:dx/l,y:dy/l};knob.style.transform='translate('+stick.x*r.width*.29+'px,'+stick.y*r.height*.29+'px)'}
  joy.addEventListener('pointerdown',e=>{if(stickID!==null)return;e.preventDefault();manual();stickID=e.pointerId;joy.setPointerCapture(e.pointerId);moveStick(e)});
  joy.addEventListener('pointermove',e=>{if(e.pointerId===stickID)moveStick(e)});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])joy.addEventListener(event,e=>{if(e.pointerId===stickID){stickID=null;stick={x:0,y:0};knob.style.transform='';}});
  const supported=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' ','e'];
  function clear(){keys.clear();stickID=null;stick={x:0,y:0};knob.style.transform=''}
  canvas.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(!active||!supported.includes(k))return;e.preventDefault();manual();if(k===' '){if(!e.repeat)leap()}else if(k==='e'){if(!e.repeat)wave()}else keys.add(k)});
  window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
  window.addEventListener('blur',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});
  function setActive(v){active=v;root.visible=v;hud.hidden=!v;clear();if(v){reset();auto=!matchMedia('(prefers-reduced-motion: reduce)').matches;update();canvas.focus({preventScroll:true})}}
  function tick(dt){
    if(!active)return;
    clock+=dt;let dx=stick.x+(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0),dz=stick.y+(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0);
    if(auto){
      if(wait>0){wait-=dt;dx=dz=0}
      else{const [tx,tz]=stops[dest];dx=tx-x;dz=tz-z;if(Math.hypot(dx,dz)<.35){dest=(dest+1)%stops.length;wait=1.2;heading=0;if(Math.random()<.7)gesture=1.2;else jump=.65;dx=dz=0}}
    }
    const len=Math.hypot(dx,dz);let moved=false;
    if(len>.05){
      dx/=Math.max(1,len);dz/=Math.max(1,len);
      const speed=auto?3.6:4.6;
      const tryMove=(nx,nz)=>{const floor=walkFloor(nx,nz);if(floor==null||Math.abs(floor-walkFloor(x,z))>1.01)return false;x=nx;z=nz;return true};
      const ox=x,oz=z;
      tryMove(x+dx*speed*dt,z);tryMove(x,z+dz*speed*dt);
      moved=Math.hypot(x-ox,z-oz)>.0001;
      if(moved){heading=Math.atan2(dx,dz);gesture=0;phase+=dt*11}
      else if(auto){dest=(dest+1)%stops.length;wait=.7}
    }
    y+=(walkFloor(x,z)-y)*Math.min(1,dt*12);
    if(jump>0)jump=Math.max(0,jump-dt);
    if(gesture>0)gesture=Math.max(0,gesture-dt);
    const swing=moved?Math.sin(phase)*.62:0;
    arms[0].rotation.x=swing;arms[1].rotation.x=-swing;legs[0].rotation.x=-swing;legs[1].rotation.x=swing;
    arms[0].rotation.z=gesture?1.8+Math.sin(clock*12)*.28:0;
    head.rotation.y=moved?0:Math.sin(clock*1.2)*.12;
    root.position.set(x,y+(jump>0?Math.sin(Math.PI*jump/.65)*.75:0)+(moved?Math.abs(Math.sin(phase))*.035:0),z);
    root.rotation.y=heading;
  }
  function cameraAt(camera,look){
    look.set(x,y+1.45,z-1.5);
    camera.position.set(x,y+4.3,z+8.3);
    camera.fov=52;camera.updateProjectionMatrix();camera.lookAt(look);camera.updateMatrixWorld();
  }
  return {get active(){return active},setActive,tick,cameraAt,clear};
};
