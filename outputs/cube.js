// Exact search in {0,1,2}^3. Any collinear triple has an integer midpoint.
const grid=Array.from({length:27},(_,i)=>[i%3,Math.floor(i/3)%3,Math.floor(i/9)]);
const lines=[];
for(let i=0;i<27;i++)for(let j=0;j<i;j++){
  const m=grid[i].map((x,k)=>(x+grid[j][k])/2);
  if(m.every(Number.isInteger)) lines.push((1<<i)|(1<<j)|(1<<(m[0]+3*m[1]+9*m[2])));
}
let best=0,solution=[];
function dfs(row,mask,size){
  if(size+2*(9-row)<=best) return;
  if(row===9){
    best=size;
    solution=grid.filter((_,i)=>mask&(1<<i));
    return;
  }
  for(const subset of [3,5,6,1,2,4,0]){
    const next=mask|(subset<<(3*row));
    if(!lines.some(l=>(next&l)===l))
      dfs(row+1,next,size+Number(!!(subset&1))+Number(!!(subset&2))+Number(!!(subset&4)));
  }
}
dfs(0,0,0);
console.log({lines:lines.length,best,solution});
