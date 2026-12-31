"use strict";
const one = q => document.querySelector(q);
const all = q => document.querySelectorAll(q);
if(one("#room")) {
const photos = [
  {"n":30,"src":"images/ph-30-night-art.webp","width":1672,"height":940,"name":"蓝桌之夜 · 人物插画","alt":"汕头 PANDAHOPE·BAR德州酒馆的蓝色长桌和吧台，活动照中的人物已卡通化"},
  {"n":32,"src":"images/ph-32-table-detail.webp","width":1080,"height":1920,"name":"桌边的计时器","alt":"蓝色桌面上摆着计时器、手牌和饮品"},
  {"n":26,"src":"images/ph-26-interior.webp","width":2160,"height":1215,"name":"开场前的大厅","alt":"空场时的座位布局，沿过道可以走到吧台"},
  {"n":29,"src":"images/ph-29-table-art.webp","width":1448,"height":1086,"name":"坐到桌边 · 人物插画","alt":"朋友们围坐在蓝色桌边，人物根据店内活动照绘成漫画"},
  {"n":39,"src":"images/ph-39-group-illustrated.webp","width":1154,"height":1580,"name":"散场合照 · 插画","alt":"店内六位朋友的卡通合照"},
  {"n":25,"src":"images/ph-25-tables-night.webp","width":1448,"height":1022,"name":"店里坐满了 · 插画","alt":"酒馆活动插画，多桌客人在计时屏下围坐交流"},
  {"n":45,"src":"images/ph-45-social.webp","width":1185,"height":1580,"name":"朋友小聚 · 插画","alt":"聚会插画，暖灯下几位朋友围坐在桌前"},
  {"n":21,"src":"images/ph-21-coffee-voucher-hand.webp","width":889,"height":1580,"name":"纸质咖啡券 · 票样","alt":"手中拿着店铺合作咖啡券，图片仅供识别，不能用于兑换"},
  {"n":40,"src":"images/ph-40-voucher-table.webp","width":889,"height":1580,"name":"桌边的咖啡券 · 票样","alt":"牌桌上的纸质咖啡券实拍，使用前请向店员核对有效期"},
  {"n":43,"src":"images/ph-43-night-sign.webp","width":1120,"height":1494,"name":"亮灯后的门头","alt":"夜晚沿着汕头新厦路能看到亮着白字的 PANDA HOPE 招牌"},
  {"n":37,"src":"images/ph-37-entrance.webp","width":900,"height":1600,"name":"白天的入口","alt":"汕头市金平区新厦路4号113房，PANDAHOPE·BAR德州酒馆沿街入口"}
];
const sets = [[30,32,'人物插画'],[26,45,'大厅'],[43,37,'门口'],[29,39,'桌边'],[25,40,'店内活动']];
let current = 0;
function display(selector, id) {
  const photo = photos.find(item => item.n === id);
  const img = one(selector);
  const link = img.closest('[data-photo]');
  img.src = link.href = photo.src;
  img.alt = photo.alt;
  img.width = photo.width;
  img.height = photo.height;
  link.dataset.photo = String(id);
  link.setAttribute('aria-label','放大查看' + photo.name);
}
function rotate(step) {
  current=(current+step+sets.length)%sets.length;
  const [big,small,caption]=sets[current];
  one('#room').dataset.slide=String(current);
  display('#cover',big);
  display('#detail',small);
  one('#caption').textContent=caption;
}
function arrowKeys(el, action) {
  el.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft') {
      e.preventDefault();
      action(e.key==='ArrowRight'?1:-1);
    }
  });
}
function swipe(el, action) {
  let start=null;
  el.addEventListener('touchstart',e=>{ start=e.touches.length===1?e.touches[0]:null },{passive:true});
  el.addEventListener('touchcancel',()=>{start=null},{passive:true});
  el.addEventListener('touchend',e=>{
    if(!start) return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    const dy=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(dx)>56&&Math.abs(dx)>Math.abs(dy)*2) {
      if(e.cancelable)e.preventDefault();
      action(dx<0?1:-1);
    }
    start=null;
  },{passive:false});
}
all('[data-step]').forEach(b=>b.addEventListener('click',()=>rotate(Number(b.dataset.step))));
arrowKeys(one('.rail .browse'),rotate);
swipe(one('#room'),rotate);
const viewer=one('#viewer');
let frame=0;
function showPhoto(offset) {
  frame=(frame+offset+photos.length)%photos.length;
  const p=photos[frame], img=one('#original');
  img.alt=p.alt;
  img.src=p.src;
  one('#legend').textContent=p.name;
  one('#counter').textContent=String(frame+1).padStart(2,'0')+' / '+photos.length;
}
all('[data-photo]').forEach(link=>link.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||typeof viewer.showModal!=='function')return;
  frame=photos.findIndex(p=>p.n===Number(link.dataset.photo));
  if(frame<0)return;
  e.preventDefault();
  showPhoto(0);
  viewer.showModal();
}));
all('[data-move]').forEach(b=>b.addEventListener('click',()=>showPhoto(Number(b.dataset.move))));
arrowKeys(viewer,showPhoto);
swipe(viewer,showPhoto);
viewer.addEventListener('click',e=>{if(e.target===viewer||e.target===one('.negative'))viewer.close()});
all('[data-doortime]').forEach(button=>button.addEventListener('click',()=>{
  const day=button.dataset.doortime==='day';
  display('#front',day?37:43);
  one('#front').style.objectPosition=day?'50% 49%':'50% 35%';
  all('[data-doortime]').forEach(other=>other.setAttribute('aria-pressed',String(other===button)));
}));
}
function schedule(now=Date.now()){
 const bj=new Date(now+8*3600000);
 const previous=bj.getUTCHours()<3;
 if(previous)bj.setUTCDate(bj.getUTCDate()-1);
 const weekend=[6,0].includes(bj.getUTCDay());
 return {label:previous?'昨晚至今晨':'今天营业',time:(weekend?'15:30':'19:00')+' – '+(previous?'今日':'次日')+' 03:00'};
}
function refresh(){
 const {label,time}=schedule();
 all('[data-hours]').forEach(el=>el.textContent=time);
 all('[data-schedule-label]').forEach(el=>el.textContent=label);
}
refresh();
setInterval(refresh,60000);
const modal=one('#booking');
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
 observer.observe(one('header'));
} else dock.classList.add('show');

