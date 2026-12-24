/* Semua tombol bereaksi saat jari menyentuh layar. Browser tidak mengirim "click" bila dua jari menekan bersamaan,
   jadi pointerdown memicu click sendiri, dan click asli dari jari atau tetikus diabaikan. Papan ketik tetap berfungsi. */
'use strict';
(() => {
  document.addEventListener('pointerdown', e => {
    if (e.button) return; const b = e.target.closest && e.target.closest('button'); if (!b || b.disabled) return;
    if (e.target.hasPointerCapture && e.target.hasPointerCapture(e.pointerId)) e.target.releasePointerCapture(e.pointerId);
    b.click();
  });
  document.addEventListener('click', e => { if (e.isTrusted && e.detail > 0 && e.target.closest('button')) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  document.addEventListener('contextmenu', e => { if (!e.target.closest('input')) e.preventDefault(); });
})();
