import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { origin } from '@/lib/site';
import { totals } from '@/lib/admin-data';
import { Metrics,Table } from '@/components/admin-ui';
export default async function Page({searchParams}:{searchParams:Promise<{calls?:string;links?:string}>}){
  const user=await requireUser();
  const admin=user.role==='ADMIN';
  const scope=admin?{}:{employeeId:user.id};
  const query=await searchParams;
  const calls=typeof query.calls==='string'?query.calls:'';
  const links=typeof query.links==='string'?query.links:'';
  const [summary,records,assignments]=await Promise.all([
    totals(admin?undefined:user.id),
    db.callRecord.findMany({where:{...scope,...(calls?{id:{lt:calls}}:{})},take:51,orderBy:{id:'desc'},select:{id:true,reference:true,occurredAt:true,state:true,commissionCents:true,paidAt:true,...(admin?{revenueCents:true,employeeId:true}:{})}}),
    db.assignment.findMany({where:{...scope,endedAt:null,campaign:{approval:'APPROVED',active:true,network:{active:true},category:{published:true}},number:{active:true},OR:[{landingId:null},{landing:{published:true}}],...(links?{id:{lt:links}}:{})},take:51,orderBy:{id:'desc'},include:{campaign:{include:{category:true}},landing:true}}),
  ]);
  return <><div className="admin-heading"><div><h1>Reports</h1><p>Call records are reconciled separately from website clicks.</p></div></div><Metrics values={summary}/>
    <div className="toolbar"><Link className="button" href="/api/reports/calls" prefetch={false} download>Download calls CSV</Link><Link className="button secondary" href="/api/reports/traffic" prefetch={false} download>Download attribution CSV</Link></div>
    <section className="admin-card"><h2>Reconciled calls</h2><Table records={records.slice(0,50)} columns={['reference','occurredAt','state','commissionCents','paidAt',...(admin?['revenueCents','employeeId']:[])]}/>{records.length>50&&<Link className="inline-link" href={'/admin/reports?'+new URLSearchParams({calls:records[49].id,links})}>More calls</Link>}</section>
    <section className="admin-card"><h2>Assigned marketing links</h2><p>Use only the traffic sources approved for each campaign.</p>
      {assignments.length===0&&<p>No eligible assignments found.</p>}
      <ul>{assignments.slice(0,50).map(row=>{
        const path=row.landing?'/campaign/'+row.landing.slug:'/services/'+row.campaign.category.slug;
        return <li key={row.id}><strong>{row.campaign.name}</strong><ul>{row.campaign.sources.split(',').filter(Boolean).map(source=>{
          const link=origin()+path+'?'+new URLSearchParams({code:row.linkCode,utm_source:source.trim()});
          return <li key={source}><Link className="inline-link mono" href={link}>{link}</Link></li>;
        })}</ul></li>;
      })}</ul>
      {assignments.length>50&&<Link className="inline-link" href={'/admin/reports?'+new URLSearchParams({links:assignments[49].id,calls})}>More links</Link>}
    </section>
  </>;
}
