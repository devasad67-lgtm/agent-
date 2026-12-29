import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, CircleCheck, Droplets, Flame, House, Phone, WashingMachine, Wind, Wrench } from 'lucide-react';
import type { Category } from '@prisma/client';
import { categories, settings } from '@/lib/site';
import { PrivacyButton } from './tracking';
import { plumbingPhoneLabel } from '@/lib/plumbing';
export const icons = {wrench:Wrench, appliance:WashingMachine,hvac:Wind,drain:Droplets,heater:Flame,home:House};
export function Icon({name}:{name:string}) {
  const Graphic=icons[name as keyof typeof icons] || House;
  return <Graphic size={24} strokeWidth={1.65} aria-hidden />;
}
export function Brand({name}:{name:string}) {
  return <Link href="/" className="brand"><Image src="/mark.svg" width={43} height={43} alt=""/><span>{name === 'USA Home Services Connect' ? <>USA Home Services<small>CONNECT</small></> : name}</span></Link>;
}
export async function Header() {
  const config=await settings();
  return <><div className="top"><div className="wrap top-inner"><span><Phone size={14} aria-hidden/> <strong className="referral-number">{plumbingPhoneLabel}</strong><span className="phone-top-note">Plumbing referrals</span></span><Link href="/disclosure">Independent referral platform <ArrowRight size={13}/></Link></div></div>
    <header className="header"><div className="wrap nav"><Brand name={config.brand}/><nav aria-label="Main navigation"><Link href="/#services">Plumbing</Link><Link href="/how-it-works">How it works</Link><Link href="/blog">Resources</Link><Link href="/contact">Contact</Link></nav><Link className="button nav-cta" href="/#availability">Check your ZIP <ArrowRight size={17}/></Link></div></header></>;
}
export async function Footer() {
  const [config,list]=await Promise.all([settings(),categories()]);
  return <footer><div className="wrap footer-grid"><div><Brand name={config.brand}/><p>{config.disclosure}</p><p><strong className="referral-number">{plumbingPhoneLabel}</strong></p><Link href="/#availability">Check availability to call</Link></div><div><h2>Services</h2>{list.map(item=><Link key={item.slug} href={'/services/'+item.slug}>{item.name}</Link>)}</div><div><h2>Resources</h2><Link href="/about">About us</Link><Link href="/how-it-works">How it works</Link><Link href="/blog">Guides and articles</Link><Link href="/zip-directory">U.S. ZIP directory</Link><Link href="/faq">FAQs</Link><Link href="/contact">Contact us</Link></div><div><h2>Policies</h2><Link href="/privacy">Privacy policy</Link><Link href="/terms">Terms of use</Link><Link href="/disclosure">Referral disclosure</Link><PrivacyButton/></div></div><div className="wrap footer-bottom">© {new Date().getFullYear()} {config.brand}</div></footer>;
}
export function ServiceCard({item}:{item:Category}) {
  return <Link className="service-card" href={'/services/'+item.slug}><span className={'service-icon '+item.icon}><Icon name={item.icon}/></span><span className="card-arrow"><ArrowRight size={19}/></span><h3>{item.name}</h3><p>{item.description}</p></Link>;
}
export function PageIntro({title,description,label,parent}:{title:string;description:string;label?:string;parent?:{path:string;name:string}}) {
  return <section className="page-intro"><div className="wrap"><nav aria-label="Breadcrumb" className="breadcrumb"><Link href="/">Home</Link>{parent?<><span aria-hidden> / </span><Link href={parent.path}>{parent.name}</Link></>:label&&<span> / {label}</span>}</nav><h1>{title}</h1><p>{description}</p></div></section>;
}
export function Copy({body}:{body:string}) {
  return <div className="copy">{body.split(/\r?\n\s*\r?\n/).filter(Boolean).map((paragraph,index)=><p key={index}>{paragraph}</p>)}</div>;
}
export function Problems({value}:{value:string}) {
  return <ul className="problems">{value.split('|').filter(Boolean).map(problem=><li key={problem}><CircleCheck size={19}/>{problem}</li>)}</ul>;
}

