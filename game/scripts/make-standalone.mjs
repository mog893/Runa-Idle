// Gera o HTML standalone autossuficiente (um arquivo só): build do Vite com
// CSS/JS inline e o atlas embutido UMA vez como data URI. Zero referências
// externas — abre direto no celular/PC sem servidor.
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
execSync('npm run build', { cwd: root, stdio: 'inherit' });

const dist = path.join(root, 'dist');
let html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const assets = fs.readdirSync(path.join(dist, 'assets'));
const jsFile = assets.find(f => f.endsWith('.js'));
const cssFile = assets.find(f => f.endsWith('.css'));
let js = fs.readFileSync(path.join(dist, 'assets', jsFile), 'utf8');
let css = fs.readFileSync(path.join(dist, 'assets', cssFile), 'utf8');
const atlasJson = fs.readFileSync(path.join(root, 'public/assets/atlas.json'), 'utf8');
const atlasB64 = fs.readFileSync(path.join(root, 'public/assets/atlas.png')).toString('base64');

// remove referências relativas (o boot usa os valores injetados)
css = css.replace(/url\(assets\/atlas\.png\)/g, 'none');
js = js.replaceAll('assets/atlas.png', 'data:,').replaceAll('assets/atlas.json', 'data:,');

html = html.replace(/<link[^>]*rel="stylesheet"[^>]*>/, () => `<style>${css}</style>`);
html = html.replace(/<script[^>]*src="[^"]*"[^>]*><\/script>/, () =>
  `<script>window.__ATLAS_JSON__=${atlasJson};window.__ATLAS_DATA_URI__="data:image/png;base64,${atlasB64}";</script>` +
  `<script type="module">${js.replaceAll('</script', '<\\/script')}</script>`);

const out = path.join(root, '..', 'runa-idle-jogar-offline.html');
fs.writeFileSync(out, html);
const ext = (html.match(/https?:\/\/|src="assets|href="assets|url\(assets/g) || []).length;
console.log(`standalone: ${out} (${(html.length / 1024).toFixed(0)} KB, refs externas: ${ext}, data URIs: ${(html.match(/data:image\/png/g) || []).length})`);
