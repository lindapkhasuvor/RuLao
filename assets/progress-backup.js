(function(){
"use strict";
const R=window.RuLao;if(!R)return;
const t=R.t,root=document.getElementById("rl-backup");if(!root)return;
const exact=new Set(["rulao-course-v3:completed","rulao-review-v1","rulao-v2-intro","rulao-v2-1-1","rulao-progress-v02"]);
const allowed=k=>typeof k==="string"&&(exact.has(k)||/^rulao-v4:[a-zA-Z0-9_-]{1,100}$/.test(k)||/^rulao-v7:ru:[a-zA-Z0-9_.:-]{1,120}$/.test(k));
const maxSize=5*1024*1024, status=root.querySelector("[role=status]"),file=root.querySelector("input[type=file]");
function snapshot(){const entries=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(allowed(k))entries.push([k,localStorage.getItem(k)])}return entries.sort((a,b)=>a[0].localeCompare(b[0]));}
function plain(v,depth=0){if(depth>8)return false;if(v===null||typeof v==="string"||typeof v==="boolean"||typeof v==="number")return true;if(Array.isArray(v))return v.length<=10000&&v.every(x=>plain(x,depth+1));if(typeof v==="object")return Object.entries(v).every(([k,x])=>!["__proto__","constructor","prototype"].includes(k)&&plain(x,depth+1));return false;}
function validate(d){
 if(!d||d.format!=="rulao-progress"||d.version!==1||d.locale!==R.locale||!Array.isArray(d.entries)||d.entries.length>2000)throw Error("format");
 const seen=new Set(),lessonIds=new Set(R.lessons.map(x=>x.id));
 for(const item of d.entries){
  if(!Array.isArray(item)||item.length!==2||!allowed(item[0])||seen.has(item[0])||typeof item[1]!=="string"||item[1].length>maxSize)throw Error("entry");
  seen.add(item[0]);const v=JSON.parse(item[1]);if(!plain(v))throw Error("value");
  if(item[0].startsWith("rulao-v4:")&&item[0]!=="rulao-v4:17-cards"&&(!v||typeof v!=="object"||Array.isArray(v)))throw Error("exercise");
  if(item[0]==="rulao-v2-intro"&&v!==1)throw Error("intro");
  if(["rulao-v2-1-1","rulao-progress-v02"].includes(item[0])&&(!v||typeof v!=="object"||Array.isArray(v)))throw Error("legacy");
  if(item[0]==="rulao-course-v3:completed"&&(!Array.isArray(v)||!v.every(x=>typeof x==="string"&&lessonIds.has(x))))throw Error("lesson");
  if(item[0]==="rulao-review-v1"&&(!Array.isArray(v)||!v.every(x=>typeof x==="string")))throw Error("cards");
  if(item[0]==="rulao-v4:17-cards"&&(!Array.isArray(v)||!v.every(x=>Number.isInteger(x)&&x>=0&&x<20)))throw Error("cards");
 }
 return d.entries;
}
root.querySelector("[data-backup-export]").onclick=()=>{
 try{const entries=snapshot();if(!entries.length){status.textContent=t("backupEmpty");return;}
 const blob=new Blob([JSON.stringify({format:"rulao-progress",version:1,locale:R.locale,createdAt:new Date().toISOString(),entries},null,2)],{type:"application/json"});if(blob.size>maxSize)throw Error("size");
 const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="RuLao-progress-"+new Date().toISOString().slice(0,10)+".json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent=t("backupDownloaded");
 }catch(e){status.textContent=t("storageError")}
};
root.querySelector("[data-backup-import]").onclick=()=>file.click();
file.addEventListener("change",async()=>{
 try{const selected=file.files[0];if(!selected)return;if(selected.size>maxSize)throw Error("size");const incoming=validate(JSON.parse(await selected.text()));if(!window.confirm(t("backupConfirm")))return;
 const previous=snapshot();try{previous.forEach(([k])=>localStorage.removeItem(k));incoming.forEach(([k,v])=>localStorage.setItem(k,v));}
 catch(e){try{snapshot().forEach(([k])=>localStorage.removeItem(k));previous.forEach(([k,v])=>localStorage.setItem(k,v));}catch(rollback){status.textContent=t("storageError");return;}throw e;}
 status.textContent=t("backupSuccess");window.location.reload();
 }catch(e){status.textContent=t("backupError")}finally{file.value=""}
});
})();
