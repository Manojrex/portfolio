// Public content. Add URLs only when they point to a shareable resource.
export const profile = {
  name:'Manoj N', email:'manojnarendra1232@gmail.com',
  github:'https://github.com/Manojrex', linkedin:'https://www.linkedin.com/in/manoj-n-manu',
  location:'Bengaluru, India', degree:'B.E. in Information Science & Engineering',
  college:'Dayananda Sagar Academy of Technology and Management',
  year:2027, cgpa:8.87
}
export const sections=['Home','About','Skills','Projects','Experience','Contact']
export const skills=[
 {title:'Programming',items:['Java','Python','C','JavaScript'],example:'Python powers my monitoring projects. I used Java and JDBC to build a desktop student records app.'},
 {title:'Frontend',items:['HTML','CSS','JavaScript','React','TypeScript'],example:'I use React and TypeScript to turn operational data into dashboards and forms.'},
 {title:'Backend',items:['Node.js','REST APIs','FastAPI','Docker'],example:'My backend work includes order processing in Node.js and serving Windows health data through FastAPI.'},
 {title:'Databases',items:['SQL','MySQL','PostgreSQL','MongoDB'],example:'I use relational tables to connect products, stock, suppliers and orders. I’m also exploring document storage.'},
 {title:'Interests',items:['Cloud computing','Cybersecurity','AI','Machine learning'],example:'I’m interested in how a system can recognise unusual behaviour and recover without interrupting other workloads.'}
]
export const work=[
 {key:'sentinel',name:'Sentinel AI',discipline:'Security engineering',title:'Sentinel AI: A Real-Time Threat Detection and Autonomous Recovery System',
 short:'A final-year project that watches Linux hosts and Docker containers for unusual activity.',
 tech:['Python','Linux','Docker','Machine learning'],features:['Live monitoring','Threat alerts','Container isolation'],
 story:'An alert matters most when an operator can see which workload it affects. Sentinel AI brings detection and response together, with a way to isolate a risky container while the rest of the host keeps running.',
 repo:'https://github.com/Manojrex/Sentinel-AI',demo:''},
 {key:'funds',name:'Fundsroom Operations Cloud',discipline:'Full-stack software',title:'Fundsroom Operations Cloud',
 short:'One workspace for customer records, inventory, suppliers and payments.',
 tech:['React','TypeScript','Node.js','PostgreSQL'],features:['Role-based access','Stock tracking','Orders and invoices'],
 story:'A single order touches the customer list, stock ledger and invoice. This ERP and CRM application connects those records so teams can follow a sale through to payment.',
 repo:'https://github.com/Manojrex/fundsroom-operations-cloud',demo:'https://fundsroom-operations-cloud.vercel.app/'},
 {key:'cyber',name:'CyberShield-X',discipline:'Windows application',title:'CyberShield-X',
 short:'A Windows dashboard that brings machine health and security alerts into one view.',
 tech:['Python','FastAPI','React'],features:['System health','Incident summaries','Local telemetry'],
 story:'A missing reading can look like a healthy zero. This dashboard distinguishes unavailable metrics from real measurements and brings system health and alerts together in one interface.',
 repo:'https://github.com/Manojrex/CyberShield-X',demo:''}
]
export const other=[
 ['HMR','Python · Network security','A research project on detecting threats in network traffic and starting automated recovery.'],
 ['Tazza Mandhi','JavaScript · Node.js · MySQL','A marketplace where farmers can list produce and customers can order directly.'],
 ['Student Management System','Java · JDBC · MySQL','A desktop workflow for creating, finding and updating student records.'],
 ['Smart Pill Dispenser','Arduino UNO · Embedded C','A sensor-based prototype that dispenses scheduled medication and triggers reminders.']
]
export const chapters=[
 {group:'Research',date:'2027',name:'ICCISS 2027',text:'Research paper accepted for the 2027 conference.'},
 {group:'Education',date:'2027 · Expected',name:profile.degree,text:profile.college+' (DSATM), Bengaluru. CGPA of 8.87/10 through semester VII.'},
 {group:'Research',date:'2026',name:'IEEE ICIICTE 2026',text:'Co-authored “HMR: Real-Time Threat Detection and Automated Recovery”, accepted for oral presentation. Paper ID 256.'},
 {group:'Hackathons',date:'August 2026',name:'i12 HR Drive Hackathon',text:'Participated in the 1–15 August 2026 edition.'},
 {group:'Hackathons',date:'2025',name:'Smart India Hackathon',text:'Participated in Smart India Hackathon 2025.'},
 {group:'Education',date:'2023',name:'Pre-university course',text:'Sri Devaraj Urs · Karnataka State Board · 76.16%'},
 {group:'Education',date:'2021',name:'Secondary school',text:'Government High School, Hosahalli · Karnataka State Board · 93.44%'},
 {group:'Hackathons',date:'Hackathon',name:'HackCulture Hackathon',text:'Participated in HackCulture.'}
]
export const certificates=[
 ['NPTEL','Database Management Systems'],['Cisco','Python Essentials'],['Infosys','Cyber Security and Python'],
 ['SAP','Basic ABAP, BTP Cloud Foundry, AI Fundamentals and Commerce Cloud'],['AWS','Machine Learning Engineer – Associate']
]
