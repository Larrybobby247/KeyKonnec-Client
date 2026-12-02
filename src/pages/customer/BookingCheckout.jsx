import {useState,useEffect} from 'react';
import {useSearchParams,Link} from 'react-router-dom';
import {ShieldCheck,Lock} from 'lucide-react';
import {useSite} from '../../app/providers/SiteProvider';
import {quote,book,rememberUnpaid} from '../../services/bookings';
import {naira,fmt,err} from '../../services/api';
import {Msg,Spinner} from '../../components/ui';
import {Media,Facts} from '../../components/rooms/RoomParts';

export default function BookingCheckout() {
  const {slug,types,hotel:h,to,preview,embed} = useSite();
  const [sp] = useSearchParams();
  const room = types.find(t => t._id === sp.get('room'));
  const p = {
    roomType: sp.get('room'),
    checkIn: sp.get('checkIn'),
    checkOut: sp.get('checkOut'),
    qty: Math.min(5, Math.max(1, +sp.get('qty') || 1)),
    adults: Math.max(1, +sp.get('adults') || 1)
  };

  const [promo,setPromo] = useState('');
  const [k,setK] = useState(null);
  const [g,setG] = useState({name:'',email:'',phone:''});
  const [consent,setConsent] = useState(false);
  const [m,setM] = useState('');
  const [busy,setBusy] = useState(false);
  const [done,setDone] = useState(null);

  const getQ = code => quote(slug,{...p,adults:undefined,promo:code||undefined})
    .then(r => {setK(r.data);setM('');})
    .catch(e => {setK(null);setM(err(e));});

  useEffect(() => {
    if (room && !preview) getQ(promo);
  }, []);

  if (!room || !p.checkIn || !p.checkOut) {
    return (
      <div className="max-w-2xl mx-auto p-10">
        <p>Choose a room and dates first.</p>
        <Link className="btn mt-4" to={to('/rooms')}>Browse rooms</Link>
      </div>
    );
  }

  const submit = async e => {
    e.preventDefault();
    setBusy(true);
    setM('');

    try {
      const {data} = await book(slug,{
        roomType:p.roomType,
        checkIn:p.checkIn,
        checkOut:p.checkOut,
        adults:p.adults,
        qty:p.qty,
        promo:promo||undefined,
        marketingConsent:consent,
        guest:g
      });

      if (data.checkoutUrl) {
        rememberUnpaid(slug,data.reference,data.token);
        (window.top||window).location.assign(data.checkoutUrl);
      } else {
        setDone(data);
      }
    } catch (x) {
      setM(err(x));
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="max-w-lg mx-auto p-8 text-center card mt-10">
        <ShieldCheck className="mx-auto text-secondary" size={44}/>
        <h1 className="font-display text-3xl mt-3">Request received</h1>
        <p className="mt-2 text-ink/75">{done.message}</p>
        <p className="mt-3">Reference <b>{done.reference}</b></p>
        <Link className="btn mt-5" to={to('/confirmation/'+done.reference,{token:done.token})}>View my booking</Link>
      </div>
    );
  }

  const pol = h.policies || {};

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="font-display text-4xl">Checkout</h1>
      <div className="grid lg:grid-cols-5 gap-6 mt-6">
        <form onSubmit={submit} className="lg:col-span-3 card p-6 grid gap-4">
          <h2 className="font-display text-2xl">Guest details</h2>
          {[
            ['name','Full name','text','name'],
            ['email','Email','email','email'],
            ['phone','Phone number','tel','tel']
          ].map(([x,l,ty,ac]) => (
            <label key={x} className="text-sm font-semibold">
              {l}
              <input
                required
                type={ty}
                autoComplete={ac}
                className="inp mt-1 font-normal"
                value={g[x]}
                onChange={e => setG({...g,[x]:e.target.value})}
              />
            </label>
          ))}

          <label className="text-sm font-semibold">
            Discount code (optional)
            <div className="flex gap-2 mt-1">
              <input className="inp font-normal" value={promo} onChange={e => setPromo(e.target.value)}/>
              <button type="button" className="btn btn-ghost" onClick={() => getQ(promo)}>Apply</button>
            </div>
          </label>

          <label className="text-xs flex gap-2 items-start">
            <input type="checkbox" className="mt-0.5" checked={consent} onChange={e => setConsent(e.target.checked)}/>
            The hotel may contact me if I do not finish booking.
          </label>

          {(pol.cancellation||pol.checkInTime) && (
            <div className="text-xs bg-mist rounded-xl p-3">
              <b>Policies</b><br/>
              {pol.checkInTime&&`Check-in ${pol.checkInTime}. `}
              {pol.checkOutTime&&`Check-out ${pol.checkOutTime}. `}
              {pol.cancellation}
            </div>
          )}

          <Msg m={m}/>
          {!h.online && <p className="text-xs text-muted">This sends a booking request. No payment is taken now. The hotel will tell you how to pay.</p>}

          <button className="btn btn-accent !py-3" disabled={busy||!k||preview}>
            {preview ? 'Disabled in preview' : busy ? 'Please wait…' : h.online ? <><Lock size={16}/>Continue to secure payment</> : 'Send booking request'}
          </button>

          <p className="text-[11px] text-muted flex gap-1 items-center">
            <ShieldCheck size={14}/>Payments are processed by Paystack. We never see your card details.
          </p>
        </form>

        <aside className="lg:col-span-2 card overflow-hidden h-fit lg:sticky lg:top-24">
          <Media t={room}/>
          <div className="p-5 grid gap-3 text-sm">
            <div>
              <h2 className="font-display text-xl leading-tight !text-primary break-words">{room.name}</h2>
              <p className="text-xs text-muted mt-1">{room.category||'Room'} · {h.name}</p>
            </div>
            <Facts t={room}/>

            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="rounded-xl bg-mist p-2.5">
                <div className="text-[11px] text-muted">Check-in</div>
                <div className="font-semibold">{fmt(p.checkIn)}</div>
              </div>
              <div className="rounded-xl bg-mist p-2.5">
                <div className="text-[11px] text-muted">Check-out</div>
                <div className="font-semibold">{fmt(p.checkOut)}</div>
              </div>
            </div>

            <div className="text-muted">
              {p.adults} guest{p.adults>1?'s':''} · {p.qty} room{p.qty>1?'s':''}
            </div>

            {k ? (
              <div className="border-t border-ink/10 pt-3 grid gap-1">
                <div className="flex justify-between">
                  <span>{k.nights} night{k.nights>1?'s':''}</span>
                  <span>{naira(k.subtotal)}</span>
                </div>
                {k.discount>0 && (
                  <div className="flex justify-between text-secondary">
                    <span>Discount {k.promoCode}</span>
                    <span>-{naira(k.discount)}</span>
                  </div>
                )}
                {k.tax>0 && (
                  <div className="flex justify-between">
                    <span>Taxes and fees</span>
                    <span>{naira(k.tax)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-base">
                  <span>Total</span>
                  <span>{naira(k.total)}</span>
                </div>
                {h.online && (
                  <div className="flex justify-between">
                    <span>Pay now</span>
                    <b>{naira(k.deposit)}</b>
                  </div>
                )}
                {h.online && k.balance>0 && (
                  <div className="flex justify-between text-muted">
                    <span>Balance due {fmt(k.dueDate)}</span>
                    <span>{naira(k.balance)}</span>
                  </div>
                )}
              </div>
            ) : !m && <Spinner label="Calculating price"/>}
          </div>
        </aside>
      </div>
    </div>
  );
}
