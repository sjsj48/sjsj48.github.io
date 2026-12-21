// v13 stores its renderer, shaders and block atlas together. Use its existing
// Three.js closure and replace only its viewer entry, never store another model.
async function read(url){
  const r=await fetch(url)
  if(!r.ok)throw Error(url+' '+r.status)
  return r.text()
}
async function boot(){
  let source
  try{
    if(!window.DecompressionStream)throw Error('legacy WebKit')
    const parts=await Promise.all(Array.from({length:9},(_,i)=>read('../moonrise/scripts/model-part-'+i+'.js?v=2')))
    const bytes=Uint8Array.from(atob(parts.join('').trim()),c=>c.charCodeAt(0))
    source=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text()
  }catch{
    // Same byte-for-byte model/renderer prefix already shipped by the live project.
    source=await read('../../moonrise-model.js?v=14')
  }
  const offset=source.lastIndexOf(';((viewer)')
  if(offset<0)throw Error('Unsupported model bundle')
  const script=document.createElement('script')
  script.textContent=source.slice(0,offset)+';window.crystalViewer({Vector3:D, PerspectiveCamera:Me, Scene:ds, WebGLRenderer:ka, TextureLoader:Cs, SRGBColorSpace:ye, NearestFilter:be,Object3D:Ae, Mesh:ge, Geometry:De, Attribute:_e, Material:xn,build:wh, illuminate:Dh, effects:Lh, grading:Uh});})();'
  document.body.append(script);script.remove()
}

