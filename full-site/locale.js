(()=>{if(document.documentElement.lang!=='ar')return;const dict=window.GSKI18n||{};let scheduled=false;
 const translate=s=>dict[s.trim().replace(/\s+/g,' ')]||s;
 const walk=()=>{scheduled=false;observer.disconnect();const tree=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=tree.nextNode()){if(n.parentElement.closest('script,style,svg,textarea,[contenteditable]'))continue;const translated=translate(n.nodeValue);if(translated!==n.nodeValue)n.nodeValue=translated;}document.querySelectorAll('[aria-label],[placeholder]').forEach(el=>['aria-label','placeholder'].forEach(a=>{if(el.hasAttribute(a))el.setAttribute(a,translate(el.getAttribute(a)))}));observer.observe(document.body,{childList:true,subtree:true,characterData:true});};
 const observer=new MutationObserver(()=>{if(!scheduled){scheduled=true;requestAnimationFrame(walk)}});walk();
})();
