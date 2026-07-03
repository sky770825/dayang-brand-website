import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const outDir = path.resolve("public/assets");
fs.mkdirSync(outDir, { recursive: true });

const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n += 1) {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c >>> 0;
}

function crc32(buffer) {
  let c = 0xffffffff;
  for (let i = 0; i < buffer.length; i += 1) {
    c = crcTable[(c ^ buffer[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuffer = Buffer.from(type);
  const length = Buffer.alloc(4);
  const crc = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])), 0);
  return Buffer.concat([length, typeBuffer, data, crc]);
}

function writePng(fileName, width, height, pixels) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * (width * 4 + 1);
    raw[rowStart] = 0;
    pixels.copy(raw, rowStart + 1, y * width * 4, (y + 1) * width * 4);
  }

  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 6;
  header[10] = 0;
  header[11] = 0;
  header[12] = 0;

  fs.writeFileSync(
    path.join(outDir, fileName),
    Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      chunk("IHDR", header),
      chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
      chunk("IEND", Buffer.alloc(0)),
    ]),
  );
}

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  return [
    Number.parseInt(clean.slice(0, 2), 16),
    Number.parseInt(clean.slice(2, 4), 16),
    Number.parseInt(clean.slice(4, 6), 16),
  ];
}

function mix(a, b, t) {
  return Math.round(a + (b - a) * t);
}

function createCanvas(width, height, top = "#050608", bottom = "#172019") {
  const pixels = Buffer.alloc(width * height * 4);
  const a = hexToRgb(top);
  const b = hexToRgb(bottom);
  for (let y = 0; y < height; y += 1) {
    const t = y / Math.max(1, height - 1);
    for (let x = 0; x < width; x += 1) {
      const grain = ((x * 17 + y * 31 + ((x * y) % 97)) % 23) - 11;
      const i = (y * width + x) * 4;
      pixels[i] = clamp(mix(a[0], b[0], t) + grain * 0.6);
      pixels[i + 1] = clamp(mix(a[1], b[1], t) + grain * 0.6);
      pixels[i + 2] = clamp(mix(a[2], b[2], t) + grain * 0.6);
      pixels[i + 3] = 255;
    }
  }
  return { width, height, pixels };
}

function clamp(value) {
  return Math.max(0, Math.min(255, Math.round(value)));
}

function blendPixel(canvas, x, y, color, alpha = 1) {
  if (x < 0 || y < 0 || x >= canvas.width || y >= canvas.height) return;
  const [r, g, b] = color;
  const i = (Math.floor(y) * canvas.width + Math.floor(x)) * 4;
  const inv = 1 - alpha;
  canvas.pixels[i] = clamp(canvas.pixels[i] * inv + r * alpha);
  canvas.pixels[i + 1] = clamp(canvas.pixels[i + 1] * inv + g * alpha);
  canvas.pixels[i + 2] = clamp(canvas.pixels[i + 2] * inv + b * alpha);
  canvas.pixels[i + 3] = 255;
}

function fillRect(canvas, x, y, width, height, hex, alpha = 1) {
  const color = hexToRgb(hex);
  const x0 = Math.max(0, Math.floor(x));
  const y0 = Math.max(0, Math.floor(y));
  const x1 = Math.min(canvas.width, Math.ceil(x + width));
  const y1 = Math.min(canvas.height, Math.ceil(y + height));
  for (let yy = y0; yy < y1; yy += 1) {
    for (let xx = x0; xx < x1; xx += 1) blendPixel(canvas, xx, yy, color, alpha);
  }
}

function strokeRect(canvas, x, y, width, height, hex, alpha = 1, thickness = 2) {
  fillRect(canvas, x, y, width, thickness, hex, alpha);
  fillRect(canvas, x, y + height - thickness, width, thickness, hex, alpha);
  fillRect(canvas, x, y, thickness, height, hex, alpha);
  fillRect(canvas, x + width - thickness, y, thickness, height, hex, alpha);
}

