import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Local +Z faces the reader. Bake each rigid part into a single draw call.
function fittings(){
 const parts=[]
 function add(g,color,x,y,z,angle=0){
  if(g.index)g=g.toNonIndexed()
  g.deleteAttribute('uv')
  g.rotateZ(angle).translate(x,y,z)
  const tint=new T.Color(color),rgb=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<rgb.length;i+=3)tint.toArray(rgb,i)
  g.setAttribute('color',new T.BufferAttribute(rgb,3))
  parts.push(g)
 }
 const bar=(c,x,y,z,w,h,d,a)=>add(new T.BoxGeometry(w,h,d),c,x,y,z,a)
 const stud=(x,y,z,r=.004)=>add(new T.SphereGeometry(r,8,5),0xdab571,x,y,z)
 return {add,bar,stud,finish:()=>mergeGeometries(parts)}
}
const edge=0x343e2c,rail=0x556044,bronze=0x976434,gold=0xd2a560

// Origin at the centre of the outside face, so the ornament follows the hinge.
export function doorDetails(){
 const {add,bar,stud,finish}=fittings()
 for(const s of [-1,1]){
  bar(rail,s*.213,0,.005,.038,.616,.012)
  bar(rail,0,s*.269,.005,.39,.042,.012)
  bar(edge,s*.195,0,.005,.006,.5,.014)
  bar(edge,0,s*.248,.005,.39,.006,.014)
  bar(gold,s*.181,0,.001,.002,.47,.001)
  bar(gold,0,s*.235,.001,.364,.002,.001)
  for(const t of [-1,1]){
   bar(gold,s*.181,t*.235,.002,.012,.012,.002,Math.PI/4)
   stud(s*.213,t*.299,.011)
  }
  // Forged hinge leaves and pins.
  const y=s*.269
  bar(bronze,.185,y,.014,.112,.021,.006)
  bar(bronze,.13,y,.014,.024,.024,.006,Math.PI/4)
  add(new T.CylinderGeometry(.008,.008,.057,10),bronze,.235,y,.015)
  for(const x of [.13,.17,.212])stud(x,y,.017)
 }
 bar(bronze,-.21,0,.014,.033,.078,.007)
 for(const s of [-1,1])stud(-.21,s*.031,.018)
 add(new T.SphereGeometry(1,12,8).scale(.016,.016,.018),gold,-.21,0,.028)

 // A small painted tulip above the straps of the folded accordion.
 const petal=(x,y,w,h,angle,c)=>add(new T.CircleGeometry(1,16).scale(w,h,1),c,x,y,.0018,angle)
 bar(gold,0,.14,.001,.003,.091,.001)
 for(const s of [-1,1]){
  petal(s*.022,.136,.009,.03,-s*.85,0xb7b570)
  petal(s*.016,.181,.009,.024,-s*.55,0xd99054)
  for(let i=0;i<3;i++)petal(s*(.055+i*.015),.15+i*.007,.004,.004,0,gold)
 }
 petal(0,.189,.011,.026,0,0xe3b566)
 petal(0,.096,.006,.006,0,gold)
 return finish()
}

// Origin at the cabinet centre. The side bands wrap onto the lid and base.
export function caseDetails(){
 const {add,bar,stud,finish}=fittings()
 for(const s of [-1,1]){
  for(const z of [-.079,0,.079])bar(edge,s*.242,0,z,.002,.646,.003)
  for(const t of [-1,1]){
   bar(bronze,s*.246,t*.317,0,.006,.038,.348)
   for(const z of [-.139,.139])stud(s*.249,t*.317,z)
   bar(bronze,s*.229,t*.34,0,.041,.005,.348)
  }
  add(new RoundedBoxGeometry(.017,.112,.022,1,.003),0xb78a52,s*.072,.396,.105)
  bar(bronze,s*.072,.343,.105,.034,.007,.062)
  for(const z of [.082,.128])stud(s*.072,.347,z,.003)
 }
 add(new RoundedBoxGeometry(.162,.026,.029,1,.009),rail,0,.452,.105)
 return finish()
}