const tour=one('#tour');
if(tour) {
 const screen=tour.querySelector('video');
 const toggle=one('.film-toggle'),seek=one('.filmctrl input'),elapsed=one('#elapsed');
 screen.controls=false;
 const playback=()=>{
  if(screen.readyState && screen.currentTime>=screen.duration-0.05){
   screen.currentTime=0;
   screen.play().catch(()=>{toggle.textContent='播放'});
   return;
  }
  if(screen.paused)screen.play().catch(()=>{toggle.textContent='播放'});
  else screen.pause();
 };
 toggle.addEventListener('click',playback);
 screen.addEventListener('click',playback);
 screen.addEventListener('play',()=>{toggle.textContent='暂停'});
 screen.addEventListener('pause',()=>{toggle.textContent=screen.ended?'重播':'播放'});
 screen.addEventListener('ended',()=>{toggle.textContent='重播'});
 screen.addEventListener('timeupdate',()=>{
  const value=screen.currentTime;
  seek.value=value;
  elapsed.textContent='0:'+String(Math.floor(value)).padStart(2,'0');
 });
 seek.addEventListener('input',()=>{if(screen.readyState)screen.currentTime=Number(seek.value)});
 screen.addEventListener('error',()=>{if(tour.open)toggle.textContent='重试'});
 all('[data-film]').forEach(link=>link.addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||typeof tour.showModal!=='function')return;
  e.preventDefault();
  tour.showModal();
  screen.poster='images/ph-37-entrance.webp';
  screen.src=link.href;
  toggle.textContent='播放';
  screen.play().catch(()=>{toggle.textContent='播放'});
 }));
 tour.addEventListener('close',()=>{screen.pause();screen.removeAttribute('src');screen.removeAttribute('poster');screen.load()});
 tour.addEventListener('click',event=>{
  if(event.target!==tour)return;
  const r=tour.getBoundingClientRect();
  if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)tour.close();
 });
}
// Dates refer to the evening on which service starts. All instants use UTC+08:00.
const dayMs=86400000, zone=28800000;
function localParts(ms) {
 const date=new Date(ms+zone),mm=date.getUTCMonth()+1,d=date.getUTCDate(),w=date.getUTCDay();
 const day='周'+'日一二三四五六'[w];
 return {abbr:mm+'/'+d,day,w,full:mm+'月'+d+'日（'+day+'）',time:date.toISOString().slice(11,16)};
}
function upcoming(now) {
 const sets=[];
 const start=Math.floor((now+zone-3*3600000)/dayMs)*dayMs-zone;
 for(let i=0;sets.length<7;i++){
  const midnight=start+i*dayMs;
  const meta=localParts(midnight);
  const opens=midnight+([0,6].includes(meta.w)?15.5:19)*3600000;
  const closes=midnight+27*3600000;
  const slots=[];
  for(let at=opens;at<closes;at+=1800000)if(at>=now)slots.push(at);
  if(slots.length)sets.push({...meta,midnight,opens,closes,slots});
 }
 return sets;
}
function listings(period,now) {
 return (window.venueEvents||[]).filter(event=>{
  const from=Date.parse(event.start),end=Date.parse(event.end);
  return event.title && from>=period.opens && from<period.closes && end>from && end<=period.closes && end>now;
 }).sort((a,b)=>Date.parse(a.start)-Date.parse(b.start));
}
if (one('#daystrip')){
 const strip=one('#daystrip'),select=one('#arrival'),guests=one('#people'),box=one('#events');
 let periods=[],chosen;
 function updateText(){
  const slot=Number(select.value),p=localParts(slot);
  const count=guests.value==='10'?'10 人及以上':guests.value+' 人';
  const when=p.full+' '+p.time;
  const directions='汕头市金平区新厦路4号113房，沿街找 PANDA HOPE 招牌。';
  const note=when+'，约在 PANDAHOPE·BAR德州酒馆见面怎么样？\n预计 '+count+'，座位还要电话确认。\n'+directions+'\n高德地图 https://surl.amap.com/1rg50CNMIgPk';
  one('#invitation').textContent=note;
  one('#clipPlan').dataset.copy=note;
  const copied=one('#clipPlan');
  if(copied.textContent==='已复制')copied.textContent='复制邀约';
  one('#forStaff').textContent='“你好，'+when+' 想到店，预计 '+count+'。请问有位置吗？当天有什么活动，费用怎么算？”';
 }
 function choose(period,keep){
  chosen=period;
  [...strip.children].forEach((button,i)=>button.setAttribute('aria-pressed',String(periods[i]===chosen)));
  one('#hoursSelected').textContent=period.full+'　'+localParts(period.opens).time+' 至次日 03:00';
  select.replaceChildren();
  for(const at of period.slots){
   const p=localParts(at);
   const afterMidnight=at>=period.midnight+dayMs;
   select.add(new Option((afterMidnight?p.abbr+' 凌晨 ':'')+p.time,String(at)));
  }
  if(period.slots.includes(keep))select.value=String(keep);
  box.replaceChildren();
  for(const event of listings(period,Date.now())){
   const el=document.createElement('p');
   const when=x=>{const p=localParts(Date.parse(x));return p.abbr+' '+p.time};
   el.textContent=event.title+'　'+when(event.start)+' 至 '+when(event.end)+(event.note?'　'+event.note:'');
   box.append(el);
  }
  box.hidden=!box.childElementCount;
  updateText();
 }
 function redraw(){
  const next=upcoming(Date.now()),keep=Number(select.value);
  if(periods.length&&next[0].slots[0]===periods[0].slots[0]&&
    listings(chosen,Date.now()).length===box.childElementCount)return;
  periods=next;
  strip.replaceChildren();
  for(const p of periods){
   const b=document.createElement('button'),label=document.createElement('strong');
   b.type='button';b.textContent=p.day;label.textContent=p.abbr;b.append(label);
   b.addEventListener('click',()=>choose(p,Number(select.value)));
   strip.append(b);
  }
  choose(periods.find(p=>p.midnight===chosen?.midnight)||periods[0],keep);
 }
 redraw();
 guests.addEventListener('change',updateText);
 select.addEventListener('change',updateText);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)redraw()});
 setInterval(redraw,30000);
}

