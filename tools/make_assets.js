// Generates all pixel-art PNG sprites into ../assets (no dependencies).
// Run: node tools/make_assets.js
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const OUT = path.join(__dirname, '..', 'assets');
fs.mkdirSync(OUT, { recursive: true });

/* ---- tiny PNG encoder ---- */
const crcT = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = b => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const c = Buffer.alloc(4); c.writeUInt32BE(crc(td));
  return Buffer.concat([len, td, c]);
}
function png(w, h, px) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; px.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));

class Img {
  constructor(w, h) { this.w = w; this.h = h; this.px = Buffer.alloc(w * h * 4); }
  dot(x, y, c) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const [r, g, b] = hex(c); const i = (y * this.w + x) * 4; this.px[i] = r; this.px[i + 1] = g; this.px[i + 2] = b; this.px[i + 3] = 255; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.dot(x + i, y + j, c); }
  art(rows, pal, w, h) { // ascii art, '.' = transparent, padded with the 'b' key
    for (let y = 0; y < h; y++) { const r = rows[y] || ''; for (let x = 0; x < w; x++) { const ch = r[x] || (pal.pad || '.'); if (ch !== '.' && pal[ch]) this.dot(x, y, pal[ch]); } }
  }
  save(name) { fs.writeFileSync(path.join(OUT, name + '.png'), png(this.w, this.h, this.px)); }
}

/* ---- app icons, 12x12 ---- */
const ICONS = {
  insta: ['#d6249f', [
    'bwwwwwwwwwwb', 'wbbbbbbbbbbw', 'wbbbwwwwbbbw', 'wbbwbbbbwbbw', 'wbbwbbbbwbbw', 'wbbwbbbbwbbw', 'wbbbwwwwbbbw', 'wbbbbbbbbbbw', 'bwwwwwwwwwwb']],
  reels: ['#8a3ffc', [
    'bbbbbbbbbbbb', 'bbbwbbbbbbbb', 'bbbwwbbbbbbb', 'bbbwwwbbbbbb', 'bbbwwwwbbbbb', 'bbbwwwwwbbbb', 'bbbwwwwbbbbb', 'bbbwwwbbbbbb', 'bbbwwbbbbbbb', 'bbbwbbbbbbbb']],
  chat: ['#25a244', [
    'bbbbbbbbbbbb', 'bwwwwwwwwwwb', 'bwwwwwwwwwwb', 'bwbbwbbwbbwb', 'bwwwwwwwwwwb', 'bwwwwwwwwwwb', 'bbwwwbbbbbbb', 'bbbwwbbbbbbb', 'bbbbwbbbbbbb']],
  meme: ['#f08a24', [
    'bbbwwwwwbbbb', 'bbwwwwwwwbbb', 'bwwkwwwkwwbb', 'bwwwwwwwwwbb', 'bwkwwwwwkwbb', 'bwwkkkkkwwbb', 'bbwwkkkwwbbb', 'bbbwwwwwbbbb']],
  shop: ['#e63946', [
    'bbbbbbbbbbbb', 'bbbbwwwwbbbb', 'bbbwbbbbwbbb', 'bbwwwwwwwwbb', 'bbwwwwwwwwbb', 'bbwwrwwrwwbb', 'bbwwwrrwwwbb', 'bbwwwwwwwwbb', 'bbwwwwwwwwbb', 'bbbbbbbbbbbb']],
  youtube: ['#e00000', [
    'bbbbbbbbbbbb', 'bwwwwwwwwwwb', 'bwwwwwwwwwwb', 'bwwwwkwwwwwb', 'bwwwwkkwwwwb', 'bwwwwkkkwwwb', 'bwwwwkkwwwwb', 'bwwwwkwwwwwb', 'bwwwwwwwwwwb', 'bwwwwwwwwwwb']],
  game: ['#3a86ff', [
    'bbbbbbbbbbbb', 'bbbbbbbbbbbb', 'bwwwwwwwwwwb', 'bwwkwwwwwywb', 'bwkkkwwwywrb', 'bwwkwwwwwrwb', 'bwwwwwwwwwwb', 'bbwwbbbbwwbb']],
  food: ['#e9a100', [
    'bbbwbbwbbbbb', 'bbbbwbbwbbbb', 'bbbwbbwbbbbb', 'bwwwwwwwwwwb', 'bwwwwwwwwwwb', 'bbwwwwwwwwbb', 'bbbwwwwwwbbb', 'bbbbbbbbbbbb']],
  friend: ['#2ec4b6', [
    'bbbwwwwbbbbb', 'bbwwwwwwbbbb', 'bbwwwwwwbbbb', 'bbbwwwwbbbbb', 'bbwwwwwwwwbb', 'bwwwwwwwwwwb', 'bwwwwwwwwwwb', 'bwwwwwwwwwwb']],
  prof: ['#2b9348', [
    'bbbbbwwbbbbb', 'bbbwwwwwwbbb', 'bwwwwwwwwwwb', 'bbbwwwwwwbbb', 'bbbwbwwbwbbb', 'bbbwbbbbwbbb', 'bbbbwwwwbbbb', 'bbbbbbbbbbbb']],
  team: ['#1d70e0', [
    'bbbbbbbbbbbb', 'bbwwbbbwwbbb', 'bbwwbbbwwbbb', 'bbbbbbbbbbbb', 'bwwwwbwwwwbb', 'bwwwwbwwwwbb', 'bwwwwbwwwwbb', 'bbbbbbbbbbbb']],
  mom: ['#c9184a', [
    'bbbbbbbbbbbb', 'bwwwbbwwwbbb', 'wwwwwwwwwwbb', 'wwwwwwwwwwbb', 'bwwwwwwwwbbb', 'bbwwwwwwbbbb', 'bbbwwwwbbbbb', 'bbbbwwbbbbbb']],
};
for (const [name, [bg, rows]] of Object.entries(ICONS)) {
  const im = new Img(12, 12);
  im.rect(0, 0, 12, 12, '#14162b');
  im.rect(1, 0, 10, 12, bg); im.rect(0, 1, 12, 10, bg);
  const pad = Math.floor((12 - rows.length) / 2);
  const shifted = Array(pad).fill('').concat(rows);
  im.art(shifted.map(r => r.replace(/b/g, '.')), { w: '#ffffff', k: '#20233a', y: '#ffe27a', r: '#e63946', '.': null }, 12, 12);
  im.save('ic_' + name);
}

