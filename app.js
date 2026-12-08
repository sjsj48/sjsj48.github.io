const $=s=>document.querySelector(s);
const shapes={home:'<path d="M3 10 12 3l9 7v9a2 2 0 0 1-2 2h-4v-6a3 3 0 0 0-6 0v6H5a2 2 0 0 1-2-2z"/>',projects:'<rect x="3" y="3" width="7" height="7" rx="2.3"/><rect x="14" y="3" width="7" height="7" rx="2.3"/><rect x="3" y="14" width="7" height="7" rx="2.3"/><rect x="14" y="14" width="7" height="7" rx="2.3"/>',activity:'<path d="M3 12h4l3-7 4 14 3-7h4"/>',about:'<circle cx="12" cy="7" r="3.5"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',moon:'<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/><path d="m17 2 1 2 2 1-2 1-1 2-1-2-2-1 2-1z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',language:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-5 5-5 13 0 18m0-18c5 5 5 13 0 18"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="4"/><path d="M7 3v4m10-4v4M3 10h18m-13 4h1m6 0h1m-8 3h1"/>',left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',external:'<path d="M13 4h7v7m0-7-9 9M20 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h4"/>',album:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9" r="1.5"/><path d="m4 17 5-5 4 4 3-3 4 4"/>',code:'<rect x="3" y="4" width="18" height="16" rx="4"/><path d="m7 9 3 3-3 3m6 0h4"/>',music:'<path d="M10 18V5l10-2v13M10 8l10-2"/><ellipse cx="6.5" cy="18" rx="3.5" ry="2.5"/><ellipse cx="16.5" cy="16" rx="3.5" ry="2.5"/>',play:'<path d="m9 5 11 7-11 7z" fill="currentColor" stroke="none"/>',pause:'<path d="M9 5v14m6-14v14" stroke-width="4"/>'};
const icon=k=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+shapes[k]+'</svg>';
let calendarOffset=0,calendarOpen=false;
function widgets(){
  return '<section class="glass widget home-time"><div class="widget-head">'+tr('本地时间','Local time')+icon('clock')+'</div><div class="clock-time" id="clock"></div><p id="date"></p><details class="home-calendar"'+(calendarOpen?' open':'')+'><summary>'+tr('日历与节日倒数','Calendar and countdowns')+'</summary><div class="widget-head"><span id="month"></span><div class="calendar-controls"><button id="prev" aria-label="'+tr('上个月','Previous month')+'">'+icon('left')+'</button><button id="next" aria-label="'+tr('下个月','Next month')+'">'+icon('right')+'</button></div></div><div class="calendar-grid" id="calendar"></div><div class="countdowns" id="countdowns"></div></details></section>';
}
function tick(){
  const clock=$('#clock');
  if(!clock)return;
  const now=new Date();
  const locale=language==='zh'?'zh-CN':'en-US';
  const time=[now.getHours(),now.getMinutes(),now.getSeconds()].map(n=>String(n).padStart(2,'0'));
  if(clock.getAttribute('aria-label')!==time.join(':')){
    clock.setAttribute('aria-label',time.join(':'));
    const digits=time.join('').split('');
    if(!clock.children.length){
      clock.innerHTML='<span class="time-pair"><i></i><i></i></span><span class="time-separator">:</span><span class="time-pair"><i></i><i></i></span><span class="time-pair time-seconds"><i></i><i></i></span>';
      for(const part of clock.children)part.setAttribute('aria-hidden','true');
    }
    clock.querySelectorAll('i').forEach((slot,i)=>{
      if(slot.textContent===digits[i])return;
      const outgoing=slot.textContent;
      const incoming=document.createElement('span');
      incoming.textContent=digits[i];
      slot.replaceChildren(incoming);
      if(outgoing&&i<4&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
        const old=document.createElement('span');
        old.textContent=outgoing;
        old.className='time-out';
        old.addEventListener('animationend',()=>old.remove(),{once:true});
        incoming.className='time-in';
        slot.append(old);
      }
    });
  }
  const label=now.toLocaleDateString(locale,{month:'long',day:'numeric',weekday:'long'});
  const date=$('#date');
  if(date.textContent!==label){
    const refresh=!!date.textContent;
    date.textContent=label;
    if(refresh)calendar();
  }
}
const holidays=[
  [0,1,'元旦','New Year’s Day'],
  [1,14,'情人节','Valentine’s Day'],
  [2,8,'妇女节','Women’s Day'],
  [2,12,'植树节','Arbor Day'],
  [3,22,'地球日','Earth Day'],
  [4,1,'劳动节','Labour Day'],
  [5,1,'儿童节','Children’s Day'],
  [7,1,'建军节','Army Day'],
  [8,10,'教师节','Teachers’ Day'],
  [9,1,'国庆节','China National Day'],
  [9,31,'万圣节','Halloween'],
  [11,24,'平安夜','Christmas Eve'],
  [11,25,'圣诞节','Christmas Day']
];
// Dates cross-checked with the Hong Kong Observatory Gregorian–lunar conversion tables.
const traditionalNames=[
  ['腊八节','Laba Festival'],['除夕','Lunar New Year’s Eve'],['春节','Spring Festival'],
  ['元宵节','Lantern Festival'],['清明节','Qingming'],['端午节','Dragon Boat'],
  ['七夕','Qixi'],['中秋节','Mid-Autumn'],['重阳节','Double Ninth']
];
const traditionalDates={
  2026:['1/26','2/16','2/17','3/3','4/5','6/19','8/19','9/25','10/18'],
  2027:['1/15','2/5','2/6','2/20','4/5','6/9','8/8','9/15','10/8']
};
const ordinal=(year,month,day)=>Date.UTC(year,month,day)/86400000;
function calendar(){
  const grid=$('#calendar');
  if(!grid)return;
  const now=new Date();
  const monthStart=new Date(now.getFullYear(),now.getMonth()+calendarOffset,1);
  const year=monthStart.getFullYear(), month=monthStart.getMonth();
  $('#month').textContent=monthStart.toLocaleDateString(language==='zh'?'zh-CN':'en-US',{year:'numeric',month:'short'});
  const weekdays=language==='zh'?['日','一','二','三','四','五','六']:['S','M','T','W','T','F','S'];
  let out=weekdays.map(day=>'<span class="weekday">'+day+'</span>').join('');
  out+='<span></span>'.repeat(monthStart.getDay());
  const count=new Date(year,month+1,0).getDate();
  const thisMonth=holidays.filter(([m])=>m===month);
  for(let day=1;day<=count;day++){
    const today=year===now.getFullYear()&&month===now.getMonth()&&day===now.getDate();
    const fixed=thisMonth.find(([,d])=>d===day)?.slice(2);
    const index=traditionalDates[year]?.indexOf((month+1)+'/'+day);
    const traditional=index>=0?traditionalNames[index]:null;
    const label=[fixed,traditional].filter(Boolean).map(names=>tr(...names)).join(' · ');
    out+='<div class="calendar-day'+(today?' day-today':'')+(label?' day-holiday':'')+'"'+(label?' title="'+label+'"':'')+'><span class="day-number">'+day+'</span>'+(label?'<small>'+label+'</small>':'')+'</div>';
  }
  grid.innerHTML=out;
  const today=ordinal(now.getFullYear(),now.getMonth(),now.getDate());
  $('#countdowns').replaceChildren(...[[11,25,'圣诞节','Christmas'],[0,1,'元旦','New Year']].map(([m,d,zh,en])=>{
    let target=ordinal(now.getFullYear(),m,d);
    if(target<today)target=ordinal(now.getFullYear()+1,m,d);
    const days=target-today;
    const item=document.createElement('div');
    const value=days===0?tr('今天','Today'):tr(days+' 天',days+(days===1?' day':' days'));
    item.innerHTML='<span>'+tr('距离'+zh+(days===0?'':'还有'),en)+'</span><strong>'+value+'</strong>';
    return item;
  }));
}
function shiftMonth(direction){
  calendarOffset+=direction;
  calendar();
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const grid=$('#calendar');
  grid.getAnimations().forEach(animation=>animation.cancel());
  grid.animate([
    {opacity:.25,transform:'translateX('+(direction*16)+'px)'},
    {opacity:1,transform:'translateX(0)'}
  ],{duration:280,easing:'cubic-bezier(.2,.7,.25,1)'});
}
function setupWidgets(){
  if(!$('#calendar'))return;
  tick();
  calendar();
  $('.home-calendar').ontoggle=event=>{calendarOpen=event.currentTarget.open;};
  $('#prev').onclick=()=>shiftMonth(-1);
  $('#next').onclick=()=>shiftMonth(1);
}
setInterval(tick,1000);
let language=localStorage.getItem('sjsj-lang')||'zh',theme=localStorage.getItem('sjsj-theme')||(matchMedia('(prefers-color-scheme:light)').matches?'light':'dark'),category='all',query='',url;
const tr=(zh,en)=>language==='zh'?zh:en;
const siteName=()=>tr('水晶水晶','Amethyst');
const profileLinks=[['GitHub','https://github.com/sjsj48'],['哔哩哔哩','https://space.bilibili.com/1524785518','Bilibili'],['X','https://x.com/B0DFCE'],['网易云音乐','https://music.163.com/#/user/home?id=3393844911','NetEase Cloud Music'],['Discord','https://discord.com/users/1390138144413716521']];
const projects=[{id:'lunar-viewer',name:'Lunar Viewer',category:'web',tags:['Minecraft','3D','Web'],live:'https://sjsj48.github.io/sjsj48-Lunar-Viewer/',source:'https://github.com/sjsj48/sjsj48-Lunar-Viewer'}];
function apply(){document.documentElement.dataset.theme=theme;document.title=siteName();$('.brand').textContent=siteName();$('#site-footer').textContent=siteName()+' © 2026';document.documentElement.lang=language==='zh'?'zh-CN':'en';$('#theme').innerHTML=icon(theme==='dark'?'moon':'sun');$('#lang').innerHTML=icon('language');$('#lang').title=language==='zh'?'English':'中文';if(!url)$('#track').textContent=tr('选择本地音乐','Choose local music');render()}
$('#theme').onclick=()=>{theme=theme==='dark'?'light':'dark';localStorage.setItem('sjsj-theme',theme);apply()};$('#lang').onclick=()=>{language=language==='zh'?'en':'zh';localStorage.setItem('sjsj-lang',language);apply()};
function projectCard(p){return '<a class="project-link" href="#/projects/'+p.id+'"><article class="project"><div class="project-cover">'+icon('moon')+'</div><h2 class="project-name">'+p.name+'</h2><p>'+tr('Minecraft 皮肤与 Lunar Client 饰品的交互式 3D 预览工具。','Interactive 3D preview for Minecraft skins and Lunar Client cosmetics.')+'</p><div class="tags">'+p.tags.map(t=>'<span class="tag">'+t+'</span>').join('')+'</div><div class="actions">'+tr('查看项目详情','View project')+' '+icon('right')+'</div></article></a>'}
function activity(){return '<div class="timeline"><strong>2026.12.08</strong><p>'+tr('个人主页开始建设 · 冰银白视觉方案','Personal workspace initiated · Ice Silver design')+'</p><strong>2026.12.07</strong><p>'+tr('Lunar Viewer 项目开发与迭代','Lunar Viewer development and iteration')+'</p></div>'}
const albumCaptions=['边打歌边哭 空悲切','音游痴的steam游戏墙belike','嗯对其实是个MC十年牢玩家','哦对的对的AI娘可爱捏','依旧展示我的65绯绯狐'];
let albumTimer;
function albumMarkup(){
  return '<section class="glass panel page profile-album"><header class="album-heading"><h2>'+tr('个人相册','Photo album')+'</h2><div class="album-controls"><button type="button" id="album-prev" aria-label="'+tr('上一张','Previous photo')+'">'+icon('left')+'</button><button type="button" id="album-next" aria-label="'+tr('下一张','Next photo')+'">'+icon('right')+'</button></div></header><div id="album-track" class="album-track" tabindex="0" aria-label="'+tr('照片轮播','Photo carousel')+'">'+albumCaptions.map((caption,i)=>'<figure><img src="gallery/photo-'+(i+1)+'.jpg" alt="'+caption+'" loading="'+(i===0?'eager':'lazy')+'" decoding="async"><figcaption>'+caption+'</figcaption></figure>').join('')+'</div></section>';
}
function setupAlbum(){
  clearInterval(albumTimer);
  const track=$('#album-track');
  if(!track)return;
  const slides=[...track.children];
  let index=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const go=step=>{
    index=(index+step+slides.length)%slides.length;
    track.scrollTo({left:slides[index].offsetLeft,behavior:reduced.matches?'instant':'smooth'});
  };
  $('#album-prev').onclick=()=>go(-1);
  $('#album-next').onclick=()=>go(1);
  track.addEventListener('scrollend',()=>{
    index=slides.reduce((best,slide,i)=>Math.abs(slide.offsetLeft-track.scrollLeft)<Math.abs(slides[best].offsetLeft-track.scrollLeft)?i:best,0);
  });
  albumTimer=setInterval(()=>{
    if(!reduced.matches&&!document.hidden&&!track.closest('.profile-album').matches(':hover, :focus-within'))go(1);
  },6500);
}
let homeObserver;
function setupHomeReveal(){
  homeObserver?.disconnect();
  if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  homeObserver=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      entry.target.firstElementChild.animate([{opacity:.25,transform:'translateY(24px)'},{opacity:1,transform:'translateY(0)'}],{duration:480,easing:'cubic-bezier(.2,.7,.25,1)'});
      homeObserver.unobserve(entry.target);
    }
  },{root:$('.site-scroll'),threshold:.24});
  document.querySelectorAll('.home-reveal').forEach(section=>homeObserver.observe(section));
}
function render(){const path=location.hash.slice(1)||'/';const tabs=[['/',tr('首页','Home'),'home'],['/projects',tr('项目','Projects'),'projects'],['/activity',tr('动态','Activity'),'activity'],['/about',tr('关于','About'),'about']];let active=tabs.findIndex(([p])=>path===p||(p!=='/'&&path.startsWith(p+'/')));active=Math.max(0,active);$('#nav').style.setProperty('--tab',active);if(!$('#nav .lens'))$('#nav').insertAdjacentHTML('afterbegin','<span class="lens" aria-hidden="true"></span>');$('#nav').querySelectorAll('a').forEach(a=>a.remove());$('#nav').insertAdjacentHTML('beforeend',tabs.map(([p,n,k],i)=>'<a href="#'+p+'" class="'+(i===active?'active':'')+'" '+(i===active?'aria-current="page"':'')+'>'+icon(k)+'<span>'+n+'</span></a>').join(''));let html='';
if(path==='/'){html='<section class="home-screen home-intro"><div class="hero glass"><div><h1>'+siteName()+'</h1><p>'+tr('创造、探索、记录。','Create, explore, document.')+'</p></div><img class="avatar" src="avatar.jpg" width="256" height="256" alt="'+siteName()+'"></div>'+widgets()+'</section><section class="home-screen home-reveal"><div class="glass panel"><h2>'+tr('精选项目','Featured project')+'</h2>'+projectCard(projects[0])+'</div></section><section class="home-screen home-reveal"><div class="glass panel"><h2>'+tr('最近动态','Recent activity')+'</h2>'+activity()+'<a class="pill" href="#/activity">'+tr('全部动态','View all')+' ↗</a></div></section>'}
else if(path==='/projects'){html='<section class="glass panel page"><div class="eyebrow">PROJECT INDEX</div><h2>'+tr('所有项目','All projects')+'</h2><div class="filters"><button data-cat="all">'+tr('全部','All')+'</button><button data-cat="web">Web</button><button data-cat="design">'+tr('设计','Design')+'</button><input class="search" id="search" aria-label="Search" placeholder="'+tr('搜索项目','Search projects')+'"></div><div id="results"></div></section>'}
else if(path==='/projects/lunar-viewer'){const p=projects[0];html='<section class="glass panel page"><a href="#/projects">'+icon('left')+' '+tr('返回项目','Back to projects')+'</a><div class="project-cover detail-cover">'+icon('moon')+'</div><div class="eyebrow">PROJECT / 01</div><h1 class="project-name detail-title">Lunar Viewer</h1><p>'+tr('通过玩家名称查询并预览 Minecraft 皮肤与 Lunar Client 饰品，探索个性化 3D 角色展示。','Look up players and explore their Minecraft skins and Lunar Client cosmetics in 3D.')+'</p><div class="tags">'+p.tags.map(t=>'<span class="tag">'+t+'</span>').join('')+'</div><div class="actions"><a class="pill" href="'+p.live+'" target="_blank" rel="noopener">'+icon('external')+tr('访问项目网站','Visit website')+'</a><a class="pill" href="'+p.source+'" target="_blank" rel="noopener">'+icon('code')+tr('查看源代码','View source')+'</a></div></section>'}
else if(path==='/activity'){html='<section class="glass panel page"><div class="eyebrow">CHANGELOG</div><h2>'+tr('个人动态','Activity')+'</h2>'+activity()+'</section>'}
else if(path==='/guestbook'){
  html='<section class="glass panel page"><h2>'+tr('留言墙','Guestbook')+'</h2><p>'+tr('这里显示保存在当前浏览器的留言。','This wall shows messages saved in this browser.')+'</p><div id="guest-stream" class="guest-stream" aria-hidden="true"></div><button id="wall-write" type="button">'+tr('写留言','Write a message')+'</button><ol id="wall-list" class="guest-list wall-list"></ol></section>';
}
else if(path==='/album'||path==='/about'){html='<section class="glass panel page"><img class="avatar" src="avatar.jpg" width="256" height="256" alt="'+siteName()+'"><h2>'+siteName()+'</h2><p>'+tr('一个记录创意与开发项目的个人空间。','A personal space for creative and development projects.')+'</p><div class="profile-links">'+profileLinks.map(([name,href,en])=>'<a class="pill" href="'+href+'" target="_blank" rel="noopener noreferrer">'+tr(name,en||name)+' '+icon('external')+'</a>').join('')+'</div></section>'+albumMarkup()}
else{html='<section class="glass panel page"><h2>404</h2><a href="#/">Home</a></section>'}
$('#view').innerHTML='<div class="view">'+html+'</div>';setupWidgets();setupHomeReveal();setupAlbum();document.dispatchEvent(new Event('viewrender'));if(path==='/projects'){const update=()=>{$('#results').innerHTML=projects.filter(p=>(category==='all'||p.category===category)&&[p.name,...p.tags].join(' ').toLowerCase().includes(query.toLowerCase())).map(projectCard).join('')||'<p>'+tr('暂无匹配项目','No matching projects')+'</p>';document.querySelectorAll('[data-cat]').forEach(b=>b.classList.toggle('active',b.dataset.cat===category))};$('#search').value=query;$('#search').oninput=e=>{query=e.target.value;update()};document.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{category=b.dataset.cat;update()});update()}}
window.addEventListener('hashchange',()=>{const update=()=>{render();$('.site-scroll').scrollTo(0,0)};if(document.startViewTransition&&!matchMedia('(prefers-reduced-motion:reduce)').matches)document.startViewTransition(update);else update()});document.addEventListener('pointermove',e=>document.querySelectorAll('.glass').forEach(c=>{let r=c.getBoundingClientRect();c.style.setProperty('--x',e.clientX-r.left+'px');c.style.setProperty('--y',e.clientY-r.top+'px')}));
$('#pick').innerHTML=icon('music');$('#play').innerHTML=icon('play');const audio=$('#audio');$('#pick').onclick=()=>$('#file').click();$('#file').onchange=e=>{let f=e.target.files[0];if(!f)return;audio.pause();if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(f);audio.src=url;$('#track').textContent=f.name;audio.play().catch(()=>{})};$('#play').onclick=()=>{clearAutoplayFallback();if(ctx?.state==='suspended')ctx.resume().catch(()=>{});if(!audio.getAttribute('src')){$('#file').click();return}audio.paused?audio.play().catch(()=>{}):audio.pause()};audio.onplay=()=>$('#play').innerHTML=icon('pause');audio.onpause=()=>$('#play').innerHTML=icon('play');audio.ontimeupdate=()=>{if(Number.isFinite(audio.duration)&&audio.duration>0)$('#seek').value=100*audio.currentTime/audio.duration};$('#seek').oninput=e=>{if(Number.isFinite(audio.duration))audio.currentTime=audio.duration*e.target.value/100};audio.onerror=()=>{$('#track').textContent=tr('无法播放此音频','Unable to play this audio')};apply();
if(sessionStorage.getItem('sjsj-boot')||matchMedia('(prefers-reduced-motion:reduce)').matches){$('#boot').remove()}else{const lines=['$ terminal --init '+siteName(),'[boot] 个人终端正在启动…','[ ok ] workspace.ready = true'];lines.forEach((s,i)=>setTimeout(()=>{$('#bootlog').textContent+=s+'\n'},i*420));setTimeout(()=>{$('#boot').classList.add('done');sessionStorage.setItem('sjsj-boot','1');setTimeout(()=>$('#boot').remove(),550)},1500)}

