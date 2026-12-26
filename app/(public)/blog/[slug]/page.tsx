import { notFound } from 'next/navigation';
import Link from 'next/link';
import { db } from '@/lib/db';
import { Copy,PageIntro } from '@/components/site-ui';
import { metadata } from '@/lib/metadata';
type Props={params:Promise<{slug:string}>};
async function read(slug:string){const row=await db.article.findFirst({where:{slug,published:true}});if(!row)notFound();return row;}
export async function generateMetadata({params}:Props){const article=await read((await params).slug);return metadata(article.title,article.description,'/blog/'+article.slug);}
export default async function Page({params}:Props){const article=await read((await params).slug);return <><PageIntro {...article} label={article.topic}/><section className="wrap section reading"><Copy body={article.body}/><Link href="/#services" className="text-link">Explore home services</Link></section></>;}
