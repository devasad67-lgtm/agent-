'use client';
import { useEffect, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';

type GoogleTag = (...values:unknown[])=>void;
declare global { interface Window { dataLayer?:unknown[]; gtag?:GoogleTag } }
const consentKey='connect-analytics';
const listen = (callback:()=>void) => {
  window.addEventListener('connect-consent',callback);
  return ()=>window.removeEventListener('connect-consent',callback);
};
const saved = () => { try {return localStorage.getItem(consentKey)||'';} catch {return 'no';} };
const server = () => '';
function choose(value:string) {
  try {localStorage.setItem(consentKey,value);} catch {}
  window.gtag?.('consent','update',{analytics_storage:value==='yes'?'granted':'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  window.dispatchEvent(new Event('connect-consent'));
}
export function marketingFields() {
  try {
    const prior:Record<string,string>=JSON.parse(sessionStorage.getItem('connect-attribution') || '{}');
    const url=new URL(window.location.href);
    const next:Record<string,string>={};
    for(const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','code']) {
      const value=url.searchParams.get(key);
      if(value && /^[\p{L}\p{N} ._:@/-]{1,100}$/u.test(value)) next[key]=value;
    }
    const tagged=Object.keys(next).length>0;
    if(document.referrer && (tagged || !Object.keys(prior).length)) {
      const ref=new URL(document.referrer);
      if(ref.origin!==location.origin) next.referrer=ref.origin.slice(0,100);
    }
    const fields=Object.keys(next).length?next:prior;
    sessionStorage.setItem('connect-attribution',JSON.stringify(fields));
    return fields;
  } catch {return {};}
}
export function event(name:string,details:Record<string,string>={}) {
  if(saved()==='yes') window.gtag?.('event',name,details);
}
export function Tracking({id}:{id:string}) {
  const path=usePathname();
  const choice=useSyncExternalStore(listen,saved,server);
  useEffect(()=>{marketingFields();},[path]);
  useEffect(()=>{
    if(choice!=='yes'||!/^G-[A-Z0-9]+$/.test(id)) return;
    if(!window.gtag){
      window.dataLayer=window.dataLayer||[];
      window.gtag=function(){
        // Google Tag's queue expects the original arguments object.
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer?.push(arguments);
      };;
      const script=document.createElement('script');
      script.async=true;
      script.src='https://www.googletagmanager.com/gtag/js?id='+id;
      document.head.append(script);
      window.gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
      window.gtag('js',new Date());
      window.gtag('config',id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location.origin+path,page_referrer:''});
    }
    event('page_view',{page_location:location.origin+path,page_referrer:''});
  },[choice,id,path]);
  return id && !choice ? <aside aria-label="Analytics preferences" className="privacy-banner"><div><strong>Optional analytics</strong><p>Allow anonymous usage measurements to help improve this site.</p></div><button className="button secondary" onClick={()=>choose('no')}>Decline</button><button className="button" onClick={()=>choose('yes')}>Allow</button></aside>:null;
}
export function PrivacyButton() {
  const choice=useSyncExternalStore(listen,saved,server);
  return choice==='yes'? <button onClick={()=>choose('no')}>Disable analytics</button> : choice==='no' ? <button onClick={()=>choose('yes')}>Allow analytics</button> : null;
}

