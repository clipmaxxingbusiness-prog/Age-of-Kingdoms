// Beta 0.3.2 — never show black space beyond the edge of the world: the camera may not zoom out further
// than the point where the map exactly fills the screen (a big monitor used to show black bars on small battlefields).
(function () {
  'use strict';
  if (typeof clampCamera !== 'function') return;
  const prev = clampCamera;
  window.clampCamera = clampCamera = function () {
    try {
      const vw = (typeof viewportWidth !== 'undefined' && viewportWidth) || canvas.width, vh = (typeof viewportHeight !== 'undefined' && viewportHeight) || canvas.height;
      const cover = Math.max(vw / MAP_WIDTH, vh / MAP_HEIGHT);
      if (isFinite(cover) && cover > 0 && cameraZoom < cover) cameraZoom = Math.min(cover * 1.0005, 3);
    } catch (e) { }
    return prev.apply(this, arguments);
  };
  console.log('v54g no black edges ok');
})();
