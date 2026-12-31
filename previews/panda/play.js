"use strict";
(() => {
  // Every step and answer is also readable when scripting is unavailable.
  document.querySelectorAll(".copynews").forEach(b=>b.hidden=false);
  const demo = document.querySelector("#demo");
  if (!demo) return;
  const frames = [...demo.querySelectorAll("[data-frame]")];
  const picks = [...demo.querySelectorAll("[data-step-to]")];
  const prev = demo.querySelector("#last-step");
  const next = demo.querySelector("#next-step");
  let index = 0;
  function show(stage) {
    index = (stage + frames.length) % frames.length;
    picks.forEach((b,i)=>b.setAttribute("aria-pressed",String(i===index)));
    frames.forEach((f,i)=>f.hidden=i!==index);
    prev.disabled=index===0;
    next.textContent=["翻开三张公共牌","看转牌","看河牌","比一比五张牌","再看一遍"][index];
    demo.querySelector("#stepnum").textContent=(index+1)+" / "+frames.length;
  }
  picks.forEach((b,i)=>b.addEventListener("click",()=>show(i)));
  next.addEventListener("click",()=>show(index+1));
  prev.addEventListener("click",()=>show(index-1));
  show(0);
  demo.querySelectorAll(".step-pick,.progress").forEach(el=>el.hidden=false);
  document.querySelectorAll(".question").forEach(q=>{
    const answer = q.querySelector(".feedback");
    const options = [...q.querySelectorAll("button")];
    const correct = Number(q.dataset.right);
    answer.hidden=true;
    q.querySelector(".options").hidden=false;
    options.forEach((button,i)=>button.addEventListener("click",()=>{
      options.forEach((btn,k)=>btn.setAttribute("aria-pressed",String(i===k)));
      answer.hidden=false;
      answer.querySelector("b").textContent = i===correct ? "答对了！" : "答案是“"+options[correct].textContent+"”。";
    }));
  });
})();