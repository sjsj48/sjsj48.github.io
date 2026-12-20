const $=s=>document.querySelector(s);
/* Performance: keep originals as fallbacks, with no change to interactive markup. */
const optimizedImages=Object.freeze({
  'assets/hero/hero-640.webp':'assets/hero/hero-1000.webp','assets/avatar/avatar.jpg':'assets/avatar/avatar-160.webp',
  'assets/projects/lunar.png':'assets/projects/lunar.webp','assets/projects/astrbot.png':'assets/projects/astrbot.webp',
  'gallery/photo-1.jpg':'assets/thumbnails/thumb-1.webp','gallery/photo-2.jpg':'assets/thumbnails/thumb-2.webp',
  'gallery/photo-3.jpg':'assets/thumbnails/thumb-3.webp','gallery/photo-4.jpg':'assets/thumbnails/thumb-4.webp',
  'gallery/photo-5.jpg':'assets/thumbnails/thumb-5.webp'
});
function optimizedImageAttrs(source){
  if(source==='assets/hero/hero-640.webp')return ' srcset="assets/hero/hero-640.webp 640w, assets/hero/hero-1000.webp 1000w" sizes="(max-width: 640px) 94vw, 560px" data-optimized="true"';
  return Object.hasOwn(optimizedImages,source)?' srcset="'+optimizedImages[source]+'" data-optimized="true"':'';
}
document.addEventListener('error',event=>{
  const image=event.target;
  if(image instanceof HTMLImageElement&&image.hasAttribute('data-optimized')){
    image.removeAttribute('data-optimized');
    image.removeAttribute('srcset');
  }
},true);
const shapes={home:'<path d="M3 10 12 3l9 7v9a2 2 0 0 1-2 2h-4v-6a3 3 0 0 0-6 0v6H5a2 2 0 0 1-2-2z"/>',projects:'<rect x="3" y="3" width="7" height="7" rx="2.3"/><rect x="14" y="3" width="7" height="7" rx="2.3"/><rect x="3" y="14" width="7" height="7" rx="2.3"/><rect x="14" y="14" width="7" height="7" rx="2.3"/>',activity:'<path d="M3 12h4l3-7 4 14 3-7h4"/>',about:'<circle cx="12" cy="7" r="3.5"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',moon:'<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/><path d="m17 2 1 2 2 1-2 1-1 2-1-2-2-1 2-1z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',language:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-5 5-5 13 0 18m0-18c5 5 5 13 0 18"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="4"/><path d="M7 3v4m10-4v4M3 10h18m-13 4h1m6 0h1m-8 3h1"/>',left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',external:'<path d="M13 4h7v7m0-7-9 9M20 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h4"/>',album:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9" r="1.5"/><path d="m4 17 5-5 4 4 3-3 4 4"/>',code:'<rect x="3" y="4" width="18" height="16" rx="4"/><path d="m7 9 3 3-3 3m6 0h4"/>',music:'<path d="M10 18V5l10-2v13M10 8l10-2"/><ellipse cx="6.5" cy="18" rx="3.5" ry="2.5"/><ellipse cx="16.5" cy="16" rx="3.5" ry="2.5"/>',play:'<path d="m9 5 11 7-11 7z" fill="currentColor" stroke="none"/>',pause:'<path d="M9 5v14m6-14v14" stroke-width="4"/>'};
const icon=k=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+shapes[k]+'</svg>';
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
      const outgoing=slot.firstElementChild?.textContent;
      if(outgoing===digits[i])return;
      const incoming=document.createElement('span');
      incoming.textContent=digits[i];
      slot.replaceChildren(incoming);
      if(outgoing&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
        const old=document.createElement('span');
        old.textContent=outgoing;
        old.className='time-out';
        old.addEventListener('animationend',()=>old.remove(),{once:true});
        incoming.className='time-in';
        slot.append(old);
      }
    });
  }
  const label=now.toLocaleDateString(locale,{year:'numeric',month:'long',day:'numeric',weekday:'long'});
  const date=$('#date');
  if(date.textContent!==label)date.textContent=label;
}
setInterval(tick,1000);
let language=localStorage.getItem('sjsj-lang')||'zh',category='all',query='',url;
const tr=(zh,en)=>language==='zh'?zh:en;
const siteName=()=>tr('水晶水晶','Amethyst');
const profileIconPaths=["M8 20v-3c-4 1-4-2-6-2m14 5v-4c4-1 5-4 4-7l-1-1V4l-4 2a13 13 0 0 0-6 0L5 4v4c-3 4-1 8 3 9","M8 3l3 3m5-3-3 3M3 7h18v13H3zM8 11v3m8-3v3","M4 3h4l12 18h-4zM20 3l-6 7m-4 4-6 7","M16 4c-6-2-10 4-6 9 3 4 8 1 6-3-2-3-7-2-9 2-3 6 4 11 10 7 5-3 4-10 0-13","M4 8l4-3 2 1h4l2-1 4 3 2 10-5 2-2-2H9l-2 2-5-2zM8 12v2m8-2v2"];
const profileLinks=[['GitHub','https://github.com/sjsj48'],['哔哩哔哩','https://space.bilibili.com/1524785518','Bilibili'],['X','https://x.com/B0DFCE'],['网易云音乐','https://music.163.com/#/user/home?id=3393844911','NetEase Cloud Music'],['Discord','https://discord.com/users/1390138144413716521']];
const projects=[...(window.Moonrise?[Moonrise.entry]:[]),{description:['Minecraft 皮肤与 Lunar Client 饰品的交互式 3D 预览工具。','Interactive 3D preview for Minecraft skins and Lunar Client cosmetics.'],id:'lunar-viewer',name:'Lunar Viewer',category:'web',tags:['Minecraft','3D','Web'],live:'https://sjsj48.github.io/sjsj48-Lunar-Viewer/',source:'https://github.com/sjsj48/sjsj48-Lunar-Viewer'},
  {id:'chat-switch',download:'downloads/astrbot_plugin_chat_switch-v1.3.0.zip',name:'聊天开关',english:'Chat Switch',category:'astrbot',tags:['AstrBot','QQ','v1.3.0'],
   description:['按群号或 QQ 号独立控制机器人回复，也可以一次开关所有会话。','Control bot replies per QQ user or group, or toggle every conversation at once.'],
   detail:['通过 /lt 管理会话，支持查看状态、封禁和解除封禁。使用 /lt on all 或 /lt off all 批量切换。','Use /lt to check status, ban or unban. Switch all conversations with /lt on all or /lt off all.'],
   compatibility:'AstrBot ≥ 4.16, < 5 · aiocqhttp'},
  {id:'wallet-guard',download:'downloads/astrbot_plugin_wallet_guard-v1.0.3.zip',name:'帮你管住你的钱包',english:'Wallet Guard',category:'astrbot',tags:['AstrBot','LLM','v1.0.3'],
   description:['为大模型对话设置每日人民币消费限额。达到限额时自动暂停，由管理员决定是否继续。','Set a daily CNY spending limit for LLM conversations. At the limit, chats pause until an administrator decides whether to continue.'],
   detail:['管理员可以用 /wallet set 设置限额，用 /wallet status 查看状态，用 /wallet continue 恢复对话。','Administrators can set the limit with /wallet set, check /wallet status and resume with /wallet continue.'],
   compatibility:'AstrBot ≥ 4.13, < 5 · QQ / Telegram / Discord / Slack / WebChat'}
];
function projectPreview(p){
  if(p.id===window.Moonrise?.entry.id)return Moonrise.cover(tr);
  const source=p.category==='astrbot'?'assets/projects/astrbot.png':'assets/projects/lunar.png';
  return '<div class="project-cover preview-'+p.id+'"><img src="'+source+'"'+optimizedImageAttrs(source)+' decoding="async" alt=""></div>';
}
function projectName(p){return tr(p.name,p.english||p.name);}
function projectDetails(project){
  if(project.id===window.Moonrise?.entry.id)return Moonrise.detail(tr);
  const number=String(projects.indexOf(project)+1).padStart(2,'0');
  const downloadIcon='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/></svg>';
  const actions=project.download
    ? `<a class="pill primary-glass plugin-download" href="${project.download}" download>${downloadIcon}<span>${tr('下载安装包','Download plugin')} · ZIP</span></a>`
    : `<a class="pill primary-glass" href="${project.live}" target="_blank" rel="noopener">${icon('external')}<span>${tr('访问项目网站','Visit website')}</span></a>
       <a class="pill" href="${project.source}" target="_blank" rel="noopener">${icon('code')}<span>${tr('查看源代码','View source')}</span></a>`;
  return `<section class="glass panel page project-detail">
    <a class="detail-back" href="#/projects">${icon('left')}<span>${tr('返回项目','Back to projects')}</span></a>
    ${projectPreview(project)}
    <div class="eyebrow">PROJECT / ${number}</div>
    <h1 class="project-name detail-title">${projectName(project)}</h1>
    <p>${tr(...project.description)}</p>
    ${project.detail ? `<p>${tr(...project.detail)}</p>` : ''}
    <div class="tags">${project.tags.map(tag=>`<span class="tag">${tag}</span>`).join('')}</div>
    ${project.compatibility ? `<p class="project-compatibility">${project.compatibility}</p>` : ''}
    <div class="actions">${actions}</div>
  </section>`;
}
function apply(){document.title=tr('水晶的个人主页','Amethyst’s Homepage');$('.brand').textContent=siteName();$('#site-footer').innerHTML='<span>© 2026 '+siteName()+'</span><span>'+tr('由 GPT-6.2 和 GPT-6.3 Astra 模型协助开发','Developed with assistance from GPT-6.2 and GPT-6.3 Astra')+'</span>';document.documentElement.lang=language==='zh'?'zh-CN':'en';$('#lang').textContent=tr('EN','中文');$('#lang').title=language==='zh'?'English':'中文';if(!url)$('#track').textContent=tr('选择本地音乐','Choose local music');render()}
$('#lang').onclick=()=>{publishedAt=0;language=language==='zh'?'en':'zh';localStorage.setItem('sjsj-lang',language);apply()};
function projectCard(p){return '<a class="project-link" href="#/projects/'+p.id+'"><article class="project">'+projectPreview(p)+'<h2 class="project-name">'+projectName(p)+'</h2><p>'+tr(...p.description)+'</p><div class="tags">'+p.tags.map(t=>'<span class="tag">'+t+'</span>').join('')+'</div><div class="actions"><span class="primary-glass project-cta">'+tr('查看项目详情','View project')+' '+icon('right')+'</span></div></article></a>'}
let updates = [
  ['2026-12-13','在 GPT-6.3 Astra 的协助下，为主页添上流动的极光和星光，更新了项目展示、相册与音乐动效。','With help from GPT-6.3 Astra, I added drifting auroras and twinkling stars and refreshed the project gallery, photos and music animations.'],
  ['2026-12-10', '完善了留言和回复功能。', 'Improved the guestbook and replies.'],
  ['2026-12-09', '个人主页主题改版，升级视觉与交互。', 'Refreshed the homepage theme, visuals and interactions.'],
  ['2026-12-08', '开始建设个人主页，采用冰银白视觉方案。', 'Started building the homepage with an ice-silver design.'],
  ['2026-12-07', '开发并迭代 Lunar Viewer。', 'Developed and refined Lunar Viewer.'],
  ['2026-10-31', '开发了两个 AstrBot 插件「聊天开关」和「帮你管住你的钱包」。', 'Developed two AstrBot plugins, Chat Switch and Wallet Guard.']
];
function contentText(s){const el=document.createElement('span');el.textContent=s;return el.innerHTML}
// Only fixed, local SVG paths are rendered. Missing keys use the automatic choice.
const logSymbols={
 "auto": [
  "自动",
  "M4 20 16 8l2 2L6 22zM13 11l2 2M6 3v6M3 6h6M18 15v6m-3-3h6M18 2v3m-1.5-1.5h3"
 ],
 "crystal": [
  "水晶",
  "M2 9l5-6h10l5 6-10 12zM2 9h20M7 3l-1 6 6 12 6-12-1-6M6 9l6-6 6 6"
 ],
 "home": [
  "主页",
  "M3 10 12 3l9 7v9a2 2 0 0 1-2 2h-4v-6a3 3 0 0 0-6 0v6H5a2 2 0 0 1-2-2z"
 ],
 "rocket": [
  "发布",
  "M8 14C10 7 14 3 21 3c0 7-4 11-11 13l-2-2ZM9 11l-5-.5L2 13l5 1m6 1 .5 5 2.5-2-.2-4M6 17q-3 0-3 4 4 0 4-3M15.5 7a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z"
 ],
 "code": [
  "开发",
  "M7 6l-5 6 5 6M17 6l5 6-5 6M14 3l-4 18"
 ],
 "fix": [
  "修复",
  "M21 7a6 6 0 0 1-8.2 6.4L6 20.2A2.3 2.3 0 0 1 2.8 17l6.8-6.8A6 6 0 0 1 17 2.5L13.5 6l.6 3 3 .6L21 6Z"
 ],
 "palette": [
  "美化",
  "M12 2a10 10 0 1 0 0 20c2 0 3-1 2-3s.2-4 2.4-4H18c3 0 4-2 4-4a10 10 0 0 0-10-9ZM7 9h.3M12 6.5h.3M17 9h.3M6 14h.3"
 ],
 "album": [
  "相册",
  "M5 4h14q3 0 3 3v10q0 3-3 3H5q-3 0-3-3V7q0-3 3-3ZM2 17l5-5 4 4 4-5 7 6M9 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z"
 ],
 "music": [
  "音乐",
  "M9 17.5V5l11-2v12.5M9 9l11-2M9 17.5a3.5 2.7 0 1 1-7 0 3.5 2.7 0 1 1 7 0ZM20 15.5a3.5 2.7 0 1 1-7 0 3.5 2.7 0 1 1 7 0Z"
 ],
 "message": [
  "留言",
  "M21 11a9 8 0 0 1-12 7.6L3 21l1.7-5A9 8 0 1 1 21 11ZM8 11h.2M12 11h.2M16 11h.2"
 ],
 "game": [
  "游戏",
  "M8 6h8q4 0 5 5l1 5q0 6-6 0H8q-6 6-6 0l1-5q1-5 5-5ZM6 11h4m-2-2v4m7-1h.4M18 10h.4"
 ],
 "heart": [
  "日常",
  "M12 21 3.7 12.6A5.7 5.7 0 0 1 12 4.9a5.7 5.7 0 0 1 8.3 7.7Z"
 ]
};
function logSymbol(key,zh=''){
  if(!Object.hasOwn(logSymbols,key)||key==='auto'){
    key=/留言|回复/.test(zh)?'message':/音乐|播放/.test(zh)?'music':/相册|照片/.test(zh)?'album':/修复|修正/.test(zh)?'fix':/插件|Lunar/.test(zh)?'code':/彩蛋|小水晶/.test(zh)?'crystal':'home';
  }
  return '<svg class="ico log-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+logSymbols[key][1]+'"/></svg>';
}
function activity() {
 if(!updates.length)return '<p>'+tr('暂无更新','No updates yet')+'</p>';
  return '<ol id="changes" class="timeline updates">' + [...updates]
    .sort(([first], [second]) => second.localeCompare(first))
    .map(([date, zh, en, symbol]) => `<li><time datetime="${date}">${date.slice(5).replace('-', '.')}</time><p>${logSymbol(symbol,zh)}${contentText(tr(zh, en))}</p></li>`)
    .join('') + '</ol><button class="pill" id="more-changes" aria-expanded="false" aria-controls="changes">'+tr('查看更多动态','View more updates')+'</button>';
}
function animateUpdates() {
  const more = $('#more-changes');
  if (!more) return;
  const list = $('#changes');
  const history = [...list.children].slice(1,12);if(!history.length){more.hidden=true;return}
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let motion;
  more.onclick = () => {
    const opening = more.getAttribute('aria-expanded') !== 'true';
    more.setAttribute('aria-expanded', String(opening));
    more.textContent = opening ? tr('收起动态','Show less') : tr('查看更多动态','View more updates');
    const start = list.getBoundingClientRect().height;
    motion?.cancel();
    list.classList.toggle('expanded', opening);
    const end = list.getBoundingClientRect().height;
    if (reduced.matches) {
      list.classList.remove('moving');
      return;
    }
    list.classList.add('expanded','moving');
    const duration = opening ? 490 : 390;
    motion = list.animate([{height:start+'px'}, {height:end+'px'}],
      {duration, easing:'cubic-bezier(.32,0,.16,1)'});
    history.forEach((item,index) => {
      const style = getComputedStyle(item);
      const from = {opacity:style.opacity, transform:style.transform};
      const running = item.getAnimations();
      running.forEach(animation => animation.cancel());
      const hidden = {opacity:0, transform:'translateY(-8px)'};
      const visible = {opacity:1, transform:'none'};
      item.animate([running.length ? from : opening ? hidden : visible, opening ? visible : hidden], {
        duration:opening ? 260 : 180, fill:'both', easing:'ease-out',
        delay:Math.min(5,opening ? index : history.length-1-index)*30
      });
    });
    const current = motion;
    current.finished.then(() => {
      if (current !== motion) return;
      list.classList.toggle('expanded',opening);
      list.classList.remove('moving');
      history.forEach(item => item.getAnimations().forEach(animation => animation.cancel()));
    }, () => {});
  };
}
let albumCaptions=['边打歌边哭 空悲切','音游痴的steam游戏墙belike','嗯对其实是个MC十年牢玩家','哦对的对的AI娘可爱捏','依旧展示我的65绯绯狐'];

