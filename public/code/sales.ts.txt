export type Order = {id:string,date:string,category:string,amount:number}
export function parseCSV(raw:string):Order[]{
 if(raw.length>1000000)throw Error('Use a CSV file under 1 MB.')
 const values:string[][]=[]
 let row:string[]=[], cell='',quoted=false,closed=false
 const s=raw.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')+'\n'
 for(let i=0;i<s.length;i++){
  const c=s[i]
  if(quoted) {
   if(c==='"'){
    if(s[i+1]==='"'){cell+='"';i++}else{quoted=false;closed=true}
   } else cell+=c
  }else if(c===','||c==='\n'){
   row.push(cell.trim());cell='';closed=false
   if(c==='\n'){
    if(row.some(Boolean))values.push(row)
    row=[]
   }
  }else if(c==='"'&&!cell&&!closed)quoted=true
  else if(c==='"'||closed)throw Error('Check quotes on row '+(values.length+1)+'.')
  else cell+=c
 }
 if(quoted)throw Error('Close the last quoted field.')
 const headers=values.shift()?.map(s=>s.toLowerCase())||[]
 const fields=['id','date','category','amount']
 if(headers.length!==4||!fields.every(x=>headers.includes(x)))throw Error('Use exactly four headers: id, date, category, amount.')
 if(values.length<1||values.length>5000)throw Error('Include 1 to 5,000 orders.')
 const ids=new Set()
 return values.map((r,i)=>{
  const [id,date,category,value]=fields.map(k=>r[headers.indexOf(k)])
  const amount=Number(value)
  const validDate=/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(Date.parse(date))&&new Date(date).toISOString().slice(0,10)===date
  if(r.length!==4||!validDate||!id||id.length>60||!category||category.length>60||!/^\d+(\.\d{1,2})?$/.test(value)||amount>1e9)throw Error('Check row '+(i+2)+'. Use a valid date, an ID, a category and a nonnegative amount with up to two decimals.')
  if(ids.has(id))throw Error('Duplicate order ID on row '+(i+2)+'.')
  ids.add(id)
  return {id,date,category,amount:Math.round(amount*100)}
 })
}
export const sampleCSV='id,date,category,amount\n'+Array.from({length:12},(_,m)=>Array.from({length:9},(_,i)=>[
  'ORD-'+(1001+m*9+i),'2026-'+String(m+1).padStart(2,'0')+'-'+String(2+i*3).padStart(2,'0'),
  ['Home','Tech','Books'][(m+i)%3],Math.round((730+(i*557+m*113)%1800)*[1,1.45,1.25,1.8,1.6,2.05,1.72,2.36,2.1,2.75,2.46,3.2][m])
 ].join(',')).join('\n')).join('\n')
export function summarize(rows:Order[]){
 let total=0
 const groups=new Map<string,number>()
 for(const r of rows) {total+=r.amount;const month=r.date.slice(0,7);groups.set(month,(groups.get(month)||0)+r.amount)}
 return {total,avg:rows.length?Math.round(total/rows.length):0,months:[...groups].sort(([a],[b])=>a.localeCompare(b))}
}
export function makeCSV(rows:Order[]){
 const escape=(s:string)=>'"'+(/^[=+\-@]/.test(s)?"'":'')+s.replaceAll('"','""')+'"'
 return 'id,date,category,amount\n'+rows.map(r=>[escape(r.id),r.date,escape(r.category),(r.amount/100).toFixed(2)].join(',')).join('\n')
}
