// Each letter in the drawings is one pixel of this color. A dot is transparent.
export const colors: Record<string, string> = {
  h: "#2b2145",
  H: "#54428a",
  s: "#ffcf9f",
  S: "#e79a6a",
  e: "#20162f",
  k: "#20162f",
  w: "#ffffff",
  m: "#a8323e",
  b: "#4f82e3",
  B: "#2c4fa8",
  c: "#a9c4ea",
  o: "#e2b04a",
  O: "#b57f2c",
  t: "#8b5530",
  Y: "#ffd45e",
  y: "#f0a63c",
  W: "#fff3bd",
  g: "#79e8ff",
  G: "#38a9e8",
};
export const golden = { ...colors, h: "#ffc933", H: "#fff2a0", e: "#0d6b66" };

export const head = [
  "...........hh...........",
  "...h......hhh.....h.....",
  "...hhh....hhhh...hh.....",
  "....hhhh.hhhhh..hhh.....",
  ".....hhhhhhhhhhhhhh..hh.",
  "h.....hhhhhHhhhhhhhhhh..",
  "hhhh.hhhhHHhhhhhhhhhh...",
  ".hhhhhhhHHhhhhhhhhhhh...",
  "...hhhhhhhhhhhhhhhhhhhhh",
  "....hhhhhhhhhhhhhhhhhh..",
  "..hhhhhhhhhhhhhhhhhhh...",
  "hhhhhhhhhhshhhhshhhhhhh.",
  "..hhhhhhhsshhhsshhhhhhhh",
  "....hhhshsssshssssshhh..",
  "...hSsssssssssssssShh...",
  "....SssssssssssssssS....",
  "....SssssssssssssssS....",
  ".....sssssssssssssS.....",
  "......sssssssssssS......",
  "........SSSSSSSS........",
];

export const faces = {
  calm: [
    ".......we....we.........",
    ".......ee....ee.........",
    ".......ee....ee.........",
    "........................",
    "..........mm............",
  ],
  blink: [
    "........................",
    "........................",
    ".......ee....ee.........",
    "........................",
    "..........mm............",
  ],
  happy: [
    "........................",
    ".......ee....ee.........",
    "......e..e..e..e........",
    "..........mmm...........",
    "..........mmm...........",
  ],
  dizzy: [
    "......e.e...e.e.........",
    ".......e.....e..........",
    "......e.e...e.e.........",
    "..........mmm...........",
    "..........m.m...........",
  ],
  fierce: [
    "......ee......ee........",
    ".......we....ew.........",
    ".......ee....ee.........",
    "..........mmm...........",
    "..........www...........",
  ],
};

const legs = [
  "........oooooooo........",
  "........ooo..ooo........",
  "........BBB..BBB........",
  ".......kkkk..kkkk.......",
];
export const bodies = {
  stand: [
    ".......bbbssssbbb.......",
    "......bbbbbssbbbbb......",
    "......bbBbbbbbbBbb......",
    "......ssBbbbbbbBss......",
    "......BBccccccccBB......",
    "......ssooooooooss......",
    ...legs,
  ],
  cheer: [
    ".ss....bbbssssbbb....ss.",
    ".BBs..bbbbbssbbbbb..sBB.",
    "...ssbbbbbbbbbbbbbbss...",
    "........bbbbbbbb........",
    "........cccccccc........",
    "........oooooooo........",
    "........oooooooo........",
    ".......ooo....ooo.......",
    ".......BBB....BBB.......",
    "......kkkk....kkkk......",
  ],
  charge: [
    ".......bbbssssbbb.......",
    "......bbbbbssbbbbb......",
    ".....bbBbbbbbbbbbb......",
    "....BBsbbbbbbBBBs.......",
    "...sssccccccssBB........",
    "...ssoooooosss..........",
    ...legs,
  ],
  fire: [
    ".......bbbssssbbb.......",
    "......bbbbbssbbbbbsBBss.",
    "......bbBbbbbbbbbbsBBsss",
    "......BBBbbbbbBBBBsBBss.",
    "........bbbbbbbb........",
    "........cccccccc........",
    ...legs,
  ],
};

export const tails = [
  [
    "......................t.",
    ".....................tt.",
    ".....................t..",
    "....................tt..",
    "..................ttt...",
    "................ttt.....",
  ],
  [
    "....................t...",
    "....................tt..",
    ".....................tt.",
    "......................t.",
    "..................tttt..",
    "................ttt.....",
  ],
];
const straightTail = Array<string>(13).fill("tt");

