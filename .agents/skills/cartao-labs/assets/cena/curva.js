export function spline(input) {
 const at=(a,b)=>a.map((x,i)=>2*x-b[i])
 const rows=[at(input[0],input[1]),...input,at(input.at(-1),input.at(-2))]
 function evalAt(k,u,width){
  const q=1-u,w=[q*q*q/6,(4-6*u*u+3*u*u*u)/6,(1+3*u+3*u*u-3*u*u*u)/6,u*u*u/6]
  let out=Array(width).fill(0)
  for(let i=0;i<4;i++)for(let a=0;a<width;a++)out[a]+=w[i]*rows[k+i][a]
  return out
 }
 const n=input.length-1
 return x=>{
  let l=0,h=n
  for(let i=0;i<26;i++){
   const mid=(l+h)*.5,j=Math.min(n-1,Math.floor(mid))
   if(evalAt(j,mid-j,1)[0]<x)l=mid;else h=mid
  }
  const v=(l+h)*.5,k=Math.min(n-1,Math.floor(v));return evalAt(k,v-k,rows[0].length).slice(1)
 }
}
