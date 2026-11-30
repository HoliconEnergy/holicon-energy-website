function estimate(p,capacity){
 const days=[31,28,31,30,31,30,31,31,30,31,30,31], sun=[.025,.045,.085,.11,.13,.135,.135,.115,.09,.065,.04,.025], heat=[.17,.15,.12,.08,.035,.015,.01,.01,.035,.075,.13,.17], daylight=[8,10,12,14,15.5,16.5,16,14.5,12.5,10.5,9,8];
 const norm=a=>{const sum=a.reduce((a,b)=>a+b,0);return a.map(x=>x/sum)};
 const sw=norm(sun),hw=norm(heat), work=norm([.55,.45,.4,.4,.4,.5,.9,1.5,1.2,.65,.6,.65,.75,.75,.7,.75,1,1.7,2,1.85,1.6,1.3,1,.7]), home=norm([.55,.45,.4,.4,.4,.5,.9,1.2,1.2,1.1,1.05,1.1,1.15,1.15,1.05,1.1,1.2,1.5,1.7,1.55,1.4,1.2,.9,.7]);
 const hp=norm([1,1,1,1,1,1,1.3,1.3,1.2,1,1,1,1,1,1,1,1,1.2,1.3,1.2,1.1,1,1,1]);
 const cheap=h=>p.dual&&h<5, rate=h=>cheap(h)?p.off:p.rate, ev=norm(Array.from({length:24},(_,h)=>p.dual?(h<5?1:0):(h>=19&&h<=23?1:0)));
 const base=p.home, evYear=p.ev, heatYear=p.hp, gen=p.panels*.48*p.yield*(1-p.shade), eta=Math.sqrt(.9), power=Math.min(5,Math.max(0,capacity)), profile=p.occupancy==="home"?home:work;
 let soc=0, out={gen:0,load:0,baseline:0,import:0,cost:0,export:0,exportIncome:0,direct:0,discharge:0,chargeGrid:0,monthly:[]};
 for(let year=0;year<2;year++)for(let m=0;m<12;m++){
  let month={gen:0,load:0,import:0,export:0};
  const centre=p.aspect==="east"?10.5:p.aspect==="west"?13.5:12;
  const pv=norm(Array.from({length:24},(_,h)=>Math.max(0,Math.cos((h+.5-centre)*Math.PI/daylight[m]))*(Math.abs(h+.5-centre)<daylight[m]/2?1:0)));
  const factors=Array.from({length:days[m]},(_,d)=>[.45,.8,1.25,1.5,1][d%5]);const avg=factors.reduce((a,b)=>a+b,0)/days[m];
  for(let d=0;d<days[m];d++)for(let h=0;h<24;h++){
   const demand=base/365*profile[h]+evYear/365*ev[h]+heatYear*hw[m]/days[m]*hp[h], solar=gen*sw[m]/days[m]*factors[d]/avg*pv[h];
   let direct=Math.min(demand,solar), deficit=demand-direct, surplus=solar-direct, gridCharge=0, discharge=0;
   const charge=Math.min(surplus,power,Math.max(0,(capacity-soc)/eta));soc+=charge*eta;surplus-=charge;
   if(p.gridCharge&&p.dual&&p.off<p.rate&&cheap(h)){gridCharge=Math.min(Math.max(0,power-charge),Math.max(0,(capacity-soc)/eta));soc+=gridCharge*eta}
   else if(deficit>0){discharge=Math.min(deficit,power,soc*eta);soc-=discharge/eta;deficit-=discharge}
   const imp=deficit+gridCharge;
   if(year===1){out.gen+=solar;out.load+=demand;out.baseline+=demand*rate(h)/100;out.import+=imp;out.cost+=imp*rate(h)/100;out.export+=surplus;out.exportIncome+=surplus*p.export/100;out.direct+=direct;out.discharge+=discharge;out.chargeGrid+=gridCharge;month.gen+=solar;month.load+=demand;month.import+=imp;month.export+=surplus}
  }
  if(year===1)out.monthly.push(month);
 }
 out.net=out.cost-out.exportIncome;out.savings=out.baseline-out.net;return out;
}
(()=>{const $=id=>document.getElementById(id),fmt=n=>Math.round(n).toLocaleString('en-GB'),money=n=>new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP',maximumFractionDigits:0}).format(n),num=id=>Number($(id).value),checked=id=>$(id).checked,form=$('solar-form');
const orientation={south:950,se:900,east:820,west:820,north:650};
function update(){
 if(!form.checkValidity()){$('estimate-error').hidden=false;$('results').hidden=true;return}
 $('estimate-error').hidden=true;$('results').hidden=false;
 const home=num('annual'),ev=checked('future-ev')?num('miles')/3.3:0,hp=checked('future-hp')?num('heat-use'):0,aspect=$('aspect').value,shade=num('shade'),dual=$('tariff').value==='dual';
 $('ev-extra').hidden=!checked('future-ev');$('hp-extra').hidden=!checked('future-hp');$('dual-extra').hidden=!dual;
 const annual=home+ev+hp,yieldVal=orientation[aspect],suggested=Math.min(40,Math.max(3,Math.ceil(annual/(.48*yieldVal*(1-shade)))));
 const panels=$('panels').value==='auto'?suggested:num('panels'),suggestedBattery=Math.min(20,Math.max(5,Math.ceil(annual/365*.55/5)*5)),cap=$('battery').value==='auto'?suggestedBattery:num('battery');
 const p={home,ev,hp,aspect,shade,yield:yieldVal,panels,occupancy:$('occupancy').value,dual,rate:num('rate'),off:num('off'),export:num('export'),gridCharge:dual&&checked('grid-charge')};
 const a=estimate(p,cap),solar=estimate(p,0);$('saving').textContent=money(a.savings);$('monthly-saving').textContent=money(a.savings/12)+' average per month';$('system').textContent=panels+' × 480 W';$('kwp').textContent=(panels*.48).toFixed(2)+' kWp solar';$('storage').textContent=cap+' kWh';$('generation').textContent=fmt(a.gen)+' kWh';$('demand').textContent=fmt(a.load)+' kWh';$('grid').textContent=fmt(a.import)+' kWh';$('exported').textContent=fmt(a.export)+' kWh';$('bill-before').textContent=money(a.baseline);$('bill-after').textContent=money(a.cost);$('export-income').textContent=money(a.exportIncome);$('net').textContent=money(a.net);$('solar-only').textContent=money(solar.savings);$('battery-extra').textContent=money(a.savings-solar.savings);$('direct').textContent=fmt(a.direct)+' kWh';$('battery-delivered').textContent=fmt(a.discharge)+' kWh';$('grid-charge-total').textContent=fmt(a.chargeGrid)+' kWh';
 const cost=num('cost');$('payback').textContent=cost>0&&a.savings>0?(cost/a.savings).toFixed(1)+' years':cost>0?'Not reached at these rates':'Add your quoted cost to estimate';
 const max=Math.max(...a.monthly.map(x=>Math.max(x.gen,x.load)),1);$('months').innerHTML=a.monthly.map((x,i)=>'<div class="sc-month"><div class="sc-bars"><i class="sc-generation" style="height:'+100*x.gen/max+'%" title="Generation: '+fmt(x.gen)+' kWh"></i><i class="sc-demand" style="height:'+100*x.load/max+'%" title="Demand: '+fmt(x.load)+' kWh"></i></div><span>'+['J','F','M','A','M','J','J','A','S','O','N','D'][i]+'</span></div>').join('');
 $('monthly-table').innerHTML=a.monthly.map((x,i)=>'<tr><th scope="row">'+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][i]+'</th><td>'+fmt(x.gen)+'</td><td>'+fmt(x.load)+'</td><td>'+fmt(x.import)+'</td><td>'+fmt(x.export)+'</td></tr>').join('');
 const details='Solar calculator estimate (illustrative): annual demand '+fmt(annual)+' kWh; '+panels+' x 480 W ('+(panels*.48).toFixed(2)+' kWp); '+cap+' kWh usable battery; '+aspect+' roof; assumed shading loss '+Math.round(shade*100)+'%; import '+p.rate+'p/kWh'+(dual?', off-peak '+p.off+'p/kWh':'')+'; export '+p.export+'p/kWh; estimated generation '+fmt(a.gen)+' kWh/year; estimated annual net benefit '+money(a.savings)+'. Please confirm by survey.';
 $('calculator-enquiry').href='/?'+new URLSearchParams({enquiry:'Residential',solarEstimate:details,solarBattery:cap>0?'yes':'no'}).toString()+'#new-enquiries';
}
form.addEventListener('input',update);form.addEventListener('change',update);form.addEventListener('submit',e=>e.preventDefault());$('reset').addEventListener('click',()=>{form.reset();update()});update();})();