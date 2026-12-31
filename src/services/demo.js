import {api,publicApi} from './api';
// Super Admin: demo environment management (all endpoints are admin-only on the server).
export const stats=()=>api.get('/admin/demos/stats');
export const list=params=>api.get('/admin/demos',{params});
export const get=id=>api.get('/admin/demos/'+id);
export const create=b=>api.post('/admin/demos',b);
export const update=(id,b)=>api.patch('/admin/demos/'+id,b);
export const extend=(id,days)=>api.post(`/admin/demos/${id}/extend`,{days});
export const disable=id=>api.post(`/admin/demos/${id}/disable`);
export const enable=id=>api.post(`/admin/demos/${id}/enable`);
export const reset=id=>api.post(`/admin/demos/${id}/reset`);
export const remove=id=>api.delete(`/admin/demos/${id}`);
export const convert=(id,b)=>api.post(`/admin/demos/${id}/convert`,b);
export const activity=(id,page)=>api.get(`/admin/demos/${id}/activity`,{params:{page}});
// Public parts used by the demo dashboard, booking website and WhatsApp simulator.
export const session=token=>publicApi.get(`/demo/${token}/session`);
export const chat=(token,b)=>publicApi.post(`/demo/${token}/site/chat`,b);
export const STATUS={active:'Active',expired:'Expired',disabled:'Disabled',converted:'Converted'};
export const STATUS_TONE={active:'green',expired:'amber',disabled:'gray',converted:'blue'};
export const TYPE_LABEL={hotel:'Hotel',shortlet:'Shortlet',serviced:'Serviced Apartment'};
export const TYPE_ICON={hotel:'Hotel',shortlet:'Home',serviced:'Building2'};
export const linkOf=path=>location.origin+path;
export const initialsOf=name=>String(name||'Demo').split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0].toUpperCase()).join('')||'D';
// The invitation the admin can paste into WhatsApp. Nothing is sent automatically.
export const inviteMessage=(name,demoLink)=>`Hello 👋\n\nWe've prepared a personalized preview of how ${name} would look and operate on KeyKonnec.\n\nYou can explore the dashboard, test room reservations, try the booking website and see how payment receipts are generated.\n\nIt's an interactive demo, so you can try everything without making a real payment.\n\nExplore your demo here:\n${demoLink}\n\nLet me know what you think.`;
export const copyText=async text=>{try{await navigator.clipboard.writeText(text);return true}catch{try{const t=document.createElement('textarea');t.value=text;t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();document.execCommand('copy');t.remove();return true}catch{return false}}};
// Reads a small logo file into a data URL. Demo logos are stored inside the demo only (no upload service is called).
export const readLogo=file=>new Promise((ok,no)=>{if(!file)return ok(undefined);if(!/^image\/(png|jpeg|jpg|webp)$/.test(file.type))return no(new Error('Use a PNG, JPG or WebP image for the logo.'));if(file.size>200*1024)return no(new Error('Use a logo smaller than 200 KB.'));const r=new FileReader();r.onload=()=>ok(String(r.result));r.onerror=()=>no(new Error('Could not read that image. Try another file.'));r.readAsDataURL(file)});
