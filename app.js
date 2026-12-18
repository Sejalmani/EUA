const KEY='ems_frontend_demo';
const dayOffset=n=>{let d=new Date();d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)};
const today=()=>dayOffset(0);
const starter={devices:[{id:1,name:'Air Conditioner',location:'Office Room',power:1500,status:'Active'},{id:2,name:'Lighting System',location:'Main Hall',power:400,status:'Active'},{id:3,name:'Computer Systems',location:'Computer Lab',power:650,status:'Active'},{id:4,name:'Water Pump',location:'Utility Area',power:900,status:'Active'}],readings:[{id:1,deviceId:1,value:8.2,date:today()},{id:2,deviceId:2,value:3.1,date:today()},{id:3,deviceId:3,value:5.4,date:today()},{id:4,deviceId:4,value:4,date:today()},{id:5,deviceId:1,value:7.8,date:dayOffset(-1)},{id:6,deviceId:2,value:3.5,date:dayOffset(-1)},{id:7,deviceId:3,value:5.8,date:dayOffset(-1)},{id:8,deviceId:4,value:4.2,date:dayOffset(-1)}]};
let db;try{db=JSON.parse(localStorage.getItem(KEY))||starter}catch{db=starter}
const save=()=>localStorage.setItem(KEY,JSON.stringify(db));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));
const fmtDate=s=>new Date(s+'T00:00:00').toLocaleDateString('en-IN',{day:'2-digit',month:'short'});
let lineChart,pieChart;
function render(){
 const sum=arr=>arr.reduce((a,r)=>a+Number(r.value),0);
 const todaySum=sum(db.readings.filter(r=>r.date===today()));
 const weekSum=sum(db.readings.filter(r=>r.date>=dayOffset(-6)&&r.date<=today()));
 document.getElementById('todayKwh').innerHTML=todaySum.toFixed(1)+' <small>kWh</small>';
 document.getElementById('weekKwh').innerHTML=weekSum.toFixed(1)+' <small>kWh</small>';
 document.getElementById('billAmount').textContent='₹ '+(todaySum*8).toFixed(2);
 document.getElementById('deviceCount').textContent=db.devices.length;
 document.getElementById('deviceTotal').textContent=db.devices.length+' devices';
 document.getElementById('deviceRows').innerHTML=db.devices.length?db.devices.map(d=>`<tr><td><div class="device-name">${esc(d.name)}</div><div class="device-sub">Device ID: EMS-${String(d.id).padStart(3,'0')}</div></td><td>${esc(d.location)}</td><td>${Number(d.power).toLocaleString('en-IN')} W</td><td><span class="status">${d.status}</span></td><td><button class="delete" data-id="${d.id}">Remove</button></td></tr>`).join(''):'<tr><td colspan="5">No devices added yet.</td></tr>';
 document.getElementById('readingDevice').innerHTML=db.devices.map(d=>`<option value="${d.id}">${esc(d.name)}</option>`).join('');
 document.getElementById('readingList').innerHTML=[...db.readings].sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id).slice(0,5).map(r=>{let d=db.devices.find(x=>x.id===r.deviceId);return `<div class="reading"><span><b>${esc(d?.name||'Removed device')}</b><small>${fmtDate(r.date)}</small></span><b>${Number(r.value).toFixed(2)} kWh</b></div>`}).join('')||'<p>No readings added.</p>';
 drawCharts();
}
function drawCharts(){
 const days=Array.from({length:7},(_,i)=>dayOffset(i-6));
 const sums=days.map(d=>db.readings.filter(r=>r.date===d).reduce((s,r)=>s+Number(r.value),0));
 if(lineChart)lineChart.destroy();
 lineChart=new Chart(document.getElementById('usageChart'),{type:'line',data:{labels:days.map(fmtDate),datasets:[{data:sums,borderColor:'#159b70',backgroundColor:'rgba(21,155,112,.10)',fill:true,tension:.35,pointRadius:3}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true,grid:{color:'#edf1f2'}},x:{grid:{display:false}}}}});
 const colors=['#159b70','#5c91cb','#e6ad51','#8b78c6','#d47e79'];
 const totals=db.devices.map(d=>db.readings.filter(r=>r.deviceId===d.id).reduce((s,r)=>s+Number(r.value),0));
 if(pieChart)pieChart.destroy();
 pieChart=new Chart(document.getElementById('deviceChart'),{type:'doughnut',data:{labels:db.devices.map(d=>d.name),datasets:[{data:totals,backgroundColor:colors,borderWidth:3,borderColor:'#fff'}]},options:{responsive:true,maintainAspectRatio:false,cutout:'68%',plugins:{legend:{display:false}}}});
 document.getElementById('legend').innerHTML=db.devices.map((d,i)=>`<span><i class="dot" style="background:${colors[i%colors.length]}"></i>${esc(d.name)}</span>`).join('');
}
const modal=document.getElementById('deviceModal');
document.getElementById('openModal').onclick=()=>modal.classList.remove('hidden');
document.getElementById('closeModal').onclick=()=>modal.classList.add('hidden');
modal.addEventListener('click',e=>{if(e.target===modal)modal.classList.add('hidden')});
document.getElementById('deviceForm').addEventListener('submit',e=>{e.preventDefault();db.devices.push({id:Date.now(),name:document.getElementById('deviceName').value.trim(),location:document.getElementById('deviceLocation').value.trim(),power:Number(document.getElementById('devicePower').value),status:'Active'});save();render();e.target.reset();modal.classList.add('hidden')});
document.getElementById('deviceRows').addEventListener('click',e=>{let id=Number(e.target.dataset.id);if(!id)return;if(confirm('Remove this device?')){db.devices=db.devices.filter(d=>d.id!==id);save();render()}});
document.getElementById('readingDate').value=today();
document.getElementById('readingForm').addEventListener('submit',e=>{e.preventDefault();let deviceId=Number(document.getElementById('readingDevice').value),value=Number(document.getElementById('readingValue').value),date=document.getElementById('readingDate').value;if(!deviceId||value<=0||!date)return;db.readings.push({id:Date.now(),deviceId,value,date});save();render();e.target.reset();document.getElementById('readingDate').value=today();document.getElementById('readingMessage').textContent='Reading saved successfully.'});
document.querySelectorAll('.nav-link').forEach(a=>a.addEventListener('click',()=>{document.querySelectorAll('.nav-link').forEach(x=>x.classList.remove('active'));a.classList.add('active');document.getElementById('pageTitle').textContent=a.dataset.title;document.getElementById('sidebar').classList.remove('open')}));
document.getElementById('menuBtn').onclick=()=>document.getElementById('sidebar').classList.toggle('open');
document.getElementById('todayDate').textContent=new Date().toLocaleDateString('en-IN',{weekday:'short',day:'2-digit',month:'short',year:'numeric'});
render();