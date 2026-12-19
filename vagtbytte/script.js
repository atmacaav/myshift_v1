/* Vagtbytte and Vagtskift: one shared request list and detail view. */
const $ = selector => document.querySelector(selector);
const esc = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = (d,options) => new Intl.DateTimeFormat('da-DK',options).format(d);
const date = value => new Date(value+'T00:00:00');
const shortDate = MS.formatDate;
const timeOf = MS.formatTime;
const createdDate = MS.formatDate;
const longDate = value => fmt(date(value),{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const dateRange = s => s.endDay ? shortDate(s.day)+' – '+shortDate(s.endDay) : shortDate(s.day);
const name = s => s.multi ? s.multi.length+' lokationer' : s.location;
const shiftById = id => shifts.find(s=>s.id===id);
const me = 'Emil Andersen';
const recentLimit = 3;
let kind = MS.get('requestKind','swap') === 'transfer' ? 'transfer' : 'swap';
const requestRoute=MS.get('requestDetailRoute',null);if(requestRoute){MS.set('requestDetailRoute',null);kind=requestRoute.kind==='transfer'?'transfer':'swap';MS.set('requestKind',kind);}
const transferRoute=MS.get('transferCoverageRoute',null);
if(transferRoute){MS.set('transferCoverageRoute',null);kind='transfer';MS.set('requestKind',kind);}
let transferSelection='',transferCoverageId=null,createdTransferId=null;
let detailId = requestRoute?.id||null, filtersOpen = false, expanded = {own:false,received:false};
let filters = {status:'all',from:'',to:'',query:''};
let mobile = MS.layout()==='mobile'||innerWidth<768;
let modalMode = '', priorFocus = null;
const samples = [];
function request(number,kind,direction,shift,status,created,colleague,options={}){
 samples.push({id:'sample-'+number,number,kind,direction,shiftId:typeof shift==='string'?shift:undefined,shift:typeof shift==='object'?shift:undefined,status,created,colleague,reason:'Private forhold.',...options});
}
const d = (day,start,end,location='Østerbro Gård',task='Tilsyn',uniform='Vinteruniform',options={}) =>
 mk('received-'+day+'-'+start,location,day,start,end,options.type||'Dagvagt',task,uniform,options);
// The employee's own requests reference the same demo shifts as Vagtplan.
request(25,'swap','own','d09','Afventer kollega','2026-11-25T13:49:00','Camilla Nielsen',{reason:'Familie/private forhold: Har en familieaftale.',expires:'2026-12-02T13:49:00'});
request(24,'swap','own','d10','Afventer godkendelse','2026-11-24T11:24:00','Anders Jensen',{reason:'Privat aftale.',responseAt:'2026-11-24T16:20:00'});
request(23,'swap','own','d05','Godkendt','2026-11-23T09:10:00','Martin Pedersen',{responseAt:'2026-11-23T11:15:00',closedAt:'2026-11-24T08:30:00'});
request(22,'swap','own','n24','Afvist','2026-11-18T12:20:00','Emma Larsen',{responseAt:'2026-11-18T17:10:00'});
request(21,'swap','own','n21','Udløbet','2026-11-12T10:35:00','Daniel Hansen',{expires:'2026-11-19T10:35:00'});
request(20,'swap','own','n16','Annulleret','2026-11-09T08:40:00','Anders Jensen',{closedAt:'2026-11-10T12:00:00'});
request(19,'swap','own','n13','Løst – beholder vagten','2026-11-05T13:00:00','Camilla Nielsen',{closedAt:'2026-11-07T10:00:00'});
// Received requests represent colleagues' shifts, not extra shifts in the employee's calendar.
request(18,'swap','received',d('2026-12-01','08:00','16:00','LSS'),'Godkendt','2026-11-24T10:20:00','Daniel Hansen',{reply:'Accepteret',responseAt:'2026-11-25T10:30:00',closedAt:'2026-11-25T14:00:00'});
request(17,'swap','received',d('2026-11-30','06:00','14:00','Østerbro Gård','Adgangskontrol'),'Løst – gjort ledig','2026-11-22T13:15:00','Camilla Nielsen',{reply:'Afvist',responseAt:'2026-11-24T15:15:00',closedAt:'2026-11-25T09:00:00'});
request(16,'swap','received',d('2026-12-04','17:00','00:00','Sundkaj 9','Eventvagt','Eventuniform',{endDay:'2026-12-05',type:'Aftenvagt'}),'Afventer godkendelse','2026-11-21T11:10:00','Anders Jensen',{reply:'Accepteret',responseAt:'2026-11-23T12:35:00'});
request(15,'swap','received',d('2026-11-28','08:00','16:00','LSS'),'Afvist','2026-11-19T10:05:00','Emma Larsen',{reply:'Afvist',responseAt:'2026-11-20T08:40:00'});
request(14,'swap','received',d('2026-11-27','08:00','16:00'),'Udløbet','2026-11-15T11:00:00','Martin Pedersen',{reply:'Intet svar',expires:'2026-11-22T11:00:00'});
request(13,'swap','received',d('2026-11-23','22:00','06:00','Test Lokation','Nattetilsyn','Vinteruniform',{endDay:'2026-11-24',type:'Nattevagt',car:true}),'Løst – overført','2026-11-13T10:50:00','Daniel Hansen',{reply:'Afvist',responseAt:'2026-11-15T09:00:00',closedAt:'2026-11-17T10:15:00'});
request(12,'swap','received',d('2026-11-21','08:00','16:00','Østerbro Gård'),'Godkendt','2026-11-12T11:20:00','Camilla Nielsen',{reply:'Accepteret',responseAt:'2026-11-13T12:45:00',closedAt:'2026-11-15T08:00:00'});
request(11,'transfer','own','d16','Afventer kollega','2026-11-25T12:25:00','Martin Pedersen',{reason:'Privat aftale.',expires:'2026-12-02T12:25:00'});
request(10,'transfer','own','d08','Afventer godkendelse','2026-11-24T10:00:00','Emma Larsen',{responseAt:'2026-11-25T08:10:00'});
request(9,'transfer','own','d04','Godkendt','2026-11-22T14:30:00','Anders Jensen',{responseAt:'2026-11-23T08:00:00',closedAt:'2026-11-24T10:00:00'});
request(8,'transfer','own','n24','Afvist','2026-11-18T13:10:00','Daniel Hansen',{responseAt:'2026-11-19T12:00:00'});
request(7,'transfer','own','n21','Udløbet','2026-11-12T10:00:00','Camilla Nielsen',{expires:'2026-11-19T10:00:00'});
request(6,'transfer','received',d('2026-12-06','08:00','16:00','LSS'),'Godkendt','2026-11-24T08:20:00','Martin Pedersen',{reply:'Accepteret',responseAt:'2026-11-25T09:00:00',closedAt:'2026-11-25T10:00:00'});
request(5,'transfer','received',d('2026-12-05','08:00','16:00','Sundkaj 9'),'Afventer godkendelse','2026-11-22T13:25:00','Camilla Nielsen',{reply:'Accepteret',responseAt:'2026-11-24T14:00:00'});
request(4,'transfer','received',d('2026-11-30','22:00','06:00','Test Lokation','Nattetilsyn','Vinteruniform',{endDay:'2026-12-01',type:'Nattevagt'}),'Afvist','2026-11-20T08:40:00','Daniel Hansen',{reply:'Afvist',responseAt:'2026-11-22T10:00:00'});
request(3,'transfer','received',d('2026-11-28','08:00','16:00'),'Udløbet','2026-11-17T09:15:00','Emma Larsen',{reply:'Intet svar',expires:'2026-11-24T09:15:00'});
request(2,'transfer','received',d('2026-11-26','07:00','15:00','LSS'),'Løst – beholder vagten','2026-11-14T16:25:00','Anders Jensen',{reply:'Afvist',responseAt:'2026-11-15T16:30:00',closedAt:'2026-11-16T08:00:00'});
const statusInfo = value => {
 if(value.startsWith('Afventer'))return {class:'pending',icon:'clock',group:'Afventer'};
 if(value==='Godkendt')return {class:'approved',icon:'check',group:'Godkendt'};
 if(value==='Afvist')return {class:'rejected',icon:'x',group:'Afvist'};
 if(value==='Udløbet')return {class:'neutral',icon:'clock',group:'Udløbet'};
 if(value==='Annulleret')return {class:'neutral',icon:'ban',group:'Annulleret'};
 if(value.startsWith('Løst'))return {class:'resolved',icon:'check',group:'Løst'};
 return {class:'neutral',icon:'clock',group:value};
};
function statusBadge(value){return MS.statusMarkup(value)}
function allRequests(){
 const overrides=MS.get('requestOverrides',{});
 const history=MS.get('requestHistory',[]);
 // Allow requests created by an earlier prototype to appear too.
 const old=Object.entries(MS.get('swapRequests',{})).filter(([id])=>!history.some(r=>r.shiftId===id&&r.status!=='Annulleret'));
 const legacy=old.map(([shiftId,colleague],i)=>({id:'previous-'+shiftId,number:900+i,kind:'swap',direction:'own',shiftId,colleague,status:'Afventer kollega',created:'2026-11-26T05:30:00',reason:'Ingen begrundelse angivet.',local:true}));
 return [...samples,...history,...legacy].map(r=>({...r,...overrides[r.id],shift:r.shift||shiftById(r.shiftId)})).filter(r=>r.shift);
}
const currentMode = () => kind==='swap'?'Vagtbytte':'Vagtskift';
const otherMode = () => kind==='swap'?'Vagtskift':'Vagtbytte';
const hasFilters=()=>filters.status!=='all'||Boolean(filters.from||filters.to||filters.query);
function dateTime(iso){return createdDate(iso)+' kl. '+timeOf(iso)}
function filteredRequests(direction){
 const query=filters.query.trim().toLocaleLowerCase('da-DK');
 return allRequests().filter(r=>r.kind===kind&&r.direction===direction&&
 (filters.status==='all'||statusInfo(r.status).group===filters.status)&&
 (!filters.from||(r.shift.endDay||r.shift.day)>=filters.from)&&(!filters.to||r.shift.day<=filters.to)&&
 (!query||[r.colleague,name(r.shift),r.shift.task,String(r.number)].some(x=>String(x).toLocaleLowerCase('da-DK').includes(query))))
 .sort((a,b)=>new Date(direction==='received'?(b.responseAt||b.closedAt||b.created):b.created)-new Date(direction==='received'?(a.responseAt||a.closedAt||a.created):a.created));
}
function progress(r){
 const s=r.status;
 if(r.managerDirect){
  if(s==='Godkendt')return ['done','done','done'];
  if(s==='Afvist')return ['done','failed','future'];
  if(s==='Annulleret')return ['done','stopped','future'];
  return ['done','current','future'];
 }
 let states=['done','future','future','future'];
 if(s==='Afventer kollega')states[1]='current';
 else if(s==='Afventer godkendelse'){states[1]='done';states[2]='current'}
 else if(s==='Godkendt')states=['done','done','done','done'];
 else if(s.startsWith('Løst'))states=['done','failed','future','done'];
 else if(s==='Afvist')states[1]='failed';
 else if(s==='Udløbet')states[1]='failed';
 else if(s==='Annulleret')states[1]='stopped';
 if(s==='Annulleret'&&r.responseAt)states=['done','done','stopped','future'];
 return states;
}
function progressDots(r){return '<span class="request-progress" aria-hidden="true">'+progress(r).map(x=>'<i class="'+x+'"></i>').join('')+'</span>'}
function replyMark(reply){
 const spec=reply==='Accepteret'?['approved','check']:reply==='Afvist'?['rejected','x']:['neutral','clock'];
 return '<span class="request-reply '+spec[0]+'">'+(reply==='Intet svar'?'':icon(spec[1]))+' '+esc(reply||'Intet svar')+'</span>';
}
function shiftCell(s){return '<div class="request-shift"><b>'+esc(dateRange(s))+'</b><small>'+esc(s.start)+' – '+esc(s.end)+'</small><small class="request-location"><span class="location-dot" style="--loc:'+places[s.location][0]+'"></span>'+esc(name(s))+'</small></div>'}
function rowMarkup(r){
 return '<tr><td class="request-shift-cell" data-label="Vagt">'+shiftCell(r.shift)+'</td>'+
  (r.direction==='received'?'<td class="request-colleague-cell" data-label="Kollega">'+esc(r.colleague)+'</td><td class="request-reply-cell" data-label="Dit svar">'+replyMark(r.reply)+'</td>':'')+
  '<td class="request-status-cell" data-label="Status"><div class="status-stack">'+statusBadge(r.status)+progressDots(r)+'</div></td>'+
  (r.direction==='own'?'<td class="request-created-cell" data-label="Oprettet"><span>'+createdDate(r.created)+'</span><small>kl. '+timeOf(r.created)+'</small></td>':'')+
  '<td class="request-details-cell"><button type="button" class="request-eye" data-detail="'+esc(r.id)+'" aria-label="Se detaljer for anmodning '+r.number+'" title="Se detaljer">'+icon('eye')+'<span>Detaljer</span></button></td></tr>';
}
function section(direction){
 const own=direction==='own', items=filteredRequests(direction);
 const all=expanded[direction]||hasFilters(), visible=all?items:items.slice(0,recentLimit);
 const title=own?(all?'Mine anmodninger':'Mine seneste anmodninger'):(all?'Kollegers anmodninger':'Kollegers seneste anmodninger');
 return '<section class="card requests-section"><div class="request-section-head"><h2>'+icon(own?'send':'users')+' '+title+'</h2></div>'+
 '<small class="request-description">'+(kind==='swap'?(own?'Anmodninger, du har sendt til dine kolleger.':'Anmodninger, du har modtaget fra dine kolleger.'):(own?'Anmodninger, du har sendt om at overdrage en hel vagt.':'Anmodninger fra kolleger om at overtage deres vagter.'))+'</small>'+
 (items.length?'<div class="request-table-wrap '+(all&&items.length>6?'expanded':'')+'"><table class="request-table '+(own?'own':'received')+'"><thead><tr><th>Vagt</th>'+
 (own?'':'<th>Kollega</th><th>Dit svar</th>')+'<th>Status</th>'+(own?'<th>Oprettet</th>':'')+'<th class="detail-heading">Detaljer</th></tr></thead><tbody>'+visible.map(rowMarkup).join('')+'</tbody></table></div>':
 MS.empty('clipboard','Ingen anmodninger','Der er endnu ingen anmodninger.',hasFilters()))+
 (items.length>recentLimit&&!hasFilters()?'<div class="request-section-foot"><small>Viser '+visible.length+' af '+items.length+'</small><button class="request-expand link" data-expand="'+direction+'" aria-expanded="'+all+'">'+(all?'Vis færre':'Se alle anmodninger')+' '+icon(all?'up':'down')+'</button></div>':
 hasFilters()&&items.length?'<div class="request-section-foot"><small>Viser '+items.length+' matchende anmodninger</small></div>':'')+'</section>';
}
function filterPanel(){
 const opt=['all','Afventer','Godkendt','Afvist','Udløbet','Annulleret','Løst'];
 return '<form id="request-filter-form" class="card request-filter-panel"><div class="request-filter-fields"><label>Status<select name="status">'+opt.map(v=>'<option value="'+v+'" '+(filters.status===v?'selected':'')+'>'+(v==='all'?'Alle statusser':v)+'</option>').join('')+'</select></label><label>Vagtdato fra<input type="date" name="from" value="'+esc(filters.from)+'"></label><label>Vagtdato til<input type="date" name="to" value="'+esc(filters.to)+'"></label><label class="request-search-label">Søg<input type="search" name="query" placeholder="Kollega, lokation eller nr." value="'+esc(filters.query)+'"></label></div><div class="request-filter-actions"><button type="button" class="link" data-action="clear">Nulstil filtre</button><button type="submit" class="primary">Anvend filtre</button></div><small id="filter-error" class="filter-error" role="alert"></small></form>';
}
function filterSummary(){
 const parts=[filters.status!=='all'?filters.status:'',filters.from?'Fra '+shortDate(filters.from):'',filters.to?'Til '+shortDate(filters.to):'',filters.query?'Søgning: '+filters.query:''].filter(Boolean);
 return '<div class="request-active-filters"><small>Filtreret: '+parts.map(esc).join(' · ')+'</small><button class="link" data-action="clear">Nulstil</button></div>';
}
function listPage(){
 return '<div class="content request-page"><div class="request-page-heading'+(kind==='transfer'?' transfer-heading':'')+'"><h1>'+currentMode()+'</h1><div class="request-page-actions"><button class="outline request-mode" data-action="switch">'+icon('swap')+' '+otherMode()+'</button>'+
 (kind==='transfer'?'<button class="primary request-new-transfer" data-action="new-transfer">'+icon('plus')+' Anmod om vagtskift</button>':'')+
 MS.filterButton(filtersOpen,hasFilters())+'</div></div>'+
 (filtersOpen?filterPanel():'')+(hasFilters()?filterSummary():'')+section('own')+section('received')+'</div>';
}
function field(label,value){return '<div class="request-field"><small>'+esc(label)+'</small><b>'+esc(value)+'</b></div>'}
function detailCard(iconName,title,body){return '<section class="card request-detail-card"><h2>'+icon(iconName)+' '+title+'</h2>'+body+'</section>'}
function stepInfo(r){
 if(r.managerDirect){
  const states=progress(r),decided=r.closedAt?dateTime(r.closedAt):'';
  return [
   {state:states[0],title:'Anmodning oprettet',text:me+' · '+dateTime(r.created),extra:'Sendt til ledelsen',icon:'check'},
   {state:states[1],title:r.status==='Godkendt'?'Godkendt af leder':r.status==='Afvist'?'Afvist af leder':r.status==='Annulleret'?'Anmodning annulleret':'Afventer godkendelse af leder',text:decided,extra:r.decisionReason||'',icon:'clock'},
   {state:states[2],title:r.status==='Godkendt'?'Hele vagten er overdraget':'Vagten overdrages',text:r.status==='Godkendt'?decided:'',icon:'flag'}
  ];
 }
 const states=progress(r), own=r.direction==='own', person=own?me:r.colleague;
 const first=['Anmodning oprettet',person+' · '+dateTime(r.created),r.colleague?(own?'Sendt til '+r.colleague:'Sendt til '+me):'Sendt til kolleger'];
 let second=['Afventer at en kollega accepterer',r.expires?'Udløber '+dateTime(r.expires):'Afventer svar',''];
 if(states[1]==='done')second=['Kollega accepterede',r.responseAt?dateTime(r.responseAt):'Svar registreret',''];
 if(states[1]==='failed')second=[r.status==='Udløbet'?'Anmodning udløbet':'Kollega afviste',r.responseAt?dateTime(r.responseAt):r.expires?dateTime(r.expires):'Svar registreret',''];
 if(states[1]==='stopped')second=['Anmodning annulleret',r.closedAt?dateTime(r.closedAt):'',''];
 let third=['Godkendelse af leder','',''];
 if(states[2]==='current')third=['Afventer godkendelse af leder','Kollegaens svar er registreret.',''];
 if(states[2]==='done')third=['Godkendt af leder',r.closedAt?dateTime(r.closedAt):'',''];
 if(states[2]==='stopped')third=['Anmodning annulleret',r.closedAt?dateTime(r.closedAt):'',''];
 let fourth=['Vagten overføres','',''];
 if(states[3]==='done')fourth=[r.status.startsWith('Løst')?r.status:'Vagten er overført',r.closedAt?dateTime(r.closedAt):'',''];
 return [first,second,third,fourth].map((x,i)=>({state:states[i],title:x[0],text:x[1],extra:x[2],icon:['check','users','check','flag'][i]}));
}
function timeline(r){
 return '<ol class="request-timeline">'+stepInfo(r).map(step=>'<li class="'+step.state+'"><span class="step-marker">'+icon(step.state==='done'?'check':step.state==='failed'?'x':step.state==='stopped'?'ban':step.icon)+'</span><div class="step-copy"><b>'+esc(step.title)+'</b>'+(step.text?'<small>'+esc(step.text)+'</small>':'')+(step.extra?'<small>'+esc(step.extra)+'</small>':'')+'</div></li>').join('')+'</ol>';
}
function party(label,person){return '<div class="request-party"><span class="party-avatar">'+icon('user')+'</span><div><small>'+esc(label)+'</small><b>'+esc(person)+'</b></div></div>'}
function detailPage(r){
 const s=r.shift,own=r.direction==='own';
 const shiftTitle=r.kind==='swap'?'Vagten der byttes':'Vagten der overdrages';
 const requestTitle=r.kind==='swap'?'Bytteanmodning':'Skifteanmodning';
 const fields=field('Dato',s.endDay?longDate(s.day)+' – '+longDate(s.endDay):longDate(s.day))+field('Tid',s.start+' – '+s.end)+field('Lokation',name(s))+field('Stillingstitel','Vagt');
 const parties=party('Oprindelig medarbejder',own?me:r.colleague)+(r.managerDirect?party('Behandler','Ledelsen'):r.colleague?party(own?'Modtager':'Kollega',own?r.colleague:me):'');
 const canCancel=own&&r.status.startsWith('Afventer');
 const coverageActions=r.coverage&&!r.managerDirect?'<div class="coverage-demo-actions">'+(canCancel?'<small>Demo – simulér svar fra kollega og leder.</small><button class="outline" data-action="coverage-step">'+icon('check')+' '+(r.status==='Afventer kollega'?'Simulér kollegaens accept':'Simulér lederens godkendelse')+'</button>':'')+'<button class="link see-shift" data-action="return-absence">'+icon('left')+' Tilbage til Mit fravær</button></div>':'';
 const transferActions=r.managerDirect?'<div class="coverage-demo-actions">'+(canCancel?'<small>Demo – simulér ledelsens behandling.</small><button class="outline" data-action="transfer-approve">'+icon('check')+' Simulér godkendelse</button><button class="outline transfer-reject destructive" data-action="transfer-reject">'+icon('x')+' Simulér afslag</button>':'')+(r.coverage?'<button class="link see-shift" data-action="return-absence">'+icon('left')+' Tilbage til Mit fravær</button>':'')+'</div>':'';
 return '<div class="content request-detail"><div class="request-detail-heading"><button class="request-back" data-action="back" aria-label="Tilbage til '+currentMode()+'">'+icon('left')+'</button><h1>'+requestTitle+' #'+r.number+'</h1>'+statusBadge(r.status)+'</div>'+
 detailCard('calendar',shiftTitle,'<div class="request-field-grid">'+fields+'</div>'+(r.kind==='transfer'&&s.multi?'<div class="transfer-detail-locations"><small>Alle vagtens lokationer</small>'+transferLocations(s)+'</div>':'')+'<button class="link see-shift" data-action="see-shift">Se hele vagten '+icon('arrow')+'</button>')+
 detailCard('route','Forløb',timeline(r))+
 detailCard('users','Involverede parter','<div class="request-parties">'+parties+'</div>')+
 detailCard('message','Begrundelse','<p class="request-reason">'+esc(r.reason||'Ingen begrundelse angivet.')+'</p>')+
 (canCancel||r.coverage?detailCard('ban','Handlinger',(canCancel?'<button class="outline cancel-request destructive" data-action="cancel">'+icon('ban')+' Annuller anmodning</button>':'')+coverageActions+transferActions):'')+'</div>';
}
function transferLocations(s){
 const locations=s.multi||[[s.location,s.start+' – '+s.end,s.uniform]];
 return '<div class="transfer-location-list">'+locations.map(([n,t])=>'<div class="transfer-location-row">'+icon('pin')+'<b>'+esc(n)+'</b><small>'+esc(t)+'</small></div>').join('')+'</div>';
}
function availableTransfers(){
 return shifts.filter(s=>MS.transferEligible(s)&&(!transferCoverageId||s.id===transferCoverageId)).sort((a,b)=>(a.day+a.start).localeCompare(b.day+b.start));
}
function transferChoice(s){
 const end=s.endDay||s.day;
 const hours=(new Date(end+'T'+s.end+':00')-new Date(s.day+'T'+s.start+':00'))/3600000;
 const dateLabel=s.endDay?shortDate(s.day)+' – '+shortDate(s.endDay):shortDate(s.day);
 return '<label class="transfer-choice"><span class="transfer-choice-date"><strong>'+date(s.day).getDate().toString().padStart(2,'0')+'</strong><small>'+fmt(date(s.day),{weekday:'short'})+'</small></span><i class="transfer-stripe" style="--loc:'+places[s.location][0]+'"></i><span class="transfer-choice-info"><small>'+icon(({Dagvagt:'sun',Aftenvagt:'sunset',Nattevagt:'moon'})[s.type]||'clock')+' '+esc(s.type)+'</small><b>'+esc(name(s))+'</b><span>'+esc(s.start)+' – '+esc(s.end)+' <small> · '+hours+' timer</small></span><small>'+esc(dateLabel)+'</small></span><input type="radio" name="transfer-shift" value="'+esc(s.id)+'" '+(transferSelection===s.id?'checked':'')+' aria-label="'+esc(name(s)+', '+dateLabel+', '+s.start+' – '+s.end)+'"></label>';
}
function transferHead(title){return '<div class="request-modal-heading"><h2 id="modal-title">'+title+'</h2><button class="request-close" type="button" data-modal-action="close" aria-label="Luk">'+icon('x')+'</button></div>'}
function openTransfer(coverageId=null,draft=null){
 if(kind!=='transfer')return;
 transferCoverageId=coverageId;transferSelection='';createdTransferId=null;modalMode='transfer';priorFocus=document.activeElement;
 const candidates=availableTransfers();
 if(draft?.shiftId&&candidates.some(s=>s.id===draft.shiftId))transferSelection=draft.shiftId;
 else if(coverageId&&candidates.length===1)transferSelection=coverageId;
 $('#request-modal-content').innerHTML=transferHead('Anmod om vagtskift')+'<hr><form id="transfer-form" class="transfer-form"><p class="transfer-intro">'+(coverageId?'Overdrag hele vagten, før du kan sende din fraværsanmodning.':'Vælg den vagt, du ønsker at overdrage.')+'</p>'+
 (candidates.length?'<fieldset class="transfer-choices"><legend class="sr-only">Vælg vagt</legend>'+candidates.map(transferChoice).join('')+'</fieldset>':'<div class="request-empty">'+icon('calendar')+'<b>Ingen tilgængelige vagter</b><small>Kun kommende vagter uden en aktiv anmodning kan vælges. Fristen er 24 timer før vagtstart.</small></div>')+
 '<div id="transfer-selection"></div><label class="transfer-reason-label">Begrundelse (valgfri)<textarea id="transfer-reason" name="reason" placeholder="Angiv en begrundelse..." maxlength="500" rows="3">'+esc(draft?.reason||'')+'</textarea></label>'+
 '<div class="transfer-info">'+icon('alert')+'<p>Anmodningen gælder hele vagten, inkl. alle tilknyttede lokationer. Du er fortsat ansvarlig for vagten, indtil anmodningen er godkendt.</p></div><p class="filter-error" id="transfer-error" role="alert"></p>'+
 '<button type="submit" class="primary wide" id="transfer-submit" disabled>'+icon('send')+' Send anmodning</button><button type="button" class="outline wide" data-modal-action="close">Annuller</button>'+(coverageId?'<button type="button" class="link wide" data-modal-action="return-absence">'+icon('left')+' Tilbage til Mit fravær</button>':'')+'</form>';
 if(!$('#request-modal').open)$('#request-modal').showModal();document.body.classList.add('modal-open');
 selectTransfer(transferSelection);
 if(draft)MS.set('transferDraft',draft);
}
function selectTransfer(id){
 const selected=availableTransfers().find(s=>s.id===id);
 transferSelection=selected?.id||'';
 $('#transfer-submit').disabled=!selected;
 $('#transfer-selection').innerHTML=selected?.multi?'<div class="transfer-selected"><b>Vagtens lokationer</b>'+transferLocations(selected)+'</div>':'';
 $('#transfer-error').textContent='';
}
function submitTransfer(reason=''){
 if(modalMode!=='transfer')return;
 const s=availableTransfers().find(s=>s.id===transferSelection);
 if(!s){$('#transfer-error').textContent='Vælg en tilgængelig vagt.';$('#transfer-submit').disabled=true;return}
 const record=MS.recordTransfer(s,reason,!!transferCoverageId);
 if(!record){$('#transfer-error').textContent='Vagten kan ikke længere overdrages. Vælg en anden vagt.';return}
 MS.set('transferDraft',null);createdTransferId=record.id;modalMode='transfer-success';
 // Reveal the new request even after a filter excluded it.
 filters={status:'all',from:'',to:'',query:''};filtersOpen=false;render();
 $('#request-modal-content').innerHTML=transferHead('Vagtskift')+'<hr><div class="success-result"><div class="bigcheck">'+icon('check')+'</div><h2>Anmodning sendt</h2><p>Din anmodning om vagtskift er sendt til ledelsen.</p>'+statusBadge(record.status)+'</div><button class="primary wide" data-modal-action="see-transfer">Se anmodning</button>'+(record.coverage?'<button class="outline wide" data-modal-action="return-absence">Tilbage til Mit fravær</button>':'<button class="outline wide" data-modal-action="close">Luk</button>');
}
function decideTransfer(approved){
 const r=selectedRequest();if(!r?.managerDirect||r.status!=='Afventer godkendelse')return;
 const closedAt=new Date(Math.max(MS.demoNow().getTime(),new Date(r.created).getTime()+60000)).toISOString();
 const update={status:approved?'Godkendt':'Afvist',closedAt,...(!approved?{decisionReason:'Vagten kan ikke dækkes på det ønskede tidspunkt.'}:{})};
 MS.set('requestHistory',MS.get('requestHistory',[]).map(x=>x.id===r.id?{...x,...update}:x));
 render();
}
function render(){
 const app=$('#app');app.className=mobile?'mobile':'';
 document.title='myshift. – '+currentMode();
 const selected=allRequests().find(r=>r.id===detailId);
 if(detailId&&!selected)detailId=null;
 MS.renderApp(app,MS.header('Vagtbytte',mobile)+(selected?detailPage(selected):listPage())+(mobile?MS.footer('Vagtbytte'):''));
}
function selectedRequest(){return allRequests().find(r=>r.id===detailId)}
function advanceCoverage(){
 const r=selectedRequest();if(!r?.coverage||r.managerDirect||!r.status.startsWith('Afventer'))return;
 const accepted=r.status==='Afventer kollega',now=new Date().toISOString();
 const updated=accepted?{status:'Afventer godkendelse',responseAt:now}:{status:'Godkendt',closedAt:now};
 MS.set('requestHistory',MS.get('requestHistory',[]).map(x=>x.id===r.id?{...x,...updated}:x));
 if(!accepted){const pending=MS.get('swapRequests',{});delete pending[r.shiftId];MS.set('swapRequests',pending)}
 render();
}
function openDetail(id){if(!allRequests().some(r=>r.id===id))return;detailId=id;render();window.scrollTo(0,0);const title=document.querySelector('.request-detail-heading h1');title?.setAttribute('tabindex','-1');title?.focus({preventScroll:true})}
function closeDetail(){const id=detailId;detailId=null;render();const btn=document.querySelector('[data-detail="'+CSS.escape(id||'')+'"]');btn?.focus({preventScroll:true});btn?.scrollIntoView({block:'nearest'})}
function resetFilters(){filters={status:'all',from:'',to:'',query:''};render()}
function shiftModalBody(r){
 const s=r.shift;
 return MS.shiftDetailStatus(s)+MS.swap.summary(s)+'<h3 class="row shift-detail-heading">'+icon('pin')+' Vagtopgave</h3>'+MS.shiftLocationDetails(s)+'<button class="outline wide" data-modal-action="close">Luk</button>';
}
function openModal(mode){
 const r=selectedRequest();if(!r)return;
 modalMode=mode;priorFocus=document.activeElement;
 const title=mode==='cancel'?'Annuller anmodning':'Vagtdetaljer';
 $('#request-modal-content').innerHTML='<div class="request-modal-heading"><h2 id="modal-title">'+title+'</h2><button class="request-close" data-modal-action="close" aria-label="Luk">'+icon('x')+'</button></div><hr>'+
 (mode==='cancel'?'<p>Er du sikker på, at du vil annullere anmodning #'+r.number+'? Anmodningen bliver registreret som annulleret.</p><div class="request-modal-actions"><button class="outline" data-modal-action="close">Tilbage</button><button class="primary destructive" data-modal-action="confirm-cancel">Annuller anmodning</button></div>':shiftModalBody(r));
 $('#request-modal').showModal();document.body.classList.add('modal-open');
}
function cancelSelected(){
 const r=selectedRequest();if(!r||r.direction!=='own'||!r.status.startsWith('Afventer'))return;
 const closedAt=new Date(Math.max(MS.demoNow().getTime(),new Date(r.created).getTime()+60000)).toISOString();
 if(r.local&&!r.id.startsWith('previous-')){
  const history=MS.get('requestHistory',[]).map(x=>x.id===r.id?{...x,status:'Annulleret',closedAt}:x);MS.set('requestHistory',history);
 }else{
  const overrides=MS.get('requestOverrides',{});overrides[r.id]={status:'Annulleret',closedAt};MS.set('requestOverrides',overrides);
 }
 if(r.local&&r.shiftId){
  const pending=MS.get('swapRequests',{});delete pending[r.shiftId];MS.set('swapRequests',pending);
 }
 $('#request-modal').close();render();
}
$('#app').addEventListener('click',e=>{
 const button=e.target.closest('button');if(!button)return;
 if(button.dataset.detail){openDetail(button.dataset.detail);return}
 if(button.dataset.expand){expanded[button.dataset.expand]=!expanded[button.dataset.expand];render();return}
 switch(button.dataset.action){
  case 'switch':kind=kind==='swap'?'transfer':'swap';MS.set('requestKind',kind);detailId=null;filtersOpen=false;expanded={own:false,received:false};resetFilters();window.scrollTo(0,0);break;
  case 'new-transfer':openTransfer();break;
  case 'transfer-approve':decideTransfer(true);break;
  case 'transfer-reject':decideTransfer(false);break;
  case 'filter':filtersOpen=!filtersOpen;render();break;
  case 'clear':resetFilters();break;
  case 'back':closeDetail();break;
  case 'see-shift':openModal('shift');break;
  case 'coverage-step':advanceCoverage();break;
  case 'return-absence':MS.go('fravaer');break;
  case 'cancel':if(selectedRequest()?.status.startsWith('Afventer'))openModal('cancel');break;
 }
});
$('#app').addEventListener('submit',e=>{
 if(e.target.id!=='request-filter-form')return;
 e.preventDefault();const values=new FormData(e.target);
 const next={status:values.get('status')||'all',from:values.get('from')||'',to:values.get('to')||'',query:String(values.get('query')||'').trim()};
 if(next.from&&next.to&&next.from>next.to){$('#filter-error').textContent='Til-datoen må ikke ligge før fra-datoen.';return}
 filters=next;filtersOpen=false;render();
});
$('#request-modal').addEventListener('click',e=>{
 if(e.target===$('#request-modal')){$('#request-modal').close();return}
 const a=e.target.closest('[data-modal-action]')?.dataset.modalAction;
 if(a==='close')$('#request-modal').close();
 if(a==='see-transfer'&&createdTransferId){const id=createdTransferId;$('#request-modal').close();openDetail(id)}
 if(a==='return-absence'){$('#request-modal').close();MS.go('fravaer')}
 if(a==='confirm-cancel'&&modalMode==='cancel')cancelSelected();
});
$('#request-modal').addEventListener('change',e=>{if(modalMode==='transfer'&&e.target.name==='transfer-shift'){selectTransfer(e.target.value);saveTransferDraft()}});
function saveTransferDraft(){if(modalMode==='transfer')MS.set('transferDraft',{coverageId:transferCoverageId,shiftId:transferSelection,reason:$('#transfer-reason').value||''})}
$('#request-modal').addEventListener('input',e=>{if(e.target.id==='transfer-reason')saveTransferDraft()});
$('#request-modal').addEventListener('submit',e=>{if(e.target.id!=='transfer-form')return;e.preventDefault();submitTransfer(new FormData(e.target).get('reason')||'')});
$('#request-modal').addEventListener('close',()=>{document.body.classList.remove('modal-open');const wasTransfer=modalMode.startsWith('transfer');if(wasTransfer)MS.set('transferDraft',null);modalMode='';if(wasTransfer&&kind==='transfer'&&!detailId){document.querySelector('[data-action="new-transfer"]')?.focus()}else{priorFocus?.focus()}});
matchMedia('(max-width:767px)').addEventListener('change',e=>{mobile=MS.layout()==='mobile'||e.matches;render()});
render();
if(transferRoute?.shiftId){detailId=null;render();openTransfer(transferRoute.shiftId)}
else if(kind==='transfer'&&!detailId&&MS.get('transferDraft',null)){const draft=MS.get('transferDraft',null);openTransfer(draft.coverageId,draft)}
