import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { modules,settingGroups,type Field } from '@/lib/admin-spec';
import { readModule,display,type RecordRow } from '@/lib/admin-data';
import { AdminForm } from '@/components/admin-form';
import { Table } from '@/components/admin-ui';
import { origin,settings } from '@/lib/site';
import type { Assignment,Campaign,Category,Landing } from '@prisma/client';
type Props={params:Promise<{section:string}>;searchParams:Promise<Record<string,string|undefined>>};
function info(section:string,record:RecordRow){
  if(section==='inquiries'){
    const keys=['type','name','phone','email','zip','description','consentText','consentAt'];
    return <dl>{keys.map(key=><div key={key}><dt><strong>{key}</strong></dt><dd>{display(record[key])}</dd></div>)}<div><dt><strong>Service</strong></dt><dd>{(record.category as {name:string}|null)?.name||'—'}</dd></div></dl>;
  }
  if(section==='assignments'){
    const assignment=record as Assignment & {campaign:Campaign&{category:Category};landing:Landing|null};
    const path=assignment.landing?'/campaign/'+assignment.landing.slug:'/services/'+assignment.campaign.category.slug;
    const params=new URLSearchParams({code:assignment.linkCode});
    return <p className="mono">Marketing link {origin()+path+'?'+params} · Add the approved utm_source for the traffic channel.</p>;
  }
  if(section==='landings'||section==='categories'||section==='blog'){
    const path=(section==='landings'?'/campaign/':section==='categories'?'/services/':'/blog/')+record.slug;
    return <p className="mono">{origin()+path}</p>;
  }
  return null;
}
export default async function Page({params,searchParams}:Props){
  await requireAdmin();
  const {section}=await params;
  const query=await searchParams;
  const path='/admin/'+section;
  if(Object.hasOwn(settingGroups,section)){
    const group=settingGroups[section];
    const values=await settings();
    const fields:Field[]=group.keys.map(key=>({key,label:key.replace('.', ' – '),type:/(body|description|disclosure)$/.test(key)?'textarea':'text',required:true}));
    return <><div className="admin-heading"><h1>{group.title}</h1></div>{query.saved==='1'&&<p role="status">Changes saved.</p>}<div className="admin-card"><AdminForm section={section} id="" fields={fields} values={values}/></div></>;
  }
  if(!Object.hasOwn(modules,section)) notFound();
  const definition=modules[section];
  const q=typeof query.q==='string'?query.q.slice(0,160):'';
  const after=typeof query.after==='string'?query.after.slice(0,80):'';
  const id=typeof query.id==='string'?query.id.slice(0,80):'';
  const {rows,record}=await readModule(section,q,after,id);
  if(id&&!record) notFound();
  const fields=section==='assignments'?definition.fields.filter(field=>field.key!=='end'||id):definition.fields;
  const defaults:Record<string,string>={timezone:'America/New_York',position:'0',payoutCents:'0',commissionCents:'0',revenueCents:'0'};
  const values=Object.fromEntries(fields.map(field=>{
    const value=record?.[field.key];
    return [field.key,typeof value==='boolean'?value:value==null?(defaults[field.key]||''):display(value)];
  }));
  const editing=Boolean(id||query.new==='1');
  return <>
    <div className="admin-heading"><h1>{definition.title}</h1>{!definition.readOnly&&section!=='inquiries'&&<Link href={path+'?new=1'} className="button">Add record</Link>}</div>
    {query.saved==='1'&&<p role="status">Changes saved.</p>}
    {editing&&!definition.readOnly&&<div className="admin-card"><h2>{record?'Edit record':'Add record'}</h2>{record&&<><p className="mono">Record ID {record.id}</p>{info(section,record)}</>}
      {record?.endedAt||record?.state==='PAID'?<p>This historical record is locked.</p>:<AdminForm key={section+id} section={section} id={id} fields={fields} values={values}/>}
    </div>}
    {definition.search&&<form method="get" className="toolbar"><input name="q" aria-label={'Search '+definition.search} placeholder={'Search by '+definition.search} defaultValue={q}/><button className="button secondary">Search</button>{q&&<Link className="inline-link" href={path}>Clear</Link>}</form>}
    <Table records={rows.slice(0,50)} columns={definition.columns} editor={!definition.readOnly?path:undefined}/>
    <div className="toolbar">{after&&<Link href={path+'?q='+encodeURIComponent(q)} className="inline-link">First page</Link>}{rows.length>50&&<Link className="inline-link" href={path+'?'+new URLSearchParams({q,after:rows[49].id})}>Next page</Link>}</div>
  </>;
}

