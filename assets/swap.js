/* One colleague picker, shift summary and request transaction for Startside and Vagtplan. */
MS.swap = {
 people:['Anders Jensen','Camilla Nielsen','Daniel Hansen','Emma Larsen','Martin Pedersen'],
 esc(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))},
 date(value,month='short'){return new Intl.DateTimeFormat('da-DK',{day:'numeric',month}).format(new Date(value+'T00:00:00'))},
 key(d){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')},
 summary(s){
  const color=places[s.location]?.[0]||'#0084e9',name=s.multi?s.multi.length+' lokationer':s.location,endDay=s.endDay||s.day;
  const hours=(new Date(endDay+'T'+s.end+':00')-new Date(s.day+'T'+s.start+':00'))/3600000;
  return '<div class="shift-summary" style="--loc:'+color+'"><div class="row between"><small>Din vagt</small><span class="row">'+icon(({Dagvagt:'sun',Aftenvagt:'sunset',Nattevagt:'moon'})[s.type]||'clock')+' '+MS.swap.esc(s.type)+'</span></div><b class="summary-location"><i style="background:'+color+'"></i>'+MS.swap.esc(name)+'</b><div class="summary-times"><div><strong>'+MS.swap.esc(s.start)+'</strong><small>'+MS.swap.date(s.day)+'</small></div><i></i><div><strong>'+MS.swap.esc(s.end)+'</strong><small>'+MS.swap.date(endDay)+'</small></div></div><hr><div class="row between"><span>'+(s.car?icon('car')+' Firmabil':'')+'</span><span>'+hours+' timer</span></div></div>';
 },
 deadline(s){const day=new Date(s.day+'T'+s.start+':00');day.setDate(day.getDate()-1);return '<small class="deadline">'+icon('clock')+' Frist: '+MS.swap.date(MS.swap.key(day),'long')+' kl. '+MS.swap.esc(s.start)+'</small>'},
 picker(s,{name='Vagtbytte',coverage=false,query=''}={}){
  return MS.swap.summary(s)+'<div class="stack"><h3>'+(name==='Vagtskift'?'Overdrag hele vagten til en kollega':'Byt med en kollega')+'</h3><small>'+(coverage?'Hele vagten skal være dækket, før du kan sende din fraværsanmodning.':'Vælg den kollega, du ønsker at bytte vagt med.')+'</small></div><label class="colleague-search">'+icon('search')+'<input id="colleague-search" placeholder="Søg efter kollega..." aria-label="Søg efter kollega" value="'+MS.swap.esc(query)+'"></label><div id="colleagues" role="radiogroup" aria-label="Kolleger"></div>'+MS.swap.deadline(s)+'<p class="swap-error" id="swap-error" role="alert"></p><button class="primary wide" data-modal-action="send" disabled>'+icon('send')+' Send anmodning</button><button class="outline wide" data-modal-action="back">Annuller</button>';
 },
 draw(selected,query=''){
  const hadFocus=document.activeElement?.name==='person';
  const filtered=MS.swap.people.filter(p=>p.toLocaleLowerCase('da-DK').includes(query.toLocaleLowerCase('da-DK')));
  document.querySelector('#colleagues').innerHTML=filtered.map(p=>'<label class="person '+(p===selected?'chosen':'')+'"><span class="person-avatar">'+p.split(' ').map(w=>w[0]).join('')+'</span><b>'+MS.swap.esc(p)+'</b><input type="radio" name="person" value="'+MS.swap.esc(p)+'" '+(p===selected?'checked':'')+'></label>').join('')||'<p class="empty-state">Ingen kolleger fundet</p>';
  document.querySelector('[data-modal-action="send"]').disabled=!selected;
  if(hadFocus)document.querySelector('#colleagues input:checked')?.focus({preventScroll:true});
  const error=document.querySelector('#swap-error');if(error)error.textContent='';
 },
 success(person,name='Vagtbytte'){
  return '<div class="success-result"><div class="bigcheck">'+icon('check')+'</div><h2>Anmodning sendt</h2><p>Din anmodning om '+name.toLowerCase()+' er sendt til '+MS.swap.esc(person)+'.</p><span class="shift-status warn">'+icon('clock')+' Afventer svar</span></div>';
 },
 submit(s,person,created,options={}){
  if(!MS.swap.people.includes(person)||MS.coveredShift(s.id)||MS.pendingShift(s.id)||MS.get('swapRequests',{})[s.id])return null;
  const entry=MS.recordSwap(s.id,person,created,options);
  if(!MS.get('requestHistory',[]).some(r=>r.id===entry.id))return null;
  MS.set('swapRequests',{...MS.get('swapRequests',{}),[s.id]:person});
  return entry;
 }
};
