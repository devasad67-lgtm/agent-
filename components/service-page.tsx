import type { Category, Landing } from '@prisma/client';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { callOptions, attribution } from '@/lib/routing';
import { settings } from '@/lib/site';
import { CallForm } from './forms';
import { Copy, PageIntro, Problems } from './site-ui';
export async function ServicePage({item,landing,query}:{item:Category;landing?:Landing;query:Record<string,string|undefined>}){
  const code=typeof query.code==='string'?query.code.slice(0,100):'';
  const utm=Object.fromEntries(Object.entries(query).filter(([key,value])=>key.startsWith('utm_')&&typeof value==='string')) as Record<string,string>;
  const source=attribution(utm).source;
  const [config,options]=await Promise.all([settings(),callOptions(item.id,landing?.id||null,code,source)]);
  const params=new URLSearchParams({...utm,service:item.slug,...(code?{code}:{})});
  return <><PageIntro title={landing?.title||item.name} description={landing?.description||item.description} label="Services"/><div className="wrap section split">
    <article className="reading"><h2>Common problems</h2><Problems value={item.problems}/><h2>What to check first</h2><Copy body={landing?.body||item.body}/><h2>Frequently asked questions</h2><div className="faq">{item.faqs.split(/\r?\n/).filter(Boolean).map(line=>{const [label,answer]=line.split('|');return <details key={line}><summary>{label}</summary><p>{answer}</p></details>;})}</div><p><Link href="/blog" className="text-link">Explore home repair guides <ArrowRight size={16}/></Link></p></article>
    <div className="service-aside">
      {item.slug==='appliance-repair'&&<Image className="service-photo" src="/appliance.webp" width={1200} height={800} sizes="(max-width: 760px) 94vw, 33vw" alt="Illustrative appliance technician checking a washer’s model label"/>}
      <aside className="info-card"><h2>Need help with a repair?</h2><p>Tell us what’s happening and share your ZIP code.</p><Link href={'/service-request?'+params} className="button">Request Service <ArrowRight size={17}/></Link>{options.length>0&&<CallForm category={item.slug} landing={landing?.slug} code={code} source={source}/>}<p className="disclosure">{config.disclosure}</p><Link href="/disclosure">Full referral disclosure</Link></aside>
    </div>
  </div></>;
}