let sources=albumCaptions.map((_,i)=>'gallery/photo-'+(i+1)+'.jpg');
function imageFeedback(){
 document.querySelectorAll('.photo-card img,.bio img.companion').forEach(img=>{
  const host=img.closest('.photo-card')||img.parentElement;
  const status=document.createElement('span');status.className='image-load-status';status.setAttribute('role','status');status.textContent=tr('图片加载中…','Loading image…');host.append(status);
  const ready=()=>{status.hidden=true;img.classList.remove('image-pending')};
  const failed=()=>{status.hidden=false;status.textContent=tr('加载失败 · 点击重试','Failed · Tap to retry');status.classList.add('image-retry')};
  img.classList.add('image-pending');img.addEventListener('load',ready);img.addEventListener('error',failed);
  status.onclick=e=>{if(!status.classList.contains('image-retry'))return;e.preventDefault();e.stopPropagation();status.classList.remove('image-retry');status.textContent=tr('正在重试…','Retrying…');img.removeAttribute('srcset');const u=new URL(img.src,location.href);u.searchParams.set('retry',Date.now());img.src=u.href};
  if(img.complete){if(img.naturalWidth)ready();else failed()}
 });
}
function albumMarkup(){
  if(!sources.length)return '<p class="album-empty">'+tr('暂无照片','No photos yet')+'</p>';
  return '<section class="photo-book" aria-label="'+tr('相册','Album')+'">'+
    '<div class="album-tip"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 5 5M7.5 10.5h6m-3-3v6"/></svg>'+
      tr('点击查看大图','Tap a photo to enlarge')+'</div><div class="photo-grid">'+sources.map((url,i)=>
    '<button type="button" class="glass photo-card" data-photo="'+i+'"><img draggable="false" src="'+url+'"'+optimizedImageAttrs(url)+' alt="" '+(i===0?'loading="eager" fetchpriority="high"':'loading="lazy" decoding="async"')+'><span><b>'+contentText(albumCaptions[i]||tr('照片 ','Photo ')+(i+1))+'</b>'+icon('external')+'</span></button>'
  ).join('')+'</div>'+viewerMarkup()+'</section>';
}

let releaseAlbum=()=>{};
function setupAlbum(){
  releaseAlbum();
  releaseAlbum=()=>{};
  const viewer=$('.album-lightbox');
  if(!viewer)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const releaseViewer=setupViewer(viewer,reduced);
  const releaseStack=setupStack(viewer,reduced);
  releaseAlbum=()=>{releaseStack();releaseViewer()};
}

