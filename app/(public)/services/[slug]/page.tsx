import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { metadata, plumbingImage } from '@/lib/metadata';
import { ServicePage } from '@/components/service-page';
import { plumbingService } from '@/lib/plumbing-guides';
import { services } from '@/lib/content';
type Props={params:Promise<{slug:string}>;searchParams:Promise<Record<string,string|undefined>>};
async function read(slug:string){const item=await db.category.findFirst({where:{slug,published:true}});if(!item) notFound();return item;}
export async function generateMetadata({params}:Props){
  const item=await read((await params).slug);
  const guide=plumbingService(item.slug);
  const seed=services.find(service=>service.slug===item.slug);
  return metadata(guide&&item.name===seed?.name?guide.title:item.name,
    guide&&item.description===seed?.description?guide.description:item.description,
    '/services/'+item.slug,guide?plumbingImage:undefined);
}
export default async function Page({params,searchParams}:Props){return <ServicePage item={await read((await params).slug)} query={await searchParams}/>;}
