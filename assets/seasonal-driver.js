(() => {
'use strict';
const hero=document.querySelector('#home.render-hero');
if(!hero)return;
let current='';
function refresh(){
 const now=Date.now();
 const scene=(window.HOLICON_SITE_SETTINGS?.seasonalDrivers||[]).find(item=>now>=Date.parse(item.start)&&now<Date.parse(item.end)&&/^\/assets\/[a-z0-9-]+\.(?:webp|png|svg|jpg)$/i.test(item.image));
 const next=scene?.image||'';
 if(next===current)return;
 current=next;
 if(!next){hero.style.removeProperty('background-image');return;}
 const image=new Image();
 image.onload=()=>{if(current===next)hero.style.setProperty('background-image','url("'+next+'")','important');};
 image.onerror=()=>{if(current===next){hero.style.removeProperty('background-image');current='';}};
 image.src=next;
}
refresh();setInterval(refresh,60000);document.addEventListener('visibilitychange',refresh);
})();