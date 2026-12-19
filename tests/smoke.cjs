const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=require('node:path').resolve(__dirname,'..');
const read=name=>fs.readFileSync(require('node:path').join(root,name),'utf8');
function create(page,layout,width,store={}){
 const nodes={},location={assigned:null,assign(href){this.assigned=href}};
 const node=k=>nodes[k]??=({innerHTML:'',textContent:'',value:'',className:'',style:{},dataset:{},open:false,disabled:false,listeners:{},
 addEventListener(event,fn){this.listeners[event]=fn},querySelector(){return node('child')},insertAdjacentHTML(pos,html){this.innerHTML+=html},setAttribute(){},focus(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false;this.listeners.close?.()},classList:{add(){},remove(){}}});
 node('body').dataset.layout=layout;
 const context=vm.createContext({console,innerWidth:width,Date,Intl,setInterval(){return 1},
 sessionStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v},
 document:{title:'',body:node('body'),getElementById:id=>node('#'+id),querySelector:node,querySelectorAll:()=>[],addEventListener(){},activeElement:null},
 matchMedia:()=>({matches:width<768,addEventListener(){}}),alert(){},URL,window:{scrollTo(){},location},CSS:{escape:x=>x},FormData:class{constructor(el){this.values=el.values} get(k){return this.values[k]}}});
 const run=code=>vm.runInContext(code,context);
 run(read('assets/shared.js'));
 if(['startside','vagtplan','vagtbytte','rapporter','fravaer'].includes(page))run(read('assets/shifts.js'));
 if(['vagtplan','rapporter'].includes(page))run(read('assets/reports.js'));
 if(['startside','vagtplan','vagtbytte'].includes(page))run(read('assets/swap.js'));
 run(read(page+'/script.js'));
 return {run,node,store,location};
}
for(const [layout,width] of [['desktop',1280],['desktop',768],['desktop',390],['mobile',320],['mobile',390]]){
 const t=create('fravaer',layout,width);
 const html=()=>t.node('#app').innerHTML;
 assert(html().includes('Mit fravær')&&html().includes('Mine seneste anmodninger'));
 assert.equal((html().match(/data-detail=/g)||[]).length,3);
 assert(html().includes('Statusmøde den dag')&&!html().includes('Din begrundelse'));
 assert(html().includes('Kortvarig sygdom')&&html().includes('Fravær'));
 assert(html().includes('href="../fravaer/'+layout+'.html"'));
 if(width<768||layout==='mobile')assert(html().includes('nav-more-menu'));
 t.run('expanded=true;render()');assert.equal((html().match(/data-detail=/g)||[]).length,7);
 t.run('filters.type="Langvarig sygdom";render()');assert.equal((html().match(/data-detail=/g)||[]).length,1);
 t.run('resetFilters();filters.status="Afvist";render()');assert.equal((html().match(/data-detail=/g)||[]).length,1);
 t.run('resetFilters();filters.from="2026-12-24";filters.to="2026-12-25";render()');assert.equal(t.run('filteredRequests().length'),1);
 t.run('resetFilters();openDetail("a33")');assert(html().includes('Begrundelse for afslag')&&html().includes('Behandlet af MB'));
 assert(!html().includes('data-action="withdraw"'));
 t.run('openDetail("a32")');assert(html().includes('Laegeerklaering-eksempel.pdf')&&html().includes('Dokumentation'));
 t.run('openDetail("a35");withdrawDialog()');assert(t.node('#absence-modal').open);
 t.run('confirmWithdraw()');assert(html().includes('Annulleret')&&!html().includes('data-action="withdraw"'));
 t.run('closeDetail();newRequest()');assert(t.node('#absence-modal-content').innerHTML.includes('Langvarig sygdom')&&t.node('#absence-modal-content').innerHTML.includes('type="file"'));
 const good={type:'Sygdom',subtype:'Langvarig sygdom',from:'2026-12-20',to:'2027-01-02'};
 const missing=JSON.stringify(good);
 t.run('submitRequest({values:'+missing+'})');assert(t.node('#absence-error').textContent.includes('Vedhæft'));
 t.run('submitRequest({values:'+JSON.stringify({...good,attachment:{name:'bad.exe',size:10,type:'application/octet-stream'}})+'})');assert(t.node('#absence-error').textContent.includes('PDF'));
 t.run('submitRequest({values:'+JSON.stringify({...good,attachment:{name:'test.pdf',size:6*1024*1024,type:'application/pdf'}})+'})');assert(t.node('#absence-error').textContent.includes('5 MB'));
 t.run('syncForm({values:'+JSON.stringify({...good,attachment:{name:'test.pdf',size:100,type:'application/pdf'}})+'})');assert.equal(t.node('#absence-attachment').hidden,false);
 t.run('submitRequest({values:'+JSON.stringify({...good,attachment:{name:'test.pdf',size:100,type:'application/pdf'}})+'})');
 assert(html().includes('Din sygemelding er sendt')&&html().includes('Langvarig sygdom'));
 assert.equal(t.run('allRequests().length'),8);
 t.run('openDetail("local-absence-36")');assert(html().includes('test.pdf'));
 t.run('closeDetail();newRequest();syncForm({values:{type:"Sygdom",subtype:"Kortvarig sygdom",from:"2026-12-20",to:"2026-12-20"}})');assert.equal(t.node('#absence-attachment').hidden,true);
 t.run('submitRequest({values:{type:"Sygdom",subtype:"Kortvarig sygdom",from:"2026-12-20",to:"2026-12-20"}})');assert.equal(t.run('allRequests().length'),9);
 t.run('newRequest();submitRequest({values:{type:"Ferie",from:"2026-12-25",to:"2026-12-24"}})');assert(t.node('#absence-error').textContent.includes('gyldig periode'));
 t.run('submitRequest({values:{type:"Ferie",from:"2026-12-24",to:"2026-12-25"}})');assert.equal(t.run('allRequests().length'),10);
 const again=create('fravaer',layout,width,t.store);assert.equal(again.run('allRequests().length'),10);
}
for(const page of ['startside','vagtplan','vagtbytte','rapporter']){
 const t=create(page,'desktop',1280);assert(t.node('#app').innerHTML.includes('../fravaer/desktop.html'),page);
 const mobile=create(page,'mobile',390);assert(mobile.node('#app').innerHTML.includes('../fravaer/mobile.html'),page);
}
console.log('PASS: all five layouts, new request types and validation, file selection, details/status reasons, filtering, expansion, withdrawal, session data and navigation from all existing pages.');
for(const [layout,width] of [['desktop',1280],['mobile',390]]){
 const store={};
 const leave=create('fravaer',layout,width,store);
 const form={type:'Ferie',from:'2026-12-28',to:'2026-12-30'};
 leave.node('#absence-request-form').values=form;
 leave.run('newRequest('+JSON.stringify(form)+'); syncForm(document.querySelector("#absence-request-form"))');
 assert(leave.node('#absence-submit').disabled);
 assert(leave.node('#absence-conflicts').innerHTML.includes('2 planlagte vagter'));
 assert(leave.node('#absence-conflicts').innerHTML.includes('Vagtbytte eller vagtskift skal være godkendt'));
 leave.run('submitRequest({values:'+JSON.stringify(form)+'})');
 assert(leave.node('#absence-error').textContent.includes('Vagtbytte'));
 assert.equal(leave.run('allRequests().length'),7);
 leave.run('goCoverage("d28")');assert.equal(leave.location.assigned,'../vagtplan/'+layout+'.html');
 const calendar=create('vagtplan',layout,width,store);assert.equal(calendar.run('activeShift.id'),'d28');assert.equal(calendar.run('mode'),'swap');
 calendar.run('selectedPerson="Anders Jensen"');
 calendar.node('#modal').listeners.click({target:{closest:()=>({dataset:{modalAction:'send'}})}});
 assert(calendar.node('#modal-content').innerHTML.includes('Se anmodning'));
 assert.equal(calendar.run('MS.pendingShift("d28").coverage'),true);
 assert.equal(calendar.run('MS.coveredShift("d28")'),false);
 const waiting=create('fravaer',layout,width,store);assert(waiting.node('#absence-modal').open);assert(waiting.node('#absence-submit').disabled);
 assert(waiting.node('#absence-conflicts').innerHTML.includes('Afventer kollega'));
 calendar.node('#modal').listeners.click({target:{closest:()=>({dataset:{modalAction:'coverage-request'}})}});
 assert.equal(calendar.location.assigned,'../vagtbytte/'+layout+'.html');
 const swap=create('vagtbytte',layout,width,store);assert(swap.node('#app').innerHTML.includes('Simulér kollegaens accept'));
 swap.run('advanceCoverage()');assert(swap.node('#app').innerHTML.includes('Simulér lederens godkendelse'));
 assert.equal(swap.run('MS.coveredShift("d28")'),false);
 swap.run('advanceCoverage()');assert.equal(swap.run('MS.coveredShift("d28")'),true);
 const next=create('fravaer',layout,width,store);assert(next.node('#absence-modal').open);assert(next.node('#absence-submit').disabled);
 assert(next.node('#absence-conflicts').innerHTML.includes('Dækket')&&next.node('#absence-conflicts').innerHTML.includes('1 planlagt vagt'));
 next.node('#absence-request-form').values=form;next.run('goCoverage("d30")');
 const cal2=create('vagtplan',layout,width,store);cal2.run('selectedPerson="Emma Larsen"');cal2.node('#modal').listeners.click({target:{closest:()=>({dataset:{modalAction:'send'}})}});
 cal2.node('#modal').listeners.click({target:{closest:()=>({dataset:{modalAction:'coverage-request'}})}});
 const swap2=create('vagtbytte',layout,width,store);swap2.run('advanceCoverage();advanceCoverage()');
 const ready=create('fravaer',layout,width,store);assert.equal(ready.node('#absence-submit').disabled,false);assert(ready.node('#absence-conflicts').innerHTML.includes('Alle vagter er dækket'));
 ready.run('submitRequest({values:'+JSON.stringify(form)+'})');assert(ready.node('#app').innerHTML.includes('Din anmodning er sendt i demoen'));
 assert.equal(ready.run('MS.get("absenceDraft",null)'),null);
 const after=create('vagtplan',layout,width,store);after.run('day=date("2026-12-28");render()');assert(!after.run('periodShifts().some(s=>s.id==="d28"||s.id==="d30")'));
}
const multiStore={};
const multiLeave=create('fravaer','desktop',1280,multiStore);
multiLeave.node('#absence-request-form').values={type:'Personlig fri',from:'2026-12-07',to:'2026-12-07'};
multiLeave.run('newRequest({type:"Personlig fri",from:"2026-12-07",to:"2026-12-07"});goCoverage("d07")');
assert.equal(multiLeave.location.assigned,'../vagtbytte/desktop.html');
const mt=create('vagtbytte','desktop',1280,multiStore);
assert.equal(mt.run('kind'),'transfer');assert(mt.node('#request-modal').open);
assert(mt.node('#transfer-selection').innerHTML.includes('Sundkaj 9')&&mt.node('#transfer-selection').innerHTML.includes('Østerbro Gård'));
assert.equal(mt.run('transferSelection'),'d07');
mt.run('submitTransfer("Familieaftale")');assert.equal(mt.run('MS.pendingShift("d07").kind'),'transfer');
assert.equal(mt.run('MS.pendingShift("d07").status'),'Afventer godkendelse');
assert.equal(mt.run('MS.coveredShift("d07")'),false);
mt.run('openDetail(createdTransferId);decideTransfer(true)');assert(mt.run('MS.coveredShift("d07")'));
const multiReady=create('fravaer','desktop',1280,multiStore);assert.equal(multiReady.node('#absence-submit').disabled,false);
const sick=create('fravaer','desktop',1280);
sick.run('newRequest({type:"Sygdom",subtype:"Kortvarig sygdom",from:"2026-12-19",to:null,unknown:true})');
assert.equal(sick.node('#absence-submit').disabled,false);assert.equal(sick.node('#absence-end').disabled,true);
sick.run('submitRequest({values:{type:"Sygdom",subtype:"Kortvarig sygdom",from:"2026-12-19",unknown:"yes"}})');
assert(sick.run('allRequests().find(r=>r.id==="local-absence-36").to===null'));
sick.run('openDetail("local-absence-36")');assert(sick.node('#app').innerHTML.includes('Slutdato ukendt'));
sick.run('sicknessAction("extend");submitSicknessAction({dataset:{mode:"extend"},values:{subtype:"Langvarig sygdom",to:"2027-01-03"}})');
assert(sick.node('#sickness-error').textContent.includes('Vedhæft'));
sick.run('submitSicknessAction({dataset:{mode:"extend"},values:{subtype:"Langvarig sygdom",to:"2027-01-03",attachment:{name:"test.pdf",size:100,type:"application/pdf"}}})');
assert(sick.node('#app').innerHTML.includes('Sygemelding forlænget')&&sick.node('#app').innerHTML.includes('test.pdf'));
sick.run('sicknessAction("attach");submitSicknessAction({dataset:{mode:"attach"},values:{attachment:{name:"new.pdf",size:112,type:"application/pdf"}}})');
assert(sick.node('#app').innerHTML.includes('new.pdf')&&sick.node('#app').innerHTML.includes('Dokumentation vedhæftet'));
sick.run('sicknessAction("recover");submitSicknessAction({dataset:{mode:"recover"},values:{to:"2026-12-19"}})');
assert(sick.node('#app').innerHTML.includes('Raskmeldt')&&!sick.node('#app').innerHTML.includes('data-action="recover"'));
sick.run('closeDetail();newRequest({type:"Sygdom",subtype:"Kortvarig sygdom",from:"2026-12-22",to:"2026-12-22"});submitRequest({values:{type:"Sygdom",subtype:"Kortvarig sygdom",from:"2026-12-22",to:"2026-12-22"}})');
assert(sick.node('#app').innerHTML.includes('Din sygemelding er sendt i demoen'));
assert.equal(sick.run('requestConflicts({type:"Ferie",from:"2026-12-11",to:"2026-12-11"}).some(s=>s.id==="d10")'),true);
assert.equal(sick.run('requestConflicts({type:"Ferie",from:"2026-12-06",to:"2026-12-06"}).some(s=>s.id==="d05")'),false);
console.log('PASS: conflicting shifts block requests, draft preserved, pending/approved coverage steps, multi-location whole-shift transfer, calendar removal, open-ended sickness, extensions, attachment and recovery, overnight overlap and sickness bypass.');
for(const [layout,width] of [['desktop',1280],['desktop',390],['mobile',320],['mobile',390]]){
 const store={};
 const home=create('startside',layout,width,store);
 assert(home.node('#app').innerHTML.includes('notifications-menu'));
 home.run('show("swap")');
 assert(home.node('#start-modal').open);
 let initial=home.node('#start-modal-content').innerHTML;
 assert(initial.includes('Byt vagt')&&!initial.includes('Overdrag vagt')&&!initial.includes('Her fortsætter'));
 assert.equal((initial.match(/data-modal-action="begin-swap"/g)||[]).length,1);
 home.node('#start-modal').listeners.click({target:{closest:()=>({dataset:{modalAction:'begin-swap'}})}});
 const picker=home.node('#start-modal-content').innerHTML;
 assert(picker.includes('Byt med en kollega')&&picker.includes('colleague-search')&&picker.includes('Send anmodning'));
 assert(home.node('#colleagues').innerHTML.includes('Anders Jensen'));
 home.node('#start-modal').listeners.input({target:{id:'colleague-search',value:'Camilla'}});
 assert(home.node('#colleagues').innerHTML.includes('Camilla Nielsen')&&!home.node('#colleagues').innerHTML.includes('Anders Jensen'));
 home.node('#start-modal').listeners.change({target:{name:'person',value:'Camilla Nielsen'}});
 assert.equal(home.node('[data-modal-action="send"]').disabled,false);
 home.node('#start-modal').listeners.click({target:{closest:()=>({dataset:{modalAction:'send'}})}});
 assert(home.node('#start-modal-content').innerHTML.includes('Anmodning sendt'));
 assert.equal(home.run('MS.pendingShift("n27").colleague'),'Camilla Nielsen');
 assert(home.node('#app').innerHTML.includes('Afventer svar fra Camilla Nielsen'));
 const cal=create('vagtplan',layout,width,store);
 assert.equal(cal.run('status(shifts.find(s=>s.id==="n27"))'),'Planlagt');
 assert.equal(cal.run('MS.shiftRequest(shifts.find(s=>s.id==="n27")).filterValue'),'Afventer svar');
 assert.equal(cal.run('eligible(shifts.find(s=>s.id==="n27"))'),false);
 const requests=create('vagtbytte',layout,width,store);
 assert(requests.node('#app').innerHTML.includes('Camilla Nielsen'));
 requests.run('openDetail(MS.pendingShift("n27").id)');
 assert(requests.node('#app').innerHTML.includes('Camilla Nielsen')&&requests.node('#app').innerHTML.includes('Afventer kollega'));
 requests.run('cancelSelected()');
 const updated=create('startside',layout,width,store);
 assert(updated.run('startSwapEligible()'));
 updated.run('show("swap");selectedPerson="Daniel Hansen";dialog="swap-picker";render()');
 assert(updated.node('#start-modal-content').innerHTML.includes('Byt med en kollega'));
 updated.run('closeStartModal()');assert.equal(updated.node('#start-modal').open,false);
 for(let i=0;i<9;i++){
  updated.run('change('+i+')');assert(updated.node('#app').innerHTML.includes('notifications-menu'),i);
 }
 updated.run('change(4);report="Test report";submitReport()');
 assert.equal(updated.run('s'),5);
 const reports=create('rapporter',layout,width,store);
 assert(reports.run('allReports().some(r=>r.text==="Test report")'));
}
const noticesStore={};
const noticeHome=create('startside','desktop',1280,noticesStore);
assert(noticeHome.run('MS.notifications().some(n=>n.id==="change-n30")'));
assert(noticeHome.run('MS.notifications().some(n=>n.id==="report-n24")'));
noticeHome.run('MS.openNotification("change-n30")');
assert.equal(noticeHome.location.assigned,'../vagtplan/desktop.html');
const noticeCalendar=create('vagtplan','desktop',1280,noticesStore);
assert.equal(noticeCalendar.run('activeShift.id'),'n30');
assert(noticeCalendar.run('MS.notifications().find(n=>n.id==="change-n30").read'));
noticeCalendar.run('MS.openNotification("report-n24")');
const reportCalendar=create('vagtplan','desktop',1280,noticesStore);
assert.equal(reportCalendar.run('activeShift.id'),'n24');
reportCalendar.run('MS.recordReport("n24","Østerbro Gård","Test from calendar","2026-11-24T16:01:00","2026-11-24T16:02:00")');
assert(!reportCalendar.run('MS.notifications().some(n=>n.id==="report-n24")'));
console.log('PASS: shared Startside picker, submit/cancel persistence, all nine states, report persistence, shared notifications and deep links.');


