import { db } from './db';

const day=86400000;
const iso=(date:Date)=>date.toISOString().slice(0,10);

function parseDate(value?:string) {
  if(!value||!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date=new Date(value+'T00:00:00Z');
  return Number.isFinite(+date)&&iso(date)===value?date:null;
}

export function trafficRange(params:{period?:string;from?:string;to?:string},now=new Date()) {
  const today=new Date(iso(now)+'T00:00:00Z');
  const tomorrow=new Date(+today+day);
  if(params.period==='custom'){
    const from=parseDate(params.from),to=parseDate(params.to);
    if(from&&to&&+to>=+from&&+to<=+today&&+to-+from<366*day){
      return {period:'custom',start:from,end:new Date(+to+day),dateFrom:iso(from),dateTo:iso(to),invalid:false};
    }
  }
  const period=params.period==='today'||params.period==='yesterday'||params.period==='30' ? params.period:'7';
  const days=period==='today'||period==='yesterday'?1:Number(period);
  const end=period==='yesterday'?today:tomorrow;
  const start=new Date(+end-days*day);
  return {period,start,end,dateFrom:iso(start),dateTo:iso(new Date(+end-day)),invalid:params.period==='custom'};
}

type BucketGroup={dimension:string;label:string;count:number};
type CallTotals={recorded:number;qualified:number;paid:number;affiliateRevenue:number|null};
const amounts=(data:BucketGroup[],dimension:string)=>data.filter(row=>row.dimension===dimension);
const count=(data:BucketGroup[],dimension:string,label:string)=>amounts(data,dimension).find(row=>row.label===label)?.count??0;

export async function trafficReport(range:ReturnType<typeof trafficRange>,now=new Date()) {
  const {start,end}=range;
  const today=new Date(iso(now)+'T00:00:00Z');
  const previous=new Date(+start-(+end-+start));
  const recent=new Date(Math.floor(+now/3600000)*3600000);
  const inclusiveStart=new Date(Math.min(+previous,+today-29*day));
  const [groups,windows,calls,operational,last,first]=await Promise.all([
    db.$queryRaw<BucketGroup[]>`
      WITH selected AS (SELECT * FROM "UsageBucket" WHERE "hour">=${start} AND "hour"<${end})
      SELECT 'event' AS dimension,"event" AS label,SUM("count")::integer AS count FROM selected GROUP BY "event"
      UNION ALL SELECT 'country',"country",SUM("count")::integer FROM selected WHERE "event"='session_start' GROUP BY "country"
      UNION ALL SELECT 'device',"device",SUM("count")::integer FROM selected WHERE "event"='session_start' GROUP BY "device"
      UNION ALL SELECT 'source',"source",SUM("count")::integer FROM selected WHERE "event"='session_start' GROUP BY "source"
      UNION ALL SELECT 'path',"path",SUM("count")::integer FROM selected WHERE "event"='page_view' GROUP BY "path"
      UNION ALL SELECT 'day',to_char("hour",'YYYY-MM-DD'),SUM("count")::integer FROM selected WHERE "event"='session_start' GROUP BY 2
    `,
    db.$queryRaw<{scope:string;count:number}[]>`
      SELECT f.scope, COALESCE(SUM(b."count"),0)::integer AS count FROM (VALUES
        ('today',${today}::timestamp,${new Date(+today+day)}::timestamp),
        ('week',${new Date(+today-6*day)}::timestamp,${new Date(+today+day)}::timestamp),
        ('month',${new Date(+today-29*day)}::timestamp,${new Date(+today+day)}::timestamp),
        ('recent',${recent}::timestamp,${new Date(+recent+3600000)}::timestamp),
        ('previous',${previous}::timestamp,${start}::timestamp)
      ) AS f(scope,begin_at,end_at)
      LEFT JOIN "UsageBucket" b ON b."event"='session_start' AND b."hour">=${inclusiveStart} AND b."hour">=f.begin_at AND b."hour"<f.end_at
      GROUP BY f.scope
    `,
    db.$queryRaw<CallTotals[]>`
      SELECT COUNT(*)::integer AS recorded,
        COUNT(*) FILTER (WHERE "state" IN ('QUALIFIED','PAID'))::integer AS qualified,
        COUNT(*) FILTER (WHERE "state"='PAID')::integer AS paid,
        SUM("revenueCents") FILTER (WHERE "source"='AFFILIATE_REPORT' AND "state" IN ('QUALIFIED','PAID'))::integer AS "affiliateRevenue"
      FROM "CallRecord" WHERE "occurredAt">=${start} AND "occurredAt"<${end}
    `,
    db.traffic.count({where:{kind:'CALL_CLICK',createdAt:{gte:start,lt:end}}}),
    db.usageBucket.findFirst({select:{hour:true},orderBy:{hour:'desc'}}),
    db.usageBucket.findFirst({select:{hour:true},orderBy:{hour:'asc'}}),
  ]);
  const grouped=(dimension:string)=>groups.filter(row=>row.dimension===dimension).sort((a,b)=>b.count-a.count);
  return {events:amounts(groups,'event'),windows,calls:calls[0],operational,last:last?.hour??null,first:first?.hour??null,
    sessions:count(groups,'event','session_start'),
    country:grouped('country'),device:grouped('device'),source:grouped('source'),path:grouped('path'),
    day:grouped('day').sort((a,b)=>a.label.localeCompare(b.label))};
}
