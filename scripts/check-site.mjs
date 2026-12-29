import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
assert.equal((html.match(/<h1[ >]/g)||[]).length,1,'One main heading');
assert.match(html,/<html lang="en">/);
assert.match(html,/<meta name="description" content="[^"]+">/);
assert.match(html,/<link rel="canonical" href="https:\/\/open-agenthub.github.io\/">/);
assert.doesNotMatch(html,/\{\{|<x-dc|support\.js/,'Homepage must render without the old JS runtime');
const schema=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
assert.equal(schema.name,'Open AgentHub');
const ids=new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
for(const [,url] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
  if(url.startsWith('#'))assert.ok(ids.has(url.slice(1)),`Missing anchor ${url}`);
  else if(!/^[a-z]+:/i.test(url))assert.ok(fs.existsSync(path.resolve(root,url.replace(/^\//,''))),`Missing file ${url}`);
}
for(const [,url] of fs.readFileSync(path.join(root,'sitemap.xml'),'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)){
  const p=new URL(url).pathname;
  const local=path.join(root,p.endsWith('/')?`${p}index.html`:`${p}.html`);
  assert.ok(fs.existsSync(local),`Missing sitemap page ${url}`);
}
const png=fs.readFileSync(path.join(root,'social-card.png'));
assert.equal(png.readUInt32BE(16),1200);assert.equal(png.readUInt32BE(20),630);
// The font and script licences ask for their notice with every copy; a new file needs an entry.
const notices=['fonts','third-party'].map(name=>fs.readFileSync(path.join(root,`licenses/${name}.txt`),'utf8')).join('\n');
for(const dir of ['fonts','docs/assets'])for(const file of fs.readdirSync(path.join(root,dir)).filter(f=>f.endsWith('.woff2'))){
  const family=file.match(/^(funnel-display|funnel-sans|jetbrains-mono|space-grotesk|inter)-/)?.[1];
  assert.ok(family&&notices.includes(`${dir}/${family}`),`No licence notice for ${dir}/${file}`);
}
for(const file of fs.readdirSync(path.join(root,'vendor')))assert.ok(notices.includes(`vendor/${file}:`),`No licence notice for vendor/${file}`);
console.log('PASS: metadata, JSON-LD, headings, local links, anchors, sitemap destinations, licence notices and 1200×630 social card');
