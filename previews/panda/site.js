"use strict";
const one = q => document.querySelector(q);
const all = q => document.querySelectorAll(q);
const slides=[
 ["ph-26-interior","酒馆全景","金平店内景，暖光下的蓝色桌面、座位与吧台"],
 ["ph-32-table-detail","桌边一刻","蓝色桌面和 Panda Hope 标志"],
 ["ph-43-night-sign","夜间招牌","夜里亮起的 PANDA HOPE 招牌"]
];
let current=0;
function rotate(step) {
 current=(current+step+slides.length)%slides.length;
 const [name,caption,alt]=slides[current];
 one('#room').dataset.slide=String(current);
 one('#cover').src='images/'+name+'.webp';
 one('#cover').alt=alt;
 one('#slideTitle').textContent=caption;
 one('#num').textContent=String(current+1).padStart(2,'0');
}
all('[data-step]').forEach(button=>button.addEventListener('click',()=>rotate(Number(button.dataset.step))));
one('.gallery').addEventListener('keydown',ev=>{
 if (ev.key==='ArrowRight') rotate(1);
 if (ev.key==='ArrowLeft') rotate(-1);
});
let finger;
one('#room').addEventListener('touchstart',e=>{finger=e.touches.length===1?e.touches[0]:null},{passive:true});
one('#room').addEventListener('touchend',e=>{
 if(!finger) return;
 const dx=e.changedTouches[0].clientX-finger.clientX;
 const dy=e.changedTouches[0].clientY-finger.clientY;
 if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*2) rotate(dx<0?1:-1);
 finger=null;
},{passive:true});
all('[data-doortime]').forEach(button=>button.addEventListener('click',()=>{
 const day=button.dataset.doortime==='day';
 const img=one('#front');
 img.src=day?'images/ph-37-entrance.webp':'images/ph-43-night-sign.webp';
 img.alt=day?'金平店沿街入口，白色 PANDA HOPE 立体招牌':'夜间亮起的 PANDA HOPE 招牌';
 img.style.objectPosition=day?'50% 49%':'50% 35%';
 all('[data-doortime]').forEach(other=>other.setAttribute('aria-pressed',String(other===button)));
}));
function schedule(now=Date.now()){
 const bj=new Date(now+8*3600000);
 const previous=bj.getUTCHours()<3;
 if(previous)bj.setUTCDate(bj.getUTCDate()-1);
 const weekend=[6,0].includes(bj.getUTCDay());
 return {label:previous?'本场营业时间':'今日营业时间',time:(weekend?'15:30':'19:00')+' – '+(previous?'今日':'次日')+' 03:00'};
}
function refresh(){
 const {label,time}=schedule();
 all('[data-hours]').forEach(el=>el.textContent=time);
 all('[data-schedule-label]').forEach(el=>el.textContent=label);
}
refresh();
setInterval(refresh,60000);
const modal=one('dialog');
all('[data-consult]').forEach(button=>button.addEventListener('click',()=>{
 refresh();
 if(typeof modal.showModal==='function')modal.showModal();
 else location.hash='visit';
}));
modal.addEventListener("click",event=>{
 const b=modal.getBoundingClientRect();
 if(event.target===modal&&(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)) modal.close();
});
all('[data-copy]').forEach(button=>{
 const original=button.innerHTML;
 let t;
 button.addEventListener('click',async()=>{
  try{
   await navigator.clipboard.writeText(button.dataset.copy);
   button.textContent='已复制';
   clearTimeout(t);
   t=setTimeout(()=>{button.innerHTML=original},2000);
  }catch{window.prompt('请长按或选中复制',button.dataset.copy)}
 });
});
const dock=one('.dock');
if ('IntersectionObserver' in window) {
 const observer=new IntersectionObserver(([entry])=>{
  dock.classList.toggle('show',entry.boundingClientRect.bottom<=0);
 });
 observer.observe(one('.hero .actions'));
} else dock.classList.add('show');

