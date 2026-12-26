import 'dotenv/config';
import { db } from '../lib/db';
import { articles, brand, pages, services, disclosure } from '../lib/content';
async function seed() {
  for (const name of ['Lead Smart', 'ResultCalls', 'ClickDealer', 'CallBridge USA']) {
    await db.network.upsert({where:{name}, update:{}, create:{name}});
  }
  for (const category of services) await db.category.upsert({where:{slug:category.slug},update:{},create:category});
  for (const article of articles) await db.article.upsert({where:{slug:article.slug},update:{},create:article});
  const settings = {brand, disclosure, tagline: 'A clearer path to home repairs.', description: 'Explore home repair services, get practical advice, and tell us what needs fixing.', ...Object.fromEntries(Object.entries(pages).flatMap(([key,page]) => Object.entries(page).map(([field,value]) => [key+'.'+field,value])))};
  for (const [key,value] of Object.entries(settings)) await db.setting.upsert({where:{key}, update:{}, create:{key,value}});
}
seed().catch(error => { console.error(error); process.exitCode=1; }).finally(() => db.$disconnect());

