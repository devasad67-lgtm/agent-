import { z } from 'zod';
import { db } from '@/lib/db';
import { allow, sameOrigin } from '@/lib/security';

const eventSchema=z.object({
  event:z.enum(['page_view','call_click','zip_search','zip_eligible','inquiry_submit']),
  path:z.string().max(100).regex(/^\/(?:[a-z-]+(?:\/[a-z0-9-]+)?\/?)?$/),
  source:z.enum(['direct','google','bing','other_search','facebook','instagram','tiktok','youtube','reddit','other_referral','other_campaign']),
  sessionStart:z.boolean().optional(),
}).strict();

export async function POST(request:Request) {
  if(!sameOrigin(request.headers)) return new Response(null,{status:403});
  if(!/(?:^|;\s*)connect_usage=1(?:;|$)/.test(request.headers.get('cookie')||'')) return new Response(null,{status:403});
  if(!request.headers.get('content-type')?.startsWith('application/json')) return new Response(null,{status:415});
  if(Number(request.headers.get('content-length')||0)>1024) return new Response(null,{status:413});
  const text=await request.text();
  if(text.length>1024) return new Response(null,{status:413});
  let value:unknown;
  try {value=JSON.parse(text);} catch{return new Response(null,{status:400});}
  const parsed=eventSchema.safeParse(value);
  if(!parsed.success||/^\/(admin|login|api)(?:\/|$)/.test(parsed.data.path)) return new Response(null,{status:400});
  if(!(await allow(request.headers,'usage',700,15))) return new Response(null,{status:429});

  const hour=new Date(Math.floor(Date.now()/3600000)*3600000);
  const geo=request.headers.get('x-connect-country')||'';
  const country=/^[A-Z]{2}$/.test(geo)?geo:'ZZ';
  const agent=request.headers.get('user-agent')||'';
  const device=/Mobi|Android|iPhone|iPad/i.test(agent)?'mobile':agent?'desktop':'unknown';
  const {event,path,source,sessionStart}=parsed.data;
  const keys={hour,country,device,path,source};
  const events=event==='page_view'&&sessionStart?[event,'session_start']:[event];
  await db.$transaction(events.map(name=>db.usageBucket.upsert({
    where:{hour_event_country_source_device_path:{...keys,event:name}},
    create:{...keys,event:name},update:{count:{increment:1}},
  })));
  return new Response(null,{status:204,headers:{'Cache-Control':'no-store'}});
}
