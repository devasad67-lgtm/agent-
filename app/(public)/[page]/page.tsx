import { notFound } from 'next/navigation';
import { pages } from '@/lib/content';
import { settings } from '@/lib/site';
import { Copy, PageIntro } from '@/components/site-ui';
import { metadata } from '@/lib/metadata';
type Props={params:Promise<{page:string}>};
async function read(page:string) {
  if(!Object.hasOwn(pages,page)) notFound();
  const values=await settings();
  const fallback=pages[page];
  return {title:values[page+'.title']||fallback.title,description:values[page+'.description']||fallback.description,body:values[page+'.body']||fallback.body};
}
export async function generateMetadata({params}:Props){
  const {page}=await params;const data=await read(page);return metadata(data.title,data.description,'/'+page);
}
export default async function Info({params}:Props){
  const {page}=await params;const data=await read(page);
  return <><PageIntro {...data}/><section className="wrap reading section"><Copy body={data.body}/>{page==='privacy'&&<p>With optional analytics consent, we count activity in hourly totals with the public page, approximate country, device category and broad referral source. Usage reporting stores no visitor identifier, IP address, submitted ZIP, contact details or form content. You can change your choice in the footer.</p>}</section></>;
}
