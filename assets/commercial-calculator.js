function commercialModel(p,capacity){
 const sun=[.025,.045,.085,.11,.13,.135,.135,.115,.09,.065,.04,.025], days=[31,28,31,30,31,30,31,31,30,31,30,31], daylight=[8,10,12,14,15.5,16.5,16,14.5,12.5,10.5,9,8];
 const total=a=>a.reduce((x,y)=>x+y,0), norm=a=>{const sum=total(a);return a.map(x=>x/sum)};
 const sw=norm(sun), operating=(d,h)=>p.days===7||d%7<p.days ? (p.end>p.start?h>=p.start&&h<p.end:h>=p.start||h<p.end):false;
 const weight=(d,h)=>p.base+(operating(d,h)?1-p.base:0);
 let demandWeight=0;for(let d=0;d<365;d++)for(let h=0;h<24;h++)demandWeight+=weight(d,h);
 const eta=Math.sqrt(.9), power=capacity?Math.min(p.power,capacity):0, rate=h=>p.dual&&h<5?p.off:p.rate, annualPV=p.kwp*p.yield*(1-p.shade);
 let soc=0;const out={gen:0,potential:0,load:0,baseline:0,import:0,cost:0,export:0,exportIncome:0,curtail:0,direct:0,discharge:0,chargeGrid:0,chargeSolar:0,monthly:[]};
 for(let y=0;y<2;y++){let dYear=0;for(let m=0;m<12;m++){
 const center=p.aspect==='east'?10.5:p.aspect==='west'?13.5:12;
 const curve=norm(Array.from({length:24},(_,h)=>{const a=h+.5-center;return Math.abs(a)<daylight[m]/2?Math.cos(a*Math.PI/daylight[m]):0}));
 const weather=Array.from({length:days[m]},(_,d)=>[.45,.8,1.25,1.5,1][d%5]), avg=total(weather)/days[m];let month={gen:0,load:0,import:0,export:0};
 for(let d=0;d<days[m];d++,dYear++)for(let h=0;h<24;h++){
 const demand=p.annual*weight(dYear,h)/demandWeight, potential=annualPV*sw[m]/days[m]*weather[d]/avg*curve[h], pv=Math.min(p.inverter,potential);
 const direct=Math.min(demand,pv);let deficit=demand-direct,surplus=pv-direct,gridCharge=0,discharge=0;
 const charge=Math.min(surplus,power,Math.max(0,(capacity-soc)/eta));soc+=charge*eta;surplus-=charge;
 if(p.dual&&p.gridCharge&&p.off<p.rate&&h<5){gridCharge=Math.min(Math.max(0,power-charge),Math.max(0,(capacity-soc)/eta));soc+=gridCharge*eta}
 else{discharge=Math.min(deficit,power,soc*eta);soc-=discharge/eta;deficit-=discharge}
 const exported=Math.min(surplus,p.exportLimit),curtail=potential-pv+surplus-exported,imp=deficit+gridCharge,generated=pv-(surplus-exported);
 if(y===1){out.gen+=generated;out.potential+=potential;out.load+=demand;out.baseline+=demand*rate(h)/100;out.import+=imp;out.cost+=imp*rate(h)/100;out.export+=exported;out.exportIncome+=exported*p.export/100;out.curtail+=curtail;out.direct+=direct;out.discharge+=discharge;out.chargeGrid+=gridCharge;out.chargeSolar+=charge;month.gen+=generated;month.load+=demand;month.import+=imp;month.export+=exported}
 }if(y===1)out.monthly.push(month);
 }}
 out.net=out.cost-out.exportIncome;out.gross=out.baseline-out.net;out.savings=out.gross-p.maintenance;return out;
}
(()=>{const $=id=>document.getElementById(id),n=id=>Number($(id).value),v=id=>$(id).value,ck=id=>$(id).checked,f=$('commercial-form'),fmt=x=>Math.round(x).toLocaleString('en-GB'),money=x=>new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP',maximumFractionDigits:0}).format(x),set=(id,val)=>$(id).textContent=val;
const yields={south:950,se:900,east:820,west:820,ew:850,north:650};
function update(){
 const dual=v('tariff')==='dual',withStorage=n('capacity')>0,custom=v('profile')==='custom';$('time-fields').hidden=!custom;$('dual-extra').hidden=!dual;$('power-field').hidden=!withStorage;
 $('time-fields').querySelectorAll('input').forEach(i=>i.disabled=!custom);$('dual-extra').querySelectorAll('input').forEach(i=>i.disabled=!dual);$('power').disabled=!withStorage;
 if(!f.checkValidity()||(custom&&n('start')===n('end'))){$('estimate-error').hidden=false;$('results').hidden=true;return}
 $('estimate-error').hidden=true;$('results').hidden=false;
 const schedule={office:[5,8,18,.12],retail:[7,8,19,.18],warehouse:[5,7,17,.25],manufacturing:[5,6,22,.25],continuous:[7,0,24,1],custom:[n('days'),n('start'),n('end'),n('base')/100]}[v('profile')];
 const [days,start,end,base]=schedule,annual=n('annual'),aspect=v('aspect'),shade=n('shade')/100,cap=n('capacity'),roof=n('roof'),yieldVal=yields[aspect];
 const demandSize=annual/(yieldVal*(1-shade)),roofLimit=roof>0?Math.floor(roof/5):Infinity;
 const suggested=Math.max(0,Math.min(2000,Math.round(demandSize),roofLimit));
 const kwp=v('size-mode')==='auto'?suggested:n('kwp'),inv=n('inverter')||kwp*.85,exportLimit=v('export-mode')==='limited'?n('export-limit'):Infinity;
 $('kwp').disabled=v('size-mode')==='auto';$('export-limit').disabled=v('export-mode')!=='limited';
 const p={annual,days,start,end,base,aspect,shade,yield:yieldVal,kwp,inverter:inv,power:withStorage?n('power'):0,exportLimit,rate:n('rate'),off:n('off'),export:n('export'),dual,gridCharge:dual&&ck('grid-charge'),maintenance:n('maintenance')};
 const a=commercialModel(p,cap),s=commercialModel({...p,maintenance:0},0),cost=n('cost');
 set('saving',money(a.savings));set('monthly-saving',money(a.savings/12)+' average per month · before tax');set('system',kwp.toLocaleString('en-GB')+' kWp');set('panels',fmt(Math.ceil(kwp/.5))+' × 500 W equivalent');set('storage',fmt(cap)+' kWh');set('generation',fmt(a.gen)+' kWh');set('demand',fmt(a.load)+' kWh');set('grid',fmt(a.import)+' kWh');set('exported',fmt(a.export)+' kWh');set('curtailed',fmt(a.curtail)+' kWh');set('bill-before',money(a.baseline));set('bill-after',money(a.cost));set('export-income',money(a.exportIncome));set('net',money(a.net));set('maintenance-result',money(p.maintenance));set('solar-only',money(s.gross));set('battery-extra',money(a.gross-s.gross));set('direct',fmt(a.direct)+' kWh');set('battery-delivered',fmt(a.discharge)+' kWh');set('grid-charge-total',fmt(a.chargeGrid)+' kWh');set('payback',cost>0&&a.savings>0?(cost/a.savings).toFixed(1)+' years':cost>0?'Not reached':'Enter project cost');set('roi',cost>0?(100*a.savings/cost).toFixed(1)+'%':'Enter project cost');set('direct-share',a.gen>0?Math.round(100*a.direct/a.gen)+'%':'—');
 $('roof-warning').hidden=!(roof>0&&kwp>roofLimit);$('roof-warning').textContent='Selected array exceeds the indicative roof allowance of '+fmt(roofLimit)+' kWp. A roof layout is needed.';
 const max=Math.max(1,...a.monthly.map(x=>Math.max(x.gen,x.load)));$('months').innerHTML=a.monthly.map((x,i)=>'<div class="sc-month"><div class="sc-bars"><i class="sc-generation" style="height:'+100*x.gen/max+'%" title="Generation: '+fmt(x.gen)+' kWh"></i><i class="sc-demand" style="height:'+100*x.load/max+'%" title="Demand: '+fmt(x.load)+' kWh"></i></div><span>'+['J','F','M','A','M','J','J','A','S','O','N','D'][i]+'</span></div>').join('');
 $('monthly-table').innerHTML=a.monthly.map((x,i)=>'<tr><th scope="row">'+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][i]+'</th><td>'+fmt(x.gen)+'</td><td>'+fmt(x.load)+'</td><td>'+fmt(x.import)+'</td><td>'+fmt(x.export)+'</td></tr>').join('');
 const detail='Commercial solar calculator (indicative): annual demand '+fmt(annual)+' kWh; operating pattern '+v('profile')+' ('+days+' days/week, '+start+':00–'+end+':00, '+Math.round(base*100)+'% base load); '+kwp+' kWp PV, '+inv+' kW inverter; '+cap+' kWh usable battery, '+p.power+' kW power; roof '+aspect+', '+n('shade')+'% shading; export limit '+(Number.isFinite(exportLimit)?exportLimit+' kW':'not modelled')+'; import '+p.rate+'p/kWh'+(dual?', off-peak '+p.off+'p/kWh':'')+'; export '+p.export+'p/kWh; generation '+fmt(a.gen)+' kWh; net annual benefit '+money(a.savings)+' before tax. Requires site survey and half-hourly data.';
 $('calculator-enquiry').href='/?'+new URLSearchParams({enquiry:'Commercial',solarEstimate:detail,solarBattery:cap>0?'yes':'no'}).toString()+'#new-enquiries';
}
f.addEventListener('input',update);f.addEventListener('change',update);f.addEventListener('submit',e=>e.preventDefault());$('reset').addEventListener('click',()=>{f.reset();update()});update()})();