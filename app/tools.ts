export type Tool = {slug:string,name:string,group:string,help:string,example:string,expected:string,run:(s:string)=>string}
export const tools:Tool[]=[]
let group='Text'
function add(slug:string,name:string,help:string,example:string,expected:string,fn:(s:string)=>string|number) {
  tools.push({slug,name,group,help,example,expected,run:(raw:string)=>{
    requireValue(raw.trim().length>0,'Enter something first.')
    requireValue(raw.length<=30000,'Use up to 30,000 characters.')
    const result=fn(raw.trim())
    requireValue(typeof result!=='number'||Number.isFinite(result),'The result is too large.')
    return String(result)
  }})
}
function requireValue(ok:unknown,message:string):asserts ok { if(!ok) throw Error(message) }
const lines=(s:string)=>s.split(/\r?\n/).map(x=>x.trim()).filter(Boolean)
const words=(s:string)=>s.split(/\s+/)
const clean=(s:string)=>s.trim().split(/[,\s]+/).filter(Boolean)
function numbers(s:string,count?:number) {
  const a=clean(s).map(Number)
  requireValue(a.length&&a.every(x=>Number.isFinite(x)&&Math.abs(x)<=1e12)&&(!count||a.length===count),count?'Enter '+count+' numbers.':'Enter a list of numbers.')
  return a
}
function round(n:number,precision=2){
  requireValue(Number.isFinite(n),'Please check the values.')
  return Number(n.toFixed(precision))
}
function obj(s:string) {
  try {return JSON.parse(s)}catch{throw Error('Check your JSON quotes, braces and commas.')}
}
add('count','Word counter','Count words, characters and nonempty lines.','Ship small tools','3 words · 16 characters · 1 line',s=>words(s).length+' words · '+Array.from(s).length+' characters · '+lines(s).length+' '+(lines(s).length===1?'line':'lines'))
add('reading','Reading time','Estimate reading time at 200 words per minute.','Plan build test deploy','2 seconds',s=>{const n=Math.ceil(words(s).length*.3);return (n>=60?Math.floor(n/60)+' min ':'')+n%60+' seconds'})
add('slug','URL slug','Turn a heading into a lowercase link segment.','Design & Code!','design-code',s=>{const t=s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'');requireValue(t,'Include letters or numbers.');return t})
add('unique','Duplicate remover','Keep the first instance of each trimmed line.','React\nCSS\nReact','React\nCSS',s=>Array.from(new Set(lines(s))).join('\n'))
add('title','Title formatter','Capitalize the first letter of each word.','hello FROM manoj','Hello From Manoj',s=>words(s).map(x=>x[0].toUpperCase()+x.slice(1).toLowerCase()).join(' '))
add('frequency','Word frequency','Rank the ten most common words, ignoring case.','Build fast. Build well.','build · 2\nfast · 1\nwell · 1',s=>{const m=new Map<string,number>();for(const w of s.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[])m.set(w,(m.get(w)||0)+1);return [...m].sort((a,b)=>b[1]-a[1]).slice(0,10).map(([word,n])=>word+' · '+n).join('\n')||'No words found.'})
add('outline','Outline builder','Turn each line into a numbered step.','Design\nTest','1. Design\n2. Test',s=>lines(s).map((x,i)=>(i+1)+'. '+x).join('\n'))

group='Data'
add('mean','Average calculator','Enter numeric values separated by spaces or commas.','8, 10, 12','10',s=>{const a=numbers(s);return round(a.reduce((x,y)=>x+y,0)/a.length,4)})
add('median','Median finder','Find the middle value of an unsorted list.','18, 4, 12, 8','10',s=>{const a=numbers(s).sort((a,b)=>a-b);return round((a[Math.floor((a.length-1)/2)]+a[Math.floor(a.length/2)])/2,4)})
add('range','Range inspector','Find the minimum, maximum and spread.','2 5 7 16','Min 2 · Max 16 · Range 14',s=>{const a=numbers(s);const lo=Math.min(...a),hi=Math.max(...a);return 'Min '+lo+' · Max '+hi+' · Range '+round(hi-lo,4)})
add('weighted','Weighted score','Enter one score and its positive weight per line.','90 2\n60 1','80',s=>{let sum=0,total=0;for(const line of lines(s)){const [v,w]=numbers(line,2);requireValue(w>0,'Weights must be positive.');sum+=v*w;total+=w}return round(sum/total)})
add('transpose','Table transpose','Swap rows and columns of a tab-separated table.','Name\tRole\nDev\tQA','Name\tDev\nRole\tQA',s=>{const a=lines(s).map(l=>l.split('\t'));requireValue(a.every(r=>r.length===a[0].length),'Every row needs the same number of columns.');return a[0].map((_,i)=>a.map(r=>r[i]).join('\t')).join('\n')})
add('overlap','List intersection','Enter two lines of comma-separated items to find exact matches.','CSS, HTML, JS\nJS, SQL, CSS','CSS, JS',s=>{const a=lines(s);requireValue(a.length===2,'Enter exactly two lists, one per line.');const [x,y]=a.map(line=>new Set(line.split(',').map(x=>x.trim()).filter(Boolean)));return [...x].filter(i=>y.has(i)).join(', ')||'No overlap.'})
add('distribution','Category breakdown','Enter one label per line to see percentage shares.','Open\nDone\nOpen\nOpen','Open · 75%\nDone · 25%',s=>{const a=lines(s),m=new Map<string,number>();for(const x of a)m.set(x,(m.get(x)||0)+1);return [...m].map(([k,n])=>k+' · '+round(100*n/a.length)+'%').join('\n')})

