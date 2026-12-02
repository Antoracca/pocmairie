// Détoure l'iPhone : le « damier transparent » de l'image source est incrusté dans les pixels.
const sharp = require('sharp');
(async () => {
  const src = 'sources/images/apple-iphone-17-pro-max-2025.png';
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, C = 4;
  const isChecker = (i) => {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    if (Math.abs(r - g) > 2 || Math.abs(g - b) > 2) return false;
    return Math.abs(r - 255) <= 3 || Math.abs(r - 226) <= 3;
  };
  const seen = new Uint8Array(W * H);
  function fill(sx, sy) {
    const st = [sx + sy * W];
    let minX = W, minY = H, maxX = 0, maxY = 0;
    while (st.length) {
      const p = st.pop();
      if (seen[p]) continue;
      if (!isChecker(p * C)) continue;
      seen[p] = 1;
      data[p * C + 3] = 0;
      const x = p % W, y = (p / W) | 0;
      if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
      if (x > 0) st.push(p - 1); if (x < W - 1) st.push(p + 1);
      if (y > 0) st.push(p - W); if (y < H - 1) st.push(p + W);
    }
    return { minX, minY, maxX, maxY };
  }
  fill(0, 0); fill(W - 1, 0); fill(0, H - 1); fill(W - 1, H - 1);
  const screen = fill(Math.round(W / 2), Math.round(H / 2));
  // boîte englobante du téléphone (pixels opaques)
  let minX = W, minY = H, maxX = 0, maxY = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (data[(y * W + x) * C + 3]) {
    if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
  }
  const crop = { left: minX, top: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
  const img = sharp(data, { raw: { width: W, height: H, channels: 4 } }).extract(crop);
  await img.clone().resize({ width: 600 }).webp({ quality: 90, alphaQuality: 100 }).toFile('public/images/iphone-17-pro-max.webp');
  await img.clone().resize({ width: 600 }).png({ compressionLevel: 9 }).toFile('sources/images/iphone-17-pro-max.png');
  const pct = (v, t) => ((v / t) * 100).toFixed(2) + '%';
  console.log('phone', crop);
  console.log('screen px', screen);
  console.log('screen % : left', pct(screen.minX - minX, crop.width), 'top', pct(screen.minY - minY, crop.height),
    'width', pct(screen.maxX - screen.minX + 1, crop.width), 'height', pct(screen.maxY - screen.minY + 1, crop.height));
})();
