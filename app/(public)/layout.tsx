import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Footer, Header } from '@/components/site-ui';
import { Tracking } from '@/components/tracking';
import { origin,settings } from '@/lib/site';
import './plumbing.css';
export const dynamic='force-dynamic';
export async function generateMetadata():Promise<Metadata>{
  const config=await settings();
  return {metadataBase:new URL(origin()),title:{default:config.brand,template:'%s | '+config.brand},description:config.description,
    verification:{google:process.env.GOOGLE_SITE_VERIFICATION,
      other:process.env.BING_SITE_VERIFICATION?{'msvalidate.01':process.env.BING_SITE_VERIFICATION}:undefined},
    robots:process.env.SITE_INDEXING_DISABLED==='1'||process.env.SITE_BUILD_INDEXING_DISABLED==='1'?{index:false,follow:false}:undefined,
    openGraph:{siteName:config.brand,type:'website',locale:'en_US',images:[{url:'/porch.webp',alt:'Illustrative home repair technician at a front door'}]},
  };
}
export default function PublicLayout({children}:{children:React.ReactNode}){
  return <div className="public-site"><Header/><main id="main">{children}</main><Footer/><Suspense><Tracking id={process.env.GA_MEASUREMENT_ID||''}/></Suspense></div>;
}

