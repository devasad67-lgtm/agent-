import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { logout } from '@/lib/admin-actions';
import { modules,settingGroups } from '@/lib/admin-spec';
import { Brand } from '@/components/site-ui';
import { settings } from '@/lib/site';
export const dynamic='force-dynamic';
export const metadata={title:'Staff dashboard',robots:{index:false,follow:false}};
export default async function Layout({children}:{children:React.ReactNode}){
  const [user,config]=await Promise.all([requireUser(),settings()]);
  const admin=user.role==='ADMIN';
  return <div className="admin-shell"><aside className="admin-nav"><Brand name={config.brand}/><nav aria-label="Staff navigation"><Link href="/admin">Overview</Link>{admin&&<Link href="/admin/traffic-analytics">Traffic &amp; Analytics</Link>}{admin&&Object.entries(modules).map(([key,module])=><Link key={key} href={'/admin/'+key}>{module.title}</Link>)}<Link href="/admin/reports">Reports</Link>{admin&&Object.entries(settingGroups).map(([key,group])=><Link key={key} href={'/admin/'+key}>{group.title}</Link>)}</nav></aside><main id="main" className="admin-main"><div className="admin-bar"><span>{user.name} · {admin?'Administrator':'Employee'}</span><form action={logout}><button className="button secondary">Sign out</button></form></div>{children}</main></div>;
}
