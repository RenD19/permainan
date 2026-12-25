"""Memanggang semua gambar adegan cerita ke satu atlas: bersama/adegan/atlas.webp + atlas.js.
   python3 panggang.py <repo>     (butuh Pillow)
   Tiap baris DAFTAR = nama: (berkas, jumlah kolom, kolom, ubahan). Gambar dipotong pas, jadi jangkarnya = tengah bawah."""
import sys, os, json, colorsys
from PIL import Image
R = sys.argv[1]; K, P, W, G = (os.path.join(R, d, 'sprite') for d in ('duel-kawah', 'duel-pertama', 'duel-werewolf', 'duel-gunung'))

def petakan(im, f):
    im = im.copy(); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            if px[x, y][3]: px[x, y] = f(x, y, px[x, y])
    return im
def padam(im):   # crystal ungu di tongkat shaman menjadi batu kelabu, percikannya hilang
    def f(x, y, p):
        h, s, v = colorsys.rgb_to_hsv(*[c / 255 for c in p[:3]])
        if x < 32 and y < 34 and .68 < h < .88 and s > .25 and v > .25:
            if y < 5 or x < 5 or x > 26: return (0, 0, 0, 0)
            a = int(60 + 70 * v); return (a, a, a + 8, 255)
        return p
    return petakan(im, f)
def tanpa_crossbow(im):   # raja mengulurkan tangan: hanya bulu kepalan yang tersisa di ujung lengan
    def f(x, y, p):
        r, g, b, _ = p; terang = max(r, g, b)
        if x > 172 or (x >= 148 and (y < 44 or y > 72)): return (0, 0, 0, 0)
        if x >= 148 and r > b * 1.45 and terang > 60: return (0, 0, 0, 0) if x < 158 or y > 68 else (58, 48, 58, 255)
        return p
    return petakan(im, f)
def teman(im):   # teman seregu Ren: syal hijau, rambut cokelat, baju biru
    def f(x, y, p):
        h, s, v = colorsys.rgb_to_hsv(*[c / 255 for c in p[:3]])
        if (h < .03 or h > .93) and s > .55: h, s = .42, s * .75
        elif s < .38 and v < .5: h, s, v = (.07, .55, min(1, v * 1.7 + .05)) if y < 34 else (.6, .5, min(1, v * 1.45 + .05))
        return tuple(int(c * 255) for c in colorsys.hsv_to_rgb(h, s, v)) + (p[3],)
    return petakan(im, f)

def kecilkan(im):   # gambar Ren mengulurkan tangan aslinya 16% lebih besar daripada Ren berdiri
    k = .86; im = im.convert('RGBa').resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).convert('RGBA'); im.putalpha(im.getchannel('A').point(lambda a: 255 if a > 127 else 0)); return im

def gear(isi):   # gear di belakang pendekar, berisi 0-3 crystal: ungu kiri, biru kanan, putih puncak (letak sama dengan bersama/gear/gear.js)
    def f(_):
        B = os.path.join(R, 'bersama', 'gear'); g, k = (Image.open(os.path.join(B, n + '.png')).convert('RGBA') for n in ('gear', 'crystal')); im = Image.new('RGBA', (48, 64))
        sel = lambda i: g.crop((i * 48, 0, i * 48 + 48, 48)); im.alpha_composite(sel(1 if isi else 0), (0, 16))
        for i, (x, y) in enumerate([(10, 36), (38, 36), (24, 9)][:isi]): im.alpha_composite(k.crop((i * 16, 0, i * 16 + 16, 24)), (x - 8, y - 23 + 16))
        im.alpha_composite(sel(7 if isi else 6), (0, 16)); return im
    return f
def bersih(im, tepi=(26, 16, 20, 255)):   # sisa magenta di garis tepi menjadi warna garis tepi
    return petakan(im, lambda x, y, p: tepi if min(p[0], p[2]) - p[1] > 24 and max(p[:3]) < 130 else p)

