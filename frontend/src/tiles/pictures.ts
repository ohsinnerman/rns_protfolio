/**
 * The pictures the tiles make. Each one is a small pixel drawing, and every filled pixel is one tile.
 * To change a picture, edit its drawing here: paint(colour, x, y, width, height).
 */
export const COUNT = 2820;
export const PITCH = 0.036;
export const WHITE = 0, DEEP = 1, BLUE = 2, RED = 3, SKY = 4, INK = 5;

export type PictureName = "rain" | "travel" | "food" | "school" | "clinic" | "store" | "gear" | "name" | "stairs" | "month";
/** x, y, z, scale, colour, and for falling tiles a start time */
type Tile = [number, number, number, number, number, number];
type Paint = (colour: number, x: number, y: number, w: number, h: number) => void;

let seed = 7;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function draw(width: number, height: number, how: (paint: Paint, ctx: CanvasRenderingContext2D) => void): Tile[] {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  // the colour number is written as a shade of red, then read back pixel by pixel
  how((colour, x, y, w, h) => { ctx.fillStyle = `rgb(${colour * 40 + 20},0,0)`; ctx.fillRect(x, y, w, h); }, ctx);
  const { data } = ctx.getImageData(0, 0, width, height);
  const tiles: Tile[] = [];
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const at = (y * width + x) * 4, alpha = data[at + 3]!;
      if (alpha > 130) tiles.push([(x - (width - 1) / 2) * PITCH, ((height - 1) / 2 - y) * PITCH, 0, 1, Math.round((data[at]! / (alpha / 255) - 20) / 40), 0]);
    }
  return tiles;
}

const rounded = (paint: Paint, colour: number, x: number, y: number, w: number, h: number, r: number) => {
  for (let k = 0; k < r; k++) {
    paint(colour, x + r - k, y + k, w - 2 * (r - k), 1);
    paint(colour, x + r - k, y + h - 1 - k, w - 2 * (r - k), 1);
  }
  paint(colour, x, y + r, w, h - 2 * r);
};
const disc = (paint: Paint, colour: number, cx: number, cy: number, r: number) => {
  for (let y = Math.floor(cy - r); y <= cy + r; y++)
    for (let x = Math.floor(cx - r); x <= cx + r; x++) if (Math.hypot(x + 0.5 - cx, y + 0.5 - cy) < r) paint(colour, x, y, 1, 1);
};
/** A browser window, 66 by 42, with two lines of heading. */
const page = (ground: number, text: number, how: (paint: Paint) => void) =>
  draw(66, 42, (paint) => {
    paint(ground, 0, 6, 66, 36);
    paint(DEEP, 0, 0, 66, 6);
    paint(RED, 2, 2, 2, 2);
    paint(SKY, 6, 2, 2, 2);
    paint(WHITE, 10, 2, 2, 2);
    paint(text, 5, 11, 22, 4);
    paint(text, 5, 17, 16, 4);
    how(paint);
  });

