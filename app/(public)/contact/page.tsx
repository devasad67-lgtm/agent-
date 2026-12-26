import { InquiryPage } from '@/components/inquiry-page';
import { metadata as seo } from '@/lib/metadata';
export const metadata=seo('Contact us','Ask us about the site, a service inquiry or how referrals work.','/contact');
export default function Page(){return <InquiryPage type="contact"/>;}
