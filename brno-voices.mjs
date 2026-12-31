// Makes the singers of Brno out of one recorded refrain. Usage:
//   node brno-voices.mjs recording.mp3 [name ...]
// Without names it writes all of them, chapter-four-sing-<name>.mp3, also over
// those who have a recording of their own voice by now. Such a recording, the
// first one converted to another voice, comes out of tune and is led back with
//   node brno-voices.mjs recording.mp3 anezka=own.mp3
// A voice converted from one of the finished files starts .1 s sooner, so both
// it and chapter-four-sing-sebestian.mp3 as the recording get that silence first.
// Its delay is measured, octave lifts the children above the men. The others
// are resung from the periods of the first voice: size is the throat, up the
// octave, late, sway and shake keep them from singing as one. The times of the
// syllables are in phrases of brno-song.js, a new recording needs them again.
import {spawnSync} from 'node:child_process'
const SR=44100,S=t=>Math.round(t*SR),{sin,PI,floor,round,min,max,abs}=Math
function load(f,af='highpass=f=60'){const r=spawnSync('ffmpeg',['-v','error','-i',f,'-ac','1','-ar',SR,'-af',af,'-f','f32le','-'],{maxBuffer:1e9}).stdout;return Float64Array.from(new Float32Array(r.buffer.slice(r.byteOffset,r.byteOffset+r.length)))}
// Verunka sings only in chapter V.
const book={verunka:'chapter-five-'}
const rms=x=>{let s=0,n=0;for(const v of x)if(abs(v)>.004){s+=v*v;n++}return Math.sqrt(s/n)}
function save(n,x,target=-19){const g=10**(target/20)/rms(x),p=.8,k=.5;x=x.map(v=>{v*=g;const m=abs(v);return m>k?Math.sign(v)*(k+(p-k)*Math.tanh((m-k)/(p-k))):v})
 for(let i=0;i<S(.02);i++)x[i]*=i/S(.02);for(let i=0;i<S(.15);i++)x[x.length-1-i]*=i/S(.15)
 spawnSync('ffmpeg',['-v','error','-y','-f','f32le','-ar',SR,'-ac','1','-i','-','-c:a','libmp3lame','-b:a','64k','-map_metadata','-1',(book[n]??'chapter-four-')+'sing-'+n+'.mp3'],{input:Buffer.from(Float32Array.from(x).buffer)});console.log(n,(x.length/SR).toFixed(2))}
// Fundamental period every 5 ms, 0 where there is no voice.
function track(x){const D=4,y=new Float32Array(floor(x.length/D));for(let i=0;i<y.length;i++)y[i]=(x[i*D]+x[i*D+1]+x[i*D+2]+x[i*D+3])/4
 const R=SR/D,W=300,hop=round(R*.005),out=[]
 for(let at=0;at<y.length;at+=hop){const a=max(0,min(y.length-2*W,at-W));let e=0;for(let i=0;i<W;i++)e+=y[a+i]**2;const c=[];let best=0;for(let L=36;L<142;L++){let s=0,q=0;for(let i=0;i<W;i++){s+=y[a+i]*y[a+i+L];q+=y[a+i+L]**2}c[L]=s/Math.sqrt(e*q+1e-9);best=max(best,c[L])}
  let per=0;if(best>.8&&e/W>1e-5)for(let L=37;L<141;L++)if(c[L]>best*.93&&c[L]>=c[L-1]&&c[L]>=c[L+1]){per=(L+(c[L-1]-c[L+1])/(2*(c[L-1]-2*c[L]+c[L+1])||1))*D;break}
  out.push(per)}
 for(let i=2;i<out.length-2;i++){const v=out.slice(i-2,i+3).filter(Boolean).sort((a,b)=>a-b);if(out[i]&&v.length>2&&abs(out[i]/v[v.length>>1]-1)>.06)out[i]=v[v.length>>1]}
 return s=>out[min(out.length-1,max(0,round(s/SR/.005)))]}
