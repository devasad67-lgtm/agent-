'use server';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { Prisma, type User } from '@prisma/client';
import { z } from 'zod';
import { db } from './db';
import { requireAdmin, signIn, signOut } from './auth';
import { allow, hashPassword, normalizePhone, sameOrigin, validPhone, verifyPassword } from './security';
import { modules, settingGroups } from './admin-spec';
export type SaveState={message:string};
const text=(max=160)=>z.string().trim().min(1).max(max);
const soft=(max=12000)=>z.string().trim().max(max);
const slug=z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(80);
const id=z.string().regex(/^[a-z0-9]{10,40}$/);
const optionalId=z.union([id,z.literal('')]).transform(value=>value||null);
const on=z.preprocess(value=>value==='on',z.boolean());
const integer=z.coerce.number().int().min(0).max(100000000);
const publication=z.object({slug,description:text(300),body:soft(),published:on});
const network=z.object({name:text(),active:on,disclosure:soft(3000)});
const campaign=z.object({
  name:text(), networkId:id, categoryId:id, approval:z.enum(['PENDING','APPROVED','SUSPENDED']), active:on,
  coverage:soft(), sources:soft(2000), hours:soft(3000),timezone:text(80).refine(value=>{try{new Intl.DateTimeFormat('en-US',{timeZone:value});return true;}catch{return false;}}),
  payoutCents:integer, qualification:soft(), restrictions:soft(),creatives:soft(),
}).superRefine((data,ctx)=>{
  const invalid=(path:string,message:string)=>ctx.addIssue({code:'custom',path:[path],message});
  if(data.coverage && data.coverage.split(',').some(value=>! /^(US|\d{5}|\d{3}\*)$/.test(value.trim()))) invalid('coverage','Use approved ZIPs, ZIP prefixes or US.');
  if(data.sources && data.sources.split(',').some(value=>! /^[a-z0-9_-]{1,100}$/.test(value.trim()))) invalid('sources','Use lowercase UTM source labels.');
  if(data.hours && data.hours!=='always' && data.hours.split(',').some(value=>{
    const match=/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun) ((?:[01]\d|2[0-3]):[0-5]\d)-((?:[01]\d|2[0-3]):[0-5]\d|24:00)$/.exec(value.trim());
    return !match||match[2]>=match[3];
  })) invalid('hours','Use approved operating hours in the indicated format.');
  if(data.approval==='APPROVED'&&(!data.coverage||!data.sources||!data.hours||!data.qualification)) invalid('approval','Document coverage, source permissions, hours and qualification before approving.');
});
const number=z.object({networkId:id,phone:text(35).transform(normalizePhone).refine(validPhone,'Enter a valid, affiliate-supplied US number.'),active:on});
const landing=publication.extend({categoryId:id,campaignId:optionalId,title:text()});
const category=publication.extend({name:text(),problems:text(3000),faqs:text(5000),icon:text(40),position:integer}).refine(data=>data.body.length>0,{path:['body'],message:'Add useful service information.'});
const article=publication.extend({title:text(),topic:text(90)}).refine(data=>data.body.length>0,{path:['body'],message:'Add the article body.'});
const employee=z.object({name:text(),email:z.email().max(160).transform(value=>value.toLowerCase()),password:z.union([z.literal(''),z.string().min(14).max(128)]),active:on,commissionCents:integer});
const assignment=z.object({campaignId:id,numberId:id,landingId:optionalId,employeeId:optionalId,end:on});
const call=z.object({
  reference:text(140),campaignId:id,employeeId:optionalId,occurredAt:z.iso.datetime({offset:true}).transform(value=>new Date(value)).refine(value=>value<=new Date()),
  source:z.enum(['AFFILIATE_REPORT','MANUAL_VERIFIED']),evidence:text(5000),state:z.enum(['REPORTED','QUALIFIED','REJECTED','PAID']),revenueCents:integer,
});
class InputError extends Error {}
type Tx=Prisma.TransactionClient;

async function getEmployee(tx:Tx,employeeId:string|null):Promise<User|null>{
  if(!employeeId) return null;
  const person=await tx.user.findFirst({where:{id:employeeId,role:'EMPLOYEE'}});
  if(!person) throw new InputError('Choose an employee account.');
  return person;
}

