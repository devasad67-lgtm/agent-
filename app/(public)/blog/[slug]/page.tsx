import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Copy, PageIntro } from '@/components/site-ui';
import { BreadcrumbData, StructuredData } from '@/components/structured-data';
import { PlumbingAvailability } from '@/components/plumbing-availability';
import { metadata, plumbingImage } from '@/lib/metadata';
import { plumbingGuide } from '@/lib/plumbing-guides';
import { publicArticle, publicArticles } from '@/lib/public-articles';
import { categories, origin, settings } from '@/lib/site';

type Props={params:Promise<{slug:string}>};
async function read(slug:string) {
  const article=await publicArticle(slug);
  if(!article) notFound();
  return article;
}

export async function generateMetadata({params}:Props) {
  const article=await read((await params).slug);
  const base=metadata(article.title,article.description,'/blog/'+article.slug,plumbingGuide(article.slug)?plumbingImage:undefined);
  return {...base,openGraph:{...base.openGraph,type:'article' as const}};
}

export default async function Page({params}:Props) {
  const article=await read((await params).slug);
  const guide=plumbingGuide(article.slug);
  const [config,items,related]=await Promise.all([
    settings(),guide?categories():[],guide?publicArticles():[],
  ]);
  const service=items.find(item=>item.slug===guide?.service);
  const path='/blog/'+article.slug;
  const blog={path:'/blog',name:'Resources'};
  const organization=new URL('/#organization',origin()).href;
  return <>
    <BreadcrumbData trail={[blog,{name:article.title,path}]}/>
    <StructuredData data={{
      '@context':'https://schema.org','@type':'Article',headline:article.title,description:article.description,
      inLanguage:'en-US',mainEntityOfPage:new URL(path,origin()).href,
      author:{'@type':'Organization','@id':organization,name:config.brand},
      publisher:{'@type':'Organization','@id':organization,name:config.brand},
      ...(article.updatedAt?{dateModified:article.updatedAt.toISOString()}:{}),
    }}/>
    <PageIntro {...article} parent={blog}/>
    <div className="wrap section split">
      <article className="reading">
        <Copy body={article.body}/>
        {guide?.sections.map(([title,body])=><section key={title}><h2>{title}</h2><Copy body={body}/></section>)}
        {guide?.sources&&<section><h2>Sources</h2><ul className="guide-links">{guide.sources.map(([label,url])=><li key={url}><a href={url}>{label}</a></li>)}</ul></section>}
        {guide&&<section><h2>Related plumbing guides</h2><ul className="guide-links">
          {service&&<li><Link href={'/services/'+service.slug}>{service.name} help</Link></li>}
          {related.filter(item=>guide.related.includes(item.slug)).map(item=><li key={item.slug}><Link href={'/blog/'+item.slug}>{item.title}</Link></li>)}
        </ul></section>}
        <Link href="/blog" className="text-link">Browse homeowner guides</Link>
      </article>
      {service&&<aside className="service-aside"><PlumbingAvailability items={[service]}/><p className="disclosure">{config.disclosure} <Link className="text-link" href="/disclosure">Referral disclosure</Link></p></aside>}
    </div>
  </>;
}
