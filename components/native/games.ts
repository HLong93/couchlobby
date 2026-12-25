const limits=[[1, 4, 8, 8], [1, 4, 8, 8], [1, 4, 8, 8], [1, 4, 8, 8], [2, 3, 8, 5], [2, 3, 8, 5], [2, 3, 8, 5], [3, 4, 8, 8], [3, 4, 8, 8], [3, 4, 8, 8], [4, 3, 8, 5], [4, 3, 8, 5], [4, 3, 8, 5], [5, 2, 8, 5], [5, 2, 8, 5], [5, 2, 8, 5], [5, 2, 8, 5], [5, 2, 8, 5], [5, 2, 8, 5], [6, 4, 8, 10], [6, 4, 8, 10], [6, 4, 8, 10], [7, 2, 6, 10], [7, 2, 6, 10], [8, 1, 2, 10], [9, 1, 1, 5], [9, 1, 1, 5], [9, 1, 1, 5], [10, 3, 8, 5]]
export const games=limits.map(([family,min,max,minutes],id)=>({family,min,max,minutes,id}))
export function matching(n:number,time:number,shared:boolean){if(!Number.isInteger(n)||!Number.isInteger(time))return []
 const standard=n===4&&time===10&&shared
 return games.filter(g=>g.min<=n&&g.max>=n&&g.minutes<=time&&(shared||n>=2)).sort((a,b)=>standard&&(!a.id||!b.id)?a.id-b.id:b.minutes-a.minutes||a.id-b.id)}
