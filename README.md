# Studio Motion

A free motion editor in the browser, for quick shots such as button clicks, card pops and text reveals. It is a fork of [Motionity](https://github.com/alyssaxuu/motionity) by Alyssa X, released under the same MIT licence.

## Run it

No build step. Serve the `src` folder and open it in Chrome:

```
python -m http.server 5190 --bind 127.0.0.1 --directory src
```

## What this fork adds

- **Spring easing.** `Spring` and `Soft spring` in the easing menu, plus `Ease out expo`.
- **Working easing menu.** Several options had misspelled names and did nothing. They work now.
- **Scripted scenes.** `StudioMotion.setup`, `addImage` and `animate` build a shot from code.
- **Transparent export.** `StudioMotion.exportFrame` returns one PNG frame with alpha and motion blur, ready for a compositor.

```js
StudioMotion.setup({ width: 1080, height: 1080, duration: 3000 });
const card = await StudioMotion.addImage('card.png', { x: 540, y: 400, width: 920 });
StudioMotion.animate(card, {
  scale: [[0, 0.6], [1200, 1, 'spring(1, 180, 14, 0)']],
  opacity: [[0, 0], [120, 1, 'easeOutQuad']],
});
const png = await StudioMotion.exportFrame(12, { fps: 60 });
```

Each keyframe is `[time in ms, value, easing]`. The easing describes the move that arrives at that keyframe. Leave about one second before a spring keyframe so it can settle.

## Licence

MIT. Copyright (c) 2022 Alyssa X. See [LICENSE](LICENSE).
