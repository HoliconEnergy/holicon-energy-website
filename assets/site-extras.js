(() => {
'use strict';
const s=window.HOLICON_SITE_SETTINGS;
if(!s)return;
const icons={general:'❄',availability:'!',information:'i',urgent:'!'};
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n;};
const inRange=(start,end,now=Date.now())=>now>=Date.parse(start)&&now<Date.parse(end);
const active=()=>s.bulletins.filter(n=>inRange(n.publish,n.expires));
const office=()=>s.bulletins.find(n=>inRange(n.closureStarts,n.closureEnds))?.closureMessage||s.officeMessage;
let banner, launcher, dialog, flakes, archive, noticeIndex=0;
const dismissed=new Set();
function button(cls,txt,label){const b=el('button',cls,txt);b.type='button';if(label)b.setAttribute('aria-label',label);return b;}
function renderBanner(){
 const notices=active().filter(n=>!dismissed.has(n.id));
 if(!notices.length){banner?.remove();banner=null;return;}
 if(!banner){banner=el('aside','he-bulletin');banner.setAttribute('aria-label','Holicon announcements');const header=document.querySelector('header');if(header)header.prepend(banner);else document.body.prepend(banner);}
 noticeIndex=noticeIndex%notices.length;
 const n=notices[noticeIndex], wasExpanded=banner.querySelector('details')?.open===true&&banner.dataset.notice===n.id;
 banner.dataset.notice=n.id;banner.dataset.kind=n.type;banner.replaceChildren();
 const row=el('div','he-bulletin-row'), details=el('details','he-bulletin-details');details.open=wasExpanded;
 const summary=el('summary','he-bulletin-summary'), icon=el('span','he-bulletin-icon',icons[n.type]||'i');icon.setAttribute('aria-hidden','true');
 const text=el('span','he-bulletin-text');text.append(el('strong','',n.title),el('span','he-bulletin-message',n.summary));summary.append(icon,text,el('span','he-bulletin-chevron','⌄'));
 details.append(summary,el('p','he-bulletin-body',n.details));row.append(details);
 if(notices.length>1){const next=button('he-bulletin-control','›','Next announcement');next.onclick=()=>{noticeIndex++;renderBanner();banner?.querySelector('summary')?.focus();};row.append(next);}
 const close=button('he-bulletin-control','×','Dismiss announcement');close.onclick=()=>{dismissed.add(n.id);try{sessionStorage.setItem('he-dismissed-'+n.id,'1');}catch(_){}renderBanner();(banner?.querySelector('summary')||document.querySelector('header a'))?.focus();};row.append(close);banner.append(row);
}
function renderArchive(){
 if(!/^\/knowledge\/(?:index\.html)?$/.test(location.pathname))return;
 const main=document.querySelector('main');if(!main)return;
 const published=s.bulletins.filter(n=>Date.parse(n.publish)<=Date.now()).slice().sort((a,b)=>Date.parse(b.publish)-Date.parse(a.publish));
 if(!published.length)return;
 if(!archive){archive=el('section','he-bulletin-archive');archive.setAttribute('aria-label','Latest bulletins');const hero=main.querySelector('.hero');if(hero)hero.after(archive);else main.prepend(archive);}
 archive.replaceChildren(el('h2','','Latest bulletins'));
 for(const n of published){const d=el('details','he-archive-item');const summary=el('summary','',n.title);summary.append(el('small','',inRange(n.publish,n.expires)?'Current notice':'Archived notice'));d.append(summary,el('p','',n.summary),el('p','',n.details));archive.append(d);}
}
const topics=[
 ['New installation enquiry','a new solar, battery or EV charging installation'],
 ['Support with my existing system','support with my existing system'],
 ['Upgrade my existing system','upgrading my existing system'],
 ['Discuss an upcoming installation','my upcoming installation'],
 ['General enquiry','a general enquiry']
];
function contact(){
 if(!/^\d{10,15}$/.test(s.whatsappNumber))return;
 launcher=button('he-wa-launch','','Contact Holicon on WhatsApp');launcher.setAttribute('aria-haspopup','dialog');
 launcher.innerHTML='<svg aria-hidden="true" width="29" height="29" viewBox="0 0 32 32" fill="none"><path d="M16 3a12.5 12.5 0 0 0-10.9 18.6L3 29l7.5-2A12.5 12.5 0 1 0 16 3Z" stroke="currentColor" stroke-width="1.7"/><path d="M11 9c-2 0-3 3-1 6 2 4 5 6 9 7 3 1 5-2 4-3l-4-2-2 2c-3-1-5-3-6-6l2-1-2-3Z" fill="currentColor"/></svg><span>WhatsApp</span>';
 dialog=el('dialog','he-wa-dialog');dialog.setAttribute('aria-labelledby','he-wa-title');
 const head=el('div','he-wa-head');const h=el('h2','','Holicon Energy');h.id='he-wa-title';const close=button('he-wa-close','×','Close WhatsApp contact menu');close.onclick=()=>dialog.close();head.append(h,close);
 const body=el('div','he-wa-body');body.append(el('h3','','How can we help?'),el('p','','Choose an enquiry to open a prepared message in WhatsApp.'));
 for(const [label,topic] of topics){const a=el('a','he-wa-option',label);a.href='https://wa.me/'+s.whatsappNumber+'?text='+encodeURIComponent("Hello Holicon Energy, I'd like to discuss "+topic+'.');a.target='_blank';a.rel='noopener noreferrer';a.append(el('span','','↗'));body.append(a);}
 body.append(el('p','he-wa-office',office()),el('small','','Press Send in WhatsApp to deliver your message. This is not a live chat.'));
 dialog.append(head,body);document.body.append(launcher,dialog);
 launcher.onclick=()=>{dialog.querySelector('.he-wa-office').textContent=office();dialog.showModal();};dialog.addEventListener('close',()=>launcher.focus());dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
}
function snow(){
 const show=/^\/(?:index\.html)?$/.test(location.pathname)&&inRange(s.snow.start,s.snow.end)&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!show){flakes?.remove();flakes=null;return;}
 if(flakes)return;flakes=el('div','he-snow');flakes.setAttribute('aria-hidden','true');
 for(let i=0;i<25;i++){const f=el('i','he-snowflake');const r=Math.random();f.style.setProperty('--x',(Math.random()*100).toFixed(2)+'%');f.style.setProperty('--size',(2+r*3).toFixed(1)+'px');f.style.setProperty('--duration',(12+Math.random()*13).toFixed(1)+'s');f.style.setProperty('--delay',(-Math.random()*25).toFixed(1)+'s');f.style.setProperty('--drift',(-40+Math.random()*80).toFixed(0)+'px');flakes.append(f);}
 document.body.append(flakes);
}
function seasonalDriver(){
 const hero=document.querySelector('.render-hero');
 if(!hero)return;
 const scene=(s.seasonalDrivers||[]).find(item=>inRange(item.start,item.end)&&/^\/assets\/[a-z0-9-]+\.svg$/i.test(item.overlay));
 hero.classList.toggle('he-seasonal-hero',!!scene);
 if(scene)hero.style.setProperty('--he-seasonal-overlay','url("'+scene.overlay+'")');
 else hero.style.removeProperty('--he-seasonal-overlay');
}
function init(){for(const n of s.bulletins){try{if(sessionStorage.getItem('he-dismissed-'+n.id))dismissed.add(n.id);}catch(_){}}
 renderBanner();renderArchive();contact();snow();seasonalDriver();
 let prior=active().map(n=>n.id).join('|');function refresh(){const next=active().map(n=>n.id).join('|');if(next!==prior){prior=next;renderBanner();renderArchive();}if(dialog)dialog.querySelector('.he-wa-office').textContent=office();snow();seasonalDriver();}
 setInterval(refresh,60000);document.addEventListener('visibilitychange',refresh);matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',snow);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();