/* ---- player (3 moods), 36x34 ---- */
function player(mood) {
  const im = new Img(36, 34);
  im.rect(0, 16, 36, 18, '#e0533d'); im.rect(0, 16, 36, 2, '#f06a55'); im.rect(30, 20, 4, 14, '#c9442f');
  im.rect(10, 2, 14, 14, '#f2c29b'); im.rect(10, 0, 14, 5, '#2a1a14'); im.rect(8, 2, 2, 6, '#2a1a14');
  im.rect(14, 8, 2, 2, '#1a1010'); im.rect(19, 8, 2, 2, '#1a1010');
  const m = '#7a2e2e';
  if (mood === 0) { im.dot(14, 13, m); im.dot(19, 13, m); im.rect(15, 14, 4, 1, m); }
  else if (mood === 1) im.rect(15, 13, 4, 1, m);
  else { im.rect(15, 13, 4, 1, m); im.dot(14, 14, m); im.dot(19, 14, m); im.rect(12, 6, 4, 1, '#2a1a14'); im.rect(18, 6, 4, 1, '#2a1a14'); im.rect(10, 15, 14, 1, '#d9a982'); }
  im.save('player_' + ['good', 'ok', 'bad'][mood]);
}
[0, 1, 2].forEach(player);

/* ---- phone ---- */
for (const on of [false, true]) {
  const im = new Img(20, 11);
  im.rect(0, 0, 20, 11, '#14141c'); im.rect(1, 1, 18, 9, on ? '#9fd0ff' : '#2a2a3a');
  if (on) { im.rect(3, 3, 8, 1, '#fff'); im.rect(3, 6, 12, 1, '#cfe6ff'); }
  im.save(on ? 'phone_on' : 'phone_off');
}

/* ---- mug ---- */
{ const im = new Img(12, 9); im.rect(0, 0, 9, 9, '#e8e0d0'); im.rect(9, 2, 3, 4, '#e8e0d0'); im.rect(1, 1, 7, 2, '#5a3220'); im.rect(0, 8, 9, 1, '#c9c0b0'); im.save('mug'); }

/* ---- lamp (28x53) ---- */
{ const im = new Img(28, 53); im.rect(12, 6, 3, 47, '#555'); im.rect(4, 0, 20, 8, '#e8b84a'); im.rect(4, 0, 20, 1, '#ffe27a'); im.rect(2, 8, 24, 1, '#ffe27a'); im.rect(8, 50, 12, 3, '#444'); im.save('lamp'); }

/* ---- window (48x38) with moon ---- */
{ const im = new Img(48, 38); im.rect(0, 0, 48, 38, '#3a3550'); im.rect(2, 2, 44, 34, '#0c1130'); im.rect(23, 2, 2, 34, '#3a3550'); im.rect(2, 18, 44, 2, '#3a3550');
  im.rect(32, 6, 7, 7, '#f1ecc8'); im.rect(34, 5, 5, 5, '#0c1130'); im.save('window'); }

/* ---- drawer (72x26) ---- */
{ const im = new Img(72, 26); im.rect(0, 0, 72, 26, '#4a2f20'); im.rect(0, 0, 72, 1, '#7a5238'); im.rect(26, 10, 20, 3, '#c9a227'); im.rect(0, 25, 72, 1, '#3e271b'); im.save('drawer'); }

/* ---- favicon + cover ---- */
{ const im = new Img(32, 32); im.rect(0, 0, 32, 32, '#1c2040'); im.rect(4, 4, 24, 20, '#f0f0f8'); im.rect(4, 4, 24, 4, '#3a5bd9'); for (let i = 0; i < 4; i++) im.rect(7, 11 + i * 3, 18 - i * 2, 1, '#3a3a52'); im.rect(18, 20, 12, 10, '#ffd23f'); im.rect(19, 21, 10, 8, '#fff8dc'); im.rect(21, 23, 3, 3, '#e63946'); im.save('favicon'); }

console.log('assets written to', OUT, fs.readdirSync(OUT).length, 'files');
