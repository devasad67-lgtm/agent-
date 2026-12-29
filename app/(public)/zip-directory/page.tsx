import Link from 'next/link';
import { ZipDirectorySearch } from '@/components/zip-directory-search';
import { PageIntro } from '@/components/site-ui';
import { metadata as seo } from '@/lib/metadata';

export const metadata=seo('U.S. ZIP Code Directory','Look up ZIP codes by city or state, or search a five-digit ZIP. Includes all 50 states and Washington, DC.','/zip-directory');

export default function Page(){
  return <>
    <PageIntro title="U.S. ZIP code directory" description="Find cities and ZIP codes across the 50 states and Washington, DC."/>
    <section className="wrap section reading" aria-label="Search the ZIP directory">
      <ZipDirectorySearch/>
      <p className="disclosure">Postal labels from <Link className="text-link" href="https://www.geonames.org/export/zip/">GeoNames</Link>. Geographic areas from the <Link className="text-link" href="https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.2026.html">2026 Census Gazetteer</Link>. For mail delivery, confirm the address with USPS.</p>
      <p>Plumbing referrals depend on the provider’s approved ZIP coverage, service and hours. <Link href="/#availability" className="text-link">Check plumbing referral availability</Link></p>
    </section>
  </>;
}