// New direct whole-shift flow and status-first detail layout.
for(const [layout,width] of [['desktop',1280],['desktop',390],['mobile',320],['mobile',390]]){
 const store={};
 const calendar=create('vagtplan',layout,width,store);
 calendar.run('openShift("n01")');
 const detail=calendar.node('#modal-content').innerHTML;
 assert(detail.indexOf('shift-detail-status')<detail.indexOf('shift-summary')&&detail.includes('Gennemført'));
 assert.equal((detail.match(/shift-detail-status/g)||[]).length,1);
 const req=create('vagtbytte',layout,width,store);
 assert(!req.node('#app').innerHTML.includes('Anmod om vagtskift'));
 req.node('#app').listeners.click({target:{closest:()=>({dataset:{action:'switch'}})}});
 assert(req.node('#app').innerHTML.includes('Anmod om vagtskift'));
 req.run('openTransfer()');
 assert(req.node('#transfer-submit').disabled);
 assert(req.run('availableTransfers().some(s=>s.id==="d07")'));
 assert(!req.run('availableTransfers().some(s=>s.id==="n01")'));
 req.run('selectTransfer("d07")');
 assert(!req.node('#transfer-submit').disabled&&req.node('#transfer-selection').innerHTML.includes('Sundkaj 9')&&req.node('#transfer-selection').innerHTML.includes('LSS'));
 assert(!req.node('#request-modal-content').innerHTML.includes('colleague-search'));
 req.run('submitTransfer("Test grund")');
 assert(req.node('#request-modal-content').innerHTML.includes('Anmodning sendt'));
 assert(req.run('MS.pendingShift("d07").managerDirect'));
 assert.equal(req.run('MS.pendingShift("d07").colleague'),null);
 assert.equal(req.run('MS.pendingShift("d07").status'),'Afventer godkendelse');
 assert(!req.run('MS.transferEligible(shifts.find(s=>s.id==="d07"))'));
 assert(req.run('MS.shiftStatus(shifts.find(s=>s.id==="d07"))')==='Planlagt');
 assert(req.run('MS.shiftRequest(shifts.find(s=>s.id==="d07")).filterValue')==='Afventer godkendelse');
 req.run('openDetail(createdTransferId)');
 assert(req.node('#app').innerHTML.includes('Sendt til ledelsen')&&!req.node('#app').innerHTML.includes('Afventer at en kollega'));
 req.run('openModal("shift")');
 const modal=req.node('#request-modal-content').innerHTML;
 assert(modal.indexOf('shift-detail-status')<modal.indexOf('shift-summary'));
 req.run('decideTransfer(false)');
 assert(req.node('#app').innerHTML.includes('Afvist af leder'));
 assert(req.run('MS.transferEligible(shifts.find(s=>s.id==="d07"))'));
 req.run('closeDetail();openTransfer();selectTransfer("d07");submitTransfer("");openDetail(createdTransferId);decideTransfer(true)');
 assert(req.run('MS.coveredShift("d07")'));
 assert(req.run('MS.notifications().some(n=>n.title==="Dit vagtskift er godkendt")'));
 const after=create('vagtplan',layout,width,store);after.run('day=date("2026-12-07");render()');
 assert(!after.run('periodShifts().some(s=>s.id==="d07")'));
 req.run('closeDetail();openTransfer();selectTransfer("n27");submitTransfer("");openDetail(createdTransferId)');
 const home=create('startside',layout,width,store);
 assert(home.node('#app').innerHTML.includes('Vagtskift afventer godkendelse'));
 assert(!home.run('startSwapEligible()'));
 req.run('cancelSelected()');
 const updated=create('startside',layout,width,store);
 assert(updated.run('startSwapEligible()'));
}
console.log('PASS: status-first details on both entry points; whole-shift selector, direct manager workflow, duplicates blocked, rejection / cancellation recovery, approved removal, notifications and absence integration.');