/* Local music library */
const expanded=document.createElement('section');
expanded.className='island-expanded';
expanded.id='music-details';
expanded.inert=true;
expanded.innerHTML='<div class="music-head"><div class="music-art">'+icon('music')+'</div><div><strong>Space Walk (PIKASONIC Remix)</strong><small>HOYO-MiX · PIKASONIC</small></div><button id="music-close" aria-label="Close">×</button></div><div class="music-controls"><button id="music-toggle">'+icon('play')+'</button><label>Volume <input id="music-volume" type="range" min="0" max="1" step=".01"></label><label><input id="music-loop" type="checkbox"> Loop</label></div><button id="music-default" type="button">内置曲目 / Featured track</button> <button id="music-import">选择本地音乐 / Import music</button><p id="music-current"></p><details><summary>版权与授权 / Credits</summary><p>原曲 / Original: HOYO-MiX<br>Remix: PIKASONIC<br>Source: Honkai: Star Rail<br>授权状态 / License: 尚未获得明确授权 / Permission not confirmed.</p><p>本站内置试听，也支持用户导入本地音乐。版权归相关权利人所有。</p></details>';
$('.player').append(expanded);
const musicInfo=document.createElement('button');musicInfo.innerHTML='ⓘ';musicInfo.setAttribute('aria-label','Music details');$('#pick').before(musicInfo);
$('#music-import').onclick=()=>$('#file').click();$('#music-toggle').onclick=()=>$('#play').click();
const vol=$('#music-volume'), loop=$('#music-loop');audio.volume=Number(localStorage.getItem('sjsj-volume')??'.5');vol.value=audio.volume;audio.loop=localStorage.getItem('sjsj-loop-preference')!=='false';loop.checked=audio.loop;
vol.oninput=()=>{audio.volume=Number(vol.value);localStorage.setItem('sjsj-volume',vol.value)};loop.onchange=()=>{audio.loop=loop.checked;localStorage.setItem('sjsj-loop-preference',String(loop.checked))};
let ctx,analyser,bins;const bars=$('#dock-bars');for(let i=0;i<40;i++)bars.append(document.createElement('i'));

