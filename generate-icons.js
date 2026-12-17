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

// Check whether a point lies inside a rounded box centered at the origin
function inRoundedBox(x, y, halfW, halfH, r) {
    const ax = Math.abs(x);
    const ay = Math.abs(y);
    if (ax > halfW || ay > halfH) return false;
    if (ax <= halfW - r || ay <= halfH - r) return true;
    const cx = ax - (halfW - r);
    const cy = ay - (halfH - r);
    return cx * cx + cy * cy <= r * r;
}

function drawIcon(size) {
    const center = size / 2;
    const bgHalf = size * 0.44;
    const cornerR = size * 0.2;
    const barHalfW = size * 0.2;
    const barHalfT = size * 0.0425;
    const barYs = [-0.12, 0, 0.12].map((f) => f * size);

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
                    if (!inRoundedBox(qx, qy, bgHalf, bgHalf, cornerR)) continue;
                    covered++;
                    if (barYs.some((yc) => inRoundedBox(qx, qy - yc, barHalfW, barHalfT, barHalfT))) continue;
                    bg++;
                }
            }
            if (covered === 0) continue;

            // White timeline bars on a teal rounded square (#0d9488)
            const xRatio = (covered - bg) / covered;
            const cr = Math.round(255 * xRatio + 13 * (1 - xRatio));
            const cg = Math.round(255 * xRatio + 148 * (1 - xRatio));
            const cb = Math.round(255 * xRatio + 136 * (1 - xRatio));
            const alpha = Math.round((covered / 9) * 255);

            const off = y * (1 + size * 4) + 1 + x * 4;
            raw[off] = cr;
            raw[off + 1] = cg;
            raw[off + 2] = cb;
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

[16, 32, 48, 128].forEach((size) => {
    const file = path.join(outDir, `icon${size}.png`);
    fs.writeFileSync(file, drawIcon(size));
    console.log(`generated ${file}`);
});