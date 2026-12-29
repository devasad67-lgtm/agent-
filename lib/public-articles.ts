import { cache } from 'react';
import { articles as defaults } from './content';
import { db } from './db';
import { plumbingGuide, plumbingGuides } from './plumbing-guides';

type ArticleEntry = {slug:string;title:string;description:string;topic:string;body:string;updatedAt?:Date};

function editorialCopy(slug:string,row?:ArticleEntry):ArticleEntry {
  const guide=plumbingGuide(slug);
  const seed=defaults.find(item=>item.slug===slug);
  if(!row) return {slug,title:guide!.title,description:guide!.description,topic:'Plumbing',body:''};
  if(!guide) return row;
  return {...row,
    title:row.title===seed?.title?guide.title:row.title,
    description:row.description===seed?.description?guide.description:row.description,
    body:row.body===seed?.body?'':row.body,
  };
}

export const publicArticle = cache(async (slug:string) => {
  const row=await db.article.findUnique({where:{slug}});
  if(row) return row.published?editorialCopy(slug,row):null;
  return Object.hasOwn(plumbingGuides,slug)?editorialCopy(slug):null;
});

export const publicArticles = cache(async () => {
  const rows=await db.article.findMany({orderBy:{updatedAt:'desc'}});
  const builtIn=Object.keys(plumbingGuides).filter(slug=>!rows.some(row=>row.slug===slug));
  return [
    ...rows.filter(row=>row.published).map(row=>editorialCopy(row.slug,row)),
    ...builtIn.map(slug=>editorialCopy(slug)),
  ];
});