L_ = os.path.join(R, 'lobby', 'gambar'); A = os.path.join(R, 'bersama', 'adegan', 'sprite')   # A: gambar yang dibuat khusus untuk adegan
DAFTAR = {
  **{n: (A, b, 1, 0, bersih) for n, b in {'renJalan0': 'ren-jalan-1', 'renJalan1': 'ren-jalan-2', 'renBuku': 'ren-buku', 'nenekKaget': 'nenek-kaget', 'nenekSambut': 'nenek-sambut', 'peluk': 'peluk'}.items()},
  'gerbang': (A, 'gerbang-raja', 1, 0, lambda im: bersih(im, (28, 26, 82, 255))), 'jeruji': (A, 'jeruji', 1, 0, lambda im: bersih(im, (28, 26, 82, 255))), 'aula': (A, 'aula-raja', 1, 0),
  'dindingKiri': (A, 'dinding-kiri', 1, 0, bersih), 'dindingKanan': (A, 'dinding-kanan', 1, 0, bersih), 'u_lava': (A, 'lava', 1, 0),
  'rajaTunjuk': (A, 'raja-tunjuk', 1, 0, bersih), 'rajaHormat': (A, 'raja-hormat', 1, 0, bersih),
  **{f'gear{i}': (P, 'diam', 1, 0, gear(i)) for i in range(4)}, **{f'jalan{i}': (A, f'pendekar-jalan-{i + 1}', 1, 0, bersih) for i in range(4)}, 'melompat': (A, 'pendekar-lompat', 1, 0, bersih), 'menunggang': (A, 'pendekar-tunggang', 1, 0, bersih),
  'batang': (P, 'hutan-batang'), 'lentera': (P, 'hutan-lentera'), 'gapura': (G, 'gapura-batu'), 'menara': (G, 'menara-batu'), 'tembok': (W, 'lair-tembok-rendah'), 'puing': (W, 'lair-puing'), 'pilarRebah': (W, 'lair-pilar-rebah'),
  'pijakanApi': (K, 'pijakan-M'), 'pijakanApiS': (K, 'pijakan-S'), 'pijakanL': (G, 'platform-L-a'),
  'u_ruin': (L_, 'level-2-mendatar'), 'u_salju': (L_, 'level-3-mendatar'), 'u_api': (L_, 'level-4-mendatar'),
  'ren': (K, 'ksatria'), 'renUlur': (K, 'ksatria-api-1', 1, 0, kecilkan), 'naga': (K, 'naga'),
  'murid': (K, 'manusia-ajar'), 'muridLutut': (K, 'manusia-lutut'), 'muridUlur': (K, 'manusia-terima'),
  'nenek': (W, 'nenek-diam', 1, 0), 'nenekTunjuk': (W, 'nenek-pemurnian', 4, 1), 'nenekTanpa': (W, 'nenek-pemurnian', 4, 2), 'nenekUlur': (W, 'nenek-pemurnian', 4, 3),
  'duduk0': (P, 'halaman-nenek-duduk', 6, 0), 'duduk1': (P, 'halaman-nenek-duduk', 6, 1), 'duduk2': (P, 'halaman-nenek-duduk', 6, 2), 'dudukSenang': (P, 'halaman-nenek-duduk', 6, 4),
  'pendekar': (P, 'pendekar-santai', 4, 0), 'pendekarBatu': (K, 'pendekar-batu'), 'pendekarTahan': (K, 'pendekar-tahan'), 'pendekarLihat': (K, 'pendekar-lihat'), 'lompat': (P, 'lompat', 14, 3),
  'teman': (P, 'pendekar-santai', 4, 0, teman), 'temanLompat': (K, 'pendekar-tahan', 1, 0, teman), 'temanLuka': (P, 'pendekar-item', 4, 0, teman),
  **{f'shaman{i}': (P, 'shaman-siaga', 12, i * 3) for i in range(4)}, 'shamanPadam': (P, 'shaman-siaga', 12, 0, padam),
  'goblin0': (P, 'goblin-siaga', 4, 0), 'goblin1': (P, 'goblin-siaga', 4, 2), 'archer0': (P, 'archer-siaga', 4, 0), 'archer1': (P, 'archer-siaga', 4, 2),
  'trapper': (P, 'hutan-trapper', 8, 6), 'trapperLoncat': (P, 'hutan-trapper', 8, 7),
  'raja': (W, 'raja-crossbow', 21, 0), 'rajaUlur': (W, 'raja-crossbow', 21, 0, tanpa_crossbow), 'crossbow': (W, 'crossbow-murni', 3, 0),
  'serigala': (W, 'dire-wolf', 12, 0), 'serigalaDuduk': (W, 'dire-wolf', 12, 3), 'penjaga': (W, 'moon-guard', 8, 0), 'penjaga1': (W, 'moon-guard', 8, 6),
  'griffin': (G, 'griffin', 16, 0), 'griffinKaget': (G, 'griffin', 16, 1), **{f'griffinT{i}': (G, 'griffin', 16, 2 + i) for i in range(3)},
  'hawk0': (G, 'hawk', 12, 0), 'hawk1': (G, 'hawk', 12, 1), **{f'wyvern{i}': (G, 'wyvern', 15, 2 + i) for i in range(3)},
  'tongkatPadam': (G, 'tongkat', 3, 0), 'tongkat': (G, 'tongkat', 3, 1), 'vertex': (G, 'kristal', 2, 1), 'root': (G, 'kristal', 2, 0), 'curve': (P, 'crystal-l1', 2, 0),
  'batu': (K, 'origin-stone'), 'rumah': (P, 'halaman-rumah', 2, 0), 'rumahTerang': (P, 'halaman-rumah', 2, 1), 'pagar': (P, 'halaman-pagar'), 'boneka': (P, 'halaman-boneka', 2, 0),
  'gubuk': (P, 'hutan-gubuk'), 'totem': (P, 'hutan-totem'), 'obor0': (P, 'hutan-obor', 5, 1), 'obor1': (P, 'hutan-obor', 5, 3), 'pangkal': (P, 'hutan-pangkal'), 'tajuk': (P, 'hutan-tajuk'),
  'takhta': (W, 'lair-takhta'), 'jendela': (W, 'lair-dinding-jendela'), 'pilar': (W, 'lair-pilar'), 'pilarPatah': (W, 'lair-pilar-patah'), 'panji': (W, 'lair-panji'), 'bulan': (W, 'lair-bulan'), 'bulanMerah': (W, 'lair-bulan-merah'),
  'api0': (W, 'lair-wadah-api', 5, 1), 'api1': (W, 'lair-wadah-api', 5, 3), 'awanMalam': (W, 'lair-awan-3'),
  'tebingL': (G, 'tebing-L'), 'tebingM': (G, 'tebing-M'), 'tebingS': (G, 'tebing-S'), 'awan1': (G, 'awan-1'), 'awan3': (G, 'awan-3'), 'apung1': (G, 'apung-1'), 'apung2': (G, 'apung-2'), 'apung3': (G, 'apung-3'),
  'pijakanM': (G, 'platform-M-a'), 'pinus': (G, 'pinus'), 'pecahan': (G, 'pecahan-1'), 'pecahan3': (G, 'pecahan-3'), 'gunungApi': (K, 'menu-gunung'),
  # ubin latar: tidak dipotong pas
  'u_halamanLangit': (P, 'halaman-langit'), 'u_halamanHutan': (P, 'halaman-level-1-mendatar'), 'u_halamanRumput': (P, 'halaman-rumput'),
  'u_hutanJauh': (P, 'hutan-jauh'), 'u_hutanTanah': (P, 'hutan-tanah'), 'u_lairLangit': (W, 'lair-langit'), 'u_lairJauh': (W, 'lair-jauh'), 'u_lairLantai': (W, 'lair-lantai'),
  'u_langit': (G, 'langit'), 'u_jauh': (G, 'jauh'), 'u_lantai': (G, 'lantai'),
}
gbr = {}
for nama, (folder, berkas, n, k, *ubah) in ((a, (*b, 1, 0) if len(b) == 2 else b) for a, b in DAFTAR.items()):
    im = Image.open(os.path.join(folder, berkas + '.png')).convert('RGBA'); w = im.width // n; im = im.crop((k * w, 0, k * w + w, im.height))
    if not nama.startswith('u_'): im = im.crop(im.getbbox())
    if ubah: im = ubah[0](im); im = im.crop(im.getbbox())
    gbr[nama] = im
L = 1024; x = y = tinggi = 0; letak = {}
for nama in sorted(gbr, key=lambda a: -gbr[a].height):
    w, h = gbr[nama].size
    if x + w > L: x, y, tinggi = 0, y + tinggi + 1, 0
    letak[nama] = [x, y, w, h]; x += w + 1; tinggi = max(tinggi, h)
atlas = Image.new('RGBA', (L, y + tinggi))
for nama, (x, y, *_) in letak.items(): atlas.paste(gbr[nama], (x, y))
D = os.path.join(R, 'bersama', 'adegan'); atlas.save(os.path.join(D, 'atlas.webp'), lossless=True, quality=100, method=6)
with open(os.path.join(D, 'atlas.js'), 'w') as f:
    f.write("/* Dibuat oleh panggang.py, jangan diubah dengan tangan. nama: [x, y, lebar, tinggi] di atlas.webp */\n'use strict';\nconst ATLAS_ADEGAN = {\n" + ''.join(f"  {n}: {json.dumps(v)},\n" for n, v in sorted(letak.items())) + '};\n')
print(atlas.size, os.path.getsize(os.path.join(D, 'atlas.webp')) // 1024, 'KB', len(gbr))
