// The rules of feeding the seven pigeons, without any drawing. Two bold ones
// run for every crumb, four plain ones reach only what falls close to them and
// the shy white one waits until nobody pushes. All seven should get something.
const {hypot,atan2,min,max,PI,sin,cos,exp}=Math
const kinds={
 bold:{needs:1,speed:1.25,delay:.15,sees:9,eats:1.5},
 plain:{needs:2,speed:.8,delay:.35,sees:.75,eats:.9},
 shy:{needs:2,speed:.6,delay:.85,sees:.7,eats:1.1}
}
export const reach=1.45
const away=(a,b)=>hypot(a.x-b.x,a.z-b.z)

// centre is the middle of the flock, free(x,z) tells where a bird may stand.
export function feast(centre,free=()=>true,random=Math.random){
 const [cx,cz]=centre,crumbs=[],birds=[]
 const add=(kind,angle,r)=>{const x=cx+r*sin(angle),z=cz+r*cos(angle);birds.push({kind,...kinds[kind],x,z,home:{x,z},yaw:angle+PI,had:0,fed:false,busy:0,seen:0,food:null,goal:null,pace:0,eating:0,sit:0,ready:false})}
 // The angle 0 points to the camera, he stands on the left at -PI/2.
 add('bold',-1.5,.35);add('bold',1.2,.3)
 add('plain',-.62,1);add('plain',1.6,1.05);add('plain',-2.35,.98);add('plain',2.75,1.05)
 add('shy',.42,1.32)
 const shy=birds[6],bold=birds.slice(0,2)
 // What happened since the last look: stolen, fed, shied.
 let news=[],loiter=0,mark=null,lost=0
 const hungry=()=>birds.filter(b=>!b.fed)
 // A place inside the ring where a crumb may fall.
 function aim(x,z){
  const d=hypot(x-cx,z-cz),f=d>reach?reach/d:1,p={x:cx+(x-cx)*f,z:cz+(z-cz)*f}
  for(let i=0;i<8&&!free(p.x,p.z);i++){p.x+=(cx-p.x)*.2;p.z+=(cz-p.z)*.2}
  return p
 }
 function toss(x,z){const c={...aim(x,z),t:0,age:0,gone:false};crumbs.push(c);return c}
 // The bold ones hang around somebody who has not eaten yet.
 function watch(){
  const rest=hungry().filter(b=>b.kind!=='bold');mark=rest.length?rest[min(rest.length-1,rest.length*random()|0)]:null
  bold.forEach((b,i)=>{const o=mark??{x:cx,z:cz},f=mark?.42:0,s=i?.24:-.24;b.home={x:cx+(o.x-cx)*f-(o.z-cz)*s,z:cz+(o.z-cz)*f+(o.x-cx)*s}})
 }
 watch()
 function walk(b,to,speed,dt){
  const dx=to.x-b.x,dz=to.z-b.z,d=hypot(dx,dz);if(d<.012){b.pace=0;return true}
  const s=min(d,speed*dt),x=b.x+dx/d*s,z=b.z+dz/d*s
  if(free(x,z)){b.x=x;b.z=z}
  b.pace=speed;turn(b,atan2(dx,dz),dt*10);return d-s<.012
 }
 function turn(b,to,f){const d=((to-b.yaw+PI)%(2*PI)+2*PI)%(2*PI)-PI;b.yaw+=d*(1-exp(-f))}
 function update(dt){
  news=[]
  // Whoever keeps losing the shy one's crumb gets a little more time.
  // The bold ones grow full and slow, so nobody can be left out for ever.
  const mercy=1+min(1.4,max(0,lost-2)*.35)
  if((loiter+=dt)>3.4){loiter=0;watch()}
  for(const c of crumbs){c.t=min(1,c.t+dt/.5);if(c.t>=1)c.age+=dt}
  for(const b of birds){
   b.pace=0;b.eating=max(0,b.eating-dt)
   b.sit+=((b.fed&&b.kind!=='bold'&&!b.eating?1:0)-b.sit)*(1-exp(-3*dt))*(b.kind==='bold'&&lost>=6?0:1)
   if(!b.ready)continue
   if((b.busy-=dt)>0)continue
   if(b.fed&&b.kind!=='bold')continue
   // After too many stolen crumbs they have had enough and sit down far from her.
   if(b.kind==='bold'&&lost>=6){b.food=null;b.sit+=((walk(b,{x:cx-.95+.1*bold.indexOf(b),z:cz+(b===bold[0]?.55:-.5)},.6,dt)?1:0)-b.sit)*(1-exp(-3*dt));continue}
   if(b.food?.gone){b.food=null;b.seen=0;if(b.kind==='bold'){b.busy=.7;continue}}
   const crowd=b.kind==='shy'?bold.reduce((best,o)=>away(o,b)<away(best,b)?o:best):null
   // She steps back from a bold one and returns when he is gone.
   if(crowd&&away(crowd,b)<.48){b.food=null;b.seen=0;const d=away(crowd,b)||1,p={x:b.x+(b.x-crowd.x)/d*.3,z:b.z+(b.z-crowd.z)/d*.3};if(hypot(p.x-cx,p.z-cz)<reach+.3)walk(b,p,.7,dt);continue}
   if(!b.food){
    let best=null
    for(const c of crumbs)if(c.t>=1&&!c.gone&&away(c,b)<b.sees&&!(crowd&&bold.some(o=>away(o,c)<.5))&&(!best||away(c,b)<away(best,b)))best=c
    if(best){b.food=best;b.seen=0}
   }
   if(b.food){
    if((b.seen+=dt)<b.delay){turn(b,atan2(b.food.x-b.x,b.food.z-b.z),dt*9);continue}
    // The beak is ahead of the feet.
    const c=b.food,d=away(c,b)
    if(d>.15)walk(b,c,b.speed/(b.kind==='bold'?mercy:1),dt)
    else{
     c.gone=true;b.food=null;b.seen=0;b.eating=b.eats;b.busy=b.eats*(b.kind==='bold'?mercy:1);turn(b,atan2(c.x-b.x,c.z-b.z),2)
     b.had++;if(!b.fed){b.fed=b.had>=b.needs;news.push({[b.fed?'fed':'bite']:b});if(b===mark){loiter=0;watch()}}
     if(b.kind==='bold'){const o=hungry().filter(o=>o.kind!=='bold'&&away(o,c)<.7);if(o.length){news.push({stolen:o[0]});if(o.includes(shy))lost++;else lost+=.34}}
    }
   }else if(away(b,b.home)>.04)walk(b,b.home,b.kind==='bold'?.5:.35,dt)
  }
  // Nobody stands inside another bird.
  for(const a of birds)for(const b of birds)if(a!==b&&a.ready&&b.ready){const d=away(a,b);if(d<.2&&d>0&&(!a.fed||a.kind==='bold')){const k=(.2-d)*min(1,8*dt),x=a.x+(a.x-b.x)/d*k,z=a.z+(a.z-b.z)/d*k;if(free(x,z)){a.x=x;a.z=z}}}
  for(let i=crumbs.length-1;i>=0;i--)if(crumbs[i].gone)crumbs.splice(i,1)
  return news
 }
 return {birds,crumbs,shy,bold,update,toss,aim,hungry,get done(){return birds.every(b=>b.fed)},get lost(){return lost},get sated(){return lost>=6},get full(){return birds.reduce((n,b)=>n+min(1,b.had/b.needs),0)}}
}
