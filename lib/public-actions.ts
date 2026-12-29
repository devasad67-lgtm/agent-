'use server';
import { headers } from 'next/headers';
import { z } from 'zod';
import { db } from './db';
import { contactConsent, consent } from './content';
import { attribution, attributedAssignment, callOptions } from './routing';
import { allow, normalizePhone, sameOrigin, validPhone } from './security';
import { plumbingPhone, plumbingReferralCategories } from './plumbing';

export type PublicState = { message:string; ok?:boolean; assignment?:string; disclosure?:string; phone?:string; availability?:'eligible'|'unavailable' };
const tracking = {
  utm_source:z.string().max(100).optional(), utm_medium:z.string().max(100).optional(),
  utm_campaign:z.string().max(100).optional(), utm_content:z.string().max(100).optional(),
  utm_term:z.string().max(100).optional(), code:z.string().max(100).optional(),
  referrer:z.string().max(100).optional(),
};
const inquirySchema = z.object({
  name:z.string().trim().min(2).max(100),
  phone:z.string().trim().max(35).transform(normalizePhone).refine(validPhone),
  email:z.union([z.email().max(150),z.literal('')]),
  zip:z.string().regex(/^\d{5}$/),
  category:z.string().max(80), type:z.enum(['service','contact']),
  description:z.string().trim().min(10).max(2000), consent:z.literal('on'),
  website:z.literal(''), ...tracking,
});
export async function sendInquiry(_previous:PublicState, form:FormData):Promise<PublicState> {
  const hdr = await headers();
  if (!sameOrigin(hdr)) return {message:'Please reload the page and try again.'};
  if (!(await allow(hdr,'inquiry',8,30))) return {message:'Too many attempts. Please try again later.'};
  const result = inquirySchema.safeParse(Object.fromEntries(form));
  if (!result.success) return {message:'Check your phone number, ZIP code and other required fields, then try again.'};
  const data = result.data;
  const category = data.category ? await db.category.findFirst({where:{slug:data.category,published:true}}) : null;
  if (data.type==='service' && !category) return {message:'Select an available service.'};
  const assignment = category ? await attributedAssignment(category.id,data.code) : null;
  await db.inquiry.create({data:{
    type:data.type, name:data.name, phone:data.phone, email:data.email||null, zip:data.zip,
    categoryId:category?.id, description:data.description, consentText:(data.type==='service'?consent:contactConsent)+' I acknowledge the privacy policy.',
    events:{create:{kind:'INQUIRY', categoryId:category?.id, assignmentId:assignment?.id, campaignId:assignment?.campaignId, employeeId:assignment?.employeeId, ...attribution(data,data.referrer)}},
  }});
  return {ok:true,message:'Your message was received. If a response is needed, we’ll use the contact details you provided.'};
}

const callSchema = z.object({category:z.string().max(80), landing:z.string().max(80), zip:z.string().regex(/^\d{5}$/), assignment:z.string().max(80).optional(),...tracking});

const plumbingCheck = z.object({category:z.enum(plumbingReferralCategories), zip:z.string().regex(/^\d{5}$/), assignment:z.string().max(80).optional(), ...tracking});

export async function checkPlumbingAvailability(_previous:PublicState, form:FormData):Promise<PublicState> {
  const hdr = await headers();
  if (!sameOrigin(hdr) || !(await allow(hdr,'call',30,15))) return {message:'Please try again later.'};
  const result = plumbingCheck.safeParse(Object.fromEntries(form));
  if (!result.success) return {message:'Select a service and enter a five-digit ZIP code.'};
  const data = result.data;
  const category = await db.category.findFirst({where:{slug:data.category,published:true},select:{id:true}});
  const details = attribution(data,data.referrer);
  if(!data.utm_source && /^(?:www\.)?(?:google\.com|bing\.com|duckduckgo\.com|search\.yahoo\.com)$/.test(details.referrer)) details.source='organic';
  const options = category ? await callOptions(category.id,null,'',details.source,data.zip,plumbingPhone) : [];
  const approved = data.assignment?options.find(option=>option.id===data.assignment):options[0];
  if (!approved || !category) return {availability:'unavailable',message:'We couldn’t confirm a phone referral for this service and ZIP code right now.'};
  if(data.assignment) {
    await db.traffic.create({data:{kind:'CALL_CLICK',categoryId:category.id,campaignId:approved.campaignId,assignmentId:approved.id,...details}});
    return {ok:true,message:'Call-button click recorded.'};
  }
  return {
    ok:true,
    availability:'eligible',
    assignment:approved.id,
    message:'A phone referral is available. Confirm scheduling and costs with the independent provider.',
    phone:approved.number.phone,
    disclosure:approved.campaign.network.disclosure,
  };
}

export async function requestCall(_previous:PublicState, form:FormData):Promise<PublicState> {
  const hdr = await headers();
  if (!sameOrigin(hdr) || !(await allow(hdr,'call',30,15))) return {message:'Please try again later.'};
  const result = callSchema.safeParse(Object.fromEntries(form));
  if (!result.success) return {message:'Enter a valid five-digit ZIP code.'};
  const data = result.data;
  const category = await db.category.findFirst({where:{slug:data.category,published:true}});
  const landing = data.landing ? await db.landing.findFirst({where:{slug:data.landing,categoryId:category?.id,published:true}}) : null;
  if (!category || (data.landing && !landing)) return {message:'This page is unavailable.'};
  const details = attribution(data,data.referrer);
  const options = await callOptions(category.id, landing?.id || null, data.code || '', details.source, data.zip);
  const selected = data.assignment ? options.find(option=>option.id===data.assignment) : options[0];
  if (!selected) return {message:'A phone referral is unavailable for this ZIP code. You can still send an inquiry.'};
  if (!data.assignment) return {ok:true,message:'A phone referral is available. Timing and terms are set by the provider.',assignment:selected.id,disclosure:selected.campaign.network.disclosure};
  await db.traffic.create({data:{kind:'CALL_CLICK',categoryId:category.id,campaignId:selected.campaignId,assignmentId:selected.id,employeeId:selected.employeeId,...details}});
  return {ok:true,message:'Your phone app can open the referral number.',phone:selected.number.phone,disclosure:selected.campaign.network.disclosure};
}

