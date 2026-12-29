import type { Metadata } from 'next';
export function metadata(title:string,description:string,path:string,image={url:'/porch.webp',alt:'Illustrative home repair technician at a front door'}):Metadata {
  return {title,description,alternates:{canonical:path},openGraph:{title,description,url:path,images:[image]},twitter:{card:'summary_large_image',title,description,images:[image.url]}};
}