// Shared page actions and filter alignment (DOM order mirrors visual order).
for(const [layout,width] of [['desktop',1280],['desktop',390],['mobile',320],['mobile',390]]){
 const actions=t=>[...t.node('#app').innerHTML.matchAll(/data-action="(switch|new-transfer|new|filter)"/g)].map(m=>m[1]);
 const swap=create('vagtbytte',layout,width);
 assert.deepEqual(actions(swap),['switch','filter']);
 assert(!swap.node('#app').innerHTML.includes('Min vagtplan'));
 swap.node('#app').listeners.click({target:{closest:()=>({dataset:{action:'switch'}})}});
 assert.deepEqual(actions(swap),['switch','new-transfer','filter']);
 assert(!swap.node('#app').innerHTML.includes('Min vagtplan'));
 const absence=create('fravaer',layout,width);
 assert.deepEqual(actions(absence),['new','filter']);
 const reports=create('rapporter',layout,width),calendar=create('vagtplan',layout,width);
 assert.deepEqual(actions(reports),['filter']);
 assert.deepEqual(actions(calendar),['filter']);
 for(const t of [swap,absence,reports,calendar]){
  assert(t.node('#app').innerHTML.includes('class="outline filter-control '));
  t.node('#app').listeners.click({target:{closest:()=>({dataset:{action:'filter'}})}});
  assert(t.node('#app').innerHTML.includes('data-action="filter" aria-expanded="true"'));
  t.node('#app').listeners.click({target:{closest:()=>({dataset:{action:'filter'}})}});
  assert(t.node('#app').innerHTML.includes('data-action="filter" aria-expanded="false"'));
 }
 absence.run('openDetail("a35");withdrawDialog()');
 assert(absence.node('#absence-modal-content').innerHTML.includes('class="primary destructive" data-modal-action="confirm-withdraw"'));
 swap.run('kind="swap";openDetail("sample-25");openModal("cancel")');
 assert(swap.node('#request-modal-content').innerHTML.includes('class="primary destructive" data-modal-action="confirm-cancel"'));
 // Contextual Vagtplan links still exist for incomplete reports.
 assert(reports.node('#app').innerHTML.includes('Gå til vagtplan'));
}
console.log('PASS: shared neutral filters, rightmost action order, no redundant Vagtplan buttons, contextual navigation and destructive action styling.');

