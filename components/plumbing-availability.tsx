'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { ArrowRight, MapPin, Phone } from 'lucide-react';
import { checkPlumbingAvailability, type PublicState } from '@/lib/public-actions';
import { plumbingPhoneLabel } from '@/lib/plumbing';
import { event, marketingFields } from './tracking';

type Check = PublicState & {revision?:number};

export function PlumbingAvailability({items,sticky=false}:{items:{slug:string;name:string}[];sticky?:boolean}) {
  const [zip,setZip]=useState('');
  const [category,setCategory]=useState(items[0]?.slug ?? '');
  const [revision,setRevision]=useState(0);
  const [state,submit,pending]=useActionState(async (previous:Check,form:FormData):Promise<Check> => {
    const submittedRevision = Number(form.get('revision'));
    const service = String(form.get('category'));
    event('zip_search',{service});
    for (const [key,value] of Object.entries(marketingFields())) form.set(key,value);
    const result = await checkPlumbingAvailability(previous,form);
    if(result.availability) event(result.availability==='eligible'?'zip_eligible':'zip_unavailable',{service});
    return {...result,revision:submittedRevision};
  },{message:''});
  const result = !pending && state.revision === revision ? state : null;
  const phone = result?.phone;
  const trackCall = () => {
    event('call_click',{service:category});
    if(!result?.assignment) return;
    const click=new FormData();
    for(const [key,value] of Object.entries(marketingFields())) click.set(key,value);
    click.set('category',category);
    click.set('zip',zip);
    click.set('assignment',result.assignment);
    void checkPlumbingAvailability({message:''},click).catch(()=>{});
  };

  return <>
    <section className="availability-section" id="availability" aria-labelledby="availability-title">
      <div className="availability-card">
        <div className="availability-copy">
          <div className="plumbing-kicker"><MapPin size={16} aria-hidden/> Service availability</div>
          <h2 id="availability-title">Check for a plumbing referral</h2>
          <p><strong className="referral-number">{plumbingPhoneLabel}</strong> · Check your ZIP for an eligible phone referral.</p>
        </div>
        <div className="availability-panel">
          {items.length > 0 ? <form action={submit} className="zip-form">
            <input type="hidden" name="revision" value={revision}/>
            {items.length===1?<input type="hidden" name="category" value={category}/>:<label>Service needed<select name="category" value={category} onChange={e=>{setCategory(e.target.value);setRevision(value=>value+1);}}>{items.map(item=><option key={item.slug} value={item.slug}>{item.name}</option>)}</select></label>}
            <label>ZIP code<input name="zip" autoComplete="postal-code" inputMode="numeric" pattern="[0-9]{5}" maxLength={5} placeholder="e.g. 30303" required value={zip} onChange={e=>{setZip(e.target.value);setRevision(value=>value+1);}}/></label>
            <button className="button" disabled={pending}>{pending?'Checking…':'Check availability'}<ArrowRight size={17} aria-hidden/></button>
          </form> : <p>Phone referrals are currently unavailable. You can still send an inquiry.</p>}
          <div aria-live="polite" className="zip-result">
            {result?.message && <p>{result.message}</p>}
            {result?.disclosure && <p>{result.disclosure}</p>}
            {result?.availability==='unavailable' && <Link className="zip-fallback" href={'/service-request?'+new URLSearchParams({service:category})}>Send a service inquiry</Link>}
            {phone && <a className="button eligible-call" href={'tel:'+phone} onClick={trackCall}><Phone size={17} aria-hidden/><span>Call Now <strong>{plumbingPhoneLabel}</strong></span></a>}
          </div>
        </div>
      </div>
    </section>
    {sticky && <div className="mobile-referral">
      {phone ? <a className="button eligible-call" href={'tel:'+phone} onClick={trackCall}><Phone size={18} aria-hidden/><span>Call Now <strong>{plumbingPhoneLabel}</strong></span></a> :
        <Link className="button" href="#availability"><MapPin size={18} aria-hidden/><span>Check your ZIP code <strong className="referral-number">{plumbingPhoneLabel}</strong></span></Link>}
    </div>}
  </>;
}
