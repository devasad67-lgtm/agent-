'use client';

import { useEffect, useState } from 'react';
import { states } from '@/lib/zip-directory';
import { event } from './tracking';

type Result={matches:{zip:string;city:string;state:string}[];next:number|null;censusArea:boolean};

export function ZipDirectorySearch() {
  const [query,setQuery]=useState('');
  const [state,setState]=useState('');
  const [offset,setOffset]=useState(0);
  const [result,setResult]=useState<Result|null>(null);
  const [error,setError]=useState('');
  const [pending,setPending]=useState(false);
  const ready=query.trim().length>=2||(!query.trim()&&!!state);
  useEffect(()=>{
    if(!ready) return;
    const controller=new AbortController();
    const timeout=window.setTimeout(async()=>{
      setPending(true);
      setError('');
      try{
        const args=new URLSearchParams({q:query,state,offset:String(offset)});
        const response=await fetch('/api/zip-directory?'+args,{signal:controller.signal});
        if(controller.signal.aborted) return;
        if(!response.ok) {
          setResult(null);
          setError(response.status===400?'Enter a ZIP prefix, a city name, or a state.':'The directory is temporarily unavailable.');
          return;
        }
        const data=await response.json() as Result;
        if(!controller.signal.aborted) setResult(data);
      }catch{
        if(!controller.signal.aborted) {setResult(null);setError('The directory is temporarily unavailable.');}
      }finally{
        if(!controller.signal.aborted) setPending(false);
      }
    },offset?0:250);
    return ()=>{controller.abort();window.clearTimeout(timeout);};
  },[query,state,offset,ready]);

  function search(value:string,nextState:string){
    setResult(null);setError('');setPending(false);setOffset(0);setQuery(value);setState(nextState);
  }

  return <div className="form-panel zip-directory-search">
    <form onSubmit={e=>{e.preventDefault();if(ready) event('zip_search');}}>
    <div className="form-grid">
      <label>ZIP code or city<input type="search" value={query} onChange={event=>search(event.target.value,state)} maxLength={60} placeholder="02139 or Cambridge" autoComplete="off"/></label>
      <label>State<select value={state} onChange={event=>search(query,event.target.value)}><option value="">All states and DC</option>{Object.entries(states).map(([code,name])=><option key={code} value={code}>{name}</option>)}</select></label>
    </div>
    <button className="button" disabled={!ready||pending}>Search directory</button>
    </form>
    <p role="status">{error||(pending?'Searching the directory…':result?result.matches.length?(`Showing ${result.matches.length} matches${offset?` from result ${offset+1}`:''}.`):
      result.censusArea?'The Census lists this area. No postal city label is available in this directory.':'No directory match. Some postal codes may be missing.':'Start typing for suggestions, or choose a state to browse.')}</p>
    {result&&result.matches.length>0&&<ul className="zip-directory-results" aria-label="ZIP directory results">{result.matches.map(({zip,city,state})=><li key={zip+':'+state+':'+city}><strong>{zip}</strong><span>{city}, {state}</span></li>)}</ul>}
    {(offset>0||result?.next!=null)&&<div className="hero-actions">
      {offset>0&&<button type="button" className="button secondary" disabled={pending} onClick={()=>{setResult(null);setOffset(Math.max(0,offset-24));}}>Previous results</button>}
      {result?.next!=null&&<button type="button" className="button secondary" disabled={pending} onClick={()=>setOffset(result.next!)}>More results</button>}
    </div>}
  </div>;
}