export async function login(_previous:SaveState, form:FormData):Promise<SaveState>{
  const hdr=await headers();
  if(!sameOrigin(hdr)) return {message:'Reload and try again.'};
  const email=z.email().max(160).safeParse(String(form.get('email')||'').trim().toLowerCase());
  const password=z.string().min(1).max(128).safeParse(form.get('password'));
  if(!(await allow(hdr,'login-client',25,15)) || (email.success && !(await allow(new Headers(),'login-account:'+email.data,7,15)))) return {message:'Too many attempts. Try again later.'};
  if(!email.success||!password.success) return {message:'Email or password is incorrect.'};
  const user=await db.user.findUnique({where:{email:email.data}});
  const fake='00000000000000000000000000000000:'+ '00'.repeat(64);
  const matches=verifyPassword(password.data,user?.password||fake);
  if(!user?.active||!matches) return {message:'Email or password is incorrect.'};
  await signIn(user.id);
  await db.audit.create({data:{actorId:user.id,action:'login',target:'account'}});
  redirect('/admin');
}
export async function logout(){
  if(sameOrigin(await headers())) await signOut();
  redirect('/login');
}

async function apply(tx:Tx,section:string,key:string,raw:Record<string,FormDataEntryValue>){
  switch(section){
    case 'networks':{
      const data=network.parse(raw);
      return key?tx.network.update({where:{id:key},data}):tx.network.create({data});
    }
    case 'campaigns':{
      const data=campaign.parse(raw);
      if(key){
        const current=await tx.campaign.findUniqueOrThrow({where:{id:key}});
        if((current.categoryId!==data.categoryId||current.networkId!==data.networkId) && await tx.assignment.count({where:{campaignId:key}})) throw new InputError('Create a new campaign to change the network or service after assignments exist.');
      }
      return key?tx.campaign.update({where:{id:key},data}):tx.campaign.create({data});
    }
    case 'numbers':{
      const data=number.parse(raw);
      if(key){
        const current=await tx.trackingNumber.findUniqueOrThrow({where:{id:key}});
        if((current.networkId!==data.networkId||current.phone!==data.phone) && await tx.assignment.count({where:{numberId:key}})) throw new InputError('Create a new number record to preserve assignment history.');
      }
      return key?tx.trackingNumber.update({where:{id:key},data}):tx.trackingNumber.create({data});
    }
    case 'assignments':{
      if(key){
        if(raw.end!=='on') throw new InputError('To change an assignment, end it and create a new one.');
        return tx.assignment.update({where:{id:key,endedAt:null},data:{endedAt:new Date()}});
      }
      const {end,...data}=assignment.parse(raw);
      if(end) throw new InputError('An assignment begins as active.');
      const [campaignRow,numberRow,landingRow]=await Promise.all([
        tx.campaign.findUniqueOrThrow({where:{id:data.campaignId}}),
        tx.trackingNumber.findUniqueOrThrow({where:{id:data.numberId}}),
        data.landingId?tx.landing.findUniqueOrThrow({where:{id:data.landingId}}):null,
        getEmployee(tx,data.employeeId),
      ]);
      if(campaignRow.networkId!==numberRow.networkId) throw new InputError('The campaign and tracking number must belong to the same network.');
      if(landingRow && (landingRow.categoryId!==campaignRow.categoryId||landingRow.campaignId!==campaignRow.id)) throw new InputError('Set the landing page to this campaign and service first.');
      if(await tx.assignment.count({where:{...data,endedAt:null}})) throw new InputError('An active assignment already exists.');
      return tx.assignment.create({data});
    }
    case 'categories':{
      const data=category.parse(raw);
      return key?tx.category.update({where:{id:key},data}):tx.category.create({data});
    }
    case 'landings':{
      const data=landing.parse(raw);
      if(data.campaignId && !await tx.campaign.findFirst({where:{id:data.campaignId,categoryId:data.categoryId}})) throw new InputError('Choose a campaign for the selected service.');
      if(key&&await tx.assignment.count({where:{landingId:key,endedAt:null,campaignId:{not:data.campaignId||''}}})) throw new InputError('End existing number assignments before changing the campaign.');
      return key?tx.landing.update({where:{id:key},data}):tx.landing.create({data});
    }
    case 'inquiries':return tx.inquiry.update({where:{id:key},data:z.object({status:z.enum(['NEW','IN_REVIEW','CLOSED'])}).parse(raw)});
    case 'employees':{
      const {password,...data}=employee.parse(raw);
      if(!key && !password) throw new InputError('A password is required for a new account.');
      if(key){
        if(!data.active||password) await tx.session.deleteMany({where:{userId:key}});
        return tx.user.update({where:{id:key,role:'EMPLOYEE'},data:{...data,...(password?{password:hashPassword(password)}:{})}});
      }
      return tx.user.create({data:{...data,password:hashPassword(password),role:'EMPLOYEE'}});
    }
    case 'commissions':{
      const data=call.parse(raw);
      const person=await getEmployee(tx,data.employeeId);
      const old=key?await tx.callRecord.findUniqueOrThrow({where:{id:key}}):null;
      if(old?.state==='PAID') throw new InputError('Paid records are locked.');
      if(data.state==='PAID' && (old?.state!=='QUALIFIED'||old.employeeId!==data.employeeId||old.campaignId!==data.campaignId||old.reference!==data.reference||old.revenueCents!==data.revenueCents||!person)) throw new InputError('Mark an existing qualified employee call as paid without changing payment details.');
      const qualified=['QUALIFIED','PAID'].includes(data.state);
      if(!qualified&&data.revenueCents) throw new InputError('Approved revenue requires a qualified call.');
      const commissionCents=qualified?(old?.state==='QUALIFIED'&&old.employeeId===data.employeeId?old.commissionCents:person?.commissionCents||0):0;
      const record={...data,commissionCents,paidAt:data.state==='PAID'?new Date():null};
      return key?tx.callRecord.update({where:{id:key},data:record}):tx.callRecord.create({data:record});
    }
    case 'blog':{
      const data=article.parse(raw);
      return key?tx.article.update({where:{id:key},data}):tx.article.create({data});
    }
    default:throw new InputError('Unknown section.');
  }
}
export async function save(section:string,key:string,_previous:SaveState,form:FormData):Promise<SaveState>{
  const admin=await requireAdmin();
  if(!sameOrigin(await headers())) return {message:'Reload and try again.'};
  if(!Object.hasOwn(modules,section)&&!Object.hasOwn(settingGroups,section)) return {message:'Unknown section.'};
  try{
    const result=await db.$transaction(async tx=>{
      let target=section;
      if(Object.hasOwn(settingGroups,section)){
        for(const name of settingGroups[section].keys){
          const value=text(name==='brand'?80:name==='description'?300:12000).parse(form.get(name));
          await tx.setting.upsert({where:{key:name},update:{value},create:{key:name,value}});
        }
      }else{
        const row=await apply(tx,section,key,Object.fromEntries(form));
        target=section+'/'+row.id;
      }
      await tx.audit.create({data:{actorId:admin.id,action:key?'update':Object.hasOwn(settingGroups,section)?'settings.update':'create',target}});
      return target;
    },{isolationLevel:'Serializable'});
    revalidatePath('/admin/'+section);
    redirect('/admin/'+section+(result.includes('/')?'?id='+result.split('/')[1]+'&saved=1':'?saved=1'));
  }catch(error){
    if(error instanceof InputError) return {message:error.message};
    if(error instanceof z.ZodError) return {message:error.issues.map(issue=>(issue.path.join('.')?issue.path.join('.')+': ':'')+issue.message).join(' ')};
    if(error instanceof Prisma.PrismaClientKnownRequestError){
      if(error.code==='P2002') return {message:'A record already uses this unique value.'};
      if(['P2003','P2025'].includes(error.code)) return {message:'A selected record is missing or is no longer available.'};
      if(error.code==='P2034') return {message:'Another update was saved at the same time. Try again.'};
    }
    throw error;
  }
}