window.crystalViewer=async function viewer(T) {
  'use strict'
  const { sin, cos, PI, max, min, exp } = Math
  const clamp = (x, a, b) => min(b, max(a, x))
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const home = { yaw: -14, pitch: 9, zoom: 1 }
  const current = { ...home }, target = { ...home }
  let rotating = !reduce, paused = false, inView = true
  let ready = false, failed = false, raf = 0
  let walk=null, walkLoading=false, walkFailed=false
  const pointers = new Map()
  const send = () => {
    const message = { type:'moonrise-state', ready, rotating, paused, error:failed, zoom:target.zoom, manual:pointers.size>0, walking:!!walk?.active, walkLoading, walkFailed }
    if (parent !== window) parent.postMessage(message, location.origin)
  }
  const fail = error => {
    failed = true
    ready = false
    cancelAnimationFrame(raf)
    console.warn('Moonrise viewer', error)
    send()
  }
  try {
    let renderer, post, model, update, last = 0, time = 15.02
    let dead=false
    const world = new T.Scene()
    const camera = new T.PerspectiveCamera(34, 16/9, .4, 800)
    const look = new T.Vector3()
    const neutral = { push:0, spin:0, flash:0 }
    const timeline = { hits:[14.10,14.46,15.93,17.18,19.52,19.89,21.83,23.14] }
    const changed = () => Math.abs(target.yaw-current.yaw) + Math.abs(target.pitch-current.pitch)
      + Math.abs(target.zoom-current.zoom)*20 > .001
    const wake = () => {
      if (!raf && !failed && model && !document.hidden && !paused && inView) {
        raf=requestAnimationFrame(render)
      }
    }
    function preset(yaw,pitch,zoom) {
      target.yaw = yaw+360*Math.round((current.yaw-yaw)/360)
      target.pitch = pitch
      target.zoom = zoom
      rotating = false
      if (reduce) Object.assign(current, target)
      wake()
      send()
    }
    function zoom(factor) {
      target.zoom = clamp(target.zoom*factor,.66,4.5)
      if (reduce) current.zoom = target.zoom
      wake()
      send()
    }
    async function toggleWalk(){
      if(!ready || walkLoading)return;
      if(walk?.active){walk.setActive(false);camera.near=.4;last=0;wake();send();return;}
      walkLoading=true;walkFailed=false;send();
      try{
        if(!walk){
          const game=await import('./walk.js?v=15')
          walk=await game.createMoonriseWalk(T,world,model,data.states,canvas)
        }
        pointers.clear();rotating=false;walk.setActive(true);last=0;wake();
      }catch(e){walkFailed=true;console.warn('Moonrise walk',e)}finally{walkLoading=false;send()}
    }
    function command(action) {
      if(action==='walk')return toggleWalk();
      if(walk?.active && !['pause','resume','state'].includes(action))return;
      switch(action) {
        case 'reset': return preset(home.yaw,home.pitch,1)
        case 'front': return preset(0,4,1)
        case 'top': return preset(0,89.8,1)
        case 'zoomIn': return zoom(1.23)
        case 'zoomOut': return zoom(1/1.23)
        case 'pause': paused = true; walk?.clear(); last=0; break
        case 'resume': paused = false; last=0; break
        case 'toggle': rotating=!rotating; break
        case 'state': break
        default: return
      }
      wake()
      send()
    }
    window.addEventListener('message', e => {
      if (e.origin===location.origin && e.source===parent && e.data?.type==='moonrise') command(e.data.action)
    })
    renderer = new T.WebGLRenderer({ powerPreference:'high-performance',alpha:true })
    renderer.setClearColor(0,0)
    const gl = renderer.getContext()
    const hdr=gl && (gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'))
    const canvas = renderer.domElement
    canvas.tabIndex=0
    canvas.setAttribute('aria-label','新岁同游三维模型。方向键旋转，加减键缩放，空格暂停或继续环绕，Home 键复位。')
    document.body.appendChild(canvas)
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!dead)fail('WebGL context lost')})
    canvas.addEventListener('webglcontextrestored',()=>location.reload())
    const data = window.source
    const tex = await new T.TextureLoader().loadAsync('data:image/png;base64,'+data.atlas)
    tex.colorSpace = T.SRGBColorSpace
    tex.magFilter = T.NearestFilter
    tex.anisotropy = 4
    model = T.build(data,tex)
    T.illuminate(model,data.states)
    // Group the opaque index by 16-block cells. All chunks share the same
    // position/color/UV buffers. Glass retains v13's global back-to-front order.
    const [solid,glass]=model.meshes, chunks=new Map()
    const geo=solid.geometry
    geo.computeBoundingSphere()
    const indices=geo.index.array
    solid.userData.blocks.forEach(([x,y,z],i)=>{
      const cx=x>>4,cy=y>>4,cz=z>>4,key=cx+cy*8+cz*32
      let chunk=chunks.get(key)
      if(!chunk){
        chunk={cx,cy,cz,indices:[]}
        chunks.set(key,chunk)
      }
      for(let j=i*6;j<i*6+6;j++)chunk.indices.push(indices[j])
    })
    for(const {cx,cy,cz,indices} of chunks.values()){
      const g=new T.Geometry()
      for(const key of ['position','uv','color'])g.setAttribute(key,geo.attributes[key])
      g.setIndex(indices)
      g.boundingSphere=geo.boundingSphere.clone()
      g.boundingSphere.center.set(cx*16+8,cy*16+8,cz*16+8)
      g.boundingSphere.radius=14.6
      world.add(new T.Mesh(g,solid.material))
    }
    chunks.clear();world.add(glass)
    update = T.effects(world)

    window.stopCrystal=()=>{
      if(dead)return
      dead=true;failed=true;cancelAnimationFrame(raf)
      walk?.dispose()
      post?.dispose()
      world.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
      tex.dispose();renderer.dispose();renderer.forceContextLoss()
    }
    // Fit the actual block silhouette, including the rear moon, at every orbit angle.
    const radius=182
    const corners=model.corners
    function placeCamera() {
      const yaw=current.yaw*PI/180, pitch=current.pitch*PI/180
      const sy=sin(yaw), cy=cos(yaw), sp=sin(pitch), cp=cos(pitch)
      look.set(57.5,22-13*sp,36+5.5*sp)
      camera.position.set(look.x+radius*sy*cp, look.y+radius*sp, look.z+radius*cy*cp)
      camera.lookAt(look)
      let xMin=Infinity, xMax=-Infinity, yMin=Infinity, yMax=-Infinity
      for(let i=0; i<corners.length; i++) {
        const p=corners[i]
        const x=p.x-look.x, y=p.y-look.y, z=p.z-look.z
        const f=sy*x+cy*z, d=radius-cp*f-sp*y
        const a=(cy*x-sy*z)/d,b=(cp*y-sp*f)/d
        xMin=min(xMin,a);xMax=max(xMax,a);yMin=min(yMin,b);yMax=max(yMax,b)
      }
      const halfV=max((xMax-xMin)/camera.aspect/.87, (yMax-yMin)/.80)*.5/current.zoom
      camera.fov=2*Math.atan(halfV)*180/PI
      camera.updateProjectionMatrix()
      const xCenter=(xMin+xMax)*.5, yCenter=(yMin+yMax)*.5
      camera.projectionMatrix.elements[8]=xCenter/(halfV*camera.aspect)
      camera.projectionMatrix.elements[9]=yCenter/halfV
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
      camera.updateMatrixWorld()
    }
    let resizePending = true
    const handheld=matchMedia('(pointer: coarse)').matches
    const dbg=gl.getExtension('WEBGL_debug_renderer_info')
    const soft=dbg&&/SwiftShader|llvmpipe/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
    let level=soft?0:handheld?1:2, frames=0, elapsed=0, yawLast=99, pitchLast=99
    function adapt(seconds){
      if(seconds<=0)return
      elapsed+=seconds;frames++
      if(elapsed<1.65)return
      const fps=frames/elapsed
      canvas.dataset.fps=fps.toFixed(1)
      const next=clamp(level+(fps<26?-1:fps>(level===0?28:53)?1:0),0,handheld?1:2)
      if(next!==level){level=next;resizePending=true}
      frames=elapsed=0
    }
    function resize() {
      resizePending=false
      const w=max(1,innerWidth),h=max(1,innerHeight)
      camera.aspect=w/h
      const pixelLimit=soft?156000:(handheld?[169000,590000]:[235000,820000,1520000])[level]
      const scale=min(max(devicePixelRatio,1.15),2,Math.sqrt(pixelLimit/(w*h)),2560/w,2048/h)
      const width=max(1,Math.round(w*scale)),height=max(1,Math.round(h*scale))
      if (!post || +canvas.dataset.level!==level || canvas.width!==width || canvas.height!==height) {
        renderer.setSize(width,height,false)
        post?.dispose()
        renderer.setClearColor(0x211b34,1)
        post=hdr?T.grading(renderer,width,height,false):{dispose(){},render(scene,cam){renderer.render(scene,cam)}}
        canvas.dataset.level=level
      }
    }
    function render(now) {
      raf=0
      if (failed || paused || !inView || document.hidden) return
      const active = pointers.size || (!rotating && changed()) || Math.abs(current.zoom-target.zoom)>.002
      const interval = 1000/(walk?.active ? (handheld&&level===0?30:60) : active ? 60 : handheld ? 24 : 30)-1
      if (last && now-last<interval && !resizePending) return wake()
      try {
        if (resizePending) resize()
        const dt=last ? clamp((now-last)/1000,0,.14) : 0
        if(last&&(walk?.active||active))adapt((now-last)/1000)
        last=now
        if (rotating && !pointers.size) target.yaw+=dt*2.2
        const amount=reduce || pointers.size ? 1 : 1-exp(-dt*10)
        for (const k of ['yaw','pitch','zoom']) current[k]+=(target[k]-current[k])*amount
        if(walk?.active){walk.tick(dt,level);walk.cameraAt(camera,look)}else placeCamera()
        if (!reduce || rotating) time+=dt
        while (time > timeline.hits[7]+2.6) timeline.hits=timeline.hits.map(t=>t+12.2)
        if(Math.abs(camera.rotation.y-yawLast)+Math.abs(camera.rotation.x-pitchLast)>.025){
          model.sort(camera);yawLast=camera.rotation.y;pitchLast=camera.rotation.x
        }
        update(time,canvas.height*min(2.6,current.zoom),timeline)
        for(const m of world.children){
          if(m.isInstancedMesh)m.count=[120,460,1000][level]
          if(m.isPoints&&level<2)m.geometry.setDrawRange(0,min(m.geometry.drawRange.count,level?9500:3400))
        }
        post.render(world,camera,time,walk?.active?10:radius,walk?.active?0:.06,level>0||!walk?.active,neutral)
        if (!ready) {ready=true;send()}
        if (walk?.active || !reduce || rotating || changed()) wake()
      } catch(e) {fail(e)}
    }
    const distance=()=>{
      const [p,q]=pointers.values()
      return q ? max(1,Math.hypot(p.x-q.x,p.y-q.y)) : 1
    }
    let previousTap=0, tapX=0,tapY=0
    canvas.addEventListener('pointerdown',e=>{
      if(e.button!==0)return
      if(walk?.active){canvas.focus({preventScroll:true});return}
      e.preventDefault()
      canvas.focus({preventScroll:true})
      canvas.setPointerCapture(e.pointerId)
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY,start:performance.now()})
      if(pointers.size>1)for (const pt of pointers.values()) pt.multi=true
      rotating=false
      Object.assign(target,current)
      send()
      wake()
    })
    canvas.addEventListener('pointermove',e=>{
      const p=pointers.get(e.pointerId)
      if(!p)return
      const before=distance()
      const dx=e.clientX-p.x, dy=e.clientY-p.y
      p.x=e.clientX;p.y=e.clientY
      if(pointers.size===2) zoom(distance()/before)
      else if(pointers.size===1) {
        const s=160/max(320,min(innerWidth,innerHeight*1.6))/Math.sqrt(target.zoom)
        target.yaw-=dx*s
        target.pitch=clamp(target.pitch+dy*s,1,89.8)
      }
      wake()
    })
    function release(e) {
      const p=pointers.get(e.pointerId)
      if(!p)return
      pointers.delete(e.pointerId)
      const now=performance.now()
      if(e.type==='pointerup' && e.pointerType==='touch' && !p.multi && now-p.start<240 && Math.hypot(p.x-p.ox,p.y-p.oy)<10) {
        if(now-previousTap<350 && Math.hypot(p.x-tapX,p.y-tapY)<30) command('reset')
        previousTap=now;tapX=p.x;tapY=p.y
      }
      wake()
    }
    for(const t of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(t,release)
    canvas.addEventListener('dblclick',()=>{if(!walk?.active)command('reset')})
    canvas.addEventListener('wheel',e=>{
      e.preventDefault()
      if(walk?.active)return
      const d=e.deltaY*(e.deltaMode===1 ? 20 : e.deltaMode===2 ? 320 : 1)
      zoom(exp(-clamp(d,-200,200)*(e.ctrlKey?.008:.0014)))
    },{passive:false})
    canvas.addEventListener('keydown',e=>{
      if(walk?.active)return;
      const action=({Home:'reset',' ':'toggle','+':'zoomIn','=':'zoomIn','-':'zoomOut'})[e.key]
      if(action) command(action)
      else if(e.key==='ArrowLeft' || e.key==='ArrowRight')
        preset(target.yaw+(e.key==='ArrowLeft'?10:-10),target.pitch,target.zoom)
      else if(e.key==='ArrowUp' || e.key==='ArrowDown')
        preset(target.yaw,clamp(target.pitch+(e.key==='ArrowUp'?6:-6),1,89.8),target.zoom)
      else return
      e.preventDefault()
    })
    window.addEventListener('resize',()=>{resizePending=true;wake()})
    document.addEventListener('visibilitychange',()=>{last=0;wake()})
    if ('IntersectionObserver' in window)
      new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;last=0;wake()}).observe(canvas)
    wake()
  } catch(error) {fail(error)}
}


boot().catch(e=>{console.error(e);parent.postMessage({type:'moonrise-state',error:true},location.origin)})
