// Rebuild the geometric covers and result emblems with node tools/quiz-posters.mjs.
import { copyFile } from 'node:fs/promises';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as icons from 'lucide-react';
import sharp from 'sharp';
import { encore } from '../lib/personality/encore.mjs';

const palettes = [
  ['#24339C','#F75632','#FFCC55'], ['#ED612F','#222A45','#FFDA95'],
  ['#216961','#FCC553','#FF8165'], ['#782457','#FF926D','#F2BFFD'],
  ['#4A327D','#A7E694','#FF83B1'], ['#142E51','#61D0D9','#EE604A'],
  ['#BA2F43','#FFC940','#502760'], ['#2643B5','#FF97AB','#F7D240'],
];
function poster(name, i, cover) {
  const [ink, accent, light] = palettes[i % palettes.length];
  const paper = '#FFF4D9';
  const w = cover ? 960 : 600;
  const icon = renderToStaticMarkup(createElement(icons[name], { size: 252, color: ink, strokeWidth: 1.65 }));
  const repeat = (n, fn) => Array.from({length:n}, (_,j) => fn(j)).join('');
  const motifs = [
    repeat(18,j=>'<path transform="rotate('+j*20+')" d="M0 0L-57 -590H57Z" fill="'+accent+'"/>'),
    repeat(10,j=>'<circle r="'+(213+32*j)+'" fill="none" stroke="'+(j%2?accent:light)+'" stroke-width="14"/>'),
    repeat(7,j=>'<rect x="-650" y="'+(j*92-300)+'" width="1300" height="46" transform="rotate(-28)" fill="'+(j%3?accent:light)+'"/>'),
    repeat(12,j=>'<rect x="-720" y="'+(j*86-530)+'" width="1440" height="46" fill="'+accent+'" transform="rotate('+(j*4-18)+')"/>'),
  ];
  const star = '<path d="M0 -54Q4 -4 48 0Q4 4 0 54Q-4 4 -48 0Q-4 -4 0 -54" fill="'+paper+'"/>';
  return Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="600">'
    +'<rect width="100%" height="100%" fill="'+ink+'"/><g transform="translate('+w/2+' 300)">'
    +motifs[i%4]+'<circle cx="8" cy="12" r="205" fill="'+ink+'"/><circle r="202" fill="'+light+'" stroke="'+ink+'" stroke-width="7"/>'
    +'<circle r="176" fill="'+paper+'" stroke="'+ink+'" stroke-width="5"/>'
    +'<g transform="rotate('+(i%2?9:-9)+') translate(-126 -126)">'+icon+'</g>'
    +'<g transform="translate(-214 -166)">'+star+'</g><g transform="translate(200 176) scale(.8)">'+star+'</g>'
    +'</g></svg>');
}

await copyFile('node_modules/lucide-react/LICENSE', 'public/test-covers/lucide-license.txt');
let i = 0;
for (const test of encore) {
  await sharp(poster(test.icon, i++, true)).webp({quality:90}).toFile('public/test-covers/'+test.slug+'.webp');
  if (test.portraits) continue;
  for (const [key,,,,,icon] of test.outcomes) {
    await sharp(poster(icon, i++, false)).webp({quality:88}).toFile('public/test-results/'+test.slug+'-'+key+'.webp');
  }
}
