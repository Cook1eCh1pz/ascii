# ASC// — Animated ASCII Art Generator

A desktop app that turns **images, videos, GIFs and a live webcam feed** into animated ASCII art, with export to PNG, GIF and plain text. Built with Electron, rendering to an HTML canvas.

> Side project · 2026 · by [Arman Ekingen](https://www.armanekingen.com)

## Features

**Sources:** image, video or GIF upload, or a live webcam feed.

**Render styles**
- Classic characters mapped by brightness density, with character sets for standard, blocks, minimal, detailed (70 levels), binary, letters and symbols
- Unicode Braille at a fine 2×4 dot resolution
- Halftone circles, dot grid, crosshairs, diagonal lines, square particles and filled rectangles
- Binary threshold for high contrast
- Sobel edge detection, which renders outlines and contours only

**Image controls:** brightness, contrast, dithering strength, invert, character size, spacing, opacity and font.

**Colour modes:** monochrome, original RGB, green phosphor terminal, amber monitor, or any custom hue and saturation.

**Effects:** vignette, edge glow, film grain, CRT scan lines and neon phosphor bloom.

**Motion:** fractal-noise flow and sine/cosine wave displacement, with adjustable strength and direction.

**Export:** current frame as PNG or `.txt`, or the animation as an animated GIF. Aspect ratio presets include original, 16:9, 4:3, 1:1, 3:4 and 9:16.

## Running it

```bash
npm install
npm start               # run the app
npm run build           # Windows build into dist/
npm run build:portable  # portable Windows .exe
```

`index.html` is an earlier browser-only version of the same tool; open it directly in a browser to try it without Electron. `app.html` is the current version that the Electron app loads.

## Stack

Electron · vanilla JavaScript · HTML Canvas · [gifuct-js](https://github.com/matt-way/gifuct-js) for GIF decoding · gif.js for GIF export · electron-builder

## Related

The ASCII engine on my portfolio, [armanekingen.com](https://www.armanekingen.com/work/this-portfolio), comes from the same interest in density-shaded glyph rendering.

## License

MIT