// Month / week hierarchy and overnight date ranges retain distinct layouts.
for(const [layout,width] of [['desktop',1280],['desktop',800],['desktop',390],['mobile',320],['mobile',390]]){
 const calendar=create('vagtplan',layout,width);
 const month=calendar.run('eventCard(shifts.find(s=>s.id==="n01"))');
 assert(month.indexOf('event-head')<month.indexOf('shift-time'));
 assert(month.indexOf('month-status')<month.indexOf('shift-time'));
 assert(month.includes('title="Gennemført"')&&!month.includes('week-status'));
 const planned=calendar.run('eventCard(shifts.find(s=>s.id==="n27"))');
 assert(planned.includes('month-status')&&planned.includes('title="Planlagt"')&&planned.includes('title="Firmabil"'));
 const week=calendar.run('eventCard(shifts.find(s=>s.id==="n27"),true)');
 assert(week.indexOf('week-status')<week.indexOf('event-label'));
 assert(week.includes('week-duration')&&week.includes('8 timer')&&week.includes('week-type')&&week.includes('Dagvagt'));
 assert(week.includes('title="Uniform"')&&week.includes('title="Nøgler og adgangskort"')&&week.includes('title="Firmabil"'));
 assert(!week.includes('Tilsyn')&&!week.includes('Flere uniformstyper'));
 const overnight=calendar.run('eventCard(shifts.find(s=>s.id==="n28"),true)');
 assert(overnight.includes('Aftenvagt')&&overnight.includes('overnight')&&overnight.includes('multi-day'));
 calendar.run('view="Uge";day=date("2026-11-27");render()');
 const weekView=calendar.run('calendar()');
 assert(weekView.includes('week-status')&&weekView.includes('Rapport mangler'));
 assert(!weekView.includes('Adgangskontrol')&&!weekView.includes('Flere uniformstyper')&&!weekView.includes('Eventuniform'));
 if(width<768||layout==='mobile')assert(weekView.includes('mobile-week-item')&&!weekView.includes('shift-list-card'));
 calendar.run('view="Liste";render()');
 const list=calendar.run('listCard(shifts.find(s=>s.id==="n10"))');
 assert(list.includes('class="list-date-number date-range">10–11</strong>'));
 assert(list.includes('Nattetilsyn')&&list.includes('Vinteruniform')&&list.includes('Nøgler og adgangskort'));
 calendar.run('openShift("n27")');
 assert(calendar.node('#modal-content').innerHTML.includes('Vagtopgave')&&calendar.node('#modal-content').innerHTML.includes('Lokation A'));
}
assert(read('vagtplan/style.css').includes('white-space:nowrap;word-break:normal;overflow-wrap:normal'));
console.log('PASS: month status icons at top-right, week status first and simplified labelled type/equipment, mobile week agenda, nonwrapping overnight date ranges, preserved list and details.');