function setupStack(viewer,reduced){
  const book=viewer.closest('.photo-book'),grid=book.querySelector('.photo-grid'),scroller=$('.site-scroll');
  const size=grid.childElementCount;
  if(size<2){book.classList.add('single-photo');return ()=>{}}
  const tools=document.createElement('div');
  tools.className='deck-tools';
  tools.innerHTML='<div class="deck-pages"><button type="button" aria-label="'+tr('上一张','Previous photo')+'">'+icon('left')+'</button><output></output><button type="button" aria-label="'+tr('下一张','Next photo')+'">'+icon('right')+'</button></div>'+
    '<button type="button" class="pill unfold">'+tr('下滑或点击展开','Unfold album')+'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg></button>';
  book.insertBefore(tools,viewer);
  const [prev,next,expand]=tools.querySelectorAll('button'),count=tools.querySelector('output'),tip=book.querySelector('.album-tip');
  const group=new AbortController(),signal=group.signal;
  let snapTimer=0,faces=[],progress=0,distance=1,frame=0,last=0,isOpen=null,turn=null,drag=null,ignoreUntil=0,disposed=false;
  const amount=()=>Math.min(1,Math.max(0,scroller.scrollTop/distance));
  function paint(){
    const p=progress, e=p*p*(3-2*p), f=1-e;
    const offset=Math.min(distance,Math.max(0,scroller.scrollTop));
    const open=p===1;
    grid.style.transform='translateY('+offset+'px)';
    tools.style.transform='translate(-50%,'+(offset-14*e)+'px)';
    tools.style.opacity=Math.max(0,1-p*4);
    tools.inert=p>=.25;
    tip.style.transform='translateY('+offset+'px)';
    tip.style.opacity=Math.max(0,1-4*f);
    tip.setAttribute('aria-hidden',String(!open));
    book.classList.toggle('is-unfolding',p>0&&!open);
    grid.style.setProperty('--extra-opacity',Math.max(0,1-2.5*f));
    if(open!==isOpen){
      isOpen=open;
      grid.classList.toggle('folded',!open);
      for(const card of grid.children)card.inert=!open&&card!==grid.firstElementChild;
    }
    for(const {card,dx,dy,angle,scale} of faces){
      card.style.transform=open?'':'translate('+dx*f+'px,'+dy*f+'px) rotate('+angle*f+'deg) scale('+(1+(scale-1)*f)+')';
    }
  }
  function tick(now){
    frame=0;
    const goal=amount(),dt=last?Math.min(64,now-last):16;
    last=now;
    progress+= (goal-progress)*(1-Math.exp(-dt/74));
    if(reduced.matches||Math.abs(progress-goal)<.001)progress=goal;
    if(progress!==goal)frame=requestAnimationFrame(tick);else last=0;
    paint();
  }
  function scroll(){
    clearTimeout(snapTimer);
    const p=amount();
    if(p>0&&p<1)snapTimer=setTimeout(()=>{
      if(!viewer.open&&!drag)scroller.scrollTo({top:amount()>.22?distance:0,behavior:reduced.matches?'instant':'smooth'});
    },190);
    if(turn&&amount()>.05)turn.cancel();
    if(!frame)frame=requestAnimationFrame(tick);
  }
  function measure(){
    const w=grid.clientWidth,h=scroller.clientHeight;
    if(!w||!h)return;
    distance=Math.round(Math.min(410,Math.max(180,h*.46)));
    book.style.paddingBottom=distance+'px';
    grid.style.minHeight=Math.max(0,h-72)+'px';
    const cardW=grid.firstElementChild.offsetWidth,cardH=grid.firstElementChild.offsetHeight;
    const scale=Math.min(w<540?1:1.48,w*(w<540?.74:.72)/cardW,Math.max(104,h-188)/cardH,h*.59/cardH);
    const center=Math.max(cardH*scale*.59,(h-120)*.47);
    tools.style.top=Math.round(center+cardH*scale*.57+Math.min(39,h*.054))+'px';
    for(const {card} of faces)card.style.transform="";
    faces=[0,-1,1,-1.72,1.72].slice(0,size).map((slot,i)=>{
      const card=grid.children[i];
      if(i<3)card.querySelector('img').loading='eager';
      return {card,dx:w/2+slot*Math.min(w*.054,55)-card.offsetLeft-cardW/2,
        dy:center+Math.abs(slot)*7-card.offsetTop-cardH/2,angle:slot*6.3,scale};
    });
    count.textContent=String(+grid.firstElementChild.dataset.photo+1).padStart(2,'0')+' / '+String(size).padStart(2,'0');
    progress=amount();
    paint();
  }
  async function flip(direction){
    if(turn||viewer.open||progress>.04||amount()>.04)return;
    const first=grid.firstElementChild;
    const focused=first===document.activeElement;
    book.classList.add('is-turning');
    const base=first.style.transform;
    if(!reduced.matches){
      turn=first.animate([
        {transform:base,opacity:1},
        {transform:base+' perspective(1050px) translateX('+(-direction*21)+'%) rotateY('+(-direction*38)+'deg) rotate('+(-direction*5)+'deg)',opacity:.88,offset:.65},
        {transform:base+' perspective(1050px) translateX('+(-direction*52)+'%) rotateY('+(-direction*76)+'deg)',opacity:0}
      ],{duration:265,easing:'cubic-bezier(.38,.04,.54,1)'});
      await turn.finished.catch(()=>{});
      if(disposed)return;
    }
    if(amount()<.05){
      if(direction>0)grid.append(first);else grid.prepend(grid.lastElementChild);
      first.inert=true;
      first.style.transform='';
      grid.firstElementChild.inert=false;
      measure();
      const top=grid.firstElementChild;
      if(focused)top.focus({preventScroll:true});
      if(!reduced.matches){
        const dest=top.style.transform;
        turn=top.animate([{transform:dest+' translateX('+(direction*7)+'%) rotate('+(direction*4)+'deg) scale(.955)'},{transform:dest}],
          {duration:155,easing:'cubic-bezier(.16,.86,.34,1)'});
        await turn.finished.catch(()=>{});
        if(disposed)return;
      }
    }
    turn=null;
    book.classList.remove('is-turning');
    book.dispatchEvent(new Event('turnend'));
  }
  prev.onclick=()=>flip(-1);
  next.onclick=()=>flip(1);
  expand.onclick=()=>scroller.scrollTo({top:distance,behavior:reduced.matches?'instant':'smooth'});
  document.addEventListener('keydown',event=>{
    if(event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||event.target.closest('input,textarea,select,[contenteditable]')||document.querySelector('dialog[open]'))return;
    if((event.key==='ArrowLeft'||event.key==='ArrowRight')&&progress<.04){
      event.preventDefault();flip(event.key==='ArrowLeft'?-1:1);
    }
  },{signal});
  grid.addEventListener('pointerdown',e=>{
    if(e.button===0&&progress<.04&&e.isPrimary)drag={id:e.pointerId,x:e.clientX,y:e.clientY};
  },{signal});
  window.addEventListener('pointerup',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    drag=null;
    if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.35){
      ignoreUntil=performance.now()+350;
      flip(dx<0?1:-1);
    }
  },{signal});
  window.addEventListener('pointercancel',()=>{drag=null},{signal});
  grid.addEventListener('click',e=>{
    if(performance.now()<ignoreUntil||progress>0&&!isOpen){e.preventDefault();e.stopImmediatePropagation()}
  },{signal,capture:true});
  grid.addEventListener('reorder',()=>{isOpen=null;measure()},{signal});
  const observer=new ResizeObserver(measure);
  observer.observe(scroller);observer.observe(grid);observer.observe(grid.firstElementChild);
  scroller.addEventListener('scroll',scroll,{passive:true,signal});
  measure();
  return ()=>{disposed=true;clearTimeout(snapTimer);turn?.cancel();group.abort();observer.disconnect();cancelAnimationFrame(frame)};
}

function viewerMarkup(){
  return `<dialog class="glass viewer album-lightbox" aria-label="${tr('查看照片','Photo viewer')}">
    <div class="photo-head">
      ${icon('album')}<span class="photo-number" aria-live="polite"></span>
      <div class="photo-progress" aria-hidden="true"></div>
      <button type="button" class="viewer-close" aria-label="${tr('关闭','Close')}" autofocus><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
    </div>
    <div class="photo-stage">
      <img class="photo-wash" alt="" aria-hidden="true" draggable="false">
      <div class="photo-leaf"><img class="photo-full" alt="" draggable="false" decoding="async"></div>
      <button type="button" class="photo-retry" hidden>${tr('大图加载失败 · 重试','Reload full image')}</button>
    </div>
    <div class="photo-bar">
      <div class="viewer-caption" aria-live="polite" aria-atomic="true"></div>
      <div class="viewer-tools">
        <button type="button" id="album-prev" aria-label="${tr('上一张','Previous')}">${icon('left')}</button>
        <button type="button" id="album-auto"></button>
        <button type="button" id="album-next" aria-label="${tr('下一张','Next')}">${icon('right')}</button>
      </div>
    </div>
  </dialog>`;
}
function setupViewer(viewer,reduced){
  const q=s=>viewer.querySelector(s), stage=q('.photo-stage'), leaf=q('.photo-leaf'), full=q('.photo-full'), wash=q('.photo-wash');
  const count=q('.photo-number'), caption=q('.viewer-caption'), retry=q('.photo-retry'), auto=q('#album-auto');
  const cards=Array.from(viewer.closest('.photo-book').querySelectorAll('[data-photo]'));
  const photos=cards.map(card=>{
    const i=Number(card.dataset.photo);
    return {url:sources[i],text:albumCaptions[i]||'',thumb:card.querySelector('img'),index:i};
  });
  const total=photos.length;
  let current=0, timer=0, loading=null, touch=null, turn=null, closing=false;
  if(total<2)q('.viewer-tools').hidden=true;
  function setPlay(on){
    clearInterval(timer);
    timer=on&&total>1?setInterval(()=>{if(viewer.open&&!document.hidden)show(current+1,1)},6500):0;
    auto.innerHTML=timer?icon('pause')+tr('暂停轮播','Pause'):icon('play')+tr('自动轮播','Slideshow');
    auto.setAttribute('aria-pressed',String(!!timer));
  }
  function stopTurn(){
    if(turn){turn.cancel();turn=null}
    stage.querySelector('.last-leaf')?.remove();
  }
  function cancelLoad(){
    if(loading){loading.onload=loading.onerror=null;loading=null}
  }
  function show(index,dir=0){
    if(!total||closing)return;
    stopTurn();
    cancelLoad();
    if(dir&&!reduced.matches&&full.complete&&full.naturalWidth){
      const old=leaf.cloneNode(true);
      old.classList.add('last-leaf');
      old.setAttribute('aria-hidden','true');
      stage.append(old);
      const origin=dir>0?'left center':'right center';
      old.style.transformOrigin=origin;
      turn=old.animate([
        {transform:'rotateY(0)',opacity:1},
        {transform:'rotateY('+(-dir*31)+'deg)',opacity:.83,offset:.53},
        {transform:'rotateY('+(-dir*89)+'deg)',opacity:0}
      ],{duration:420,easing:'cubic-bezier(.3,.12,.2,1)',fill:'forwards'});
      turn.onfinish=()=>{old.remove();turn=null};
      leaf.animate([{opacity:.42,transform:'translateX('+(dir*6)+'%) scale(.975)'},{opacity:1,transform:'none'}],{duration:390,easing:'ease-out'});
    }
    current=(index+total)%total;
    const p=photos[current], label=String(current+1).padStart(2,'0')+' / '+String(total).padStart(2,'0');
    count.textContent=label;
    viewer.style.setProperty('--album-progress',(current+1)/total);
    caption.textContent=p.text;
    caption.scrollTop=0;
    full.alt=p.text;
    retry.hidden=true;
    const preview=p.thumb.currentSrc||p.thumb.src;
    wash.src=preview;
    full.src=preview;
    const img=loading=new Image();
    img.onload=()=>{full.src=p.url;loading=null};
    img.onerror=()=>{retry.hidden=false;loading=null;setPlay(false)};
    img.src=p.url;
  }
  function step(dir){
    if(total<2)return;
    if(timer)setPlay(true);
    show(current+dir,dir);
  }
  function close(){
    if(closing||!viewer.open)return;
    closing=true;
    setPlay(false);
    if(reduced.matches){viewer.close();return}
    viewer.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(8px) scale(.975)'}],{duration:155,easing:'ease-in'}).onfinish=()=>viewer.close();
  }
  cards.forEach((card,i)=>card.onclick=()=>{
    if(viewer.open)return;
    closing=false;
    setPlay(false);
    show(i);
    viewer.showModal();
    if(!reduced.matches)viewer.animate([{transform:'translateY(14px) scale(.944)',opacity:0},{transform:'none',opacity:1}],{duration:320,easing:'cubic-bezier(.2,.78,.28,1)'});
  });
  viewer.onclose=()=>{closing=false;setPlay(false);stopTurn();cancelLoad();touch=null};
  viewer.oncancel=e=>{e.preventDefault();close()};
  viewer.onclick=e=>{
    if(e.target!==viewer)return;
    const r=viewer.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();
  };
  q('.viewer-close').onclick=close;
  retry.onclick=()=>show(current);
  q('#album-prev').onclick=()=>step(-1);
  q('#album-next').onclick=()=>step(1);
  auto.onclick=()=>setPlay(!timer);
  viewer.onkeydown=e=>{
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
    e.preventDefault();e.stopPropagation();
    step(e.key==='ArrowRight'?1:-1);
  };
  stage.ontouchstart=e=>{touch=e.touches.length===1&&!e.target.closest('button')?e.touches[0]:null};
  stage.ontouchcancel=()=>{touch=null};
  stage.ontouchend=e=>{
    if(!touch)return;
    const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
    touch=null;
    if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.35)step(dx<0?1:-1);
  };
  return ()=>{clearInterval(timer);cancelLoad();stopTurn();if(viewer.open)viewer.close()};
}

