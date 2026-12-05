# SWFX motion bakeoff

The same sequence from episode 6 of Hollow Hark (The Night Walk, Brighton, July 1831) built three ways, so SWFX could compare Remotion, HyperFrames, and Manim for documentary motion graphics.

- **Remotion** — a 1920x1080 map move over Bruce's 1831 Plan of Brighton, with a crimson ink path, labels, and a circular engraving porthole at the Hare and Hounds.
- **HyperFrames** — an ink-bleed reveal of the same engraving plate, GSAP parallax, paper texture and grain, in plain HTML.
- **Manim** — handwritten bone-coloured text (Homemade Apple) and a graded push-in on an 1832 book plate of Lover's Walk, Preston.

Built by SWFX with Grok Bot.

## Setup

### Remotion

```bash
cd remotion
npm install
npx remotion studio src/index.ts
npm run still
```

### HyperFrames

```bash
cd hyperframes
npm install
npx hyperframes preview
```

GSAP is vendored in `hyperframes/assets/gsap.min.js` under the [GSAP standard license](https://gsap.com/standard-license), which is not MIT. See `hyperframes/THIRD_PARTY.md`.

### Manim

```bash
cd manim
pip install -r requirements.txt
manim -qh dream_text.py DreamText
```

## Historical sources

These period images are included as 19th century reference material, believed to be in the public domain. Confirm the source and any reuse terms if you republish them commercially.

- `remotion/public/map_brighton_1831.jpg` — Plan of Brighton, Bruce, 1831.
- `remotion/public/r04.png` and the HyperFrames plate split (`r04_bg.png`, `r04_fig.png`) — a period street engraving used as the Hare and Hounds porthole.
- `manim/assets/period_plate_1832.png` — an 1832 book plate of the copse at Lover's Walk, Preston.

Cinzel and Homemade Apple are SIL Open Font License (see `remotion/public/fonts/OFL.txt`).

## Tech stack

Remotion 4 and React; HyperFrames and GSAP; Manim, OpenCV, NumPy and Pillow.

## License

MIT for the SWFX code. Fonts are OFL. GSAP is under the GreenSock standard license. Historical plates are attributed above.