export const cloud = [
  "............YYYY..................",
  "..........YWWWYYY....YYYY.........",
  ".....YYYYYWWYYYYYYYYYWWYYYY.......",
  "...YYWWYYYYYYYYYYYYYWYYYYYYYYYY...",
  "..YWWYYYYYYYYYYYYYYYYYYYYYWWYYYY..",
  ".YWYYYYYYYYYYYYYYYYYYYYYYYYYYYYYY.",
  ".YYYYYyyYYYYYYYYYYyyYYYYYYYYyyYYy.",
  "..yyYyyyyYYYyyyYYyyyyyYYYyyyyyyyy.",
  "....yy..yyyyyyyyyyy.yyyyyyy..yy...",
];

export type Look = {
  body: keyof typeof bodies;
  face: keyof typeof faces;
  tail: number;
  turn: number;
  /** Size of the ball of energy in his hands. */
  ball: number;
  /** Upside down, with the tail pulled straight. */
  hanging: boolean;
};
export const size = { width: 30, height: 40 };

function stamp(grid: string[][], art: string[], left: number, top: number) {
  art.forEach((row, y) =>
    [...row].forEach((pixel, x) => {
      if (pixel !== ".") grid[top + y][left + x] = pixel;
    }),
  );
}

export function pose({ body, face, tail, turn, ball, hanging }: Look) {
  const grid = Array.from({ length: size.height }, () =>
    Array<string>(size.width).fill("."),
  );
  const top = hanging ? 1 : 9;
  if (hanging) stamp(grid, straightTail, 14, 25);
  else stamp(grid, tails[tail], 3, top + 15);
  stamp(grid, bodies[body], 3, top + 19);
  stamp(grid, head, 3, top);
  stamp(grid, faces[face], 3 + turn, top + 14);
  for (let y = -ball; ball && y <= ball; y++)
    for (let x = -ball; x <= ball; x++) {
      const reach = Math.hypot(x, y);
      if (reach < ball + 0.4)
        grid[top + 24 + y][5 + x] =
          reach < ball - 1.5 ? "w" : reach < ball - 0.4 ? "g" : "G";
    }
  return hanging ? grid.reverse() : grid;
}

/** Draws the pixels with a one-pixel outline, so dark hair reads on dark paper. */
export function draw(
  ctx: CanvasRenderingContext2D,
  grid: ArrayLike<string>[],
  palette: Record<string, string>,
  outline: string,
) {
  const { width, height } = ctx.canvas;
  const filled = (x: number, y: number) => (grid[y]?.[x] ?? ".") !== ".";
  ctx.clearRect(0, 0, width, height);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      if (filled(x, y)) ctx.fillStyle = palette[grid[y][x]];
      else if (
        filled(x - 1, y) ||
        filled(x + 1, y) ||
        filled(x, y - 1) ||
        filled(x, y + 1)
      )
        ctx.fillStyle = outline;
      else continue;
      ctx.fillRect(x, y, 1, 1);
    }
}

export type Thing = { x: number; y: number; vx: number; vy: number };
export type Room = { left: number; right: number; bottom: number };

/** One step of free fall. Returns true when he hits a wall or the floor hard. */
export function fall(body: Thing, room: Room, dt: number) {
  body.vy += 2400 * dt;
  body.x += body.vx * dt;
  body.y += body.vy * dt;
  let hit = 0;
  if (body.x < room.left || body.x > room.right) {
    hit = Math.abs(body.vx);
    body.vx *= -0.7;
    body.x = Math.max(room.left, Math.min(room.right, body.x));
  }
  if (body.y > room.bottom) {
    hit = Math.max(hit, body.vy);
    body.vy *= -0.6;
    body.vx *= 0.8;
    body.y = room.bottom;
  }
  return hit > 500;
}

/** One step of a spring. A higher pull follows its target more closely. */
export function follow(
  body: Thing,
  target: { x: number; y: number },
  pull: number,
  dt: number,
) {
  const drag = Math.sqrt(pull) * 1.3;
  body.vx += ((target.x - body.x) * pull - body.vx * drag) * dt;
  body.vy += ((target.y - body.y) * pull - body.vy * drag) * dt;
  body.x += body.vx * dt;
  body.y += body.vy * dt;
}

/** Nimbus lets the throw play out, then chases harder the longer it takes. */
export function rescue(nimbus: Thing, goku: Thing, time: number, dt: number) {
  if (time < 0.5) {
    follow(nimbus, { x: goku.x, y: nimbus.y }, 20, dt);
    return false;
  }
  follow(nimbus, goku, 60 + time * 160, dt);
  return Math.hypot(goku.x - nimbus.x, goku.y - nimbus.y) < 44;
}