audio.addEventListener('play',()=>{try{if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();analyser=ctx.createAnalyser();analyser.fftSize=256;bins=new Uint8Array(analyser.frequencyBinCount);ctx.createMediaElementSource(audio).connect(analyser);analyser.connect(ctx.destination)}ctx.resume().catch(()=>{})}catch(e){}$('#music-toggle').innerHTML=icon('pause')});
audio.addEventListener('pause',()=>$('#music-toggle').innerHTML=icon('play'));
$('#file').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;const known=/space.walk/i.test(f.name)&&/pikasonic/i.test(f.name);$('#music-current').textContent=f.name;document.querySelector('.music-head strong').textContent=known?'Space Walk (PIKASONIC Remix)':f.name;document.querySelector('.music-head small').textContent=known?'HOYO-MiX · PIKASONIC':'Local audio';expanded.querySelector('details').hidden=!known;if(known)$('#track').textContent='Space Walk · PIKASONIC';});

/* Dynamic Island: same surface expands, no audio reload */
const island=$('.player');island.classList.add('island');
const topRow=document.createElement('div');topRow.className='island-row';
const art=document.createElement('button');art.className='island-art';art.setAttribute('aria-label','Expand music');art.innerHTML=icon('music');
island.prepend(topRow);topRow.append(art,$('.track'),$('#play'),musicInfo);

