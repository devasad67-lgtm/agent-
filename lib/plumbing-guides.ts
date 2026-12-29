type Guide = {
  title:string;
  description:string;
  service:'plumbing'|'drain-sewer'|'water-heaters';
  sections:[string,string][];
  related:string[];
  sources?:[string,string][];
};

const frozenPipes='https://www.redcross.org/get-help/how-to-prepare-for-emergencies/types-of-emergencies/winter-storm/frozen-pipes.html';
const electricalSafety='https://www.cdc.gov/natural-disasters/response/what-to-do-to-protect-yourself-from-electrical-hazards.html';
const sewerBackup='https://www.annapolis.gov/735/Sewage-Backup-Information';
const gasSafety='https://www.kcc.ks.gov/natural-gas-pipeline-safety-liquid-pipeline/natural-gas-safety';

export const plumbingGuides:Record<string,Guide> = {
  'emergency-plumbing':{
    title:'Emergency plumbing help for active leaks and backups',
    description:'Decide what needs urgent plumbing help, how to limit damage safely, and what to ask when you speak with a provider.',
    service:'plumbing', related:['burst-frozen-pipes','sewer-line-backup','plumbing-repair-estimates'],
    sections:[
      ['Decide what needs urgent attention','Water running through a ceiling, a supply line spraying inside a cabinet, or sewage rising through more than one fixture warrants prompt attention. A dripping faucet that stays contained and a toilet that runs between flushes are usually different situations. Tell the provider what is actively spreading and whether you have another usable bathroom.'],
      ['Limit the damage from a safe spot','If clean water is continuing to flow and the appropriate shutoff is reachable from a dry location, close the fixture valve or the home’s main shutoff. Stay out of water near electricity. If sewage backs up, stop running water and avoid contact with contaminated surfaces. If you smell gas, leave and call your gas utility from outside the area.'],
      ['What should I ask on the first call?','Give your ZIP code, the affected fixtures, when the problem began, and what you shut off. Ask about realistic arrival time, dispatch fees, and what temporary stabilization covers. If a provider cannot come soon, ask whether they can suggest a safe next step. An online inquiry is reviewed later and does not schedule urgent service.'],
    ],
    sources:[['CDC electrical safety guidance',electricalSafety],['City of Annapolis sewer backup guidance',sewerBackup],['Kansas Corporation Commission natural gas safety',gasSafety]],
  },
  'burst-frozen-pipes':{
    title:'Burst or frozen pipes and what to do first',
    description:'Recognize a frozen supply line, limit water damage after a burst pipe, and learn what a plumber may check.',
    service:'plumbing',related:['emergency-plumbing','leak-detection'],
    sections:[
      ['A trickle can be an early clue','After a cold night, one faucet producing a trickle while others work may point to a frozen branch. Note whether it is a hot or cold line and whether the fixture sits on an outside wall. A frozen line can leak as it thaws, so check the accessible cabinets and walls nearby for new dampness.'],
      ['What if the pipe has already burst?','Turn off the main water supply only if the valve is safely reachable. Stay clear of wet electrical areas and keep people away from a sagging ceiling. Never use a torch to thaw a pipe. If you cannot see or reach the frozen section safely, give a plumbing professional the affected fixture locations instead of opening walls.'],
      ['What happens after the leak stops?','A plumber may isolate and test the affected line, replace its damaged section, and check related fittings before restoring water. Ask which portions will be tested, whether other exposed pipes need attention, and who handles drywall or drying. Know where the main valve is before the next cold spell.'],
    ],
    sources:[['American Red Cross guide to frozen pipes',frozenPipes],['CDC electrical safety guidance',electricalSafety]],
  },
  'sewer-line-backup':{
    title:'Sewer line backups and multiple clogged drains',
    description:'Recognize signs of a possible sewer line backup, take safe first steps, and learn what to ask before approving an inspection.',
    service:'drain-sewer',related:['kitchen-sink-drainage','emergency-plumbing'],
    sections:[
      ['Look for fixtures that affect each other','A tub that gurgles after a toilet flush, sewage appearing in a low shower, or several slow drains on different floors can point to a shared problem. Note the order in which symptoms appeared and whether water rises when no one in the home is using it. A single slow sink often points to a smaller branch.'],
      ['Stop sending water into the drains','When sewage is backing up, stop flushing, running faucets, and using water-draining appliances. Keep children and pets away and avoid contact with the water. Follow your local utility’s reporting procedure, especially if neighbors are also affected or a public manhole is overflowing. Responsibility for the connection serving your home varies.'],
      ['Will clearing the line fix the cause?','Ask what a clearing visit covers and when a camera inspection might help. If a camera is recommended, ask to see the findings and the estimated location before approving excavation or replacement. Expenses for cleanup and line repair may be separate. Record where and when you observed the backup.'],
    ],
    sources:[['City of Annapolis sewer backup guidance',sewerBackup],['NYC DEP sewer backup information','https://www.nyc.gov/site/dep/water/sewer-backup.page']],
  },
  'leak-detection':{
    title:'Home plumbing leak detection for hidden water leaks',
    description:'Recognize recurring moisture, distinguish fixture leaks from hidden plumbing leaks, and prepare for a leak detection visit.',
    service:'plumbing',related:['burst-frozen-pipes','low-water-pressure','plumbing-repair-estimates'],
    sections:[
      ['Record the pattern before opening walls','Check whether a mark grows after a shower, appears only when a sink drains, or remains damp even when no fixtures are used. Water can travel along framing, so a ceiling stain may sit away from the source. Photograph accessible areas and record which fixture ran just before moisture appeared.'],
      ['Check for signs of continuous use','If your meter is safely accessible, note whether it shows flow after faucets, appliances, irrigation, and automatic equipment are idle. Movement can suggest continuing water use. It does not identify the source, and intermittent leaks may not be active during the check. Avoid entering flooded spaces to reach a meter or valve.'],
      ['What should a detection visit include?','Share the timing, meter observations, and changes in pressure. Ask whether inspection includes isolating supply branches, moisture readings, or other testing. Before approving an opening in a wall or floor, ask what the provider has ruled out, how certain the location is, and who will restore the surface.'],
    ],
    sources:[['EPA WaterSense leak checks','https://www.epa.gov/watersense/fix-leak-week'],['CDC electrical safety guidance',electricalSafety]],
  },
  'water-heater-replacement':{
    title:'Water heater replacement planning and estimates',
    description:'Compare repair and replacement questions, size a water heater for your household, and read an installation estimate.',
    service:'water-heaters',related:['plumbing-repair-estimates','emergency-plumbing'],
    sections:[
      ['Start with the existing setup','From a safe position, record the heater model, approximate age, energy source, and household demand at the busiest time. A single fixture running cool points to a different starting point than every fixture cooling quickly. Ask a provider to explain the failure and whether a replaceable component or the tank itself is involved.'],
      ['Compare capacity and installation requirements','For a tank model, ask how its first-hour rating fits your peak use. For tankless equipment, ask what flow it can deliver at the temperature rise needed in your area. Ask about space, power or fuel supply, ventilation, permits, and disposal. An installer can explain why a different setup may change scope.'],
      ['What should be included in a written quote?','Ask for the exact model, parts, labor, permit handling where required, removal, and warranty terms. Check which conditions could change the total after work starts. If there is an active leak near wiring or a gas odor, keep away and follow the relevant utility and safety guidance before arranging replacement.'],
    ],
    sources:[['U.S. Department of Energy water heater sizing','https://www.energy.gov/energysaver/sizing-new-water-heater'],['Kansas Corporation Commission natural gas safety',gasSafety]],
  },
  'kitchen-sink-drainage':{
    title:'Slow kitchen sink drainage and recurring clogs',
    description:'Find out what a one-sided or recurring kitchen sink clog can tell you and what to report before arranging drain service.',
    service:'drain-sewer',related:['sewer-line-backup','bathroom-plumbing','plumbing-repair-estimates'],
    sections:[
      ['One bowl or both?','On a double sink, note whether both bowls fill or only the side you are using. Listen for gurgling and record whether a dishwasher cycle coincides with water rising. These observations help a provider decide whether to start at the sink’s drain assembly or investigate a shared branch.'],
      ['Keep an isolated problem contained','Pause dishwasher use if its discharge is adding water to the sink. Avoid repeatedly running the faucet into a bowl that will not drain. Tell a provider what cleaner, if any, was added and when. If toilets and tubs also back up, stop using water and follow sewer backup guidance.'],
      ['Why does a clog keep coming back?','A recurring clog may need diagnosis beyond the first obstruction. Ask what a clearing visit covers, whether the technician will test both bowls after work, and when an inspection of the branch may be useful. Mention a recent installation or disposal replacement and any new drips inside the cabinet.'],
    ],
    sources:[['City of Annapolis guidance for sewage backups',sewerBackup]],
  },
  'bathroom-plumbing':{
    title:'Bathroom plumbing problems in toilets, showers, and sinks',
    description:'Identify common bathroom leaks, slow drains, and pressure changes and know which clues to share with a plumber.',
    service:'plumbing',related:['toilet-keeps-running','low-water-pressure','leak-detection'],
    sections:[
      ['Match the symptom to the fixture','Check whether dampness appears around the toilet after flushing, at the vanity after the sink drains, or only after a shower. Record what you notice without repeatedly running a leaking fixture. A shower enclosure, drain, and supply line can all leave similar wet marks in a room below.'],
      ['Look for a shared symptom','If a sink and shower both lose pressure, compare a faucet elsewhere. If the tub gurgles when the toilet flushes, report both symptoms. Multiple affected drains or water appearing near wiring merit prompt attention. Avoid contact with standing water that may be near electrical equipment.'],
      ['How should I prepare for a visit?','List the affected fixtures in order and have photos of accessible leaks and any model markings. Ask whether the quote covers just diagnosis or also fixture repair, testing, and restoration. If the bathroom is your only usable one, explain that early so you can plan around the work.'],
    ],
    sources:[['CDC electrical safety guidance',electricalSafety]],
  },
  'plumbing-repair-estimates':{
    title:'How to compare plumbing repair estimates',
    description:'Ask about diagnostic fees, repair scope, and change approvals so you can compare written plumbing estimates.',
    service:'plumbing',related:['water-heater-replacement','leak-detection','emergency-plumbing'],
    sections:[
      ['Describe the problem the same way to each provider','Use the same summary for every quote: the affected fixture, when it started, whether water is still spreading, and any repair already attempted. Ask if a phone quote is a range or a written estimate after inspection. Make clear if you want diagnosis only on the first visit.'],
      ['Compare scope before comparing totals','Check for trip or diagnostic fees, labor, parts, after-hours charges, disposal, testing, and restoration. Ask if fees are credited toward approved work and what conditions could change the estimate. If the provider suggests a larger replacement, ask which alternatives were considered and why.'],
      ['What should I have in writing before work begins?','Confirm the scope, total or rate structure, who approves extra work, and any documented warranty. Check applicable qualifications with the relevant local authority and ask for proof of insurance where appropriate. Independent providers set their own terms and rates. A referral or inquiry does not commit you to work.'],
    ],
    sources:[['FTC guidance on hiring home improvement contractors','https://consumer.ftc.gov/articles/how-avoid-home-improvement-scam']],
  },
  'toilet-keeps-running':{
    title:'Why your toilet keeps running or refilling',
    description:'Recognize a running toilet, an intermittent refill, or water around the base and learn which details help diagnose the problem.',
    service:'plumbing',related:['bathroom-plumbing','leak-detection'],
    sections:[
      ['Listen after a flush','If the tank fills and then starts again minutes later, water may be passing from the tank into the bowl. A steady hiss or water entering the overflow tube points to a different symptom. Note whether moving the handle changes what you hear and whether the toilet also flushes slowly.'],
      ['Look for a leak outside the bowl','Water around the base, behind the tank, or below the supply valve is a different problem from water moving inside the toilet. Avoid using the fixture if it leaks with each flush. If the fixture shutoff is accessible and moves easily, turn off its supply. Leave a stuck valve alone.'],
      ['Can I describe the issue without taking anything apart?','Yes. Note when it happens, whether the tank was recently repaired, and any visible model number. EPA describes a simple dye check for water leaking from the tank into the bowl. Ask a provider to identify the cause before replacing the entire fixture.'],
    ],
    sources:[['EPA WaterSense toilet leak checks','https://www.epa.gov/watersense/fix-leak-week']],
  },
  'low-water-pressure':{
    title:'Low water pressure in one fixture or the whole house',
    description:'Compare hot and cold flow, identify whether several fixtures are affected, and gather details for a low-water-pressure diagnosis.',
    service:'plumbing',related:['leak-detection','bathroom-plumbing','water-heater-replacement'],
    sections:[
      ['Compare fixtures before drawing conclusions','Check cold flow at two fixtures on different branches, then compare hot flow at a fixture you can safely use. One slow faucet suggests a fixture or nearby supply problem. Weak hot flow across several fixtures points to a different starting point than weak flow on both hot and cold sides.'],
      ['Record when pressure changes','Note whether flow drops during simultaneous use, after recent utility work, or when a particular appliance runs. If neighbors see the same change, ask your water utility about an outage or maintenance before authorizing work. Report dampness, meter movement during idle periods, or a sudden unexplained change.'],
      ['What should a pressure diagnosis include?','Share the affected floors and fixtures, whether the home uses municipal water or a well, and when the issue started. A provider may compare static pressure and pressure while water is flowing. Ask what the readings indicate before agreeing to replace valves, pressure controls, or piping.'],
    ],
    sources:[['Charlotte Water pressure troubleshooting','https://www.charlottenc.gov/water/Customer-Care/Fixes-Troubleshooting']],
  },
};

