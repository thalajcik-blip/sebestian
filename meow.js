// A voiced glide with a nasal onset and shifting vowel resonances.
export function meowSamples(rate){
 const data=new Float32Array(Math.ceil(.79*rate))
 let phase=0
 const ease=(x,a,b)=>{
  const u=Math.min(1,Math.max(0,(x-a)/(b-a)))
  return u*u*(3-2*u)
 }
 for(let i=0;i<data.length;i++){
  const t=i/rate,open=ease(t,.06,.24),round=ease(t,.34,.73)
  const hz=424+224*ease(t,.01,.23)-98*ease(t,.23,.55)-204*ease(t,.49,.79)+7*Math.sin(47*t)
  phase+=2*Math.PI*hz/rate
  const vowel=open*(1-round)
  const a=560+405*vowel,b=2340-930*round
  let value=0
  for(let k=1;k<=8;k++){
   const f=k*hz
   const gain=(k===1?.59:.04)+open*(.65*Math.exp(-(((f-a)/370)**2))+.56*Math.exp(-(((f-b)/470)**2)))
   value+=gain*Math.sin(k*phase+.21*k*k)
  }
  data[i]=Math.tanh(value*.96)*ease(t,0,.065)*(1-ease(t,.48,.79))*(.36+.54*open+.05*Math.sin(39*t))
 }
 return data
}
