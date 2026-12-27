import {mkdir,readFile,writeFile,rename} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {eventIcons} from '../dist/assets/event-types.js';
export function createStore(directory){
  const dir=resolve(directory),file=join(dir,'events.json');let queue=Promise.resolve();
  async function read(){try{return JSON.parse(await readFile(file,'utf8'));}catch(error){if(error.code==='ENOENT')return [];throw error;}}
  function mutate(fn){const task=queue.then(async()=>{await mkdir(dir,{recursive:true});const events=await read();const result=await fn(events);const temp=file+'.'+randomUUID()+'.tmp';await writeFile(temp,JSON.stringify(events,null,2)+'\n');await rename(temp,file);return result;});queue=task.catch(()=>{});return task;}
  return {dir,read,mutate};
}
export function validateEvent(input){
  if(!input||typeof input!=='object')throw Object.assign(new Error('El evento no es válido.'),{status:400});
  const title=typeof input.title==='string'?input.title.trim():'';
  const description=typeof input.description==='string'?input.description.trim():'';
  if(!title||title.length>120)throw Object.assign(new Error('Escribe un título de 1 a 120 caracteres.'),{status:400});
  if(!description||description.length>3000)throw Object.assign(new Error('Escribe una descripción de 1 a 3000 caracteres.'),{status:400});
  if(!Object.hasOwn(eventIcons,input.icon))throw Object.assign(new Error('Elige un icono de la lista.'),{status:400});
  const date=input.date||'';
  if(date&&(!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number.isNaN(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date))throw Object.assign(new Error('La fecha no es válida.'),{status:400});
  if(!['published','draft','deleted'].includes(input.status))throw Object.assign(new Error('El estado del evento no es válido.'),{status:400});
  return {title,description,icon:input.icon,date,status:input.status};
}
export function decodeUpload(upload){
  if(!upload||typeof upload.data!=='string'||upload.data.length>8_000_000||!/^[A-Za-z0-9+/]*={0,2}$/.test(upload.data))throw Object.assign(new Error('La imagen no es válida.'),{status:400});
  const bytes=Buffer.from(upload.data,'base64');
  if(bytes.length>5*1024*1024||bytes.length<12)throw Object.assign(new Error('La imagen debe pesar como máximo 5 MB.'),{status:400});
  let extension;
  if(bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))extension='png';
  else if(bytes[0]===255&&bytes[1]===216&&bytes[2]===255)extension='jpg';
  else if(bytes.subarray(0,4).toString()==='RIFF'&&bytes.subarray(8,12).toString()==='WEBP')extension='webp';
  if(!extension)throw Object.assign(new Error('Usa una imagen JPG, PNG o WebP.'),{status:400});
  return {bytes,extension};
}
