import {eventIcon} from './event-types.js?v=7';
const element=(tag,className,text)=>{const el=document.createElement(tag);if(className)el.className=className;if(text!==undefined)el.textContent=text;return el;};
export function eventCard(event,{preview=false}={}){
  const card=element('article','club-event-card');
  const picture=element('div','event-picture');
  if(event.image){const image=element('img');image.src=event.image;image.alt=event.title||'Imagen del evento';image.loading='lazy';image.decoding='async';picture.append(image);}else picture.append(element('span','event-image-placeholder','Selecciona una imagen'));
  const body=element('div','event-card-body');const meta=element('div','event-meta');
  const icon=element('span','event-icon');icon.innerHTML=eventIcon(event.icon);meta.append(icon);
  let date='Fecha por anunciar';if(event.date){try{date=new Intl.DateTimeFormat('es-MX',{dateStyle:'long',timeZone:'UTC'}).format(new Date(event.date+'T12:00:00Z'));}catch{}}
  const time=element('time','',date);if(event.date)time.dateTime=event.date;meta.append(time);
  body.append(meta,element('h3','',event.title||'El título de tu evento'),element('p','event-description',event.description||'Aquí verás la descripción antes de publicar tu anuncio.'));
  if(!preview){const link=element('a','text-link','Pedir informes');link.href='https://wa.me/525547668637?text='+encodeURIComponent('Hola, quisiera información sobre el evento «'+event.title+'» del Club Campestre Teotihuacán.');body.append(link);}
  card.append(picture,body);return card;
}
async function fetchEvents(){
  const response=await fetch('/ClubCampestres/api/events',{cache:'no-store'});
  if(response.status===404||!response.headers.get('content-type')?.includes('application/json')){
    const staticResponse=await fetch('/ClubCampestres/assets/events-data.json',{cache:'no-store'});if(!staticResponse.ok)throw new Error('No se pudo consultar la agenda.');return await staticResponse.json();
  }
  if(!response.ok)throw new Error('No se pudo consultar la agenda.');return await response.json();
}
const sections=[...document.querySelectorAll('[data-events-section]')];
export async function refreshEvents(){
  if(!sections.length)return;
  try{
    const data=await fetchEvents();
    for(const section of sections){const events=data.events.slice(0,Number(section.dataset.limit)||Infinity);section.querySelector('[data-events-list]').replaceChildren(...events.map(event=>eventCard(event)));section.querySelector('[data-events-status]').textContent=events.length?'':'Pronto anunciaremos nuevas fechas. Vuelve a visitarnos para descubrir los próximos encuentros.';section.querySelector('[data-events-retry]').hidden=true;}
  }catch{for(const section of sections){section.querySelector('[data-events-status]').textContent='La agenda no está disponible en este momento. Puedes volver a intentarlo o contactar al club.';section.querySelector('[data-events-retry]').hidden=false;}}
}
sections.forEach(section=>section.querySelector('[data-events-retry]').addEventListener('click',refreshEvents));
if(sections.length){refreshEvents();addEventListener('focus',refreshEvents);if('BroadcastChannel'in window)new BroadcastChannel('cct-events').onmessage=refreshEvents;}
