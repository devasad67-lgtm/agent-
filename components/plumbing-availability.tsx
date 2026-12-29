'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { ArrowRight, MapPin, Phone } from 'lucide-react';
import { checkPlumbingAvailability, type PublicState } from '@/lib/public-actions';
import { plumbingPhoneLabel } from '@/lib/plumbing';
import { event, marketingFields } from './tracking';

type Check = PublicState & {revision?:number};

export function PlumbingAvailability({items}:{items:{slug:string;name:string}[]}) {
  const [zip,setZip]=useState('');
  const [category,setCategory]=useState(items[0]?.slug ?? '');
  const [revision,setRevision]=useState(0);
  const [state,submit,pending]=useActionState(async (previous:Check,form:FormData):Promise<Check> => {
    const submittedRevision = Number(form.get('revision'));
    for (const [key,value] of Object.entries(marketingFields())) form.set(key,value);
    const result = await checkPlumbingAvailability(previous,form);
    return {...result,revision:submittedRevision};
  },{message:''});
  const result = !pending && state.revision === revision ? state : null;
  const phone = result?.phone;
  const trackCall = () => event('call_button_click',{service:category});

  return <>
    <section className="availability-section" id="availability">
      <div className="wrap availability-card">
        <div>
          <div className="plumbing-kicker"><MapPin size={16} aria-hidden/> Service availability</div>
          <h2>Can we connect you?</h2>
          <p>Check your five-digit ZIP code for a phone referral. Availability depends on the service, area, and current campaign hours.</p>
        </div>
        <div className="availability-panel">
          {items.length > 0 ? <form action={submit} className="zip-form">
            <input type="hidden" name="revision" value={revision}/>
            <label>Service needed<select name="category" value={category} onChange={e=>{setCategory(e.target.value);setRevision(value=>value+1);}}>{items.map(item=><option key={item.slug} value={item.slug}>{item.name}</option>)}</select></label>
            <label>ZIP code<input name="zip" autoComplete="postal-code" inputMode="numeric" pattern="[0-9]{5}" maxLength={5} placeholder="e.g. 30303" required value={zip} onChange={e=>{setZip(e.target.value);setRevision(value=>value+1);}}/></label>
            <button className="button" disabled={pending}>{pending?'Checking…':'Check availability'}<ArrowRight size={17} aria-hidden/></button>
          </form> : <p>Phone referrals are currently unavailable. You can still send an inquiry.</p>}
          <div aria-live="polite" className="zip-result">
            {result?.message && <p>{result.message}</p>}
            {result?.disclosure && <p>{result.disclosure}</p>}
            {phone && <a className="button" href={'tel:'+phone} onClick={trackCall}><Phone size={17} aria-hidden/> Call Now <span>{plumbingPhoneLabel}</span></a>}
          </div>
        </div>
      </div>
    </section>
    <div className="mobile-referral">
      {phone ? <a className="button" href={'tel:'+phone} onClick={trackCall}><Phone size={18} aria-hidden/> Call Now {plumbingPhoneLabel}</a> :
        <Link className="button" href="#availability"><MapPin size={18} aria-hidden/> Check your ZIP code</Link>}
    </div>
  </>;
}
