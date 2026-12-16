// Gilt stamps on the four leather bindings, a devotional print and a scored loaf.
const stamps={
 bible:'<path d="M43 13h14l-2 22 17-2v13l-17-2 2 38H43l2-38-17 2V33l17 2Z" fill="currentColor"/><path d="M50 5 88 46 50 94 12 46Z" stroke-dasharray="1 3"/>',
 chapel:'<path d="M19 80h62M25 79V44h50v35M19 44l31-21 31 21ZM50 23V5M42 13h16M41 79V61q9-15 18 0v18" stroke-width="4"/><circle cx="50" cy="36" r="3"/>',
 tree:'<path d="M50 80V34m0 28L28 40m22 13 20-20M39 82q11-5 22 0" stroke-width="5"/><path d="M29 64C7 67 5 36 22 34Q22 15 38 20Q49 0 62 20Q84 16 79 36C98 44 87 71 67 64" stroke-width="4"/><circle cx="32" cy="31" r="4" fill="currentColor"/><circle cx="68" cy="49" r="4" fill="currentColor"/>',
 song:'<path fill="currentColor" d="M31 25 79 12v54c0 12-24 19-25 6-1-8 9-14 20-12V31L36 42v34c0 13-25 17-25 6q0-12 20-13Z"/>',
 saint:'<circle cx="50" cy="37" r="27"/><path d="M16 91Q19 13 50 16Q81 13 84 91M32 89l23-26 13 27" fill="#9e462b"/><path d="M36 40q0-22 14-21 14 0 14 21l-4 12q-10 14-20 0Z" fill="#ffe5ab"/><path d="M41 39h5m8 0h5m-13 9q5 3 9 0" stroke="#57311c"/>'
}
export function art(id){
 if(id==='bread')return `<svg viewBox="0 0 100 100"><defs>
 <radialGradient id="crust" cx=".45" cy=".28" r=".72"><stop stop-color="#f8c46f"/><stop offset=".56" stop-color="#ce7829"/><stop offset=".88" stop-color="#913e13"/><stop offset="1" stop-color="#5a230e"/></radialGradient></defs>
 <g transform="rotate(-18 50 50)"><path d="M6 48C12 8 88 7 95 48Q103 85 51 86T6 48" fill="url(#crust)"/>
 ${[20,40,60].map(x=>`<path d="M${x} 30q23 10 21 32Q${x+4} 51 ${x} 30" fill="#893e18" stroke="#f3c383" stroke-width="2"/>`).join('')}
 ${Array.from({length:75},(_,i)=>`<circle cx="${50+Math.cos(i*7)*i*.52}" cy="${50+Math.sin(i*7)*i*.38}" r=".85" fill="#ffe1a2" opacity=".5"/>`).join('')}</g></svg>`
 return `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2">${stamps[id]}</svg>`
}
