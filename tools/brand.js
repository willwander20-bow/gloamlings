#!/usr/bin/env node
// Draws the app icon (icon-192.png, icon-512.png) and the link preview picture (preview.jpg) from the game's own art.
// Run it by hand after changing either; the files it writes are committed. Needs Playwright, so CI does not run it.
//   node tools/brand.js            write all three into the repo root
//   node tools/brand.js <dir> [id] write them somewhere else, optionally with another species on the icon
'use strict';
const path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), OUT = path.resolve(process.argv[2] || ROOT), WHO = process.argv[3] || 'sprig';
const TAGLINE = 'Hatch one. Look after it. See how far you both get.';

// Runs in the game's own page, so draw(), scenery() and the fonts are the real ones.
function iconPage(who) {
  const star = (x, y, r, o) => `<path d="M${x},${y - r}L${x + r * .26},${y - r * .26}L${x + r},${y}L${x + r * .26},${y + r * .26}L${x},${y + r}L${x - r * .26},${y + r * .26}L${x - r},${y}L${x - r * .26},${y - r * .26}Z" fill="#fff" opacity="${o}"/>`;
  // Launchers crop icons to a circle or a rounded square: the face and the lantern light stay inside the middle 80%.
  document.body.innerHTML = `<div id="brand" style="position:fixed;inset:0;z-index:999;overflow:hidden;background:#12262f">
    <svg viewBox="0 0 512 512" style="position:absolute;inset:0;width:100%;height:100%"><defs>
      <linearGradient id="bs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16213f"/><stop offset=".62" stop-color="#2f4a78"/><stop offset="1" stop-color="#3f6d86"/></linearGradient>
      <radialGradient id="bg"><stop offset="0" stop-color="#ffd977" stop-opacity=".85"/><stop offset=".35" stop-color="#f0b43a" stop-opacity=".34"/><stop offset="1" stop-color="#f0b43a" stop-opacity="0"/></radialGradient></defs>
      <rect width="512" height="512" fill="url(#bs)"/>${star(118, 122, 13, .8)}${star(206, 66, 8, .6)}${star(70, 214, 8, .5)}${star(452, 236, 8, .5)}
      <circle cx="378" cy="118" r="112" fill="url(#bg)"/><circle cx="378" cy="118" r="33" fill="#f6c04a"/><circle cx="369" cy="109" r="11" fill="#fff3c4"/>
      <path d="M0,452Q130,404 270,430T512,420V512H0Z" fill="#12302f"/></svg>
    <div style="position:absolute;left:-9%;top:-3%;width:118%">${draw(who, 'ok')}</div></div>`;
}
function previewPage(line) {
  const cast = [['hushling', 235, 325, 290], ['capling', 975, 325, 290], ['drip', 415, 340, 300], ['sprig', 800, 340, 300], ['gloamlet', 608, 257, 390]];
  document.body.innerHTML = `<div id="brand" style="position:fixed;inset:0;z-index:999;overflow:hidden;background:#12262f">
    <div style="position:absolute;left:0;right:0;top:0;height:900px">${scenery('reed', { phase: 'night', bare: 1 })}</div>
    <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,18,32,.62),rgba(10,18,32,.4) 42%,rgba(10,18,32,0) 70%)"></div>
    <svg viewBox="0 0 1200 630" style="position:absolute;inset:0"><path d="M0,560Q420,505 760,535T1200,575V630H0Z" fill="#122e3a"/></svg>
    ${cast.map(([k, x, y, w]) => `<div style="position:absolute;left:${x - w / 2}px;top:${y}px;width:${w}px">${draw(k, k === 'gloamlet' ? 'happy' : 'ok')}</div>`).join('')}
    <div style="position:absolute;left:0;right:0;text-align:center;top:48px;color:#fff;font-family:var(--f-display);font-weight:800;font-size:112px;letter-spacing:-.03em;line-height:1">Gloamlings</div>
    <div style="position:absolute;left:0;right:0;text-align:center;top:180px;color:#ffe3a0;font-family:var(--f-body);font-weight:600;font-size:33px;line-height:1.3">${line}</div></div>`;
}

(async () => {
  const b = await chromium.launch();
  const shot = async (size, file, fn, arg, opt = {}) => {
    const p = await b.newPage({ viewport: size, reducedMotion: 'reduce' });
    await p.goto('file://' + path.join(ROOT, 'index.html'));
    await p.evaluate(fn, arg);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(400);
    await p.screenshot({ path: path.join(OUT, file), ...opt });
    await p.close();
  };
  for (const n of [192, 512]) await shot({ width: n, height: n }, `icon-${n}.png`, iconPage, WHO);
  await shot({ width: 1200, height: 630 }, 'preview.jpg', previewPage, TAGLINE, { type: 'jpeg', quality: 86 });
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
