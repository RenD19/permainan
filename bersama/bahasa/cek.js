/* Mencari teks Indonesia yang belum ada di kamus Inggris, tanpa membuka browser.
     npm install acorn acorn-walk   (sekali, boleh di folder lain dengan NODE_PATH)
     node bersama/bahasa/cek.js     (dari akar repo; keluar dengan kode 1 bila ada yang terlewat)
   Semua teks di kode dibaca, tiap ${...} diganti angka atau pilihan teksnya, lalu dicoba diterjemahkan.
   Yang dilaporkan hanya sisa teks yang memuat kata Indonesia. Sambungan kalimat saat dimainkan tetap perlu dicoba di browser (Bahasa.belum). */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), acorn = require('acorn'), walk = require('acorn-walk');
const AKAR = path.join(__dirname, '../..'), baca = f => fs.readFileSync(path.join(AKAR, f), 'utf8');
const HALAMAN = ['index.html', 'duel-pertama/index.html', 'duel-werewolf/index.html', 'duel-gunung/index.html', 'duel-kawah/index.html', 'multiplayer-werewolf/co-op.html', 'multiplayer-werewolf/time-attack.html', 'multiplayer-werewolf/lomba.html', 'puzzle-parabola/index.html', 'puzzle-musuh/index.html', 'jejak-parabola/index.html'];
const INDONESIA = /\b(yang|dan|di|ke|dari|untuk|dengan|tidak|belum|sudah|kamu|kakimu|itu|ini|ia|nya|lalu|supaya|jadi|bukan|adalah|pilih|persamaan|puncak|akar|titik|lompat\w*|lompatan\w*|mendarat|raja|bola|musuh|nyawa|serang\w*|tebas\w*|hindar\w*|tangkis|tepat|salah|benar|hitung\w*|waktu|soal|latihan|fase|kali|lagi|sekarang|hanya|padahal|setinggi|selesai|mulai|lanjut\w*|tahap|petunjuk|sasaran|pijakan\w*|lintasan\w*|pemain|satuan|lengkung\w*|sumbu|siap|coba|kena|menang|kalah|jatuh|kiri|kanan|kalian|pecahan|tumbang|rintangan|suku|dulu|terlalu|semua|dua|tiga|lebih|makin|crystalnya|nenek|gelombang|tutup|buka|masuk|pakai|cari|isi|baca|lawan|bukit|lembah)\b|\w{4,}(nya|mu|kan)\b/i;

function kamusHalaman(nama) {
  const kosong = class {}; for (const n of ['innerHTML', 'textContent', 'title', 'placeholder', 'data']) Object.defineProperty(kosong.prototype, n, { configurable: true, get() {}, set() {} });
  for (const n of ['append', 'prepend', 'replaceChildren', 'setAttribute', 'fillText', 'strokeText', 'measureText']) kosong.prototype[n] = () => {};
  const w = { location: { search: '?bahasa=en' }, URLSearchParams, Element: kosong, Node: kosong, HTMLElement: kosong, HTMLInputElement: kosong, CharacterData: kosong, CanvasRenderingContext2D: kosong, MutationObserver: class { observe() {} disconnect() {} } };
  w.document = { currentScript: { src: 'bahasa.js', dataset: { kamus: nama.join(' ') } }, documentElement: {}, write() {}, addEventListener() {} }; w.window = w; vm.createContext(w);
  vm.runInContext(baca('bersama/bahasa/bahasa.js'), w); for (const n of nama) vm.runInContext(baca(`bersama/bahasa/kamus-${n}.js`), w);
  return w.Bahasa;
}
/* Semua bentuk sebuah teks: cabang a ? 'x' : 'y' dicoba dua-duanya, isi lain menjadi angka. */
function bentuk(n) {
  if (n.type === 'Literal') return [String(n.value)];
  if (n.type === 'ConditionalExpression') return [...bentuk(n.consequent), ...bentuk(n.alternate)].slice(0, 6);
  if (n.type === 'LogicalExpression') return bentuk(n.right);
  if (n.type === 'BinaryExpression' && n.operator === '+') return kali(bentuk(n.left), bentuk(n.right));
  if (n.type === 'TemplateLiteral') return n.quasis.reduce((L, q, i) => { const M = L.map(s => s + q.value.cooked); return n.expressions[i] ? kali(M, bentuk(n.expressions[i])) : M; }, ['']);
  return ['7'];
}
const kali = (A, B) => A.flatMap(a => B.map(b => a + b)).slice(0, 48);

let jumlah = 0;
for (const f of HALAMAN) {
  const html = baca(f), tag = /bahasa\.js" data-kamus="([^"]+)"/.exec(html); if (!tag) { console.log(`\n## ${f}: bahasa.js belum dipasang`); jumlah++; continue; }
  const B = kamusHalaman(tag[1].split(' ')), dasar = (/<base href="([^"]+)"/.exec(html) || [])[1] || '', kode = [], sisa = new Map();
  const polos = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/g, (_, a, isi) => {
    const src = (/src="([^"]+)"/.exec(a) || [])[1]; if (!src) kode.push([f, isi]); else if (!/bersama\/(bahasa|percakapan)\//.test(src)) { const p = path.join(path.dirname(f), dasar, src); kode.push([p, baca(p)]); } return ''; });
  const coba = (s, asal) => { if (/^[\s.#:a-z0-9-]*\{|^\S+$/.test(s) && !/^[A-Z][a-z]{3,}[!.]?$/.test(s)) return; B.belum.clear(); B.t(s); for (const b of B.belum) if (INDONESIA.test(b)) sisa.set(b, asal); };
  for (const m of polos.matchAll(/>([^<>]+)</g)) coba(m[1].trim(), f);
  for (const m of polos.matchAll(/(?:aria-label|title|placeholder|alt)="([^"]+)"/g)) coba(m[1], f);
  for (const [asal, isi] of kode) walk.fullAncestor(acorn.parse(isi, { ecmaVersion: 'latest' }), (n, _, L) => {
    const bapak = L[L.length - 2]; if (n.type !== 'TemplateLiteral' && !(n.type === 'Literal' && typeof n.value === 'string') && !(n.type === 'BinaryExpression' && n.operator === '+')) return;
    if (L.slice(0, -1).some(p => p.type === 'TemplateLiteral' || p.type === 'BinaryExpression' || p.type === 'NewExpression' && p.callee.name === 'Error' && asal !== 'jejak-parabola/index.html') || bapak.type === 'MemberExpression' || bapak.type === 'Property' && bapak.key === n) return;
    for (const s of bentuk(n)) coba(s.replace(/([.!?”])7(?=$| )/g, '$1').replace(/^7 (?=[A-Z])/, ''), asal);
  });
  if (sisa.size) { console.log(`\n## ${f}`); for (const [s, asal] of sisa) console.log(`${asal}: ${s}`); jumlah += sisa.size; }
}
console.log(jumlah ? `\n${jumlah} teks belum diterjemahkan.` : 'Semua teks sudah ada di kamus.'); process.exit(jumlah ? 1 : 0);
