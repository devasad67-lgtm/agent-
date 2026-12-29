import type { MetadataRoute } from 'next';
import { db } from '@/lib/db';
import { categories,origin } from '@/lib/site';
import { pages } from '@/lib/content';
export const dynamic='force-dynamic';
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
  const [list,articles,landings]=await Promise.all([categories(),db.article.findMany({where:{published:true},select:{slug:true,updatedAt:true}}),db.landing.findMany({where:{published:true,category:{published:true}},select:{slug:true}})]);
  const site=origin();
  const paths=['/',...Object.keys(pages).map(page=>'/'+page),'/blog','/contact','/service-request',...list.map(item=>'/services/'+item.slug),...landings.map(item=>'/campaign/'+item.slug)];
  return paths.map(path=>({url:new URL(path,site).href})).concat(articles.map(article=>({url:new URL('/blog/'+article.slug,site).href,lastModified:article.updatedAt})));
}
