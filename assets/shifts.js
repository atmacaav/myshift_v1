/* Shared demonstration shift records. */
const places = {
  LSS: ['#26916d','#e8f5ee','Eksempelvej 12'],
  'Sundkaj 9': ['#be477c','#fceef4','Sundkaj 9'],
  'Østerbro Gård': ['#168da5','#e8f6f8','Eksempelvej 24'],
  'Test Lokation': ['#8960c5','#f3eefa','Eksempelvej 36'],
  'Lokation A': ['#26916d','#e8f5ee','Eksempelvej 12'],
  'Lokation B': ['#168da5','#e8f6f8','Eksempelvej 24'],
  'Lokation C': ['#be477c','#fceef4','Eksempelvej 36']
};
const mk = (id,location,day,start,end,type='Dagvagt',task='Tilsyn',uniform='Vinteruniform',options={}) =>
  ({id,location,day,start,end,type,task,uniform,...options});
const shifts = [
  mk('n01','LSS','2026-11-02','08:00','16:00','Dagvagt','Tilsyn','Sommeruniform',{status:'Gennemført'}),
  mk('n07','Østerbro Gård','2026-11-07','08:00','16:00','Dagvagt','Adgangskontrol','Vinteruniform',{status:'Gennemført'}),
  mk('n10','Test Lokation','2026-11-10','22:00','06:00','Nattevagt','Nattetilsyn','Vinteruniform',{endDay:'2026-11-11',status:'Gennemført'}),
  mk('n13','Sundkaj 9','2026-11-13','17:00','00:00','Aftenvagt','Eventvagt','Eventuniform',{endDay:'2026-11-14',status:'Gennemført'}),
  mk('n16','LSS','2026-11-16','08:00','16:00','Dagvagt','Tilsyn','Vinteruniform',{status:'Gennemført'}),
  mk('n21','Test Lokation','2026-11-21','22:00','06:00','Nattevagt','Nattetilsyn','Vinteruniform',{endDay:'2026-11-22',status:'Gennemført',car:true}),
  mk('n24','Østerbro Gård','2026-11-24','08:00','16:00','Dagvagt','Adgangskontrol','Vinteruniform',{status:'Rapport mangler'}),
  mk('n27','Lokation A','2026-11-27','08:00','16:00','Dagvagt','Tilsyn','Flere uniformstyper',{multi:[['Lokation A','08:00 – 10:30','Vinteruniform'],['Lokation B','11:00 – 13:00','Vinteruniform'],['Lokation C','13:30 – 16:00','Eventuniform']],car:true}),
  mk('n28','Sundkaj 9','2026-11-28','17:00','00:00','Aftenvagt','Eventvagt','Eventuniform',{endDay:'2026-11-29'}),
  mk('n30','LSS','2026-11-30','08:00','16:00','Dagvagt','Adgangskontrol','Byggepladsuniform',{previous:'06:00 – 14:00'}),
  mk('d01','LSS','2026-12-01','08:00','16:00','Dagvagt','Tilsyn','Sommeruniform'),
  mk('d02','Østerbro Gård','2026-12-02','08:00','16:00','Dagvagt','Adgangskontrol'),
  mk('d04','LSS','2026-12-04','08:00','16:00'),
  mk('d05','Sundkaj 9','2026-12-05','17:00','00:00','Aftenvagt','Eventvagt','Eventuniform',{endDay:'2026-12-06'}),
  mk('d07','Sundkaj 9','2026-12-07','08:00','16:00','Dagvagt','Rundering','Flere uniformstyper',{multi:[['Sundkaj 9','08:00 – 10:30','Sommeruniform'],['Østerbro Gård','11:00 – 13:00','Vinteruniform'],['LSS','13:30 – 16:00','Vinteruniform']],car:true}),
  mk('d08','Test Lokation','2026-12-08','00:00','06:00','Nattevagt','Nattetilsyn'),
  mk('d09','LSS','2026-12-09','08:00','16:00','Dagvagt','Adgangskontrol','Byggepladsuniform',{previous:'06:00 – 14:00'}),
  mk('d10','Test Lokation','2026-12-10','22:00','06:00','Nattevagt','Nattetilsyn','Vinteruniform',{endDay:'2026-12-11',car:true}),
  mk('d16','LSS','2026-12-16','08:00','16:00'),
  mk('d22','Test Lokation','2026-12-22','00:00','06:00','Nattevagt','Nattetilsyn'),
  mk('d28','LSS','2026-12-28','08:00','16:00'),
  mk('d30','Østerbro Gård','2026-12-30','08:00','18:00')
];
