(()=>{'use strict';
const section=document.querySelector('#projetos'),stage=section?.querySelector('.projects-window'),original=section?.querySelector('.projects');if(!original)return;
// Native scroll remains in charge of touch; autoplay only runs while idle.
if(matchMedia('(max-width:700px), (pointer:coarse)').matches){
 stage.classList.add('native-projects');stage.tabIndex=0;stage.setAttribute('aria-label','Projetos em movimento. Toque para pausar e deslize para explorar.');
 const pause=document.getElementById('projects-pause'),modal=document.getElementById('project-full'),reduced=matchMedia('(prefers-reduced-motion:reduce)');
 let start=null,moved=false,paused=false,visible=false,hover=false,focused=false,raf=0,last=0,position=0,width=0,resumeAt=0,timer=0,copy=null;
 function stop(){cancelAnimationFrame(raf);raf=0;last=0;stage.classList.remove('auto-scrolling');}
 function sync(){stop();clearTimeout(timer);if(paused||window.jhowMotionPaused||reduced.matches||!visible||document.hidden||start||hover||focused||modal.open||!copy||!width)return;const delay=resumeAt-performance.now();if(delay>0){timer=setTimeout(sync,delay+30);return;}position=stage.scrollLeft;stage.classList.add('auto-scrolling');raf=requestAnimationFrame(tick);}
 function tick(t){const dt=last?Math.min(40,t-last):16;last=t;position+=dt*.024;if(position>=width)position%=width;stage.scrollLeft=position;raf=requestAnimationFrame(tick);}
 function hold(){resumeAt=performance.now()+3000;sync();}
 stage.addEventListener('pointerdown',e=>{start={x:e.clientX,y:e.clientY};moved=false;stop();},{passive:true});
 stage.addEventListener('pointermove',e=>{if(start&&Math.hypot(e.clientX-start.x,e.clientY-start.y)>10)moved=true;},{passive:true});
 window.addEventListener('pointerup',()=>{if(start){start=null;hold();}},{passive:true});
 stage.addEventListener('pointercancel',()=>{start=null;moved=true;hold();},{passive:true});
 stage.addEventListener('scroll',()=>{if(!raf)hold();},{passive:true});
 stage.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;sync();}});
 stage.addEventListener('pointerleave',()=>{hover=false;sync();});
 stage.addEventListener('focusin',e=>{focused=e.target.matches(':focus-visible');sync();});
 stage.addEventListener('focusout',()=>{focused=false;hold();});
 stage.addEventListener('click',e=>{if(moved){e.preventDefault();e.stopImmediatePropagation();moved=false;}},true);
 function step(direction){hold();const card=original.querySelector(':scope > :not([hidden])');stage.scrollBy({left:direction*((card?.offsetWidth||300)+24),behavior:reduced.matches?'instant':'smooth'});}
 document.getElementById('projects-back').onclick=()=>step(-1);document.getElementById('projects-forward').onclick=()=>step(1);
 stage.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1);}});
 pause.hidden=false;pause.textContent='Pausar Ⅱ';pause.setAttribute('aria-pressed','false');pause.onclick=()=>{paused=!paused;pause.textContent=paused?'Retomar ▶':'Pausar Ⅱ';pause.setAttribute('aria-pressed',String(paused));sync();};
 function update(){stop();copy?.remove();copy=null;const cards=[...original.children].filter(c=>!c.hidden);document.getElementById('project-position').textContent=String(cards.length).padStart(2,'0')+' PROJETOS';document.getElementById('filter-status').textContent=cards.length+' projetos exibidos';original.querySelectorAll('img').forEach(img=>img.draggable=false);if(cards.length>1){copy=original.cloneNode(true);copy.classList.add('projects-repeated');copy.setAttribute('aria-hidden','true');copy.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));copy.querySelectorAll('.project-entry').forEach((el,i)=>{el.dataset.sourceId=original.children[i].id;el.classList.replace('project-entry','project-copy');el.classList.remove('reveal');el.classList.add('visible');});copy.querySelectorAll('button,a,[tabindex]').forEach(el=>el.tabIndex=-1);stage.append(copy);}width=original.getBoundingClientRect().width;stage.scrollLeft=0;sync();}
 new MutationObserver(records=>{if(records.some(r=>r.type==='childList'&&r.target===original||r.type==='attributes'&&r.attributeName==='hidden'))update();}).observe(original,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
 new ResizeObserver(()=>{width=original.getBoundingClientRect().width;sync();}).observe(original);
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync();},{threshold:.05}).observe(stage);
 new MutationObserver(sync).observe(modal,{attributes:true,attributeFilter:['open']});
 document.addEventListener('visibilitychange',sync);document.addEventListener('jhow-motion',sync);reduced.addEventListener('change',sync);update();return;
}
const belt=document.createElement('div');belt.className='projects-belt';original.before(belt);belt.append(original);stage.tabIndex=0;stage.setAttribute('aria-label','Projetos em movimento. Arraste para os lados ou use as setas.');
let width=0,offset=0,raf=0,last=0,inView=false,hover=false,focus=false,paused=matchMedia('(max-width:700px), (pointer:coarse)').matches,drag=null,suppressClick=false,resumeAt=0,rebuildFrame=0,loop=false,velocity=0,signature='';
const pause=document.getElementById('projects-pause');pause.textContent=paused?'Animar ▶':'Pausar Ⅱ';pause.setAttribute('aria-pressed',String(paused));
function paint(){belt.style.transform=`translate3d(${-offset}px,0,0)`;section.dataset.reelOffset=offset.toFixed(1);section.dataset.reelWidth=width.toFixed(1);}
function normalize(){if(loop&&width)offset=((offset%width)+width)%width+width;else offset=Math.max(0,Math.min(offset,Math.max(0,original.scrollWidth-stage.clientWidth)));paint();}
function blocked(){return !inView||document.hidden||drag||document.querySelector('#project-full[open]');}
function autoplay(){return !paused&&!window.jhowMotionPaused&&!hover&&!focus&&loop;}
function tick(t){raf=0;if(blocked())return;const dt=last?Math.min(40,t-last):16;last=t;if(Math.abs(velocity)>.015){offset+=velocity*dt;velocity*=Math.exp(-dt/230);normalize();}else{velocity=0;if(autoplay()&&t>resumeAt){offset+=dt*.026;normalize();}}if(velocity||autoplay())raf=requestAnimationFrame(tick);else last=0;}
function sync(){cancelAnimationFrame(raf);raf=0;last=0;if(!blocked()&&(Math.abs(velocity)>.015||autoplay()))raf=requestAnimationFrame(tick);}
function copy(){const c=original.cloneNode(true);c.classList.add('projects-repeated');c.setAttribute('aria-hidden','true');c.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));c.querySelectorAll('.project-entry').forEach((e,i)=>{e.dataset.sourceId=[...original.children][i].id;e.classList.replace('project-entry','project-copy');e.classList.remove('reveal');e.classList.add('visible');});c.querySelectorAll('button,a,input,[tabindex]').forEach(e=>e.tabIndex=-1);c.querySelectorAll('img').forEach(e=>e.draggable=false);return c;}
function rebuild(){rebuildFrame=0;const previousWidth=width,previousOffset=offset;belt.querySelectorAll('.projects-repeated').forEach(c=>c.remove());const cards=[...original.children].filter(c=>!c.hidden);const nextSignature=cards.map(c=>c.id).join('|'),same=nextSignature===signature;signature=nextSignature;if(!same){velocity=0;suppressClick=false;}loop=cards.length>1;width=original.getBoundingClientRect().width;offset=0;if(loop&&width){belt.prepend(copy());const needed=Math.max(2,Math.ceil(stage.clientWidth/width)+1);for(let i=0;i<needed;i++)belt.append(copy());offset=width+(same&&previousWidth?((previousOffset%previousWidth)/previousWidth)*width:0);}
original.querySelectorAll('img').forEach(e=>e.draggable=false);document.getElementById('project-position').textContent=String(cards.length).padStart(2,'0')+' PROJETOS';document.getElementById('filter-status').textContent=cards.length+' projetos exibidos';paint();sync();}
function queueBuild(){if(!rebuildFrame)rebuildFrame=requestAnimationFrame(rebuild);}
new MutationObserver(records=>{if(records.some(r=>r.type==='attributes'&&r.attributeName==='hidden'||r.type==='childList'&&r.target===original))queueBuild();}).observe(original,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});new ResizeObserver(queueBuild).observe(stage);
stage.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;sync();}});stage.addEventListener('pointerleave',()=>{hover=false;sync();});
stage.addEventListener('pointerdown',e=>{if(e.button>0)return;velocity=0;drag={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastTime:performance.now(),gain:e.pointerType==='touch'?1:1.2,moved:false};suppressClick=false;sync();});
stage.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved){if(Math.abs(dy)>Math.abs(dx)*1.3&&Math.abs(dy)>9){drag=null;sync();return;}if(Math.abs(dx)<4)return;drag.moved=true;stage.setPointerCapture(e.pointerId);stage.classList.add('dragging');}e.preventDefault();const now=performance.now(),delta=-(e.clientX-drag.lastX)*drag.gain;velocity=Math.max(-2.8,Math.min(2.8,delta/Math.max(8,now-drag.lastTime)));offset+=delta;drag.lastX=e.clientX;drag.lastTime=now;normalize();},{passive:false});
function release(e){if(!drag||drag.id!==e.pointerId)return;suppressClick=drag.moved;if(!drag.moved||performance.now()-drag.lastTime>100||e.type!=='pointerup')velocity=0;drag=null;stage.classList.remove('dragging');resumeAt=performance.now()+1200;if(stage.hasPointerCapture(e.pointerId))stage.releasePointerCapture(e.pointerId);sync();}for(const name of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(name,release);
stage.addEventListener('click',e=>{if(suppressClick){e.preventDefault();e.stopImmediatePropagation();suppressClick=false;}},true);
stage.addEventListener('dragstart',e=>e.preventDefault());
stage.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;e.preventDefault();offset+=e.deltaX;normalize();resumeAt=performance.now()+1500;},{passive:false});
stage.addEventListener('focusin',e=>{if(drag){focus=false;return;}focus=e.target.matches(':focus-visible');const card=e.target.closest('.project-entry');if(card&&focus){offset=(loop?width:0)+card.offsetLeft-original.offsetLeft;paint();}sync();});stage.addEventListener('focusout',e=>{focus=!!e.relatedTarget&&stage.contains(e.relatedTarget)&&e.relatedTarget.matches(':focus-visible');sync();});
function step(direction){velocity=0;offset+=direction*((original.querySelector(':scope > :not([hidden])')?.offsetWidth||300)+24);normalize();resumeAt=performance.now()+2000;}
document.getElementById('projects-back').onclick=()=>step(-1);document.getElementById('projects-forward').onclick=()=>step(1);stage.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1);}});
pause.onclick=()=>{paused=!paused;pause.textContent=paused?'Retomar ▶':'Pausar Ⅱ';pause.setAttribute('aria-pressed',String(paused));sync();};
document.addEventListener('jhow-motion',sync);document.addEventListener('visibilitychange',sync);document.querySelector('#project-full').addEventListener('close',sync);new MutationObserver(sync).observe(document.querySelector('#project-full'),{attributes:true,attributeFilter:['open']});new IntersectionObserver(([e])=>{inView=e.isIntersecting;sync();}).observe(section);rebuild();
})();
