"use strict";
(async function(){
const items=[["1-1-009.mp3",["П – Пх – П","Пх – П – Пх"],1],["1-1-010.mp3",["Т – Тх – Т","Тх – Т – Тх"],0],["1-1-011.mp3",["К – Кх – К","Кх – К – Кх"],1]];
try{
const response=await fetch("audio/index.json");if(!response.ok)return;
const data=await response.json();const verified=new Set((Array.isArray(data.tracks)?data.tracks:[]).filter(t=>t&&t.status==="verified").map(t=>t.file));
if(!items.every(([file])=>verified.has(file)))return;
const root=document.querySelector("#exercises");if(!root)return;
const section=document.createElement("section");section.className="panel";const h=document.createElement("h2");h.textContent="Аудирование: различите придыхание";section.append(h);
const p=document.createElement("p");p.textContent="Прослушайте каждую запись и выберите последовательность начальных согласных.";section.append(p);
for(const [i,[file,options,correct]] of items.entries()){
const field=document.createElement("fieldset");field.className="q";const l=document.createElement("legend");l.textContent="Запись "+(i+1);field.append(l);
const a=document.createElement("audio");a.controls=true;a.preload="none";a.src="audio/"+file;a.setAttribute("aria-label","Запись "+(i+1));field.append(a);
const select=document.createElement("select");select.setAttribute("aria-label","Ответ к записи "+(i+1));const placeholder=document.createElement("option");placeholder.value="";placeholder.textContent="Выберите ответ";select.append(placeholder);options.forEach((s,j)=>{const o=document.createElement("option");o.value=String(j);o.textContent=s;select.append(o)});field.append(select);
const b=document.createElement("button");b.type="button";b.textContent="Проверить";field.append(b);const out=document.createElement("p");out.setAttribute("role","status");field.append(out);
b.addEventListener("click",()=>{if(select.value===""){out.textContent="Выберите ответ.";return}out.textContent=Number(select.value)===correct?"Верно.":"Неверно. Прослушайте запись ещё раз."});section.append(field);
}root.append(section);
}catch(e){/* No verified audio: do not display a listening exercise. */}
})();