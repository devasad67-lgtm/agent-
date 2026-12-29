# ZIP directory and Traffic & Analytics

## ZIP directory data

The directory supports five-digit ZIP lookups, prefix suggestions, city searches, and paginated state browsing. The code remains text throughout import and query, including leading zeros. PostgreSQL uses the ZIP primary key and prefix, state, and city indexes.

| File | Edition or upstream update | Imported records |
|---|---|---:|
| [GeoNames U.S. postal extract](https://download.geonames.org/export/zip/US.zip) | December 29, 2026, 03:01 UTC | 40,977 postal ZIP codes in all 50 states and DC |
| [U.S. Census 2026 ZCTA Gazetteer](https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2026_Gazetteer/2026_Gaz_zcta_national.zip) | September 8, 2026, file modification | 33,791 geographic areas, including Puerto Rico |

GeoNames supplies postal labels and allows commercial reuse under its [postal data attribution terms](https://www.geonames.org/export/zip/). Attribution is displayed on the directory. The [Census Bureau](https://www.census.gov/programs-surveys/geography/guidance/geo-areas/zctas.html) is the authoritative source for the geographic ZCTA layer. The files matched on 33,642 codes. A Census match means the number exists as a statistical area. Postal labels come from GeoNames, and USPS remains the definitive source for address delivery. Specialized, unique, recent, PO box, and military routing codes can be absent or differ between the sources.

The ZIP tables do not write data to campaigns, referrals, inquiries, or staff assignments. Lead Smart is inactive, with no plumbing campaign or active assignment for +1 (833) 353-1750. Owner approval permits public display of the number as text. Dialing through the site remains conditional on approved referral eligibility.

For a directory refresh, back up the database, download and extract the two sources above, and run `npx tsx scripts/import-zip-directory.ts <US.txt> <Gazetteer.txt>` against the intended database. The import replaces only the directory tables in one transaction after validating national coverage.

## Analytics definitions

- The admin-only dashboard uses opted-in, first-party hourly aggregates. A measured session counts the first page view in a browser tab. It does not identify a person across visits, tabs, or devices. Total and unique people are unavailable. Last-seven-day and last-thirty-day totals include the partial current UTC day.
- A country is approximate and emitted through the Netlify edge function. Unknown country is a separate bucket. Device is a coarse browser classification. The store contains event counts by hour, country, device, broad traffic source and public path. No visitor identifiers, contact details, exact searches, ZIP values, query strings, raw IPs, or raw user-agent strings are written to the analytics table.
- The separate referral system records eligible phone-button clicks as intent. The dashboard uses call reconciliation for qualified and paid records. Affiliate-reported revenue is available only when qualifying reconciliation rows cite an affiliate report.
- Only analytics opt-ins are sent to an authorized GA4 tag when `GA_MEASUREMENT_ID` is configured. The release emits `page_view`, `call_click`, `zip_search`, `zip_eligible`, and `inquiry_submit`. Test traffic stays in the isolated test database.
- No Google, GA4, or Bing property access or verification values were available during this release. Search clicks, confirmed submissions, and GA4 receipt remain unavailable. Ownership tags can be supplied using `GOOGLE_SITE_VERIFICATION` and `BING_SITE_VERIFICATION`. The canonical sitemap is [sitemap.xml](https://usa-home-services-connect.netlify.app/sitemap.xml).

The production PostgreSQL custom-format backup was captured before migration. Its application schema and records restored successfully to a disposable PostgreSQL 17 instance. The restore list omitted only the managed Prisma PostgreSQL extension entries, which are unavailable on vanilla PostgreSQL. The original archive is kept in the protected local backup directory.
