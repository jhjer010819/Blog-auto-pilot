// 구글 환경을 흉내 내어 실제 API로 돌린다. 값은 찍지 않는다.
const fs=require('fs'),vm=require('vm'),crypto=require('crypto'),{execFileSync}=require('child_process');
const books={};let trig=[],calls=0;
class Sheet{constructor(){this.d=[];this.max=1000}
 getMaxRows(){return this.max} insertRowsAfter(a,n){this.max+=n} setFrozenRows(){}
 getLastRow(){let n=this.d.length;while(n&&!(this.d[n-1]||[]).some(v=>v!==''&&v!=null))n--;return n}
 getRange(r,c,h,w){const s=this;if(r+h-1>s.max)throw Error('range overflow');return{
  setValues(v){if(v.length!==h||v.some(x=>x.length!==w))throw Error('dim');v.forEach((x,i)=>{s.d[r-1+i]=x.slice()});return this},
  getValues(){return Array.from({length:h},(_,i)=>(s.d[r-1+i]||Array(w).fill('')).slice(0,w))},
  clearContent(){for(let i=0;i<h;i++)s.d[r-1+i]=[]},setFontWeight(){return this},setNumberFormat(){return this}}}}
const book={getSheetByName:n=>books[n]||null,insertSheet:n=>books[n]=new Sheet(),getNumSheets:()=>3};
const fmt=(d,tz,f)=>{if(tz==='GMT')return d.toISOString().slice(2,19).replace(/[-:]/g,'')+'Z';const s=new Date(+d+9*36e5).toISOString().slice(0,10);return f.includes('-')?s:s.replace(/-/g,'')};
const g={SpreadsheetApp:{getActive:()=>book,flush(){}},LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},
 PropertiesService:{getScriptProperties:()=>({getProperty:k=>process.env[k]})},
 Utilities:{formatDate:fmt,sleep:ms=>Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,ms),computeHmacSha256Signature:(v,k)=>[...crypto.createHmac('sha256',k).update(v).digest()].map(b=>b>127?b-256:b)},
 UrlFetchApp:{fetch:(u,o)=>{calls++;const t=execFileSync('curl',['-sS','-w','\n%{http_code}','-H','Authorization: '+o.headers.Authorization,u]).toString();const i=t.lastIndexOf('\n');return{getResponseCode:()=>+t.slice(i+1),getContentText:()=>t.slice(0,i)}}},
 ScriptApp:{getProjectTriggers:()=>trig,deleteTrigger:t=>trig=trig.filter(x=>x!==t),newTrigger:f=>({timeBased(){return this},everyDays(){return this},atHour(){return this},inTimezone(){return this},create(){trig.push({getHandlerFunction:()=>f})}})}};
vm.createContext(g);vm.runInContext(fs.readFileSync(__dirname+'/sheet/coupang_report.gs','utf8'),g);
const p=(...a)=>console.log('PROBE',...a);
const snap=()=>JSON.stringify(Object.entries(books).map(([n,s])=>[n,s.d.slice(0,s.getLastRow())]));
try{
 g['처음설정']();const a=snap();p('setup ok, calls',calls,'triggers',trig.length,'tabs',Object.keys(books));
 const D=books['쿠팡 일별'].d.slice(1),O=books['쿠팡 주문'].d.slice(1,books['쿠팡 주문'].getLastRow()),M=books['쿠팡 월별'].d.slice(1,books['쿠팡 월별'].getLastRow());
 const uniq=new Set(D.map(r=>r[0]+r[1])).size===D.length;p('daily unique',uniq,'date fmt',D.every(r=>/^\d{4}-\d\d-\d\d$/.test(r[0])),'numbers',D.every(r=>r.slice(2).every(Number.isFinite)));
 p('months',[...new Set(M.map(r=>r[0]))].join(),'channels',[...new Set(D.map(r=>r[1]))].join());
 const sum=(R,i)=>R.reduce((s,r)=>s+r[i],0),near=(x,y)=>Math.abs(x-y)<1;
 p('month total==daily',near(sum(M.filter(r=>r[1]==='전체'),6),sum(D,6)));
 const o=O.filter(r=>r[1]==='주문'),c=O.filter(r=>r[1]==='취소');
 p('gmv: daily==orders',near(sum(D,5),sum(o,6)),'==orders-cancels',near(sum(D,5),sum(o,6)-Math.abs(sum(c,6))),'cancel sign',c.length?Math.sign(sum(c,6)):'none');
 p('commission: daily==orders',near(sum(D,6),sum(o,8)),'==orders-cancels',near(sum(D,6),sum(o,8)-Math.abs(sum(c,8))));
 p('order count==lines',sum(D,3)===o.length,'==qty',sum(D,3)===sum(o,5),'cancel==lines',sum(D,4)===c.length,'==qty',sum(D,4)===Math.abs(sum(c,5)));
 g['매일갱신']();p('rerun identical',snap()===a,'triggers',trig.length,'calls',calls);
 g['처음설정']();p('setup twice triggers',trig.length);
}catch(e){p('ERROR',e.stack.split('\n').slice(0,4).join(' | '))}
