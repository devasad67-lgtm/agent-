import { viewer } from '@/lib/auth';
import { db } from '@/lib/db';
import { display } from '@/lib/admin-data';
const encode=(row:unknown[])=>row.map(value=>{
  const content=value==null?'':display(value);
  const safe=/^[\s]*[=+\-@]|^[\t\r\n]/.test(content)?"'"+content:content;
  return '"'+safe.replaceAll('"','""')+'"';
}).join(',')+'\r\n';
export async function GET(_request:Request,{params}:{params:Promise<{report:string}>}){
  const user=await viewer();
  if(!user) return new Response('Unauthorized',{status:401});
  const {report}=await params;
  if(report!=='calls'&&report!=='traffic') return new Response('Not found',{status:404});
  const admin=user.role==='ADMIN';
  const scope=admin?{}:{employeeId:user.id};
  const fields=report==='calls'
    ? ['reference','campaignId','occurredAt','source','state','commissionCents','paidAt',...(admin?['employeeId','revenueCents']:[])]
    : ['kind','categoryId','campaignId','assignmentId','source','medium','label','content','term','referrer','createdAt',...(admin?['employeeId']:[])];
  const encoder=new TextEncoder();
  let cursor='';
  let first=true;
  const output=new ReadableStream<Uint8Array>({
    async pull(controller){
      if(first){controller.enqueue(encoder.encode(encode(fields)));first=false;return;}
      const query={where:{...scope,...(cursor?{id:{gt:cursor}}:{})},orderBy:{id:'asc' as const},take:500};
      const batch=report==='calls'?await db.callRecord.findMany(query):await db.traffic.findMany(query);
      if(batch.length){
        cursor=batch[batch.length-1].id;
        controller.enqueue(encoder.encode(batch.map(row=>encode(fields.map(field=>(row as Record<string,unknown>)[field]))).join('')));
      }
      if(batch.length<500) controller.close();
    },
  });
  return new Response(output,{headers:{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="'+report+'.csv"','Cache-Control':'private, no-store'}});
}

