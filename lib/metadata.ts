import type { Metadata } from 'next';
export function metadata(title:string,description:string,path:string,image={url:'/porch.webp',alt:'Illustrative home repair technician at a front door'}):Metadata {
  return {title,description,alternates:{canonical:path},openGraph:{title,description,url:path,type:'website',locale:'en_US',images:[image]},twitter:{card:'summary_large_image',title,description,images:[image.url]}};
}

export const plumbingImage={url:'/plumbing-hero.webp',alt:'Illustration of a plumber working beneath a kitchen sink',width:1440,height:960};

