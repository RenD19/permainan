/* NASKAH PERCAKAPAN BAHASA INGGRIS. Pasangan naskah.js: urutan dan jumlah giliran harus sama (periksa: node bersama/percakapan/uji-naskah.js).
   Pembicara dan wajah hanya ditulis di naskah.js. Aturannya sama: paling banyak 14 kata per giliran, dan tanda *…* serta _x_ di giliran yang sama. Jangan tulis "a" sendirian: terbaca sebagai kata sandang.
   Istilah: akar = roots, titik puncak = vertex, pijakan = foothold, bentuk umum = standard form. */
'use strict';
const NASKAH_EN = {
  archer: {
    nama: 'Goblin Archer', tempat: "Grandma Parabela's Yard",
    sebelum: [
      'Shh… that stone’s light can be seen all the way from the forest.',
      'Why are you spying on Grandma’s yard?',
      'Shaman’s orders! Whoever wakes the Origin Stone must be stopped.',
      'Stay calm, just like the straw dummy. Find *both roots*: your feet and his.',
    ],
    sesudah: [
      'Ouch! Your jump is more accurate than my arrows.',
      'Who is this Shaman?',
      'Our leader. Ever since his staff got that purple stone, nobody dares to argue.',
      'A purple stone… Go to the forest. My voice will follow through the Origin Stone.',
    ],
  },
  petarung: {
    nama: 'Goblin Fighter', tempat: 'Border Forest',
    sebelum: [
      'Halt! This road belongs to the goblins!',
      'I only want to meet the Shaman.',
      'Jump if you dare. My blade is below, and the trap is above!',
      'Go through the gap. Two roots and one point give you *the value of _a_*.',
    ],
    sesudah: [
      'You went right through the gap. That was no accident.',
      'It wasn’t. I found *the value of _a_* from the point in the gap.',
      'Then stop the Shaman. That stone has made him forget us.',
    ],
  },
  shaman: {
    nama: 'Goblin Shaman', tempat: 'Border Forest',
    sebelum: [
      'So you are the one who woke that old stone.',
      'The crystal on your staff isn’t yours!',
      'The red knight gave it to me. Now every curve obeys me!',
      'The point may be on the slope. Find *the value of _a_* the same way.',
    ],
    sesudah: [
      'My head feels light… That stone kept whispering, asking for more.',
      'Who is the red knight who gave it to you?',
      'He never told me his name. He said he hates watching things fall.',
      'Hates falling… I hope I am wrong about this.',
    ],
  },
  direwolf: {
    nama: 'Dire Wolf', tempat: 'Cliffside Ruins',
    sebelum: [
      'Awoooo!',
      'Its eyes are red, and there is a crown on its collar.',
      'It can land left of zero. Watch *the root’s sign*: −1 becomes (_x_ + 1).',
    ],
    sesudah: [
      'Hnn…',
      'The red light in its eyes is gone. You’re tired, aren’t you?',
      'That light comes from inside the castle. Follow its trail.',
    ],
  },
  moonguard: {
    nama: 'Moon Guard', tempat: 'Cliffside Ruins',
    sebelum: [
      'Halt. The King is ill and will see no guests.',
      'Let me help him.',
      'The last guest said that too, then left that cursed crossbow behind.',
      'Both ends of the shield are equally far from the guard. Find *the hidden end*.',
    ],
    sesudah: [
      'My back was open, yet you held back your sword.',
      'I came to help your King, not to hurt anyone.',
      'Then go in. Sometimes he can still hear our voices.',
    ],
  },
  raja: {
    nama: 'Werewolf King', tempat: 'Cliffside Ruins',
    sebelum: [
      'Is this moon mine… or does it belong to the crystal?',
      'Your Majesty, let go of that crossbow!',
      'I can’t. Run… before it orders me to shoot!',
      'He is still fighting it inside. Read *both roots* of the orb, then deflect it.',
    ],
    sesudah: [
      'It’s so quiet. The voice in my head is gone.',
      'Who gave Your Majesty that crossbow?',
      'Ren, the red knight. He called it a gift of friendship.',
      'Ren… He was once my most gifted student.',
    ],
  },
  hawk: {
    nama: 'Mountain Hawk', tempat: 'Vertex Mount',
    sebelum: [
      'Kreee!',
      'It’s guarding its nest. The rocks here move on their own!',
      'It swoops down, then up. Find the lowest point, then *the sign of _a_*.',
    ],
    sesudah: [
      'Kree.',
      'Your nest is safe. I’m only passing through.',
      'The rocks run wild because the Vertex Crystal is at the summit. Keep climbing.',
    ],
  },
  griffin: {
    nama: 'Griffin', tempat: 'Vertex Mount',
    sebelum: [
      'Pathfinder. Ren says your kind has come to steal my sky.',
      'Ren also said that cursed crossbow was a gift of friendship.',
      'Words are easy. Prove it with your jumps!',
      'The footholds keep changing. The vertex and one foothold give you *the value of _a_*.',
    ],
    sesudah: [
      'Every jump you made was honest. So it was Ren who tricked me.',
      'You’re not the only one.',
      'Climb on. The guardian at the summit is in pain.',
    ],
  },
  wyvern: {
    nama: 'Mountain Wyvern', tempat: 'Vertex Mount',
    sebelum: [
      'GRAAAAR!',
      'The cracks in its body are glowing. It swallowed the crystal!',
      'It used to carry my students up to this summit. Please calm it down.',
      'The terrain will keep shifting. Each time, work out *the value of _a_* again.',
    ],
    sesudah: [
      'The cracks have gone dark. Grandma, whose old staff is this?',
      'Mine. I planted it here on the day Ren failed his trial.',
      'One forgotten minus sign, and his friend was hurt. He has hated falling ever since.',
      'Then let’s go and bring him home, Grandma.',
    ],
  },
  gemaShaman: {
    nama: 'Echo of the Goblin Shaman', tempat: 'Crown Crater',
    sebelum: [
      'You brought all three crystals to me. Thank you.',
      'The Goblin Shaman? Hasn’t he recovered?',
      'It’s only an echo, a memory inside the Curve Crystal. The real Shaman is safe.',
      'Ren changed the Origin Stone’s scale. Read *the new scale* before you calculate.',
    ],
    sesudah: [
      'One echo fades. Your crystals still remember the others.',
      'And I still remember how to face them.',
    ],
  },
  gemaRaja: {
    nama: 'Echo of the Werewolf King', tempat: 'Crown Crater',
    sebelum: [
      'That King called me his friend. Funny, isn’t it?',
      'He truly trusted you, Ren.',
      'Read both roots, then multiply the factors out into *standard form*.',
    ],
    sesudah: [
      'One wrong calculation and you will fall. Why won’t you stop?',
      'If I fall, I’ll calculate again.',
    ],
  },
  gemaWyvern: {
    nama: 'Echo of the Mountain Wyvern', tempat: 'Crown Crater',
    sebelum: [
      'On that mountain I learned that everything that rises must fall.',
      'Falling was never the mistake, Ren.',
      'Read the vertex, then expand the square into *standard form*.',
    ],
    sesudah: [
      'Enough with echoes. Come into the crater.',
      'I’ll be with you until the end. Bring him home.',
    ],
  },
  ren: {
    nama: 'Ren', tempat: 'Crown Crater',
    sebelum: [
      'Curve, Root, Vertex. Can you unite all three?',
      'Grandma is waiting for you to come home, Ren.',
      'Home? I am building a sky where nothing ever falls!',
      'Find *the values of _a_, _b_, and _c_*. You know them. I believe in you.',
    ],
    sesudah: [
      'You did fall, Ren. But this time I calculated where you would land.',
      'One minus sign once hurt my friend. I stopped calculating after that.',
      'A wrong answer is no reason to stop calculating. Come home, Ren.',
      'The Codex is whole again. Let me teach, so nobody else stops calculating.',
    ],
  },
};
if (typeof module !== 'undefined') module.exports = NASKAH_EN;