$('#pick').hidden=true;
let opened=false;
let opener=art;
for(const button of [art,musicInfo]){
  button.setAttribute('aria-controls',expanded.id);
  button.setAttribute('aria-expanded','false');
  button.onclick=()=>{
    if(!opened)opener=button;
    expandMusic(!opened);
  };
}
function expandMusic(next){
  if(!next&&expanded.contains(document.activeElement))opener.focus();
  opened=next;
  island.classList.toggle('expanded',next);
  expanded.inert=!next;
  art.setAttribute('aria-expanded',String(next));
  musicInfo.setAttribute('aria-expanded',String(next));
  if(next)scheduleIslandFrame();
}
$('#music-close').onclick=()=>expandMusic(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&opened)expandMusic(false)});
const timeRow=document.createElement('div');timeRow.className='music-times';timeRow.innerHTML='<span>0:00</span><span>0:00</span>';$('.music-head').after(timeRow);
function stamp(v){return Number.isFinite(v)?Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0'):'0:00'}
function updateMusicTimes(){timeRow.firstChild.textContent=stamp(audio.currentTime);timeRow.lastChild.textContent=stamp(audio.duration)}
audio.addEventListener('timeupdate',updateMusicTimes);
audio.addEventListener('loadedmetadata',updateMusicTimes);
let islandFrameId=0;
function scheduleIslandFrame(){if(!islandFrameId)islandFrameId=requestAnimationFrame(islandFrame)}
function islandFrame(){islandFrameId=0;if(analyser&&!audio.paused){analyser.getByteFrequencyData(bins);Array.from(bars.children).forEach((b,i)=>b.style.height=(3+bins[Math.floor(i*1.65)]/255*34)+'px')}else{Array.from(bars.children).forEach(b=>b.style.height='3px')}if(!audio.paused)scheduleIslandFrame()}
audio.addEventListener('play',()=>{island.classList.add('playing');scheduleIslandFrame()});audio.addEventListener('pause',()=>{island.classList.remove('playing');scheduleIslandFrame()});
$('#track').textContent='Space Walk · PIKASONIC';const featuredTrack='media/space-walk.ogg';
const featuredName='Space Walk · PIKASONIC';
function showFeaturedTrack(){
  $('#track').textContent=featuredName;
  $('.music-head strong').textContent='Space Walk (PIKASONIC Remix)';
  $('.music-head small').textContent='HOYO-MiX · PIKASONIC';
  expanded.querySelector('details').hidden=false;
  $('#music-current').textContent=tr('内置曲目','Featured track');
}
showFeaturedTrack();
$('#music-default').onclick=()=>{
  if(!url)return;
  audio.pause();
  URL.revokeObjectURL(url);
  url=undefined;
  localStorage.setItem('sjsj-featured-audio','true');
  audio.src=featuredTrack;
  $('#seek').value=0;
  showFeaturedTrack();
};
const originalApply=apply;apply=function(){originalApply();if(!url)showFeaturedTrack()};
/* Persist local audio in IndexedDB; never upload it. */
const musicDB=new Promise((resolve,reject)=>{const req=indexedDB.open('sjsj-music',1);req.onupgradeneeded=()=>req.result.createObjectStore('tracks');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});
musicDB.then(db=>{const req=db.transaction('tracks').objectStore('tracks').get('last');req.onsuccess=()=>{const f=req.result;if(!f||url||localStorage.getItem('sjsj-featured-audio')==='true')return;url=URL.createObjectURL(f);const wasPlaying=!audio.paused;audio.src=url;if(autoplayPending||wasPlaying)audio.play().catch(()=>{});const known=/space.walk/i.test(f.name)&&/pikasonic/i.test(f.name);$('#track').textContent=known?'Space Walk · PIKASONIC':f.name;$('.music-head strong').textContent=known?'Space Walk (PIKASONIC Remix)':f.name;$('.music-head small').textContent=known?'HOYO-MiX · PIKASONIC':'Local audio';$('.island-expanded details').hidden=!known;$('#music-current').textContent=f.name;audio.addEventListener('loadedmetadata',()=>{const p=Number(localStorage.getItem('sjsj-position')||0);if(p<audio.duration)audio.currentTime=p},{once:true})}}).catch(()=>{});
$('#file').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;localStorage.removeItem('sjsj-position');localStorage.removeItem('sjsj-featured-audio');musicDB.then(db=>db.transaction('tracks','readwrite').objectStore('tracks').put(f,'last')).catch(()=>{});e.target.value=''});
audio.addEventListener('timeupdate',()=>{if(url&&Number.isFinite(audio.currentTime))localStorage.setItem('sjsj-position',String(audio.currentTime))});

