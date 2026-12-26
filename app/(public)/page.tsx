import Link from 'next/link';
import Image from 'next/image';
import { ArrowDown, ArrowRight, ClipboardList, Compass, House, MessageSquareText, ShieldCheck } from 'lucide-react';
import { categories, origin, settings } from '@/lib/site';
import { ServiceCard } from '@/components/site-ui';
import { metadata } from '@/lib/metadata';
export async function generateMetadata(){const config=await settings();return {...metadata(config.brand,config.description,'/'),title:{absolute:config.brand}};}
export default async function Home(){
  const [list,config]=await Promise.all([categories(),settings()]);
  const steps=[
    {Icon:Compass,title:'Find your service',copy:'Get familiar with common issues and what to look for.'},
    {Icon:ClipboardList,title:'Tell us what’s wrong',copy:'Share your ZIP code and a few details about the issue.'},
    {Icon:MessageSquareText,title:'Explore your options',copy:'When a referral is available, decide whether to speak with an independent provider.'},
  ];
  const data=JSON.stringify({'@context':'https://schema.org','@type':'WebSite',name:config.brand,url:origin(),description:config.description}).replace(/</g,'\\u003c');
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:data}}/>
    <section className="hero"><div className="wrap hero-grid">
      <div className="hero-copy"><div className="eyebrow"><span/> Home repair resources & referrals</div>
        <h1>{config.tagline==='A clearer path to home repairs.' ? <>A clearer path<br className="desktop-break"/> to <em>home repairs.</em></> : config.tagline}</h1>
        <p>{config.description} When a referral is available, we can help you connect with an independent provider.</p>
        <div className="hero-actions"><Link className="button" href="/service-request">Request Service <ArrowRight size={19}/></Link><Link className="button secondary" href="#services">Explore Services <ArrowDown size={17}/></Link></div>
        <div className="hero-note"><ShieldCheck size={20}/><Link href="/disclosure">Independent referrals and advertising disclosure</Link></div>
      </div>
      <div className="hero-photo"><Image src="/porch.webp" alt="Illustrative home repair technician on a front porch" fill priority sizes="(max-width: 760px) 94vw, 50vw"/><div className="photo-caption"><House size={20}/><span>Home repair starts here</span></div></div>
    </div></section>
    <section className="section wrap" id="services"><div className="section-title"><div><div className="eyebrow"><span/> Browse services</div><h2>What needs fixing?</h2></div><p>Find a guide for common household repairs, or send us a service inquiry.</p></div>
      <div className="services-grid">{list.map(item=><ServiceCard key={item.id} item={item}/>)}</div>
    </section>
    <section className="section steps"><div className="wrap"><div className="eyebrow"><span/> How it works</div><h2>Take the next step with confidence.</h2><div className="steps-grid">{steps.map(({Icon,title,copy})=><article key={title}><Icon size={27}/><h3>{title}</h3><p>{copy}</p></article>)}</div><Link href="/how-it-works" className="text-link">See how referrals work <ArrowRight size={17}/></Link></div></section>
    <section className="wrap section"><div className="resource-band"><div><h2>Start with a repair guide.</h2><p>Get practical tips on plumbing, appliance repair, heating, and cooling.</p></div><Link className="button secondary" href="/blog">Browse resources <ArrowRight size={17}/></Link></div></section>
  </>;
}
