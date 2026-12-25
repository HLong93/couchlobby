// Seats are zero-based internally. Only the scorecard leaves the game.
export function scoreMole(votes:number[],mole:number){
 const n=votes.length
 if(n<3||!Number.isInteger(mole)||mole<0||mole>=n||votes.some((v,i)=>!Number.isInteger(v)||v<0||v>=n||v===i))throw new Error('invalid_ballot')
 const counts=Array<number>(n).fill(0)
 for(const vote of votes) counts[vote]++
 const caught=counts.every((c,i)=>i===mole||c<counts[mole])
 const points=counts.map((_,i)=>Number((i!==mole)===caught))
 return {counts,points,caught,mole}
}
export function practice(n:number){
 const votes=Array.from({length:n},(_,i)=>i===n-1?0:n-1)
 return {votes,...scoreMole(votes,n-1)}
}
export function deal(n:number,words:string[]){
 const random=new Uint32Array(2)
 crypto.getRandomValues(random)
 return {mole:random[0]%n,word:words[random[1]%words.length]}
}