/* Floating tools */
const tools = $('#quick-tools');
const trigger = $('#quick-trigger');
const toolsPanel = $('#quick-panel');
const dialog = $('#tool-dialog');
const toolSections = [island, $('#guest-panel')];
const toolButtons = [$('#quick-music'), $('#quick-guest'), $('#quick-top')];
const toolNames = [['音乐', 'Music'], ['留言', 'Guestbook'], ['回到顶部', 'Back to top']];
let activeTool = 0;
let drag;
let suppressClick = false;

function updateDirection() {
  const rect = trigger.getBoundingClientRect();
  tools.dataset.direction = rect.top > innerHeight - rect.bottom ? 'up' : 'down';
}

function moveOrb(left, top) {
  const edge = 8;
  const maxLeft = Math.max(edge, innerWidth - trigger.offsetWidth - edge);
  const maxTop = Math.max(edge, innerHeight - trigger.offsetHeight - edge);
  tools.classList.add('orb-positioned');
  tools.style.left = Math.min(maxLeft, Math.max(edge, left)) + 'px';
  tools.style.top = Math.min(maxTop, Math.max(edge, top)) + 'px';
  updateDirection();
}

function toggleTools(open) {
  if (!open && toolsPanel.contains(document.activeElement)) trigger.focus();
  updateDirection();
  trigger.setAttribute('aria-expanded', String(open));
  toolsPanel.inert = !open;
  toolsPanel.hidden = !open;
}

