import fs from 'node:fs/promises';

const res = await fetch('https://ipd.nat.gov.tw/ipas/certification/OIA/news');
const html = await res.text();
console.log('Length:', html.length);
console.log('First 1500 chars:\n', html.slice(0, 1500));
const scripts = [...html.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)].map(m => m[1]);
console.log('Scripts:', scripts);
