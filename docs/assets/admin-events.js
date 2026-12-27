import {eventIcons,eventIcon} from './event-types.js?v=7';
import {eventCard} from './events.js?v=7';
const login=document.querySelector('#admin-login');
if(login){
  const workspace=document.querySelector('#admin-workspace'),message=document.querySelector('#admin-message'),editor=document.querySelector('#event-editor'),preview=document.querySelector('[data-event-preview]'),list=document.querySelector('[data-admin-events]'),filter=document.querySelector('#events-filter'),save=document.querySelector('#save-event'),cancel=document.querySelector('#cancel-edit'),dialog=document.querySelector('#delete-event-dialog');
  let csrf=null,events=[],editing=null,selectedIcon='calendar',imageURL='',imageRevision=0,busy=false,deleting=null;
  const announce=(text,error=false)=>{message.textContent=text;message.classList.toggle('is-error',error);};
  async function api(path,options={}){
    const response=await fetch(path,{credentials:'same-origin',...options,headers:{'Content-Type':'application/json',...(csrf?{'X-CSRF-Token':csrf}:{}),...options.headers}});
    if(!response.headers.get('content-type')?.includes('application/json'))throw new Error('El administrador necesita el servidor Node.js incluido en el proyecto. Consulta README.md para ejecutarlo.');
    const data=await response.json();if(!response.ok){if(response.status===401&&path!=='/ClubCampestres/api/admin/login'){workspace.hidden=true;login.hidden=false;}throw new Error(data.error||'No se pudo completar la operación.');}return data;
  }
  const options=document.querySelector('[data-icon-options]');
  for(const [key,item]of Object.entries(eventIcons)){
    const label=document.createElement('label');const radio=document.createElement('input');radio.type='radio';radio.name='icon';radio.value=key;radio.checked=key===selectedIcon;
    const symbol=document.createElement('span');symbol.innerHTML=eventIcon(key);const text=document.createElement('span');text.textContent=item.label;label.append(radio,symbol,text);options.append(label);
    radio.addEventListener('change',()=>{selectedIcon=key;renderPreview();});
  }
  function renderPreview(){preview.replaceChildren(eventCard({title:editor.elements.title.value,description:editor.elements.description.value,date:editor.elements.date.value,icon:selectedIcon,image:imageURL||editing?.image},{preview:true}));save.textContent=editing?'Guardar cambios':editor.elements.status.value==='draft'?'Guardar borrador':'Publicar evento';}
  function cleanImage(){imageRevision++;if(imageURL.startsWith('blob:'))URL.revokeObjectURL(imageURL);imageURL='';}
  function resetEditor(){editing=null;cleanImage();editor.reset();selectedIcon='calendar';options.querySelector('[value=calendar]').checked=true;document.querySelector('#editor-title').textContent='Nuevo evento';cancel.hidden=true;renderPreview();}
  function startEdit(event){if(busy)return;editing=event;cleanImage();editor.reset();editor.elements.title.value=event.title;editor.elements.description.value=event.description;editor.elements.date.value=event.date;editor.elements.status.value=event.status==='deleted'?'draft':event.status;selectedIcon=event.icon;options.querySelector('[value="'+selectedIcon+'"]').checked=true;document.querySelector('#editor-title').textContent=event.status==='deleted'?'Recuperar evento':'Editar evento';cancel.hidden=false;renderPreview();editor.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth',block:'start'});editor.elements.title.focus({preventScroll:true});}
  const button=(text,action,css='btn btn-outline')=>{const b=document.createElement('button');b.type='button';b.className=css;b.textContent=text;b.addEventListener('click',action);return b;};
  function renderList(){
    const shown=events.filter(event=>filter.value==='active'?event.status!=='deleted':event.status===filter.value);
    const nodes=shown.map(event=>{
      const row=document.createElement('article');row.className='admin-event-row';const img=document.createElement('img');img.src=event.image;img.alt='';img.loading='lazy';
      const body=document.createElement('div'),title=document.createElement('h3'),state=document.createElement('p');title.textContent=event.title;state.textContent=({published:'Publicado',draft:'Borrador',deleted:'En papelera'})[event.status]+(event.date?' · '+event.date:'');body.append(title,state);
      const actions=document.createElement('div');actions.className='admin-row-actions';actions.append(button(event.status==='deleted'?'Recuperar':'Editar',()=>startEdit(event)));
      if(event.status!=='deleted')actions.append(button('Eliminar',()=>{if(busy)return;deleting=event;dialog.querySelector('[data-delete-title]').textContent=event.title;dialog.showModal();}));
      row.append(img,body,actions);return row;
    });
    if(!nodes.length){const empty=document.createElement('p');empty.className='events-empty';empty.textContent='No hay eventos en esta vista.';nodes.push(empty);}list.replaceChildren(...nodes);
  }
  async function loadEvents(){events=(await api('/ClubCampestres/api/admin/events')).events;renderList();}
  function broadcast(){if('BroadcastChannel'in window){const channel=new BroadcastChannel('cct-events');channel.postMessage('updated');channel.close();}}
  async function signedIn(data){csrf=data.csrf;login.hidden=true;workspace.hidden=false;document.querySelector('[data-admin-user]').textContent=data.user;await loadEvents();resetEditor();announce('Listo. Crea tu primer anuncio o edita uno existente.');}
  login.addEventListener('submit',async event=>{event.preventDefault();const submit=login.querySelector('button');submit.disabled=true;try{await signedIn(await api('/ClubCampestres/api/admin/login',{method:'POST',body:JSON.stringify({user:login.elements.user.value,password:login.elements.password.value})}));login.elements.password.value='';}catch(error){announce(error.message,true);}finally{submit.disabled=false;}});
  editor.addEventListener('input',renderPreview);
  editor.elements.image.addEventListener('change',async()=>{
    cleanImage();const revision=imageRevision;const file=editor.elements.image.files[0];if(!file){renderPreview();return;}
    if(file.size>5*1024*1024||!['image/jpeg','image/png','image/webp'].includes(file.type)){editor.elements.image.value='';announce('Selecciona una imagen JPG, PNG o WebP de hasta 5 MB.',true);renderPreview();return;}
    imageURL=URL.createObjectURL(file);const probe=new Image();probe.src=imageURL;
    try{await probe.decode();if(revision!==imageRevision)return;renderPreview();announce('Imagen preparada. Revisa el anuncio antes de guardarlo.');}catch{if(revision!==imageRevision)return;cleanImage();editor.elements.image.value='';renderPreview();announce('No se pudo abrir esta imagen. Elige otro archivo.',true);}
  });
  async function encoded(file){return await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve({data:String(reader.result).split(',')[1]});reader.onerror=()=>reject(new Error('No se pudo leer la imagen.'));reader.readAsDataURL(file);});}
  editor.addEventListener('submit',async event=>{
    event.preventDefault();if(busy)return;const file=editor.elements.image.files[0];if(!editing&&!file){announce('Selecciona la imagen de tu evento.',true);editor.elements.image.focus();return;}
    const input={title:editor.elements.title.value,description:editor.elements.description.value,date:editor.elements.date.value,status:editor.elements.status.value,icon:selectedIcon,...(editing?{version:editing.version}:{})};
    busy=true;editor.querySelector('fieldset').disabled=true;cancel.disabled=true;save.textContent='Guardando…';
    try{if(file)input.upload=await encoded(file);const data=await api(editing?'/ClubCampestres/api/admin/events/'+editing.id:'/ClubCampestres/api/admin/events',{method:editing?'PUT':'POST',body:JSON.stringify(input)});await loadEvents();resetEditor();broadcast();announce(data.event.status==='published'?'Evento publicado. Ya aparece en la agenda del sitio.':'Borrador guardado. Puedes publicarlo cuando esté listo.');}
    catch(error){announce(error.message,true);}
    finally{busy=false;editor.querySelector('fieldset').disabled=false;cancel.disabled=false;renderPreview();}
  });
  document.querySelector('#new-event').addEventListener('click',()=>{if(busy)return;resetEditor();editor.scrollIntoView({block:'start',behavior:'smooth'});editor.elements.title.focus({preventScroll:true});});cancel.addEventListener('click',resetEditor);filter.addEventListener('change',renderList);
  document.querySelector('#admin-logout').addEventListener('click',async()=>{if(busy)return;try{await api('/ClubCampestres/api/admin/logout',{method:'POST',body:'{}'});csrf=null;workspace.hidden=true;login.hidden=false;announce('Sesión cerrada.');}catch(error){announce(error.message,true);}});
  dialog.querySelector('[data-cancel-delete]').addEventListener('click',()=>dialog.close());
  dialog.querySelector('[data-confirm-delete]').addEventListener('click',async()=>{
    const confirm=dialog.querySelector('[data-confirm-delete]');confirm.disabled=true;
    try{await api('/ClubCampestres/api/admin/events/'+deleting.id,{method:'DELETE',body:JSON.stringify({version:deleting.version})});dialog.close();await loadEvents();if(editing?.id===deleting.id)resetEditor();broadcast();announce('Evento eliminado de la agenda. Puedes recuperarlo en la papelera.');}catch(error){dialog.close();announce(error.message,true);}finally{confirm.disabled=false;}
  });
  renderPreview();
  api('/ClubCampestres/api/admin/session').then(async data=>{if(data.authenticated)await signedIn(data);else{login.hidden=false;announce(data.configured?'Inicia sesión para administrar los anuncios.':'Configura tu usuario y ADMIN_PASSWORD en .env antes de iniciar sesión.',!data.configured);}}).catch(error=>announce(error.message,true));
}
