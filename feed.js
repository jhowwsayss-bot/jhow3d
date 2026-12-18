(()=>{'use strict';
const section=document.querySelector('.instagram-feed');if(!section)return;
const stage=section.querySelector('.feed-stage'),track=section.querySelector('.feed-track'),group=section.querySelector('.feed-group'),button=section.querySelector('.feed-toggle');
const clone=group.cloneNode(true);clone.setAttribute('aria-hidden','true');clone.querySelectorAll('a').forEach(a=>a.tabIndex=-1);track.append(clone);
let inView=true;
let width=0,offset=0,last=0,raf=0,hovered=false,focused=false,paused=false;
function measure(){width=group.getBoundingClientRect().width;if(width){offset%=width;while(track.children.length*width<innerWidth+width){const extra=clone.cloneNode(true);track.append(extra)}}}
function blocked(){return window.jhowMotionPaused||!inView||paused||hovered||focused||document.hidden}
function tick(time){raf=0;if(blocked())return;if(last&&width)offset=(offset+Math.min(time-last,64)*.027)%width;last=time;track.style.transform=`translate3d(${-offset}px,0,0)`;raf=requestAnimationFrame(tick)}
function sync(){cancelAnimationFrame(raf);raf=0;last=0;if(!blocked())raf=requestAnimationFrame(tick)}
stage.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hovered=true;sync()}});stage.addEventListener('pointerleave',()=>{hovered=false;sync()});
stage.addEventListener('focusin',()=>{focused=true;sync()});stage.addEventListener('focusout',e=>{focused=stage.contains(e.relatedTarget);sync()});
button.addEventListener('click',()=>{paused=!paused;button.setAttribute('aria-pressed',String(paused));button.textContent=paused?'Retomar feed ▶':'Pausar feed Ⅱ';sync()});
document.addEventListener('visibilitychange',sync);addEventListener('resize',measure);if('ResizeObserver'in window)new ResizeObserver(measure).observe(group);measure();sync();
document.addEventListener('jhow-motion',sync);if('IntersectionObserver'in window)new IntersectionObserver(([e])=>{inView=e.isIntersecting;sync()}).observe(section);})();
