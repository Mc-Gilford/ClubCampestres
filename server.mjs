import http from 'node:http';
import {readFile,stat,mkdir,writeFile} from 'node:fs/promises';
import {resolve,join,extname,sep} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {randomBytes,randomUUID,scryptSync,timingSafeEqual} from 'node:crypto';
import {createStore,validateEvent,decodeUpload} from './server/events-store.mjs';
const project=resolve(fileURLToPath(new URL('.',import.meta.url)));
const publicDir=join(project,'dist');
const error=(status,message)=>Object.assign(new Error(message),{status});
export function createApp({dataDir=process.env.DATA_DIR||join(project,'data'),user=process.env.ADMIN_USER||'admin',password=process.env.ADMIN_PASSWORD||'',secure=process.env.COOKIE_SECURE==='1'||process.env.NODE_ENV==='production',origin=process.env.PUBLIC_ORIGIN||''}={}){
  const store=createStore(dataDir),sessions=new Map(),attempts=new Map();
  const salt=randomBytes(32),passwordHash=password.length>=12?scryptSync(password,salt,64):null;
  const json=(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data));};
  const sameOrigin=req=>{const supplied=req.headers.origin;const expected=origin||new URL(req.url,'http://'+req.headers.host).origin;if(!supplied||supplied!==expected)throw error(403,'La solicitud debe venir de este sitio.');};
  function session(req){const cookies=req.headers.cookie||'';const token=cookies.split(';').map(x=>x.trim()).find(x=>x.startsWith('cct_session='))?.slice(12);const value=sessions.get(token);if(!value||value.expires<Date.now()){sessions.delete(token);return null;}return {...value,token};}
  function authorize(req){const active=session(req);if(!active)throw error(401,'Inicia sesión para administrar los eventos.');if(req.method!=='GET'){sameOrigin(req);if(req.headers['x-csrf-token']!==active.csrf)throw error(403,'La sesión cambió. Vuelve a iniciar sesión.');}return active;}
  async function body(req){let size=0;const chunks=[];for await(const chunk of req){size+=chunk.length;if(size>8*1024*1024)throw error(413,'El archivo excede el tamaño permitido.');chunks.push(chunk);}try{const value=JSON.parse(Buffer.concat(chunks).toString());if(!value||typeof value!=='object'||Array.isArray(value))throw new Error();return value;}catch{throw error(400,'No se pudo leer la solicitud.');}}
  async function upload(image){const {bytes,extension}=decodeUpload(image);const name=randomUUID()+'.'+extension;await mkdir(join(store.dir,'uploads'),{recursive:true});await writeFile(join(store.dir,'uploads',name),bytes,{flag:'wx'});return '/uploads/'+name;}
  const cookie=(token,age)=>'cct_session='+token+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+age+(secure?'; Secure':'');
  async function api(req,res,path){
    if(path==='/api/events'&&req.method==='GET'){const events=(await store.read()).filter(x=>x.status==='published').map(({id,title,description,icon,date,image,updatedAt})=>({id,title,description,icon,date,image,updatedAt}));return json(res,200,{events});}
    if(path==='/api/admin/session'&&req.method==='GET'){const active=session(req);return json(res,200,{authenticated:!!active,configured:!!passwordHash,csrf:active?.csrf||null,user:active?user:null});}
    if(path==='/api/admin/login'&&req.method==='POST'){
      sameOrigin(req);if(!passwordHash)throw error(503,'Configura ADMIN_PASSWORD con al menos 12 caracteres en el servidor.');
      const key=req.socket.remoteAddress,now=Date.now();let rate=attempts.get(key);if(!rate||now-rate.start>15*60*1000)rate={start:now,count:0};if(rate.count>=8)throw error(429,'Demasiados intentos. Espera 15 minutos.');rate.count++;attempts.set(key,rate);
      const input=await body(req);const candidate=typeof input.password==='string'&&input.password.length<=1024?input.password:'';
      const hash=scryptSync(candidate,salt,64);if(input.user!==user||!timingSafeEqual(hash,passwordHash))throw error(401,'Usuario o contraseña incorrectos.');
      attempts.delete(key);for(const [key,value]of sessions)if(value.expires<now)sessions.delete(key);
      const token=randomBytes(32).toString('hex'),csrf=randomBytes(32).toString('hex');sessions.set(token,{csrf,expires:now+8*60*60*1000});res.setHeader('Set-Cookie',cookie(token,8*60*60));return json(res,200,{authenticated:true,csrf,user});
    }
    if(path==='/api/admin/logout'&&req.method==='POST'){const active=authorize(req);sessions.delete(active.token);res.setHeader('Set-Cookie',cookie('',0));return json(res,200,{ok:true});}
    if(path==='/api/admin/events'&&req.method==='GET'){authorize(req);return json(res,200,{events:await store.read()});}
    if(path==='/api/admin/events'&&req.method==='POST'){
      authorize(req);const input=await body(req);const fields=validateEvent(input);if(fields.status==='deleted')throw error(400,'Elige publicar o guardar como borrador.');if(!input.upload)throw error(400,'Selecciona la imagen del evento.');
      const image=await upload(input.upload);const now=new Date().toISOString();const event={id:randomUUID(),...fields,image,createdAt:now,updatedAt:now,version:1};await store.mutate(events=>events.unshift(event));return json(res,201,{event});
    }
    const match=path.match(/^\/api\/admin\/events\/([a-f0-9-]{36})$/);
    if(match&&['PUT','DELETE'].includes(req.method)){
      authorize(req);const input=await body(req);const fields=req.method==='PUT'?validateEvent(input):null;
      const result=await store.mutate(async events=>{
        const event=events.find(x=>x.id===match[1]);if(!event)throw error(404,'El evento ya no existe.');
        if(input.version!==event.version)throw error(409,'Otra edición cambió este evento. Recarga la lista antes de guardar.');
        let image=event.image;if(input.upload)image=await upload(input.upload);
        Object.assign(event,fields||{status:'deleted'},{image,updatedAt:new Date().toISOString(),version:event.version+1});return event;
      });return json(res,200,{event:result});
    }
    throw error(404,'Ruta no disponible.');
  }
  return http.createServer(async(req,res)=>{
    res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');res.setHeader('X-Frame-Options','SAMEORIGIN');
    try{
      const path=decodeURIComponent(new URL(req.url,'http://'+req.headers.host).pathname);
      if(path.startsWith('/api/'))return await api(req,res,path);
      if(!['GET','HEAD'].includes(req.method))throw error(405,'Método no permitido.');
      const uploads=path.startsWith('/uploads/');const root=uploads?join(store.dir,'uploads'):publicDir;
      const relative=uploads?path.slice('/uploads/'.length):path.slice(1);
      if(uploads&&!/^[a-f0-9-]{36}\.(jpg|png|webp)$/.test(relative))throw error(404,'Archivo no encontrado.');
      let file=resolve(root,relative||'.');if(file!==root&&!file.startsWith(root+sep))throw error(403,'Ruta no permitida.');
      let meta;try{meta=await stat(file);if(meta.isDirectory()){file=join(file,'index.html');meta=await stat(file);}}catch{throw error(404,'Página no encontrada.');}
      const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.svg':'image/svg+xml'};
      res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Content-Length':meta.size,'Cache-Control':uploads?'public, max-age=31536000, immutable':'no-cache'});
      res.end(req.method==='HEAD'?undefined:await readFile(file));
    }catch(e){if(!res.headersSent)json(res,e.status||500,{error:e.status?e.message:'No se pudo completar la operación.'});else res.end();}
  });
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
  const server=createApp();const args=process.argv.slice(2),portFlag=args.indexOf('--port'),hostFlag=args.indexOf('--host');const port=Number(portFlag>=0?args[portFlag+1]:process.env.PORT||4173);const host=hostFlag>=0?args[hostFlag+1]:'0.0.0.0';server.listen(port,host,()=>console.log('Club Campestre disponible en http://localhost:'+port+' · Administrador: /admin/'));
}
