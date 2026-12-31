#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { DEPLOYABLES } = require('./deployables');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');

fs.rmSync(dist, { recursive: true, force: true });
for (const rel of DEPLOYABLES) {
  const src = path.join(root, rel);
  const dest = path.join(dist, rel);
  if (!fs.existsSync(src)) throw new Error(`Missing deployable file: ${rel}`);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}
console.log(`Staged ${DEPLOYABLES.length} files in dist/ (no compilation; upload dist/ to Cloudflare Pages).`);
