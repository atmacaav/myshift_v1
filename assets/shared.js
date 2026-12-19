const paths={login:'<path d="M10 17l5-5-5-5M15 12H3M14 3h7v18h-7"/>',logout:'<path d="M14 17l5-5-5-5M19 12H7M10 3H3v18h7"/>',clipboard:'<rect x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1"/><path d="M9 11h6M9 15h6"/>',message:'<path d="M21 11a8 8 0 0 1-8 8H5l-3 3V11a9 9 0 0 1 19 0zM7 10h10M7 14h6"/>',send:'<path d="m3 3 19 9-19 9 4-9zM7 12h15"/>',layers:'<path d="m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5"/>',bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',house:'<path d="m3 10 9-7 9 7v11H3zM9 21v-8h6v8"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',swap:'<path d="M3 7h18l-4-4M21 17H3l4 4"/>',file:'<path d="M5 3h9l5 5v13H5zM9 12h6M9 16h6"/>',wallet:'<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M15 10h6v5h-6z"/>',check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2"/>',down:'<path d="m6 9 6 6 6-6"/>',up:'<path d="m6 15 6-6 6 6"/>',alert:'<path d="m12 3 10 18H2zM12 9v5M12 17v1"/>',pen:'<path d="M12 4H4v16h16v-8M10 14l2-5 8-7 3 3-8 8z"/>',lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4"/>',phone:'<path d="M5 3h4l2 5-3 2c2 4 4 6 7 7l2-3 5 2v4C12 24 0 12 5 3z"/>',nav:'<path d="m3 11 18-8-8 18-2-8z"/>',circle:'<circle cx="12" cy="12" r="8"/>',x:'<path d="m6 6 12 12M18 6 6 18"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>'};
const icon=(n,c='currentColor')=>`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[n]||paths.circle}</svg>`;
const navs=[['house','Startside'],['calendar','Vagtplan'],['swap','Vagtbytte'],['file','Rapporter'],['calendar','Fravær'],['wallet','Lønsedler']];
Object.assign(paths,{
 left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>',
 moon:'<path d="M20.9 13.35A9 9 0 1 1 10.65 3.1a7 7 0 0 0 10.25 10.25Z"/>',
 sunset:'<path d="M3 17h18M5 21h14M7 17a5 5 0 0 1 10 0M12 2v9m-3-3 3 3 3-3M3 12l2 2m16-2-2 2"/>',
 shirt:'<path d="m8 3-6 4 3 5 3-2v11h8V10l3 2 3-5-6-4a4 4 0 0 1-8 0Z"/>',
 key:'<circle cx="8" cy="8" r="5"/><path d="m12 12 9 9m-4-4 3-3"/>',
 briefcase:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18M10 13v2h4v-2"/>',
 radio:'<rect x="5" y="5" width="14" height="16" rx="2"/><path d="M8 5V2m1 9h6m-6 4h6m-6 3h6"/><circle cx="15" cy="8" r="1"/>',
 flashlight:'<path d="M8 3h8v4l-2 3v10h-4V10L8 7V3zM8 7h8m-4 6v2"/>',

 car:'<path d="m5 17-2 0v-5l2-6h14l2 6v5h-2M5 17v2h2v-2m10 0v2h2v-2M3 12h18M7 15h.01M17 15h.01M7 17h10"/>',
 refresh:'<path d="M20 7a9 9 0 0 0-15-2L2 8m0-5v5h5m-3 9a9 9 0 0 0 15 2l3-3m0 5v-5h-5"/>',
 filter:'<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="white"/><circle cx="15" cy="17" r="2" fill="white"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',arrow:'<path d="M3 12h18m-6-6 6 6-6 6"/>',
 eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
 users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/><circle cx="9" cy="7" r="4"/>',
 user:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2"/>',
 ban:'<circle cx="12" cy="12" r="9"/><path d="m6 6 12 12"/>',
 route:'<circle cx="6" cy="5" r="2"/><circle cx="18" cy="19" r="2"/><path d="M8 5h8a4 4 0 0 1 0 8H8a3 3 0 0 0 0 6h8"/>',
 reply:'<path d="m9 10-5-5 5-5M4 5h10a6 6 0 0 1 6 6v8" transform="translate(0 3)"/>',
 heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.2 1.2L12 21l7.7-7.4 1.1-1.2a5.5 5.5 0 0 0 0-7.8Z"/><path d="M3 12h5l2-4 3 8 2-4h6"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 flag:'<path d="M5 21V4m0 1c6-4 8 4 14 0v11c-6 4-8-4-14 0"/>'
});
const MS = {
 get(key,fallback){try{return JSON.parse(sessionStorage.getItem('myshift.'+key))??fallback}catch{return fallback}},
 set(key,value){try{sessionStorage.setItem('myshift.'+key,JSON.stringify(value))}catch{}},
 layout(){return document.body.dataset.layout==='mobile'?'mobile':'desktop'},
 filterButton(open,active,extraClass='request-filter-button'){
  return '<button type="button" class="outline filter-control '+extraClass+'" data-action="filter" aria-expanded="'+Boolean(open)+'"'+(active?' aria-label="Filtrér (aktive filtre)"':'')+'>'+icon('filter')+' Filtrér'+(active?'<i class="filter-dot" aria-hidden="true"></i>':'')+'</button>';
 },
 go(page){window.location.assign('../'+page+'/'+MS.layout()+'.html')},
 recordSwap(shiftId,person,created,options={}){
  const history=MS.get('requestHistory',[]);
  const number=Math.max(99,...history.map(r=>Number(r.number)||0))+1;
  const shift=typeof shifts!=='undefined'?shifts.find(s=>s.id===shiftId):null;
  const expires=shift?new Date(new Date(shift.day+'T'+shift.start+':00').getTime()-86400000).toISOString():undefined;
  const entry={id:'local-'+number,number,kind:options.kind==='transfer'?'transfer':'swap',direction:'own',shiftId,colleague:person,created,expires,status:'Afventer kollega',reason:options.coverage?'Vagtdækning før fraværsanmodning.':'Ingen begrundelse angivet.',local:true,coverage:options.coverage===true};
  history.push(entry);MS.set('requestHistory',history);return entry;
 },
 coveredShift(shiftId){return MS.get('requestHistory',[]).some(r=>r.shiftId===shiftId&&(r.coverage===true||r.kind==='transfer')&&r.status==='Godkendt')},
 pendingShift(shiftId){return MS.get('requestHistory',[]).find(r=>r.shiftId===shiftId&&r.direction==='own'&&r.status.startsWith('Afventer'))},
 demoNow(){
  const stages=['2026-11-26T05:25:44','2026-11-27T05:25:44','2026-11-27T08:30:00','2026-11-27T10:30:00','2026-11-27T10:35:00','2026-11-27T10:40:00','2026-11-27T10:40:00','2026-11-27T08:05:00','2026-11-27T16:10:00'];
  return new Date(stages[Number(MS.get('stage',0))]||stages[0]);
 },
 transferEligible(s){
  return !!s&&!MS.coveredShift(s.id)&&!MS.pendingShift(s.id)&&!MS.get('swapRequests',{})[s.id]&&!['Gennemført','Rapport mangler','Rapport indsendt'].includes(s.status)&&new Date(s.day+'T'+s.start+':00')-MS.demoNow()>=24*3600000;
 },
 recordTransfer(s,reason='',coverage=false){
  if(!MS.transferEligible(s))return null;
  const history=MS.get('requestHistory',[]),number=Math.max(99,...history.map(r=>Number(r.number)||0))+1;
  const entry={id:'local-'+number,number,kind:'transfer',direction:'own',shiftId:s.id,colleague:null,created:MS.demoNow().toISOString(),status:'Afventer godkendelse',reason:String(reason).trim()||(coverage?'Vagtdækning før fraværsanmodning.':'Ingen begrundelse angivet.'),local:true,coverage:coverage===true,managerDirect:true};
  MS.set('requestHistory',[...history,entry]);
  return entry;
 },
 shiftStatus(s,stage=Number(MS.get('stage',0))){
  if(MS.coveredShift(s.id))return 'Overdraget';
  if(s.id==='n27')return ['Planlagt','Planlagt','I gang','Rapport mangler','Rapport mangler','Rapport indsendt','Næste lokation','Forsinket','Gennemført'][stage]||'Planlagt';
  if(s.status==='Rapport mangler'&&MS.reportFor(s.id))return 'Rapport indsendt';
  return s.previous?'Vagt ændret':s.status||'Planlagt';
 },
 shiftRequest(s){
  const r=MS.pendingShift(s.id), legacy=MS.get('swapRequests',{})[s.id];
  if(!r&&!legacy)return null;
  const transfer=r?.kind==='transfer';
  return {request:r,filterValue:transfer?'Afventer godkendelse':'Afventer svar',label:transfer?'Vagtskift afventer':'Vagtbytte afventer'};
 },
 shiftStatusMark(s,compact=false,stage){
  return MS.statusMarkup(MS.shiftStatus(s,stage),'shift',compact);
 },
 shiftDetailStatus(s,stage){return '<div class="shift-detail-status">'+MS.shiftStatusMark(s,false,stage)+'</div>'},
 // Use item-specific icons, not the equipment-category icon, for actual items.
 // Optional per-location equipment arrays can override the shift default.
 equipmentFor(s,location=null){
  const fallback=Array.isArray(s.equipment)?s.equipment:[{icon:'key',label:'Nøgler og adgangskort'}];
  const items=location?(Array.isArray(location[3])?location[3]:fallback):s.multi?s.multi.flatMap(l=>Array.isArray(l[3])?l[3]:fallback):fallback;
  return [...new Map(items.filter(e=>e&&e.label).map(e=>[String(e.label),{icon:Object.hasOwn(paths,e.icon)?e.icon:'briefcase',label:String(e.label)}])).values()];
 },
 shiftLocationDetails(s){
  const locations=s.multi||[[s.location,s.start+' – '+s.end,s.uniform]];
  const fieldLabel=(ic,label)=>'<div class="shift-field-label">'+icon(ic)+'<span>'+MS.escape(label)+'</span></div>';
  const field=(ic,label,value)=>'<div class="shift-field">'+fieldLabel(ic,label)+'<div class="shift-field-value">'+MS.escape(value)+'</div></div>';
  return locations.map((loc,i)=>{
   const [name,time,uniform]=loc,equipment=MS.equipmentFor(s,loc);
   const itemList=equipment.length?equipment.map(item=>'<li class="shift-equipment-item">'+icon(item.icon)+'<span>'+MS.escape(item.label)+'</span></li>').join(''):'<li class="shift-equipment-empty">Intet særligt udstyr</li>';
   return '<details class="shift-location" '+(i===0?'open':'')+'><summary class="shift-location-summary">'+icon('pin')+'<span class="shift-location-name"><b>'+MS.escape(name)+'</b><small>'+MS.escape(time)+'</small></span>'+icon('down')+'</summary>'+
    '<div class="location-fields">'+field('clipboard','Opgave',s.task)+field('shirt','Uniform',uniform)+
    '<div class="shift-field shift-equipment">'+fieldLabel('briefcase','Udstyr')+'<ul class="shift-field-value shift-equipment-list">'+itemList+'</ul></div></div>'+
    '<details class="sub-detail"><summary>'+icon('file')+'<span>Vagtinstruktioner</span>'+icon('down')+'</summary><p>Udfør tilsyn og kontrollér adgangsforhold. Følg lokationens sikkerhedsinstruktioner.</p></details>'+
    '<details class="sub-detail"><summary>'+icon('message')+'<span>Bemærkninger</span>'+icon('down')+'</summary><p>Benyt hovedindgangen ved ankomst.</p></details></details>';
  }).join('');
 },

 reportFor(shiftId,location){
  const records=[...MS.get('reportRecords',[]),...(typeof reportSamples==='undefined'?[]:reportSamples)];
  return records.find(r=>r.shiftId===shiftId&&(!location||r.location===location));
 },
 recordReport(shiftId,location,text,started,submitted){
  const reports=MS.get('reportRecords',[]);
  const old=reports.find(r=>r.shiftId===shiftId&&r.location===location);
  const number=old?.number??Math.max(299,...reports.map(r=>Number(r.number)||0))+1;
  const entry={id:'local-report-'+number,number,shiftId,location,text:String(text).trim(),started,submitted,status:'Afventer godkendelse',local:true};
  MS.set('reportRecords',[...reports.filter(r=>r.id!==entry.id),entry]);return entry;
 },
 nav(active,compact){
  const entries=compact?[...navs.slice(0,4),['menu','Mere']]:navs;
  return entries.map(([i,n])=>{
   if(compact&&n==='Mere'){
    return '<details class="nav-more"><summary class="nav-item '+(active==='Fravær'?'is-active':'')+'">'+icon('menu')+' <span>Mere</span></summary><div class="nav-more-menu"><a class="nav-item '+(active==='Fravær'?'is-active':'')+'" href="../fravaer/'+MS.layout()+'.html" '+(active==='Fravær'?'aria-current="page"':'')+'>'+icon('calendar')+' <span>Fravær</span></a><button type="button" class="nav-item" disabled title="Ikke del af denne prototype">'+icon('wallet')+' <span>Lønsedler</span></button></div></details>';
   }
   const url=n==='Startside'?'../startside/':n==='Vagtplan'?'../vagtplan/':n==='Vagtbytte'?'../vagtbytte/':n==='Rapporter'?'../rapporter/':n==='Fravær'?'../fravaer/':null;
   const content=icon(i)+' <span>'+n+'</span>';
   return url?'<a class="nav-item '+(active===n?'is-active':'')+'" href="'+url+MS.layout()+'.html" '+(active===n?'aria-current="page"':'')+'>'+content+'</a>':'<button class="nav-item" type="button" disabled title="Ikke del af denne prototype">'+content+'</button>';
  }).join('');
 },
 header(active,compact){return '<header><div class="row"><span class="logo">'+icon('layers')+'</span><span class="brand grow">myshift.</span>'+MS.notificationMarkup()+'<span class="avatar">EA</span></div>'+(compact?'':'<nav aria-label="Hovedmenu">'+MS.nav(active,false)+'</nav>')+'</header>'},
 footer(active){return '<footer aria-label="Hovedmenu">'+MS.nav(active,true)+'</footer>'}
};

