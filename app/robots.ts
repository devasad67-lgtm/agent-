import type { MetadataRoute } from 'next';
import { origin } from '@/lib/site';
export const dynamic='force-dynamic';
export default function robots():MetadataRoute.Robots {
  if(process.env.SITE_INDEXING_DISABLED==='1'||process.env.SITE_BUILD_INDEXING_DISABLED==='1') return {rules:{userAgent:'*',disallow:'/'}};
  return {rules:{userAgent:'*',allow:'/',disallow:['/admin','/login','/api/']},sitemap:origin()+'/sitemap.xml'};
}
