// Run with node hyperbolas.js. example = [a,b,u,v].
// For each candidate, stop only once it exceeds the best known violation count.
function scan(p,shift=false){
 const n=p-1, inv=[];
 for(let x=1;x<p;x++)for(let y=1;y<p;y++)if(x*y%p===1)inv.push(y);
 let best=Infinity,example,count=0;
 const limit=shift?n:1;
 for(let a=1;a<p;a++)for(let b=a+1;b<p;b++){
  const base=[a,b].flatMap(c=>inv.map((v,i)=>[i,v*c%p-1]));
  for(let u=0;u<limit;u++)for(let v=0;v<limit;v++){
   let P=base.map(([x,y])=>[(x+u)%n,(y+v)%n]),bad=0;
   outer:for(let i=0;i<P.length;i++){
    const [x,y]=P[i];
    for(let j=0;j<i;j++){
     const [r,s]=P[j];
     for(let k=0;k<j;k++){
      const [t,w]=P[k];
      if((r-x)*(w-y)===(s-y)*(t-x)){
       bad++;
       if(bad>best)break outer;
      }
     }
    }
   }
   if(!bad)count++;
   if(bad<best){best=bad;example=[a,b,u,v]}
  }
 }
 return {n,shift,best,example,count};
}
for(const p of [3,5,7,11,13,17,19,23])for(const shift of [false,true])console.log(scan(p,shift));
