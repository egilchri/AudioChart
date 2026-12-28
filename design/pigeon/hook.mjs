// (three.js for the app's own modules, outside a browser: what bay3d.html's import map does)
import { pathToFileURL } from 'url'; import fs from 'fs'; import path from 'path';
const W = path.resolve(import.meta.dirname, '../../www'), map = JSON.parse(fs.readFileSync(W + '/bay3d.html', 'utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
export async function resolve(s, c, n) { if (map[s]?.startsWith('.')) return { url: pathToFileURL(path.join(W, map[s])).href, shortCircuit: true, format: 'module' }; if (s.startsWith('.')) return { url: new URL(s, c.parentURL).href, shortCircuit: true, format: 'module' }; return n(s, c); }
export async function load(u, c, n) { return u.startsWith(pathToFileURL(W).href) ? { format: 'module', source: fs.readFileSync(new URL(u)), shortCircuit: true } : n(u, c); }
