/* Locale, content catalogue and local-only analytics boundary. */
(function(){
 "use strict";
 const c=window.RuLaoCatalog;
 if(!c)throw Error("RuLao catalog missing");
 const locale=c.ui.locale, script=document.currentScript, base=new URL("../",script.src);
 const t=(key,args={})=>(c.ui.strings[key]??key).replace(/\{(\w+)\}/g,(m,k)=>Object.prototype.hasOwnProperty.call(args,k)?String(args[k]):m);
 const lessons=[c.course.intro,...c.course.lessons], ready=lessons.filter(x=>x.ready);
 const vocab=c.lexicon.entries.filter(x=>x.locales[locale]&&ready.some(l=>l.id===x.lesson));
 const row=x=>[x.lao,x.locales[locale].transcription,x.locales[locale].translation,x.lesson];
 const element=(tag,txt,cls)=>{const el=document.createElement(tag);if(txt!==undefined)el.textContent=txt;if(cls)el.className=cls;return el;};
 // Deliberately no network, storage, visitor identifiers or analytics collection.
 const analytics=Object.freeze({enabled:false,emit(){return false;}});
 window.RuLao=Object.freeze({locale,base,t,lessons,ready,vocab,row,element,analytics,url:path=>new URL(path,base).href});
})();
