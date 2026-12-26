import { readFileSync, writeFileSync } from 'fs';
let s = readFileSync('/Users/edgargilchrist/tools/AudioChart/.claude/worktrees/central-park-rocks/www/js/parktrees3d.js','utf8');
s = s.replace(/import \* as THREE from .*/, "import * as THREE from '/Users/edgargilchrist/tools/AudioChart/.claude/worktrees/central-park-rocks/www/js/lib/three/three.module.min.js';") + '\nfor (const k of [0,4,6]) for (let v=0;v<2;v++){ const t=Date.now(); const g=makeGeo(SHAPES[k],1201+k*37+v*911); console.log(k,v,g.index.count/3,Date.now()-t,"ms"); }';
writeFileSync('g2.mjs', s);
