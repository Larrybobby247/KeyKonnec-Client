import {createContext,useContext,useState,useEffect} from 'react';import {useSearchParams} from 'react-router-dom';import {site as fetchSite,setSiteDemo} from '../../services/bookings';import {publicApi} from '../../services/api';
export const Ctx=createContext(null);export const useSite=()=>useContext(Ctx);
// One hotel's public website data. `to()` keeps preview and embed flags while navigating.
// With `demoToken` it loads a demo environment's booking website instead of a published hotel site.
export function SiteProvider({slug,base,demoToken,children}){const [sp]=useSearchParams(),preview=!demoToken&&sp.get('preview')==='1',embed=!demoToken&&sp.get('embed')==='1',[data,setData]=useState(null),[error,setError]=useState(''),[tries,setTries]=useState(0),bkey='kk-branch-'+slug,[picked,setPicked]=useState(()=>{try{return sp.get('branch')||sessionStorage.getItem(bkey)||''}catch{return ''}});
 useEffect(()=>{setData(null);setError('');setSiteDemo(demoToken||'');
  const req=demoToken?publicApi.get(`/demo/${demoToken}/site`):fetchSite(slug,preview);
  req.then(r=>setData(r.data)).catch(e=>{const c=e.response&&e.response.data&&e.response.data.error;setError(!e.response?'network':c==='demo_expired'?'demo_expired':c==='demo_disabled'?'demo_disabled':c==='not_published'?'not_published':'not_found')});
  return()=>{if(demoToken)setSiteDemo('')}},[slug,preview,tries,demoToken]);
 const to=(path,q={})=>{const p=new URLSearchParams(q);if(preview)p.set('preview','1');if(embed)p.set('embed','1');const s=p.toString();return base+path+(s?'?'+s:'')};
 const all=(data&&data.types)||[],branches=(data&&data.branches)||[],multi=!demoToken&&branches.length>1&&!preview&&!embed,branch=multi&&branches.some(b=>b._id===picked)?picked:'',
  setBranch=id=>{try{id?sessionStorage.setItem(bkey,id):sessionStorage.removeItem(bkey)}catch{}setPicked(id)},types=multi&&branch?all.filter(t=>String(t.branch)===branch):all,
  h=(data&&data.hotel)||{},c=(data&&data.site)||{},contact={phone:c.contact?.phone||h?.phone,email:c.contact?.email,address:c.contact?.address||h?.address,whatsapp:c.contact?.whatsapp||h?.phone,hours:c.contact?.hours};
 return <Ctx.Provider value={{retry:()=>setTries(x=>x+1),slug:demoToken?'demo':slug,base,data,error,preview,embed,demo:!!demoToken,demoToken:demoToken||'',to,hotel:h,site:c,contact,social:c.social||{},types,allTypes:all,branches:multi?branches:[],branch,setBranch,needsBranch:multi&&!branch}}>{children}</Ctx.Provider>}
