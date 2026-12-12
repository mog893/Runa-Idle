import fs from 'fs';
const out = 'public/assets/atlas.png';
if (!fs.existsSync(out)) {
  const parts = fs.readdirSync('public/assets')
    .filter(f => f.startsWith('atlas.png.b64.part'))
    .sort();
  const b64 = parts.map(f => fs.readFileSync('public/assets/' + f, 'utf8')).join('').replace(/\s/g, '');
  fs.writeFileSync(out, Buffer.from(b64, 'base64'));
  console.log('atlas.png decodificado de', parts.length, 'partes');
}
