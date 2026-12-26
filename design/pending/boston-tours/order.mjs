import fs from 'fs'; import {TOURS} from './tours3d.mjs';
const L=TOURS['boston-harbor'],W='/Users/edgargilchrist/tools/AudioChart/.claude/worktrees/boston-218568/www/data/rivers/';
for(const [f,S] of [['boston-harbor',L.sights],['boston-charles',L.courses['boston-charles'].sights]]){const C=JSON.parse(fs.readFileSync(W+f+'.json')).pts,n=(a)=>{let b=0,d=1e9;C.forEach((p,i)=>{const q=Math.hypot((p[0]-a[0])*82300,(p[1]-a[1])*111132);if(q<d){d=q;b=i}});return b*40};
 let l=0;for(const [s,q] of S.map(q=>[n(q[4]||[q[1],q[2]]),q]).sort((a,b)=>a[0]-b[0])){console.log(f.slice(7),s,`+${((s-l)/27).toFixed(0)}s`,`${(`On the left, ${q[0]}, ${q[3]}.`.length/14).toFixed(0)}s to say`,q[0]);l=s}}
