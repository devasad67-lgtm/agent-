import { InquiryPage } from '@/components/inquiry-page';
import { metadata as seo } from '@/lib/metadata';
export const metadata=seo('Request service','Describe your home repair needs and submit a service inquiry.','/service-request');
export default async function Page({searchParams}:{searchParams:Promise<{service?:string;code?:string}>}){
  const query=await searchParams;
  return <InquiryPage type="service" selected={typeof query.service==='string'?query.service:''} code={typeof query.code==='string'?query.code:''}/>;
}