trigger.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  const rect = trigger.getBoundingClientRect();
  drag = {id: event.pointerId, x: event.clientX, y: event.clientY, left: rect.left, top: rect.top, moved: false};
  suppressClick = false;
  trigger.setPointerCapture(event.pointerId);
});
trigger.addEventListener('pointermove', event => {
  if (!drag || drag.id !== event.pointerId) return;
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  if (!drag.moved && Math.hypot(dx, dy) < 6) return;
  drag.moved = true;
  tools.classList.add('orb-dragging');
  moveOrb(drag.left + dx, drag.top + dy);
});
function endDrag(event) {
  if (!drag || drag.id !== event.pointerId) return;
  suppressClick = drag.moved;
  drag = undefined;
  tools.classList.remove('orb-dragging');
}
trigger.addEventListener('pointerup', endDrag);
trigger.addEventListener('lostpointercapture', endDrag);
window.addEventListener('resize', () => {
  if (tools.style.left) moveOrb(parseFloat(tools.style.left), parseFloat(tools.style.top));
  else updateDirection();
});
trigger.onclick = event => {
  if (event.detail && suppressClick) {
    suppressClick = false;
    return;
  }
  toggleTools(toolsPanel.hidden);
};
toolButtons.forEach((button, index) => {
  button.onclick = () => {
    if(index===2){
      toggleTools(false);
      $('.site-scroll').scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
      return;
    }
    activeTool = index;
    toolSections.forEach((section, i) => { section.hidden = i !== index; });
    $('#tool-title').textContent = tr(...toolNames[index]);
    toggleTools(false);
    dialog.showModal();
  };
});
async function closeTool(){
  if(!dialog.open||dialog.classList.contains('tool-closing'))return;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    dialog.classList.add('tool-closing');
    const fade=dialog.animate([
      {opacity:1,transform:'translateY(0) scale(1)'},
      {opacity:0,transform:'translateY(10px) scale(.97)'}
    ],{duration:190,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'});
    await fade.finished.catch(()=>{});
    dialog.close();
    fade.cancel();
    dialog.classList.remove('tool-closing');
  }else dialog.close();
}
$('#tool-close').onclick = closeTool;
dialog.addEventListener('cancel',event=>{
  event.preventDefault();
  closeTool();
});
dialog.addEventListener('close', () => {
  if (opened) expandMusic(false);
  trigger.focus();
});
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) closeTool();
});
document.addEventListener('click', event => {
  if (!tools.contains(event.target) && !toolsPanel.hidden) toggleTools(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !toolsPanel.hidden) toggleTools(false);
});

