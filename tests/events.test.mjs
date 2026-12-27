import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {once} from 'node:events';
import {createApp} from '../server.mjs';
import {createStore} from '../server/events-store.mjs';
async function start(dir){const server=createApp({dataDir:dir,password:'test-only-password-2026',secure:false});server.listen(0,'127.0.0.1');await once(server,'listening');return {server,base:'http://127.0.0.1:'+server.address().port};}
const close=server=>new Promise(resolve=>server.close(resolve));
test('Event CMS: authentication, image upload, publication, edits, soft delete, restore and disk persistence',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'cct-events-'));let app=await start(dir);
  try{
    const send=(path,method='GET',data,headers={})=>fetch(app.base+path,{method,headers:{Origin:app.base,'Content-Type':'application/json',...headers},...(data?{body:JSON.stringify(data)}:{})});
    assert.equal((await send('/api/admin/events')).status,401);
    let response=await send('/api/admin/login','POST',{user:'admin',password:'wrong'});assert.equal(response.status,401);
    response=await send('/api/admin/login','POST',{user:'admin',password:'test-only-password-2026'});assert.equal(response.status,200);const cookie=response.headers.get('set-cookie').split(';')[0];const {csrf}=await response.json();const headers={Cookie:cookie,'X-CSRF-Token':csrf};
    const image=(await readFile(new URL('../dist/assets/lake-b-small.webp',import.meta.url))).toString('base64');
    const input={title:'Evento de prueba',description:'Descripción del evento\nSegunda línea.',icon:'music',date:'2027-02-14',status:'published',upload:{data:image}};
    assert.equal((await send('/api/admin/events','POST',input,{Cookie:cookie})).status,403);
    assert.equal((await send('/api/admin/events','POST',{...input,icon:'invalid'},headers)).status,400);
    assert.equal((await send('/api/admin/events','POST',{...input,date:'2027-02-30'},headers)).status,400);
    assert.equal((await send('/api/admin/events','POST',{...input,upload:{data:Buffer.from('<svg onload=alert(1)>x</svg>').toString('base64')}},headers)).status,400);
    response=await send('/api/admin/events','POST',input,headers);assert.equal(response.status,201);let event=(await response.json()).event;
    const publicData=await (await send('/api/events')).json();assert.equal(publicData.events.length,1);assert.equal(publicData.events[0].title,input.title);
    response=await send(event.image);assert.equal(response.headers.get('content-type'),'image/webp');assert.deepEqual(Buffer.from(await response.arrayBuffer()),Buffer.from(image,'base64'));
    response=await send('/api/admin/events/'+event.id,'PUT',{...input,upload:undefined,title:'Evento editado',version:event.version},headers);assert.equal(response.status,200);event=(await response.json()).event;
    assert.equal((await send('/api/admin/events/'+event.id,'PUT',{...input,upload:undefined,version:1},headers)).status,409);
    response=await send('/api/admin/events/'+event.id,'DELETE',{version:event.version},headers);assert.equal(response.status,200);event=(await response.json()).event;assert.equal((await(await send('/api/events')).json()).events.length,0);
    response=await send('/api/admin/events/'+event.id,'PUT',{...event,status:'draft'},headers);assert.equal(response.status,200);event=(await response.json()).event;assert.equal((await(await send('/api/events')).json()).events.length,0);
    response=await send('/api/admin/events/'+event.id,'PUT',{...event,status:'published'},headers);event=(await response.json()).event;
    await close(app.server);app=await start(dir);assert.equal((await(await fetch(app.base+'/api/events')).json()).events[0].title,'Evento editado');
    assert.equal((await fetch(app.base+'/api/admin/events',{headers:{Cookie:cookie}})).status,401);
    const disk=JSON.parse(await readFile(join(dir,'events.json'),'utf8'));assert.equal(disk.length,1);assert.equal(disk[0].version,event.version);
  }finally{await close(app.server);await rm(dir,{recursive:true,force:true});}
});
test('Queued concurrent changes persist every event without lost writes',async()=>{const dir=await mkdtemp(join(tmpdir(),'cct-queue-'));try{const store=createStore(dir);await Promise.all(Array.from({length:15},(_,id)=>store.mutate(events=>events.push({id}))));assert.equal((await store.read()).length,15);}finally{await rm(dir,{recursive:true,force:true});}});
