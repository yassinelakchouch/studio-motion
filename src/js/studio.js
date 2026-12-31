// Scripted scenes and transparent frame export, for compositing in another app.
const StudioMotion = {
  setup({ width, height, duration: ms }) {
    artboard.set({ width, height });
    resizeCanvas();
    artboard.setCoords();
    setDuration(ms);
  },

  async addImage(src, { x, y, width }) {
    const img = new Image();
    img.src = src;
    await img.decode();
    newImage(img, x, y, width, false);
    const object = canvas.getActiveObject();
    canvas.discardActiveObject();
    object.set({ scaleX: width / img.width, scaleY: width / img.width });
    return object.id;
  },

  // `x` and `y` are artboard positions; `scale` multiplies the size the layer was added at.
  // A key is [ms, value, easing]; the engine applies easing on the way into the key.
  animate(id, track) {
    const object = canvas.getItemById(id);
    const base = object.scaleX;
    const targets = {
      x: [['left', (v) => v + artboard.left]],
      y: [['top', (v) => v + artboard.top]],
      scale: [['scaleX', (v) => v * base], ['scaleY', (v) => v * base]],
      opacity: [['opacity', (v) => v]],
      angle: [['angle', (v) => v]],
    };
    const { animate } = objects.find((o) => o.id === id);
    Object.entries(track).forEach(([name, keys]) =>
      targets[name].forEach(([prop, toCanvas]) => {
        if (!animate.includes(prop)) animate.push(prop);
        keys.forEach(([time, value, easing = 'linear']) => {
          newKeyframe(prop, object, time, toCanvas(value), true);
          keyframes.find(
            (k) => k.id === id && k.name === prop && k.t === time
          ).easing = easing;
        });
      })
    );
  },

  async drawFrame(ms) {
    currenttime = ms;
    await animate(false, ms);
    const { clipPath, backgroundColor, viewportTransform } = canvas;
    const wasVisible = artboard.visible;
    canvas.clipPath = null;
    canvas.backgroundColor = null;
    artboard.visible = false;
    canvas.viewportTransform = [1, 0, 0, 1, 0, 0];
    const { left, top, width, height } = artboard;
    const frame = canvas.toCanvasElement(1, { left, top, width, height });
    canvas.clipPath = clipPath;
    canvas.backgroundColor = backgroundColor;
    artboard.visible = wasVisible;
    canvas.viewportTransform = viewportTransform;
    return frame;
  },

  // Averages `samples` moments across the shutter, so fast moves get real motion blur.
  async exportFrame(index, { fps = 60, samples = 8, shutter = 0.5 } = {}) {
    const out = document.createElement('canvas');
    out.width = artboard.width;
    out.height = artboard.height;
    const ctx = out.getContext('2d');
    ctx.globalAlpha = 1 / samples;
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < samples; i++) {
      const ms = ((index + (i / samples) * shutter) / fps) * 1000;
      ctx.drawImage(await StudioMotion.drawFrame(ms), 0, 0);
    }
    return out.toDataURL('image/png');
  },
};
window.StudioMotion = StudioMotion;
