// The buttons in the top right corner share one column on a desktop. Their
// order comes from journey.css, and whatever is missing or hidden leaves no
// gap. Touch layouts keep each button in its own place.
const stack=document.createElement('div')
stack.id='hudStack'

export function dock(...items){
 if(document.documentElement.classList.contains('touch'))return false
 if(!stack.isConnected){
  document.body.append(stack)
  stack.append(...document.querySelectorAll('#muted,#houseKeys'))
 }
 stack.append(...items)
 return true
}
