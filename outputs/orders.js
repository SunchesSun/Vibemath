// node orders.js
// Representatives of the three shift coincidence patterns for sufficiently large p.
// All coefficients scaled by 5760, so no floating-point comparison is needed.
for (const [a,b] of [[1,5],[1,2],[2,3]]) {
  let total=0;
  for(let m=2;m<=5;m++){
    let coeff=0;
    for(const [A,B] of [[a,b],[b,a]]) {
      const w=[0];
      for(let i=0;i<m;i++) w.push(w[i]+(i%2?B:-A));
      const labels=[...new Set(w)],r=labels.length;
      let hits=0,all=0;
      function visit(v){
        if(v.length===r){
          all++;
          const x=w.map(t=>v[labels.indexOf(t)]);
          if(x.slice(1).every((u,i)=>i%2?u<x[i]:u>x[i])) hits++;
          return;
        }
        for(let j=0;j<r;j++)if(!v.includes(j))visit([...v,j]);
      }
      visit([]);
      coeff+=2880*hits/(all*2**(r-4));
    }
    if(!Number.isInteger(coeff))throw Error('scale');
    console.log({a,b,m,coefficient:coeff+'/5760'});
    total+=(m%2?-1:1)*coeff;
  }
  console.log('Lower coefficient',total+'/5760');
}
