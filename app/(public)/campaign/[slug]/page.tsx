import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { metadata } from '@/lib/metadata';
import { ServicePage } from '@/components/service-page';
type Props={params:Promise<{slug:string}>;searchParams:Promise<Record<string,string|undefined>>};
async function read(slug:string){const item=await db.landing.findFirst({where:{slug,published:true,category:{published:true}},include:{category:true}});if(!item) notFound();return item;}
export async function generateMetadata({params}:Props){const item=await read((await params).slug);return metadata(item.title,item.description,'/campaign/'+item.slug);}
export default async function Page({params,searchParams}:Props){const landing=await read((await params).slug);return <ServicePage item={landing.category} landing={landing} query={await searchParams}/>;}