const guestKey='sjsj-guestbook';
let guestNotes=[];
try{
  const saved=JSON.parse(localStorage.getItem(guestKey)||'[]');
  if(Array.isArray(saved))guestNotes=saved.map(note=>typeof note==='string'?{name:'',message:note,date:null}:note).filter(note=>note&&typeof note.message==='string');
}catch{}
function renderWall(){
  const wall=$('#wall-list');
  if(!wall)return;
  const stream=$('#guest-stream');
  wall.replaceChildren();
  stream.replaceChildren();
  if(!guestNotes.length){
    const empty=document.createElement('p');
    empty.textContent=tr('还没有留言。','No messages yet.');
    stream.append(empty);
    return;
  }
  guestNotes.forEach((note,i)=>{
    const name=note.name||tr('匿名访客','Guest');
    const row=document.createElement('li');
    const header=document.createElement('div');
    const author=document.createElement('strong');
    author.textContent=name;
    const time=document.createElement('time');
    const date=note.date?new Date(note.date):null;
    if(date&&Number.isFinite(date.valueOf())){
      time.dateTime=date.toISOString();
      time.textContent=date.toLocaleString(language==='zh'?'zh-CN':'en',{dateStyle:'medium',timeStyle:'short'});
    }else time.textContent=tr('时间未记录','Time unavailable');
    header.append(author,time);
    const message=document.createElement('p');
    message.textContent=note.message;
    row.append(header,message);
    wall.append(row);
    if(i<9){
      const bullet=document.createElement('span');
      bullet.textContent=name+'：'+note.message;
      bullet.style.setProperty('--lane',String(i%3));
      bullet.style.setProperty('--delay',(i*2.7)+'s');
      stream.append(bullet);
    }
  });
}
document.addEventListener('viewrender',()=>{
  renderWall();
  const write=$('#wall-write');
  if(write)write.onclick=()=>toolButtons[1].click();
});
$('#guest-wall-link').onclick=()=>closeTool();
$('#guest-form').addEventListener('submit',event=>{
  event.preventDefault();
  const nameField=$('#guest-name'), messageField=$('#guest-message');
  const name=nameField.value.trim(), message=messageField.value.trim();
  if(!name||!message){
    (name?messageField:nameField).focus();
    return;
  }
  const next=[{name,message,date:new Date().toISOString()},...guestNotes];
  try{localStorage.setItem(guestKey,JSON.stringify(next));}
  catch{
    $('#guest-status').textContent=tr('保存失败，请检查浏览器存储设置。','Could not save. Check your browser storage settings.');
    return;
  }
  guestNotes=next;
  messageField.value='';
  $('#guest-status').textContent=tr('留言已保存，可以去留言墙查看。','Message saved. View it on the guestbook wall.');
  renderWall();
});
const applySitePreferences = apply;
apply = function () {
  applySitePreferences();
  trigger.setAttribute('aria-label', tr('更多功能', 'More tools'));
  toolButtons.forEach((button, i) => {
    button.title = tr(...toolNames[i]);
    button.setAttribute('aria-label', button.title);
  });
  $('#tool-title').textContent = tr(...toolNames[activeTool]);
  $('#tool-close').setAttribute('aria-label', tr('关闭', 'Close'));
  $('#guest-name-label').textContent=tr('怎么称呼你？','What should we call you?');
  $('#guest-wall-link').textContent=tr('打开留言墙 ↗','Open guestbook wall ↗');
  $('#guest-label').textContent = tr('留言内容', 'Your message');
  $('#guest-note').textContent = tr('留言保存在当前浏览器，刷新后仍可查看。', 'Messages stay in this browser and are available after reloading.');
  $('#guest-submit').textContent = tr('保存留言', 'Save message');
};
apply();

