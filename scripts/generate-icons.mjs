import { deflateSync } from "node:zlib";
import { writeFileSync } from "node:fs";

const sizes = [16, 32, 48, 128];

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let i = 0; i < 8; i += 1) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuffer = Buffer.from(type);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])));
  return Buffer.concat([length, typeBuffer, data, crc]);
}

function writePng(path, size) {
  const width = size;
  const height = size;
  const raw = Buffer.alloc((width * 4 + 1) * height);
  const scale = size / 128;

  function put(x, y, color) {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const offset = y * (width * 4 + 1) + 1 + x * 4;
    raw[offset] = color[0];
    raw[offset + 1] = color[1];
    raw[offset + 2] = color[2];
    raw[offset + 3] = color[3];
  }

  function rect(x, y, w, h, color) {
    const x0 = Math.round(x * scale);
    const y0 = Math.round(y * scale);
    const x1 = Math.round((x + w) * scale);
    const y1 = Math.round((y + h) * scale);
    for (let yy = y0; yy < y1; yy += 1) {
      for (let xx = x0; xx < x1; xx += 1) put(xx, yy, color);
    }
  }

  function circle(cx, cy, radius, color) {
    const cxp = cx * scale;
    const cyp = cy * scale;
    const rp = radius * scale;
    for (let yy = 0; yy < height; yy += 1) {
      for (let xx = 0; xx < width; xx += 1) {
        const dx = xx + 0.5 - cxp;
        const dy = yy + 0.5 - cyp;
        if (dx * dx + dy * dy <= rp * rp) put(xx, yy, color);
      }
    }
  }

  for (let y = 0; y < height; y += 1) {
    raw[y * (width * 4 + 1)] = 0;
    for (let x = 0; x < width; x += 1) {
      const t = (x + y) / (width + height);
      put(x, y, [
        Math.round(77 * (1 - t) + 47 * t),
        Math.round(159 * (1 - t) + 141 * t),
        Math.round(100 * (1 - t) + 228 * t),
        255
      ]);
    }
  }

  rect(18, 88, 92, 12, [23, 32, 51, 45]);
  rect(59, 22, 12, 88, [23, 32, 51, 45]);
  rect(26, 54, 25, 34, [255, 243, 200, 255]);
  rect(64, 40, 30, 48, [255, 255, 255, 255]);
  rect(48, 64, 28, 24, [255, 180, 164, 255]);
  rect(31, 64, 5, 7, [47, 141, 228, 180]);
  rect(42, 64, 5, 7, [47, 141, 228, 180]);
  rect(72, 52, 5, 8, [47, 141, 228, 180]);
  rect(83, 52, 5, 8, [47, 141, 228, 180]);
  rect(57, 73, 5, 8, [47, 141, 228, 180]);
  circle(101, 29, 9, [245, 200, 75, 255]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0))
  ]);

  writeFileSync(path, png);
}

for (const size of sizes) {
  writePng(`assets/icon-${size}.png`, size);
}
