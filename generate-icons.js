'use strict';
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function crc32(buf) {
    let crc = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
        crc ^= buf[i];
        for (let j = 0; j < 8; j++) {
            crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
        }
    }
    return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const typeBuf = Buffer.from(type, 'ascii');
    const body = Buffer.concat([typeBuf, data]);
    const crcBuf = Buffer.alloc(4);
    crcBuf.writeUInt32BE(crc32(body), 0);
    return Buffer.concat([len, body, crcBuf]);
}

// Check whether a point lies inside the rounded rectangle
function inRoundedRect(x, y, half, r) {
    const dx = Math.abs(x);
    const dy = Math.abs(y);
    if (dx > half || dy > half) return false;
    if (dx <= half - r || dy <= half - r) return true;
    const cx = dx - (half - r);
    const cy = dy - (half - r);
    return cx * cx + cy * cy <= r * r;
}

// Check whether a point lies inside one of the "X" bars
function inDiagBar(x, y, half, barHalf) {
    // Bar 1: y = x
    const d1 = Math.abs(x - y) / Math.SQRT2;
    // Bar 2: y = -x
    const d2 = Math.abs(x + y) / Math.SQRT2;
    if (d1 <= barHalf || d2 <= barHalf) return true;
    // Rounded corners at the intersection center
    if (Math.abs(x) <= barHalf && Math.abs(y) <= barHalf) return true;
    return false;
}

function drawIcon(size) {
    const center = size / 2;
    const half = size * 0.5;
    const cornerR = size * 0.16;
    const barHalf = size * 0.14;

    const raw = Buffer.alloc(size * (1 + size * 4));
    for (let y = 0; y < size; y++) {
        raw[y * (1 + size * 4)] = 0;
        for (let x = 0; x < size; x++) {
            const px = x - center + 0.5;
            const py = y - center + 0.5;

            // 3x3 supersampling anti-aliasing
            let covered = 0;
            let bg = 0;
            for (let sy = -1; sy <= 1; sy++) {
                for (let sx = -1; sx <= 1; sx++) {
                    const qx = px + sx / 3;
                    const qy = py + sy / 3;
                    if (!inRoundedRect(qx, qy, half, cornerR)) continue;
                    covered++;
                    if (inDiagBar(qx, qy, half, barHalf)) continue;
                    bg++;
                }
            }
            if (covered === 0) continue;

            // Dark teal background (#0d9488) + white "X"
            const xRatio = (covered - bg) / covered;
            const cr = (255 * xRatio + 13 * (1 - xRatio)) / 1;
            const cg = (255 * xRatio + 148 * (1 - xRatio)) / 1;
            const cb = (255 * xRatio + 136 * (1 - xRatio)) / 1;
            const alpha = Math.round((covered / 9) * 255);

            const off = y * (1 + size * 4) + 1 + x * 4;
            raw[off] = Math.round(cr);
            raw[off + 1] = Math.round(cg);
            raw[off + 2] = Math.round(cb);
            raw[off + 3] = alpha;
        }
    }

    const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(size, 0);
    ihdr.writeUInt32BE(size, 4);
    ihdr[8] = 8;
    ihdr[9] = 6; // RGBA
    const idat = zlib.deflateSync(raw);
    return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);
}

const outDir = path.join(__dirname, 'icons');
if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
}

[16, 48, 128].forEach((size) => {
    const file = path.join(outDir, `icon${size}.png`);
    fs.writeFileSync(file, drawIcon(size));
    console.log(`generated ${file}`);
});