const pointerMotion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
$('#view').addEventListener('pointermove', event => {
  if (!pointerMotion.matches || event.pointerType !== 'mouse') return;
  const link = event.target.closest('.project-link');
  if (!link) return;
  const card = link.querySelector('.project');
  const rect = link.getBoundingClientRect();
  const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
  const y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
  card.style.setProperty('--spot-x', x * 100 + '%');
  card.style.setProperty('--spot-y', y * 100 + '%');
  card.style.setProperty('--tilt-x', (0.5 - y) * 5 + 'deg');
  card.style.setProperty('--tilt-y', (x - 0.5) * 5 + 'deg');
});
$('#view').addEventListener('pointerout', event => {
  const link = event.target.closest('.project-link');
  if (!link || link.contains(event.relatedTarget)) return;
  const card = link.querySelector('.project');
  card.style.removeProperty('--tilt-x');
  card.style.removeProperty('--tilt-y');
});

const dockAudio=$('#dock-audio');
const dockToggle=$('#dock-audio-toggle');
function updateDockAudio(){
  const playing=!audio.paused;
  dockAudio.classList.toggle('audio-playing',playing);
  const label=playing?tr('暂停音乐','Pause music'):tr('播放音乐','Play music');
  dockToggle.setAttribute('aria-label',label);
  dockToggle.title=label;
}
audio.addEventListener('play',updateDockAudio);
audio.addEventListener('pause',updateDockAudio);
audio.addEventListener('ended',updateDockAudio);
dockToggle.onclick=()=>$('#play').click();
const applyDockLanguage=apply;
apply=function(){
  applyDockLanguage();
  updateDockAudio();
};

let autoplayPending=true;
function clearAutoplayFallback(){
  autoplayPending=false;
  document.removeEventListener('click',resumeFromInteraction,true);
  document.removeEventListener('keydown',resumeFromInteraction,true);
}
function resumeFromInteraction(event){
  if(!event.isTrusted)return;
  if(event.type==='keydown'&&!['Enter',' ','Tab'].includes(event.key))return;
  if(event.target instanceof Element&&event.target.closest('#dock-audio-toggle,#play,#music-toggle,#music-import,#file'))return;
  clearAutoplayFallback();
  if(ctx?.state==='suspended')ctx.resume().catch(()=>{});
  if(audio.paused)audio.play().catch(()=>{});
}
document.addEventListener('click',resumeFromInteraction,true);
document.addEventListener('keydown',resumeFromInteraction,true);
updateDockAudio();
audio.play().catch(()=>{});
