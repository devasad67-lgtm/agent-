import { readFile } from 'node:fs/promises';
import { db } from '../lib/db';
import { normalizeCity, states } from '../lib/zip-directory';

async function main() {
  const [postalPath,censusPath]=process.argv.slice(2);
  if(!postalPath||!censusPath) throw new Error('Provide the extracted GeoNames US.txt and Census ZCTA Gazetteer text file.');
  const [postal,census]=await Promise.all([readFile(postalPath,'utf8'),readFile(censusPath,'utf8')]);
  const postalRows=new Map<string,{zip:string;state:string;city:string;cityKey:string}>();
  for (const line of postal.split(/\r?\n/)) {
    const [country,zip,rawCity,,state]=line.split('\t');
    if(country!=='US'||!/^\d{5}$/.test(zip)||!Object.hasOwn(states,state)) continue;
    const city=rawCity.trim();
    const cityKey=normalizeCity(city);
    if(cityKey) postalRows.set([zip,state,cityKey].join(':'),{zip,state,city,cityKey});
  }
  const areas=new Set(census.split(/\r?\n/).map(line=>line.split(/[\t|]/,1)[0].trim()).filter(zip=>/^\d{5}$/.test(zip)));
  const rows=[...postalRows.values()];
  const covered=new Set(rows.map(row=>row.state));
  if(covered.size!==51||rows.length<40000||areas.size<32000) throw new Error('Input did not match the expected national coverage. The directory was left unchanged.');
  const chunk=2000;
  await db.$transaction(async tx=>{
    await tx.postalZip.deleteMany();
    await tx.zipArea.deleteMany();
    for(let i=0;i<rows.length;i+=chunk) await tx.postalZip.createMany({data:rows.slice(i,i+chunk)});
    const geographicRows=[...areas].map(zip=>({zip}));
    for(let i=0;i<geographicRows.length;i+=chunk) await tx.zipArea.createMany({data:geographicRows.slice(i,i+chunk)});
  },{maxWait:15000,timeout:180000});
  const zipCodes=new Set(rows.map(row=>row.zip));
  console.log({postalRows:rows.length,postalZipCodes:zipCodes.size,statesAndDC:covered.size,censusAreas:areas.size,matchedCensusAreas:[...areas].filter(zip=>zipCodes.has(zip)).length});
}

main().catch(error=>{console.error(error.message);process.exitCode=1;}).finally(()=>db.$disconnect());
