import sharp from "sharp";

const art = "static/images/";

// An ordered 8 × 8 halftone. Interleave the three low bits of each coordinate.
function threshold(x, y) {
  let rank = 0;
  for (let bit = 0; bit < 3; bit++) {
    rank = rank * 4 + (((x ^ y) >> bit) & 1) * 2 + ((y >> bit) & 1);
  }
  return (rank + 0.5) / 64;
}

async function banner(source, name) {
  const width = 640,
    height = 180;
  const tones = await source
    .resize(width, height)
    .sharpen({ sigma: 0.8 })
    .greyscale()
    .raw()
    .toBuffer();
  const rgb = Buffer.alloc(width * height * 3);
  tones.forEach((value, i) => {
    const lit =
      (value - 25) / 207 > threshold(i % width, Math.floor(i / width));
    rgb.writeUIntBE(lit ? 0xe2cbff : 0x130f1d, i * 3, 3);
  });
  await sharp(rgb, { raw: { width, height, channels: 3 } })
    .png({ palette: true, colours: 2 })
    .toFile(art + name + ".png");
}

async function mask(name, width, height, visible) {
  const alpha = Buffer.alloc(width * height);
  for (let i = 0; i < alpha.length; i++) {
    if (visible(i % width, Math.floor(i / width), i)) alpha[i] = 255;
  }
  await sharp({ create: { width, height, channels: 3, background: "white" } })
    .joinChannel(alpha, { raw: { width, height, channels: 1 } })
    .png({ palette: true, colours: 2 })
    .toFile(art + name + ".png");
}

await banner(sharp(art + "profile-banner.jpg"), "profile-print");
await banner(
  sharp(art + "shenron.webp").extract({
    left: 0,
    top: 172,
    width: 804,
    height: 226,
  }),
  "work-print",
);

// Use a softer second pass to scatter a few halftone dots around the contours.
async function dragon(name, width) {
  const artboard = sharp(art + "shenron.webp")
    .resize(width)
    .greyscale();
  const { data, info } = await artboard
    .clone()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const wash = await artboard
    .blur(width / 100)
    .raw()
    .toBuffer();
  await mask(name, width, info.height, (x, y, i) => {
    const ink = Math.max(0, data[i] - 8) / 560;
    const shadow = Math.max(0, wash[i] - 6) / 2200;
    const noise = Math.sin(73 * x + 159 * y) * 43758.5453;
    const screen = (threshold(x, y) + (noise - Math.floor(noise)) * 0.18) % 1;
    return ink + shadow > screen;
  });
}

await dragon("dragon-ink", 1586);
await dragon("dragon-small", 768);

// Scatter flecks around the contours for the pointer splash to light up.
const mist = await sharp(art + "shenron.webp")
  .resize(1586)
  .greyscale()
  .blur(12)
  .raw()
  .toBuffer({ resolveWithObject: true });
await mask(
  "dragon-mist",
  mist.info.width,
  mist.info.height,
  (x, y, i) => 0.03 + mist.data[i] / 510 > threshold(x + 3, y + 1),
);

// Dissolve from the left in 20 steps. Each cell switches exactly once.
await mask("dissolve", 320, 90 * 21, (x, y) => {
  const row = y % 90;
  const step = Math.floor(y / 90);
  const noise = Math.sin(73 * x + 159 * row) * 43758.5453;
  return (
    step / 20 >
    (0.52 * x) / 320 + (0.13 * row) / 90 + 0.35 * (noise - Math.floor(noise))
  );
});
await mask("scroll-ink", 16, 40, (x, y) => (24 - y) / 8 > threshold(x, y));
