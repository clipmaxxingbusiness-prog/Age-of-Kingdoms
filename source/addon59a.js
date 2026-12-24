// Beta 0.4.9 — new title picture: a rendered scene from the game itself (menu_hero.webp, loaded next to the page),
// and the "click to start the music" hint no longer sits on top of the title.
(function () {
  const old = window.SCENE52;
  window.SCENE52 = function (cv) {
    const W = 2560, H = 1440; cv.width = W; cv.height = H;
    const fallback = () => { try { cv.width = 1600; cv.height = 900; if (old) old(cv); const lay = new Event('resize'); window.dispatchEvent(lay); } catch (e) {} };
    const img = new Image();
    img.onload = () => { const x = cv.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, W, H); };
    img.onerror = fallback;
    img.src = 'menu_hero.webp';
  };
  const fix = () => { const b = document.getElementById('musicHint27'); if (b && !b.dataset.m59) { b.dataset.m59 = 1; b.style.top = '14px'; b.style.left = 'auto'; b.style.right = '18px'; b.style.transform = 'none'; } };
  new MutationObserver(fix).observe(document.documentElement, { childList: true, subtree: true });
})();
