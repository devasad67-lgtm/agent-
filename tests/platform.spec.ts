import { expect,test,type Page } from '@playwright/test';
import { db } from '../lib/db';
import { allow, hashPassword } from '../lib/security';
const nonce=Date.now().toString(36);
const password='Test only! '+nonce+' solid password';
const adminEmail='admin-'+nonce+'@example.test';
const employeeEmail='staff-'+nonce+'@example.test';
let ownId:string;
let categoryId:string;
let campaignId:string;
let networkId:string;
let numberId:string;
let assignmentId:string;
let landingId:string;
let inquiryId:string;
let otherId:string;
const privateReference='private-call-'+nonce;

test.beforeAll(async()=>{
  const service=await db.category.findUniqueOrThrow({where:{slug:'appliance-repair'}});
  categoryId=service.id;
  const [staff,other,network]=await Promise.all([
    db.user.create({data:{name:'Staff '+nonce,email:employeeEmail,password:hashPassword(password),active:true,commissionCents:850}}),
    db.user.create({data:{name:'Other '+nonce,email:'other-'+nonce+'@example.test',password:hashPassword(password),active:true}}),
    db.network.create({data:{name:'Test network '+nonce,active:true}}),
    db.user.create({data:{name:'Test administrator',email:adminEmail,password:hashPassword(password),active:true,role:'ADMIN'}}),
  ]);
  ownId=staff.id;otherId=other.id;networkId=network.id;
  const campaign=await db.campaign.create({data:{name:'Test campaign '+nonce,networkId,categoryId,approval:'PENDING',active:true,coverage:'02139',hours:'always',sources:'direct',qualification:'Verified report only'}});
  campaignId=campaign.id;
  const number=await db.trackingNumber.upsert({where:{phone:'+12025550101'},create:{phone:'+12025550101',networkId,active:false},update:{networkId,active:false}});
  numberId=number.id;
  inquiryId=(await db.inquiry.create({data:{type:'service',name:'Staff review QA '+nonce,phone:'202-555-0200',zip:'02139',categoryId,description:'Isolated QA inquiry.',consentText:'Isolated QA fixture only.'}})).id;
  await db.callRecord.create({data:{campaignId,reference:privateReference,employeeId:otherId,state:'QUALIFIED',source:'AFFILIATE_REPORT',evidence:'Isolated QA fixture',occurredAt:new Date(),commissionCents:100}});
});
async function signIn(page:Page,email:string){
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button',{name:'Sign in'}).click();
  await expect(page).toHaveURL(/\/admin$/);
}
test('public pages, crawl files, navigation and pending phone gating',async({page,request})=>{
  const paths=['/','/about','/how-it-works','/faq','/contact','/privacy','/terms','/disclosure','/service-request','/blog','/services/plumbing','/services/appliance-repair','/services/hvac','/services/drain-sewer','/services/water-heaters','/sitemap.xml','/robots.txt','/api/health'];
  for(const path of paths) expect((await request.get(path)).status(),path).toBe(200);
  expect((await request.get('/')).headers()['x-robots-tag']).toBeUndefined();
  expect((await request.get('/login')).headers()['x-robots-tag']).toContain('noindex');
  expect((await request.get('/admin',{maxRedirects:0})).headers()['x-robots-tag']).toContain('noindex');
  expect((await request.get('/some-missing-page')).status()).toBe(404);
  expect((await request.get('/api/reports/calls')).status()).toBe(401);
  await page.goto('/');
  await expect(page.getByRole('heading',{level:1})).toContainText('Plumbing problems?');
  await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
  const canonical=await page.locator('link[rel="canonical"]').getAttribute('href');
  expect(new URL(canonical!).href).toBe('http://localhost:3100/');
  await page.getByText('Does checking my ZIP code book a visit?').click();
  await expect(page.getByText('The check looks for a phone referral.',{exact:false})).toBeVisible();
  await page.getByRole('link',{name:/Appliance Repair/}).first().click();
  await expect(page).toHaveURL(/services\/appliance-repair/);
  await expect(page.getByText(/check phone referral/i)).toHaveCount(0);
  await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
  await page.goto('/blog');
  await expect(page.locator('main a.service-card')).toHaveCount(14);
  const links=await page.locator('main a.service-card').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('href')!));
  for(const href of links) expect((await request.get(href)).ok(),href).toBeTruthy();
});

