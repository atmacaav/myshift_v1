/* Mine rapporter — request-history pattern with report-specific information. */
const $ = selector => document.querySelector(selector);
const esc = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = (d,opts) => new Intl.DateTimeFormat('da-DK',opts).format(d);
const date = value => new Date(value+'T00:00:00');
const shortDate = MS.formatDate;
const stampDate = MS.formatDate;
const stampTime = MS.formatTime;
const stamp = value => value?stampDate(value)+' kl. '+stampTime(value):'–';
const shiftById = id => shifts.find(s=>s.id===id);
const shiftNumber = id => 180+shifts.findIndex(s=>s.id===id);
const recentLimit=3;
let mobile=MS.layout()==='mobile'||innerWidth<768;
let detailId=MS.get('reportDetailRoute',null);MS.set('reportDetailRoute',null);
let expanded=false,filtersOpen=false;
let filters={status:'all',from:'',to:'',location:'all'};
function reportShift(r){
 const s=shiftById(r.shiftId);
 if(!s)return null;
 const location=s.multi?.find(l=>l[0]===r.location);
 if(location){const [start,end]=location[1].split(' – ');return {...s,location:r.location,start,end,uniform:location[2],multi:null,endDay:undefined}}
 return s;
}
function allReports(){
 return [...reportSamples,...MS.get('reportRecords',[])].map(r=>({...r,shift:reportShift(r)})).filter(r=>r.shift)
 .sort((a,b)=>new Date(b.submitted)-new Date(a.submitted));
}
function missingReports(){
 const missing=shifts.filter(s=>s.status==='Rapport mangler'&&!MS.reportFor(s.id)).map(s=>({shiftId:s.id,location:s.location}));
 if([3,4].includes(Number(MS.get('stage',0))))missing.push({shiftId:'n27',location:'Lokation A'});
 return missing;
}
const hasFilters=()=>filters.status!=='all'||Boolean(filters.from||filters.to)||filters.location!=='all';
function filteredReports(){
 return allReports().filter(r=>(filters.status==='all'||r.status===filters.status)&&
 (!filters.from||(r.shift.endDay||r.shift.day)>=filters.from)&&(!filters.to||r.shift.day<=filters.to)&&
 (filters.location==='all'||r.location===filters.location));
}
function statusBadge(status){return MS.statusMarkup(status)}
function range(s){
 if(!s.endDay)return shortDate(s.day);
 const a=date(s.day),b=date(s.endDay);
 return a.getMonth()===b.getMonth()&&a.getFullYear()===b.getFullYear()?a.getDate()+'.–'+shortDate(s.endDay):shortDate(s.day)+' – '+shortDate(s.endDay);
}
function reportShiftCell(r){
 const s=r.shift;
 return '<div class="report-shift"><small class="report-shift-id">Vagt #'+shiftNumber(r.shiftId)+'</small><b class="report-location"><span class="location-dot" style="--loc:'+places[s.location][0]+'"></span>'+esc(s.location)+'</b><small class="report-shift-date">'+esc(range(s))+'</small><small class="report-shift-time">'+esc(s.start)+' – '+esc(s.end)+'</small></div>';
}
function eventStamp(value){
 return value?'<div class="report-stamp"><span class="stamp-date">'+esc(stampDate(value))+'</span><small class="stamp-time">'+esc(stampTime(value))+'</small></div>':'<span class="stamp-date">–</span>';
}
function rowMarkup(r){
 return '<tr><td class="report-shift-cell" data-label="Vagt">'+reportShiftCell(r)+'</td>'+
 '<td class="report-status-cell" data-label="Status">'+statusBadge(r.status)+'</td>'+
 '<td class="report-started-cell" data-label="Påbegyndt">'+eventStamp(r.started)+'</td>'+
 '<td class="report-submitted-cell" data-label="Indsendt">'+eventStamp(r.submitted)+'</td>'+
 '<td class="request-details-cell report-details-cell"><button class="request-eye" data-detail="'+esc(r.id)+'" aria-label="Se detaljer for rapport '+r.number+'" title="Se detaljer">'+icon('eye')+'<span>Detaljer</span></button></td></tr>';
}
function listSection(){
 const items=filteredReports(),all=expanded||hasFilters(),visible=all?items:items.slice(0,recentLimit);
 return '<section class="card requests-section reports-section"><div class="request-section-head"><h2>'+icon('file')+' '+(all?'Alle rapporter':'Seneste rapporter')+'</h2></div><small class="request-description">'+(all?'Dine indsendte rapporter.':'Rapporter, du senest har indsendt.')+'</small>'+
 (visible.length?'<div class="request-table-wrap '+(all&&items.length>6?'expanded':'')+'"><table class="request-table report-table"><thead><tr><th>Vagt</th><th>Status</th><th>Påbegyndt</th><th>Indsendt</th><th class="detail-heading">Detaljer</th></tr></thead><tbody>'+visible.map(rowMarkup).join('')+'</tbody></table></div>':
 MS.empty('file','Ingen rapporter','Du har endnu ikke indsendt nogen rapporter.',hasFilters()))+
 (items.length>recentLimit&&!hasFilters()?'<div class="request-section-foot"><small>Viser '+visible.length+' af '+items.length+'</small><button class="request-expand link" data-action="expand" aria-expanded="'+all+'">'+(all?'Vis færre':'Se alle rapporter')+' '+icon(all?'up':'down')+'</button></div>':hasFilters()&&items.length?'<div class="request-section-foot"><small>Viser '+items.length+' matchende rapporter</small></div>':'')+'</section>';
}
function filterPanel(){
 const statuses=['all','Afventer godkendelse','Godkendt','Afvist'];
 const locations=[...new Set(allReports().map(r=>r.location))].sort((a,b)=>a.localeCompare(b,'da-DK'));
 return '<form id="report-filter-form" class="card request-filter-panel"><div class="request-filter-fields report-filter-fields"><label>Status<select name="status">'+statuses.map(v=>'<option value="'+esc(v)+'" '+(filters.status===v?'selected':'')+'>'+(v==='all'?'Alle statusser':esc(v))+'</option>').join('')+'</select></label><label>Vagtdato fra<input type="date" name="from" value="'+esc(filters.from)+'"></label><label>Vagtdato til<input type="date" name="to" value="'+esc(filters.to)+'"></label><label>Lokation<select name="location"><option value="all">Alle lokationer</option>'+locations.map(v=>'<option value="'+esc(v)+'" '+(filters.location===v?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label></div><div class="request-filter-actions"><button type="button" class="link" data-action="clear">Nulstil filtre</button><button type="submit" class="primary">Anvend filtre</button></div><small id="filter-error" class="filter-error" role="alert"></small></form>';
}
function filterSummary(){
 const parts=[filters.status!=='all'?filters.status:'',filters.from?'Fra '+shortDate(filters.from):'',filters.to?'Til '+shortDate(filters.to):'',filters.location!=='all'?filters.location:''].filter(Boolean);
 return '<div class="request-active-filters"><small>Filtreret: '+parts.map(esc).join(' · ')+'</small><button class="link" data-action="clear">Nulstil</button></div>';
}
function missingNotice(){
 const count=missingReports().length;
 if(!count)return '';
 return MS.notice({tone:'warning',symbol:'alert',title:'Du mangler at skrive '+count+' rapport'+(count===1?'':'er'),description:'Du har afsluttede vagter uden rapport.',actionLabel:'Gå til vagtplan',action:'missing'});
}
function listPage(){
 return '<div class="content request-page report-page"><div class="request-page-heading"><h1>Mine rapporter</h1><div class="request-page-actions">'+MS.filterButton(filtersOpen,hasFilters())+'</div></div>'+
 missingNotice()+(filtersOpen?filterPanel():'')+(hasFilters()?filterSummary():'')+listSection()+'</div>';
}
function field(label,value){return '<div class="request-field"><small>'+esc(label)+'</small><b>'+esc(value)+'</b></div>'}
function detailCard(iconName,title,body){return '<section class="card request-detail-card"><h2>'+icon(iconName)+' '+title+'</h2>'+body+'</section>'}
function detailPage(r){
 const s=r.shift;
 return '<div class="content request-detail report-detail"><div class="request-detail-heading"><button class="request-back" data-action="back" aria-label="Tilbage til Mine rapporter">'+icon('left')+'</button><h1>Rapport #'+r.number+'</h1>'+statusBadge(r.status)+'</div>'+
 detailCard('calendar','Vagt #'+shiftNumber(r.shiftId),'<div class="request-field-grid">'+field('Dato',range(s))+field('Tidspunkt',s.start+' – '+s.end)+field('Lokation',r.location)+field('Vagttype',s.type)+field('Vagtopgave',s.task)+'</div><button class="link see-shift" data-action="see-shift">Se hele vagten '+icon('arrow')+'</button>')+
 detailCard('file','Rapport','<p class="report-full-text">'+esc(r.text)+'</p>')+
 detailCard('clock','Rapportens forløb','<div class="report-timeline"><div class="report-step"><span class="report-step-icon complete">'+icon('check')+'</span><div><b>Påbegyndt</b><small>'+esc(stamp(r.started))+'</small></div></div><div class="report-step"><span class="report-step-icon complete">'+icon('check')+'</span><div><b>Indsendt</b><small>'+esc(stamp(r.submitted))+'</small></div></div><div class="report-step"><span class="report-step-icon '+(r.status==='Godkendt'?'complete':'waiting')+'">'+icon(r.status==='Godkendt'?'check':'clock')+'</span><div><b>'+esc(r.status)+'</b>'+(r.approved?'<small>'+esc(stamp(r.approved))+'</small>':'')+'</div></div></div>')+'</div>';
}
function render(){
 const app=$('#app');app.className=mobile?'mobile':'';
 const selected=allReports().find(r=>r.id===detailId);
 if(detailId&&!selected)detailId=null;
 MS.renderApp(app,MS.header('Rapporter',mobile)+(selected?detailPage(selected):listPage())+(mobile?MS.footer('Rapporter'):''));
}
function resetFilters(){filters={status:'all',from:'',to:'',location:'all'};render()}
function openDetail(id){if(!allReports().some(r=>r.id===id))return;detailId=id;render();window.scrollTo(0,0);const title=document.querySelector('.request-detail-heading h1');title?.setAttribute('tabindex','-1');title?.focus({preventScroll:true})}
function closeDetail(){const id=detailId;detailId=null;render();const btn=document.querySelector('[data-detail="'+CSS.escape(id||'')+'"]');btn?.focus({preventScroll:true});btn?.scrollIntoView({block:'nearest'})}
$('#app').addEventListener('click',e=>{
 const button=e.target.closest('button');if(!button)return;
 if(button.dataset.detail){openDetail(button.dataset.detail);return}
 switch(button.dataset.action){
  case 'filter':filtersOpen=!filtersOpen;render();break;
  case 'clear':resetFilters();break;
  case 'expand':expanded=!expanded;render();break;
  case 'back':closeDetail();break;
  case 'missing':MS.set('calendarReportRoute',{missing:true});MS.go('vagtplan');break;
  case 'see-shift':{const r=allReports().find(r=>r.id===detailId);if(r){MS.set('calendarReportRoute',{shiftId:r.shiftId});MS.go('vagtplan')}break}
 }
});
$('#app').addEventListener('submit',e=>{
 if(e.target.id!=='report-filter-form')return;
 e.preventDefault();const values=new FormData(e.target);
 const next={status:values.get('status')||'all',from:values.get('from')||'',to:values.get('to')||'',location:values.get('location')||'all'};
 if(next.from&&next.to&&next.from>next.to){$('#filter-error').textContent='Til-datoen må ikke ligge før fra-datoen.';return}
 filters=next;filtersOpen=false;render();
});
matchMedia('(max-width:767px)').addEventListener('change',e=>{mobile=MS.layout()==='mobile'||e.matches;render()});
render();
