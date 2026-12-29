import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowDown, ArrowRight, Bath, ClipboardList, Droplet, Droplets, Flame, Gauge, House,
  LifeBuoy, MapPin, MessageSquareText, ShieldCheck, Siren, Toilet, Utensils, Waves, Wrench,
} from 'lucide-react';
import { PlumbingAvailability } from '@/components/plumbing-availability';
import { ServiceCard } from '@/components/site-ui';
import { metadata as seo, plumbingImage } from '@/lib/metadata';
import { StructuredData } from '@/components/structured-data';
import { plumbingPhoneLabel, plumbingReferralCategories, plumbingTitle } from '@/lib/plumbing';
import { categories, homeCopy, origin } from '@/lib/site';

export async function generateMetadata(){
  const {description}=await homeCopy();
  return seo(plumbingTitle,description,'/',plumbingImage);
}

const topics = [
  {Icon:Siren,title:'Emergency plumbing',copy:'Start with what’s urgent if water is spreading or fixtures are backing up.',href:'/blog/emergency-plumbing'},
  {Icon:Waves,title:'Drain cleaning',copy:'Learn what one slow drain or several slow drains can tell you.',href:'/services/drain-sewer'},
  {Icon:Flame,title:'Water heater repair',copy:'Gather clues when the hot water runs out, turns lukewarm, or stops.',href:'/services/water-heaters'},
  {Icon:Droplet,title:'Leaking pipes',copy:'Note where moisture appears and whether it changes when you use a fixture.',href:'/blog/leak-detection'},
  {Icon:Toilet,title:'Toilet repair',copy:'Listen for unexpected refills and look for water around the base.',href:'/blog/toilet-keeps-running'},
  {Icon:Utensils,title:'Kitchen plumbing',copy:'Learn what to check when the kitchen sink drains slowly.',href:'/blog/kitchen-sink-drainage'},
  {Icon:Bath,title:'Bathroom plumbing',copy:'Describe which sink, shower, tub, or toilet is affected.',href:'/blog/bathroom-plumbing'},
  {Icon:Gauge,title:'Burst pipe repair',copy:'Find your main shutoff before you need it in a hurry.',href:'/blog/burst-frozen-pipes'},
  {Icon:Droplets,title:'Sewer line problems',copy:'Multiple backups or gurgling drains may point to a shared line.',href:'/services/drain-sewer'},
  {Icon:Wrench,title:'General plumbing assistance',copy:'Make a short list of symptoms before you reach out.',href:'/services/plumbing'},
];

const steps = [
  {Icon:ClipboardList,title:'Describe the problem',copy:'Note which fixtures are affected, when it started, and any visible damage.'},
  {Icon:MapPin,title:'Check your ZIP code',copy:'Choose a service and see whether a phone referral is available in your area.'},
  {Icon:MessageSquareText,title:'Talk with a provider',copy:'If a referral is available, ask the independent provider about timing, scope, and charges.'},
];

const questions = [
  ['Who does the plumbing work?','Independent providers arrange and perform any work directly with you. USA Home Services Connect is an independent referral service. We may receive compensation for eligible referrals.'],
  ['Can I get an emergency plumbing referral?', 'Use the ZIP checker to see whether a phone referral is available. Ask the provider directly about urgent response times. A website inquiry is reviewed later.'],
  ['Does checking my ZIP code book a visit?','The check looks for a phone referral. You decide whether to call and arrange work with the provider.'],
  ['What if there’s no phone referral in my area?','Availability depends on the service, ZIP code, and campaign hours. You can still send an inquiry or use the plumbing guides to prepare for a conversation with a provider.'],
];

