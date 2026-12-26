'use client';
import { startTransition, useActionState, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Phone } from 'lucide-react';
import { sendInquiry, requestCall, type PublicState } from '@/lib/public-actions';
import { consent, contactConsent } from '@/lib/content';
import { event, marketingFields } from './tracking';
const initial:PublicState={message:''};
function enrich(form:FormData) {
  for (const [key,value] of Object.entries(marketingFields())) {
    if (!form.get(key)) form.set(key,value);
  }
}
export function InquiryForm({items,selected='',type='service',code=''}:{items:{slug:string;name:string}[];selected?:string;type?:'service'|'contact';code?:string}) {
  const [state,submit,pending]=useActionState(async (previous:PublicState,form:FormData)=>{
    enrich(form);
    const result=await sendInquiry(previous,form);
    if(result.ok) event('inquiry_submitted',{inquiry_type:type});
    return result;
  },initial);
  if(state.ok) return <div className="notice" role="status"><h2>Thank you</h2><p>{state.message}</p><Link href="/">Return home</Link></div>;
  return <form action={submit} className="form-panel" onSubmit={event=>{event.preventDefault();const data=new FormData(event.currentTarget);startTransition(()=>submit(data));}}>
    <input type="hidden" name="type" value={type}/><input type="hidden" name="code" value={code}/>
    <div className="trap" aria-hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
    <div className="form-grid">
      <label>Full name<input name="name" autoComplete="name" minLength={2} maxLength={100} required/></label>
      <label>Phone number<input name="phone" type="tel" autoComplete="tel" required maxLength={35}/></label>
      <label>Email (optional)<input name="email" type="email" autoComplete="email" maxLength={150}/></label>
      <label>ZIP code<input name="zip" autoComplete="postal-code" inputMode="numeric" pattern="[0-9]{5}" maxLength={5} required/></label>
    </div>
    {type==='service'?<label>Service needed<select name="category" defaultValue={selected} required><option value="">Select a service</option>{items.map(item=><option key={item.slug} value={item.slug}>{item.name}</option>)}</select></label>:<input type="hidden" name="category" value=""/>}
    <label>{type==='service'?'What needs fixing?':'How can we help?'}<textarea name="description" rows={5} minLength={10} maxLength={2000} required/></label>
    <label className="check"><input type="checkbox" name="consent" required/><span>{type==='service'?consent:contactConsent} I acknowledge the <Link href="/privacy">privacy policy</Link>.</span></label>
    {state.message&&<p role="alert" className="error">{state.message}</p>}
    <button className="button" disabled={pending}>{pending?'Sending…':type==='service'?'Send service request':'Send message'}<ArrowRight size={17}/></button>
  </form>;
}
export function CallForm({category,landing='',code='',source=''}:{category:string;landing?:string;code?:string;source?:string}) {
  const [zip,setZip]=useState('');
  const [state,submit,pending]=useActionState(async(previous:PublicState,form:FormData)=>{
    enrich(form);
    const result=await requestCall(previous,form);
    if(result.phone) event('call_button_click',{service:category});
    return result;
  },initial);
  useEffect(()=>{if(state.phone) window.location.href='tel:'+state.phone;},[state.phone]);
  return <form action={submit} className="call-form">
    <input type="hidden" name="category" value={category}/><input type="hidden" name="landing" value={landing}/><input type="hidden" name="code" value={code}/><input type="hidden" name="utm_source" value={source}/>
    {state.assignment&&<input type="hidden" name="assignment" value={state.assignment}/>}
    <label>ZIP code for phone referral<input name="zip" inputMode="numeric" autoComplete="postal-code" pattern="[0-9]{5}" maxLength={5} required value={zip} onChange={event=>setZip(event.target.value)}/></label>
    {state.disclosure&&<p>{state.disclosure}</p>}
    {state.message&&<p role="status">{state.message}</p>}
    {state.phone?<a href={'tel:'+state.phone} className="button"><Phone size={17}/> Open phone app</a>:<button className="button secondary" disabled={pending}><Phone size={17}/>{state.assignment?'Open phone app':'Check phone referral'}</button>}
  </form>;
}

