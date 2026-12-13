// Small, non-blocking easter eggs. All coordinates are relative to the viewport.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const bursts = new Set();
  const star = '<path fill="white" stroke="#c2a6ed" stroke-width=".5" d="M12 0Q13 11 24 12Q13 13 12 24Q11 13 0 12Q11 11 12 0"/>';
  const gem = '<path fill="currentColor" stroke="white" stroke-width=".85" d="M12 1 20 7 18 17 11 23 4 16 5 7Z"/><path fill="#fff9" d="M12 1 5 7 10 9 16 6Z M10 9 4 16 11 23Z"/><path fill="#7651a944" d="M16 6 20 7 18 17 11 23Z"/><path fill="none" stroke="#fffe" stroke-width=".7" d="M5 7 10 9 16 6 20 7M10 9 11 23M16 6 18 17"/>';
  const colors = ['#ae8aff','#76daca','#ffadcd','#90baff'];
  function burst(x, y, crystals) {
    if (bursts.size >= 6) bursts.values().next().value();
    const layer = document.createElement('div');
    layer.setAttribute('aria-hidden','true');
    layer.style.cssText = 'position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:2147483646';
    document.body.append(layer);
    const clear = () => { layer.remove(); bursts.delete(clear); };
    bursts.add(clear);
    const quiet = reduced.matches;
    const count = quiet ? 1 : crystals ? 8 : 5;
    function draw(shape, size, color, frames, duration) {
      const el = document.createElementNS('http://www.w3.org/2000/svg','svg');
      el.setAttribute('viewBox','0 0 24 24');
      el.style.cssText = 'position:absolute;pointer-events:none;filter:drop-shadow(0 1px 3px #8865bc55)';
      Object.assign(el.style,{left:x-size/2+'px',top:y-size/2+'px',width:size+'px',height:size+'px',color});
      el.innerHTML = shape;
      layer.append(el);
      el.animate(frames,{duration,fill:'forwards'});
    }
    if (!quiet && !crystals) draw('<circle cx="12" cy="12" r="11" fill="none" stroke="white" stroke-width=".55"/>',86,'white',[
      {transform:'scale(.08)',opacity:1},{transform:'scale(1)',opacity:0}
    ],520);
    for (let i=0;i<count;i++) {
      const a = Math.PI*2*(i+Math.random()*.45)/count;
      const dx = Math.cos(a)*(crystals?78:42);
      const dy = Math.sin(a)*(crystals?36:42);
      const pose = (x,y,r,s,opacity) => ({transform:'translate('+x+'px,'+y+'px) rotate('+r+'deg) scale('+s+')',opacity});
      const frames = quiet ? [{opacity:1},{opacity:0}] : crystals ? [
        pose(0,0,0,.3,0),pose(dx*.55,dy*.6-37,dx,1,1),
        pose(dx,dy-23,dx*2,.95,1),pose(dx*1.32,dy+72,dx*3,.45,0)
      ] : [pose(0,0,0,.15,0),pose(dx*.58,dy*.58,20,1,1),pose(dx,dy,52,.25,0)];
      draw(crystals?gem:star,(crystals?18:10)+Math.random()*9,colors[i%4],frames,quiet?220:(crystals?820:450)+Math.random()*140);
    }
    setTimeout(clear,quiet?240:crystals?980:610);
  }
  document.addEventListener('click', e => {
    if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !e.detail ||
        !Element.prototype.animate || getSelection()?.isCollapsed === false) return;
    const hit = e.target;
    const name = hit.closest('.brand,#typed-name,.bio h2');
    if (name && (!name.matches('.bio h2') || /^(水晶水晶|Amethyst)$/.test(name.textContent))) {
      burst(e.clientX,e.clientY,true);
      return;
    }
    if (hit.matches('html,body,.site-scroll,.shell,main,#app,.welcome,.intro-copy,.intro-links,.interests,#site-footer') &&
        !hit.closest('dialog,a,button,form,[contenteditable],[role="button"]')) burst(e.clientX,e.clientY,false);
  },true);
})();