export default async function Home(){
  const [list,copy]=await Promise.all([categories(),homeCopy()]);
  const referralChoices=list.filter(item=>plumbingReferralCategories.some(slug=>slug===item.slug));
  const url=origin()+'/';
  const organization=url+'#organization';

  return <>
    <StructuredData data={{'@context':'https://schema.org','@graph':[
      {'@type':'Organization','@id':organization,name:copy.brand,url,logo:new URL('/mark.svg',url).href},
      {'@type':'WebSite','@id':url+'#website',name:copy.brand,url,description:copy.description,inLanguage:'en-US',publisher:{'@id':organization}},
    ]}}/>
    <section className="plumbing-hero">
      <div className="wrap plumbing-hero-grid">
        <div className="plumbing-hero-copy">
          <div className="plumbing-kicker"><span/> For U.S. homeowners</div>
          <h1>{copy.tagline || <>Plumbing problems?<br/> <em>Find your next step.</em></>}</h1>
          <p>{copy.intro}</p>
          <PlumbingAvailability items={referralChoices} sticky/>
          <div className="hero-actions">
            <Link className="button secondary" href="#services">Explore plumbing topics <ArrowDown size={17} aria-hidden/></Link>
          </div>
          <Link className="plumbing-hero-note" href="/disclosure"><ShieldCheck size={18} aria-hidden/> Independent plumbing referral service</Link>
        </div>
        <div className="plumbing-hero-photo">
          <Image src="/plumbing-hero.webp" alt="Illustration of a plumber working beneath a kitchen sink" fill preload sizes="(max-width: 760px) 92vw, (max-width: 1300px) 47vw, 600px"/>
          <span>Illustrative image</span>
        </div>
      </div>
    </section>

    <section className="section wrap plumbing-topics" id="services">
      <div className="section-title"><h2>Common plumbing problems</h2><p>Recognize the symptoms and know what to share with a plumber.</p></div>
      <div className="plumbing-topic-grid">
        {topics.map(({Icon,title,copy,href})=><Link className="service-card plumbing-topic" href={href} key={title}>
          <span className="service-icon"><Icon size={23} strokeWidth={1.8} aria-hidden/></span>
          <ArrowRight className="card-arrow" size={19} aria-hidden/>
          <h3>{title}</h3><p>{copy}</p>
        </Link>)}
      </div>
    </section>

    <section className="plumbing-steps section">
      <div className="wrap">
        <h2>How plumbing referrals work</h2>
        <ol className="steps-grid">{steps.map(({Icon,title,copy})=><li key={title}><Icon size={26} aria-hidden/><h3>{title}</h3><p>{copy}</p></li>)}</ol>
        <Link href="/how-it-works" className="text-link">Learn about the referral process <ArrowRight size={17} aria-hidden/></Link>
      </div>
    </section>

    <section className="section wrap plumbing-advice">
      <article className="plumbing-tips" id="urgent">
        <div className="plumbing-kicker"><LifeBuoy size={18} aria-hidden/> Helpful plumbing tips</div>
        <h2>When water is going where it shouldn’t</h2>
        <ul>
          <li>If water is spreading and you can safely reach the main water shutoff, turn off the water.</li>
          <li>Keep clear of standing water near outlets, cords, or electrical equipment.</li>
          <li>For an isolated slow drain or leak, note which fixtures are affected and when the problem happens.</li>
        </ul>
        <Link href="/blog/emergency-plumbing" className="text-link">Read the emergency plumbing guide <ArrowRight size={17} aria-hidden/></Link>
        <p className="disclosure"><strong className="referral-number">{plumbingPhoneLabel}</strong> · <Link href="#availability" className="text-link">Check for a phone referral</Link></p>
      </article>
      <div className="plumbing-faq">
        <h2>Plumbing referral FAQs</h2>
        <div className="faq">{questions.map(([title,answer])=><details key={title}><summary>{title}</summary><p>{answer}</p></details>)}</div>
      </div>
    </section>

    <section className="wrap section plumbing-contact" id="contact">
      <div className="resource-band"><div><h2>Tell us what needs fixing</h2><p>Send a service inquiry, or contact us with questions about an existing request or the referral process.</p></div>
        <div className="plumbing-contact-actions"><Link className="button" href="/service-request">Request Service <ArrowRight size={17} aria-hidden/></Link><Link className="button secondary" href="/contact">Contact us</Link></div>
      </div>
    </section>

    {list.some(item=>!referralChoices.includes(item)) && <section className="wrap section other-repair-guides">
      <div className="section-title"><div className="plumbing-kicker"><House size={17} aria-hidden/> More homeowner resources</div><h2>Other home repair guides</h2></div>
      <div className="services-grid">{list.filter(item=>!referralChoices.includes(item)).map(item=><ServiceCard key={item.id} item={item}/>)}</div>
    </section>}
  </>;
}
