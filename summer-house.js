// The Kubínek parlour and the empty classroom of chapter II. Both are the sets
// of chapter I, high above the village and visible only while in use.
import * as T from 'three'
import {roomSet,roomCamera,roomFloor} from './spring-room.js'
import {classroom} from './spring-school.js?three'

export const floor=50,classFloor=90
// Light from outside, see lighting in summer.js. No tavern lamps in here.
const daytime=[.6,.6,0xfff2d8,0],evening=[.33,.46,0xffb26a,0]

export function house({play,scene,wood,allowed}){
 const {pos,cam,player,spots,close}=play
 const room=roomSet(scene,wood),follow=roomCamera(pos,cam)
 const school=new T.Group()
 school.position.y=classFloor;school.visible=false;scene.add(school)
 const set=classroom(school,null,wood,room.getObjectByName('Hurricane lantern'))
 set.pupilsGroup.visible=false
 const panes=[],lit=new T.Color(0xffffff),low=new T.Color(0xffb27a)
 room.traverse(o=>{if(o.isMesh&&o.material.userData.outside)panes.push(o.material)})
 let inside=false,late=false
 function change(){
  inside=!inside
  room.visible=room.userData.shadow.visible=inside
  if(inside){play.land(0,1.52,Math.PI);pos.y=floor}
  else play.land(-1.24,3.14,2*Math.PI)
  player.root.position.copy(pos)
 }
 spots.push(
  {inside:true,near:()=>close(0,2.85,1.14),prompt:()=>'Vyjít na dvůr',act:change},
  {near:()=>allowed()&&close(-2.86,3.14,1.86),prompt:()=>'Vstoupit do světnice',act:change}
 )
 return {room,school,passable:roomFloor,
  dusk(on){late=on;for(const m of panes)m.color.copy(on?low:lit)},
  camera(yaw,pitch,view){
   room.userData.shadow.position.set(pos.x,.006,pos.z)
   follow(yaw,pitch,view)
  },
  get light(){return inside?late?evening:daytime:undefined},
  get inside(){return inside}}
}
export const schoolLight=daytime
