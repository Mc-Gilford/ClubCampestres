import {readFile,writeFile,mkdir,rm,copyFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
const directory=resolve(process.env.DATA_DIR||'data');
let all=[];try{all=JSON.parse(await readFile(join(directory,'events.json'),'utf8'));}catch(error){if(error.code!=='ENOENT')throw error;}
const events=all.filter(event=>event.status==='published').map(({id,title,description,icon,date,image,updatedAt})=>({id,title,description,icon,date,image,updatedAt}));
await mkdir('dist/assets',{recursive:true});await writeFile('dist/assets/events-data.json',JSON.stringify({events},null,2)+'\n');
await rm('dist/uploads',{recursive:true,force:true});await mkdir('dist/uploads',{recursive:true});
for(const event of events){if(!/^\/uploads\/[a-f0-9-]{36}\.(png|jpg|webp)$/.test(event.image))throw new Error('Ruta de imagen no válida en '+event.title);await copyFile(join(directory,'uploads',basename(event.image)),join('dist/uploads',basename(event.image)));}
console.log('Agenda estática exportada: '+events.length+' evento(s).');