group='Developer'
add('pretty','JSON formatter','Validate JSON and indent nested values.','{"ready":true}','{\n  "ready": true\n}',s=>JSON.stringify(obj(s),null,2))
add('params','Query inspector','Unpack the query parameters in an HTTP or HTTPS URL.','https://example.com/?q=blue+sky&n=4','q = blue sky\nn = 4',s=>{let url:URL;try{url=new URL(s)}catch{throw Error('Enter a complete URL.')}requireValue(['http:','https:'].includes(url.protocol),'Use HTTP or HTTPS.');return [...url.searchParams.entries()].map(([k,v])=>k+' = '+v).join('\n')||'No parameters.'})
add('uri','URL component encoder','Escape one search term or path component.','tea & coffee','tea%20%26%20coffee',s=>encodeURIComponent(s))
add('entities','HTML escaper','Convert markup into escaped text for display.','<b>Tea & coffee</b>','&lt;b&gt;Tea &amp; coffee&lt;/b&gt;',s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;'))
add('camel','Variable name builder','Turn a short English label into a camelCase name.','cart item total','cartItemTotal',s=>{const a=s.toLowerCase().match(/[a-z0-9]+/g);requireValue(a,'Use letters or digits.');return a.map((x,i)=>i?x[0].toUpperCase()+x.slice(1):x).join('').replace(/^(\d)/,'_$1')})
add('radix','Number bases','Convert a nonnegative integer to binary, octal and hex.','42','Binary 101010\nOctal 52\nHex 2A',s=>{const [n]=numbers(s,1);requireValue(n>=0&&Number.isInteger(n),'Enter a whole number from 0 to one trillion.');return 'Binary '+n.toString(2)+'\nOctal '+n.toString(8)+'\nHex '+n.toString(16).toUpperCase()})
add('keys','JSON field explorer','List the top-level fields and their data types.','{"id":2,"tags":["new"]}','id · number\ntags · array',s=>{const data=obj(s);requireValue(data&&typeof data==='object'&&!Array.isArray(data),'Enter a JSON object.');return Object.entries(data).map(([k,v])=>k+' · '+(Array.isArray(v)?'array':v===null?'null':typeof v)).join('\n')||'Empty object.'})

group='Design'
function rgb(s:string){requireValue(/^#?[\da-f]{6}$/i.test(s),'Use a six-digit hex color.');return s.replace('#','').match(/../g)!.map(x=>parseInt(x,16))}
function hex(a:number[]){return '#'+a.map(x=>Math.round(x).toString(16).padStart(2,'0')).join('').toUpperCase()}
add('rgb','Hex to RGB','Enter a six-digit hex color.','#4857FF','rgb(72, 87, 255)',s=>'rgb('+rgb(s).join(', ')+')')
add('blend','Color mixer','Blend two hex colors equally in RGB space.','#FF0000 #0000FF','#800080',s=>{const a=clean(s).map(rgb);requireValue(a.length===2,'Enter two hex colors.');return hex(a[0].map((x,i)=>(x+a[1][i])/2))})
add('palette','Tint palette','Make five steps from the base color to white.','#000000','#000000\n#404040\n#808080\n#BFBFBF\n#FFFFFF',s=>{const base=rgb(s);return [0,.25,.5,.75,1].map(t=>hex(base.map(v=>v+(255-v)*t))).join('\n')})
add('contrast','Contrast ratio','Compare the relative luminance of two hex colors.','#FFFFFF #000000','21:1',s=>{const a=clean(s).map(rgb).map(v=>v.map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)).map(([r,g,b])=>r*.2126+g*.7152+b*.0722);requireValue(a.length===2,'Enter two hex colors.');return round((Math.max(...a)+.05)/(Math.min(...a)+.05))+':1'})
const pos=(s:string,n:number)=>{const a=numbers(s,n);requireValue(a.every(v=>v>0),'Use positive values.');return a}
add('aspect','Aspect ratio','Reduce a pixel width and height to their simplest ratio.','1920 1080','16:9',s=>{const [w,h]=pos(s,2);requireValue(Number.isInteger(w)&&Number.isInteger(h),'Use whole pixels.');let a=w,b=h;while(b){[a,b]=[b,a%b]}return w/a+':'+h/a})
add('rem','Pixels to rem','Enter pixel size and root font size, in that order.','24 16','1.5rem',s=>{const [a,b]=pos(s,2);return round(a/b,4)+'rem'})
add('columns','Grid planner','Enter container width, column count and gap in pixels.','1200 12 24','78 px per column',s=>{const [w,n,g]=numbers(s,3);requireValue(n>0&&Number.isInteger(n)&&g>=0&&w>(n-1)*g,'Check columns, width and spacing.');return round((w-(n-1)*g)/n)+' px per column'})

group='Everyday'
add('split','Bill splitter','Enter the total amount and number of people.','925 4','231.25 each',s=>{const [a,n]=pos(s,2);requireValue(Number.isInteger(n),'Use a whole number of people.');return round(a/n)+' each'})
add('discount','Discount calculator','Enter original price and discount percentage.','1500 20','Pay 1200 · Save 300',s=>{const [a,p]=numbers(s,2);requireValue(a>=0&&p>=0&&p<=100,'Use a positive price and 0 to 100 percent.');return 'Pay '+round(a*(1-p/100))+' · Save '+round(a*p/100)})
add('change','Percentage change','Enter the positive starting value and the new value.','100 125','+25%',s=>{const [a,b]=numbers(s,2);requireValue(a>0,'Start above zero.');return (b>a?'+':'')+round((b-a)/a*100)+'%'})
add('unit','Unit price comparison','Enter price and quantity for A, then price and quantity for B.','100 5 150 10','A 20 · B 15 · B costs less',s=>{const [a,b,c,d]=pos(s,4);const x=a/b,y=c/d;return 'A '+round(x,4)+' · B '+round(y,4)+' · '+(x===y?'Equal cost':(x<y?'A':'B')+' costs less')})
add('temperature','Temperature converter','Enter degrees Celsius for Fahrenheit and Kelvin.','25','77 °F · 298.15 K',s=>{const [v]=numbers(s,1);requireValue(v>=-273.15,'Temperature is below absolute zero.');return round(v*1.8+32)+' °F · '+round(v+273.15)+' K'})
add('fuel','Trip fuel planner','Enter distance in km, km per litre and price per litre.','300 15 100','20 litres · Cost 2000',s=>{const [d,k,p]=pos(s,3);return round(d/k)+' litres · Cost '+round(d/k*p)})
add('scale','Recipe scaler','Enter original servings, desired servings, then ingredient amounts.','2 5 100 40','250, 100',s=>{const [a,b,...qty]=numbers(s);requireValue(a>0&&b>0&&qty.length&&qty.every(n=>n>=0),'Use positive servings and at least one ingredient.');return qty.map(n=>round(n*b/a)).join(', ')})

group='Time'
function dateOf(s:string) {const v=new Date(s);requireValue(/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(v.getTime())&&v.toISOString().slice(0,10)===s,'Use a valid date in YYYY-MM-DD format.');return v}
const dayNames=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
add('days','Date distance','Enter two dates as YYYY-MM-DD to count elapsed days.','2026-12-21 2026-12-26','5 days',s=>{const dates=clean(s).map(dateOf);requireValue(dates.length===2,'Enter two dates.');return Math.abs(+dates[1]-+dates[0])/86400000+' days'})
add('weekday','Weekday finder','Enter a date in YYYY-MM-DD format.','2026-12-21','Monday',s=>dayNames[dateOf(s).getUTCDay()])
add('offset','Deadline calculator','Enter a date as YYYY-MM-DD and a signed number of days.','2026-12-21 5','2026-12-26',s=>{const a=words(s);const d=dateOf(a[0]),n=Number(a[1]);requireValue(a.length===2&&Number.isInteger(n)&&Math.abs(n)<=36500,'Use a whole number within 36,500 days.');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)})
add('epoch','Unix time reader','Convert a timestamp in seconds to a UTC date and time.','1704067200','2024-01-01 00:00:00 UTC',s=>{const [n]=numbers(s,1);requireValue(Number.isInteger(n)&&Math.abs(n)<1e11,'Use seconds rather than milliseconds.');return new Date(n*1000).toISOString().split('.')[0].replace('T',' ')+' UTC'})
add('duration','Duration formatter','Convert whole seconds to hours, minutes and seconds.','7265','02:01:05',s=>{const [n]=numbers(s,1);requireValue(n>=0&&Number.isInteger(n),'Use whole, nonnegative seconds.');return [Math.floor(n/3600),Math.floor(n/60)%60,n%60].map(v=>String(v).padStart(2,'0')).join(':')})
add('shift','Shift calculator','Enter start and end in 24-hour HH:MM. Earlier end times mean overnight.','22:30 06:00','7 h 30 min',s=>{const times=words(s);requireValue(times.length===2&&times.every(x=>/^([01]\d|2[0-3]):[0-5]\d$/.test(x)),'Use two 24-hour HH:MM times.');const [a,b]=times.map(v=>Number(v.slice(0,2))*60+Number(v.slice(3)));const minutes=(b-a+1440)%1440;return Math.floor(minutes/60)+' h '+minutes%60+' min'})
add('focus','Focus session planner','Enter available minutes, work interval and break length.','120 25 5','4 sessions · 100 min focused',s=>{const [t,w,b]=numbers(s,3);requireValue(t>=0&&w>0&&b>=0,'Check the duration values.');const n=Math.floor((t+b)/(w+b));return n+' sessions · '+round(n*w)+' min focused'})
export const groups=Array.from(new Set(tools.map(t=>t.group)))
