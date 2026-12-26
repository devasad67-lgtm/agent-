import type { Metadata } from 'next';
export function metadata(title:string,description:string,path:string):Metadata {
  return {title,description,alternates:{canonical:path},openGraph:{title,description,url:path,images:[{url:'/porch.webp',alt:'Illustrative home repair technician at a front door'}]},twitter:{card:'summary_large_image',title,description,images:['/porch.webp']}};
}

