/* Only load the remote film after the visitor asks to watch it. */
window.Moonrise=(()=>{
  const playerURL='https://player.bilibili.com/player.html?isOutside=true&aid=117817210831622&bvid=BV1FfUnzPEY2&cid=44606818625&p=1&autoplay=1';
  const filmURL='https://www.bilibili.com/video/BV1FfUnzPEY2/';
  const entry={id:'moonrise-2027',name:'新岁同游 · 2027',english:'Moonrise Pavilion · 2027',category:'build',tags:['Minecraft','Litematica','3D'],
    description:['一座为新年点亮的 Minecraft 楼阁。转动模型看细节，下载投影，把楼阁带到你的世界。','A Minecraft pavilion lit for the new year. Explore the model in 3D and download the schematic for your world.']};
  const path={
    back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
    cube:'<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5"/>',
    book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
    save:'<path d="M12 3v12m-5-5 5 5 5-5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4"/>',
    down:'<path d="m6 9 6 6 6-6"/>',
    play:'<path stroke="none" fill="currentColor" d="M7 4.8a1.2 1.2 0 0 1 1.83-1.02l11.1 7.2a1.22 1.22 0 0 1 0 2.04l-11.1 7.2A1.2 1.2 0 0 1 7 19.2Z"/>',
    pause:'<path stroke-width="4" d="M8 6v12m8-12v12"/>',
    toggle:'<path d="M8 17.5C4.5 16.6 2 14.7 2 12c0-3.3 4.5-6 10-6s10 2.7 10 6c0 2.7-2.5 4.8-6.3 5.6m1.6-3.6-2.7 3.8 4 2.2"/><path d="M12 10v4"/>',
    front:'<path d="M4 21V9l8-6 8 6v12H4Zm5 0v-7h6v7M2 10l10-8 10 8"/>',
    top:'<path d="m3 8 9-5 9 5-9 5-9-5Zm0 5 9 5 9-5M3 17l9 5 9-5"/>',
    reset:'<path d="M3 11a9 9 0 1 1 3 7M3 4v7h7"/>',
    zoomIn:'<path d="M5 12h14M12 5v14"/>',zoomOut:'<path d="M5 12h14"/>',
    expand:'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5"/>',
    shrink:'<path d="M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5"/>',
    tune:'<path d="M9 18V5l11-2v13M9 9l11-2"/><ellipse cx="6" cy="18" rx="3" ry="2.4"/><ellipse cx="17" cy="16" rx="3" ry="2.4"/>',
    drag:'<path d="M12 2v20M2 12h20M9 5l3-3 3 3m4 4 3 3-3 3M9 19l3 3 3-3M5 9l-3 3 3 3"/>',
    spark:'<path d="M11 3q.3 9 9 10-8.7.2-9 9-.4-8.8-9-9 8.7-1 9-10Zm8-2v6m-3-3h6"/>'
  };
  const ico=k=>'<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none">'+path[k]+'</svg>';
  const wave=[7,8,10,5,7,7,6,5,5,5,6,7,7,6,6,7,10,9,8,6,6,8,9,8,10,9,10,13,11,11,11,13,15,14,15,13,0,17,17,18,14,17,17,16,16,15,16,16,20,16,18,15,17,18,15,16,16,14,19,15,17,16,17,15,20,15,19,16,17,19,17,17,17,17,17,17,17,17,16,16,16,13,11,9,8,9,7,5,4,5,5,4,2,1,0,0];
  const time=v=>'0:'+String(Math.floor(Math.max(0,v)||0)).padStart(2,'0');
  const cover=tr=>`<div class="project-cover preview-moonrise"><img src="assets/moonrise/cover.jpg" decoding="async" alt="${tr('水上的新年楼阁与烟花','The pavilion and fireworks')}"><span>${ico('cube')} 3D · Litematica</span></div>`;
  function detail(t){
    const button=(key,zh,en,show=false)=>`<button type="button" data-act="${key}" title="${t(zh,en)}" aria-label="${t(zh,en)}">${ico(key)}${show?'<span>'+t(zh,en)+'</span>':''}</button>`;
    return `<article class="glass panel page project-detail mr" lang="${t('zh-CN','en')}">
      <a class="detail-back mr-back" href="#/projects">${ico('back')}<span>${t('返回项目','Back to projects')}</span></a>
      <div class="mr-head">
        <div class="mr-heading">
          <h1 class="detail-title project-name">${t('新岁同游','Moonrise Pavilion')} <span>2027</span></h1>
        </div>
        <div class="actions mr-actions">
          <button type="button" class="pill primary-glass mr-watch" aria-controls="mr-stage">${ico('play')}<span>${t('播放短片','Watch film')}</span></button>
          <button type="button" class="pill mr-how" aria-controls="mr-guide" aria-expanded="false">${ico('book')}<span>${t('导入指南','Import guide')}</span></button>
          <a class="pill mr-download" href="assets/moonrise/Moonrise-2027.litematic" download="Moonrise-2027.litematic" title="Moonrise-2027.litematic · 47 KB">${ico('save')}${t('下载投影','Download')}</a>
        </div>
      </div>
      <section class="mr-stage" id="mr-stage" data-view="model" aria-label="${t('新岁同游互动预览','Interactive preview')}">
        <img class="mr-poster" src="assets/moonrise/cover.jpg" alt="" fetchpriority="high">
        <iframe class="mr-frame" title="${t('拖动旋转建筑，滚轮缩放，双击复位','Drag to orbit, scroll to zoom and double-click to reset')}" allow="fullscreen" src="about:blank"></iframe>
        <div class="mr-status" role="status">${t('正在点亮楼阁…','Lighting the pavilion…')}</div>
        <div class="mr-presets mr-float" role="group" aria-label="${t('模型视角','Camera views')}">
          ${button('toggle','环绕','Orbit',true)}${button('front','正面','Front',true)}${button('top','俯视','Top',true)}
        </div>
        <div class="mr-hint">${ico('drag')}<span class="mr-mouse">${t('拖动旋转 · 滚轮缩放','Drag to orbit · Scroll to zoom')}</span><span class="mr-touch">${t('单指旋转 · 双指缩放','Drag to orbit · Pinch to zoom')}</span></div>
        <div class="mr-zoom mr-float">
          ${button('zoomOut','缩小','Zoom out')}${button('zoomIn','放大','Zoom in')}<i></i>${button('reset','复位','Reset view')}${button('expand','全屏','Fullscreen')}
        </div>
      </section>
      <div class="mr-film-info" hidden>
        <span>${t('新岁同游 · 建筑短片','Moonrise Pavilion')}</span>
        <a href="${filmURL}" target="_blank" rel="noopener noreferrer">${t('在 B 站观看','Open on Bilibili')} <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13"/></svg></a>
      </div>
      <div class="mr-meta">
        <div class="mr-story">
          <div class="mr-kicker">${ico('spark')} ${t('Minecraft 建筑','Minecraft build')} <b>·</b> 115 × 59 × 83</div>
          <p>${t('用 53,562 个方块，搭一座迎新的水上楼阁。<br>穿过灯影和花树，去看锦鲤游过，烟花升起。','A pavilion of 53,562 blocks built to welcome the new year. Follow the lanterns past flowering trees and koi, all the way to the fireworks.')}</p>
        </div>
        <div class="mr-record">
          <button type="button" class="mr-disc" aria-label="${t('播放踏月流光','Play Moonlit Flow')}">${ico('play')}</button>
          <div class="mr-audio-copy">
            <div><strong>${t('踏月流光','Moonlit Flow')}</strong><small>${t('原创配乐','Original score')}</small><output>0:00 / 0:36</output></div>
            <div class="mr-track"><div class="mr-wave" aria-hidden="true">${wave.map(n=>'<i style="height:'+Math.max(3,Math.round(n*1.32))+'px"></i>').join('')}</div><input type="range" min="0" max="36" value="0" step=".05" aria-label="${t('原声进度','Soundtrack position')}"></div>
          </div>
          <audio preload="none" src="assets/moonrise/score.m4a"></audio>
        </div>
      </div>
      <details id="mr-guide" class="mr-guide">
        <summary>${ico('book')}<strong>${t('投影导入指南','Import guide')}</strong><span>Minecraft Java · Litematica</span>${ico('down')}</summary>
        <div class="mr-steps"><ol class="timeline updates">
          <li><strong>${t('准备模组','Prepare your mods')}</strong><p>${t('以 Fabric 为例，安装与游戏版本匹配的','For Fabric, install compatible versions of')} <a href="https://www.curseforge.com/minecraft/mc-mods/litematica" target="_blank" rel="noopener noreferrer">Litematica</a> ${t('和','and')} <a href="https://www.curseforge.com/minecraft/mc-mods/malilib" target="_blank" rel="noopener noreferrer">MaLiLib</a>${t('，放进当前游戏目录的 <code>mods</code> 文件夹，再启动游戏。',' in your game’s <code>mods</code> folder, then launch the game.')}</p></li>
          <li><strong>${t('放入投影文件','Add the file')}</strong><p>${t('把下载的 <code>Moonrise-2027.litematic</code> 原样放进与 <code>mods</code> 同级的 <code>schematics</code> 文件夹。没有就新建。开了版本隔离时，请用启动器打开当前实例的游戏目录。','Put <code>Moonrise-2027.litematic</code> in <code>schematics</code> next to <code>mods</code>. Create the folder if needed. If you use separate instances, open the active instance’s folder in your launcher.')}</p></li>
          <li><strong>${t('在世界里加载','Load it in your world')}</strong><p>${t('进入世界，按默认键 <kbd>M</kbd>，打开「加载投影」（Load Schematics）。选中该文件，勾选「创建放置」（Create a placement），点击「加载投影」。','Enter your world. Press <kbd>M</kbd> by default, open Load Schematics, select the file, check Create a placement and click Load Schematic.')}</p></li>
        </ol>
        <div class="mr-note"><span>${t('投影只显示搭建蓝图，不会自动放置方块。若加载后看不到，按 M 进入「已加载的投影」，选中楼阁，检查是否已创建放置。','This is a blueprint. Blocks are not placed automatically. If it is invisible, press M, open Loaded Schematics and check that the build has a placement.')}</span>
        </div>
        </div>
      </details>
      <div class="mr-credit"><span>${t('建筑与代码协作','Build & code')}<strong>6.3Astra</strong></span><span>${t('纯代码制作','Made with')}<strong>Three.js · Python · FFmpeg</strong></span></div>
    </article>`;
  }
  let dispose=()=>{};
  document.addEventListener('viewrender',()=>{
    dispose();dispose=()=>{};
    const root=document.querySelector('.mr'); if(!root)return;
    const t=(zh,en)=>root.lang==='en'?en:zh;
    document.title=t('新岁同游 2027 · 水晶水晶','Moonrise Pavilion 2027 · Amethyst');
    const el=s=>root.querySelector(s),stage=el('.mr-stage'),frame=el('.mr-frame'),score=el('audio'),disc=el('.mr-disc'),seek=el('input'),status=el('.mr-status'),bg=document.getElementById('audio');
    const ac=new AbortController(), signal=ac.signal;
    const listen=(node,name,fn)=>node.addEventListener(name,fn,{signal});
    const send=action=>frame.contentWindow?.postMessage({type:'moonrise',action},'*');
    let ready=false,rotating=false,pose='',resumeBG=false;
    const bars=[...root.querySelectorAll('.mr-wave i')];
    const preset=()=>root.querySelectorAll('.mr-presets button').forEach(b=>{
      const toggle=b.dataset.act==='toggle';
      b.setAttribute('aria-pressed',toggle?String(rotating):String(!rotating&&pose===b.dataset.act));
      if(toggle)b.title=rotating?t('暂停环绕','Pause orbit'):t('自动环绕','Start orbit');
    });
    const enterMedia=()=>{if(!bg.paused){resumeBG=true;bg.pause()}};
    const watch=el('.mr-watch'),info=el('.mr-film-info');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let player=null,enterStage,stageSize;
    const tryResume=()=>{if(!player&&resumeBG&&score.paused){resumeBG=false;bg.play().catch(()=>{})}};
    function showFilm(open){
      if(open===Boolean(player))return;
      const height=stage.getBoundingClientRect().height;
      enterStage?.cancel();stageSize?.cancel();
      if(open){
        player=document.createElement('iframe');
        player.className='mr-player';
        player.title=t('新岁同游 · 哔哩哔哩播放器','Moonrise Pavilion · Bilibili player');
        player.allow='autoplay; fullscreen; picture-in-picture';
        player.allowFullscreen=true;
        player.referrerPolicy='strict-origin-when-cross-origin';
        enterMedia();score.pause();send('pause');
        player.src=playerURL;
        stage.append(player);
      }else{
        player.remove();player=null;send('resume');tryResume();
      }
      stage.dataset.view=open?'film':'model';
      info.hidden=!open;
      if(!reduced.matches){
        const end=stage.offsetHeight;
        stageSize=stage.animate([{height:height+'px'},{height:end+'px'}],{duration:400,easing:'cubic-bezier(.32,0,.16,1)'});
        enterStage=stage.animate([
          {opacity:0,transform:'translateY(24px) scale(.992)'},
          {opacity:1,transform:'translateY(-4px) scale(1)',offset:.64},
          {opacity:1,transform:'none'}
        ],{duration:400,easing:'cubic-bezier(.2,.72,.28,1)'});
      }
      watch.innerHTML=open?ico('cube')+'<span>'+t('返回模型','3D model')+'</span>':ico('play')+'<span>'+t('播放短片','Watch film')+'</span>';
    }
    listen(watch,'click',()=>showFilm(!player));
    listen(bg,'play',()=>{resumeBG=false;score.pause();showFilm(false)});
    listen(score,'play',enterMedia);
    listen(score,'pause',tryResume);
    const guide=el('.mr-guide'),how=el('.mr-how');
    const summary=el('.mr-guide summary'),steps=el('.mr-steps');
    let motion,opened=false;
    function toggleGuide(open,scroll){
      const start=steps.getBoundingClientRect().height;
      motion?.cancel();
      opened=open;
      how.setAttribute('aria-expanded',String(open));
      summary.setAttribute('aria-expanded',String(open));
      how.lastElementChild.textContent=open?t('收起指南','Hide guide'):t('导入指南','Import guide');
      guide.open=true;
      const finish=()=>{
        guide.open=open;
        if(scroll&&open&&root.isConnected){
          summary.focus({preventScroll:true});
          const scroller=document.querySelector('.site-scroll');
          const y=guide.getBoundingClientRect().top-scroller.getBoundingClientRect().top;
          scroller.scrollBy({top:y-20,behavior:reduced.matches?'instant':'smooth'});
        }
      };
      if(reduced.matches){finish();return}
      const end=open?steps.offsetHeight:0;
      motion=steps.animate([{height:start+'px'},{height:end+'px'}],
        {duration:open?490:390,easing:'cubic-bezier(.32,0,.16,1)'});
      const rows=steps.querySelectorAll('li,.mr-note');
      rows.forEach((item,i)=>{
        const style=getComputedStyle(item),from={opacity:style.opacity,transform:style.transform};
        const running=item.getAnimations();
        running.forEach(a=>a.cancel());
        const hidden={opacity:0,transform:'translateY(-8px)'},visible={opacity:1,transform:'none'};
        item.animate([running.length?from:open?hidden:visible,open?visible:hidden],{
          duration:open?260:180,delay:(open?i:rows.length-1-i)*30,easing:'ease-out',fill:'both'
        });
      });
      motion.onfinish=()=>{finish();rows.forEach(row=>row.getAnimations().forEach(a=>a.cancel()))};
    }
    listen(summary,'click',e=>{e.preventDefault();toggleGuide(!opened,false)});
    listen(how,'click',()=>toggleGuide(!opened,true));
    const fail=()=>{stage.classList.add('is-fallback');status.hidden=false;status.textContent=t('3D 暂不可用，已显示建筑封面','3D unavailable. Showing the cover image.');};
    const timer=setTimeout(()=>{if(!ready)fail()},15000);
    listen(window,'message',e=>{
      if(e.source!==frame.contentWindow||e.data?.type!=='moonrise-state')return;
      if(e.data.error){fail();return}
      if(e.data.ready){
        clearTimeout(timer);ready=true;
        stage.classList.remove('is-fallback');stage.classList.add('is-loaded');status.hidden=true;
        rotating=e.data.rotating;if(e.data.manual)pose='';preset();
        if(player&&!e.data.paused)send('pause');
      }
    });
    frame.src='assets/moonrise/model.html';
    const expand=el('[data-act=expand]');
    const full=()=>document.fullscreenElement===stage||stage.classList.contains('is-wide');
    const updateFull=()=>{
      expand.innerHTML=ico(full()?'shrink':'expand');
      expand.title=full()?t('退出全屏','Exit fullscreen'):t('全屏','Fullscreen');
      expand.setAttribute('aria-label',expand.title);
    };
    function wide(v){
      stage.classList.toggle('is-wide',v);document.body.classList.toggle('mr-enlarged',v);updateFull();
    }
    const fullscreen=async()=>{
      if(stage.classList.contains('is-wide')){wide(false);return}
      if(document.fullscreenElement){await document.exitFullscreen();return}
      try{await stage.requestFullscreen()}catch{wide(true)}
    };
    listen(document,'fullscreenchange',updateFull);
    listen(document,'keydown',e=>{if(e.key==='Escape'&&stage.classList.contains('is-wide'))wide(false)});
    listen(root,'click',e=>{
      const b=e.target.closest('button');if(!b)return;
      const a=b.dataset.act;
      if(a==='expand')fullscreen();
      else if(a){if(['front','top','reset','toggle'].includes(a))pose=a;send(a)}
    });
    const progress=()=>{
      if(!root.isConnected)return;
      const now=score.currentTime||0;
      seek.value=String(now);
      el('output').value=time(now)+' / 0:36';
      el('.mr-wave').style.setProperty('--pos',(now/36*100)+'%');
      bars.forEach((bar,i)=>bar.classList.toggle('heard',i<now/36*bars.length));
      seek.setAttribute('aria-valuetext',time(now));
    };
    const syncDisc=()=>{
      const p=!score.paused;
      disc.classList.toggle('is-playing',p);disc.innerHTML=ico(p?'pause':'play');
      disc.setAttribute('aria-label',p?t('暂停踏月流光','Pause Moonlit Flow'):t('播放踏月流光','Play Moonlit Flow'));
    };
    listen(score,'play',syncDisc);listen(score,'pause',syncDisc);listen(score,'timeupdate',progress);
    listen(seek,'input',()=>{score.currentTime=Number(seek.value);progress()});
    listen(disc,'click',()=>{if(score.paused){enterMedia();score.play().catch(tryResume);showFilm(false)}else score.pause()});
    listen(window,'pagehide',()=>{send('pause');score.pause()});
    listen(window,'pageshow',()=>{if(!player)send('resume')});
    dispose=()=>{ac.abort();motion?.cancel();clearTimeout(timer);player?.remove();player=null;score.pause();tryResume();wide(false);document.title=document.documentElement.lang==='en'?'Amethyst’s Homepage':'水晶的个人主页';};
  });
  return {entry,cover,detail};
})();