const DRAWINGS: Record<PictureName, () => Tile[]> = {
  // a web page lying flat, with some of its tiles still falling into place
  rain() {
    const tiles: Tile[] = [];
    for (let j = 0; j < 34; j++)
      for (let i = 0; i < 76; i++) {
        const x = i - 8, y = j - 3;
        let colour = (i + j) % 9 === 0 ? SKY : BLUE;
        if (x >= 0 && x < 60 && y >= 0 && y < 28) {
          colour = WHITE;
          if (y < 4) colour = y > 0 && y < 3 && x > 1 && x < 10 && (x - 2) % 3 < 2 ? RED : DEEP;
          else if (x < 30) {
            if ((y > 7 && y < 11 && x > 3 && x < 27) || (y > 12 && y < 16 && x > 3 && x < 21)) colour = DEEP;
            if (y > 20 && y < 25 && x > 3 && x < 17) colour = RED;
          } else if (x > 32) {
            const hill = 17 + Math.sin(x * 0.3) * 3.4 - (x - 33) * 0.16;
            colour = Math.hypot(x - 40, y - 10) < 3.6 ? RED : y > hill ? DEEP : SKY;
          }
        }
        tiles.push([(i - 37.5) * 0.052, 0, (j - 16.5) * 0.052, 1.44, colour, random() < 0.17 ? 0.02 + random() * 0.97 : 0]);
      }
    return tiles;
  },
  travel: () => page(WHITE, DEEP, (paint) => {
    paint(BLUE, 5, 24, 22, 2);
    paint(RED, 5, 30, 14, 6);
    for (let i = 0; i < 24; i++) {
      const h = Math.round(8 + 8 * Math.sin(i * 0.28) + i * 0.35), front = Math.max(3, h - 6);
      paint(SKY, 38 + i, 38 - h, 1, h + 4);
      paint(DEEP, 38 + i, 42 - front, 1, front);
    }
    rounded(paint, RED, 52, 10, 9, 9, 2);
  }),
  food: () => page(RED, WHITE, (paint) => {
    disc(paint, WHITE, 46, 25, 15.5);
    disc(paint, SKY, 46, 25, 12);
    disc(paint, WHITE, 41, 21, 4.4);
    disc(paint, DEEP, 51, 22, 3.6);
    disc(paint, RED, 47, 31, 4);
    paint(DEEP, 5, 27, 16, 2);
    paint(DEEP, 5, 31, 16, 2);
    paint(DEEP, 5, 35, 11, 2);
  }),
  school: () => page(SKY, DEEP, (paint) => {
    paint(RED, 5, 26, 12, 5);
    paint(WHITE, 32, 24, 32, 18);
    paint(RED, 42, 16, 12, 26);
    for (let i = 0; i < 7; i++) paint(DEEP, 47 - i, 9 + i, 2 * i + 2, 1);
    paint(DEEP, 46, 32, 4, 10);
    paint(WHITE, 46, 20, 4, 4);
    for (const x of [34, 38, 56, 60]) for (const y of [27, 34]) paint(BLUE, x, y, 3, 4);
  }),
  clinic: () => page(WHITE, DEEP, (paint) => {
    paint(RED, 5, 26, 14, 5);
    rounded(paint, BLUE, 36, 10, 26, 28, 3);
    paint(WHITE, 46, 14, 6, 20);
    paint(WHITE, 39, 21, 20, 6);
  }),
  store: () => page(WHITE, WHITE, (paint) => {
    [RED, SKY, DEEP, BLUE, RED, SKY].forEach((colour, i) => {
      const x = 4 + (i % 3) * 20, y = i > 2 ? 26 : 9;
      paint(colour, x, y, 18, 10);
      paint(DEEP, x, y + 11, 11, 1);
      paint(RED, x + 14, y + 11, 4, 2);
    });
  }),
  gear: () => page(DEEP, WHITE, (paint) => {
    paint(RED, 5, 27, 13, 5);
    disc(paint, SKY, 46, 24, 12);
    for (let i = 0; i < 8; i++) disc(paint, SKY, 46 + Math.cos(i * 0.785) * 13, 24 + Math.sin(i * 0.785) * 13, 3);
    disc(paint, DEEP, 46, 24, 6);
    disc(paint, RED, 46, 24, 3);
  }),
  name: () => draw(78, 34, (_paint, ctx) => {
    ctx.fillStyle = `rgb(${INK * 40 + 20},0,0)`;
    ctx.font = '800 46px "Sofia Sans Extra Condensed","Arial Narrow",Arial,sans-serif';
    ctx.translate(3, 33);
    ctx.scale(72 / ctx.measureText("RNS").width, 1);
    ctx.fillText("RNS", 0, 0);
  }),
  // five steps, built from left to right
  stairs() {
    const tiles: Tile[] = [];
    for (let step = 0; step < 5; step++)
      for (let j = 0; j < 6 + step * 6; j++)
        for (let i = 0; i < 11; i++) tiles.push([(step * 12 + i - 29.5) * PITCH, (j - 14.5) * PITCH, 0, 1, j >= 4 + step * 6 ? RED : step % 2 ? SKY : WHITE, 0]);
    return tiles;
  },
  // a calendar page, filled from the top
  month: () => draw(50, 46, (paint) => {
    paint(RED, 0, 0, 50, 7);
    paint(WHITE, 6, 2, 14, 3);
    for (let row = 0; row < 5; row++) for (let col = 0; col < 6; col++) paint((row * 6 + col) % 7 === 3 ? SKY : WHITE, col * 8 + (col > 5 ? 2 : 1), Math.floor(9 + row * 7.4), 7, 6);
  }),
};

/** Tiles a picture does not need drift around it as dust. */
function dust(): Tile {
  const angle = random() * 6.283, r = 1.15 + random() * 1.5;
  let x = Math.cos(angle) * r * 1.25;
  if (x < -0.95) x = -x;
  return [x, Math.sin(angle) * r * 0.8, -0.9 + random() * 1.1, 0.28 + random() * 0.3, random() < 0.15 ? RED : BLUE, 0];
}

/** Pictures that fill in as something progresses keep their order. The others are shuffled. */
export const GROWS = (name: PictureName) => name === "stairs" || name === "month";

export function makePicture(name: PictureName): { data: Float32Array<ArrayBuffer>; used: number } {
  const tiles = DRAWINGS[name]();
  if (!GROWS(name))
    for (let i = tiles.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [tiles[i], tiles[j]] = [tiles[j]!, tiles[i]!];
    }
  const used = Math.min(COUNT, tiles.length);
  const data = new Float32Array(COUNT * 6);
  for (let i = 0; i < COUNT; i++) data.set(tiles[i] ?? (name === "rain" ? [0, 0, 0, 0, 0, 0] : dust()), i * 6);
  return { data, used };
}