function landing(){
  return `<section class="welcome">
    <div class="intro-copy">
      <div class="hello"><i></i>HELLO / 你好</div>
      <h1 aria-label="Hi, ${tr('我是水晶水晶','I’m Amethyst')}">Hi,<br><span class="name-line">${tr('我是','I’m ')}<span id="typed-name">${siteName()}</span></span></h1>
      <p class="signature">${tr('创造、探索、记录。','Create, explore, document.')}</p>
      <p class="intro-note">${tr('我在这里分享做过的项目、喜欢的游戏，还有一些日常片段。','A collection of my projects, the games I love and moments from everyday life.')}</p>
      <div class="interests"><span><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10"/></svg>Minecraft</span><span><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M9 17V5l11-2v12M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0M20 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0"/></svg>${tr('音乐游戏','Rhythm games')}</span><span><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16"/></svg>Web</span></div>
      <div class="intro-links"><a class="primary-glass" href="#/projects">${tr('查看项目','Projects')} ${icon('right')}</a><a href="#/about">${tr('关于我','About me')}</a></div>
    </div>
    <div class="portrait-scene">
      <div class="orbit" aria-hidden="true"></div>
      <div class="gems" aria-hidden="true"><b></b><b></b><b></b><b></b></div>
      <button type="button" class="portrait-frame" aria-label="${tr('摸摸头','Pat my head')}"><img src="assets/hero/hero-640.webp"${optimizedImageAttrs('assets/hero/hero-640.webp')} fetchpriority="high" width="1000" height="1000" alt=""></button>
      <i class="bubble"></i><i class="bubble"></i><i class="bubble"></i>
      <a class="photo-link glass" href="#/album">${icon('album')} ${tr('我的相册','My album')} ${icon('right')}</a>
    </div>
  </section>`;
}
let typingTimer, greetingTimer;
function setupWelcome(){
  clearTimeout(typingTimer);
  clearTimeout(greetingTimer);
  const name=$('#typed-name');
  if(!name)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const names=['水晶水晶','sjsj','Crystal'];
  let index=0;
  let length=0;
  let deleting=false;
  function type(){
    if(reduced.matches){name.textContent=siteName();return;}
    length+=deleting?-1:1;
    name.textContent=names[index].slice(0,length);
    let delay=deleting?105:175;
    if(length===names[index].length){deleting=true;delay=1700;}
    else if(length===0){deleting=false;index=(index+1)%names.length;delay=300;}
    typingTimer=setTimeout(type,delay);
  }
  type();
  document.querySelectorAll('.intro-links a, .portrait-scene .photo-link').forEach(link=>{
    link.addEventListener('pointerenter', event=>{
      if (event.pointerType !== 'mouse' || reduced.matches) return;
      link.animate([
        {translate:'0 0', rotate:'0deg'},
        {translate:'0 -5px', rotate:'-2deg', offset:.34},
        {translate:'0 2px', rotate:'1deg', offset:.63},
        {translate:'0 0', rotate:'0deg'}
      ], {duration:540, easing:'ease-out'});
    });
  });
  const portrait=$('.portrait-frame');
  function localGreeting(){
    const hour=new Date().getHours();
    if(hour<5 || hour>=23) return tr('夜深啦，看完这页就早点睡吧～','Up late? Get some rest soon!');
    if(hour<11) return tr('早呀，今天也要元气满满！','Good morning! Have a lovely day!');
    if(hour<14) return tr('中午好，吃过午饭了吗？','Hi there! Had lunch yet?');
    if(hour<18) return tr('下午好呀，来听首歌吗？','Good afternoon! Fancy a song?');
    return tr('晚上好，今天过得怎么样？','Good evening! How was your day?');
  }
  const greetings=tr(['嗨，你好呀！','摸摸我吧～','今天也要开心哦','看看我的相册？'],['Hello there!','Pat my head!','Have a lovely day!','See my photos?']);
  let greeting=Math.floor(Math.random()*greetings.length);
  let firstGreeting=true;
  if(!reduced.matches){
    function greet(){
      if(!document.hidden&&!document.querySelector('dialog[open]')){
        const bubble=document.createElement('span');
        bubble.className='portrait-greeting';
        bubble.setAttribute('aria-hidden','true');
        bubble.textContent=firstGreeting ? localGreeting() : greetings[greeting];
        firstGreeting=false;
        greeting=(greeting+1+Math.floor(Math.random()*(greetings.length-1)))%greetings.length;
        portrait.append(bubble);
        setTimeout(()=>bubble.remove(),3400);
      }
      greetingTimer=setTimeout(greet,8000+Math.random()*7000);
    }
    greetingTimer=setTimeout(greet,4200);
  }
  portrait.onclick=()=>{
    if(reduced.matches)return;
    if(portrait.getAnimations().some(animation=>animation.playState==='running'&&!(animation instanceof CSSTransition)))return;
    portrait.animate([
      {transform:'scale(1)'},
      {transform:'scale(1.025,.94)',offset:.24},
      {transform:'scale(1)'}
    ],{duration:340,easing:'ease-out'});
    for(let i=0;i<3;i++){
      const bubble=document.createElement('i');
      bubble.className='pat-bubble sparkle';
      bubble.textContent=i===1?'♥':'✦';
      bubble.setAttribute('aria-hidden','true');
      bubble.style.left=(32+i*17)+'%';
      portrait.append(bubble);
      const drift=(i-1)*32;
      const rise=bubble.animate([
        {opacity:0,transform:'scale(.45)'},
        {opacity:1,offset:.25},
        {opacity:0,transform:'translate('+drift+'px,-75px) scale(1.15)'}
      ],{duration:950,delay:i*75,easing:'ease-out'});
      rise.onfinish=()=>bubble.remove();
    }
  };
}
function updateTabs(path){
  const previous=document.querySelector("#nav [aria-current]");
  const nav=$('#nav');
  const tabs=[['/',tr('首页','Home'),'home'],['/projects',tr('项目','Projects'),'projects'],['/activity',tr('更新日志','Changelog'),'activity'],['/album',tr('相册','Album'),'album'],['/about',tr('关于','About'),'about']];
  tabs.forEach(([route,label,symbol],index)=>{
    let link=nav.children[index];
    if(!link){
      link=document.createElement('a');
      link.href='#'+route;
      link.innerHTML=icon(symbol)+'<span></span>';
      nav.append(link);
    }
    link.querySelector('span').textContent=label;
    link.setAttribute('aria-label',label);

    if(path===route||(route!=='/'&&path.startsWith(route+'/')))link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  const selected=nav.querySelector('[aria-current]');
  if(selected && selected!==previous){
    const delta=previous ? previous.offsetLeft-selected.offsetLeft : 0;
    selected.style.setProperty('--slide',delta+'px');
  }
}
let contentRequest=0;
let publishedAt=0;
let logState='idle';
async function getPublished(path,seq){
  const active=()=>seq===contentRequest&&location.hash.slice(1)===path;
  try{
    const {endpoint,publishableKey}=globalThis.guestConfig,origin=new URL(endpoint).origin;
    const rows=[],limit=250;
    for(;;){
      const r=await fetch(origin+'/rest/v1/site_content?select=kind,zh,en,day,path,position,icon&order=created_at.desc,id&limit='+limit+'&offset='+rows.length,
        {headers:{apikey:publishableKey},cache:'no-store',signal:AbortSignal.timeout(6000)});
      if(!active())return;
      if(!r.ok)throw new Error('Content request failed');
      const page=await r.json();
      if(!active())return;
      if(!Array.isArray(page))throw new Error('Invalid content');
      rows.push(...page);
      if(page.length<limit)break;
    }
    const photos=rows.filter(r=>r?.kind==='photo'&&typeof r.path==='string'&&/^(gallery\/photo-[1-5]\.jpg|[a-f0-9-]{36}\.webp)$/.test(r.path)).sort((a,b)=>b.position-a.position);
    const logs=rows.filter(r=>r?.kind==='log'&&/^\d{4}-\d\d-\d\d$/.test(r.day)&&typeof r.zh==='string').map(r=>[r.day,r.zh,r.en||r.zh,r.icon]);
    const urls=photos.map(r=>r.path.startsWith('gallery/')?r.path:origin+'/storage/v1/object/public/site-photos/'+r.path);
    const captions=photos.map(r=>tr(r.zh,r.en||r.zh)||'');
    function refresh(){
      if(!active())return;
      const modal=$('.album-lightbox[open]'),turn=$('.photo-book.is-turning');
      if(modal||turn){(modal||turn).addEventListener(modal?'close':'turnend',refresh,{once:true});return}
      const album=path==='/album', scroller=$('.site-scroll');
      const changed=album?JSON.stringify([sources,albumCaptions])!==JSON.stringify([urls,captions]):JSON.stringify(updates)!==JSON.stringify(logs);
      const expanded=$('#more-changes[aria-expanded=true]');
      const front=$('.photo-grid .photo-card');
      const current=front&&+front.dataset.photo;
      const keep=album&&front&&(current!==0||scroller.scrollTop>0)?sources[current]:null;
      const scroll=scroller.scrollTop;
      sources=urls;albumCaptions=captions;updates=logs;publishedAt=Date.now();
      if(path==='/activity')logState='ready';
      if(!changed&&path!=='/activity')return;
      render(true);
      if(expanded&&$('#more-changes')){
        $('#changes').classList.add('expanded');
        $('#more-changes').setAttribute('aria-expanded','true');
        $('#more-changes').textContent=tr('收起动态','Show less');
      }
      if(keep&&urls.indexOf(keep)>0){
        const grid=$('.photo-grid');
        const cards=Array.from(grid.children);
        grid.append(...cards.slice(0,urls.indexOf(keep)));
        grid.dispatchEvent(new Event('reorder'));
      }
      scroller.scrollTop=scroll;
    }
    refresh();
  }catch{if(active()&&path==='/activity'){logState='error';render(true)}}
}
function render(fromContent){
  const path=location.hash.slice(1)||'/';
  if(fromContent!==true && ['/activity','/album'].includes(path)){
    if(path==='/activity'){logState='loading';getPublished(path,++contentRequest);}
    else if(Date.now()-publishedAt>15000)getPublished(path,++contentRequest);
  }
  updateTabs(path);
  $('#site-footer').hidden=path==='/';
  let html='';
  if(path==='/')html=landing();
else if(path==='/projects'){html='<section class="glass panel page"><div class="eyebrow">PROJECT INDEX</div><h2>'+tr('所有项目','All projects')+'</h2><div class="filters"><button data-cat="all">'+tr('全部','All')+'</button>'+(window.Moonrise?'<button data-cat="build">'+tr('建筑','Builds')+'</button>':'')+'<button data-cat="web">Web</button><button data-cat="astrbot">AstrBot</button><input class="search" id="search" aria-label="Search" placeholder="'+tr('搜索项目','Search projects')+'"></div><div id="results"></div></section>'}
else if(projects.some(project=>path==='/projects/'+project.id)){
  html=projectDetails(projects.find(project=>path==='/projects/'+project.id));
}
else if(path==='/activity'){html='<section class="glass panel page"><div class="eyebrow">CHANGELOG</div><h2>'+tr('更新日志','Changelog')+'</h2>'+ (logState==='loading'?'<p role="status" aria-live="polite">'+tr('正在加载最新日志…','Loading latest changelog…')+'</p>':(logState==='error'?'<p role="status">'+tr('最新日志加载失败，以下为备用日志。','Unable to load latest updates. Showing saved entries.')+' <button type="button" class="pill" id="retry-logs">'+tr('重试','Retry')+'</button></p>':'')+activity())+'</section>'}
else if(path==='/guestbook'){
  html='<section class="glass panel page message-wall"><div class="wall-heading"><h2>'+tr('留言墙','Guestbook')+'</h2><button id="wall-write" type="button">'+tr('写留言','Write a message')+'</button></div><p>'+tr('这里显示访客的公开留言。','This wall shows public messages from visitors.')+'</p><div id="guest-stream" class="guest-stream" aria-hidden="true"></div><ol id="wall-list" class="guest-list wall-list"></ol></section>';
}
else if(path==='/album')html=albumMarkup();
else if(path==='/about'){
  const intro=tr(
    '<p>一名卑微女大，也是一名随缘更新的 UP 与独立网页项目开发者，主要使用 Codex 和 DSH 协助开发。</p><p>没什么特别的爱好，平时没事就打打游戏，喜欢玩方块人、打各种音游，<del>（总是忍不住促销时在 Steam 买游戏）</del>，偶尔也会在 B 站直播《Minecraft》和《崩坏：星穹铁道》。</p><p>曾经是一名音游谱师和作曲家（已放弃），热爱把自己的小创意变成作品。</p>',
    '<p>I’m a university student, an occasional video creator and an indie web developer. I build my projects with help from Codex and DSH.</p><p>I spend my free time playing Minecraft and rhythm games <del>(and buying games whenever Steam has a sale)</del>. Sometimes I stream Minecraft and Honkai: Star Rail on Bilibili.</p><p>I used to make rhythm game charts and compose music. These days I love turning little ideas into things I can share.</p>'
  );
  html='<section class="glass panel page bio"><div><img class="avatar" src="assets/avatar/avatar.jpg"'+optimizedImageAttrs('assets/avatar/avatar.jpg')+' width="256" height="256" alt="'+siteName()+'"><h2>'+siteName()+'</h2>'+intro+'</div><div class="companion-media"><img class="companion" decoding="async" src="assets/companion/companion.webp" width="480" height="480" alt="" /></div></section><section class="glass panel page"><h2>'+tr('个人链接','Find me online')+'</h2><div class="profile-links">'+profileLinks.map(([name,href,en],i)=>'<a class="pill" href="'+href+'" target="_blank" rel="noopener noreferrer"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="'+profileIconPaths[i]+'"/></svg>'+tr(name,en||name)+' '+icon('external')+'</a>').join('')+'</div></section>';
}
else{html='<section class="glass panel page"><h2>404</h2><a href="#/">Home</a></section>'}
$('#view').innerHTML='<div class="view">'+html+'</div>';if($('#retry-logs'))$('#retry-logs').onclick=()=>render();imageFeedback();setupWelcome();setupAlbum();animateUpdates();document.dispatchEvent(new Event('viewrender'));if(path==='/projects'){const update=()=>{$('#results').innerHTML=projects.filter(p=>(category==='all'||p.category===category)&&[p.name,p.english,p.id,...p.tags].join(' ').toLowerCase().includes(query.toLowerCase())).map(projectCard).join('')||'<p>'+tr('暂无匹配项目','No matching projects')+'</p>';document.querySelectorAll('[data-cat]').forEach(b=>b.classList.toggle('active',b.dataset.cat===category))};$('#search').value=query;$('#search').oninput=e=>{query=e.target.value;update()};document.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{category=b.dataset.cat;update()});update()}}
let navigationId=0;
window.addEventListener('hashchange',async()=>{
  const id=++navigationId;
  const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const outgoing=$('#view .view');
  updateTabs(location.hash.slice(1)||'/');
  if(motion&&outgoing?.animate){
    const exit=outgoing.animate([
      {opacity:1,transform:'scale(1)'},
      {opacity:0,transform:'translateY(-5px) scale(.986)'}
    ],{duration:100,easing:'ease-out',fill:'forwards'});
    await Promise.race([exit.finished.catch(()=>{}),new Promise(resolve=>setTimeout(resolve,115))]);
  }
  if(id!==navigationId)return;
  $('.site-scroll').scrollTo(0,0);
  render();
  const page=$('#view .view');
  if(!motion||!page.animate)return;
  page.animate([
    {opacity:0,transform:'translateY(24px) scale(.992)'},
    {opacity:1,transform:'translateY(-4px) scale(1)',offset:.64},
    {transform:'translateY(0) scale(1)'}
  ],{duration:400,easing:'cubic-bezier(.2,.72,.28,1)'});
  page.querySelectorAll('.wall-list li,.profile-links a,.interests span').forEach((item,i)=>{
    if(i>5)return;
    item.animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'translateY(0)'}],
      {delay:i*45,duration:215,easing:'ease-out',fill:'backwards'});
  });
});
let litCard;
document.addEventListener('pointermove',event=>{
  const card=event.target.closest('.glass');
  if(litCard&&litCard!==card){
    litCard.style.removeProperty('--x');
    litCard.style.removeProperty('--y');
  }
  litCard=card;
  if(!card)return;
  const rect=card.getBoundingClientRect();
  card.style.setProperty('--x',event.clientX-rect.left+'px');
  card.style.setProperty('--y',event.clientY-rect.top+'px');
});
$('#pick').innerHTML=icon('music');$('#play').innerHTML=icon('play');const audio=$('#audio');$('#pick').onclick=()=>$('#file').click();
// One short terminal intro per tab. Keep rendering the site behind it.
(() => {
  const boot = $('#boot');
  if (!boot) return;
  let seen = false;
  try { seen = !!sessionStorage.getItem('sjsj-boot'); } catch {}
  if (seen || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    boot.remove();
    return;
  }
  const log = $('#bootlog');
  const pane = document.createElement('div');
  pane.className = 'crystal-console';
  pane.innerHTML = '<div class="console-title"><span aria-hidden="true"></span> Amethyst Terminal <i aria-hidden="true"></i></div>';
  const skip = document.createElement('button');
  skip.type = 'button';
  skip.className = 'console-skip';
  skip.textContent = tr('跳过启动', 'Skip intro');
  log.setAttribute('aria-hidden', 'true');
  pane.append(log);
  boot.append(pane, skip);
  const lines = [
    ['$', 'terminal --init ' + siteName()],
    ['[boot]', tr('个人终端正在启动…', 'Starting personal terminal…')],
    ['[ok]', 'workspace.ready = true']
  ];
  const timers = lines.map(([prefix, text], i) => setTimeout(() => {
    const line = document.createElement('span');
    const tag = document.createElement('b');
    tag.textContent = prefix;
    line.append(tag, document.createTextNode(text));
    log.append(line);
  }, [0, 620, 1440][i]));
  function finish() {
    timers.forEach(clearTimeout);
    document.removeEventListener('keydown', onKey, true);
    boot.removeEventListener('click', finish);
    boot.classList.add('done');
    boot.inert = true;
    setTimeout(() => boot.remove(), 300);
  }
  function onKey(e) {
    if (e.key === 'Escape' || e.key === 'Tab') finish();
  }
  document.addEventListener('keydown', onKey, true);
  boot.addEventListener('click', finish);
  timers.push(setTimeout(finish, 3000));
  try { sessionStorage.setItem('sjsj-boot', '1'); } catch {}
})();


