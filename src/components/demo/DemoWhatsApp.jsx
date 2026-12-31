import {useEffect,useRef,useState} from 'react';import {Send,Phone,Video,MoreVertical,ShieldCheck,FileText,UserRound} from 'lucide-react';import {chat,session} from '../../services/demo';import {err} from '../../services/api';import {Msg} from '../ui';
const time=()=>new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
// A WhatsApp-style chat simulator that runs on the demo's real rooms and availability.
// Nothing is sent to WhatsApp: every message goes to the demo's own /site/chat endpoint, and a completed chat creates a
// real reservation (with simulated payment) inside the same demo environment.
export default function DemoWhatsApp({token,hotelName}){
 const [msgs,setMsgs]=useState([]),[quick,setQuick]=useState([]),[text,setText]=useState(''),[typing,setTyping]=useState(false),[m,setM]=useState(''),sid=useRef(''),started=useRef(false),endRef=useRef(null),busy=useRef(false);
 const send=async message=>{const msg=String(message==null?text:message).trim();if(!msg||busy.current)return;busy.current=true;setM('');setText('');setQuick([]);setMsgs(x=>[...x,{role:'guest',text:msg,at:time()}]);setTyping(true);
  try{const {data}=await chat(token,{session:sid.current||undefined,message:msg});sid.current=data.session;for(let i=0;i<data.replies.length;i++){if(i)await new Promise(r=>setTimeout(r,420));const rp=data.replies[i];setMsgs(x=>[...x,{role:'assistant',text:rp.text,receiptPath:rp.receiptPath,at:time()}])}setQuick(data.quick||[])}
  catch(e){setM(err(e))}
  finally{setTyping(false);busy.current=false}};
 useEffect(()=>{if(started.current)return;started.current=true;send('Hello, do you have a room available tomorrow?')},[]);
 useEffect(()=>{endRef.current&&endRef.current.scrollIntoView({behavior:'smooth',block:'end'})},[msgs,typing,quick]);
 const submit=e=>{e.preventDefault();send()};
 return <div className="card overflow-hidden flex flex-col h-[70vh] min-h-[520px] max-h-[760px] !p-0">
  <div className="bg-[#075E54] text-white px-3 sm:px-4 py-3 flex items-center gap-3 shrink-0">
   <span className="grid place-items-center h-10 w-10 rounded-full bg-white/20 text-sm font-bold shrink-0">{String(hotelName||'Demo').slice(0,1).toUpperCase()}</span>
   <div className="min-w-0 flex-1"><div className="font-semibold truncate leading-tight">{hotelName}</div><div className="text-[11px] text-white/75 truncate">WhatsApp simulation · online</div></div>
   <Phone size={18} className="opacity-60"/><Video size={18} className="opacity-60"/><MoreVertical size={18} className="opacity-60"/>
  </div>
  <div className="bg-amber-50 border-b border-amber-200 text-amber-900 text-[11px] sm:text-xs px-3 py-2 flex gap-2 items-start shrink-0"><ShieldCheck size={15} className="shrink-0 mt-0.5"/><span><b>WhatsApp simulation.</b> Messages stay inside this demo. No real WhatsApp messages are sent, no number is connected and no messaging credits are used. Completed chats create a sample booking and a simulated payment.</span></div>
  <div className="flex-1 overflow-y-auto p-3 sm:p-4 grid gap-2 content-start" style={{background:'#ECE5DD'}} role="log" aria-label="WhatsApp simulation chat">
   {msgs.map((x,i)=><div key={i} className={`flex ${x.role==='guest'?'justify-end':'justify-start'}`}>
    <div className={`max-w-[86%] rounded-2xl px-3 py-2 text-sm shadow-sm whitespace-pre-line break-words ${x.role==='guest'?'bg-[#DCF8C6] text-ink rounded-br-md':'bg-white text-ink rounded-bl-md'}`}>
     {x.text}
     {x.receiptPath&&<a className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-secondary text-white font-semibold text-sm px-3 py-2 hover:opacity-90" href={location.origin+x.receiptPath} target="_blank" rel="noreferrer"><FileText size={16}/>View receipt (demo)</a>}
     <div className="text-[10px] text-ink/45 text-right mt-1">{x.at}</div>
    </div></div>)}
   {typing&&<div className="flex justify-start"><div className="bg-white rounded-2xl rounded-bl-md px-3 py-2 text-xs text-muted shadow-sm flex gap-1 items-center"><span className="typing-dot"/><span className="typing-dot"/><span className="typing-dot"/>typing…</div></div>}
   <div ref={endRef}/>
  </div>
  <div className="bg-[#F0F2F5] px-3 pt-2 pb-3 shrink-0 border-t border-ink/10">
   <Msg m={m}/>
   {quick.length>0&&<div className="flex gap-1.5 overflow-x-auto pb-2 no-scrollbar">{quick.map((q,i)=><button key={i} type="button" disabled={typing} onClick={()=>send(q)} className="shrink-0 rounded-full bg-white border border-secondary/30 text-secondary text-xs font-semibold px-3 py-1.5 hover:bg-secondary hover:text-white transition disabled:opacity-50">{q}</button>)}</div>}
   <form onSubmit={submit} className="flex gap-2 items-center"><input className="inp !rounded-full !py-2.5 flex-1 bg-white" aria-label="Message" placeholder="Type a message…" maxLength={500} value={text} onChange={e=>setText(e.target.value)} disabled={typing}/><button type="submit" aria-label="Send message" className="grid place-items-center h-10 w-10 rounded-full bg-[#075E54] text-white disabled:opacity-50 shrink-0" disabled={typing||!text.trim()}><Send size={18}/></button></form>
  </div>
 </div>}
export function DemoWhatsAppPane({token,hotelName}){const [name,setName]=useState(hotelName||'');useEffect(()=>{if(hotelName)return;let on=true;session(token).then(r=>{if(on)setName(r.data.businessName||'Demo')}).catch(()=>{if(on)setName('Demo')});return()=>{on=false}},[token,hotelName]);const label=name||hotelName||'your hotel';
 return <div><h1 className="font-display text-2xl sm:text-3xl">WhatsApp Simulator</h1><p className="text-sm text-muted mt-1 max-w-2xl">Try the WhatsApp booking experience for {label}. The assistant reads the demo's real rooms and availability. A completed chat creates a booking and simulated payment that show up in your dashboard. This is a simulation only.</p><div className="mt-4 max-w-xl flex items-start gap-2 text-xs text-muted bg-white/60 rounded-xl p-3"><UserRound size={15} className="shrink-0 mt-0.5"/>Nothing is sent to WhatsApp or to any phone number. All messages stay in this demo environment.</div><div className="mt-4 max-w-xl"><DemoWhatsApp token={token} hotelName={label}/></div></div>}
