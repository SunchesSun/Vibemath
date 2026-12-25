"use strict";
function cover(E){
 let best=Infinity;
 function rec(F,d){
 if(d>=best)return;
 if(!F.length){best=d;return}
 const counts=new Map();
 let used=0n,k=0;
 for(const e of F){
 if(!(used&e)){used|=e;k++}
 for(let t=e;t;t&=t-1n){let b=t&-t;counts.set(b,(counts.get(b)||0)+1)}
 }
 if(d+k>=best)return;
 let v=F[0],w=0;
 for(const e of F){let s=0;for(let t=e;t;t&=t-1n)s+=counts.get(t&-t);if(s>w){w=s;v=e}}
 let bits=[];for(let t=v;t;t&=t-1n)bits.push(t&-t);
 for(const b of bits.sort((x,y)=>counts.get(y)-counts.get(x)))rec(F.filter(e=>!(e&b)),d+1);
 }
 rec(E,0);return best;
}
function scan(p){
 const n=p-1,H=[null];
 for(let a=1;a<p;a++){
 let P=[];for(let x=1;x<p;x++)for(let y=1;y<p;y++)if(x*y%p===a)P.push([x,y]);H.push(P)}
 let min=n,max=0,pair,diagMin=n,sum=0;
 for(let a=1;a<p;a++)for(let b=a+1;b<p;b++){
 let P=H[a].concat(H[b]),E=[],D=Array(2*p).fill(0);
 for(let i=0;i<P.length;i++){
 const [x,y]=P[i];D[x+y]++;
 for(let j=0;j<i;j++)for(let k=0;k<j;k++){
 const [u,v]=P[j],[r,s]=P[k];
 if((u-x)*(s-y)===(r-x)*(v-y))E.push((1n<<BigInt(i))|(1n<<BigInt(j))|(1n<<BigInt(k)));
 }}
 let C=cover(E),L=D.reduce((s,t)=>s+Math.max(0,t-2),0);
 if(C<L)throw Error();
 if(C<min){min=C;pair=[a,b]}
 max=Math.max(max,C);diagMin=Math.min(diagMin,L);sum+=C;
 }
 console.log({n,min,max,pair,diagMin,mean:sum*2/n/(n-1)})
}
for(let p of [3,5,7,11,13,17,19])scan(p);

function diagonals(p){
 const H=Array.from({length:p},()=>new Uint8Array(2*p));
 for(let x=1;x<p;x++)for(let y=1;y<p;y++)H[x*y%p][x+y]++;
 let min=p,max=0;
 for(let a=1;a<p;a++)for(let b=a+1;b<p;b++){
 let count=0;for(let i=2;i<2*p;i++)count+=Math.max(0,H[a][i]+H[b][i]-2);
 min=Math.min(min,count);max=Math.max(max,count)
 }
 console.log({n:p-1,min,max,ratio:min/(p-1)})
}
for(let p of [31,61,101,151,211,307,503,701,1009])diagonals(p);