/* Local music library */
const expanded=document.createElement('section');
expanded.className='island-expanded';
expanded.id='music-details';
expanded.inert=true;
expanded.innerHTML='<div class="music-head"><div class="music-art">'+icon('music')+'</div><div><strong>Space Walk (PIKASONIC Remix)</strong><small>HOYO-MiX · PIKASONIC</small></div></div><div class="music-controls"><label>Volume <input id="music-volume" type="range" min="0" max="1" step=".01"></label><label><input id="music-loop" type="checkbox"> Loop</label></div><button id="music-default" type="button">内置曲目 / Featured track</button> <button id="music-import">选择本地音乐 / Import music</button><p id="music-current"></p><details><summary>版权与授权 / Credits</summary><p>原曲 / Original: HOYO-MiX<br>Remix: PIKASONIC<br>Source: Honkai: Star Rail<br>授权状态 / License: 尚未获得明确授权 / Permission not confirmed.</p><p>本站内置试听，也支持用户导入本地音乐。版权归相关权利人所有。</p></details>';
$('.player').append(expanded);
$('#music-import').onclick=()=>$('#file').click();
const vol=$('#music-volume'), loop=$('#music-loop');audio.volume=Number(localStorage.getItem('sjsj-volume')??'.5');vol.value=audio.volume;audio.loop=localStorage.getItem('sjsj-loop-preference')!=='false';loop.checked=audio.loop;
vol.oninput=()=>{audio.volume=Number(vol.value);localStorage.setItem('sjsj-volume',vol.value)};loop.onchange=()=>{audio.loop=loop.checked;localStorage.setItem('sjsj-loop-preference',String(loop.checked))};

const island=$('.player');
island.classList.add('island','expanded');
expanded.inert=false;
$('#pick').hidden=true;
$('.music-head').after($('#seek'));
$('.track').hidden=true;
$('.music-controls').prepend($('#play'));
const timeRow=document.createElement('div');timeRow.className='music-times';timeRow.innerHTML='<span>0:00</span><span>0:00</span>';$('#seek').after(timeRow);
function stamp(v){return Number.isFinite(v)?Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0'):'0:00'}
// Keep the spectrum compositor-only. Avoid forcing grid layout for every sample.
const spectrum=$('#dock-bars'),quietSpectrum=matchMedia('(prefers-reduced-motion: reduce)');
const columns=Array.from({length:64},()=>spectrum.appendChild(document.createElement('i')));
const heights=new Uint8Array(columns.length);
let ctx,analyser,bins,frameId=0,lastDraw=0,playingNow=false;
function enableSpectrum(){
  if(quietSpectrum.matches)return;
  try{
    if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'playback'});
    if(ctx.state!=='running'){
      ctx.resume().then(()=>{if(ctx.state==='running')enableSpectrum()}).catch(()=>{});
      return;
    }
    if(!analyser){
      const meter=ctx.createAnalyser();
      meter.fftSize=256;
      const source=ctx.createMediaElementSource(audio);
      source.connect(ctx.destination);
      source.connect(meter);
      bins=new Uint8Array(meter.frequencyBinCount);
      analyser=meter;
    }
    syncSpectrum();
  }catch{/* Native audio remains available without a spectrum. */}
}
function drawSpectrum(now){
  frameId=requestAnimationFrame(drawSpectrum);
  if(now-lastDraw<32)return;
  lastDraw=now;
  analyser.getByteFrequencyData(bins);
  for(let i=0;i<columns.length;i++){
    const height=3+Math.round(bins[Math.floor(i*1.65)]*34/255);
    if(heights[i]===height)continue;
    heights[i]=height;
    columns[i].style.transform='scaleY('+(height/37)+')';
  }
}
function syncSpectrum(){
  const moving=!!analyser&&playingNow&&!document.hidden&&!quietSpectrum.matches;
  spectrum.classList.toggle('meter-live',moving);
  if(moving&&!frameId)frameId=requestAnimationFrame(drawSpectrum);
  if(!moving&&frameId){cancelAnimationFrame(frameId);frameId=0}
}
quietSpectrum.addEventListener('change',()=>quietSpectrum.matches?syncSpectrum():playingNow&&enableSpectrum());
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&playingNow)enableSpectrum();
  syncSpectrum();
});
const seek=$('#seek'),playButton=$('#play'),musicNote=$('#music-current');
const featuredTrack='media/space-walk.mp3';
const backupTrack='media/space-walk.ogg';
let fallbackUsed=false, retryUsed=false, recoveryTimer=0, wantsPlayback=false;
function recoverAudio(){
  if(url||!wantsPlayback)return false;
  if(fallbackUsed)return false;
  const position=Number.isFinite(audio.currentTime)?audio.currentTime:0;
  if(!retryUsed){retryUsed=true;audio.load();}else{fallbackUsed=true;audio.src=backupTrack;}
  restorePosition=position;
  sourceVersion++;
  playMusic();
  return true;
}
let scrubbing=false,sourceVersion=0,positionSaved=0,restorePosition=0,bufferTimer=0;
let fileName='',notice='';
musicNote.setAttribute('role','status');
function showTrack(){
  const featured=!url||(/space.walk/i.test(fileName)&&/pikasonic/i.test(fileName));
  $('#track').textContent=featured?'Space Walk · PIKASONIC':fileName;
  $('.music-head strong').textContent=featured?'Space Walk (PIKASONIC Remix)':fileName;
  $('.music-head small').textContent=featured?'HOYO-MiX · PIKASONIC':tr('本地音乐','Local audio');
  expanded.querySelector('details').hidden=!featured;
  musicNote.textContent=notice||fileName||tr('内置曲目','Featured track');
}
function musicStatus(value){
  if(notice===value)return;
  notice=value;
  musicNote.textContent=value||fileName||tr('内置曲目','Featured track');
}
function updateMusicTimes(){
  const duration=audio.duration,valid=Number.isFinite(duration)&&duration>0;
  const current=valid&&scrubbing?duration*seek.valueAsNumber/100:audio.currentTime;
  const t=stamp(current),end=stamp(duration);
  if(timeRow.firstChild.textContent!==t)timeRow.firstChild.textContent=t;
  if(timeRow.lastChild.textContent!==end)timeRow.lastChild.textContent=end;
  if(!scrubbing&&valid)seek.value=100*current/duration;
}
function savePosition(force=false){
  if(!url||audio.currentSrc!==url||!Number.isFinite(audio.currentTime)||audio.readyState<1)return;
  if(!force&&performance.now()-positionSaved<5000)return;
  try{localStorage.setItem('sjsj-position',String(audio.currentTime))}catch{}
  positionSaved=performance.now();
}
audio.addEventListener('timeupdate',()=>{updateMusicTimes();savePosition();if(!audioCacheRequested&&!url&&!fallbackUsed&&audio.duration>0&&audio.buffered.length&&audio.buffered.end(audio.buffered.length-1)>=audio.duration-1&&!navigator.connection?.saveData&&navigator.serviceWorker?.controller){audioCacheRequested=true;navigator.serviceWorker.controller.postMessage('cache-featured-audio')}});
window.addEventListener('pagehide',()=>savePosition(true));
audio.addEventListener('loadedmetadata',()=>{
  if(restorePosition>0&&restorePosition<audio.duration)audio.currentTime=restorePosition;
  restorePosition=0;
  updateMusicTimes();
});
seek.oninput=()=>{scrubbing=true;updateMusicTimes()};
seek.onchange=()=>{
  scrubbing=false;
  if(Number.isFinite(audio.duration)&&audio.duration>0)audio.currentTime=audio.duration*seek.valueAsNumber/100;
  updateMusicTimes();
};
seek.onpointercancel=seek.onblur=()=>{scrubbing=false;updateMusicTimes()};
function playbackState(active){
  playingNow=active;
  island.classList.toggle('playing',active);
  syncSpectrum();
}
function musicError(){
  clearTimeout(recoveryTimer);
  if(recoverAudio())return;
  wantsPlayback=false;
  clearTimeout(bufferTimer);
  playbackState(false);
  musicStatus(tr('音乐加载失败，点播放重试','Audio unavailable. Press play to retry.'));
  playButton.innerHTML=icon('play');
}
audio.addEventListener('error',musicError);
audio.addEventListener('play',()=>{playButton.innerHTML=icon('pause')});
let audioCacheRequested=false;
audio.addEventListener('playing',()=>{
  clearTimeout(recoveryTimer);
  clearTimeout(bufferTimer);
  musicStatus('');
  playbackState(true);
  enableSpectrum();
});
function buffering(){
  if(audio.paused||audio.readyState>=3)return;
  playbackState(false);
  clearTimeout(bufferTimer);
  bufferTimer=setTimeout(()=>{
    if(!audio.paused&&audio.readyState<3){musicStatus(tr('正在缓冲…','Buffering…'));clearTimeout(recoveryTimer);recoveryTimer=setTimeout(()=>{if(wantsPlayback&&!audio.paused&&audio.readyState<3)musicError()},30000);}
  },380);
}
for(const event of ['waiting','stalled'])audio.addEventListener(event,buffering);
for(const event of ['pause','ended','emptied'])audio.addEventListener(event,()=>{
  if(!audio.paused&&!audio.ended)return;
  clearTimeout(bufferTimer);
  if(!audio.error)musicStatus('');
  playbackState(false);
  playButton.innerHTML=icon('play');
  savePosition(true);
});
function playMusic(gesture=false){
  wantsPlayback=true;
  clearTimeout(recoveryTimer);
  recoveryTimer=setTimeout(()=>{if(wantsPlayback&&audio.readyState<3)musicError()},30000);
  if(gesture){
    enableSpectrum();
    if(audio.error)audio.load();
  }
  const token=sourceVersion;
  audio.play().catch(error=>{
    if(token!==sourceVersion||error.name==='AbortError')return;
    if(error.name==='NotAllowedError'){
      wantsPlayback=false;clearTimeout(recoveryTimer);
      if(gesture)musicStatus(tr('请再次点播放','Tap play again'));
    }else musicError();
  });
}
playButton.onclick=()=>{
  clearAutoplayFallback();
  if(wantsPlayback&&!audio.error){wantsPlayback=false;clearTimeout(recoveryTimer);audio.pause();return}
  if(audio.error){fallbackUsed=false;retryUsed=false;}
  if(!selectedSource)selectSource(null);
  playMusic(true);
};
const originalApply=apply;apply=function(){originalApply();showTrack()};
showTrack();