function line(canvas, x0, y0, x1, y1, hex, alpha = 1, thickness = 1) {
  const color = hexToRgb(hex);
  const dx = x1 - x0;
  const dy = y1 - y0;
  const steps = Math.max(Math.abs(dx), Math.abs(dy));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / Math.max(1, steps);
    const x = x0 + dx * t;
    const y = y0 + dy * t;
    for (let ox = -thickness; ox <= thickness; ox += 1) {
      for (let oy = -thickness; oy <= thickness; oy += 1) {
        if (ox * ox + oy * oy <= thickness * thickness) blendPixel(canvas, x + ox, y + oy, color, alpha);
      }
    }
  }
}

function circle(canvas, cx, cy, radius, hex, alpha = 1) {
  const color = hexToRgb(hex);
  for (let y = Math.floor(cy - radius); y <= cy + radius; y += 1) {
    for (let x = Math.floor(cx - radius); x <= cx + radius; x += 1) {
      const dist = Math.hypot(x - cx, y - cy);
      if (dist <= radius) {
        const edge = Math.max(0, Math.min(1, (radius - dist) / Math.max(1, radius * 0.12)));
        blendPixel(canvas, x, y, color, alpha * edge);
      }
    }
  }
}

function drawBuilding(canvas, x, y, width, height, accent = "#c8a96a") {
  fillRect(canvas, x, y, width, height, "#101712", 0.92);
  strokeRect(canvas, x, y, width, height, "#e3d4a8", 0.22, 3);
  const rows = Math.max(3, Math.floor(height / 72));
  const cols = Math.max(3, Math.floor(width / 72));
  const gapX = width / (cols + 1);
  const gapY = height / (rows + 1);
  for (let r = 1; r <= rows; r += 1) {
    for (let c = 1; c <= cols; c += 1) {
      const on = (r * 7 + c * 11 + Math.floor(x)) % 4 !== 0;
      fillRect(canvas, x + c * gapX - 10, y + r * gapY - 10, 20, 20, on ? accent : "#63706a", on ? 0.62 : 0.16);
    }
  }
}

function drawInterior(canvas, accent = "#c8a96a") {
  fillRect(canvas, 110, 110, 980, 520, "#141810", 0.78);
  strokeRect(canvas, 110, 110, 980, 520, "#f5f7f2", 0.18, 3);
  fillRect(canvas, 180, 170, 300, 230, "#26322d", 0.9);
  fillRect(canvas, 510, 170, 510, 230, "#0b0f0d", 0.82);
  strokeRect(canvas, 180, 170, 300, 230, accent, 0.35, 3);
  strokeRect(canvas, 510, 170, 510, 230, "#69d3c4", 0.26, 3);
  fillRect(canvas, 180, 455, 840, 80, "#20251f", 0.88);
  for (let i = 0; i < 8; i += 1) {
    circle(canvas, 235 + i * 92, 560, 12, accent, 0.4);
  }
}

function drawLand(canvas) {
  for (let i = 0; i < 9; i += 1) {
    const y = 220 + i * 38;
    line(canvas, 80, y, 1140, y - 120 + i * 18, i % 2 ? "#c8a96a" : "#69d3c4", 0.22, 2);
  }
  fillRect(canvas, 0, 520, 1200, 240, "#28311e", 0.75);
  for (let i = 0; i < 12; i += 1) {
    line(canvas, i * 120, 760, 420 + i * 90, 510, "#d9ded4", 0.08, 2);
  }
}

function drawWindowMesh(canvas) {
  fillRect(canvas, 130, 70, 940, 610, "#0d1412", 0.86);
  strokeRect(canvas, 130, 70, 940, 610, "#c8a96a", 0.42, 8);
  strokeRect(canvas, 180, 120, 840, 510, "#f5f7f2", 0.22, 3);
  fillRect(canvas, 580, 120, 4, 510, "#c8a96a", 0.28);
  fillRect(canvas, 180, 372, 840, 4, "#c8a96a", 0.24);
  for (let x = 190; x < 1010; x += 18) line(canvas, x, 124, x - 180, 626, "#d9ded4", 0.05, 1);
  for (let x = 190; x < 1010; x += 18) line(canvas, x, 626, x - 180, 124, "#d9ded4", 0.04, 1);
  for (let i = 0; i < 46; i += 1) {
    const x = 160 + ((i * 97) % 900);
    const y = 120 + ((i * 53) % 500);
    circle(canvas, x, y, 3 + (i % 4), i % 3 ? "#69d3c4" : "#c8a96a", 0.2);
  }
}