test('home ZIP checker shows the call number only for eligible referrals',async({page})=>{
  const service=await db.category.findUniqueOrThrow({where:{slug:'plumbing'}});
  const campaign=await db.campaign.create({data:{
    name:'Home ZIP QA '+nonce,networkId,categoryId:service.id,approval:'PENDING',
    active:true,coverage:'02139,902*',hours:'always',sources:'direct',
  }});
  const number=await db.trackingNumber.upsert({where:{phone:'+18333531750'},
    create:{phone:'+18333531750',networkId,active:true},update:{networkId,active:true}});
  await db.assignment.create({data:{campaignId:campaign.id,numberId:number.id}});
  try {
    await page.setViewportSize({width:390,height:844});
    await page.goto('/');
    await page.locator('.mobile-referral').getByRole('link',{name:'Check your ZIP code'}).click();
    const check=page.getByRole('button',{name:'Check availability'});
    const zip=page.getByLabel('ZIP code',{exact:true});
    await zip.fill('1234');
    await check.click();
    expect(await zip.evaluate(input=>(input as HTMLInputElement).validity.patternMismatch)).toBe(true);
    await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
    await zip.fill('02139');
    await check.click();
    await expect(page.locator('.zip-result')).toContainText('couldn’t confirm');
    await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
    await db.campaign.update({where:{id:campaign.id},data:{approval:'APPROVED'}});
    await zip.fill('10001');
    await check.click();
    await expect(page.locator('.zip-result')).toContainText('couldn’t confirm');
    await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
    await zip.fill('90210');
    await check.click();
    await expect(page.locator('.zip-result a')).toHaveAttribute('href','tel:+18333531750');
    await expect(page.locator('.mobile-referral a')).toHaveAttribute('href','tel:+18333531750');
    await expect(page.locator('.zip-result a')).toHaveAccessibleName('Call Now +1 (833) 353-1750');
    const call=page.locator('.zip-result a');
    await call.evaluate(link=>link.addEventListener('click',event=>event.preventDefault(),{once:true}));
    await call.click();
    await expect.poll(()=>db.traffic.count({where:{campaignId:campaign.id,kind:'CALL_CLICK'}})).toBe(1);
    await zip.fill('10001');
    await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
    await db.campaign.update({where:{id:campaign.id},data:{active:false}});
    await zip.fill('90210');
    await check.click();
    await expect(page.locator('.zip-result')).toContainText('couldn’t confirm');
    await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
  } finally {
    await db.traffic.deleteMany({where:{campaignId:campaign.id}});
    await db.assignment.deleteMany({where:{campaignId:campaign.id}});
    await db.campaign.delete({where:{id:campaign.id}});
    await db.trackingNumber.delete({where:{id:number.id}});
  }
});

test('plumbing guides have linked breadcrumbs, metadata and a responsive ZIP checker',async({page,request})=>{
  const guide='/blog/emergency-plumbing';
  expect(await (await request.get('/sitemap.xml')).text()).toContain(guide);
  await page.goto(guide);
  await expect(page.locator('html')).toHaveAttribute('lang','en-US');
  await expect(page.getByRole('heading',{level:1})).toContainText('Emergency plumbing');
  await expect(page.getByRole('navigation',{name:'Breadcrumb'}).getByRole('link',{name:'Resources'})).toHaveAttribute('href','/blog');
  const types=await page.locator('script[type="application/ld+json"]').evaluateAll(nodes=>nodes.map(node=>JSON.parse(node.textContent!)['@type']));
  expect(types).toEqual(expect.arrayContaining(['Article','BreadcrumbList']));
  for(const width of [320,390,768,1440]) {
    await page.setViewportSize({width,height:900});
    await page.goto('/');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const bounds=await page.getByLabel('ZIP code',{exact:true}).boundingBox();
    expect(bounds!.y+bounds!.height).toBeLessThan(900);
  }
});
test('homepage respects staff-edited headline and SEO description',async({page})=>{
  const original=await db.setting.findMany({where:{key:{in:['tagline','description']}}});
  try {
    await db.$transaction([
      db.setting.update({where:{key:'tagline'},data:{value:'A custom plumbing headline'}}),
      db.setting.update({where:{key:'description'},data:{value:'A custom SEO description for plumbing referrals.'}}),
    ]);
    await page.goto('/');
    await expect(page.getByRole('heading',{level:1})).toHaveText('A custom plumbing headline');
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content','A custom SEO description for plumbing referrals.');
  } finally {
    await db.$transaction(original.map(({key,value})=>db.setting.update({where:{key},data:{value}})));
  }
});

