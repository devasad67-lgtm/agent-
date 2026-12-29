import type { Prisma } from '@prisma/client';
import { db } from './db';
import { validPhone } from './security';

export type Attribution = { source:string; medium:string; label:string; content:string; term:string; referrer:string };
const clean = (value: string | undefined) => /^[\p{L}\p{N} ._:@/-]{1,100}$/u.test(value || '') ? value! : '';
export function attribution(input: Record<string,string|undefined>, referrer?: string): Attribution {
  let host = '';
  try { host = clean(new URL(referrer || '').hostname); } catch {}
  return { source:clean(input.utm_source).toLowerCase() || (host ? 'referral' : 'direct'), medium:clean(input.utm_medium), label:clean(input.utm_campaign), content:clean(input.utm_content), term:clean(input.utm_term), referrer:host };
}
const eligible = {
  endedAt:null,
  number:{active:true},
  campaign:{active:true, approval:'APPROVED', network:{active:true}, category:{published:true}},
  AND:[{OR:[{employeeId:null},{employee:{active:true,role:'EMPLOYEE'}}]},{OR:[{landingId:null},{landing:{published:true}}]}],
} satisfies Prisma.AssignmentWhereInput;

export async function attributedAssignment(categoryId: string, code?: string) {
  if (!code) return null;
  return db.assignment.findFirst({where:{...eligible,linkCode:code,campaign:{...eligible.campaign,categoryId}},select:{id:true,campaignId:true,employeeId:true}});
}
export function inHours(hours: string, timezone: string, now = new Date()) {
  if (hours === 'always') return true;
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:timezone, weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(now).map(part => [part.type,part.value]));
  const time = parts.hour+':'+parts.minute;
  return hours.split(',').some(range => {
    const [day, start, end] = range.trim().split(/[ -]/);
    return day === parts.weekday && time >= start && time < end;
  });
}
export async function callOptions(categoryId: string, landingId: string | null, code: string, source: string, zip?: string, phone?: string) {
  const where: Prisma.AssignmentWhereInput = {
    ...eligible, campaign:{...eligible.campaign,categoryId},
    number:{...eligible.number,...(phone ? {phone} : {})},
    ...(code ? {linkCode:code, ...(landingId ? {landingId} : {})} : {employeeId:null,landingId}),
  };
  const candidates = await db.assignment.findMany({where,include:{campaign:{include:{network:true}},number:true},orderBy:[{startedAt:'desc'},{id:'asc'}]});
  return candidates.filter(({campaign,number}) =>
    campaign.networkId === number.networkId && validPhone(number.phone) &&
    campaign.sources.split(',').map(s=>s.trim()).includes(source) &&
    inHours(campaign.hours,campaign.timezone) &&
    campaign.coverage.split(',').map(s=>s.trim()).some(range => range === 'US' || (/^\d{5}$/.test(range) && (!zip || range === zip)) || (/^\d{3}\*$/.test(range) && (!zip || zip.startsWith(range.slice(0,3)))))
  );
}

