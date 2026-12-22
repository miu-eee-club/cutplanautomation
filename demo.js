// DEMO ONLY: stands in for server.js. Data stays in this visitor's browser.
(()=>{
const KEY='cc-demo';
const lay=(l,n)=>({m:l.m,p:l.p,done:false,rej:Array(n).fill(0),why:'',start:0,end:0,used:0});
function seed(){
 const day=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);
 const db={users:[{name:'admin',pin:'1234',role:'admin'},{name:'rahim',pin:'1111',role:'sup'}],pos:[],marks:[],ranges:{}};
 [['PO-1001','Polo shirt','Navy',[200,400,400,200],12],['PO-1002','T-shirt','White',[150,300,300,150],3]].forEach(([po,style,col,q,d],k)=>{
  const sizes=['S','M','L','XL'],cons=[.2375,.25,.2625,.275];
  const lays=solve(q,90,11,3,cons,0).l.map(l=>lay(l,4));
  if(!k){const l=lays[0],now=Date.now();Object.assign(l,{done:true,start:now-27e5,end:now,used:+(l.m.reduce((a,v,i)=>a+v*cons[i],0)*l.p).toFixed(2)})}
  db.pos.push({id:'demo'+k,v:0,po,style,col,ship:day(d),sup:'rahim',sizes,q,cfg:{P:90,M:11,x:3,L:0,cons},lays,fab:400,grade:'Chest, 50, 2.5\nBody length, 70, 2'})});
 return db}
let db;try{db=JSON.parse(localStorage.getItem(KEY))}catch(e){}
db=db||seed();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}};
const reply=(status,obj)=>({status,ok:status<300,json:async()=>JSON.parse(JSON.stringify(obj))});
window.fetch=async(url,o={})=>{
 const u=new URL(url,location.href),path=u.pathname,m=o.method||'GET',b=o.body?JSON.parse(o.body):{},q=k=>u.searchParams.get(k),ok=()=>{save();return reply(200,{})};
 if(path.endsWith('/api/login')){const x=db.users.find(v=>v.name===b.name&&v.pin===b.pin);return x?reply(200,{token:x.name}):reply(401,{error:'Wrong name or PIN'})}
 const me=db.users.find(v=>v.name===o.headers['x-token']);if(!me)return reply(401,{error:'Login again'});
 const admin=me.role==='admin';
 if(path.endsWith('/api/state'))return reply(200,{me:{name:me.name,role:me.role},users:admin?db.users.map(v=>({name:v.name,role:v.role})):[],pos:db.pos.filter(p=>admin||p.sup===me.name),marks:db.marks,ranges:db.ranges});
 if(path.endsWith('/api/pin')){if((b.pin||'').length<4)return reply(400,{error:'PIN needs 4 or more characters'});me.pin=b.pin;return ok()}
 if(path.endsWith('/api/lays')){const p=db.pos.find(v=>v.id===b.id);if(!p)return reply(403,{error:'Not your PO'});p.lays=b.lays;if(b.fab!==undefined)p.fab=b.fab;p.v++;return ok()}
 if(path.endsWith('/api/po')){if(m==='DELETE')db.pos=db.pos.filter(p=>p.id!==q('id'));else{if(!b.po||!b.ship||!b.sup)return reply(400,{error:'Check PO, ship date and supervisor'});db.pos.push({...b,id:'p'+Date.now(),v:0})}return ok()}
 if(path.endsWith('/api/marks')){if(m==='DELETE')db.marks=db.marks.filter(x=>x[0]!==q('name'));else b.rows.forEach(r=>{if(!db.marks.some(x=>x[0]===r[0]))db.marks.push(r)});return ok()}
 if(path.endsWith('/api/range')){if(!b.name||!b.sizes)return reply(400,{error:'Name and sizes needed'});db.ranges[b.name]=b.sizes;return ok()}
 if(path.endsWith('/api/user')){if(m==='DELETE')db.users=db.users.filter(v=>v.name!==q('name'));else{if(!b.name||(b.pin||'').length<4)return reply(400,{error:'Name and PIN (4+) needed'});db.users=db.users.filter(v=>v.name!==b.name);db.users.push(b)}return ok()}
 return reply(404,{error:'Not found'})};
window.EventSource=class{};
addEventListener('DOMContentLoaded',()=>document.querySelector('header').insertAdjacentHTML('afterend','<div style="background:#fff3d6;padding:8px 16px;font-size:14px">DEMO with sample data. Admin: admin / 1234. Supervisor: rahim / 1111. <a href="#" id="rs">Reset demo</a></div>'));
addEventListener('click',e=>{if(e.target.id==='rs'){e.preventDefault();localStorage.removeItem(KEY);sessionStorage.clear();location.reload()}});
save();
})();