test('postal lookup preserves leading zeros and searches by city or state',async({page,request})=>{
  await db.postalZip.upsert({
    where:{zip_state_cityKey:{zip:'02139',state:'MA',cityKey:'cambridge'}},
    create:{zip:'02139',state:'MA',cityKey:'cambridge',city:'Cambridge'},update:{},
  });
  await db.zipArea.upsert({where:{zip:'02139'},create:{zip:'02139'},update:{}});
  const expected={zip:'02139',state:'MA',city:'Cambridge'};
  for(const args of ['q=02139','q=Cambridge','state=MA']){
    const response=await request.get('/api/zip-directory?'+args);
    expect(response.ok()).toBe(true);
    expect((await response.json()).matches).toContainEqual(expected);
  }
  expect((await request.get('/api/zip-directory?q=2')).status()).toBe(400);
  expect((await request.get('/api/zip-directory?state=ZZ')).status()).toBe(400);
  await page.setViewportSize({width:320,height:844});
  await page.goto('/zip-directory');
  await page.getByRole('searchbox',{name:'ZIP code or city'}).fill('0213');
  await expect(page.getByRole('list',{name:'ZIP directory results'})).toContainText('02139');
  await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('anonymous and employee analytics access is blocked and amounts require consent',async({page,request})=>{
  const origin='http://localhost:3100';
  const data={event:'page_view',path:'/zip-directory',source:'direct',sessionStart:true};
  expect((await request.post('/api/analytics',{headers:{origin},data})).status()).toBe(403);
  const args={headers:{origin,cookie:'connect_usage=1','x-connect-country':'US'},data};
  expect((await request.post('/api/analytics',{...args,data:{...data,zip:'02139'}})).status()).toBe(400);
  expect((await request.post('/api/analytics',args)).status()).toBe(204);
  expect((await request.get('/admin/traffic-analytics',{maxRedirects:0})).status()).toBe(307);
  await signIn(page,employeeEmail);
  await page.goto('/admin/traffic-analytics');
  await expect(page).toHaveURL(/\/admin$/);
  await page.getByRole('button',{name:'Sign out'}).click();
  await signIn(page,adminEmail);
  await page.goto('/admin/traffic-analytics?period=today');
  await expect(page.getByRole('heading',{name:'Traffic & Analytics'})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Sessions by country'}).locator('..')).toContainText('United States');
  await expect(page.getByText('Google search clicks',{exact:true}).locator('..')).toContainText('Unavailable');
  await expect(page.getByText('Unique visitors',{exact:true}).locator('..')).toContainText('Unavailable');
});

test('mobile layout and consented service inquiry reach PostgreSQL',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.getByRole('link',{name:'Request Service'}).first().click();
  await page.getByLabel('Full name').fill('Test '+nonce);
  await page.getByLabel('Phone number').fill('202-555-0200');
  await page.getByLabel('Email (optional)').fill('contact@example.test');
  await page.getByLabel('ZIP code').fill('02139');
  await page.getByLabel('Service needed').selectOption('appliance-repair');
  await page.getByLabel('What needs fixing?').fill('Isolated QA inquiry for a washer that stopped draining.');
  await page.getByRole('checkbox').check();
  await page.getByRole('button',{name:'Send service request'}).click();
  await expect(page.getByRole('status')).toContainText('Your message was received');
  const row=await db.inquiry.findFirstOrThrow({where:{name:'Test '+nonce},include:{events:true}});
  expect(row.categoryId).toBe(categoryId);
  expect(row.consentText).toContain('authorize sharing');
  expect(row.events[0].kind).toBe('INQUIRY');
});
test('admin sign-in, campaign approval, landing and number assignment history',async({page,request})=>{
  const unauthenticated=await request.get('/admin',{maxRedirects:0});
  expect(unauthenticated.status()).toBe(307);
  await page.goto('/login');
  await page.getByLabel('Email').fill(adminEmail);
  await page.getByLabel('Password').fill('Incorrect password');
  await page.getByRole('button',{name:'Sign in'}).click();
  await expect(page.getByRole('alert').filter({hasText:'incorrect'})).toBeVisible();
  await signIn(page,adminEmail);
  const cookie=(await page.context().cookies()).find(cookie=>cookie.name==='connect_session');
  expect(cookie?.httpOnly).toBe(true);
  expect(cookie?.sameSite).toBe('Lax');
  await page.goto('/admin/campaigns?id='+campaignId);
  await page.locator('select[name=approval]').selectOption('APPROVED');
  await page.getByRole('button',{name:'Save changes'}).click();
  await expect(page.getByRole('status')).toContainText('saved');
  await page.goto('/admin/landings?new=1');
  await page.getByLabel('URL slug').fill('test-landing-'+nonce);
  await page.getByLabel('Service category ID').fill(categoryId);
  await page.getByLabel('Campaign ID (optional)').fill(campaignId);
  await page.getByLabel('Title',{exact:true}).fill('Test campaign page');
  await page.getByLabel('Summary and SEO description').fill('An isolated QA landing page.');
  await page.getByLabel('Published').check();
  await page.getByRole('button',{name:'Save changes'}).click();
  await expect(page.getByRole('status')).toContainText('saved');
  landingId=(await db.landing.findUniqueOrThrow({where:{slug:'test-landing-'+nonce}})).id;
  await page.goto('/admin/assignments?new=1');
  await page.getByLabel('Campaign ID',{exact:true}).fill(campaignId);
  await page.getByLabel('Tracking number ID').fill(numberId);
  await page.getByLabel('Landing page ID (optional)').fill(landingId);
  await page.getByLabel('Employee ID (optional)').fill(ownId);
  await page.getByRole('button',{name:'Save changes'}).click();
  await expect(page.getByRole('status')).toContainText('saved');
  const assignment=await db.assignment.findFirstOrThrow({where:{campaignId,numberId,employeeId:ownId}});
  assignmentId=assignment.id;
  await page.goto('/campaign/test-landing-'+nonce+'?code='+assignment.linkCode);
  await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
  await expect(page.getByText('Check phone referral')).toHaveCount(0);
  await page.goto('/admin/assignments?id='+assignmentId);
  await page.getByLabel('End this assignment').check();
  await page.getByRole('button',{name:'Save changes'}).click();
  await expect(page.getByText('This historical record is locked.')).toBeVisible();
  expect((await db.assignment.findUniqueOrThrow({where:{id:assignmentId}})).endedAt).toBeTruthy();
  await page.goto('/admin/inquiries?id='+inquiryId);
  await page.locator('select[name=status]').selectOption('IN_REVIEW');
  await page.getByRole('button',{name:'Save changes'}).click();
  await expect(page.getByRole('status')).toContainText('saved');
});
test('reconciliation, commission snapshot and employee isolation',async({page,browser})=>{
  await signIn(page,adminEmail);
  const reference='own-call-'+nonce;
  await page.goto('/admin/commissions?new=1');
  await page.getByLabel('Affiliate call reference').fill(reference);
  await page.getByLabel('Campaign ID',{exact:true}).fill(campaignId);
  await page.getByLabel('Employee ID (optional)').fill(ownId);
  await page.getByLabel('Call timestamp').fill(new Date(Date.now()-1000).toISOString());
  await page.getByLabel('Evidence reference').fill('Isolated QA report.');
  await page.locator('select[name=state]').selectOption('QUALIFIED');
  await page.getByLabel('Approved revenue in USD cents').fill('1300');
  await page.getByRole('button',{name:'Save changes'}).click();
  await expect(page.getByRole('status')).toContainText('saved');
  expect((await db.callRecord.findUniqueOrThrow({where:{campaignId_reference:{campaignId,reference}}})).commissionCents).toBe(850);
  await page.locator('select[name=state]').selectOption('PAID');
  await page.getByRole('button',{name:'Save changes'}).click();
  await expect(page.getByText('This historical record is locked.')).toBeVisible();
  const context=await browser.newContext();
  const employee=await context.newPage();
  await signIn(employee,employeeEmail);
  await employee.goto('/admin/inquiries?id='+inquiryId);
  await expect(employee).toHaveURL(/\/admin$/);
  await employee.goto('/admin/reports');
  await expect(employee.getByText(reference,{exact:true})).toBeVisible();
  await expect(employee.getByText(privateReference,{exact:true})).toHaveCount(0);
  const csv=await context.request.get('/api/reports/calls');
  expect(await csv.text()).toContain(reference);
  expect(await csv.text()).not.toContain(privateReference);
  expect(await csv.text()).not.toContain('revenueCents');
  await context.close();
});


test('rate-limit buckets reject repeated actions',async()=>{
  const scope='isolated-test-'+nonce;
  expect(await allow(new Headers(),scope,2,10)).toBe(true);
  expect(await allow(new Headers(),scope,2,10)).toBe(true);
  expect(await allow(new Headers(),scope,2,10)).toBe(false);
});
