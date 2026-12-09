(function(){
"use strict";
const R=window.RuLao;if(!R)return;
const {t,ready,lessons,element:el}=R,key="rulao-course-v3:completed",q=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const valid=new Set(lessons.map(x=>x.id));let saved=true,done=new Set();
try{const d=JSON.parse(localStorage.getItem(key)||"[]");if(Array.isArray(d))done=new Set(d.filter(x=>valid.has(x)))}catch(e){saved=false}
const visitKey=`rulao-v7:${R.locale}:last-lesson`;let last=null;
try{const id=JSON.parse(localStorage.getItem(visitKey)||"null");if(ready.some(x=>x.id===id))last=id}catch(e){}
function persist(){try{localStorage.setItem(key,JSON.stringify([...done]));saved=true}catch(e){saved=false}}
function link(x,home=false){const a=el("a",undefined,"lessonlink");a.href=R.url(x.path);a.dataset.lessonLink=x.id;a.dataset.ready=String(x.ready);a.append(el("span",x.id==="intro"?t("intro")+" · "+x.title:x.id+". "+x.title),el("span",x.ready?t("ready"):t("planned"),"status"));return a;}
const program=q("#program");
if(program){
 const old=all("#program > section.panel");old.forEach(x=>x.remove());
 const frag=document.createDocumentFragment(),intro=el("section",undefined,"panel");intro.append(link(lessons[0]));frag.append(intro);
 for(const m of window.RuLaoCatalog.course.modules){const panel=el("section",undefined,"panel rl-module"),details=el("details"),div=el("div");details.open=m.id===1;details.append(el("summary",t("module",m)));lessons.filter(x=>x.module===m.id).forEach(x=>div.append(link(x)));details.append(div);panel.append(details);frag.append(panel)}
 program.querySelector("#rl-no-results").before(frag);
 const total=lessons.length-1,n=ready.filter(x=>x.id!=="intro").length;
 const overview=q(".rl-dashboard-hero h1 + p");if(overview)overview.textContent=t("overview",{modules:window.RuLaoCatalog.course.modules.length,total});
 const avail=program.querySelector("h2 + p");if(avail)avail.textContent=t("availability",{ready:n,total});
}
const dict=q(".rl-dictionary-table tbody");
if(dict){const frag=document.createDocumentFragment();for(const x of R.vocab){const tr=el("tr");tr.dataset.vocab="";tr.dataset.lexiconId=x.id;const [lo,trans,translation,id]=R.row(x),c=el("td"),word=el("span",lo,"rl-word");word.lang="lo";c.append(word);const l=el("td"),a=el("a",id);a.href=R.url(lessons.find(v=>v.id===id).path);l.append(a);tr.append(c,el("td",trans),el("td",translation),l);frag.append(tr)}dict.replaceChildren(frag)}
const printList=q("#rl-print-materials");if(printList){printList.querySelectorAll("a.lessonlink").forEach(x=>x.remove());for(const x of ready){const a=el("a",x.id==="intro"?t("intro"):x.id+" · "+x.title,"lessonlink");a.href=R.url(x.path);printList.append(a)}}
const writingList=q("#rl-writing-materials");if(writingList){writingList.querySelectorAll("a.lessonlink").forEach(x=>x.remove());const links=ready.filter(x=>x.resources?.writing);const paragraph=writingList.querySelector("p:last-child");for(const x of links){const a=el("a",t("writingMaterials",{id:x.id}),"lessonlink");a.href=R.url(x.resources.writing);writingList.insertBefore(a,paragraph)}if(paragraph){paragraph.replaceChildren();links.forEach((x,i)=>{if(i)paragraph.append(document.createTextNode(" · "));const a=el("a",t("interactiveWriting",{id:x.id}));a.href=R.url(x.path)+"#practice";paragraph.append(a)})}}
// Only explicitly bound, approved lexical examples are refreshed; contextual phrases remain independent.
const byLex=new Map(R.vocab.map(x=>[x.id,x]));
for(const node of all("#theory [data-lexicon-id]")){const x=byLex.get(node.dataset.lexiconId);if(!x)continue;const [lo,tr,ru]=R.row(x);if(node.tagName==="TR"){const cells=node.cells;if(cells.length===3){cells[0].textContent=lo;cells[1].textContent=tr;cells[2].textContent=ru}}else{for(const [selector,value] of [[".rl-phrase-lao",lo],[".rl-phrase-transcription",tr],[".rl-phrase-translation",ru]]){const target=node.querySelector(selector);if(target)target.textContent=value}}}
const finish=q(".rl-finish");if(finish){
 const id=finish.dataset.lesson;if(ready.some(x=>x.id===id)){try{localStorage.setItem(visitKey,JSON.stringify(id))}catch(e){}}R.analytics.emit("lesson_open",{lesson:id});const b=q(".rl-mark"),st=q(".rl-mark-status");if(b&&st&&ready.some(x=>x.id===id)){const render=()=>{const yes=done.has(id);b.textContent=t(yes?"unmark":"mark");b.setAttribute("aria-pressed",String(yes));st.textContent=t(saved?(yes?"saved":"notMarked"):"storageError")};b.onclick=()=>{done.has(id)?done.delete(id):done.add(id);persist();render();if(done.has(id))R.analytics.emit("lesson_complete",{lesson:id})};render()}
 const index=lessons.findIndex(x=>x.id===id);
 for(const nav of all("main nav.navigation")){const home=el("a",t("allLessons"));home.href=R.url("");const nodes=[home];for(const [other,label] of [[lessons[index-1],index===1?"previousIntro":"previous"],[lessons[index+1],"next"]])if(other){const a=el("a",index===0?other.id+" →":t(label));a.href=R.url(other.path);nodes.push(a)}nav.replaceChildren(...nodes)}
}
const progress=q("#rl-progress-bar");if(progress){const n=ready.filter(x=>x.id!=="intro"&&done.has(x.id)).length,total=lessons.length-1;progress.max=total;progress.value=n;q("#rl-progress-text").textContent=t("progressText",{done:n,total,ready:ready.filter(x=>x.id!=="intro").length});q("#rl-intro-state").textContent=t(done.has("intro")?"introDone":"introPending");const next=ready.find(x=>!done.has(x.id)),a=q("#rl-resume");const hero=q(".rl-hero-start");if(hero){const started=last!==null||done.size>0;const target=started?(ready.find(x=>x.id===last&&!done.has(x.id))||next):ready[0];hero.textContent=t(started?"heroContinue":"heroStart");hero.href=target?R.url(target.path):"#program";}a.href=next?R.url(next.path):"#program";a.textContent=next?t(next.id==="intro"?"resumeIntro":"resumeLesson",{id:next.id}):t("allDone");all("[data-lesson-link]").forEach(a=>{if(done.has(a.dataset.lessonLink)&&a.dataset.ready==="true"){a.dataset.complete="true";a.querySelector(".status").textContent=t("complete")}})}
window.addEventListener("pageshow",event=>{if(event.persisted&&q(".rl-hero-start"))window.location.reload()});
const input=q("#rl-search");if(input){const rows=all("[data-vocab], [data-lesson-link]");input.addEventListener("input",()=>{const term=input.value.toLocaleLowerCase().trim();let count=0;rows.forEach(row=>{const match=!term||row.textContent.toLocaleLowerCase().includes(term);row.hidden=!match;if(match)count++});all(".rl-module").forEach(panel=>{const visible=Array.from(panel.querySelectorAll("[data-lesson-link]")).some(a=>!a.hidden);panel.hidden=!visible;if(term&&visible)panel.querySelector("details").open=true});const empty=q("#rl-no-results");if(empty)empty.hidden=count>0})}
})();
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
   hint.className="rl-scroll-note";hint.hidden=true;hint.textContent=window.RuLao.t("scrollHint");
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
