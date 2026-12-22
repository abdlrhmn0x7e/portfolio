import assert from "node:assert/strict";
import test from "node:test";
import * as art from "../src/lib/goku.ts";

const room = { left: -120, right: 1100, bottom: 200 };

test("Nimbus catches every throw", () => {
  for (const frame of [1 / 144, 1 / 60, 0.033])
    for (let vx = -2400; vx <= 2400; vx += 400)
      for (let vy = -2400; vy <= 2400; vy += 400) {
        const goku = { x: 0, y: -100, vx, vy };
        const nimbus = { x: 0, y: 20, vx: 0, vy: 0 };
        let time = 0;
        while (!art.rescue(nimbus, goku, time, frame)) {
          art.fall(goku, room, frame);
          time += frame;
          assert.ok(time < 5, `not caught: ${vx}, ${vy} at ${frame}`);
          assert.ok(goku.x >= room.left && goku.x <= room.right);
          assert.ok(goku.y <= room.bottom);
        }
      }
});

test("every pose fits its canvas and uses known colors", () => {
  for (const body of Object.keys(art.bodies))
    for (const face of Object.keys(art.faces))
      for (const hanging of [false, true])
        for (const turn of [-1, 0, 1]) {
          const look = { body, face, hanging, turn, tail: 1, ball: 4 };
          const grid = art.pose(hanging ? { ...look, ball: 0 } : look);
          assert.equal(grid.length, art.size.height);
          for (const row of grid) {
            assert.equal(row.length, art.size.width);
            for (const pixel of row)
              assert.ok(pixel === "." || art.colors[pixel]);
          }
        }
});
