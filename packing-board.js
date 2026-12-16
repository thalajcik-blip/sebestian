// One square represents one unit of weight. No book may straddle the divider.
export const items=[
 ['Rodinná bible',2,2,'bible'],
 ['Křtinská pobožnost',1,2,'chapel'],
 ['Dědictví maličkých',2,1,'tree'],
 ['Poutnický zpěvník',1,2,'song'],
 ['Obrázky svatých',1,1,'saint'],
 ['Chléb na cestu',1,1,'bread']
]
export function size(i,turn){
 const [,w,h]=items[i]
 return turn?[h,w]:[w,h]
}
export function cells(i,{x,y,turn}){
 const [w,h]=size(i,turn)
 const result=[]
 for(let a=0;a<w;a++)for(let b=0;b<h;b++)result.push([x+a,y+b])
 return result
}
export function fits(board,i,p){
 const [w,h]=size(i,p.turn)
 if(p.x<0||p.y<0||p.x+w>4||p.y+h>4||p.x%2+w>2)return false
 return board.every((q,j)=>{
  if(!q||i===j)return true
  const [a,b]=size(j,q.turn)
  return p.x+w<=q.x||q.x+a<=p.x||p.y+h<=q.y||q.y+b<=p.y
 })
}
export function balance(board){
 return board.reduce((n,p,i)=>n+(p?(p.x<2?-1:1)*items[i][1]*items[i][2]:0),0)
}
// Keep as many placements as possible. Try removing one item before two, etc.
export function helpStep(board,turns){
 const placed=board.flatMap((p,i)=>p?[i]:[])
 function solve(plan){
  const i=plan.indexOf(null)
  if(i<0)return !balance(plan)
  const [,w,h]=items[i]
  for(const turn of w===h?[false]:[turns[i],!turns[i]]){
   for(let y=3;y>=0;y--)for(let x=0;x<4;x++){
    const p={x,y,turn}
    if(!fits(plan,i,p))continue
    plan[i]=p
    const weight=plan.reduce((n,q,j)=>n+(q&&(q.x<2)===(x<2)?items[j][1]*items[j][2]:0),0)
    if(weight<=6&&solve(plan))return true
    plan[i]=null
   }
  }
  return false
 }
 for(let count=0;count<=placed.length;count++){
  for(let mask=0;mask<1<<placed.length;mask++){
   const remove=placed.filter((_,k)=>mask&(1<<k))
   if(remove.length!==count)continue
   const plan=board.slice()
   for(const i of remove)plan[i]=null
   if(!solve(plan))continue
   for(const i of remove){
    if(fits(board,i,plan[i]))return [i,plan[i]]
   }
   if(remove.length)return [remove[0],null]
   const i=board.indexOf(null)
   if(i>=0)return [i,plan[i]]
   return null
  }
 }
}