function marks(x,per){const m=[];let i=0;while(i<x.length){const p=per(i);if(!p){m.push([i,0]);i+=220;continue}
  // The strongest peak near the expected place.
  let b=i,v=-9;const w=m.length&&m.at(-1)[1]?.18*p:.6*p;for(let k=max(0,round(i-w));k<min(x.length,i+w);k++)if(x[k]>v){v=x[k];b=k}
  if(m.length&&b<=m.at(-1)[0])b=m.at(-1)[0]+round(p);m.push([b,p]);i=b+round(p)}return m}
function voice(x,m,{up=1,size=1,late=0,sway=.008,phase=0,shake=.12,rate=5.3}){
 const o=new Float64Array(x.length),n=new Float64Array(x.length);let t=0,j=0
 while(t<x.length){
  const sec=t/SR,s=t-S(late+sway*sin(2*PI*sec/6.7+phase));while(j<m.length-1&&abs(m[j+1][0]-s)<=abs(m[j][0]-s))j++;while(j>0&&abs(m[j-1][0]-s)<abs(m[j][0]-s))j--
  const [at,p]=m[j],P=p||220,r=p?up*2**(shake*sin(2*PI*rate*sec+phase)/12):1,z=p?size:1+(size-1)*.6
  const H=round(P/z);for(let i=-H;i<=H;i++){const q=at+i*z,k=floor(q),f=q-k,d=round(t)+i;if(k<0||k+1>=x.length||d<0||d>=o.length)continue;const w=.5+.5*Math.cos(PI*i/H);o[d]+=w*(x[k]*(1-f)+x[k+1]*f);n[d]+=w}
  t+=P/r
 }
 for(let i=0;i<o.length;i++)o[i]/=max(.6,Math.sqrt(n[i])*1.0)
 return o}
