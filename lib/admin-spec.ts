export type Field = { key:string; label:string; type?:string; choices?:string[]; help?:string; required?:boolean };
const field=(key:string,label:string,type='text',help?:string):Field=>({key,label,type,help});
const select=(key:string,label:string,...choices:string[]):Field=>({key,label,type:'select',choices});
const check=(key:string,label:string)=>field(key,label,'checkbox');
export const modules:Record<string,{title:string;fields:Field[];columns:string[];search?:string;readOnly?:boolean}>={
  networks:{title:'Affiliate networks',fields:[field('name','Network name'),check('active','Active'),field('disclosure','Public network disclosure','textarea')],columns:['name','active','id'],search:'name'},
  campaigns:{title:'Campaigns',fields:[
    field('name','Campaign name'),field('networkId','Network ID'),field('categoryId','Service category ID'),select('approval','Approval','PENDING','APPROVED','SUSPENDED'),check('active','Active'),
    field('coverage','Approved ZIP coverage','textarea','Comma-separated ZIP codes or three-digit prefixes ending in *. Use US only if nationwide coverage is explicitly approved.'),
    field('sources','Approved UTM sources','text','Comma-separated lowercase labels (e.g. direct, referral, facebook). Explicitly list each approved source.'),
    field('timezone','IANA time zone','text','Example America/New_York'),field('hours','Operating hours','textarea','Use always only when approved, or comma-separated intervals such as Mon 09:00-17:00. Split overnight periods at midnight.'),
    field('payoutCents','Payout in USD cents','number'),field('qualification','Qualification requirements','textarea'),field('restrictions','Traffic restrictions','textarea'),field('creatives','Approved creative records','textarea','Record the approved assets, versions and review references.')
  ],columns:['name','approval','active','networkId','categoryId','id'],search:'name'},
  numbers:{title:'Tracking numbers',fields:[field('networkId','Network ID'),field('phone','Affiliate-supplied US phone','tel'),check('active','Active')],columns:['phone','active','networkId','id'],search:'phone'},
  assignments:{title:'Number assignments & history',fields:[field('campaignId','Campaign ID'),field('numberId','Tracking number ID'),field('landingId','Landing page ID (optional)'),field('employeeId','Employee ID (optional)'),check('end','End this assignment')],columns:['campaignId','numberId','landingId','employeeId','startedAt','endedAt','linkCode'],search:'linkCode'},
  categories:{title:'Service categories',fields:[field('slug','URL slug'),field('name','Service name'),field('description','Summary and SEO description','textarea'),field('body','Helpful information','textarea'),field('problems','Common problems','textarea','Separate items with |.'),field('faqs','FAQs','textarea','One question|answer pair per line.'),select('icon','Icon','wrench','appliance','hvac','drain','heater','home'),field('position','Sort position','number'),check('published','Published')],columns:['name','slug','published','id'],search:'name'},
  landings:{title:'Landing pages',fields:[field('slug','URL slug'),field('categoryId','Service category ID'),field('campaignId','Campaign ID (optional)'),field('title','Title'),field('description','Summary and SEO description','textarea'),field('body','Custom helpful information','textarea'),check('published','Published')],columns:['title','slug','published','categoryId','campaignId','id'],search:'title'},
  inquiries:{title:'Customer inquiries',fields:[select('status','Status','NEW','IN_REVIEW','CLOSED')],columns:['type','name','zip','status','consentAt'],search:'name'},
  employees:{title:'Employees',fields:[field('name','Employee name'),field('email','Account email','email'),field('password','New password','password','At least 14 characters. Leave blank on edit to keep the current password.'),field('commissionCents','Default commission in USD cents','number'),check('active','Active')],columns:['name','email','active','commissionCents','id'],search:'name'},
  commissions:{title:'Call reconciliation & commissions',fields:[field('reference','Affiliate call reference'),field('campaignId','Campaign ID'),field('employeeId','Employee ID (optional)'),field('occurredAt','Call timestamp','text','ISO 8601 timestamp, for example 2026-01-15T14:30:00Z.'),select('source','Reconciliation source','AFFILIATE_REPORT','MANUAL_VERIFIED'),field('evidence','Evidence reference','textarea','Record the report/batch ID or verification details. Avoid customer identifiers.'),select('state','State','REPORTED','QUALIFIED','REJECTED','PAID'),field('revenueCents','Approved revenue in USD cents','number')],columns:['reference','state','campaignId','employeeId','revenueCents','commissionCents','paidAt'],search:'reference'},
  traffic:{title:'Traffic attribution',fields:[],columns:['kind','source','medium','label','content','term','referrer','campaignId','employeeId','createdAt'],search:'source',readOnly:true},
  blog:{title:'Blog management',fields:[field('slug','URL slug'),field('title','Title'),field('topic','Topic'),field('description','Summary and SEO description','textarea'),field('body','Article body','textarea'),check('published','Published')],columns:['title','topic','published','slug'],search:'title'},
  audit:{title:'Audit log',fields:[],columns:['action','target','actorId','createdAt'],search:'action',readOnly:true},
};
export const settingGroups:Record<string,{title:string;keys:string[]}>={
  branding:{title:'Branding settings',keys:['brand','tagline']},
  seo:{title:'SEO settings',keys:['description']},
  settings:{title:'Website settings & policies',keys:['disclosure',...['about','how-it-works','faq','privacy','terms','disclosure'].flatMap(page=>['title','description','body'].map(field=>page+'.'+field))]},
};