export const plumbingServiceDetails:Record<string,{title:string;description:string;sections:[string,string][];related:string[]}> = {
  plumbing:{
    title:'Plumbing repair help for leaks, fixtures, and low pressure',
    description:'Learn how to describe common plumbing problems, compare repair estimates, and check your ZIP code for an independent referral.',
    sections:[
      ['Isolate the symptom','Start with the fixture that first showed the problem. A leak under a sink that appears only when it drains is different from moisture below a supply valve that appears with the faucet off. For weak water flow, compare hot and cold at more than one fixture, and note when another fixture changes the pressure.'],
      ['Know when to seek urgent help','An active supply leak, a spreading ceiling stain, and a sewage backup each require a different response. Keep clear of water near electricity and use the emergency guide for safe first steps. Avoid waiting for a website inquiry when the situation is urgent.'],
      ['Prepare for the repair conversation','Write down affected fixtures, timing, any recent work, and what you already shut off. Ask whether the provider charges a dispatch or troubleshooting fee and what testing and surface restoration are included. If a provider proposes replacing piping or multiple fixtures, ask what the diagnosis showed and what alternatives are available.'],
    ],related:['emergency-plumbing','burst-frozen-pipes','leak-detection','toilet-keeps-running','low-water-pressure','bathroom-plumbing','plumbing-repair-estimates'],
  },
  'drain-sewer':{
    title:'Drain cleaning and sewer backup help',
    description:'Compare an isolated clogged drain with a possible sewer backup. Learn what inspections and drain cleaning can involve.',
    sections:[
      ['One fixture versus a shared line','A slow kitchen sink may be limited to its trap or branch. Gurgling after a toilet flush, dirty water rising in a shower, or several drains slowing at once can indicate a shared blockage. Record what happens when fixtures on different floors are used.'],
      ['Reduce further backup','Stop running water into backed-up drains. If sewage is present, keep people and pets away and follow the sewer backup guide for when to contact your utility. Tell the provider whether drain chemicals have already been used.'],
      ['Ask what the drain visit includes','Ask what clearing covers, how the provider will confirm that flow has returned, and whether inspection or cleanup costs extra. For recurring backups, ask about documenting the blockage and why a camera or repair is recommended. Responsibility for a sewer line segment depends on your utility and property.'],
    ],related:['sewer-line-backup','kitchen-sink-drainage','emergency-plumbing','plumbing-repair-estimates'],
  },
  'water-heaters':{
    title:'Water heater repair and replacement help',
    description:'Troubleshoot inconsistent hot water, gather clues for a repair visit, and compare questions for water heater replacement.',
    sections:[
      ['Compare demand and symptoms','Find out whether all the fixtures run cold, whether hot water runs out only during busy periods, and whether the issue started suddenly. Record the model and approximate age if the label is safely accessible. Note visible leaks from a safe distance and leave access panels closed.'],
      ['When to stop troubleshooting','Pooling water around electrical equipment, signs of overheating, or a gas odor require caution. Stay clear of standing water near power. If you smell gas, leave the area and contact your gas utility from a safe location.'],
      ['What should I ask before choosing repair or replacement?','Ask which component failed, whether it can be replaced, and what a diagnostic visit includes. If a replacement is proposed, ask about capacity, installation requirements, removal, and warranty. Request a written scope before approving work.'],
    ],related:['water-heater-replacement','plumbing-repair-estimates','emergency-plumbing'],
  },
};

export function plumbingGuide(slug:string) {
  return Object.hasOwn(plumbingGuides,slug)?plumbingGuides[slug]:undefined;
}

export function plumbingService(slug:string) {
  return Object.hasOwn(plumbingServiceDetails,slug)?plumbingServiceDetails[slug]:undefined;
}
