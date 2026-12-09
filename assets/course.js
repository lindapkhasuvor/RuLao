(function(){"use strict";const key="rulao-course-v3:completed",ready=["intro","1.1","1.2","1.3","1.4","1.5","1.6","1.7"];let saved=true,done=new Set();try{const data=JSON.parse(localStorage.getItem(key)||"[]");if(Array.isArray(data))done=new Set(data.filter(x=>ready.includes(x)))}catch(e){saved=false}function persist(){try{localStorage.setItem(key,JSON.stringify([...done]));saved=true}catch(e){saved=false}}const q=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));const finish=q(".rl-finish");if(finish){const id=finish.dataset.lesson,b=q(".rl-mark"),st=q(".rl-mark-status");const render=()=>{const yes=done.has(id);b.textContent=yes?"Урок пройден · снять отметку":"Отметить урок пройденным";b.setAttribute("aria-pressed",String(yes));st.textContent=saved?(yes?"Отметка сохранена в этом браузере.":"Отметка не поставлена."):"Локальное сохранение недоступно."};b.onclick=()=>{done.has(id)?done.delete(id):done.add(id);persist();render()};render()}const progress=q("#rl-progress-bar");if(progress){const n=[...done].filter(x=>x!=="intro").length;progress.value=n;q("#rl-progress-text").textContent="Пройдено "+n+" из 74 уроков · доступно 7";q("#rl-intro-state").textContent=done.has("intro")?"Введение пройдено.":"Введение ещё не отмечено.";const next=ready.find(x=>!done.has(x)),a=q("#rl-resume");a.href=next==="intro"?"intro/":next?"lessons/"+next.replace(".","-")+"/":"#program";a.textContent=next?"Продолжить: "+(next==="intro"?"введение":"урок "+next):"Все доступные уроки отмечены";all("[data-lesson-link]").forEach(a=>{if(done.has(a.dataset.lessonLink)){a.dataset.complete="true";a.querySelector(".status").textContent="Пройдено"}})}const input=q("#rl-search");if(input){const rows=all("[data-vocab], [data-lesson-link]");input.addEventListener("input",()=>{const term=input.value.toLocaleLowerCase().trim();let count=0;rows.forEach(row=>{const match=!term||row.textContent.toLocaleLowerCase().includes(term);row.hidden=!match;if(match)count++});all(".rl-module").forEach(panel=>{const visible=Array.from(panel.querySelectorAll("[data-lesson-link]")).some(a=>!a.hidden);panel.hidden=!visible;if(term&&visible)panel.querySelector("details").open=true});const empty=q("#rl-no-results");if(empty)empty.hidden=count>0})}})();
/* Shared lesson navigation. Reading and exercises stay on the same document. */
(function(){
  "use strict";
  const nav=document.querySelector(".rl-print-lesson .rl-jump");
  if(!nav)return;
  const links=Array.from(nav.querySelectorAll('a[href^="#"]')).map(a=>({a,target:document.getElementById(a.hash.slice(1))})).filter(x=>x.target);
  if(!links.length)return;
  let scheduled=false;
  function update(){
    scheduled=false;
    const line=Math.max(0,nav.getBoundingClientRect().bottom)+20;
    let current=links[0];
    for(const entry of links){if(entry.target.getBoundingClientRect().top<=line)current=entry;}
    for(const entry of links){if(entry===current)entry.a.setAttribute("aria-current","location");else entry.a.removeAttribute("aria-current");}
  }
  function request(){if(!scheduled){scheduled=true;window.requestAnimationFrame(update);}}
  window.addEventListener("scroll",request,{passive:true});
  window.addEventListener("resize",request);
  window.addEventListener("hashchange",request);
  window.addEventListener("load",request,{once:true});
  request();
})();

/* Announce horizontal scrolling only when a table or detail figure needs it. */
(function(){
 "use strict";
 const items=[...document.querySelectorAll(".rl-responsive-table,.rl-table,.rl-pdf-tone-table,.rl-detail-figure .rl-pdf-scroll")];
 if(!items.length)return;
 const checks=items.map(el=>{
   const hint=document.createElement("p");
   hint.className="rl-scroll-note";hint.hidden=true;hint.textContent="Прокрутите вправо, чтобы увидеть весь материал →";
   el.before(hint);
   const hadTab=el.hasAttribute("tabindex");
   return ()=>{
     const scroll=el.scrollWidth>el.clientWidth+2;
     hint.hidden=!scroll;
     if(scroll){if(!hadTab)el.tabIndex=0;if(!el.hasAttribute("role"))el.setAttribute("role","region");if(!el.hasAttribute("aria-label"))el.setAttribute("aria-label","Прокручиваемый учебный материал");}
     else if(!hadTab)el.removeAttribute("tabindex");
   };
 });
 function check(){checks.forEach(fn=>fn());}
 if("ResizeObserver" in window){const observer=new ResizeObserver(check);items.forEach(el=>observer.observe(el));}
 window.addEventListener("resize",check);window.addEventListener("load",check,{once:true});
 if(document.fonts)document.fonts.ready.then(check);check();
})();