/* One data-derived notification menu across every employee page. */
MS.escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Consistent semantic status symbols throughout the employee interface.
MS.statusSpec=value=>{
 if(String(value).startsWith('Afventer'))return ['clock','warn','pending'];
 if(String(value).startsWith('Løst'))return ['check','muted','resolved'];
 return ({
 'Planlagt':['clock','blue','neutral'],'Gennemført':['check','done','approved'],
 'Godkendt':['check','done','approved'],'Accepteret':['check','done','approved'],
 'Rapport mangler':['pen','warn','pending'],'I gang':['clock','done','approved'],
 'Vagt ændret':['refresh','blue','neutral'],'Rapport indsendt':['check','done','approved'],
 'Næste lokation':['pin','blue','neutral'],'Forsinket':['alert','danger','rejected'],
 'Afvist':['x','danger','rejected'],'Annulleret':['ban','muted','neutral'],
 'Udløbet':['clock','muted','neutral'],'Overdraget':['check','muted','neutral']
 })[value]||['clock','muted','neutral'];
};
MS.statusMarkup=(value,variant='request',compact=false)=>{
 const [symbol,tone,requestClass]=MS.statusSpec(value),label=MS.escape(value);
 return '<span class="'+(variant==='shift'?'shift-status '+tone:'request-status '+requestClass)+'" title="'+label+'"'+(compact?' aria-label="'+label+'"':'')+'>'+icon(symbol)+(compact?'':'<span>'+label+'</span>')+'</span>';
};
MS.empty=(symbol,title,description,filtered=false,extraClass='')=>
 '<div class="ms-empty '+extraClass+'">'+icon(symbol)+'<b>'+MS.escape(filtered?'Ingen resultater':title)+'</b><small>'+MS.escape(filtered?'Ingen resultater matcher dine filtre.':description)+'</small>'+(filtered?'<button class="link" data-action="clear">Nulstil filtre</button>':'')+'</div>';
