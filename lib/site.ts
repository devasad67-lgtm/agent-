import { cache } from 'react';
import { db } from './db';
import { brand, disclosure } from './content';
export const settings = cache(async () => {
  const rows = await db.setting.findMany();
  const values = Object.fromEntries(rows.map(row => [row.key, row.value]));
  return { ...values, brand: values.brand || brand, disclosure: values.disclosure || disclosure, tagline: values.tagline || 'A clearer path to home repairs.', description: values.description || 'Explore home repair services and get practical homeowner advice.' } as Record<string,string>;
});
export const categories = cache(() => db.category.findMany({ where: { published:true }, orderBy:[{position:'asc'},{name:'asc'}] }));
export function origin() {
  return new URL(process.env.SITE_URL || process.env.RENDER_EXTERNAL_URL || 'http://localhost:3000').origin;
}

