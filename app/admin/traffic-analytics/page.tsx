import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { Metrics } from '@/components/admin-ui';
import { money } from '@/lib/admin-data';
import { trafficRange, trafficReport } from '@/lib/traffic-report';

const route='/admin/traffic-analytics';
const format=new Intl.NumberFormat('en-US');
const countries=new Intl.DisplayNames('en-US',{type:'region'});
const available=(value:number|null)=>value===null?'Unavailable':format.format(value);
const sources:Record<string,string>={
  google:'Google',bing:'Bing',other_search:'Other search',direct:'Direct',
  facebook:'Facebook',instagram:'Instagram',tiktok:'TikTok',youtube:'YouTube',
  reddit:'Reddit',other_campaign:'Other tagged campaign',other_referral:'Other referral',
};

function Breakdown({title,rows,total,label}:{title:string;rows:{label:string;count:number}[];total:number;label?:(key:string)=>string}) {
  return <section className="admin-card"><h2>{title}</h2>{rows.length?<div className="admin-table"><table>
    <thead><tr><th scope="col">Name</th><th scope="col">Count</th><th scope="col">Share</th></tr></thead>
    <tbody>{rows.slice(0,12).map(row=><tr key={row.label}><td>{label?label(row.label):row.label}</td><td>{available(row.count)}</td><td>{total?(100*row.count/total).toFixed(1)+'%':'—'}</td></tr>)}</tbody>
  </table></div>:<p>Unavailable for this date range.</p>}</section>;
}

export default async function TrafficAnalytics({searchParams}:{searchParams:Promise<{period?:string;from?:string;to?:string}>}) {
  await requireAdmin();
  const now=new Date();
  const range=trafficRange(await searchParams,now);
  const report=await trafficReport(range,now);
  const measured=report.first!==null&&range.end>report.first;
  const event=(name:string)=>measured?(report.events.find(row=>row.label===name)?.count??0):null;
  const windowCount=(name:string)=>report.first?(report.windows.find(row=>row.scope===name)?.count??0):null;
  const previous=measured?windowCount('previous'):null;
  const comparison=previous?((report.sessions-previous)/previous*100).toLocaleString('en-US',{signDisplay:'always',maximumFractionDigits:1})+'%':'Unavailable';
  const countriesMeasured=report.country.some(row=>row.label!=='ZZ');
  const maxDaily=Math.max(1,...report.day.map(row=>row.count));
  return <>
    <div className="admin-heading"><div><h1>Traffic &amp; Analytics</h1><p>Consented site activity and reconciled referral records. Dates are in UTC.</p></div></div>
    <div className="toolbar" aria-label="Date range">{[['today','Today'],['yesterday','Yesterday'],['7','7 days'],['30','30 days']].map(([key,label])=><Link className={'button '+(range.period===key?'':'secondary')} aria-current={range.period===key?'page':undefined} key={key} href={route+'?period='+key}>{label}</Link>)}</div>
    <form action={route} method="get" className="toolbar">
      <input type="hidden" name="period" value="custom"/>
      <label>From <input name="from" type="date" defaultValue={range.dateFrom} required/></label>
      <label>Through <input name="to" type="date" defaultValue={range.dateTo} required/></label>
      <button className="button secondary">Apply dates</button>
    </form>
    {range.invalid&&<p role="status">Enter an ordered date range of up to 366 days ending today or earlier. Showing the last seven days.</p>}
    <p>{range.dateFrom} to {range.dateTo}. Report generated <time dateTime={now.toISOString()}>{now.toUTCString()}</time>.</p>
    <section className="admin-card">
      <h2>Site activity</h2>
      <p>Sessions count opted-in browser tabs. Individual visitors are unavailable because the site stores no visitor identifiers. Current-hour sessions are an activity measure.{report.first?` Collection recorded from ${report.first.toISOString().slice(0,10)}.`:''}</p>
      <Metrics values={{
        'Measured sessions':available(measured?report.sessions:null),'Total visitors':'Unavailable','Unique visitors':'Unavailable',
        'U.S. sessions':available(countriesMeasured?(report.country.find(row=>row.label==='US')?.count??0):null),
        'Page views':available(event('page_view')),'Change vs. preceding period':comparison,
        'Today’s sessions':available(windowCount('today')),'Last 7 days':available(windowCount('week')),
        'Last 30 days':available(windowCount('month')),'Current-hour sessions':available(windowCount('recent')),
        'ZIP searches':available(event('zip_search')),'Eligible ZIP checks':available(event('zip_eligible')),
        'Last recorded activity':report.last?report.last.toISOString().slice(0,13).replace('T',' ')+' UTC hour':'Unavailable',
      }}/>
      <h3>Sessions by day</h3>
      {report.day.length?<ul className="analytics-bars">{report.day.map(item=><li key={item.label}><span>{item.label}</span><meter min={0} max={maxDaily} value={item.count} aria-label={`Sessions on ${item.label}`}/><strong>{available(item.count)}</strong></li>)}</ul>:<p>Unavailable for this date range.</p>}
    </section>
    <div className="analytics-grid">
      <Breakdown title="Sessions by country" rows={report.country} total={report.sessions} label={code=>code==='ZZ'?'Unknown country':countries.of(code)||code}/>
      <Breakdown title="Traffic sources" rows={report.source} total={report.sessions} label={key=>sources[key]||key}/>
      <Breakdown title="Device type" rows={report.device} total={report.sessions}/>
      <Breakdown title="Most visited pages" rows={report.path} total={event('page_view')??0}/>
    </div>
    <section className="admin-card"><h2>Calls and affiliate records</h2>
      <p>Call-button clicks measure intent. Reconciliation records identify qualified and paid calls. There is no separate completed-call feed.</p>
      <Metrics values={{
        'Call-button clicks':available(report.operational),'Reconciled call records':available(report.calls.recorded),'Completed calls':'Unavailable',
        'Qualified calls':available(report.calls.qualified),'Paid calls':available(report.calls.paid),
        'Qualified affiliate-reported revenue':report.calls.affiliateRevenue===null?'Unavailable':money(report.calls.affiliateRevenue),
      }}/>
      <Link href="/admin/reports">Open call reconciliation reports</Link>
    </section>
    <section className="admin-card"><h2>Search and analytics integrations</h2>
      <Metrics values={{
        'Google search clicks':'Unavailable','Bing search clicks':'Unavailable',
        'Search Console ownership':process.env.GOOGLE_SITE_VERIFICATION?'Verification tag present. Account status unavailable.':'Unverified',
        'Google sitemap submission':'Unverified',
        'GA4':process.env.GA_MEASUREMENT_ID?'Measurement ID configured. Receipt unverified.':'Measurement ID unavailable',
        'Bing ownership':process.env.BING_SITE_VERIFICATION?'Verification tag present. Account status unavailable.':'Unverified',
        'Bing sitemap submission':'Unverified',
      }}/>
    </section>
  </>;
}
