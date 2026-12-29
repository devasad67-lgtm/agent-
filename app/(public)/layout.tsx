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
    verification:{google:process.env.GOOGLE_SITE_VERIFICATION},
    openGraph:{siteName:config.brand,type:'website',images:[{url:'/porch.webp',alt:'Illustrative home repair technician at a front door'}]},
  };
}
export default function PublicLayout({children}:{children:React.ReactNode}){
  return <div className="public-site"><Header/><main id="main">{children}</main><Footer/><Suspense><Tracking id={process.env.GA_MEASUREMENT_ID||''}/></Suspense></div>;
}

