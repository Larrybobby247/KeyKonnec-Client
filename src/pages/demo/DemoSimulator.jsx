import {useEffect,useState} from 'react';import {useParams,Link} from 'react-router-dom';import {ArrowLeft,Globe,LayoutDashboard} from 'lucide-react';import DemoNotice from '../../components/demo/DemoNotice';import {DemoWhatsAppPane} from '../../components/demo/DemoWhatsApp';import AppLoader from '../../components/ui/AppLoader';import {session} from '../../services/demo';
// Standalone WhatsApp simulator page for a demo (/demo/<token>/whatsapp), linked from the booking website's Contact page.
export default function DemoSimulator(){
 const {token}=useParams(),[info,setInfo]=useState(null),[bad,setBad]=useState('');
 useEffect(()=>{let on=true;session(token).then(r=>{if(on)setInfo(r.data)}).catch(e=>{if(on)setBad((e.response&&e.response.data&&e.response.data.error)||'not_found')});return()=>{on=false}},[token]);
 if(bad)return <DemoNotice kind={bad}/>;
 if(!info)return <AppLoader label="Loading WhatsApp simulator"/>;
 return <div className="min-h-screen bg-mist"><header className="bg-white border-b border-ink/10"><div className="max-w-3xl mx-auto px-4 py-3 flex flex-wrap items-center gap-2 justify-between"><Link to={`/demo/${token}/book`} className="text-secondary font-semibold text-sm inline-flex items-center gap-1.5"><ArrowLeft size={16}/>Booking website</Link><div className="flex gap-2"><Link className="btn btn-ghost !py-1.5 text-sm" to={`/demo/${token}`}><LayoutDashboard size={15}/>Demo dashboard</Link><a className="btn !py-1.5 text-sm" href={location.origin+`/demo/${token}/book`}><Globe size={15}/>Book a room</a></div></div></header>
  <main className="max-w-3xl mx-auto px-4 py-6"><DemoWhatsAppPane token={token} hotelName={info.businessName}/></main></div>}
