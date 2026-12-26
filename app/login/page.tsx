import { redirect } from 'next/navigation';
import Link from 'next/link';
import { viewer } from '@/lib/auth';
import { LoginForm } from '@/components/admin-form';
export const metadata={title:'Staff sign in',robots:{index:false,follow:false}};
export const dynamic='force-dynamic';
export default async function Page(){
  if(await viewer()) redirect('/admin');
  return <main className="login" id="main"><div><Link href="/" className="text-link">← Back to website</Link><LoginForm/></div></main>;
}
