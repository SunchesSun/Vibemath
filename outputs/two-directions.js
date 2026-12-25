"use strict";
// Enumerate all pairs. Graph edges represent four points with given nonzero |S|,|T|.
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
function scanPairs(p,exact){
 const H=Array.from({length:p},()=>[]),edge=Array.from({length:p},()=>[]);
 for(let x=1;x<p;x++)for(let y=1;y<p;y++){
  let a=x*y%p,s=x+y-p,t=x-y;H[a].push([x,y]);if(s>0&&t>0)edge[a].push([s,p+t]);
 }
 let graph=2*p,lower=2*p,diag=Infinity,full=Infinity,pair=[];
 const adj=Array.from({length:2*p},()=>[]);
 for(let a=1;a<p;a++)for(let b=a+1;b<p;b++){
 let E=edge[a].concat(edge[b]);
 for(const [u,v] of E){adj[u].push(v);adj[v].push(u)}
 let g=0,h=0,visited=0;
 for(const e of E)for(let u of e)if(adj[u].length===1){
 let prev=-1,m=0,x=u;
 while(true){let y=adj[x][0]===prev?adj[x][1]:adj[x][0];if(y===undefined)break;prev=x;x=y;m++}
 if(u<x){
 visited+=m;g+=4*Math.floor(m/2);
 for(let j=2;j<=5;j++)h+=4*(j%2?-1:1)*Math.max(0,m-j+1);
 }}
 if(visited!==E.length||h>g)throw Error('graph');
 for(const [u,v] of E)adj[u].length=adj[v].length=0;
 graph=Math.min(graph,g);lower=Math.min(lower,h);
 if(!exact)continue;
 const P=H[a].concat(H[b]),F=[],D=[];
 for(let i=0;i<P.length;i++){
 const [x,y]=P[i];
 for(let j=0;j<i;j++)for(let k=0;k<j;k++){
 const [u,v]=P[j],[r,s]=P[k];
 if((u-x)*(s-y)===(r-x)*(v-y)){
 let mask=(1n<<BigInt(i))|(1n<<BigInt(j))|(1n<<BigInt(k));
 F.push(mask);if(Math.abs(u-x)===Math.abs(v-y))D.push(mask);
 }}}
 let c=cover(F),d=cover(D);
 if(g>d||d>c)throw Error("cover");
 diag=Math.min(diag,d);if(c<full){full=c;pair=[a,b]}
 }
 console.log({n:p-1,lower,graph,...(exact?{diag,full,pair}:{})});
}
for(const p of [3,5,7,11,13,17,19,31,61,101,151,211])scanPairs(p,p<=19);
