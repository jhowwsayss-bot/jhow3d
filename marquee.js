(()=>{'use strict';
const track=document.querySelector('.marquee-track'),group=track?.querySelector('.marquee-group'),button=document.querySelector('.marquee-toggle');if(!track||!group||!button)return;
let inView=true;
let offset=0,last=0,width=0,playing=true,raf=0;
function measure(){width=group.getBoundingClientRect().width;if(width)offset%=width}
function tick(time){raf=0;if(!playing||window.jhowMotionPaused||!inView||document.hidden)return;if(last&&width)offset=(offset+Math.min(time-last,64)*.032)%width;last=time;track.style.transform=`translate3d(${-offset}px,0,0)`;raf=requestAnimationFrame(tick)}
function start(){last=0;if(playing&&!window.jhowMotionPaused&&inView&&!document.hidden&&!raf)raf=requestAnimationFrame(tick)}
function stop(){cancelAnimationFrame(raf);raf=0;last=0}
button.addEventListener('click',()=>{playing=!playing;button.setAttribute('aria-pressed',String(!playing));button.setAttribute('aria-label',playing?'Pausar faixa animada':'Ativar faixa animada');button.textContent=playing?'Ⅱ':'▶';if(playing)start();else stop()});
document.addEventListener('visibilitychange',()=>{stop();start()});addEventListener('resize',measure);if('ResizeObserver'in window)new ResizeObserver(measure).observe(group);measure();start();
const refresh=()=>{stop();start()};document.addEventListener('jhow-motion',refresh);if('IntersectionObserver'in window)new IntersectionObserver(([e])=>{inView=e.isIntersecting;refresh()}).observe(track.parentElement);})();
