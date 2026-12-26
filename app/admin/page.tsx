import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { totals } from '@/lib/admin-data';
import { Metrics } from '@/components/admin-ui';
export default async function Page(){
  const user=await requireUser();
  const admin=user.role==='ADMIN';
  return <><div className="admin-heading"><div><h1>{admin?'Overview':'Your performance'}</h1><p>Site interactions, reconciled calls and commissions.</p></div></div><Metrics values={await totals(admin?undefined:user.id)}/><div className="admin-card"><h2>{admin?'Operations':'Marketing activity'}</h2><div className="toolbar"><Link className="button" href="/admin/reports">Open reports</Link>{admin&&<><Link className="button secondary" href="/admin/inquiries">Review inquiries</Link><Link className="button secondary" href="/admin/campaigns">Manage campaigns</Link></>}</div></div></>;
}
