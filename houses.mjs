// Facade coordinates run left to right as seen from outside.
export const paintedHouse={x:9,z:-10,side:-1,length:15,style:'painted',gate:-2.57,door:.04,windows:[1.96,3.84]}
export const homes=[
 {x:-3,z:6,side:1,length:12,style:'kubinek',gate:-3.56,door:2.86,windows:[-1.14,.62,4.51]},
 {x:5,z:7,side:-1,length:9,style:'yard',gate:-2.81,door:-.61,windows:[1.18,3.04]},
 {x:9,z:-10,side:-1,length:15,style:'school',door:.04,windows:[-4.76,-3.28,-1.8,1.8,3.28,4.76,6.24]}
]
export function facade(h,box){
 const {x,z,side,length,style,gate,door,windows,end}=h
 const school=style==='school'
 const birth=style==='kubinek',folk=style==='painted'
 const lime=birth?'fff2db':folk?'fffefa':'fff7df'
 const base=school?'cb9373':birth?'bda58e':folk?'396ba9':'788a8f'
 const block=(u,y,v,w,height,d,m=0,c=lime,solid=false)=>{
  if(end)box(x+side*u,y,z+side*v,w,height,d,m,c,0,solid)
  else box(x+side*v,y,z-side*u,d,height,w,m,c,0,solid)
 }
 const span=(a,b,bottom,top,v=-.135,d=.27,c=lime)=>{
  if(b-a>.001&&top>bottom)block((a+b)/2,(bottom+top)/2,v,b-a,top-bottom,d,0,c)
 }
 const plinth=(a,b)=>{
  span(a,b,0,.49,.005,.04,base)
  if(!birth)return
  const colors=['b46847','b76c4c','b26241','a75a3e','c47b59']
  for(let j=0;j<6;j++){
   for(let i=0;i<=(b-a)/.285+1;i++){
    const left=a+(i-j%2*.5)*.285
    const l=Math.max(a,left),r=Math.min(b,left+.285)
    if(r-l>.012)block((l+r)/2,.041+j*.081,.032,r-l-.006,.075,.026,0,colors[(i*3+j*j+i*j)%5])
   }
  }
 }
 const openings=windows.map(u=>({u,w:birth?.94:.89,lo:.965,hi:2.39,type:'window'}))
 openings.push({u:door,w:birth?1.18:1.04,lo:0,hi:2.39,type:'door'})
 if(gate!=null)openings.push({u:gate,w:birth?2.36:folk?2.86:2.37,lo:0,hi:folk?2.71:2.56,type:'gate'})
 let edge=-length/2,foot=edge
 for(const {u,w,lo,hi,type} of openings.sort((a,b)=>a.u-b.u)){
  const a=u-w/2,b=u+w/2
  span(edge,a,0,end?3.2:3.3)
  span(a,b,hi,end?3.2:3.3)
  span(a,b,0,lo)
  edge=b
  if(school){
   if(type==='window'){
    for(const s of [-1,1])block(u+s*(w/2+.044),(lo+hi)/2,.028,.088,hi-lo,.077,0,'eedbbd')
    block(u,hi+.043,.028,w+.176,.086,.077,0,'eedbbd')
   }else{
    plinth(foot,a);foot=b
    for(const s of [-1,1]){
     block(u+s*.84,1.43,.052,.23,2.86,.13)
     block(u+s*.84,.245,.07,.25,.49,.14,0,base)
     block(u+s*.56,1.19,.015,.092,2.38,.14,1,'966443')
    }
    block(u,2.44,.023,1.34,.145,.16,1,'996d4a')
    block(u,1.2,-.18,w,2.4,.08,1,'35251c')
    for(let i=0;i<7;i++)block(u+(i-3)*w/7,1.32,-.091,w/7-.007,2.13,.089,1,['c58955','b87b4e','ce9563'][i%3])
    for(const y of [.64,2.04])block(u-.085,y,-.021,.76,.096,.06,1,'a76b43')
    block(u+.36,1.12,-.022,.069,.235,.05,1,'332a20')
    block(u+.305,1.16,.031,.18,.031,.06,1,'544737')
    for(let j=0;j<2;j++)block(u,.064+j*.128,.16+(1-j)*.147,1.65-j*.14,.128,.59+(1-j)*.294,0,'b3a38c',true)
    continue
   }
  }
  if(type==='window'){
   block(u,(lo+hi)/2,-.164,w-.102,hi-lo-.1,.02,0,end?'557779':'243238')
   block(u,lo-.035,.008,w+.22,.084,.354,0,folk?'426c97':'bda78d')
   block(u,lo-.098,.016,w+.11,.045,.147,0,'dfc8a9')
   continue
  }
  plinth(foot,a);foot=b
  block(u,hi/2,-.241,w,hi,.052,1,'32251d')
  if(type==='gate'){
   const n=birth?16:20
   for(let i=0;i<n;i++){
    const t=(i+.5)/n-.5
    const H=hi-.045-(folk?.115*(t*2)**2:0)
    block(u+t*w,H/2+.014,-.161,w/n-.007,H-.028,.09,1,['cd926b','c18660','ac714d','d99d72'][i*7%4])
   }
   block(u,hi/2,-.099,.062,hi-.07,.051,1,'7b4e33')
   for(const s of [-1,1])for(const y of [.34,hi-.45]){
    block(u+s*(w/2-.155),y,-.095,.31,.043,.028,1,'393028')
    block(u+s*(w/2-.04),y,-.092,.046,.128,.05,1,'302a24')
   }
   block(u-.09,1.08,-.095,.109,.213,.04,1,'312924')
   block(u-.148,1.105,-.051,.174,.028,.065,1,'211d19')
   block(u,.022,-.076,w,.044,.33,0,'91816e')
  }else{
   const steps=birth?3:2,y0=steps*.128
   const color=birth?'ffedd0':'b57a50'
   for(const s of [-1,1]){
    const center=u+s*w/4
    block(center,(hi+y0)/2,-.156,w/2-.01,hi-y0-.036,.098,birth?0:1,color)
    for(const [y,height] of [[y0+.39,.51],[y0+1.29,.94]]){
     block(center,y,-.092,w/2-.145,height,.036,birth?0:1,birth?'dbc9ad':'573620')
     block(center,y,-.069,w/2-.191,height-.052,.021,birth?0:1,color)
    }
   }
   block(u,y0+1,-.068,.034,1.99,.07,1,birth?'dbccac':'603b22')
   block(u-.069,y0+.95,-.041,.065,.185,.053,1,'32271b')
   block(u-.125,y0+.99,.003,.142,.03,.046,1,'342618')
   for(let j=0;j<steps;j++)block(u,.064+j*.128,.16+(steps-j-1)*.147,1.42-j*.08,.128,.59+(steps-j-1)*.294,0,'b3a38c',true)
   if(folk){
    for(const s of [-1,1]){
     block(u+s*.66,1.24,.144,.28,2.48,.31)
     block(u+s*.66,.24,.15,.29,.48,.32,0,base)
     block(u+s*.66,1.86,.165,.33,.06,.36)
    }
    block(u,2.486,.144,1.61,.224,.31)
   }
  }
 }
 span(edge,length/2,0,end?3.2:3.3)
 plinth(foot,length/2)
 if(birth)block(0,2.445,.012,length,.029,.035,0,'eddcc3')
}
