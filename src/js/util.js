"use strict";
/* Gloamlings v1.2: save codes, daily streak and errand, day/night spawns */
/* ============ utilities ============ */
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const uid=()=>Math.random().toString(36).slice(2,8);
function hex2rgb(h){h=h.replace('#','');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16))}
function shade(h,a){const f=a<0?v=>Math.round(v*(1+a)):v=>Math.round(v+(255-v)*a);return '#'+hex2rgb(h).map(f).map(v=>clamp(v,0,255).toString(16).padStart(2,'0')).join('')}