MS.notice=({tone='info',symbol='alert',title,description='',actionLabel='',action='',shiftId=''})=>
 '<section class="card ms-notice '+tone+'" role="status"><span class="ms-notice-symbol">'+icon(symbol)+'</span><div class="ms-notice-copy"><b>'+MS.escape(title)+'</b>'+(description?'<small>'+MS.escape(description)+'</small>':'')+'</div>'+(actionLabel?'<button class="link ms-notice-action" '+(shiftId?'data-shift="'+MS.escape(shiftId)+'"':'data-action="'+MS.escape(action)+'"')+'>'+MS.escape(actionLabel)+' '+icon('arrow')+'</button>':'')+'</section>';
// Preserve keyboard position when a filter, tab or pagination button rerenders.
MS.renderApp=(app,html)=>{
 const focused=document.activeElement;
 let selector=null;
 if(focused&&app.contains?.(focused)){
  if(focused.id)selector='#'+CSS.escape(focused.id);
  else for(const attr of ['data-view','data-expand','data-detail','data-shift','data-swap','data-location','data-action','onclick','href']){
   const value=focused.getAttribute?.(attr);
   if(value){selector='['+attr+'="'+CSS.escape(value)+'"]';break}
  }
 }
 app.innerHTML=html;
 if(selector)app.querySelector(selector)?.focus({preventScroll:true});
};
MS.formatDate=value=>new Intl.DateTimeFormat('da-DK',{day:'numeric',month:'short',year:'numeric'}).format(new Date(typeof value==='string'&&value.length===10?value+'T00:00:00':value));
MS.formatTime=value=>new Intl.DateTimeFormat('da-DK',{hour:'2-digit',minute:'2-digit'}).format(new Date(value));
MS.notificationDate=MS.formatDate;
MS.notifications=function(){
 const records=typeof shifts==='undefined'?[]:shifts;
 const notifications=[];
 for(const s of records){
  if(MS.coveredShift(s.id))continue;
  if(s.previous)notifications.push({id:'change-'+s.id,tone:'info',icon:'refresh',title:'Din vagt er ændret',description:MS.notificationDate(s.day)+' · '+s.location,route:'shift',shiftId:s.id,read:MS.get('readChanges',[]).includes(s.id)});
  const missing=s.status==='Rapport mangler'||s.id==='n27'&&[3,4].includes(Number(MS.get('stage',0)));
  if(missing&&!MS.reportFor(s.id))notifications.push({id:'report-'+s.id,tone:'warning',icon:'file',title:'Du mangler at skrive en rapport',description:MS.notificationDate(s.day)+' · '+s.location,route:'shift',shiftId:s.id});
 }
 for(const r of MS.get('requestHistory',[])){
  if(!['Godkendt','Afvist'].includes(r.status))continue;
  const type=r.kind==='transfer'?'vagtskift':'vagtbytte',shift=records.find(s=>s.id===r.shiftId);
  notifications.push({id:'request-'+r.id+'-'+r.status,tone:r.status==='Godkendt'?'success':'danger',icon:r.status==='Godkendt'?'check':'x',title:'Dit '+type+' er '+r.status.toLowerCase(),description:shift?MS.notificationDate(shift.day)+' · '+shift.location:'Anmodning #'+r.number,route:'request',requestId:r.id,kind:r.kind});
 }
 for(const r of MS.get('absenceRecords',[])){
  if(!['Godkendt','Afvist'].includes(r.status))continue;
  notifications.push({id:'absence-'+r.id+'-'+r.status,tone:r.status==='Godkendt'?'success':'danger',icon:r.status==='Godkendt'?'check':'x',title:'Din fraværsanmodning er '+r.status.toLowerCase(),description:r.type+' · '+MS.notificationDate(r.from),route:'absence',requestId:r.id});
 }
 const seen=MS.get('notificationRead',[]);
 return notifications.map(n=>({...n,read:!!n.read||seen.includes(n.id)}));
};
MS.notificationMarkup=function(open=false){
 const notifications=MS.notifications(),count=notifications.filter(n=>!n.read).length;
 return '<details class="notifications-menu" '+(open?'open':'')+'><summary class="notification-toggle" aria-label="Notifikationer'+(count?', '+count+' ulæste':'')+'">'+icon('bell')+(count?'<span class="notification-count">'+count+'</span>':'')+'</summary><section class="notification-panel" aria-label="Notifikationer"><div class="notification-heading"><h2>Notifikationer</h2>'+(count?'<button class="link notification-mark-all" data-notification-read-all>Markér alle som læst</button>':'')+'</div>'+
 (notifications.length?'<div class="notification-items">'+notifications.map(n=>'<button type="button" class="notification-item '+(n.read?'':'unread')+'" data-notification="'+MS.escape(n.id)+'"><span class="notification-symbol '+n.tone+'">'+icon(n.icon)+'</span><span class="notification-copy"><b>'+MS.escape(n.title)+'</b><small>'+MS.escape(n.description)+'</small></span>'+(n.read?'':'<i class="notification-dot" aria-label="Ulæst"></i>')+icon('right')+'</button>').join('')+'</div>':MS.empty('bell','Ingen notifikationer','Du er opdateret.'))+'</section></details>';
};
MS.openNotification=function(id){
 const n=MS.notifications().find(item=>item.id===id);if(!n)return;
 MS.set('notificationRead',[...new Set([...MS.get('notificationRead',[]),id])]);
 if(n.route==='shift'){MS.set('calendarReportRoute',{shiftId:n.shiftId});MS.go('vagtplan')}
 else if(n.route==='request'){MS.set('requestDetailRoute',{id:n.requestId,kind:n.kind});MS.go('vagtbytte')}
 else if(n.route==='absence'){MS.set('absenceDetailRoute',n.requestId);MS.go('fravaer')}
};
document.addEventListener('click',e=>{
 const target=e.target.closest?.('[data-notification]');
 if(target){e.preventDefault();MS.openNotification(target.dataset.notification);return}
 const all=e.target.closest?.('[data-notification-read-all]');
 if(all){MS.set('notificationRead',[...new Set([...MS.get('notificationRead',[]),...MS.notifications().map(n=>n.id)])]);const menu=all.closest('.notifications-menu');if(menu){menu.outerHTML=MS.notificationMarkup(true);document.querySelector('.notifications-menu summary')?.focus()}return}
 const menu=document.querySelector('.notifications-menu[open]');if(menu&&!e.target.closest?.('.notifications-menu'))menu.open=false;
 const more=document.querySelector('.nav-more[open]');if(more&&!e.target.closest?.('.nav-more'))more.open=false;
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){for(const menu of document.querySelectorAll('.notifications-menu[open],.nav-more[open]')){menu.open=false;menu.querySelector('summary')?.focus()}}});
