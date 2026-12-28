// Google Calendar sync against a stand-in connector. Run: node tests/calendar.js
const{chromium}=require('playwright'),PAGE=require('url').pathToFileURL(require('path').join(__dirname,'../index.html')).href;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1000,height:1000}}),er=[];p.on('pageerror',e=>er.push(e.message));
const ok=(n,v)=>{console.log(v?'ok  ':'FAIL',n);if(!v)process.exitCode=1};
await p.addInitScript(()=>{window.EV={};window.LOG=[];window.FAIL=null;let n=0;
const mcp={callTool:async(s,t,i)=>{LOG.push([t,i]);await new Promise(r=>setTimeout(r,15));const f=FAIL;if(f&&f.tool==t){FAIL=null;if(f.after&&t=='create_event')EV['e'+ ++n]={id:'e'+n,...i};throw f}
if(t=='create_event'){const id='e'+ ++n;EV[id]={id,...i};return{payload:EV[id]}}
if(t=='update_event'){if(!EV[i.eventId])throw{code:'tool_error',message:'Not Found'};Object.assign(EV[i.eventId],i);return{payload:EV[i.eventId]}}
if(t=='delete_event'){delete EV[i.eventId];return{}}
if(t=='list_events')return{payload:{events:Object.values(EV).filter(e=>e.description.includes(i.fullText))}};return{payload:{calendars:[]}}}};
window.claude={use:async x=>x=='mcp'?mcp:null}});
await p.goto(PAGE);await p.waitForSelector('#calgo');const w=()=>p.waitForTimeout(150),ev=()=>p.evaluate(()=>Object.values(EV)),calls=t=>p.evaluate(t=>LOG.filter(x=>x[0]==t).length,t);
const tomorrow=await p.evaluate(()=>{const d=new Date();d.setDate(d.getDate()+1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,0)+'-'+String(d.getDate()).padStart(2,0)});
const make=async(t,time)=>{await p.click('a[href="#all"]');await p.click('#v-all [data-a=new]');await p.fill('#f-title',t);await p.fill('#f-date',tomorrow);if(time){await p.fill('#f-time',time);await p.dispatchEvent('#f-time','change')}};
await make('ก่อนเชื่อม','09:00');ok('time picks a reminder',await p.inputValue('#f-rem')=='0');await p.click('#tf .go');await w();ok('nothing sent before connecting',(await ev()).length==0);
await p.click('a[href="#today"]');await p.evaluate(()=>FAIL={tool:'list_calendars',code:'server_not_connected'});await p.click('#calgo');await w();ok('explains missing connector',(await p.textContent('#cal')).includes('Connectors'));
await p.click('#calgo');await p.click('#calsend');await w();let e=await ev();ok('older task sent',e.length==1&&e[0].startTime==tomorrow+'T09:00:00'&&e[0].endTime==tomorrow+'T09:15:00'&&!!e[0].timeZone&&e[0].overrideReminders[0].minutes===0);
await make('ประชุม','14:00');await p.selectOption('#f-rem','15');await p.click('#tf .go');await w();e=await ev();ok('new task sent, 15 min',e.length==2&&e[1].overrideReminders[0].minutes==15);
await make('ไม่มีเวลา');await p.click('#tf .go');await w();ok('untimed not sent',(await ev()).length==2);
await p.click('#all .t:has-text("ประชุม")');await p.fill('#f-time','16:30');await p.click('#tf .go');await w();e=await ev();ok('edit moves the event',e.length==2&&e[1].startTime.endsWith('16:30:00'));
const tk=p.locator('#all .row:has-text("ประชุม") .tick');await tk.click();await w();ok('done removes it',(await ev()).length==1);await tk.click();await w();ok('undone restores it',(await ev()).length==2);
await p.evaluate(()=>{for(const k in EV)if(EV[k].summary=='ประชุม')delete EV[k]});await p.click('#all .t:has-text("ประชุม")');await p.fill('#f-title','ประชุมทีม');await p.click('#tf .go');await w();await w();ok('edit recreates one deleted in Google',(await ev()).filter(x=>x.summary=='ประชุมทีม').length==1);
await p.evaluate(()=>FAIL={tool:'create_event',code:'upstream_error',after:1});await make('ส่งแล้วหลุด','10:00');await p.click('#tf .go');await w();await p.click('a[href="#today"]');await w();ok('failure shown',await p.locator('#cal [role=alert]').count()==1);await p.click('#calsend');await w();ok('retry makes no duplicate',(await ev()).filter(x=>x.summary=='ส่งแล้วหลุด').length==1);
await p.click('a[href="#all"]');await p.click('#all .t:has-text("ก่อนเชื่อม")');await p.click('#f-del');await w();ok('delete removes it',!(await ev()).some(x=>x.summary=='ก่อนเชื่อม'));
const c=await p.evaluate(()=>LOG.length);await p.reload();await p.waitForSelector('#main:not([inert])');await w();await w();ok('no calls on load',await p.evaluate(()=>LOG.length)==0&&c>0);
await p.click('a[href="#today"]');await p.setViewportSize({width:360,height:800});ok('no overflow',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.setViewportSize({width:1000,height:800});await p.waitForTimeout(100);await p.screenshot({path:require('os').tmpdir()+'/cal.png'});
await p.click('#caloff');await make('หลังหยุด','11:00');await p.click('#tf .go');await w();ok('off sends nothing',await p.evaluate(()=>LOG.length)==0);
ok('no page errors '+er,!er.length);await b.close()})()
