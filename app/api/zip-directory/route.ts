import { db } from '@/lib/db';
import { normalizeCity, states } from '@/lib/zip-directory';

const pageSize=24;

export async function GET(request:Request) {
  const params=new URL(request.url).searchParams;
  const query=(params.get('q')||'').trim();
  const state=params.get('state')||'';
  const offsetText=params.get('offset')||'0';
  const offset=Number(offsetText);
  const numeric=/^\d{2,5}$/.test(query);
  const city=/^\p{L}[\p{L}\p{M} .’'\-]{1,59}$/u.test(query)?normalizeCity(query):'';
  if((state&&!Object.hasOwn(states,state))||!/^\d{1,5}$/.test(offsetText)||offset>50000||
      (!query&&!state)||(query&&!numeric&&city.length<2)) {
    return Response.json({message:'Enter at least two ZIP digits or city letters, or select a state.'},{status:400});
  }
  const [matches,area]=await Promise.all([
    db.postalZip.findMany({
      where:{...(state?{state}:{}),...(numeric?{zip:query.length===5?query:{startsWith:query}}:city?{cityKey:{startsWith:city}}:{})},
      orderBy:[{zip:'asc'},{state:'asc'},{cityKey:'asc'}],skip:offset,take:pageSize+1,
      select:{zip:true,state:true,city:true},
    }),
    numeric&&query.length===5?db.zipArea.findUnique({where:{zip:query},select:{zip:true}}):null,
  ]);
  return Response.json({
    matches:matches.slice(0,pageSize),next:matches.length>pageSize?offset+pageSize:null,
    censusArea:!!area,
  },{headers:{'Cache-Control':'public, max-age=60, s-maxage=900'}});
}
