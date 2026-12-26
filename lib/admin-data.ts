import { db } from './db';
const employeeSelect={id:true,name:true,email:true,active:true,commissionCents:true} as const;
export type RecordRow = {id:string} & Record<string,unknown>;
export async function readModule(section:string, query:string, after:string, recordId:string):Promise<{rows:RecordRow[];record:RecordRow|null}>{
  const matching={contains:query,mode:'insensitive' as const};
  const page={take:51,orderBy:{id:'desc' as const},where:after?{id:{lt:after}}:{}};
  const chosen=recordId?{id:recordId}:{id:''};
  const results=(()=>{
    switch(section){
      case 'networks':return [db.network.findMany({...page,where:{...page.where,name:matching}}),db.network.findUnique({where:chosen})] as const;
      case 'campaigns':return [db.campaign.findMany({...page,where:{...page.where,name:matching}}),db.campaign.findUnique({where:chosen})] as const;
      case 'numbers':return [db.trackingNumber.findMany({...page,where:{...page.where,phone:matching}}),db.trackingNumber.findUnique({where:chosen})] as const;
      case 'assignments':return [db.assignment.findMany({...page,where:{...page.where,linkCode:matching}}),db.assignment.findUnique({where:chosen,include:{campaign:{include:{category:true}},landing:true}})] as const;
      case 'categories':return [db.category.findMany({...page,where:{...page.where,name:matching}}),db.category.findUnique({where:chosen})] as const;
      case 'landings':return [db.landing.findMany({...page,where:{...page.where,title:matching}}),db.landing.findUnique({where:chosen})] as const;
      case 'inquiries':return [db.inquiry.findMany({...page,where:{...page.where,name:matching}}),db.inquiry.findUnique({where:chosen,include:{category:{select:{name:true}}}})] as const;
      case 'employees':return [db.user.findMany({...page,where:{...page.where,name:matching,role:'EMPLOYEE'},select:employeeSelect}),db.user.findUnique({where:{...chosen,role:'EMPLOYEE'},select:employeeSelect})] as const;
      case 'commissions':return [db.callRecord.findMany({...page,where:{...page.where,reference:matching}}),db.callRecord.findUnique({where:chosen})] as const;
      case 'traffic':return [db.traffic.findMany({...page,where:{...page.where,source:matching}}),null] as const;
      case 'blog':return [db.article.findMany({...page,where:{...page.where,title:matching}}),db.article.findUnique({where:chosen})] as const;
      case 'audit':return [db.audit.findMany({...page,where:{...page.where,action:matching}}),null] as const;
      default:return [[],null] as const;
    }
  })();
  const [rows,record]=await Promise.all(results);
  return {rows:[...rows],record};
}
export function display(value:unknown){
  if(value instanceof Date) return value.toISOString();
  if(typeof value==='boolean') return value?'Yes':'No';
  return value==null?'—':String(value);
}
export function money(cents:number){return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(cents/100);}
export async function totals(employeeId?:string){
  const scope=employeeId?{employeeId}:{};
  const [clicks,requests,calls,qualified,paid,newInquiries]=await Promise.all([
    db.traffic.count({where:{...scope,kind:'CALL_CLICK'}}),
    db.traffic.count({where:{...scope,kind:'INQUIRY'}}),
    db.callRecord.count({where:scope}),
    db.callRecord.aggregate({where:{...scope,state:{in:['QUALIFIED','PAID']}},_count:true,_sum:{revenueCents:true,commissionCents:true}}),
    db.callRecord.aggregate({where:{...scope,state:'PAID'},_sum:{commissionCents:true}}),
    employeeId?Promise.resolve(0):db.inquiry.count({where:{status:'NEW'}}),
  ]);
  const earned=qualified._sum.commissionCents||0;
  const paidCents=paid._sum.commissionCents||0;
  return {
    'Call-button clicks':String(clicks),'Inquiry submissions':String(requests),'Reconciled call records':String(calls),
    'Qualified calls':String(qualified._count),'Commission earned':money(earned),'Commission paid':money(paidCents),'Commission outstanding':money(earned-paidCents),
    ...(!employeeId?{'Approved revenue':money(qualified._sum.revenueCents||0),'New inquiries':String(newInquiries)}:{}),
  };
}

