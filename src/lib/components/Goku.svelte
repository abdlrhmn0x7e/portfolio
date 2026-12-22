<script lang="ts">
  import { onMount } from "svelte";
  import {
    cloud,
    colors,
    draw,
    fall,
    follow,
    golden,
    pose,
    rescue,
    size,
    type Look,
    type Room,
    type Thing,
  } from "#lib/goku.ts";

  const cell = 4;
  // A press this long starts a charge, and each syllable takes a beat.
  const hold = 250;
  const beat = 300;
  const syllables = ["ka…", "me…", "ha…", "me…"];
  const charged = hold + beat * (syllables.length - 1);
  const beamTime = 950;
  const hint = "poke · hold · throw";
  const pokes: [string, Look["face"]][] = [
    ["hi!", "happy"],
    ["hehe", "happy"],
    ["that tickles", "happy"],
    ["hey!", "calm"],
    ["quit it!", "fierce"],
    ["got any snacks?", "calm"],
    ["wanna fight?", "fierce"],
  ];
  const thanks = ["thanks, Nimbus!", "again! again!", "phew…"];

  let home: HTMLDivElement;
  let nimbusLayer: HTMLCanvasElement;
  let button: HTMLButtonElement;
  let sprite: HTMLCanvasElement;
  let bubble: HTMLParagraphElement;
  let beam: HTMLCanvasElement;
  let line = $state(hint);
  let talking = $state(false);

  let mode: "riding" | "held" | "falling" = "riding";
  let since = 0;
  // Both positions are offsets from home. Equal means he stands on the cloud.
  const goku: Thing = { x: 0, y: 0, vx: 0, vy: 0 };
  const nimbus: Thing = { x: 0, y: 0, vx: 0, vy: 0 };
  const hop = { y: 0, v: 0 };
  const slip = { x: 0, y: 0 };
  let angle = 0;
  let spin = 0;
  let room: Room = { left: 0, right: 0, bottom: 0 };
  let press: { x: number; y: number; time: number } | undefined;
  let moved = 0;
  let fired = -Infinity;
  let lit = 0;
  let mood: { body: Look["body"]; face: Look["face"]; until: number } = {
    body: "stand",
    face: "calm",
    until: 0,
  };
  let gaze = 0;
  let poked = 0;
  let thanked = 0;
  let quiet = 0;
  let frame = 0;
  let timer = 0;
  let last = 0;
  let drawn = "";
  let ink = "";
  let still: MediaQueryList | undefined;
  let wide: MediaQueryList | undefined;

  function say(text: string, time = 1400) {
    line = text;
    talking = true;
    clearTimeout(quiet);
    quiet = window.setTimeout(() => {
      talking = false;
      if (button.matches(":hover, :focus-visible")) line = hint;
    }, time);
  }

  function feel(body: Look["body"], face: Look["face"], time = 700) {
    mood = { body, face, until: performance.now() + time };
  }

  function wake() {
    clearTimeout(timer);
    if (!frame && wide?.matches) frame = requestAnimationFrame(tick);
  }

  function measure() {
    const center = home.offsetLeft + home.offsetWidth / 2;
    room = {
      left: 40 - center,
      right: window.innerWidth - 40 - center,
      bottom: window.innerHeight - home.offsetTop - 152,
    };
  }

  function poke() {
    const [text, face] = pokes[poked++ % pokes.length];
    say(text);
    feel(face === "happy" ? "cheer" : "stand", face);
    if (!still?.matches) hop.v = -520;
    wake();
  }

  function fire(now: number) {
    say("HAAAA!!");
    if (still?.matches) return feel("fire", "fierce", beamTime);
    fired = now;
    lit = 0;
    nimbus.vx -= 700;
  }

  function grab() {
    mode = "held";
    fired = -Infinity;
    hop.y = hop.v = angle = spin = 0;
    goku.vx = goku.vy = moved = 0;
    say("not the tail!!");
  }

  function drop() {
    const speed = Math.hypot(goku.vx, goku.vy);
    const limit = Math.min(1, 2400 / Math.max(1, speed));
    goku.vx *= limit;
    goku.vy *= limit;
    spin = goku.vx * 0.6;
    since = performance.now();
    mode = "falling";
    measure();
    if (still?.matches) {
      for (const thing of [goku, nimbus])
        thing.x = thing.y = thing.vx = thing.vy = 0;
      land();
    } else if (speed > 900) say("wheeee!");
  }

  function land() {
    mode = "riding";
    slip.x = goku.x - nimbus.x;
    slip.y = goku.y - nimbus.y;
    nimbus.vx = goku.vx * 0.4;
    nimbus.vy = goku.vy * 0.4;
    say(thanks[thanked++ % thanks.length]);
    feel("cheer", "happy", 900);
  }

  function down(event: PointerEvent) {
    if (event.button !== 0) return;
    button.setPointerCapture(event.pointerId);
    press = { x: event.clientX, y: event.clientY, time: performance.now() };
    if (mode === "falling") {
      grab();
      move(event);
    }
    wake();
  }

  function move(event: PointerEvent) {
    if (!press) return;
    if (mode !== "held") {
      const travel = Math.hypot(
        event.clientX - press.x,
        event.clientY - press.y,
      );
      if (travel < 6) return;
      grab();
    }
    // The pointer pinches the tip of the tail.
    const x = event.clientX - home.offsetLeft - home.offsetWidth / 2;
    const y = event.clientY - home.offsetTop - 2 * cell;
    const time = (event.timeStamp - moved) / 1000;
    if (moved && time > 0) {
      const share = Math.min(1, time * 40);
      goku.vx += ((x - goku.x) / time - goku.vx) * share;
      goku.vy += ((y - goku.y) / time - goku.vy) * share;
    }
    moved = event.timeStamp;
    goku.x = x;
    goku.y = y;
    wake();
  }

  function release() {
    if (!press) return;
    const now = performance.now();
    const time = now - press.time;
    press = undefined;
    if (mode === "held") drop();
    else if (time < hold) poke();
    else if (time >= charged) fire(now);
    else {
      say("…pfft");
      feel("stand", "dizzy", 900);
    }
    wake();
  }

  function cancel() {
    if (mode === "held") return release();
    press = undefined;
    talking = false;
  }

  function key(event: KeyboardEvent) {
    if (event.key !== " " && event.key !== "Enter") return;
    event.preventDefault();
    if (event.type === "keyup") release();
    else if (!event.repeat && !press) {
      press = { x: 0, y: 0, time: performance.now() };
      wake();
    }
  }

  function simulate(now: number, dt: number) {
    if (mode === "held") {
      follow(nimbus, { x: goku.x, y: goku.y + 120 }, 40, dt);
      // He trails behind the hand, then swings back under it.
      const lean = Math.max(-60, Math.min(60, goku.vx * 0.05));
      spin += ((lean - angle) * 110 - spin * 6) * dt;
      angle += spin * dt;
      const fade = Math.exp(-dt * 12);
      goku.vx *= fade;
      goku.vy *= fade;
    } else if (mode === "falling") {
      angle += spin * dt;
      if (fall(goku, room, dt)) {
        say("ow!");
        feel("cheer", "dizzy", 5000);
      }
      if (rescue(nimbus, goku, (now - since) / 1000, dt)) land();
    } else {
      follow(nimbus, { x: 0, y: 0 }, 60, dt);
      if (hop.v || hop.y) {
        hop.v += 2400 * dt;
        hop.y += hop.v * dt;
        if (hop.y >= 0) {
          nimbus.vy += hop.v * 0.35;
          hop.y = hop.v = 0;
        }
      }
      const fade = Math.exp(-dt * 12);
      slip.x *= fade;
      slip.y *= fade;
      goku.x = nimbus.x + slip.x;
      goku.y = nimbus.y + slip.y + hop.y;
    }
  }

  function settled() {
    if (mode !== "riding" || hop.y || hop.v) return false;
    const { x, y, vx, vy } = nimbus;
    if (Math.hypot(x, y) > 0.5 || Math.hypot(vx, vy) > 8) return false;
    nimbus.x = nimbus.y = nimbus.vx = nimbus.vy = 0;
    goku.x = goku.y = slip.x = slip.y = 0;
    return true;
  }

  function shoot(now: number) {
    const ctx = beam.getContext("2d");
    if (!ctx) return;
    const width = Math.ceil(window.innerWidth / cell);
    // Setting the width also clears the last frame.
    beam.width = width;
    beam.height = 18;
    const age = now - fired;
    if (age > beamTime) return;
    const hands = Math.round((home.offsetLeft + goku.x) / cell) + 27;
    const y = home.offsetTop + goku.y + 30 * cell;
    beam.style.transform = `translateY(${Math.round(y - 36)}px)`;
    const tip = Math.min(width + 9, hands + (age / 320) * width);
    const end = hands + Math.max(0, (age - 650) / 300) * width;
    for (; lit < tip - hands; lit += 9)
      document.dispatchEvent(
        new CustomEvent("kamehameha", {
          detail: { x: (hands + lit) * cell, y },
        }),
      );
    for (let x = Math.round(end); x < tip; x++) {
      // A round tip, a narrow start at the hands and a ragged edge.
      const round = Math.min(1, Math.sqrt((tip - x) / 9));
      const reach = Math.round(
        Math.min(8, 3 + (x - hands) / 3) * round - Math.random() * 1.6,
      );
      for (const [color, inset] of [
        [colors.G, 0],
        [colors.g, 2],
        [colors.w, 5],
      ] as const) {
        const half = reach - inset;
        if (half <= 0) continue;
        ctx.fillStyle = color;
        ctx.fillRect(x, 9 - half, 1, half * 2);
      }
    }
  }

  function render(now: number) {
    const calm = still?.matches;
    const firing = now - fired < beamTime;
    const time = press && mode === "riding" ? now - press.time : 0;
    const stage = Math.floor((time - hold) / beat);
    const power = time >= charged || firing;
    const flicker = calm ? 0 : Math.floor(now / 70) % 2;
    const look: Look = {
      body: "stand",
      face: now % 3600 < 130 ? "blink" : "calm",
      tail: calm ? 0 : Math.floor(now / 480) % 2,
      turn: gaze,
      ball: 0,
      hanging: false,
    };
    if (mode === "held") {
      Object.assign(look, { body: "cheer", face: "dizzy", hanging: true });
    } else if (firing) {
      Object.assign(look, { body: "fire", face: "fierce", turn: 1 });
    } else if (time >= hold) {
      const ball = power ? 4 - flicker : 1 + stage;
      Object.assign(look, { body: "charge", face: "fierce", ball });
      const text = syllables[Math.min(stage, syllables.length - 1)];
      if (line !== text || !talking) say(text, 60000);
    } else if (time) {
      look.face = "blink";
    } else if (mode === "falling" || now < mood.until) {
      const known = now < mood.until;
      look.body = known ? mood.body : "cheer";
      look.face = known ? mood.face : "happy";
    }

    const color = getComputedStyle(sprite).color;
    if (color !== ink) {
      ink = color;
      const layer = nimbusLayer.getContext("2d");
      if (layer)
        draw(layer, ["", ...cloud.map((row) => "." + row)], colors, ink);
    }
    const state =
      ink + Object.values(look).join() + (power ? "gold" + flicker : "");
    const ctx = sprite.getContext("2d");
    if (ctx && state !== drawn) {
      drawn = state;
      const glow = flicker ? colors.Y : colors.W;
      draw(
        ctx,
        pose(look),
        power ? golden : colors,
        power && !calm ? glow : ink,
      );
    }

    const bob =
      calm || mode !== "riding" ? 0 : [0, 1, 2, 1][Math.floor(now / 420) % 4];
    const shake = power && !firing && !calm ? (flicker * 2 - 1) * 2 : 0;
    const x = Math.round(goku.x + shake);
    const y = Math.round(goku.y - bob * cell);
    const tilt =
      mode === "held"
        ? Math.round(angle / 5) * 5
        : mode === "falling"
          ? Math.round(angle / 90) * 90
          : 0;
    button.style.transformOrigin = mode === "held" ? "50% 8px" : "50% 60%";
    button.style.transform = `translate(${x}px, ${y}px) rotate(${tilt}deg)`;
    bubble.style.transform = `translate(calc(${x}px - 50%), ${y + (mode === "riding" ? 24 : -12)}px)`;
    nimbusLayer.style.transform = `translate(${Math.round(nimbus.x)}px, ${Math.round(nimbus.y - bob * cell)}px)`;
  }

  function tick(now: number) {
    frame = 0;
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    simulate(now, dt);
    render(now);
    const firing = lit > 0 || now - fired < beamTime;
    if (firing) {
      shoot(now);
      if (now - fired > beamTime) {
        lit = 0;
        if (mode === "riding") say("now I'm hungry…");
      }
    }
    if (press || firing || !settled()) wake();
    // At rest he only blinks, wags and floats, so a slow clock is enough.
    else timer = window.setTimeout(wake, 120);
  }

  onMount(() => {
    still = window.matchMedia("(prefers-reduced-motion: reduce)");
    wide = window.matchMedia("(min-width: 1100px) and (min-height: 560px)");
    home.hidden = false;
    const look = (event: PointerEvent) => {
      const away = event.clientX - home.offsetLeft - 60;
      gaze = Math.abs(away) < 40 ? 0 : Math.sign(away);
    };
    document.addEventListener("pointermove", look);
    window.addEventListener("resize", measure);
    wide.addEventListener("change", wake);
    wake();
    const greeting = window.setTimeout(() => say("poke me!", 2600), 1500);
    return () => {
      cancelAnimationFrame(frame);
      for (const id of [timer, quiet, greeting]) clearTimeout(id);
      document.removeEventListener("pointermove", look);
      window.removeEventListener("resize", measure);
      wide?.removeEventListener("change", wake);
    };
  });
</script>

<canvas bind:this={beam} class="kamehameha" aria-hidden="true"></canvas>
<div bind:this={home} class="goku" hidden>
  <canvas bind:this={nimbusLayer} width="36" height="11" aria-hidden="true"
  ></canvas>
  <button
    bind:this={button}
    type="button"
    aria-label="Mini Goku. Press to poke, hold to charge a Kamehameha"
    onpointerdown={down}
    onpointermove={move}
    onpointerup={release}
    onpointercancel={cancel}
    onpointerenter={() => talking || (line = hint)}
    onfocus={() => talking || (line = hint)}
    onblur={cancel}
    onkeydown={key}
    onkeyup={key}
    onclick={(event) => event.detail || poke()}
    oncontextmenu={(event) => event.preventDefault()}
  >
    <canvas
      bind:this={sprite}
      width={size.width}
      height={size.height}
      aria-hidden="true"
    ></canvas>
  </button>
  <p bind:this={bubble} class:talking aria-hidden="true">{line}</p>
</div>
