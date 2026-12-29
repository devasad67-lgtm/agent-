import { cache } from 'react';
import { db } from './db';
import { brand, disclosure } from './content';
import { plumbingDescription } from './plumbing';
const legacyTagline = 'A clearer path to home repairs.';
const legacyDescriptions = [
  'Explore home repair services and get practical homeowner advice.',
  'Explore home repair services, get practical advice, and tell us what needs fixing.',
];
export const settings = cache(async () => {
  const rows = await db.setting.findMany();
  const values = Object.fromEntries(rows.map(row => [row.key, row.value]));
  return { ...values, brand: values.brand || brand, disclosure: values.disclosure || disclosure, tagline: values.tagline || legacyTagline, description: values.description || legacyDescriptions[0] } as Record<string,string>;
});
export const homeCopy = cache(async () => {
  const config = await settings();
  const customDescription = legacyDescriptions.includes(config.description) ? '' : config.description;
  return {
    brand: config.brand,
    tagline: config.tagline === legacyTagline ? '' : config.tagline,
    description: customDescription || plumbingDescription,
    intro: customDescription || 'Your pipes shouldn’t have a more exciting life than you. Get practical advice for leaks, clogs, and cold showers, and check for a referral in your ZIP code.',
  };
});
export const categories = cache(() => db.category.findMany({ where: { published:true }, orderBy:[{position:'asc'},{name:'asc'}] }));
export function origin() {
  return new URL(process.env.SITE_URL || process.env.URL || process.env.RENDER_EXTERNAL_URL || 'http://localhost:3000').origin;
}

