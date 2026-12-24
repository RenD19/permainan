/* node bersama/percakapan/uji-naskah.js : kedua bahasa punya pertarungan dan jumlah giliran yang sama, dan tiap giliran cukup pendek. */
'use strict';
const ID = require('./naskah.js'), EN = require('./naskah-en.js'), MAKS_KATA = 15, salah = [];
const kata = t => t.split(/\s+/).filter(k => /[\p{L}\d]/u.test(k)).length;
for (const id of new Set([...Object.keys(ID), ...Object.keys(EN)])) for (const saat of ['sebelum', 'sesudah']) {
  const a = ID[id]?.[saat], b = EN[id]?.[saat]; if (!a || !b || a.length !== b.length) { salah.push(`${id}.${saat}: jumlah giliran berbeda`); continue; }
  a.forEach(([, teks], i) => { for (const [bahasa, t] of [['id', teks], ['en', b[i]]]) if (kata(t) > MAKS_KATA) salah.push(`${id}.${saat}[${i}] ${bahasa}: ${kata(t)} kata`); });
}
console.log(salah.length ? salah.join('\n') : `Naskah cocok: ${Object.keys(ID).length} pertarungan, dua bahasa.`); process.exitCode = salah.length ? 1 : 0;
