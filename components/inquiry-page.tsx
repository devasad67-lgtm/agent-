import { categories,settings } from '@/lib/site';
import Link from 'next/link';
import { InquiryForm } from './forms';
import { PageIntro } from './site-ui';
import { plumbingPhoneLabel } from '@/lib/plumbing';
export async function InquiryPage({type,selected='',code=''}:{type:'service'|'contact';selected?:string;code?:string}){
  const [list,config]=await Promise.all([categories(),settings()]);
  const service=type==='service';
  return <><PageIntro title={service?'Request service':'Contact us'} description={service?'Share what you need help with and where you’re located.':'Send a question about the site, an inquiry or how referrals work.'}/><div className="wrap section split"><InquiryForm type={type} items={list} selected={selected} code={code}/><aside className="info-card"><h2>{service?'What happens next?':'How we use your details'}</h2><p>{service?'We review your request. Where an eligible referral is available and you have authorized sharing, we may connect you with an independent provider.':'We use your contact details to respond to your message.'}</p><p>{config.disclosure}</p><p><strong className="referral-number">{plumbingPhoneLabel}</strong> · Plumbing referral number</p><Link href="/#availability" className="text-link">Check for a plumbing phone referral</Link></aside></div></>;
}
