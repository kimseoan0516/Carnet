// 앱 아이콘(PNG) 생성 — 외부 의존성 없이 zlib 으로 직접 인코딩
import zlib from 'node:zlib';
import fs from 'node:fs';

function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(size, px) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      const [r, g, b, a] = px(x / size, y / size);
      const o = y * (size * 4 + 1) + 1 + x * 4;
      raw[o] = r; raw[o + 1] = g; raw[o + 2] = b; raw[o + 3] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

const BG = [122, 38, 32], GILT = [232, 205, 140];
const draw = (u, v) => {
  // 표지(버건디) + 금색 이중 테두리 + 가운데 마름모
  const dx = Math.abs(u - 0.5), dy = Math.abs(v - 0.5);
  const diamond = dx + dy;
  if (diamond < 0.17) return [...GILT, 255];
  if (diamond > 0.19 && diamond < 0.205) return [...GILT, 255];
  const m = Math.max(dx, dy);
  if ((m > 0.40 && m < 0.41) || (m > 0.425 && m < 0.43)) return [...GILT, 255];
  return [...BG, 255];
};
fs.mkdirSync('public/icons', { recursive: true });
fs.writeFileSync('public/icons/icon-192.png', png(192, draw));
fs.writeFileSync('public/icons/icon-512.png', png(512, draw));
console.log('icons ok');
