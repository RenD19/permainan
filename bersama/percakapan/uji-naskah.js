/* node bersama/percakapan/uji-naskah.js : kedua bahasa punya pertarungan dan jumlah giliran yang sama, dan tiap giliran cukup pendek. */
'use strict';
const ID = require('./naskah.js'), EN = require('./naskah-en.js'), MAKS_KATA = 15, salah = [];
/* Bentuk tanda satu giliran: ada yang dicari atau tidak, dan variabel mana saja. Kedua bahasa harus menandai hal yang sama. */
const tanda = t => (t.includes('*') ? '*' : '-') + (t.match(/_[a-z]_/g) || []).join('');
const kata = t => t.split(/\s+/).filter(k => /[\p{L}\d]/u.test(k)).length;
for (const id of new Set([...Object.keys(ID), ...Object.keys(EN)])) for (const saat of ['sebelum', 'sesudah']) {
  const a = ID[id]?.[saat], b = EN[id]?.[saat]; if (!a || !b || a.length !== b.length) { salah.push(`${id}.${saat}: jumlah giliran berbeda`); continue; }
  a.forEach(([, teks], i) => { if (tanda(teks) !== tanda(b[i])) salah.push(`${id}.${saat}[${i}]: tanda berbeda, ${tanda(teks)} dan ${tanda(b[i])}`); for (const t of [teks, b[i]]) if (/[*_]/.test(t.replace(/_[a-z]_/g, '').replace(/\*[^*]+\*/, '')) || /(^|[^\p{L}_’])[bcx]([^\p{L}_]|$)/u.test(t)) salah.push(`${id}.${saat}[${i}]: lebih dari satu tanda, tanda tidak ditutup, atau variabel tanpa _ _`); });
  a.forEach(([, teks], i) => { for (const [bahasa, t] of [['id', teks], ['en', b[i]]]) if (kata(t) > MAKS_KATA) salah.push(`${id}.${saat}[${i}] ${bahasa}: ${kata(t)} kata`); });
}
console.log(salah.length ? salah.join('\n') : `Naskah cocok: ${Object.keys(ID).length} pertarungan, dua bahasa.`); process.exitCode = salah.length ? 1 : 0;
