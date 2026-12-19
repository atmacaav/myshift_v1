/* Shared example report records for Mine rapporter and Vagtplan. */
const makeReportSample=(number,shiftId,text,started,submitted,status,approved)=>({id:'sample-report-'+number,number,shiftId,text,started,submitted,status,approved,location:shifts.find(s=>s.id===shiftId).location});
const reportSamples=[
 makeReportSample(204,'n21','Rundering gennemført på alle aftalte områder. Kunden bad om et ekstra tjek af kælderen. Ingen forhold at bemærke.','2026-11-22T06:02:00','2026-11-22T06:10:00','Afventer godkendelse'),
 makeReportSample(203,'n16','Kontrollerede adgangsforhold og udførte planlagt tilsyn. Ingen hændelser under vagten.','2026-11-16T16:05:00','2026-11-16T16:12:00','Godkendt','2026-11-17T09:00:00'),
 makeReportSample(202,'n13','Eventvagt gennemført. Hovedindgangen blev kontrolleret ved afslutning, og udstyr blev afleveret.','2026-11-14T00:04:00','2026-11-14T00:12:00','Godkendt','2026-11-14T09:30:00'),
 makeReportSample(201,'n10','Alarm ved port B. Porten blev efterset, og alarmen blev nulstillet. Ingen yderligere hændelser.','2026-11-11T06:05:00','2026-11-11T06:14:00','Godkendt','2026-11-11T12:15:00'),
 makeReportSample(200,'n07','Adgangskontrol gennemført uden bemærkninger. Alle nøgler og adgangskort blev kontrolleret.','2026-11-07T16:00:00','2026-11-07T16:07:00','Godkendt','2026-11-09T08:30:00'),
 makeReportSample(199,'n01','Tilsyn og rundering gennemført. Adgangsforhold kontrolleret, ingen hændelser registreret.','2026-11-02T16:03:00','2026-11-02T16:09:00','Godkendt','2026-11-03T08:40:00')
];
