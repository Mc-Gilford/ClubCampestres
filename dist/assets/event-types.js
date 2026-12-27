export const eventIcons={
  calendar:{label:'Calendario',path:'<rect x="4" y="6" width="16" height="15" rx="2"/><path d="M8 3v6m8-6v6M4 11h16"/>'},
  music:{label:'Música',path:'<path d="M9 18V5l11-2v13M9 8l11-2"/><ellipse cx="6" cy="18" rx="3" ry="3"/><ellipse cx="17" cy="16" rx="3" ry="3"/>'},
  dining:{label:'Gastronomía',path:'<circle cx="14" cy="12" r="6"/><path d="M3 3v8h3V3m-1 8v10m16-18v18"/>'},
  heart:{label:'Celebración',path:'<path d="M20 5c-3-3-6-1-8 1-2-2-5-4-8-1-5 5 2 11 8 16 6-5 13-11 8-16Z"/>'},
  leaf:{label:'Naturaleza',path:'<path d="M20 3C9 3 3 7 5 15c2 7 12 6 14-2 1-4 1-7 1-10ZM4 21l10-11"/>'},
  sparkle:{label:'Especial',path:'<path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3 3-7Zm8 0v4m-2-2h4"/>'},
  trophy:{label:'Deportes',path:'<path d="M8 3h8v7a4 4 0 0 1-8 0V3Zm0 2H3v3a5 5 0 0 0 5 5m8-8h5v3a5 5 0 0 1-5 5m-4 1v6m-5 1h10"/>'},
  people:{label:'Comunidad',path:'<circle cx="9" cy="7" r="4"/><path d="M2 21v-3a7 7 0 0 1 14 0v3m1-18a4 4 0 0 1 0 8m2 3a6 6 0 0 1 3 5v2"/>'}
};
export function eventIcon(key){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(eventIcons[key]||eventIcons.calendar).path+'</svg>';}
