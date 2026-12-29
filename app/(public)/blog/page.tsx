import Link from 'next/link';
import { ArrowRight, BookOpen } from 'lucide-react';
import { publicArticles } from '@/lib/public-articles';
import { PageIntro } from '@/components/site-ui';
import { metadata as seo } from '@/lib/metadata';
export const metadata=seo('Blog and resources','Practical guides to plumbing, appliance repair and heating and cooling.','/blog');
export default async function Page({searchParams}:{searchParams:Promise<{after?:string}>}){
  const {after}=await searchParams;
  const rows=(await publicArticles()).filter(row=>typeof after!=='string'||row.slug>after).sort((a,b)=>a.slug<b.slug?-1:a.slug>b.slug?1:0).slice(0,19);
  return <><PageIntro title="Blog and resources" description="Practical advice for understanding common home repair problems."/><section className="wrap section article-grid">{rows.slice(0,18).map(row=><Link key={row.slug} href={'/blog/'+row.slug} className="service-card"><span className="service-icon"><BookOpen size={23}/></span><p className="topic">{row.topic}</p><h2>{row.title}</h2><p>{row.description}</p><span className="text-link">Read guide <ArrowRight size={16}/></span></Link>)}{rows.length>18&&<Link href={'/blog?after='+rows[17].slug}>Next page</Link>}</section></>;
}
