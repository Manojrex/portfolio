import { z } from 'zod';

export const jobStages = ['Saved','Applied','Interview','Offer','Closed'] as const
export const ticketStages = ['Open','In progress','Resolved'] as const
export const severity = ['One person','One team','Everyone'] as const
export const urgency = ['Minor issue','Workaround available','Blocked'] as const

export function priority(impact:number, speed:number) {
  return (['P4','P4','P3','P3','P2','P2','P1'] as const)[impact+speed*2]
}
export const entrySchema = z.object({
  id:z.string().min(1).max(80),
  title:z.string().trim().min(1).max(95),
  who:z.string().trim().min(1).max(65),
  stage:z.string(),
  note:z.string().trim().max(500),
  date:z.string().refine(s=>!s||(/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s)),
  impact:z.number().int().min(0).max(2),
  speed:z.number().int().min(0).max(2)
})
export type Entry = z.infer<typeof entrySchema>
export type Project = 'pipeline'|'triage'
export const updateSchema = z.object({
  app:z.enum(['pipeline','triage']),
  revision:z.number().int().min(0).max(2147483646),
  entries:z.array(entrySchema).max(300)
}).refine(data=>{
  const stages:readonly string[]=data.app==='pipeline'?jobStages:ticketStages
  return new Set(data.entries.map(e=>e.id)).size===data.entries.length && data.entries.every(e=>stages.includes(e.stage))
})
export const empty:Entry={id:'',title:'',who:'',stage:'',note:'',date:'',impact:0,speed:0}
export function samples(project:Project):Entry[]{
  const entries:[string,string,string,string,number?,number?][]=project==='pipeline'?[
    ['Frontend Engineer','Orbit Studio','Interview','Walk through the CSV importer.'],
    ['Full-stack Developer','Sage Systems','Applied','Follow up on the engineering internship.'],
    ['React Developer','Tempo Labs','Saved','Review the product documentation.'],
    ['Software Engineer','Nimbus Works','Applied','Sent the project portfolio.'],
    ['Web Developer','Studio Finch','Offer','Review the role description.'],
    ['UI Developer','Northwind','Saved','Prepare two accessibility examples.']
  ]:[
    ['Checkout is unavailable','Commerce','Open','Orders stop at the confirmation step.',2,2],
    ['Orders missing from export','Operations','In progress','The date filter skips the last day.',1,2],
    ['Search loads slowly','Product','Open','Search results appear after ten seconds.',2,1],
    ['Add a summary to receipts','Finance','Open','Include line item count.',0,0],
    ['Duplicate calendar invite','People','Resolved','Removed the second invite.',0,1]
  ]
  return entries.map(([title,who,stage,note,impact=0,speed=0],i)=>({id:'example-'+i,title,who,stage,note,date:'',impact,speed}))
}
