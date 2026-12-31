#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DEPLOYABLES } = require('./deployables');

const root = path.resolve(__dirname, '..');
const manifestPath = path.join(root, 'release-manifest.json');

function computeManifest() {
  const files = {};
  for (const rel of DEPLOYABLES) {
    const abs = path.join(root, rel);
    if (!fs.existsSync(abs)) throw new Error(`Missing deployable file: ${rel}`);
    const data = fs.readFileSync(abs);
    files[rel] = { bytes: data.length, sha256: crypto.createHash('sha256').update(data).digest('hex') };
  }
  return { version: require('../package.json').version, generatedAt: '2026-12-31', files };
}

if (require.main === module) {
  const current = computeManifest();
  if (process.argv.includes('--check')) {
    if (!fs.existsSync(manifestPath)) {
      console.error('release-manifest.json is missing — run npm run manifest');
      process.exit(1);
    }
    const recorded = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const diffs = DEPLOYABLES.filter(rel =>
      !recorded.files[rel] || recorded.files[rel].sha256 !== current.files[rel].sha256
    );
    const extra = Object.keys(recorded.files || {}).filter(rel => !DEPLOYABLES.includes(rel));
    if (diffs.length || extra.length) {
      console.error('Manifest mismatch. Changed:', diffs.join(', ') || '(none)', 'Extra:', extra.join(', ') || '(none)');
      process.exit(1);
    }
    console.log(`Manifest OK (${DEPLOYABLES.length} files)`);
  } else {
    fs.writeFileSync(manifestPath, JSON.stringify(current, null, 2) + '\n');
    console.log(`Wrote release-manifest.json (${DEPLOYABLES.length} files)`);
  }
}

module.exports = { computeManifest };
