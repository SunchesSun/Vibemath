"use strict";
const seq=n=>Array.from({length:n},(_,i)=>i);
function H(n,a){return seq(n).map(i=>seq(n).find(j=>(i+1)*(j+1)%(n+1)===a))}
function swaps(A,B){
 let X=A.slice(),ops=[];
 for(let i=0;i<A.length;i++)if(X[i]!==B[i]){let j=X.indexOf(B[i]);[X[i],X[j]]=[X[j],X[i]];ops.push([i,j])}
 return ops
}
// n>=16: decompositions of solutions from https://wwwhomes.uni-bielefeld.de/~achim/no3in/download/configurations/n{n}_rot4
const cases=[{"n":2,"a":1,"b":2,"A":[0,1],"B":[1,0]},
{"n":4,"a":1,"b":3,"A":[0,2,1,3],"B":[2,3,0,1]},
{"n":6,"a":2,"b":3,"A":[1,0,2,3,5,4],"B":[2,4,0,5,1,3]},
{"n":10,"a":5,"b":6,"A":[4,7,8,3,0,9,6,1,2,5],"B":[5,2,1,6,9,0,3,8,7,4]},
{"n":12,"a":1,"b":4,"A":[6,0,4,9,3,10,1,8,2,7,11,5],"B":[8,1,6,0,9,7,4,2,11,5,10,3]},
{"n":16,"a":4,"b":16,"A":[3,10,6,13,1,11,15,8,7,0,4,14,2,9,5,12],"B":[7,3,10,15,6,1,11,13,2,4,14,9,0,5,12,8]},
{"n":18,"a":7,"b":12,"A":[6,12,8,1,3,2,13,7,17,0,10,4,15,14,16,9,5,11],"B":[8,14,12,13,6,1,17,10,15,2,7,0,16,11,4,5,3,9]},
{"n":22,"a":3,"b":20,"A":[8,10,0,6,18,9,19,4,1,14,5,16,7,20,17,2,12,3,15,21,11,13],"B":[19,13,6,4,14,11,18,9,21,16,20,1,5,0,12,3,10,7,17,15,8,2]},
{"n":28,"a":9,"b":20,"A":[12,18,20,5,21,16,0,8,3,25,13,26,4,10,17,23,1,14,2,24,19,27,11,6,22,7,9,15],"B":[21,11,9,19,15,24,4,2,20,1,14,5,27,17,10,0,22,13,26,7,25,23,3,12,8,18,16,6]},
{"n":30,"a":11,"b":17,"A":[11,9,19,4,26,14,21,16,6,28,2,29,12,7,24,5,22,17,0,27,1,23,13,8,15,3,25,10,20,18],"B":[16,22,14,24,21,3,11,1,4,10,20,23,17,0,27,2,29,12,6,9,19,25,28,18,26,8,5,15,7,13]}];
for(const {n,a,b,A,B} of cases){
 const p=A.concat(B);
 for(const X of [A,B])if(X.length!==n||new Set(X).size!==n||X.some(v=>!Number.isInteger(v)||v<0||v>=n))throw Error('permutation');
 if(a===b||A.some((y,i)=>y===B[i]))throw Error('overlap');
 for(let i=0;i<2*n;i++)for(let j=0;j<i;j++)for(let k=0;k<j;k++)
 if((i%n-k%n)*(p[j]-p[k])===(j%n-k%n)*(p[i]-p[k]))throw Error('triple');
 const r=swaps(H(n,a),A),s=swaps(H(n,b),B);
 console.log(JSON.stringify({n,cost:r.length+s.length,r,s}));
}
