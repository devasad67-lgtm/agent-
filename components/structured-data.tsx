import { origin } from '@/lib/site';

export function StructuredData({data}:{data:object}) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replace(/</g,'\\u003c')}}/>;
}

export function BreadcrumbData({trail}:{trail:{name:string;path:string}[]}) {
  return <StructuredData data={{
    '@context':'https://schema.org',
    '@type':'BreadcrumbList',
    itemListElement:[{name:'Home',path:'/'},...trail].map(({name,path},index)=>({
      '@type':'ListItem',position:index+1,name,item:new URL(path,origin()).href,
    })),
  }}/>;
}