// Choose one source before requesting audio so a late IndexedDB read cannot
// interrupt playback. Imported files remain on this device.
let library,selectedSource=false;
function openLibrary(){
  return library??=new Promise((resolve,reject)=>{
    const request=indexedDB.open('sjsj-music',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('tracks');
    request.onsuccess=()=>resolve(request.result);
    request.onerror=request.onblocked=()=>reject(request.error);
  });
}
function selectSource(file,resume=0){
  sourceVersion++;
  clearTimeout(recoveryTimer);
  wantsPlayback=false;fallbackUsed=false;retryUsed=false;
  selectedSource=true;
  audio.pause();
  const previous=url;
  url=file?URL.createObjectURL(file):undefined;
  fileName=file?.name||'';
  notice='';
  restorePosition=resume;
  scrubbing=false;
  seek.value=0;
  positionSaved=performance.now();
  audio.src=url||featuredTrack;
  if(previous)URL.revokeObjectURL(previous);
  showTrack();
}
$('#file').onchange=event=>{
  const file=event.target.files[0];
  if(!file)return;
  clearAutoplayFallback();
  selectSource(file);
  event.target.value='';
  localStorage.removeItem('sjsj-position');
  localStorage.removeItem('sjsj-featured-audio');
  playMusic(true);
  openLibrary().then(db=>db.transaction('tracks','readwrite').objectStore('tracks').put(file,'last')).catch(()=>{});
};
$('#music-default').onclick=()=>{
  clearAutoplayFallback();
  if(selectedSource&&!url)return;
  const resume=!audio.paused;
  localStorage.setItem('sjsj-featured-audio','true');
  selectSource(null);
  if(resume)playMusic(true);
};
async function restoreTrack(){
  if(localStorage.getItem('sjsj-featured-audio')==='true')return null;
  try{
    const db=await openLibrary();
    return await new Promise((resolve,reject)=>{
      const req=db.transaction('tracks').objectStore('tracks').get('last');
      req.onsuccess=()=>resolve(req.result instanceof Blob?req.result:null);
      req.onerror=()=>reject(req.error);
    });
  }catch{return null}
}
const trackReady=Promise.race([restoreTrack(),new Promise(resolve=>setTimeout(()=>resolve(null),1600))]).then(file=>{
  if(!selectedSource)selectSource(file,Number(localStorage.getItem('sjsj-position')||0));
});

/* Floating tools */
const tools = $('#quick-tools');
const trigger = $('#quick-trigger');
const toolsPanel = $('#quick-panel');
const dialog = $('#tool-dialog');
const toolSections = [island, $('#guest-panel'), $('#clock-panel')];
$('#quick-clock').innerHTML=icon('clock');
const toolButtons = [$('#quick-music'), $('#quick-guest'), $('#quick-clock'), $('#quick-top')];
const toolNames = [['音乐', 'Music'], ['留言', 'Guestbook'], ['本地时间', 'Local time'], ['回到顶部', 'Back to top']];
let activeTool = 0;
let drag;
let suppressClick = false;

const tip=$('#orb-tip');
const dragHint=document.createElement('span');
dragHint.className='drag-hint';
trigger.append(dragHint);
trigger.addEventListener('pointerenter',()=>{
  const rect=trigger.getBoundingClientRect();
  dragHint.style.left=Math.max(58-rect.left,Math.min(rect.width/2,innerWidth-rect.left-58))+'px';
});
let tipSeen=false;
$('#orb-tip-dismiss').onclick=()=>{
  tipSeen=true;
  tip.hidden=true;
  trigger.focus({preventScroll:true});
};
function updateDirection() {
  const rect = trigger.getBoundingClientRect();
  tools.dataset.direction = rect.top > innerHeight - rect.bottom ? 'up' : 'down';
  if(!tip.hidden){
    const center=rect.left+rect.width/2;
    const left=Math.max(10,Math.min(center-tip.offsetWidth+30,innerWidth-tip.offsetWidth-10));
    tip.style.left=(left-rect.left)+'px';
    tip.style.setProperty('--arrow',Math.max(16,Math.min(tip.offsetWidth-16,center-left))+'px');
  }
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
  tip.hidden=tipSeen||open;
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
function openToolPanel(index) {
  activeTool = index;
  toolSections.forEach((section, i) => { section.hidden = i !== index; });
  $('#tool-title').textContent = tr(...toolNames[index]);
  toggleTools(false);
  dialog.showModal();
  if (index === 1) refreshGuestbook();
}

toolButtons[1].removeAttribute('aria-haspopup');
toolButtons[1].removeAttribute('aria-controls');
toolButtons.forEach((button, index) => {
  button.onclick = () => {
    if(index===3){
      toggleTools(false);
      $('.site-scroll').scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
      return;
    }
    if (index === 1) {
      toggleTools(false);
      if (location.hash === '#/guestbook') {
        $('.site-scroll').scrollTo({top:0,behavior:quietMotion.matches?'instant':'smooth'});
      } else {
        location.hash = '/guestbook';
      }
      return;
    }
    openToolPanel(index);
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

const {endpoint:guestEndpoint,publishableKey:guestApiKey}=globalThis.guestConfig;
let guestNotes=[];
let guestState='idle';
let guestFeedback='';
let guestRead;
let guestSending=false;
const guestCopy={
  checking:['正在检查留言服务…','Checking the guestbook…'],
  unavailable:['留言服务暂时不可用。可以复制已写的内容，稍后再试。','The guestbook is temporarily unavailable. You can copy your draft and try again later.'],
  sending:['正在发送…','Sending…'],
  limited:['发送过于频繁或内容重复，请稍后再试。草稿已保留。','Too many or duplicate messages. Try later; draft retained.'],
  failed:['发送失败，内容已保留。请稍后重试。','Sending failed. Your draft is still here. Try again later.'],
  unknown:['暂未确认发送结果，内容已保留。稍后请先核对再重试。','Delivery could not be confirmed. Your draft is still here. Check before retrying.'],
  public:['已发送，可以在留言墙查看。','Sent. Your message is on the guestbook wall.'],
  private:['悄悄话已发送，仅站长可以查看。','Private message sent to the site owner.']
};
function updateGuestStatus(){
  const status=guestCopy[guestFeedback] || guestCopy[guestState];
  $('#guest-status').textContent=status ? tr(...status) : '';
  $('#guest-submit').disabled=guestSending || guestState!=='ready';
  $('#guest-retry').hidden=guestState!=='unavailable';
}
function guestRequest(query='',options={}){
  return fetch(guestEndpoint+query,{
    ...options,
    headers:{apikey:guestApiKey,...options.headers},
    cache:'no-store',
    signal:AbortSignal.timeout(9000)
  });
}
function refreshGuestbook(){
  if(guestRead)return guestRead;
  guestState='checking';
  updateGuestStatus();
  renderWall();
  guestRead=(async()=>{
    try{
      const response=await guestRequest('?select=id,nickname,message,created_at&is_public=eq.true&order=created_at.desc&limit=100');
      if(!response.ok)throw new Error('Guestbook unavailable');
      const rows=await response.json();
      guestNotes=rows.map(row=>({id:row.id,name:row.nickname,message:row.message,date:row.created_at}));
      guestState='ready';
    }catch{
      guestState='unavailable';
    }finally{
      guestRead=null;
      updateGuestStatus();
      renderWall();
    }
  })();
  return guestRead;
}
$('#guest-retry').onclick=()=>{guestFeedback='';refreshGuestbook()};
function wallTime(value) {
  const time = document.createElement('time');
  const date = new Date(value);
  if (!value || !Number.isFinite(date.valueOf())) {
    time.textContent = tr('时间未记录', 'Time unavailable');
    return time;
  }
  const pad = n => String(n).padStart(2, '0');
  time.dateTime = date.toISOString();
  time.textContent = `${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
  return time;
}

function guestAvatar(name, owner = false) {
  const image = new Image();
  image.alt = '';
  image.className = 'guest-avatar';
  if (owner) {
    image.src = 'assets/avatar/avatar-160.webp';
    return image;
  }
  let seed = 17;
  for (const letter of name) seed = (Math.imul(seed,31) + letter.codePointAt(0)) >>> 0;
  const hue = seed % 360;
  // A stable pixel cat for each nickname, drawn entirely in the browser.
  const markings = seed % 2 ? 'M5 6h2v2H5zM7 5h2v2H7z' : 'M9 5h2v4H9z';
  const art = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">
    <rect width="16" height="16" fill="hsl(${hue},65%,92%)"/>
    <path fill="hsl(${hue},42%,44%)" d="M3 3h2v1h1v1h4V4h1V3h2v5h1v4h-2v1H4v-1H2V8h1z"/>
    <path fill="#fff8f1" d="M4 8h8v1h1v2h-2v1H5v-1H3V9h1z"/>
    <path fill="hsl(${hue},60%,69%)" d="${markings}"/>
    <path fill="#403548" d="M5 8h1v2H5zM10 8h1v2h-1zM7 10h2v1H7z"/>
    <path fill="#f3a5af" d="M4 10h1v1H4zM11 10h1v1h-1z"/>
  </svg>`;
  image.src = 'data:image/svg+xml,' + encodeURIComponent(art);
  return image;
}

function renderWall(){
  const wall=$('#wall-list');
  if(!wall)return;
  const stream=$('#guest-stream');
  wall.replaceChildren();
  stream.replaceChildren();
  if(!guestNotes.length){
    const empty=document.createElement('p');
    empty.textContent=guestState==='unavailable'?tr('留言墙暂时无法加载。','The guestbook is temporarily unavailable.'):
      guestState!=='ready'?tr('正在加载留言…','Loading messages…'):tr('写下第一条留言，让它从这里飘过。','Write the first message to see it drift across the wall.');
    stream.append(empty);
    return;
  }
  const lanes = Math.min(3, Math.max(1, guestNotes.length));
  const slots = Math.min(lanes * 2, guestNotes.length);
  stream.style.setProperty('--lanes',lanes);
  guestNotes.forEach((note,i)=>{
    const name=note.name||tr('匿名访客','Guest');
    const row=document.createElement('li');
    const header=document.createElement('div');
    const author=document.createElement('strong');
    author.textContent=name;
    header.append(author);
    row.classList.add('wall-entry');
    row.style.setProperty('--entry-delay', Math.min(i,5)*55+'ms');
    const message=document.createElement('p');
    message.textContent=note.message;
    row.append(guestAvatar(name),header,message,wallTime(note.date));
    wall.append(row);
    if(i===0 && guestFeedback==='public')row.classList.add('just-sent');
    attachGuestReplies(row,note);
    if (i < slots) {
      const bullet = document.createElement('span');
      const lane = i % lanes;
      const queue = guestNotes.filter((_, index) => index % slots === i);
      let cursor = 0;
      bullet.textContent = name + '：' + note.message;
      bullet.addEventListener('animationiteration', () => {
        cursor = (cursor + 1) % queue.length;
        const next = queue[cursor];
        bullet.textContent = (next.name || tr('匿名访客','Guest')) + '：' + next.message;
      });
      bullet.style.setProperty('--lane', lane);
      bullet.style.setProperty('--delay', (-4 - lane * 1.2 + Math.floor(i / lanes) * 7) + 's');
      stream.append(bullet);
    }
  });
}
document.addEventListener('viewrender',()=>{
  renderWall();
  const write=$('#wall-write');
  if(write){write.onclick=()=>openToolPanel(1);refreshGuestbook();}
});
$('#guest-wall-link').onclick=()=>closeTool();
$('#guest-form').addEventListener('submit',async event=>{
  event.preventDefault();
  if(guestSending || guestState!=='ready')return;
  const nameField=$('#guest-name'), messageField=$('#guest-message');
  const visibility=$('#guest-visibility');
  const nickname=nameField.value.trim(), message=messageField.value.trim();
  const isPublic=visibility.querySelector(':checked').value==='public';
  if(!nickname || !message){
    (nickname?messageField:nameField).focus();
    return;
  }
  guestSending=true;
  guestFeedback='sending';
  const fields=[nameField,messageField,visibility];
  fields.forEach(field=>field.disabled=true);
  updateGuestStatus();
  try{
    const response=await guestRequest('',{
      method:'POST',
      headers:{'Content-Type':'application/json',Prefer:'return=minimal'},
      body:JSON.stringify({nickname,message,is_public:isPublic})
    });
    if(!response.ok){
      guestFeedback=response.status===429?'limited':response.status>=500?'unknown':'failed';
      if(response.status>=500)guestState='unavailable';
      return;
    }
    messageField.value='';
    guestFeedback=isPublic?'public':'private';
    if(isPublic)refreshGuestbook();
  }catch{
    guestFeedback='unknown';
    guestState='unavailable';
  }finally{
    guestSending=false;
    fields.forEach(field=>field.disabled=false);
    updateGuestStatus();
  }
});
const applySitePreferences = apply;
apply = function () {
  applySitePreferences();
  const hint=tr('长按可拖动','Hold to drag');
  dragHint.textContent=hint;
  $('#orb-tip-text').textContent=tr('音乐和留言在这里哦','Music and messages are here')+(matchMedia('(any-pointer:coarse)').matches?' · '+hint:'');
  $('#orb-tip-dismiss').textContent=tr('我知道了','Got it');
  tip.hidden=tipSeen||!toolsPanel.hidden;
  updateDirection();
  tick();
  trigger.setAttribute('aria-label', tr('更多功能', 'More tools'));
  toolButtons.forEach((button, i) => {
    button.title = tr(...toolNames[i]);
    button.setAttribute('aria-label', button.title);
  });
  $('#tool-title').textContent = tr(...toolNames[activeTool]);
  $('#tool-close').setAttribute('aria-label', tr('关闭', 'Close'));
  $('#music-default').textContent=tr('内置曲目','Featured track');
  $('#music-import').textContent=tr('导入音乐','Import music');
  $('#music-volume').parentElement.firstChild.textContent=tr('音量 ','Volume ');
  $('#music-loop').parentElement.lastChild.textContent=tr(' 循环',' Loop');
  $('#guest-name-label').textContent=tr('怎么称呼你？','What should we call you?');
  $('#guest-wall-link').textContent=tr('打开留言墙 ↗','Open guestbook wall ↗');
  $('#guest-label').textContent = tr('留言内容', 'Your message');
  $('#guest-visibility-label').textContent=tr('可见范围','Visibility');
  $('#guest-private-label').textContent=tr('悄悄话','Private');
  $('#guest-private-help').textContent=tr('仅站长可见','Site owner only');
  $('#guest-public-label').textContent=tr('公开留言','Public');
  $('#guest-public-help').textContent=tr('显示在留言墙','Shown on the wall');
  $('#guest-retry').textContent=tr('重新检查','Check again');
  $('#guest-note').textContent=tr('发送失败时，草稿会留在当前页面。','If sending fails, your draft stays on this page.');
  updateGuestStatus();
  $('#guest-submit').textContent = tr('发送留言', 'Send message');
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
  const playing=!audio.paused&&!audio.error;
  dockAudio.classList.toggle('audio-playing',playing);
  const label=playing?tr('暂停音乐','Pause music'):tr('播放音乐','Play music');
  dockToggle.setAttribute('aria-label',label);
  dockToggle.title=label;
}
audio.addEventListener('play',updateDockAudio);
audio.addEventListener('pause',updateDockAudio);
audio.addEventListener('ended',updateDockAudio);
audio.addEventListener('error',updateDockAudio);
dockToggle.onclick=()=>$('#play').click();
const applyDockLanguage=apply;
apply=function(){
  applyDockLanguage();
  updateDockAudio();
};

let autoplayPending=true,autoplayReady=false;
function clearAutoplayFallback(){
  autoplayPending=false;
  document.removeEventListener('click',resumeFromInteraction,true);
  document.removeEventListener('keydown',resumeFromInteraction,true);
}
function resumeFromInteraction(event){
  if(!event.isTrusted)return;
  if(event.type==='keydown'&&!['Enter',' ','Tab'].includes(event.key))return;
  if(event.target instanceof Element&&event.target.closest('#dock-audio-toggle,#play,#music-import,#music-default,#file'))return;
  clearAutoplayFallback();
  enableSpectrum();
  if(selectedSource){if(audio.paused)playMusic(true)}
  else trackReady.then(()=>{if(audio.paused)playMusic(true)});
}
document.addEventListener('click',resumeFromInteraction,true);
document.addEventListener('keydown',resumeFromInteraction,true);
updateDockAudio();
// Preserve autoplay and the existing trusted-interaction fallback, but let the
// visible page and its high-priority portrait load before requesting audio.
function startDeferredAutoplay(){
  if(autoplayReady)return;
  autoplayReady=true;
  trackReady.then(()=>{
    if(navigator.connection?.saveData)return;
    audio.preload='metadata';
    if(autoplayPending&&audio.paused)playMusic();
  });
}
const firstPortrait=$('.portrait-frame img');
const scheduleAutoplay=()=>{const boot=document.querySelector('#boot');if(boot&&!boot.classList.contains('done')){setTimeout(scheduleAutoplay,250);return}requestAnimationFrame(()=>requestAnimationFrame(startDeferredAutoplay));};
if(firstPortrait&&!firstPortrait.complete){
  firstPortrait.addEventListener('load',scheduleAutoplay,{once:true});
  firstPortrait.addEventListener('error',scheduleAutoplay,{once:true});
  setTimeout(scheduleAutoplay,15000);
}else scheduleAutoplay();

const scrollRegion = document.querySelector('.site-scroll');
const topRegion = document.querySelector('.top-region');
let navigationSlides = [];
function syncNavigationBackground() {
  const scrolled = topRegion.classList.contains('is-scrolled');
  const expanded = scrollRegion.scrollTop > (scrolled ? 8 : 24);
  if (expanded === scrolled) return;
  if (!matchMedia('(min-width:851px) and (prefers-reduced-motion:no-preference)').matches) {
    topRegion.classList.toggle('is-scrolled', expanded);
    
    return;
  }

  // Measure the current animated positions so a quick reversal stays continuous.
  const nav = document.querySelector('#nav');
  const controls = [...topRegion.querySelectorAll('.brand, #nav a, #lang')];
  const starts = controls.map(control => control.getBoundingClientRect().left);
  topRegion.style.transition = 'none';
  nav.style.transition = 'none';
  topRegion.classList.toggle('is-scrolled', expanded);
  for (const animation of navigationSlides) animation.cancel();
  const offsets = controls.map((control, index) =>
    starts[index] - control.getBoundingClientRect().left);
  
  topRegion.style.transition = '';
  nav.style.transition = '';

  navigationSlides = controls.map((control, index) => {
    const distance = offsets[index];
    const order = expanded ? index : controls.length - index - 1;
    const timing = {duration:500, delay:order * 9, fill:'backwards',
      easing:'cubic-bezier(.22,.8,.24,1)'};
    const frames = [{translate:distance + 'px'}, {translate:'0px'}];
    return control.animate(frames, timing);
  });
}
scrollRegion.addEventListener('scroll', syncNavigationBackground, {passive:true});
syncNavigationBackground();

function attachGuestReplies(row,note){
 if(!note.id)return;
 const endpoint=guestEndpoint.replace(/guest_messages$/,'guest_replies');
 const icons={
 back:'<path d="M10 5 3 11l7 6M4 11h9a7 7 0 0 1 7 7v1"/>',
 gem:'<path d="M3 9l4-5h10l4 5-9 12zM3 9h18M9 9l3-5 3 5-3 12z"/>',
 chat:'<path d="M20.5 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-4-.9L3 21l1.6-4.8A8.5 8.5 0 1 1 20.5 11.5Z"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 person:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20v-1a7 7 0 0 1 14 0v1"/>',
 pen:'<path d="m14.8 5.2 4 4M4 20l4.5-1 11-11a2.8 2.8 0 0 0-4-4l-11 11L4 20Z"/>',
 send:'<path d="m21 3-6 18-4-8-8-4 18-6ZM11 13 21 3"/>',
 shield:'<path d="M12 21s7.5-3.8 7.5-10V5l-7.5-3L4.5 5v6c0 6.2 7.5 10 7.5 10Z"/><path d="m9 11.5 2 2 4-4"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>'
 };
 const svg=(key,cls='')=>'<svg class="'+cls+'" viewBox="0 0 24 24" aria-hidden="true">'+icons[key]+'</svg>';
 const el=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x};
 const details=el('details','guest-replies'),summary=el('summary');
 const count=el('span','thread-total');
 const action=el('span','thread-action');
 summary.append(count,action);
 let totalReplies=null;
 function updateSummary(){
   count.textContent=totalReplies===null?'':totalReplies==='0'?tr('暂无回复','No replies yet'):tr('共 '+totalReplies+' 条回复，',totalReplies+' replies · ');
   action.textContent=details.open?tr('收起','Collapse'):totalReplies==='0'?'':tr('点击查看','View replies');
   summary.classList.toggle('empty-thread',totalReplies==='0'&&!details.open);
 }
 updateSummary();
 const panel=el('div','reply-panel'),list=el('div','reply-list'),status=el('p','reply-status');status.setAttribute('role','status');
 const compose=el('button','reply-compose');compose.type='button';compose.setAttribute('aria-expanded','false');
 const form=el('form','reply-form');form.hidden=true;
 const targetLabel=el('p','reply-target');
 let target=null;
 const name=el('input');name.type='text';name.maxLength=32;name.required=true;name.autocomplete='nickname';name.placeholder=tr('你的昵称','Nickname');name.setAttribute('aria-label',name.placeholder);
 const body=el('textarea');body.maxLength=500;body.required=true;body.rows=3;body.placeholder=tr('写下你的回复…','Write a reply…');body.setAttribute('aria-label',body.placeholder);
 function field(key,input){const label=el('label','reply-field');label.innerHTML=svg(key);label.append(input);return label}
 const actions=el('div','reply-actions'),length=el('span','reply-length','0 / 500'),send=el('button','reply-submit');send.type='submit';
 send.innerHTML=svg('send')+'<span></span>';send.querySelector('span').textContent=tr('发送回复','Send reply');actions.append(length,send);
 const editorHeader=el('div','editor-header');
 const closeEditor=el('button','close-editor');
 closeEditor.type='button';
 closeEditor.setAttribute('aria-label',tr('收起回复','Close reply'));
 closeEditor.innerHTML=svg('close');
 closeEditor.onclick=()=>{toggleForm(false);compose.focus()};
 editorHeader.append(targetLabel,closeEditor);
 const messageField=field('pen',body);
 form.append(editorHeader,field('person',name),messageField,actions);
 const fold=el('button','thread-fold');
 fold.type='button';fold.innerHTML=svg('down')+tr('收起回复','Collapse replies');
 fold.onclick=()=>{details.open=false;updateSummary();summary.focus({preventScroll:true});if(summary.getBoundingClientRect().top<100)summary.scrollIntoView({block:'center',behavior:quietMotion.matches?'instant':'smooth'})};
 panel.append(list,fold,form,status);details.append(summary,panel);row.append(details);
 const meta=el('div','reply-meta'), time=row.querySelector(':scope > time');
 time.before(meta);meta.append(time,compose);
 compose.innerHTML=svg('back')+'<span></span>';
 compose.querySelector('span').textContent=tr('回复','Reply');
 function toggleForm(open){
   form.hidden=!open;
   compose.setAttribute('aria-expanded',String(open));
 }
 function startReply(reply){
   if(sending)return;
   target=reply;
   targetLabel.textContent=tr('回复 @','Reply to @')+(reply?.nickname||note.name||tr('匿名访客','Guest'));
   details.open=true;
   toggleForm(true);
   (name.value ? body : name).focus();
 }
 toggleForm(false);
 compose.onclick=()=>startReply(null);
 body.oninput=()=>length.textContent=body.value.length+' / 500';
 const request=(query,options={})=>fetch(endpoint+query,{...options,headers:{apikey:guestApiKey,...options.headers}});
 const filter='&message_id=eq.'+encodeURIComponent(note.id);
 let seq=0,sending=false;
 function setCount(r,rows){const total=r.headers.get('content-range')?.split('/').pop();totalReplies=total&&/^\d+$/.test(total)?total:rows.length===100?'100+':String(rows.length);updateSummary()}
 async function loadCount(){const ticket=seq;try{const r=await request('?select=id'+filter+'&limit=1',{headers:{Prefer:'count=exact'}});if(!r.ok||ticket!==seq)return;const rows=await r.json();if(ticket!==seq)return;const total=r.headers.get('content-range')?.split('/').pop();totalReplies=total&&/^\d+$/.test(total)?total:rows.length?'1+':'0';updateSummary()}catch{}}
 async function load(){
 const ticket=++seq;list.replaceChildren(el('p','reply-empty',tr('正在读取回复…','Loading replies…')));
 try{const r=await request('?select=id,nickname,message,is_owner,created_at,reply_to_id'+filter+'&order=created_at.asc&limit=100',{headers:{Prefer:'count=exact'}});if(!r.ok)throw Error();const replies=await r.json();if(ticket!==seq)return;
 setCount(r,replies);list.replaceChildren();
 if(!replies.length)list.append(el('p','reply-empty',tr('还没有回复，来写第一条吧。','No replies yet. Be the first.')));
 for(const [i,reply] of replies.entries()){
 const item=el('article','reply-item'+(reply.is_owner?' is-owner':''));item.style.setProperty('--reply-delay',Math.min(i,8)*35+'ms');
 const head=el('div','reply-head'),author=el('strong','',reply.is_owner?tr('水晶水晶','Amethyst'):reply.nickname);head.append(author);
 if(reply.is_owner){const badge=el('span','reply-badge');badge.innerHTML=svg('gem')+'<span></span>';badge.querySelector('span').textContent=tr('站长','Owner');head.append(badge)}
 item.id='reply-'+reply.id;item.tabIndex=-1;
 const content=el('p','reply-body');
 const parent=replies.find(candidate=>candidate.id===reply.reply_to_id);
 if(parent){
   const mention=el('button','reply-mention','@'+parent.nickname);
   mention.type='button';
   mention.onclick=()=>{
     const dest=document.getElementById('reply-'+parent.id);if(!dest)return;
     dest.focus({preventScroll:true});dest.scrollIntoView({block:'center',behavior:quietMotion.matches?'instant':'smooth'});
     const glow={backgroundColor:'#b199ed32',boxShadow:'0 0 15px #aa85df40'};
     dest.animate(quietMotion.matches?[glow,glow]:[{},glow,{}],{duration:800,iterations:quietMotion.matches?1:2,easing:'ease-in-out'});
   };
   content.append(mention,' ');
 }
 content.append(reply.message);
 const replyMeta=el('div','reply-meta'), replyButton=el('button','reply-inline',tr('回复','Reply'));
 replyButton.insertAdjacentHTML('afterbegin',svg('back'));
 replyButton.type='button';
 replyButton.onclick=()=>startReply(reply);
 replyMeta.append(wallTime(reply.created_at),replyButton);
 item.append(guestAvatar(author.textContent,reply.is_owner),head,content,replyMeta);list.append(item)
 }
 if(Number(totalReplies)>100)list.append(el('p','reply-empty',tr('当前显示前 100 条回复。','Showing the first 100 replies.')));
 }catch{if(ticket===seq)list.replaceChildren(el('p','reply-empty',tr('回复加载失败，重新展开可重试。','Could not load replies. Reopen to retry.')))}
 }
 details.addEventListener('toggle',()=>{updateSummary();if(details.open)load()});loadCount();
 form.addEventListener('submit',async e=>{e.preventDefault();if(sending||!name.value.trim()||!body.value.trim())return;sending=true;send.disabled=true;status.textContent=tr('正在发送…','Sending…');
 try{const r=await request('',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({message_id:note.id,nickname:name.value.trim(),message:body.value.trim(),is_owner:false,reply_to_id:target?.id??null})});if(r.status===429){status.textContent=tr('发送过于频繁或内容重复，请稍后再试。草稿已保留。','Too many or duplicate replies. Try later; draft retained.');return}if(!r.ok)throw Error();body.value='';body.oninput();toggleForm(false);status.textContent=tr('回复已发送','Reply sent');await load();list.querySelector('.reply-item:last-of-type')?.classList.add('just-sent')}
 catch{status.textContent=tr('发送失败，草稿已保留。','Sending failed. Draft retained.')}finally{setTimeout(()=>{sending=false;send.disabled=false},1000)}
 });
}

const quietMotion = matchMedia('(prefers-reduced-motion: reduce)');
document.addEventListener('pointermove', event => {
  if (quietMotion.matches || event.pointerType !== 'mouse') return;
  const scene = document.querySelector('.portrait-scene');
  if (!scene) return;
  const rect = scene.getBoundingClientRect();
  const clamp = value => Math.max(-1, Math.min(1,value));
  scene.style.setProperty('--drift-x', clamp((event.clientX-rect.left)/rect.width-.5)*38+'px');
  scene.style.setProperty('--drift-y', clamp((event.clientY-rect.top)/rect.height-.5)*38+'px');
}, {passive:true});
document.addEventListener('click', event => {
  const scene = event.target.closest('.portrait-frame')?.closest('.portrait-scene');
  if (scene && !quietMotion.matches) {
    scene.animate([{scale:'1'}, {scale:'1.045'}, {scale:'1'}],
      {pseudoElement:'::before', duration:620, easing:'ease-out'});
  }
});

const sky = document.createElement('div');
sky.className = 'aurora';
sky.setAttribute('aria-hidden','true');
sky.innerHTML = `<svg viewBox="0 0 1440 900" preserveAspectRatio="none">
  <defs>
    <linearGradient id="silk" x2="1" y2="1">
      <stop stop-color="#cc98ee"/><stop offset=".32" stop-color="#fff"/>
      <stop offset=".64" stop-color="#f9bbec"/><stop offset="1" stop-color="#94ecf4"/>
    </linearGradient>
    <filter id="grain"><feTurbulence baseFrequency=".73" numOctaves="2" stitchTiles="stitch"/></filter>
    <g id="ribbon" fill="url(#silk)" stroke="#fff" stroke-width="1.4">
      <path opacity=".85" d="M-30 265 Q85 96 246 105 T650 -50 Q451 69 257 53 T-30 168Z"/>
      <path opacity=".7" d="M-45 246 C131 16 262 210 610 -32 C303 133 133 35 -45 246Z"/>
      <path opacity=".6" d="M-10 158 Q190 47 315 70 T602 -30" fill="none"/>
    </g>
  </defs>
  <use href="#ribbon"/><use href="#ribbon" transform="translate(1440 900) rotate(180)"/>
  <rect width="100%" height="100%" filter="url(#grain)" opacity=".055"/>
</svg>`;
for(let i=0;i<23;i++){
  const star=document.createElement('i');
  star.style.cssText='left:'+((i*37+3)%98)+'%;top:'+((i*61+10)%96)+'%;animation-delay:-'+i*.73+'s';
  sky.append(star);
}
document.body.prepend(sky);
const masthead=document.querySelector('.masthead');
document.addEventListener('pointermove',event=>{
  if(quietMotion.matches || event.pointerType!=='mouse') return;
  sky.style.translate=(event.clientX/innerWidth-.5)*22+'px '+(event.clientY/innerHeight-.5)*16+'px';
  if(masthead.contains(event.target)) masthead.style.setProperty('--shine',event.clientX-masthead.getBoundingClientRect().left+'px');
},{passive:true});
function syncRecord(){
  document.body.classList.toggle('record-playing',playingNow);
}
for(const event of ['playing','pause','ended','emptied','waiting','stalled','error']) audio.addEventListener(event,syncRecord);
syncRecord();
