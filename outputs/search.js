// node search.js [min] [max] [full]
"use strict";
function solve(n, symmetry=true) {
  const P=[], count=Array(n).fill(0);
  let nodes=0;
  function add(x,y) {
    if(count[x]===2) return false;
    for(let i=0;i<P.length;i++){
      const [a,b]=P[i];
      for(let j=0;j<i;j++){
        const [c,d]=P[j];
        if((x-a)*(d-b)===(y-b)*(c-a)) return false;
      }
    }
    P.push([x,y]); count[x]++;
    return true;
  }
  function dfs(y) {
    nodes++;
    const rows=n-(symmetry?2:1)*y;
    if(rows<=0) return true;
    if(count.some(v=>v+rows<2)) return false;
    const size=P.length;
    for(let a=0;a<n;a++) for(let b=a+1;b<n;b++){
      if(symmetry && rows===1 && a+b!==n-1) continue;
      if(add(a,y) && add(b,y) &&
        (!symmetry || rows===1 || (add(n-1-a,n-1-y) && add(n-1-b,n-1-y))) &&
        dfs(y+1)) return true;
      while(P.length>size) count[P.pop()[0]]--;
    }
    return false;
  }
  return {n,symmetry,found:dfs(0),nodes,points:P.sort((a,b)=>a[1]-b[1]||a[0]-b[0])};
}
function verify({n,points:p}, expectedSize=2*n){
  if(p.length!==expectedSize || new Set(p.map(String)).size!==p.length ||
     p.some(point=>point.length!==2 || point.some(x=>!Number.isInteger(x)||x<0||x>=n)))
    throw Error("Invalid grid");
  let triples=0;
  for(let i=0;i<p.length;i++) for(let j=0;j<i;j++) for(let k=0;k<j;k++){
    const [a,b]=p[i], [c,d]=p[j], [e,f]=p[k];
    if(a*(d-f)+c*(f-b)+e*(b-d)===0) throw Error("Collinear triple");
    triples++;
  }
  return triples;
}
module.exports = { verify };
if (require.main === module) {
  const [lo="7",hi="12",mode="half"]=process.argv.slice(2);
  for(let n=Number(lo);n<=Number(hi);n++){
    const result=solve(n,mode!=="full");
    if(result.found) result.triples=verify(result);
    console.log(JSON.stringify(result));
  }
}
