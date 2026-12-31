import {useEffect,useState} from 'react';import {Link} from 'react-router-dom';import {Hourglass,ShieldAlert,SearchX,MessageCircle,Mail,Phone,ArrowLeft,Sparkles} from 'lucide-react';import {publicApi} from '../../services/api';
// Friendly page shown when a demo link has expired, was disabled or is not valid. Uses the configured KeyKonnec contact details.
export function DemoNotice({kind}){
 const [p,setP]=useState(null);
 useEffect(()=>{publicApi.get('/public/platform').then(r=>setP(r.data)).catch(()=>{})},[]);
 const c={demo_expired:{Icon:Hourglass,title:'This demo has expired',text:'This demo has expired. Please contact the KeyKonnec team to request continued access.'},demo_disabled:{Icon:ShieldAlert,title:'This demo is not available',text:'This demo has been switched off for now. Please contact the KeyKonnec team if you need access.'},not_found:{Icon:SearchX,title:'This demo link is not valid',text:'Check the link, or ask the KeyKonnec team to send it again.'}}[kind]||{Icon:SearchX,title:'This demo link is not valid',text:'Check the link, or ask the KeyKonnec team to send it again.'};
 const wa=p&&p.whatsapp?(()=>{let d=String(p.whatsapp).replace(/\D/g,'');if(d.startsWith('2340'))d='234'+d.slice(4);else if(d.startsWith('0'))d='234'+d.slice(1);return 'https://wa.me/'+d+'?text='+encodeURIComponent('Hello KeyKonnec, I would like continued access to a demo.')})():'';
 return <main className="min-h-screen grid place-items-center bg-mist p-4 sm:p-6"><div className="card p-6 sm:p-8 max-w-lg w-full text-center pop">
  <span className="mx-auto grid place-items-center h-14 w-14 rounded-2xl bg-primary text-accent"><c.Icon size={28}/></span>
  <p className="mt-4 text-[11px] font-bold uppercase tracking-[.18em] text-accent">KeyKonnec Demo</p>
  <h1 className="font-display text-3xl mt-1">{c.title}</h1>
  <p className="text-ink/75 mt-3">{c.text}</p>
  <div className="flex flex-wrap gap-2 justify-center mt-6">
   {wa&&<a className="btn btn-accent" href={wa} target="_blank" rel="noreferrer"><MessageCircle size={16}/>Chat on WhatsApp</a>}
   {p&&p.contactEmail&&<a className="btn btn-ghost" href={'mailto:'+p.contactEmail+'?subject='+encodeURIComponent('KeyKonnec demo access')}><Mail size={16}/>Email us</a>}
   {p&&p.contactPhone&&<a className="btn btn-ghost" href={'tel:'+p.contactPhone}><Phone size={16}/>{p.contactPhone}</a>}
   {!wa&&!(p&&p.contactEmail)&&<Link className="btn btn-accent" to="/about"><Sparkles size={16}/>Contact KeyKonnec</Link>}
  </div>
  {p&&(p.hours||p.address)&&<p className="text-xs text-muted mt-5">{p.hours}{p.hours&&p.address?' · ':''}{p.address}</p>}
  <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary mt-6 hover:underline"><ArrowLeft size={15}/>Go to KeyKonnec</Link>
 </div></main>}
export default DemoNotice;