// Shared category / item hierarchy in every Vagtdetaljer entry point.
for(const [layout,width] of [['desktop',1280],['desktop',390],['mobile',320],['mobile',390]]){
 const cal=create('vagtplan',layout,width);
 cal.run('openShift("n28")');
 const markup=cal.node('#modal-content').innerHTML;
 for(const [ic,label] of [['clipboard','Opgave'],['shirt','Uniform'],['briefcase','Udstyr']]){
  assert(markup.includes('<div class="shift-field-label">'+cal.run('icon("'+ic+'")')+'<span>'+label+'</span></div>'));
 }
 assert(markup.includes('<li class="shift-equipment-item">'+cal.run('icon("key")')+'<span>Nøgler og adgangskort</span></li>'));
 assert(markup.includes('<summary>'+cal.run('icon("file")')+'<span>Vagtinstruktioner</span>'));
 assert(markup.includes('Eventvagt')&&markup.includes('Eventuniform'));
 assert(!markup.includes('Lommelygte')&&!markup.includes('Radio'));
 const same=create('vagtbytte',layout,width);
 const cross=same.run('shiftModalBody({shift:shifts.find(s=>s.id==="n28")})');
 assert(cross.includes(cal.run('MS.shiftLocationDetails(shifts.find(s=>s.id==="n28"))')));
 assert(cal.run('calendarLegend().includes("Nøgler og adgangskort")'));
 assert(!cal.run('calendarLegend().includes(">Udstyr</")'));
 cal.run('openShift("n27")');
 const multi=cal.node('#modal-content').innerHTML;
 assert.equal((multi.match(/class="shift-location"/g)||[]).length,3);
 assert(multi.includes('Lokation A')&&multi.includes('Lokation B')&&multi.includes('Lokation C'));
 assert(multi.includes('Eventuniform')&&multi.includes('Vinteruniform'));
 // Extra test item data is not added to the actual demo.
 assert(cal.run('MS.shiftLocationDetails({...shifts[0],equipment:[{icon:"radio",label:"Radio"},{icon:"flashlight",label:"Lommelygte"}]}).includes("Radio")'));
 assert(cal.run('MS.shiftLocationDetails({...shifts[0],equipment:[]}).includes("Intet særligt udstyr")'));
}
console.log('PASS: shared location details, top-aligned category labels, specific equipment icons, unchanged shift equipment, multi-location fields and scalable optional items.');

