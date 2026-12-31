#!/usr/bin/env node
'use strict';

const sharp = require('sharp');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const jobs = [
  ['assets/ray.png', 720, 720],
  ['assets/sal.png', 480, 480],
  ['assets/t.png', 480, 480],
  ['assets/sample1.png', 540, 960],
  ['assets/sample2.png', 540, 960],
  ['assets/sample3.png', 540, 960]
];

Promise.all(jobs.map(async ([src, width, height]) => {
  const out = path.join(root, src.replace(/\.png$/, '.webp'));
  const info = await sharp(path.join(root, src))
    .resize(width, height, { fit: 'cover', withoutEnlargement: true })
    .webp({ quality: 82, effort: 6 })
    .toFile(out);
  console.log(`${src.replace(/\.png$/, '.webp')} ${info.width}x${info.height} ${info.size} bytes`);
})).catch(err => { console.error(err); process.exit(1); });
