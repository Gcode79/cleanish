'use strict';

/** Exact set of files that make up the deployed static bundle. Repo tooling/docs are excluded. */
const DEPLOYABLES = [
  'index.html',
  'thanks.html',
  '_headers',
  'robots.txt',
  'sitemap.xml',
  'favicon.ico',
  'favicon-32.png',
  'favicon-192.png',
  'apple-touch-icon.png',
  'assets/site.js',
  'assets/bodega-meeting-motif.svg',
  'assets/pack.pdf',
  'assets/ray.png',
  'assets/sal.png',
  'assets/t.png',
  'assets/sample1.png',
  'assets/sample2.png',
  'assets/sample3.png',
  'assets/ray.webp',
  'assets/sal.webp',
  'assets/t.webp',
  'assets/sample1.webp',
  'assets/sample2.webp',
  'assets/sample3.webp'
];

module.exports = { DEPLOYABLES };
