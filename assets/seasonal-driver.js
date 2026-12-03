(() => {
'use strict';
const hero=document.querySelector('#home.render-hero');
if(!hero)return;
const base='/assets/homepage/image-9c62c754a429f464.webp';
let current='';
function refresh(){
 const now=Date.now();
 const scene=(window.HOLICON_SITE_SETTINGS?.seasonalDrivers||[]).find(item=>now>=Date.parse(item.start)&&now<Date.parse(item.end)&&/^\/assets\/[a-z0-9-]+\.(?:webp|png|svg)$/i.test(item.overlay));
 const next=scene?.overlay||'';
 if(next===current)return;
 current=next;
 if(!next){hero.style.removeProperty('background-image');return;}
 // Preload a normal raster asset; keep the existing base artwork if the file fails.
 const image=new Image();
 image.onload=()=>{if(current===next)hero.style.setProperty('background-image','url("'+next+'"), url("'+base+'")','important');};
 image.onerror=()=>{if(current===next){hero.style.removeProperty('background-image');current='';}};
 image.src=next;
}
refresh();
setInterval(refresh,60000);
document.addEventListener('visibilitychange',refresh);
})();