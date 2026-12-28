const{chromium}=require('playwright');(async()=>{const b=await chromium.launch(),S=require('os').tmpdir()+'/',PAGE=require('url').pathToFileURL(require('path').join(__dirname,'../index.html')).href;
const c=await b.newContext({viewport:{width:1000,height:900}}),p=await c.newPage(),er=[];p.on('pageerror',e=>er.push(e.message));
// fake platform with db semantics, stored in localStorage
await p.addInitScript(()=>{const L=()=>JSON.parse(localStorage.fake||'{}');let cb;const fire=()=>cb({docs:Object.entries(L()).map(([id,d])=>({id,data:()=>Object.freeze(d)})),metadata:{fromCache:false}});
const mg=(a,b)=>{const o={...a};for(const k in b)o[k]=b[k]&&typeof b[k]=='object'&&!Array.isArray(b[k])?mg(o[k]||{},b[k]):b[k];return o};
const w=(id,f)=>{const l=L();l[id]=f(l[id]);localStorage.fake=JSON.stringify(l);setTimeout(fire,20)};
const db={collection:()=>({onSnapshot(n){cb=n;setTimeout(fire,20)},doc:id=>({update:async d=>{if(!L()[id])throw{code:'invalid_argument'};w(id,x=>mg(x,d))},set:async d=>w(id,()=>d)})})};
const sample={json:async()=>({type:'นักวางแผน <b>x</b>',summary:'ทดสอบ',traits:['a'],patterns:['b'],improve:['c'],advice:['d']})};
window.claude={use:async n=>({db,user:{id:async()=>'u1'},sample})[n]}});
const ok=(n,v)=>{console.log(v?'ok  ':'FAIL',n);if(!v)process.exitCode=1};const T=s=>p.textContent(s);
await p.goto(''+PAGE+'');await p.waitForSelector('#main:not([inert])');
for(const[t,v]of[['ส่งแผนงานไตรมาส','3'],['จ่ายค่าไฟ','2'],['วิ่ง 5 กม.','1'],['<img src=x onerror=alert(1)>','3']]){await p.fill('#q',t);await p.selectOption('#qp',v);await p.click('#qf button')}
ok('4 tasks, escaped',await p.locator('#list .row').count()==4&&await p.locator('#list img').count()==0);
await p.locator('#list .tick').first().click();ok('xp50',(await T('#xpt')).startsWith('50 /'));ok('cash',(await T('#cash'))=='฿50,000');
await p.locator('#list .tick[aria-pressed=true]').click();ok('untick',(await T('#cash'))=='฿0');
for(let i=0;i<4;i++)await p.locator('#list .tick[aria-pressed=false]').first().click();ok('150xp',(await T('#cash'))=='฿150,000');
await p.click('#mood3');await p.click('#energy2');ok('mood',await p.getAttribute('#mood3','aria-pressed')=='true');
await p.click('a[href="#habits"]');await p.click('[data-a=hnew]');await p.waitForTimeout(80);await p.locator('#habs .tick').first().click();ok('habit',(await T('#cash'))=='฿160,000');
await p.click('a[href="#dreams"]');await p.click('[data-a=buy][data-id=istanbul]');ok('buy',(await T('#cash'))=='฿40,000');await p.waitForTimeout(300);await p.screenshot({path:S+'dreams.png'});
await p.click('[data-a=dream]');await p.fill('#d-name','บ้านกระบี่');await p.click('#pick',{position:{x:200,y:80}});await p.click('#df .go');ok('dream',await p.locator('.dream').count()==11);
await p.click('a[href="#today"]');await p.click('#list .t >> nth=0');await p.fill('#f-title','แก้แล้ว');const n=new Date();await p.fill('#f-time',String(n.getHours()).padStart(2,0)+':'+String(n.getMinutes()).padStart(2,0));await p.selectOption('#f-rem','0');await p.click('#tf .go');ok('edit',(await T('#list')).includes('แก้แล้ว'));
await p.click('#list .t >> nth=0');await p.click('#f-del');ok('delete keeps xp',await p.locator('#list .row').count()==3&&(await T('#cash'))=='฿40,000');await p.click('#toasts button >> nth=-1');ok('undo',await p.locator('#list .row').count()==4);
await p.click('a[href="#coach"]');await p.click('#ask');await p.waitForTimeout(100);ok('report escaped',(await T('.big strong')).includes('<b>'));await p.screenshot({path:S+'coach.png',fullPage:true});
await p.evaluate(()=>localStorage.setItem('pm-timer',JSON.stringify({len:25,left:1500,end:Date.now()-1000})));
await p.goto(''+PAGE+'#today');await p.reload();await p.waitForTimeout(900);ok('persist+focus 25 (before-load focus)',(await T('#cash'))=='฿65,000');
await p.click('#run');await p.waitForTimeout(1600);ok('timer runs',(await T('#clk'))<'25:00');await p.click('#run');
for(const w of [1000,360])for(const v of ['today','week','month','all','habits','dreams','coach']){await p.setViewportSize({width:w,height:900});await p.click(`a[href="#${v}"]`);await p.waitForTimeout(60);const o=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(o>0)ok(w+v+' overflow '+o,0)
if(['today','month','habits'].includes(v)){await p.waitForTimeout(600*(v=='today'));await p.screenshot({path:S+v+w+'.png',fullPage:w==360})}}
await p.emulateMedia({colorScheme:'dark'});await p.setViewportSize({width:1000,height:900});await p.click('a[href="#today"]');await p.screenshot({path:S+'dark.png'});
ok('no page errors '+er,!er.length);await b.close()})()