// Final consistency refinement: primary state is independent of request progress.
for(const [layout,width] of [['desktop',1280],['desktop',390],['mobile',320],['mobile',390]]){
 const store={};
 const c=create('vagtplan',layout,width,store);
 c.run('MS.recordSwap("n27","Camilla Nielsen",MS.demoNow().toISOString());requests=MS.get("swapRequests",{});render()');
 assert.equal(c.run('status(shifts.find(s=>s.id==="n27"))'),'Planlagt');
 assert(c.run('eventCard(shifts.find(s=>s.id==="n27"))').includes('pending-indicator'));
 assert(c.run('eventCard(shifts.find(s=>s.id==="n27"),true)').includes('Vagtbytte afventer'));
 c.run('statusFilter="Afventer svar"');assert(c.run('periodShifts().some(s=>s.id==="n27")'));
 c.run('statusFilter="Planlagt"');assert(c.run('periodShifts().some(s=>s.id==="n27")'));
 c.run('openShift("n27")');assert(c.node('#modal-content').innerHTML.includes('Du har fortsat vagten'));
 assert(c.run('MS.statusMarkup("Afvist").includes("request-status rejected")'));
 assert(c.run('MS.statusMarkup("Godkendt").includes("request-status approved")'));
 c.run('view="Liste";day=date("2028-01-01");render()');assert(c.node('#app').innerHTML.includes('Ingen resultater')&&c.node('#app').innerHTML.includes('Nulstil filtre'));
 c.run('openShift("n24")');c.node('#modal').listeners.click({target:{closest:()=>({dataset:{modalAction:'write-report'}})}});
 c.node('#modal').listeners.input({target:{id:'calendar-report',value:'Kladde til rapport'}});
 const reopened=create('vagtplan',layout,width,store);reopened.run('openShift("n24")');reopened.node('#modal').listeners.click({target:{closest:()=>({dataset:{modalAction:'write-report'}})}});
 assert(reopened.node('#modal-content').innerHTML.includes('Kladde til rapport'));
 reopened.node('#modal').listeners.click({target:{closest:()=>({dataset:{modalAction:'submit-report'}})}});
 assert(!reopened.run('MS.get("calendarReportDrafts",{}).n24'));
 const a=create('fravaer',layout,width,store);a.run('newRequest();syncForm({values:{type:"Ferie",from:"2027-03-01",to:"2027-03-03"}})');
 const a2=create('fravaer',layout,width,store);assert(a2.node('#absence-modal').open);assert(a2.node('#absence-modal-content').innerHTML.includes('2027-03-03'));
 a2.node('#absence-modal').listeners.cancel();assert.equal(a2.run('MS.get("absenceDraft",null)'),null);
 const v=create('vagtbytte',layout,width,store);v.run('kind="transfer";MS.set("requestKind","transfer");openTransfer();selectTransfer("d07")');v.node('#transfer-reason').value='Kladde til vagtskift';v.run('saveTransferDraft()');
 const v2=create('vagtbytte',layout,width,store);assert(v2.node('#request-modal').open);assert(v2.node('#request-modal-content').innerHTML.includes('Kladde til vagtskift'));assert.equal(v2.run('transferSelection'),'d07');
 v2.node('#request-modal').close();assert.equal(v2.run('MS.get("transferDraft",null)'),null);
}
console.log('PASS: independent shift/request states, shared badge semantics and empty results, pending status filters, report/absence/transfer draft restoration and cleanup.');
