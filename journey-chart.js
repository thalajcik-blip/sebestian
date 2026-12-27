// Shared geography for the grain wagon and the later walk to Prague.
export const home=[748,504]
// said is heard in chapter-two-lines-sebestian.mp3 from and to these seconds.
export const towns=[
 {id:'mikulov',name:'Mikulov',clue:'Na jihu Moravy, zámek na kopci.',said:'Mikulov. Zámek bylo vidět z dálky.',heard:[28.32,31.05],at:[706,660]},
 {id:'jihlava',name:'Jihlava',clue:'Na hranici Moravy a Čech stojí kostel se dvěma různými věžemi.',said:'Jihlava. Tam už byla zima.',heard:[31.07,33.42],at:[414,412]},
 {id:'caslav',name:'Čáslav',clue:'Za řekou Sázavou hledej vysokou špičatou věž.',said:'Čáslav. Skoro týden cesty od domova.',heard:[33.45,36.52],at:[372,216]},
 {id:'kolin',name:'Kolín',clue:'U Labe stojí radnice se zdobeným průčelím.',said:'Kolín. Tak daleko jsem do té doby nebyl.',heard:[36.55,39.5],at:[268,112]}
]
const waters={
 labe:'M30 60Q90 40 120 70Q170 60 210 92Q260 118 330 78Q400 60 440 20',
 svratka:'M560 300Q610 400 660 470Q690 560 716 690',
 dyje:'M330 560Q430 640 540 620Q640 690 720 690Q790 700 846 690',
 jihlava:'M326 452Q420 474 500 492Q600 522 696 588',
 sazava:'M546 290Q440 334 370 310Q300 290 230 320Q160 340 84 312'
}
const fords=[['jihlava',612],['jihlava',462],['sazava',448],['sazava',322]].map(([river,x])=>({river,at:samples(waters[river]).reduce((a,b)=>Math.abs(b[0]-x)<Math.abs(a[0]-x)?b:a)}))
const bridge=[663,480]
const [f1,f2,f3,f4]=fords.map(f=>f.at)
export const ways=[
 [home,[782,566],[764,628],[706,660]],
 [home,[706,492],bridge,[590,448],[500,398],[414,412]],
 [[706,660],[650,622],[604,582],f1,[584,470],[500,398]],
 [[604,582],[530,556],[474,536],f2,[440,440],[414,412]],
 [[414,412],[436,372],f3,[424,262],[372,216]],
 [[414,412],[360,376],[326,350],f4,[322,258],[372,216]],
 [[372,216],[318,206],[282,164],[268,112]],
 [[372,216],[398,160],[340,130],[268,112]]
].map(smooth)
// Points along a path of M and Q commands, and a curve through given points.
function samples(d){
 const n=d.match(/-?[\d.]+/g).map(Number),out=[]
 let x=n[0],y=n[1]
 for(let i=2;i<n.length;i+=4){
  const [a,b,c,e]=n.slice(i,i+4)
  for(let k=0;k<24;k++){const t=k/24,u=1-t;out.push([u*u*x+2*u*t*a+t*t*c,u*u*y+2*u*t*b+t*t*e])}
  x=c;y=e
 }
 return [...out,[x,y]]
}
export function smooth(p){
 const out=[]
 for(let i=0;i<p.length-1;i++){
  const [a,b,c,d]=[p[Math.max(0,i-1)],p[i],p[i+1],p[Math.min(p.length-1,i+2)]]
  for(let k=0;k<12;k++){
   const t=k/12
   out.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))
  }
 }
 return [...out,p.at(-1)]
}
const river=(d,w=5)=>`<path d="${d}" class="river" style="stroke-width:${w}"/>`
function hills(list){
 return list.map(([x,y,s=1])=>`<path d="M${x-15*s} ${y}Q${x-6*s} ${y-17*s} ${x} ${y-15*s}Q${x+8*s} ${y-15*s} ${x+16*s} ${y}M${x+2*s} ${y-13*s}Q${x+3*s} ${y-6*s} ${x+8*s} ${y-2*s}" class="relief"/>`).join('')
}
const woods=list=>list.map(([x,y])=>`<path d="M${x} ${y}V${y-6}M${x-6} ${y-6}Q${x} ${y-22} ${x+6} ${y-6}Z" class="relief"/>`).join('')
export const chart=`<svg viewBox="0 0 1000 750" aria-hidden="true">
 <path d="M610 30Q560 120 600 200Q520 250 480 330Q440 370 445 440Q400 520 330 560Q300 620 240 660" class="border"/>
 ${river(waters.labe,8)}
 ${river('M40 720Q90 620 80 520Q110 420 84 320Q100 220 92 150Q110 100 122 72',6)}
 ${river('M880 40Q850 140 880 230Q900 330 860 420Q880 520 850 600Q870 680 840 740',7)}
 ${river(waters.dyje,5)}
 ${river(waters.svratka,5)}${river(waters.jihlava,5)}${river(waters.sazava,5)}
 ${hills([[500,90,1.2],[545,120],[580,80,1.3],[940,120,1.4],[965,170,1.2],[930,200],[470,480],[520,455],[380,480],[560,540],[180,640,1.4],[140,680,1.5],[230,700,1.3],[60,650,1.2],[950,450,1.3],[925,520,1.4],[960,580,1.2],[790,300],[640,330],[690,620,1.1]])}
 ${woods([[480,260],[505,275],[455,285],[250,430],[275,445],[230,455],[640,250],[665,262],[820,540],[180,240],[205,250],[600,650],[570,665],[330,390],[930,330]])}
 <text x="175" y="310" class="water">Sázava</text>
 <text x="146" y="378" class="land">Č E C H Y</text><text x="555" y="339" class="land">M O R A V A</text>
 <text x="140" y="50" class="water" transform="rotate(8 140 50)">Labe</text><text x="922" y="210" class="water" transform="rotate(80 922 210)">Morava</text><text x="460" y="652" class="water" transform="rotate(6 460 652)">Dyje</text>
 <g transform="translate(925 660)" class="rose"><path d="M0-52L9-9L52 0L9 9L0 52L-9 9L-52 0L-9-9Z"/><text y="-60" text-anchor="middle">S</text></g>
 <g class="roads">${ways.map(w=>`<path d="M${w.map(p=>p.map(v=>v.toFixed(1)).join(" ")).join("L")}"/>`).join("")}</g>
 <path class="bridge" d="M648 472l30 17M644 480l30 17"/>
</svg>`

export const places={
 blazovice:{name:'Blažovice',at:home},
 brno:{name:'Brno',at:[684,478]},
 praha:{name:'Praha',at:[100,140]},
 vyskov:{name:'Vyškov',at:[812,424]},
 ...Object.fromEntries(towns.map(t=>[t.id,t]))
}
export const picture=id=>id==='blazovice'?'journal-art/lesson-belfry.png':'journal-art/forman/'+id+'.webp'

const position=([x,y])=>'left:'+x/10+'%;top:'+y/7.5+'%'
export const landmarks=Object.entries(places).map(([id,t])=>
 `<button type="button" class="stop ${id}" style="${position(t.at)}" data-id="${id}" aria-label="${t.name}"><img alt="" src="${picture(id)}"><span>${t.name}</span></button>`).join('')
