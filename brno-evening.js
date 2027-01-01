// The last picture of chapter IV: a summer evening on the road to Borkov. It is the
// same place as in chapter V, built by borkov-yard.js with the middle of the
// gate at the origin, so the square has to be hidden before it is shown.
// Somebody sings alone behind the window of the herdsman's cottage.
import * as T from 'three'
import {borkov,height,seen} from './borkov-yard.js'
import {road,roadside} from './borkov-ground.js'
import {at} from './pastouska.js'
import {parts} from './borkov-light.js'
import {motes} from './brno-details.js'
import {dice} from './landscapes.js'

// grove(places,root) plants the trees of the square's kind, pears by the road.
export function eveningRoad(scene,grove){
 const root=new T.Group();root.name='evening';root.visible=false;scene.add(root)
 grove([...roadside,[...at.pear,4.6]],root)
 let leaves=null;root.traverse(o=>{if(o.material?.name==='foliage')leaves??=o.material})
 const country=borkov(root,leaves);country.season('leto')
 // Still light outside, so the candle behind the window is only a faint one.
 country.home.pane.material.color.setRGB(.66,.42,.22)
 // Insects above the grass by the gate.
 const swarm=[],seed=dice(351)
 for(let i=0;i<40;i++){const x=seed()*9-4.5,z=seed()*5-1.5;swarm.push(x,height(x,z)+.44+seed()*1.34,z)}
 const drift=motes(root,swarm,0xffedb5,.019)
 // He comes along the road, listens at its bend by the fence and then goes on
 // to the gate, where he stops before the wicket.
 const halt=-7.4,way=new T.CatmullRomCurve3([[halt,road(halt)+.12],[-5,road(-5)+.1],[-2.6,road(-2.6)-.1],[-.75,2.35],[-.05,1.35],[0,.72]].map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal')
 return {root,seen,light:parts.vecer,halt,road:x=>[x,0,road(x)+.12],
  // From 0 by the fence to 1 at the gate.
  way(f){const p=way.getPointAt(Math.min(1,f));return [p.x,0,p.z]},
  update(dt,t){country.update(dt,t);drift(t,.73,.32)}}
}