const octave={anezka:2,lojzik:2,verunka:2}
// How much later the converted voice comes, from the loudness of both.
function delayed(x,y){
 const env=v=>{const o=[],h=S(.005);for(let i=0;i+h<v.length;i+=h){let s=0;for(let k=0;k<h;k++)s+=v[i+k]**2;o.push(max(-50,10*Math.log10(s/h+1e-9)))}return o},a=env(x),b=env(y)
 let best=-9,at=0
 for(let L=-20;L<=40;L++){let n=0,p=0,q=0,pp=0,qq=0,pq=0;for(let i=0;i<a.length;i++){const u=a[i],v=b[i+L];if(v===undefined)continue;n++;p+=u;q+=v;pp+=u*u;qq+=v*v;pq+=u*v}const c=(n*pq-p*q)/Math.sqrt((n*pp-p*p)*(n*qq-q*q));if(c>best){best=c;at=L}}
 return at*.005
}
function tuned(name,file,x){
 const heard=load(file,'highpass=f=40'),delay=delayed(load(source),heard),y=heard.slice(S(.1+delay),S(7.95+delay)),up=octave[name]??1,step=S(.005),lead=track(x),D=2,z=new Float32Array(floor(y.length/D))
 for(let i=0;i<z.length;i++)z[i]=(y[i*D]+y[i*D+1])/2
 const midi=p=>69+12*Math.log2(SR/p/440),period=m=>SR/(440*2**((m-69)/12))
 const env=(v,w)=>{const o=[],W=S(w);for(let i=0;i<v.length;i+=step){let s=0,n=0;for(let k=max(0,i-W);k<min(v.length,i+W);k+=2){s+=v[k]**2;n++}o.push(Math.sqrt(s/n))}return s=>o[min(o.length-1,max(0,round(s/step)))]}
 // The period near a sample, looked for between two lags.
 function near(i,lo,hi,rise){
  const W=max(260,round(hi*1.3)),a=max(0,min(z.length-W-hi-2,round(i/D-W*.8))),c=[];let best=0
  for(let L=lo-1;L<=hi+1;L++){let s=0,q=0,e=0;for(let k=0;k<W;k++){s+=z[a+k]*z[a+k+L];q+=z[a+k+L]**2;e+=z[a+k]**2}c[L]=s/Math.sqrt(e*q+1e-9);if(L>=lo&&L<=hi)best=max(best,c[L])}
  for(let L=lo;L<=hi;L++)if(c[L]>=best*rise&&c[L]>=c[L-1]&&c[L]>=c[L+1])return [best,(L+(c[L-1]-c[L+1])/(2*(c[L-1]-2*c[L]+c[L+1])||1))*D]
  return [best,0]
 }
 // First freely, to learn how far this voice went on each tone of the tune.
 const loud=env(y,.02),far={}
 for(let i=S(.1);i<y.length-S(.1);i+=2*step){const p=lead(i);if(!p||loud(i)<.02)continue;const [clear,q]=near(i,26,460,.92);if(q&&clear>.85)(far[round(midi(p))]??=[]).push(midi(q)-midi(p))}
 const known=Object.entries(far).filter(([,v])=>v.length>4).map(([m,v])=>[+m,v.sort((a,b)=>a-b)[v.length>>1]])
 console.log(name,'delay',delay.toFixed(3),known.map(([m,d])=>m+(d<0?'':'+')+d.toFixed(1)).join(' '))
 const shift=m=>{const k=known.findIndex(([n])=>n>=m);if(k<0)return known.at(-1)[1];if(!k)return known[0][1];const [a,p]=known[k-1],[b,q]=known[k];return p+(q-p)*(m-a)/(b-a)}
 const own=[];for(let i=0;i<y.length;i+=step){const p=lead(i);if(!p||loud(i)<.006){own.push(0);continue}const g=period(midi(p)+shift(midi(p)))/D,[clear,q]=near(i,floor(g*.84),Math.ceil(g*1.19),1);own.push(clear>.55&&q?q:g*D)}
 for(let i=3;i<own.length-3;i++)if(own[i]){const v=own.slice(i-3,i+4).filter(Boolean).sort((a,b)=>a-b);own[i]=v[v.length>>1]}
 const m=marks(y,s=>own[min(own.length-1,max(0,round(s/step)))]),o=new Float64Array(y.length),n=new Float64Array(y.length);let t=0,j=0
 while(t<y.length){
  while(j<m.length-1&&abs(m[j+1][0]-t)<=abs(m[j][0]-t))j++
  const [at,p]=m[j],H=round(p||220)
  for(let i=-H;i<=H;i++){const k=at+i,d=round(t)+i;if(k<0||k>=y.length||d<0||d>=o.length)continue;const w=.5+.5*Math.cos(PI*i/H);o[d]+=w*y[k];n[d]+=w}
  t+=p&&lead(t)?lead(t)/up:p||220
 }
 for(let i=0;i<o.length;i++)o[i]/=max(.6,Math.sqrt(n[i]))
 // Quiet tones are lifted towards the first singer.
 const eo=env(o,.12),ex=env(x,.12);let g=1
 for(let i=0;i<o.length;i++){if(i%64===0)g+=(min(3,max(.6,((ex(i)+.004)/(eo(i)+.004)*.55)**.75))-g)*.03;o[i]*=g}
 return o
}
const [,,source,...only]=process.argv,x=load(source).slice(S(.1),S(7.95)),m=marks(x,track(x))
for(const one of only.filter(a=>a.includes('='))){const [n,file]=one.split('=');save(n,tuned(n,file,x))}
const wanted=n=>!only.length||only.includes(n)
if(wanted('sebestian'))save('sebestian',x)
const men={blazej:{size:.9,late:.013,phase:1,shake:.16,rate:4.7},vincek:{size:1.09,late:.007,phase:2.6,shake:.05,rate:5.6},ferda:{size:.97,late:.018,phase:4,shake:.14,rate:5.1},matous:{size:.84,late:.023,phase:5.3,shake:.08,rate:4.4},
 anezka:{up:2,size:1.22,late:.009,phase:.6,shake:.1,rate:5.7},lojzik:{up:2,size:1.34,late:.020,phase:3.3,shake:.05,rate:5.2},apolena:{up:2,size:1.12,late:.013,phase:4.6,shake:.2,rate:5}}
for(const [n,o] of Object.entries(men))if(wanted(n))save(n,voice(x,m,o))
