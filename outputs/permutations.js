// node permutations.js
// score returns [internal triples, mixed triples] on disjoint permutations.
// fixed assumes A has no internal triple. It returns the first completion.
// mirror assigns each complementary pair of ordinates twice, in opposite orders.
function score(A,B){
 let n=A.length, P=A.concat(B), inside=0,mixed=0;
 for(let i=0;i<2*n;i++)for(let j=0;j<i;j++)for(let k=0;k<j;k++)
 if((i%n-k%n)*(P[j]-P[k])===(j%n-k%n)*(P[i]-P[k])){
 if(i<n||k>=n)inside++;else mixed++;
 }
 return [inside,mixed];
}
const seq=n=>Array.from({length:n},(_,i)=>i);
const hyp=(n,a)=>seq(n).map(i=>seq(n).find(j=>(i+1)*(j+1)%(n+1)===a));
function fixed(A){
 const n=A.length,B=[],used=new Set();
 function dfs(){
  const x=B.length;
  if(x===n)return true;
  outer:for(let y=0;y<n;y++){
   if(used.has(y)||A[x]===y)continue;
   for(let i=0;i<n+x;i++)for(let j=0;j<i;j++){
     const a=i<n?A[i]:B[i-n],b=j<n?A[j]:B[j-n];
     if((a-y)*(j%n-x)===(b-y)*(i%n-x))continue outer;
   }
   B.push(y);used.add(y);if(dfs())return true;used.delete(y);B.pop();
  }
  return false
 }
 return dfs()?B:null;
}
function mirror(n){
 let P=[],A=seq(n),m=n/2;
 function dfs(x){
  if(x===n)return true;
  outer:for(let y=0;y<m;y++){
   for(let z of [y,n-1-y])for(let i=0;i<P.length;i++)for(let j=0;j<i;j++){
    let [a,b]=P[i],[c,d]=P[j];if((a-x)*(d-z)===(c-x)*(b-z))continue outer;
   }
   A[x]=A.slice(0,x).includes(y)?n-1-y:y;
   P.push([x,y],[x,n-1-y]);if(dfs(x+1))return true;P.length-=2;
  }
  return false
 }
 return dfs(0)?A:null
}
function moves(A,B){
 let X=A.slice(),ops=[];
 for(let i=0;i<A.length;i++)if(X[i]!==B[i]){let j=X.indexOf(B[i]);[X[i],X[j]]=[X[j],X[i]];ops.push([i,j])}
 return ops
}
function near(n,a,b,depth){
 let A=hyp(n,a),B=hyp(n,b),best=100,out;
 function test(X,d,start){
 if(!d){
 let Y=fixed(X);
 if(Y&&score(X,Y).join()==="0,0"){
 let r=moves(A,X),s=moves(B,Y);
 if(r.length+s.length<best){best=r.length+s.length;out={X,Y,r,s}}
 }
 return
 }
 for(let i=start;i<n;i++)for(let j=i+1;j<n;j++){
 let Z=X.slice();[Z[i],Z[j]]=[Z[j],Z[i]];
 if(!Z.some((v,k)=>Z.slice(0,k).some((w,l)=>Z.slice(0,l).some((u,h)=>(k-h)*(w-u)===(l-h)*(v-u))))||d>1)test(Z,d-1,i+1)
 }
 }
 test(A,depth,0);return out
}
function run(){
 for(let n=2;n<=14;n+=2){
 let A=mirror(n); console.log({n,mirror:A,check:A&&score(A,A.map(x=>n-1-x))});
 }
 for(let n of [4,6,10,12,16,18,22,28,30]){
 let extend=seq(n).map(i=>i+1).filter(a=>fixed(hyp(n,a)));
 console.log({n,extend});
 }
 for(let [n,a,b,d] of [[4,1,2,0],[6,3,6,0],[10,3,8,0],[12,3,1,3],[12,3,6,3]]){
 let A=hyp(n,a),B=hyp(n,b),t=near(n,a,b,d);
 if(!t||t.X.some((v,i)=>t.Y[i]===v)||score(t.X,t.Y).join()!=="0,0")throw Error("failed");
 console.log({n,a,b,before:score(A,B),...t,after:score(t.X,t.Y)});
 }
}
run();
// Canonical swap sequences: process the first differing position i,
// exchanging with j>i. Increasing i covers the full transposition ball.
// Every completion at radius <3 would be printed below.

function optimize(){
 let n=12,best=Infinity,witness;
 for(let a=1;a<=12;a++){
  let A=hyp(n,a);
  for(let d=0;d<=3;d++){
   function step(X,left,start){
    if(left===0){
     if(X.some((v,k)=>X.slice(0,k).some((w,l)=>X.slice(0,l).some((u,h)=>(k-h)*(w-u)===(l-h)*(v-u)))))return;
     let Y=fixed(X);if(!Y)return;
     if(d<3)throw Error("Completion below radius 3");
     for(let b=1;b<=12;b++)if(a!==b){
       let r=moves(A,X),s=moves(hyp(n,b),Y);
       if(r.length+s.length<best){best=r.length+s.length;witness={a,b,r,s,X,Y,before:score(A,hyp(n,b)),after:score(X,Y)}}
     }
     return
    }
    for(let i=start;i<n;i++)for(let j=i+1;j<n;j++){
     let Z=X.slice();[Z[i],Z[j]]=[Z[j],Z[i]];step(Z,left-1,i+1)
    }
   }
   step(A,d,0)
  }
 }
 console.log(witness)
}
optimize()
