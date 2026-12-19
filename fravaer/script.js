/* Mit fravær — shared request history and a single absence request form. */
const $ = selector => document.querySelector(selector);
const esc = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = (d,opts) => new Intl.DateTimeFormat('da-DK',opts).format(d);
const date = value => new Date(value+'T00:00:00');
const shortDate = MS.formatDate;
const stampDate = MS.formatDate;
const stampTime = MS.formatTime;
const stamp = value => value?stampDate(value)+' kl. '+stampTime(value):'–';
const typeIcons = {Ferie:'sun','Personlig fri':'user',Sygdom:'heart'};
const types = Object.keys(typeIcons);
const statuses = ['Afventer','Godkendt','Afvist','Annulleret'];
const recentLimit=3;
const demoToday='2026-12-19';
const samples=[
 {id:'a35',number:35,type:'Sygdom',subtype:'Kortvarig sygdom',from:'2026-12-19',to:'2026-12-19',created:'2026-12-18T23:47:00',status:'Afventer'},
 {id:'a34',number:34,type:'Ferie',from:'2026-12-24',to:'2026-12-26',created:'2026-12-18T23:42:00',status:'Afventer'},
 {id:'a33',number:33,type:'Personlig fri',from:'2027-01-26',to:'2027-01-26',created:'2026-12-15T20:35:00',status:'Afvist',decisionAt:'2026-12-16T08:36:00',decider:'MB',decisionReason:'Statusmøde den dag – vælg en anden dato.'},
 {id:'a32',number:32,type:'Sygdom',subtype:'Langvarig sygdom',from:'2026-12-01',to:'2026-12-12',created:'2026-11-29T10:15:00',status:'Godkendt',decisionAt:'2026-11-30T09:00:00',decider:'MB',decisionReason:'Dokumentation modtaget.',attachment:{name:'Laegeerklaering-eksempel.pdf',size:128000}},
 {id:'a31',number:31,type:'Ferie',from:'2027-02-08',to:'2027-02-09',created:'2026-11-25T20:44:00',status:'Annulleret',decisionAt:'2026-11-27T14:10:00',decisionReason:'Anmodningen er trukket tilbage.'},
 {id:'a30',number:30,type:'Personlig fri',from:'2027-02-01',to:'2027-02-01',created:'2026-11-25T20:41:00',status:'Godkendt',decisionAt:'2026-11-26T08:30:00',decider:'MB',decisionReason:'Fraværet er godkendt.'},
 {id:'a29',number:29,type:'Ferie',from:'2027-01-18',to:'2027-01-19',created:'2026-11-25T20:33:00',status:'Annulleret',decisionAt:'2026-11-26T10:15:00',decisionReason:'Anmodningen er trukket tilbage.'}
];
let mobile=MS.layout()==='mobile'||innerWidth<768,expanded=false,filtersOpen=false,detailId=MS.get('absenceDetailRoute',null),notice='';MS.set('absenceDetailRoute',null);
let filters={type:'all',status:'all',from:'',to:''};
function allRequests(){
 const local=MS.get('absenceRecords',[]);
 return [...samples.filter(r=>!local.some(x=>x.id===r.id)),...local].sort((a,b)=>new Date(b.created)-new Date(a.created));
}
function saveRequest(record){const list=MS.get('absenceRecords',[]);MS.set('absenceRecords',[...list.filter(r=>r.id!==record.id),record]);return MS.get('absenceRecords',[]).some(r=>r.id===record.id&&JSON.stringify(r)===JSON.stringify(record))}
function dayCount(from,to){return Math.round((Date.parse(to)-Date.parse(from))/86400000)+1}
function period(r){
 if(!r.to)return 'Fra '+shortDate(r.from);
 if(r.from===r.to)return shortDate(r.from);
 const a=date(r.from),b=date(r.to);
 return a.getMonth()===b.getMonth()&&a.getFullYear()===b.getFullYear()?a.getDate()+'.–'+shortDate(r.to):shortDate(r.from)+' – '+shortDate(r.to);
}
const daysLabel=r=>!r.to?'Slutdato ukendt':dayCount(r.from,r.to)+' '+(dayCount(r.from,r.to)===1?'dag':'dage');
const hasFilters=()=>filters.type!=='all'||filters.status!=='all'||Boolean(filters.from||filters.to);
function filteredRequests(){return allRequests().filter(r=>(filters.type==='all'||r.type===filters.type||r.subtype===filters.type)&&(filters.status==='all'||r.status===filters.status)&&(!filters.from||!r.to||r.to>=filters.from)&&(!filters.to||r.from<=filters.to))}
function statusBadge(status){return MS.statusMarkup(status)}
function rowMarkup(r){
 return '<tr><td class="absence-type-cell" data-label="Fravær"><div class="absence-type"><span class="absence-type-icon">'+icon(typeIcons[r.type])+'</span><div><b>'+esc(r.type)+'</b>'+(r.subtype?'<small>'+esc(r.subtype)+'</small>':'')+(r.recoveredAt?'<small class="absence-recovered">Raskmeldt</small>':'')+'</div></div></td>'+
 '<td class="absence-period-cell" data-label="Periode"><div class="absence-period"><b>'+esc(period(r))+'</b><small>'+daysLabel(r)+'</small></div></td>'+
 '<td class="absence-status-cell" data-label="Status"><div class="absence-status-stack">'+statusBadge(r.status)+(r.status==='Afvist'&&r.decisionReason?'<small class="absence-rejection">'+esc(r.decisionReason)+'</small>':'')+'</div></td>'+
 '<td class="absence-created-cell" data-label="Anmodet"><div class="absence-stamp"><span>'+esc(stampDate(r.created))+'</span><small>'+esc(stampTime(r.created))+'</small></div></td>'+
 '<td class="request-details-cell absence-details-cell"><button class="request-eye" data-detail="'+esc(r.id)+'" aria-label="Se detaljer for fraværsanmodning '+r.number+'" title="Se detaljer">'+icon('eye')+'<span>Detaljer</span></button></td></tr>';
}
function listSection(){
 const items=filteredRequests(),all=expanded||hasFilters(),visible=all?items:items.slice(0,recentLimit);
 return '<section class="card requests-section"><div class="request-section-head"><h2>'+icon('calendar')+' '+(all?'Alle anmodninger':'Mine seneste anmodninger')+'</h2></div><small class="request-description">'+(all?'Alle dine fraværsanmodninger.':'Anmodninger, du senest har sendt.')+'</small>'+
 (visible.length?'<div class="request-table-wrap '+(all&&items.length>6?'expanded':'')+'"><table class="request-table absence-table"><thead><tr><th>Fravær</th><th>Periode</th><th>Status</th><th>Anmodet</th><th class="detail-heading">Detaljer</th></tr></thead><tbody>'+visible.map(rowMarkup).join('')+'</tbody></table></div>':MS.empty('calendar','Ingen anmodninger','Du har endnu ikke anmodet om fravær.',hasFilters()))+
 (items.length>recentLimit&&!hasFilters()?'<div class="request-section-foot"><small>Viser '+visible.length+' af '+items.length+'</small><button class="request-expand link" data-action="expand" aria-expanded="'+all+'">'+(all?'Vis færre':'Se alle anmodninger')+' '+icon(all?'up':'down')+'</button></div>':hasFilters()&&items.length?'<div class="request-section-foot"><small>Viser '+items.length+' matchende anmodninger</small></div>':'')+'</section>';
}
function options(values,selected,allLabel){return '<option value="all">'+esc(allLabel)+'</option>'+values.map(v=>'<option value="'+esc(v)+'" '+(selected===v?'selected':'')+'>'+esc(v)+'</option>').join('')}
function filterPanel(){return '<form id="absence-filter-form" class="card request-filter-panel"><div class="request-filter-fields absence-filter-fields"><label>Fraværstype<select name="type">'+options([...types,'Kortvarig sygdom','Langvarig sygdom'],filters.type,'Alle typer')+'</select></label><label>Status<select name="status">'+options(statuses,filters.status,'Alle statusser')+'</select></label><label>Periode fra<input type="date" name="from" value="'+esc(filters.from)+'"></label><label>Periode til<input type="date" name="to" value="'+esc(filters.to)+'"></label></div><div class="request-filter-actions"><button type="button" class="link" data-action="clear">Nulstil filtre</button><button type="submit" class="primary">Anvend filtre</button></div><small id="filter-error" class="filter-error" role="alert"></small></form>'}
function filterSummary(){const parts=[filters.type!=='all'?filters.type:'',filters.status!=='all'?filters.status:'',filters.from?'Fra '+shortDate(filters.from):'',filters.to?'Til '+shortDate(filters.to):''].filter(Boolean);return '<div class="request-active-filters"><small>Filtreret: '+parts.map(esc).join(' · ')+'</small><button class="link" data-action="clear">Nulstil</button></div>'}
function listPage(){return '<div class="content request-page absence-page"><div class="request-page-heading"><h1>Mit fravær</h1><div class="request-page-actions"><button class="primary absence-new" data-action="new">'+icon('plus')+' Anmod om fravær</button>'+MS.filterButton(filtersOpen,hasFilters())+'</div></div>'+(notice?MS.notice({tone:'success',symbol:'check',title:notice}):'')+(filtersOpen?filterPanel():'')+(hasFilters()?filterSummary():'')+listSection()+'</div>'}
function field(label,value){return '<div class="request-field"><small>'+esc(label)+'</small><b>'+esc(value)+'</b></div>'}
function detailCard(ic,title,body){return '<section class="card request-detail-card"><h2>'+icon(ic)+' '+title+'</h2>'+body+'</section>'}
function decisionText(r){return r.decisionReason||({Afventer:'Afventer svar fra din leder.',Godkendt:'Fraværet er godkendt.',Afvist:'Ingen begrundelse angivet.',Annulleret:'Anmodningen er trukket tilbage.'}[r.status])}
function fileSize(n){return n<1024?n+' B':Math.round(n/1024)+' KB'}
function isActiveSickness(r){return r.type==='Sygdom'&&['Afventer','Godkendt'].includes(r.status)&&!r.recoveredAt&&(!r.to||r.to>=demoToday)}
function actionButtons(r){
 const actions=[];
 if(r.status==='Afventer')actions.push('<button class="outline cancel-request destructive" data-action="withdraw">'+icon('ban')+' Træk anmodning tilbage</button>');
 if(r.status==='Afvist')actions.push('<button class="primary" data-action="retry">Opret ny anmodning</button>');
 if(r.type==='Sygdom'&&['Afventer','Godkendt'].includes(r.status))actions.push('<button class="outline cancel-request" data-action="attach">'+icon('file')+' Vedhæft dokumentation</button>');
 if(isActiveSickness(r)){
  actions.push('<button class="outline cancel-request" data-action="extend">'+icon('calendar')+' Forlæng sygemelding</button>');
  if(r.from<=demoToday)actions.push('<button class="primary" data-action="recover">'+icon('check')+' Raskmeld dig</button>');
 }
 return actions.length?detailCard('ban','Handlinger',actions.join('')):'';
}
function eventLog(r){return (r.events||[]).map(e=>'<li class="done"><span class="step-marker">'+icon('check')+'</span><div class="step-copy"><b>'+esc(e.title)+'</b><small>'+esc(stamp(e.at))+'</small>'+(e.text?'<small>'+esc(e.text)+'</small>':'')+'</div></li>').join('')}
function detailPage(r){
 const pending=r.status==='Afventer',cancelled=r.status==='Annulleret',rejected=r.status==='Afvist';
 const stepClass=pending?'current':rejected?'failed':cancelled?'stopped':'done';
 const type=r.subtype||r.type;
 return '<div class="content request-detail absence-detail"><div class="request-detail-heading"><button class="request-back" data-action="back" aria-label="Tilbage til Mit fravær">'+icon('left')+'</button><h1>Fraværsanmodning #'+r.number+'</h1>'+statusBadge(r.status)+'</div>'+
 detailCard('calendar','Fravær','<div class="request-field-grid">'+field('Fraværstype',type)+field('Varighed',daysLabel(r))+field('Fra',shortDate(r.from))+field(r.type==='Sygdom'&&!r.recoveredAt?'Forventet slutdato':'Til',r.to?shortDate(r.to):'Endnu ukendt')+(r.recoveredAt?field('Raskmeldt',stamp(r.recoveredAt)):'')+field('Anmodet',stamp(r.created))+'</div>')+
 detailCard('route','Forløb','<ol class="request-timeline"><li class="done"><span class="step-marker">'+icon('check')+'</span><div class="step-copy"><b>Anmodning oprettet</b><small>'+esc(stamp(r.created))+'</small></div></li><li class="'+stepClass+'"><span class="step-marker">'+icon(pending?'clock':rejected?'x':cancelled?'ban':'check')+'</span><div class="step-copy"><b>'+esc(pending?'Afventer svar fra din leder':r.status)+'</b>'+(r.decisionAt?'<small>'+esc(stamp(r.decisionAt))+(r.decider?' · '+esc(r.decider):'')+'</small>':'')+'</div></li>'+eventLog(r)+'</ol>')+
 detailCard('message',rejected?'Begrundelse for afslag':'Status og begrundelse','<div class="absence-decision '+(rejected?'rejected':pending?'pending':r.status==='Godkendt'?'approved':'neutral')+'">'+icon(rejected?'x':pending?'clock':r.status==='Godkendt'?'check':'ban')+'<div><b>'+esc(r.status)+'</b><p>'+esc(decisionText(r))+'</p>'+(r.decider?'<small>Behandlet af '+esc(r.decider)+'</small>':'')+'</div></div>')+
 (r.type==='Sygdom'?detailCard('file','Dokumentation',r.attachment?'<div class="absence-document">'+icon('file')+'<div><b>'+esc(r.attachment.name)+'</b><small>'+fileSize(r.attachment.size)+' · Lægeerklæring vedhæftet (demo)</small></div>'+icon('check')+'</div>':'<p class="muted">'+(r.subtype==='Kortvarig sygdom'?'Ingen lægeerklæring vedhæftet.':'Ingen dokumentation vedhæftet.')+'</p>'):'')+
 actionButtons(r)+'</div>';
}
function render(){
 const app=$('#app');app.className=mobile?'mobile':'';
 const selected=allRequests().find(r=>r.id===detailId);if(detailId&&!selected)detailId=null;
 MS.renderApp(app,MS.header('Fravær',mobile)+(selected?detailPage(selected):listPage())+(mobile?MS.footer('Fravær'):''));
}
function resetFilters(){filters={type:'all',status:'all',from:'',to:''};render()}
function openDetail(id){if(!allRequests().some(r=>r.id===id))return;notice='';detailId=id;render();window.scrollTo(0,0);const title=document.querySelector('.request-detail-heading h1');title?.setAttribute('tabindex','-1');title?.focus({preventScroll:true})}
function closeDetail(){const id=detailId;detailId=null;render();const btn=document.querySelector('[data-detail="'+CSS.escape(id||'')+'"]');btn?.focus({preventScroll:true});btn?.scrollIntoView({block:'nearest'})}
function modalOpen(html){
 $('#absence-modal-content').innerHTML=html;
 if(!$('#absence-modal').open)$('#absence-modal').showModal();
}
function modalHead(title){return '<div class="request-modal-heading"><h2 id="absence-modal-title">'+title+'</h2><button class="request-close" type="button" data-modal-action="close" aria-label="Luk">'+icon('x')+'</button></div>'}
function requestConflicts(v){
 if(!['Ferie','Personlig fri'].includes(v.type)||!v.from||!v.to||v.to<v.from)return [];
 const from=new Date(v.from+'T00:00:00'),to=new Date(v.to+'T00:00:00');to.setDate(to.getDate()+1);
 return shifts.filter(s=>!['Gennemført','Rapport mangler','Rapport indsendt'].includes(s.status)&&!(s.id==='n27'&&Number(MS.get('stage',0))>=2)&&new Date(s.day+'T'+s.start+':00')<to&&new Date((s.endDay||s.day)+'T'+s.end+':00')>from);
}
function unresolved(v){return requestConflicts(v).filter(s=>!MS.coveredShift(s.id))}
function coverageMarkup(v){
 const matches=requestConflicts(v),blocked=unresolved(v);
 if(!matches.length)return '';
 const rows=matches.map(s=>{
  const covered=MS.coveredShift(s.id),pending=MS.pendingShift(s.id);
  const title=(s.multi?s.multi.length+' lokationer':s.location);
  const choice=s.multi?'Vagtskift':'Vagtbytte';
  return '<div class="absence-conflict-row"><div><b>'+esc(shortDate(s.day))+' · '+esc(title)+'</b><small>'+esc(s.start)+' – '+esc(s.end)+(s.endDay?' · til '+esc(shortDate(s.endDay)):'')+'</small>'+(pending?'<small class="coverage-pending">'+esc(pending.status)+(s.multi&&pending.kind==='swap'?' · hele vagten skal overdrages':'')+'</small>':'')+'</div>'+(covered?'<span class="covered-check">'+icon('check')+' Dækket</span>':!pending&&!MS.transferEligible(s)?'<small class="coverage-pending">Fristen er overskredet. Kontakt ledelsen.</small>':'<button type="button" class="link coverage-link" data-modal-action="cover" data-shift-id="'+esc(s.id)+'">'+(pending?'Se anmodning':choice)+' '+icon('arrow')+'</button>')+'</div>';
 }).join('');
 return '<div class="absence-conflicts '+(blocked.length?'blocked':'cleared')+'"><div class="conflict-heading">'+icon(blocked.length?'alert':'check')+'<b>'+(blocked.length?'Du har '+blocked.length+' planlagt'+(blocked.length===1?' vagt':'e vagter')+' i perioden':'Alle vagter er dækket')+'</b></div><p>'+(blocked.length?'Vagtbytte eller vagtskift skal være godkendt for alle vagter, før du kan sende din fraværsanmodning.':'Du kan nu sende din fraværsanmodning.')+'</p>'+rows+'</div>';
}
function attachmentFields(label='Lægeerklæring',required=true){
 return '<label class="attachment-label">'+label+(required?' <span class="required-tag">Påkrævet</span>':'')+'<input type="file" id="absence-file" name="attachment" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"></label><small>PDF, JPG eller PNG · maks. 5 MB</small><small class="attachment-demo">Brug en testfil. Demoen gemmer kun filnavn og størrelse. Ved genåbning skal filen vælges igen.</small><div id="absence-file-info" class="absence-file-info" aria-live="polite"></div>';
}
function newRequest(draft=null){
 const v={type:'',subtype:'',from:demoToday,to:demoToday,unknown:false,...draft};
 modalOpen(modalHead('Anmod om fravær')+'<form id="absence-request-form" class="absence-form" novalidate><label>Fraværstype<select name="type" id="absence-type" required><option value="" '+(!v.type?'selected':'')+' disabled>Vælg fraværstype</option>'+types.map(t=>'<option value="'+esc(t)+'" '+(t===v.type?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label><fieldset id="illness-options" hidden><legend>Sygdomstype</legend>'+['Kortvarig sygdom','Langvarig sygdom'].map(t=>'<label class="absence-radio"><input type="radio" name="subtype" value="'+t+'" '+(v.subtype===t?'checked':'')+'><div><b>'+t+'</b><small>Forventet '+(t.startsWith('Kort')?'kortere':'længere')+' sygeperiode</small></div></label>').join('')+'</fieldset><div class="absence-dates"><label>Fra dato<input type="date" name="from" required value="'+esc(v.from)+'"></label><label><span id="absence-end-label">Til dato</span><input type="date" id="absence-end" name="to" value="'+esc(v.to||v.from)+'"></label></div><label class="absence-unknown" id="absence-unknown" hidden><input type="checkbox" name="unknown" value="yes" '+(v.unknown?'checked':'')+'> Slutdato er endnu ukendt</label><div id="absence-duration" class="absence-duration" aria-live="polite"></div><div id="absence-attachment" hidden>'+attachmentFields()+'</div><div id="absence-conflicts" aria-live="polite"></div><p id="absence-error" class="absence-error" role="alert"></p><div class="request-modal-actions"><button type="button" class="outline" data-modal-action="close">Annuller</button><button type="submit" class="primary" id="absence-submit">'+icon('send')+' Send anmodning</button></div></form>');
 updateRequestForm(v);
}
function formValues(form){
 const fd=new FormData(form),type=fd.get('type')||'',subtype=type==='Sygdom'?fd.get('subtype')||'':'',unknown=type==='Sygdom'&&fd.get('unknown')==='yes';
 return {type,subtype,from:fd.get('from')||'',to:unknown?null:fd.get('to')||'',unknown,file:subtype==='Langvarig sygdom'?fd.get('attachment'):null};
}
function fileError(file){
 if(!file?.name||!file.size)return 'Vedhæft en lægeerklæring.';
 if(!/\.(pdf|jpe?g|png)$/i.test(file.name)||file.type&&!['application/pdf','image/jpeg','image/png'].includes(file.type))return 'Vælg en PDF-, JPG- eller PNG-fil.';
 if(file.size>5*1024*1024)return 'Filen må højst fylde 5 MB.';
 return '';
}
function validationError(v){
 if(!types.includes(v.type))return 'Vælg en fraværstype.';
 if(v.type==='Sygdom'&&!['Kortvarig sygdom','Langvarig sygdom'].includes(v.subtype))return 'Vælg kortvarig eller langvarig sygdom.';
 if(!v.from||!Number.isFinite(Date.parse(v.from))||(!(v.type==='Sygdom'&&v.unknown)&&(!v.to||!Number.isFinite(Date.parse(v.to))||v.to<v.from)))return 'Vælg en gyldig periode. Til-datoen må ikke ligge før fra-datoen.';
 if(v.subtype==='Langvarig sygdom'){const error=fileError(v.file);if(error)return error}
 if(unresolved(v).length)return 'Vagtbytte eller vagtskift skal godkendes, før du kan sende anmodningen.';
 return '';
}
function updateRequestForm(v){
 const sick=v.type==='Sygdom',long=v.subtype==='Langvarig sygdom';
 $('#illness-options').hidden=!sick;$('#absence-unknown').hidden=!sick;$('#absence-attachment').hidden=!long;
 $('#absence-end').disabled=sick&&v.unknown;$('#absence-end').required=!(sick&&v.unknown);
 $('#absence-end-label').textContent=sick?'Forventet slutdato':'Til dato';
 $('#absence-submit').innerHTML=icon('send')+' '+(sick?'Send sygemelding':'Send anmodning');
 $('#absence-submit').disabled=unresolved(v).length>0;
 $('#absence-duration').textContent=sick&&v.unknown?'Slutdato endnu ukendt':v.from&&v.to&&v.to>=v.from?daysLabel(v):'Vælg en gyldig periode';
 $('#absence-file-info').textContent=long&&v.file?.name?v.file.name+' · '+fileSize(v.file.size):'';
 $('#absence-conflicts').innerHTML=coverageMarkup(v);
 $('#absence-error').textContent='';
}
function syncForm(form){const v=formValues(form);updateRequestForm(v);const {file,...draft}=v;MS.set('absenceDraft',draft)}
function goCoverage(id){
 const v=formValues($('#absence-request-form')),s=unresolved(v).find(x=>x.id===id);if(!s)return;
 MS.set('absenceDraft',{type:v.type,subtype:v.subtype,from:v.from,to:v.to,unknown:v.unknown});
 const pending=MS.pendingShift(s.id);
 if(pending){
  // A single-location swap covers the whole shift. A multi-location swap must instead be replaced by a whole-shift transfer.
  if(!s.multi||pending.kind==='transfer'){
   if(!pending.coverage)MS.set('requestHistory',MS.get('requestHistory',[]).map(r=>r.id===pending.id?{...r,coverage:true}:r));
  }
  MS.set('requestDetailRoute',{id:pending.id,kind:pending.kind});MS.go('vagtbytte');
 }else if(s.multi){MS.set('requestKind','transfer');MS.set('transferCoverageRoute',{shiftId:s.id});MS.go('vagtbytte')}else{MS.set('absenceCoverageRoute',{shiftId:s.id});MS.go('vagtplan')}
}
function submitRequest(form){
 const v=formValues(form),error=validationError(v);
 if(error){$('#absence-error').textContent=error;return}
 const number=Math.max(35,...allRequests().map(r=>r.number))+1;
 const r={id:'local-absence-'+number,number,type:v.type,subtype:v.subtype,from:v.from,to:v.to,created:new Date().toISOString(),status:'Afventer',...(v.file?{attachment:{name:v.file.name,size:v.file.size}}:{})};
 if(!saveRequest(r)){$('#absence-error').textContent='Anmodningen kunne ikke gemmes i demoen. Prøv igen.';return}
 MS.set('absenceDraft',null);
 $('#absence-modal').close();detailId=null;expanded=false;filtersOpen=false;filters={type:'all',status:'all',from:'',to:''};notice=v.type==='Sygdom'?'Din sygemelding er sendt i demoen.':'Din anmodning er sendt i demoen.';render();window.scrollTo(0,0);
}
function sicknessAction(mode){
 const r=allRequests().find(x=>x.id===detailId);if(!r||r.type!=='Sygdom'||!['Afventer','Godkendt'].includes(r.status)||mode!=='attach'&&!isActiveSickness(r)||mode==='recover'&&r.from>demoToday)return;
 const title=mode==='attach'?'Vedhæft dokumentation':mode==='extend'?'Forlæng sygemelding':'Raskmeld dig';
 const initialEnd=r.to||demoToday;
 const body=mode==='attach'?'<div class="absence-document-field">'+attachmentFields()+'</div>':mode==='extend'?'<label>Sygdomstype<select name="subtype"><option '+(r.subtype==='Kortvarig sygdom'?'selected':'')+'>Kortvarig sygdom</option><option '+(r.subtype==='Langvarig sygdom'?'selected':'')+'>Langvarig sygdom</option></select></label><label>Ny forventet slutdato<input type="date" name="to" id="sickness-end" value="'+esc(initialEnd)+'" '+(!r.to?'disabled':'')+'></label><label class="absence-unknown"><input name="unknown" type="checkbox" value="yes" '+(!r.to?'checked':'')+'> Slutdato er endnu ukendt</label><div class="absence-document-field" id="extension-document" '+(r.subtype==='Kortvarig sygdom'?'hidden':'')+'>'+attachmentFields('Lægeerklæring',!r.attachment)+'</div><small>Ved forlængelse sendes den opdaterede periode til din leder.</small>':'<label>Sidste sygedag<input type="date" name="to" value="'+esc(r.from>demoToday?r.from:demoToday)+'" min="'+esc(r.from)+'" max="'+demoToday+'"></label><small>Din raskmelding registreres på den samme sygemelding.</small>';
 modalOpen(modalHead(title)+'<form id="sickness-action-form" class="absence-form" data-mode="'+mode+'"><div class="request-modal-summary"><b>'+esc(r.subtype)+'</b><small>'+esc(period(r))+'</small></div>'+body+'<p class="absence-error" id="sickness-error" role="alert"></p><div class="request-modal-actions"><button type="button" class="outline" data-modal-action="close">Annuller</button><button type="submit" class="primary">'+title+'</button></div></form>');
}
function submitSicknessAction(form){
 const r=allRequests().find(x=>x.id===detailId),mode=form.dataset.mode;if(!r||r.type!=='Sygdom'||!['Afventer','Godkendt'].includes(r.status)||mode!=='attach'&&!isActiveSickness(r)||mode==='recover'&&r.from>demoToday)return;
 const fd=new FormData(form),file=fd.get('attachment'),unknown=fd.get('unknown')==='yes',to=unknown?null:fd.get('to'),subtype=fd.get('subtype'),now=new Date().toISOString(),error=text=>{$('#sickness-error').textContent=text};
 let update={},title='',eventText='';
 if(mode==='attach'){
  const e=fileError(file);if(e)return error(e);
  update.attachment={name:file.name,size:file.size};title='Dokumentation vedhæftet';eventText=file.name;
 }else if(mode==='extend'){
  if(!['Kortvarig sygdom','Langvarig sygdom'].includes(subtype))return error('Vælg en sygdomstype.');
  if(!unknown&&(!to||!Number.isFinite(Date.parse(to))||to<r.from||(r.to&&to<=r.to)))return error('Vælg en senere slutdato eller angiv, at slutdatoen er ukendt.');
  if(file?.name){const e=fileError(file);if(e)return error(e);update.attachment={name:file.name,size:file.size}}
  if(subtype==='Langvarig sygdom'&&!r.attachment&&!update.attachment)return error('Vedhæft en lægeerklæring.');
  Object.assign(update,{subtype,to,status:'Afventer',decisionReason:'Opdateret sygeperiode afventer svar fra din leder.',decisionAt:null,decider:null});title='Sygemelding forlænget';eventText=to?'Ny forventet slutdato: '+shortDate(to):'Slutdato endnu ukendt';
 }else if(mode==='recover'){
  if(!to||!Number.isFinite(Date.parse(to))||to<r.from||to>demoToday)return error('Vælg en gyldig sidste sygedag.');
  update={to,recoveredAt:now};title='Raskmeldt';eventText='Sidste sygedag: '+shortDate(to);
 }else return;
 const updated={...r,...update,events:[...(r.events||[]),{title,at:now,text:eventText}]};
 if(!saveRequest(updated))return error('Opdateringen kunne ikke gemmes i demoen.');
 $('#absence-modal').close();render();
}
function withdrawDialog(){
 const r=allRequests().find(r=>r.id===detailId);if(!r||r.status!=='Afventer')return;
 modalOpen(modalHead('Træk anmodning tilbage?')+'<div class="request-modal-summary"><b>'+esc(r.subtype||r.type)+'</b><small>'+esc(period(r))+' · '+daysLabel(r)+'</small></div><p>Anmodningen markeres som annulleret og forbliver i din historik.</p><p id="withdraw-error" class="absence-error" role="alert"></p><div class="request-modal-actions"><button class="outline" data-modal-action="close">Behold anmodning</button><button class="primary destructive" data-modal-action="confirm-withdraw">Træk tilbage</button></div>');
}
function confirmWithdraw(){
 const r=allRequests().find(r=>r.id===detailId);if(!r||r.status!=='Afventer')return;
 const updated={...r,status:'Annulleret',decisionAt:new Date().toISOString(),decisionReason:'Anmodningen er trukket tilbage.'};
 if(!saveRequest(updated)){$('#withdraw-error').textContent='Anmodningen kunne ikke opdateres i demoen.';return}
 $('#absence-modal').close();render();
}
$('#app').addEventListener('click',e=>{
 const button=e.target.closest('button');if(!button)return;
 if(button.dataset.detail){openDetail(button.dataset.detail);return}
 switch(button.dataset.action){
  case 'filter':filtersOpen=!filtersOpen;render();break;
  case 'clear':resetFilters();break;
  case 'expand':expanded=!expanded;render();break;
  case 'back':closeDetail();break;
  case 'new':newRequest();break;
  case 'retry':{const r=allRequests().find(x=>x.id===detailId);if(r?.status==='Afvist')newRequest({type:r.type,subtype:r.subtype,from:r.from,to:r.to,unknown:!r.to});break}
  case 'extend':sicknessAction('extend');break;
  case 'attach':sicknessAction('attach');break;
  case 'recover':sicknessAction('recover');break;
  case 'withdraw':withdrawDialog();break;
 }
});
$('#app').addEventListener('submit',e=>{
 if(e.target.id!=='absence-filter-form')return;
 e.preventDefault();const fd=new FormData(e.target);
 const next={type:fd.get('type')||'all',status:fd.get('status')||'all',from:fd.get('from')||'',to:fd.get('to')||''};
 if(next.from&&next.to&&next.from>next.to){$('#filter-error').textContent='Til-datoen må ikke ligge før fra-datoen.';return}
 filters=next;filtersOpen=false;render();
});
$('#absence-modal').addEventListener('click',e=>{
 const btn=e.target.closest('[data-modal-action]'),action=btn?.dataset.modalAction;
 if(action==='close'||e.target===$('#absence-modal')){MS.set('absenceDraft',null);$('#absence-modal').close();}
 if(action==='cover')goCoverage(btn.dataset.shiftId);
 if(action==='confirm-withdraw')confirmWithdraw();
});
$('#absence-modal').addEventListener('change',e=>{const form=e.target.closest('#absence-request-form');if(form)syncForm(form);const sickForm=e.target.closest('#sickness-action-form');if(sickForm?.dataset.mode==='extend'){const fd=new FormData(sickForm);$('#sickness-end').disabled=fd.get('unknown')==='yes';$('#extension-document').hidden=fd.get('subtype')!=='Langvarig sygdom';}});
$('#absence-modal').addEventListener('submit',e=>{if(e.target.id==='absence-request-form'){e.preventDefault();submitRequest(e.target)}else if(e.target.id==='sickness-action-form'){e.preventDefault();submitSicknessAction(e.target)}});
$('#absence-modal').addEventListener('cancel',()=>MS.set('absenceDraft',null));
matchMedia('(max-width:767px)').addEventListener('change',e=>{mobile=MS.layout()==='mobile'||e.matches;render()});
render();
const savedAbsenceDraft=MS.get('absenceDraft',null);if(savedAbsenceDraft&&!detailId)newRequest(savedAbsenceDraft);
