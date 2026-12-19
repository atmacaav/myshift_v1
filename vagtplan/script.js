/* Vagtplan – calendar and detail views share the same shift records. */
const $ = selector => document.querySelector(selector);
const stages = ['Kommende vagt','Under 24 timer','Aktiv vagt','Rapport mangler','Skriv rapport','Rapport indsendt','Næste lokation','Forsinket','Afsluttet'];
const people = MS.swap.people;
const fmt = (date,opts) => new Intl.DateTimeFormat('da-DK',opts).format(date);
const date = iso => new Date(iso+'T00:00:00');
const key = d => [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const plus = (d,n) => new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const monday = d => plus(d,-((d.getDay()+6)%7));
const first = d => new Date(d.getFullYear(),d.getMonth(),1);
const monthEnd = d => new Date(d.getFullYear(),d.getMonth()+1,0);
const short = d => fmt(date(d),{day:'numeric',month:'short'});
const long = d => fmt(date(d),{day:'numeric',month:'long'});
const endDay = s => s.endDay||s.day;
const startAt = s => new Date(s.day+'T'+s.start+':00');
const finishAt = s => new Date(endDay(s)+'T'+s.end+':00');
const hours = s => (finishAt(s)-startAt(s))/3600000;
const placeName = s => s.multi ? s.multi.length+' lokationer' : s.location;
const color = s => places[s.location][0];
const tint = s => places[s.location][1];
const typeIcon = s => ({Dagvagt:'sun',Aftenvagt:'sunset',Nattevagt:'moon'}[s.type]);
const labelDate = s => s.endDay ? short(s.day)+' – '+short(s.endDay) : long(s.day);
const esc = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let stage = Number(MS.get('stage',0));
if(!Number.isInteger(stage)||stage<0||stage>8) stage=0;
let day = date(stage===0?'2026-11-26':'2026-11-27');
let view = MS.get('calendarView','Måned');
if(!['Måned','Uge','Liste'].includes(view))view='Måned';
let locationFilter='all', statusFilter='all', filtersOpen=false;
const reportRoute=MS.get('calendarReportRoute',null);
if(reportRoute){MS.set('calendarReportRoute',null);if(reportRoute.missing){statusFilter='Rapport mangler';filtersOpen=true;view='Liste';}if(reportRoute.shiftId){const routeShift=shifts.find(s=>s.id===reportRoute.shiftId);if(routeShift)day=date(routeShift.day);}}
const absenceRoute=MS.get('absenceCoverageRoute',null);
if(absenceRoute){MS.set('absenceCoverageRoute',null);const routeShift=shifts.find(s=>s.id===absenceRoute.shiftId);if(routeShift){day=date(routeShift.day);view='Liste';}}
let reportDraft='',reportStarted='';
let requests=MS.get('swapRequests',{}), readChanges=MS.get('readChanges',[]);
let activeShift=null, mode='details', selectedPerson='', searchQuery='', returnFocus=null;
let mobile=MS.layout()==='mobile'||innerWidth<768;
const demoToday=()=>stage===0?'2026-11-26':'2026-11-27';
function demoNow(){return MS.demoNow()}
function status(s){return MS.shiftStatus(s,stage)}
function eligible(s){return !MS.coveredShift(s.id)&&!requests[s.id]&&!MS.pendingShift(s.id)&&startAt(s)-demoNow()>=24*3600000}
function absenceCoverage(s){return absenceRoute?.shiftId===s?.id}
function swapName(s){return absenceCoverage(s)&&s.multi?'Vagtskift':'Vagtbytte'}
function statusMark(s,compact=false){return MS.shiftStatusMark(s,compact,stage)}
function periodRange(){
 return view==='Uge'?[monday(day),plus(monday(day),6)]:[first(day),monthEnd(day)];
}
function inRange(s,a,b){return s.day<=key(b)&&endDay(s)>=key(a)}
function filtered(s){
 return (locationFilter==='all'||(locationFilter==='multi'?Boolean(s.multi):s.location===locationFilter||s.multi?.some(l=>l[0]===locationFilter)))&&(statusFilter==='all'||status(s)===statusFilter||MS.shiftRequest(s)?.filterValue===statusFilter);
}
function periodShifts(){const [a,b]=periodRange();return shifts.filter(s=>!MS.coveredShift(s.id)&&inRange(s,a,b)&&filtered(s))}
function timeLine(s){return s.endDay?'<span class="shift-time overnight"><span>'+s.start+'</span><i></i><span>'+s.end+'</span></span>':'<span class="shift-time">'+s.start+' – '+s.end+'</span>'}
function eventIcon(name,label){
 return '<span class="event-icon" title="'+esc(label)+'" aria-label="'+esc(label)+'">'+icon(name)+'</span>';
}
function eventCard(s,week=false,style='',continuation=false){
 const label='<span class="event-label">'+(continuation?'↪ ':'')+esc(placeName(s))+'</span>';
 const type=eventIcon(typeIcon(s),s.type);
 const equipmentItems=MS.equipmentFor(s);
 const equipment=(week?eventIcon('shirt','Uniform')+equipmentItems.map(item=>eventIcon(item.icon,item.label)).join(''):'')+(s.car?eventIcon('car','Firmabil'):'');
 const pending=MS.shiftRequest(s);
 const requestMark=pending?'<span class="pending-indicator" title="'+esc(pending.label)+'" aria-label="'+esc(pending.label)+'">'+icon('swap')+'</span>':'';
 const body=week?
  '<span class="week-status">'+statusMark(s)+(pending?'<small class="calendar-pending">'+esc(pending.label)+'</small>':'')+'</span>'+label+timeLine(s)+
  '<span class="week-duration">'+hours(s)+' timer</span><span class="week-type">'+type+'<span>'+esc(s.type)+'</span></span><span class="event-icons week-equipment">'+equipment+'</span>':
  '<span class="event-head">'+label+'<span class="month-status">'+statusMark(s,true)+requestMark+'</span></span>'+timeLine(s)+'<span class="event-icons">'+type+equipment+'</span>';
 const accessible=[placeName(s),labelDate(s),s.start+' til '+s.end,status(s),...(pending?[pending.label]:[]),s.type,...(week?['Uniform',...equipmentItems.map(item=>item.label)]:[]),...(s.car?['Firmabil']:[])].join(', ');
 return '<button class="calendar-event '+(week?'week-event ':'month-event ')+(s.endDay?'multi-day ':'')+(s.multi?'multi-location':'')+'" style="--loc:'+color(s)+';--tint:'+tint(s)+';'+style+'" data-shift="'+s.id+'" aria-label="'+esc(accessible)+'">'+body+'</button>';
}
function weekRow(a,items,large=false){
 const b=plus(a,6);
 const relevant=items.filter(s=>inRange(s,a,b));
 const lanes=[];
 const events=relevant.map(s=>{
  const c=Math.max(0,Math.round((date(s.day)-a)/86400000));
  const e=Math.min(6,Math.round((date(endDay(s))-a)/86400000));
  let lane=lanes.findIndex(last=>last<c);
  if(lane<0){lane=lanes.length;lanes.push(e)}else lanes[lane]=e;
  return eventCard(s,large,'grid-column:'+(c+1)+'/span '+(e-c+1)+';grid-row:'+(lane+2),s.day<key(a));
 }).join('');
 const rows=Math.max(1,lanes.length);
 return '<div class="calendar-week '+(large?'week-large':'')+'" style="--lanes:'+rows+'">'+
  Array.from({length:7},(_,i)=>{
   const d=plus(a,i),today=key(d)===demoToday(),outside=view==='Måned'&&d.getMonth()!==day.getMonth();
   return '<div class="day-cell '+(today?'today-cell':'')+' '+(outside?'outside':'')+'" style="grid-column:'+(i+1)+';grid-row:1/span '+(rows+1)+'"><span class="day-number">'+d.getDate()+'</span></div>';
  }).join('')+events+'</div>';
}
function listCard(s){
 const dayNumber=d=>String(date(d).getDate()).padStart(2,'0');
 const range=s.endDay?dayNumber(s.day)+'–'+dayNumber(s.endDay):dayNumber(s.day);
 const weekday=fmt(date(s.day),{weekday:'short'})+(s.endDay?'–'+fmt(date(s.endDay),{weekday:'short'}):'');
 const stripe=s.multi?' style="background:linear-gradient(to bottom,'+s.multi.map((l,i)=>places[l[0]][0]+' '+i*100/s.multi.length+'%, '+places[l[0]][0]+' '+(i+1)*100/s.multi.length+'%').join(',')+')"':'';
 return '<article class="shift-list-card '+(s.day===demoToday()?'list-today':'')+'" style="--loc:'+color(s)+';--tint:'+tint(s)+'">'+
  '<div class="list-date"><strong class="list-date-number'+(s.endDay?' date-range':'')+'">'+range+'</strong><small>'+weekday+'</small>'+(s.day===demoToday()?'<small class="blue">I dag</small>':'')+'</div>'+
  '<i class="location-stripe"'+stripe+' aria-hidden="true"></i>'+
  '<div class="list-body">'+
   '<div class="list-head"><div class="list-context"><span class="list-type">'+icon(typeIcon(s))+' <span>'+esc(s.type)+'</span></span><span class="list-task">'+esc(s.task)+'</span></div><div class="list-status">'+statusMark(s)+(MS.shiftRequest(s)?'<small class="calendar-pending">'+esc(MS.shiftRequest(s).label)+'</small>':'')+'</div></div>'+
   '<div class="list-main"><b class="list-name">'+esc(placeName(s))+'</b><div class="list-time-group">'+timeLine(s)+'<small class="list-hours">'+hours(s)+' timer</small></div></div>'+
   '<div class="list-footer"><div class="list-equipment"><span class="list-meta">'+icon('shirt')+' <span>'+esc(s.uniform)+'</span></span>'+MS.equipmentFor(s).map(item=>'<span class="list-meta">'+icon(item.icon)+' <span>'+esc(item.label)+'</span></span>').join('')+(s.car?'<span class="list-meta">'+icon('car')+' <span>Firmabil</span></span>':'')+'</div>'+
   '<div class="list-actions">'+(eligible(s)?'<button class="outline swap-btn" data-swap="'+s.id+'">'+icon('swap')+' Vagtbytte</button>':'')+'<button class="arrow-btn list-detail-btn" data-shift="'+s.id+'" aria-label="Se vagtdetaljer for '+esc(placeName(s))+'">'+icon('right')+'</button></div></div>'+
  '</div></article>';
}
function weekNo(d){const t=plus(monday(d),3);const y=new Date(t.getFullYear(),0,1);return Math.ceil(((t-y)/86400000+1)/7)}
function listView(items,group=true){
 if(!items.length)return MS.empty('calendar','Ingen vagter','Der er ingen vagter i den valgte periode.',locationFilter!=='all'||statusFilter!=='all');
 let last='';
 return items.map(s=>{
  const w=weekNo(date(s.day));
  const heading=group&&w!==last?'<div class="week-group">Uge '+w+'</div>':'';
  last=w;return heading+listCard(s);
 }).join('');
}
function mobileWeekCards(items){
 if(!items.length)return listView(items,false);
 return '<div class="mobile-week-list">'+items.map(s=>
  '<div class="mobile-week-item"><div class="mobile-week-date">'+esc(fmt(date(s.day),{weekday:'long',day:'numeric',month:'short'}))+
  (s.endDay?' – '+esc(fmt(date(s.endDay),{weekday:'long',day:'numeric',month:'short'})):'')+'</div>'+eventCard(s,true)+'</div>'
 ).join('')+'</div>';
}
function calendar(){
 const items=periodShifts();
 if(view==='Liste')return listView(items);
 const weekdays='<div class="calendar-weekdays">'+['Man','Tir','Ons','Tor','Fre','Lør','Søn'].map(n=>'<span>'+n+'</span>').join('')+'</div>';
 if(view==='Uge'&&mobile)return weekdays+weekRow(monday(day),items)+mobileWeekCards(items);
 if(view==='Uge')return weekdays+weekRow(monday(day),items,true)+(items.length?'':listView(items));
 let a=monday(first(day)),b=monthEnd(day),html=weekdays;
 while(a<=b){html+=weekRow(a,items);a=plus(a,7)}
 return html+(items.length?'':listView(items));
}
function periodTitle(){
 if(view==='Uge'){const [a,b]=periodRange();return short(key(a))+' – '+short(key(b))+' '+b.getFullYear()}
 const t=fmt(day,{month:'long',year:'numeric'});return t[0].toUpperCase()+t.slice(1);
}
function changePeriod(n){
 day=view==='Uge'?plus(day,n*7):new Date(day.getFullYear(),day.getMonth()+n,1);
 render();
}
function calendarLegend(){
 const equipment=[...new Map(shifts.flatMap(s=>MS.equipmentFor(s)).map(item=>[item.label,item])).values()];
 return [['sun','Dagvagt'],['sunset','Aftenvagt'],['moon','Nattevagt'],['shirt','Uniform'],...equipment.map(item=>[item.icon,item.label]),['car','Firmabil']]
  .map(([i,n])=>'<span>'+icon(i)+' '+esc(n)+'</span>').join('');
}
function render(){
 const app=$('#app');app.className=mobile?'mobile':'';
 $('#state').value=String(stage);
 const items=periodShifts(), unread=shifts.filter(s=>!MS.coveredShift(s.id)&&s.previous&&!readChanges.includes(s.id)&&s.day.slice(0,7)===key(day).slice(0,7));
 const notice=unread[0];
 MS.renderApp(app,MS.header('Vagtplan',mobile)+'<div class="content vagtplan-content">'+
  '<div class="row between page-title"><h1>Vagtplan</h1>'+MS.filterButton(filtersOpen,locationFilter!=='all'||statusFilter!=='all','filter-btn')+'</div>'+
  (notice?MS.notice({symbol:'refresh',title:unread.length+' vagt'+(unread.length===1?' er blevet ændret':'er er blevet ændret'),description:long(notice.day)+' · '+notice.location,actionLabel:'Se ændring',shiftId:notice.id}):'')+
  (filtersOpen?'<section class="card filters"><label>Lokation<select id="location-filter"><option value="all">Alle lokationer</option>'+['multi',...Object.keys(places)].map(n=>'<option value="'+n+'" '+(locationFilter===n?'selected':'')+'>'+(n==='multi'?'Flere lokationer':n)+'</option>').join('')+'</select></label><label>Status<select id="status-filter"><option value="all">Alle statusser</option>'+['Planlagt','Gennemført','Rapport mangler','I gang','Vagt ændret','Afventer svar','Afventer godkendelse','Rapport indsendt','Næste lokation','Forsinket'].map(n=>'<option '+(statusFilter===n?'selected':'')+'>'+n+'</option>').join('')+'</select></label><button class="link" data-action="clear">Nulstil filtre</button></section>':'')+
  '<section class="card calendar-card"><div class="calendar-toolbar"><div class="period-control"><button class="arrow-btn" data-action="prev" aria-label="Forrige periode">'+icon('left')+'</button><h2>'+periodTitle()+'</h2><button class="arrow-btn" data-action="next" aria-label="Næste periode">'+icon('right')+'</button><button class="outline today-btn" data-action="today">I dag</button></div><div class="view-tabs" aria-label="Kalendervisning">'+['Måned','Uge','Liste'].map(v=>'<button data-view="'+v+'" class="'+(view===v?'selected':'')+'" aria-pressed="'+(view===v)+'">'+v+'</button>').join('')+'</div></div>'+
  '<div class="calendar-summary"><span><b>'+items.length+'</b> vagter</span><span class="summary-divider"></span><span><b>'+items.reduce((sum,s)=>sum+hours(s),0)+'</b> planlagte timer</span></div>'+
  '<div class="location-legend" aria-label="Lokationsfilter">'+Object.keys(places).filter(n=>!n.startsWith('Lokation ')).map(n=>'<button data-location="'+n+'" aria-pressed="'+(locationFilter===n)+'" class="'+(locationFilter!=='all'&&locationFilter!==n?'dim':'')+'"><i style="background:'+places[n][0]+'"></i>'+n+'</button>').join('')+'<button data-location="multi" aria-pressed="'+(locationFilter==='multi')+'" class="'+(locationFilter!=='all'&&locationFilter!=='multi'?'dim':'')+'"><i class="multi-dot"></i>Flere lokationer</button></div>'+
  '<div id="calendar-content">'+calendar()+'</div><div class="calendar-legend">'+calendarLegend()+'</div></section></div>'+
  (mobile?MS.footer('Vagtplan'):''));
}
function shiftSummary(s){return MS.swap.summary(s)}
function deadline(s){return MS.swap.deadline(s)}
function locationDetails(s){return MS.shiftLocationDetails(s)}
function reportLink(s){
 const record=MS.reportFor(s.id);
 if(status(s)==='Rapport mangler')return '<button class="primary wide" data-modal-action="write-report">'+icon('pen')+' Skriv rapport</button>';
 if(record)return '<button class="outline wide" data-modal-action="read-report">'+icon('file')+' Se rapport</button>';
 return '';
}
function detailBody(s){return MS.shiftDetailStatus(s,stage)+shiftSummary(s)+
 (s.previous?'<div class="change-panel"><div class="row"><span class="notice-symbol">'+icon('refresh')+'</span><b>Din vagt er ændret</b></div><div class="changed-times"><div><small>Tidligere tidspunkt</small><del>'+s.previous+'</del></div>'+icon('arrow')+'<div><small>Nyt tidspunkt</small><b>'+s.start+' – '+s.end+'</b></div></div></div>':'')+
 '<h3 class="row shift-detail-heading">'+icon('pin')+' Vagtopgave</h3>'+locationDetails(s)+reportLink(s)+
 (eligible(s)?'<button class="primary wide" data-modal-action="swap">'+icon('swap')+' '+swapName(s)+'</button>'+deadline(s):MS.shiftRequest(s)?'<div class="inset pending-note">'+icon('clock')+' '+esc(MS.shiftRequest(s).label)+'. Du har fortsat vagten, indtil anmodningen er godkendt.'+(MS.pendingShift(s.id)?'<button class="link" data-modal-action="coverage-request">Se anmodning '+icon('arrow')+'</button>':'')+'</div>':startAt(s)>demoNow()&&!MS.coveredShift(s.id)?'<div class="inset">'+icon('clock')+' Fristen for vagtbytte er overskredet.</div>':'')+
 '<button class="outline wide" data-modal-action="close">Luk</button>'}
function swapBody(s){return MS.swap.picker(s,{name:swapName(s),coverage:absenceCoverage(s),query:searchQuery})}
function drawPeople(){MS.swap.draw(selectedPerson,searchQuery)}
function reportBody(s){return shiftSummary(s)+'<small>Indsend en rapport for den afsluttede vagt.</small><label for="calendar-report">Rapport *</label><textarea id="calendar-report" placeholder="Beskriv vagtens forløb, observationer og eventuelle hændelser..." rows="5">'+esc(reportDraft)+'</textarea><button class="primary wide" data-modal-action="submit-report" '+(reportDraft.trim()?'':'disabled')+'>'+icon('send')+' Indsend rapport</button><button class="outline wide" data-modal-action="back">Annuller</button>'}
function modalRender(){
 const s=activeShift;
 $('#modal-content').innerHTML='<div class="row between modal-heading"><h2 id="modal-title">'+(mode==='details'?'Vagtdetaljer':mode==='report-write'?'Skriv rapport':mode==='report-success'?'Rapport':swapName(s))+'</h2><button class="close-btn" data-modal-action="close" aria-label="Luk">'+icon('x')+'</button></div><hr>'+
 (mode==='details'?detailBody(s):mode==='swap'?swapBody(s):mode==='report-write'?reportBody(s):mode==='report-success'?'<div class="success-result"><div class="bigcheck">'+icon('check')+'</div><h2>Rapport indsendt</h2><p>Din rapport er nu tilgængelig under Mine rapporter.</p><span class="shift-status warn">'+icon('clock')+' Afventer godkendelse</span></div><button class="primary wide" data-modal-action="read-report">Se rapport</button><button class="outline wide" data-modal-action="close">Luk</button>':'<div class="success-result"><div class="bigcheck">'+icon('check')+'</div><h2>Anmodning sendt</h2><p>Din anmodning om '+swapName(s).toLowerCase()+' er sendt til '+esc(requests[s.id])+'.</p><span class="shift-status warn">'+icon('clock')+' Afventer svar</span></div>'+(absenceCoverage(s)?'<button class="primary wide" data-modal-action="coverage-request">Se anmodning</button><button class="outline wide" data-modal-action="absence-return">Tilbage til Mit fravær</button>':'<button class="primary wide" data-modal-action="close">Luk</button>'));
 if(mode==='swap')drawPeople();
}
function openShift(id,swap=false){
 activeShift=shifts.find(s=>s.id===id);if(!activeShift)return;
 returnFocus=document.activeElement;mode=swap&&eligible(activeShift)?'swap':'details';selectedPerson='';searchQuery='';
 if(activeShift.previous&&!readChanges.includes(id)){readChanges.push(id);MS.set('readChanges',readChanges)}
 modalRender();$('#modal').showModal();document.body.classList.add('modal-open');
}
function closeModal(){$('#modal').close()}
$('#modal').addEventListener('close',()=>{document.body.classList.remove('modal-open');render();if(returnFocus?.dataset?.shift){const b=document.querySelector('[data-shift="'+returnFocus.dataset.shift+'"]');b?.focus()}else returnFocus?.focus()});
$('#modal').addEventListener('click',e=>{
 if(e.target===$('#modal')){closeModal();return}
 const a=e.target.closest('[data-modal-action]')?.dataset.modalAction;
 if(a==='close')closeModal();
 if(a==='swap'&&eligible(activeShift)){mode='swap';selectedPerson='';searchQuery='';modalRender();$('#colleague-search').focus()}
 if(a==='back'){mode='details';modalRender()}
 if(a==='write-report'&&status(activeShift)==='Rapport mangler'){
  if(activeShift.id==='n27'){MS.set('stage',4);MS.go('startside');return}
  const saved=MS.get('calendarReportDrafts',{})[activeShift.id];reportDraft=saved?.text||'';reportStarted=saved?.started||demoNow().toISOString();mode='report-write';modalRender();$('#calendar-report').focus()
 }
 if(a==='submit-report'&&mode==='report-write'&&reportDraft.trim()){
  MS.recordReport(activeShift.id,activeShift.location,reportDraft,reportStarted,demoNow().toISOString());
  const drafts=MS.get('calendarReportDrafts',{});delete drafts[activeShift.id];MS.set('calendarReportDrafts',drafts);
  mode='report-success';modalRender();render()
 }
 if(a==='read-report'){
  const record=MS.reportFor(activeShift.id);
  if(record){MS.set('reportDetailRoute',record.id);MS.go('rapporter')}
 }
 if(a==='absence-return'){MS.go('fravaer');return}
 if(a==='coverage-request'){
  const r=MS.pendingShift(activeShift.id);if(r){MS.set('requestDetailRoute',{id:r.id,kind:r.kind});MS.go('vagtbytte')}return
 }
 if(a==='send'&&selectedPerson&&people.includes(selectedPerson)&&eligible(activeShift)){
  const r=MS.swap.submit(activeShift,selectedPerson,demoNow().toISOString(),{coverage:absenceCoverage(activeShift),kind:swapName(activeShift)==='Vagtskift'?'transfer':'swap'});if(r){requests=MS.get('swapRequests',{});mode='success';modalRender();render();}else{$('#swap-error').textContent='Anmodningen kunne ikke gemmes. Prøv igen.'}
 }
});
$('#modal').addEventListener('input',e=>{if(e.target.id==='colleague-search'){searchQuery=e.target.value;drawPeople()}if(e.target.id==='calendar-report'){reportDraft=e.target.value;MS.set('calendarReportDrafts',{...MS.get('calendarReportDrafts',{}),[activeShift.id]:{text:reportDraft,started:reportStarted}});$('[data-modal-action="submit-report"]').disabled=!reportDraft.trim()}});
$('#modal').addEventListener('change',e=>{if(e.target.name==='person'){selectedPerson=e.target.value;drawPeople()}});
$('#app').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.shift){openShift(b.dataset.shift);return}
 if(b.dataset.swap){openShift(b.dataset.swap,true);return}
 if(b.dataset.view){view=b.dataset.view;MS.set('calendarView',view);render();return}
 if(b.dataset.location){locationFilter=locationFilter===b.dataset.location?'all':b.dataset.location;render();return}
 switch(b.dataset.action){
  case 'filter':filtersOpen=!filtersOpen;render();break;
  case 'clear':locationFilter='all';statusFilter='all';render();break;
  case 'prev':changePeriod(-1);break;
  case 'next':changePeriod(1);break;
  case 'today':day=date(demoToday());render();break;
 }
});
$('#app').addEventListener('change',e=>{if(e.target.id==='location-filter'){locationFilter=e.target.value;render()}if(e.target.id==='status-filter'){statusFilter=e.target.value;render()}});
$('#state').innerHTML=stages.map((s,i)=>'<option value="'+i+'">'+(i+1)+'. '+s+'</option>').join('');
$('#state').addEventListener('change',e=>{stage=Number(e.target.value);MS.set('stage',stage);day=date(demoToday());render()});
matchMedia('(max-width:767px)').addEventListener('change',e=>{mobile=MS.layout()==='mobile'||e.matches;render()});
render();
if(absenceRoute?.shiftId&&shifts.some(s=>s.id===absenceRoute.shiftId&&s.multi)){MS.set('requestKind','transfer');MS.set('transferCoverageRoute',{shiftId:absenceRoute.shiftId});MS.go('vagtbytte');}
else if(absenceRoute?.shiftId&&shifts.some(s=>s.id===absenceRoute.shiftId))openShift(absenceRoute.shiftId,true);
else if(reportRoute?.shiftId&&shifts.some(s=>s.id===reportRoute.shiftId))openShift(reportRoute.shiftId);