function hero() {
  const canvas = createCanvas(1600, 1000, "#050608", "#182119");
  for (let i = 0; i < 7; i += 1) {
    const width = 130 + (i % 3) * 44;
    const height = 310 + ((i * 73) % 260);
    const x = 130 + i * 190;
    const y = 680 - height;
    drawBuilding(canvas, x, y, width, height, i % 2 ? "#69d3c4" : "#c8a96a");
  }
  fillRect(canvas, 0, 682, 1600, 318, "#050608", 0.74);
  line(canvas, 80, 840, 500, 730, "#c8a96a", 0.45, 3);
  line(canvas, 500, 730, 880, 792, "#69d3c4", 0.32, 3);
  line(canvas, 880, 792, 1420, 690, "#c8a96a", 0.35, 3);
  for (let i = 0; i < 26; i += 1) {
    circle(canvas, 120 + ((i * 211) % 1380), 150 + ((i * 97) % 620), 2 + (i % 5), "#e3d4a8", 0.16);
  }
  writePng("hero-city.png", canvas.width, canvas.height, canvas.pixels);
}

function listing(fileName, mode, top, bottom, accent) {
  const canvas = createCanvas(1200, 760, top, bottom);
  if (mode === "building") {
    drawBuilding(canvas, 170, 130, 300, 470, accent);
    drawBuilding(canvas, 505, 80, 390, 520, "#69d3c4");
    fillRect(canvas, 80, 610, 1040, 60, "#050608", 0.5);
  } else if (mode === "interior") {
    drawInterior(canvas, accent);
  } else if (mode === "townhouse") {
    for (let i = 0; i < 4; i += 1) {
      drawBuilding(canvas, 180 + i * 200, 220 - i * 10, 170, 380 + i * 12, i % 2 ? "#69d3c4" : accent);
      line(canvas, 160 + i * 200, 220 - i * 10, 265 + i * 200, 130 - i * 16, accent, 0.34, 3);
      line(canvas, 265 + i * 200, 130 - i * 16, 365 + i * 200, 220 - i * 10, accent, 0.34, 3);
    }
  } else if (mode === "land") {
    drawLand(canvas);
  } else if (mode === "store") {
    drawBuilding(canvas, 210, 170, 780, 410, accent);
    fillRect(canvas, 255, 430, 690, 120, "#050608", 0.72);
    strokeRect(canvas, 255, 430, 690, 120, "#69d3c4", 0.28, 3);
  } else {
    drawWindowMesh(canvas);
  }
  for (let i = 0; i < 18; i += 1) {
    circle(canvas, 80 + ((i * 131) % 1020), 70 + ((i * 71) % 560), 1 + (i % 3), "#f5f7f2", 0.09);
  }
  writePng(fileName, canvas.width, canvas.height, canvas.pixels);
}

hero();
listing("listing-01.png", "building", "#050608", "#162018", "#c8a96a");
listing("listing-02.png", "interior", "#070908", "#1b1f16", "#c8a96a");
listing("listing-03.png", "townhouse", "#050608", "#182016", "#b77b57");
listing("listing-04.png", "interior", "#050608", "#101a1a", "#69d3c4");
listing("listing-05.png", "land", "#070908", "#192011", "#c8a96a");
listing("listing-06.png", "building", "#050608", "#1b1712", "#b77b57");
listing("listing-07.png", "store", "#060707", "#171c16", "#c8a96a");
listing("listing-08.png", "window", "#050608", "#111813", "#69d3c4");
listing("polltex-window.png", "window", "#050608", "#141810", "#c8a96a");

console.log(`Generated assets in ${outDir}`);
