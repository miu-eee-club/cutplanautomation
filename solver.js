function solve(q,P,M,pct,w,L,allow){
 const ex=allow||q.map(x=>Math.floor(x*pct/100));
 let beam=[{r:q.slice(),l:[]}];
 for(let depth=0;depth<40;depth++){
  const next=new Map();
  for(const s of beam)for(let p=1;p<=P;p++){
   const m=q.map(_=>0);
   let len=0;for(let c=0;c<M;c++){let best=-1,v=0;
    s.r.forEach((x,i)=>{const left=x-m[i]*p;if((!L||len+w[i]<=L)&&left>0&&left+ex[i]>=p&&left>v){v=left;best=i}});
    if(best<0)break;m[best]++;if(L)len+=w[best]}
   if(!m.some(x=>x))continue;
   const r=s.r.map((x,i)=>x-m[i]*p),key=r.join();
   if(!next.has(key))next.set(key,{r,l:[...s.l,{m,p}],rem:r.reduce((a,x)=>a+Math.max(0,x),0),over:r.reduce((a,x)=>a+Math.max(0,-x),0)});
  }
  const all=[...next.values()],done=all.filter(s=>!s.rem);
  if(done.length)return done.sort((a,b)=>a.over-b.over)[0];
  beam=all.sort((a,b)=>a.rem-b.rem||a.over-b.over).slice(0,60);
 }
 return null;
}
