<script lang="ts">
  import { onMount } from "svelte";
  const cell = 4;
  const spreadTime = 260;
  const shadeTime = 800;
  const shades = [1, 0.72, 0.44, 0.2];

  type Drop = {
    x: number;
    y: number;
    dx: number;
    dy: number;
    size: number;
    start: number;
  };

  let layer: HTMLCanvasElement;
  onMount(() => {
    const ctx = layer.getContext("2d");
    if (!ctx) return;
    const enabled = window.matchMedia(
      "(min-width: 1001px) and (hover: hover) and (prefers-reduced-motion: no-preference)",
    );
    let last: { x: number; y: number; time: number } | undefined;
    let frame = 0;
    let wake = 0;
    const drops: Drop[] = [];

    const reset = () => {
      cancelAnimationFrame(frame);
      clearTimeout(wake);
      frame = 0;
      drops.length = 0;
      last = undefined;
      layer.width = Math.ceil(layer.clientWidth / cell);
      layer.height = Math.ceil(layer.clientHeight / cell);
    };

    // The canvas is masked to the dragon, so each splash lights its printed dots.
    const paint = (now: number) => {
      frame = 0;
      ctx.clearRect(0, 0, layer.width, layer.height);
      ctx.fillStyle = getComputedStyle(layer).color;
      let delay = Infinity;
      let active = 0;
      for (const drop of drops) {
        const age = Math.max(0, now - drop.start);
        const stage = Math.floor(age / shadeTime);
        if (stage >= shades.length) continue;
        drops[active++] = drop;
        const spread = 1 - Math.max(0, 1 - age / spreadTime) ** 3;
        const x = Math.round(drop.x + drop.dx * spread);
        const y = Math.round(drop.y + drop.dy * spread);
        // Overlapping speckles take the newest shade without adding brightness.
        ctx.clearRect(x, y, drop.size, drop.size);
        ctx.globalAlpha = shades[stage];
        ctx.fillRect(x, y, drop.size, drop.size);
        delay = Math.min(
          delay,
          age < spreadTime ? 0 : (stage + 1) * shadeTime - age,
        );
      }
      drops.length = active;
      // Once the splash settles, wake only for a change of shade.
      if (delay <= 16) frame = requestAnimationFrame(paint);
      else if (active) wake = window.setTimeout(schedule, delay);
    };

    function schedule() {
      clearTimeout(wake);
      if (drops.length > 1500) drops.splice(0, drops.length - 1500);
      if (!frame) frame = requestAnimationFrame(paint);
    }

    function splash(x: number, y: number, speed: number, start: number) {
      for (let i = 0; i < 18; i++) {
        const angle = Math.random() * Math.PI * 2;
        const reach = 2 + Math.random() ** 2 * (10 + speed * 10);
        const size = Math.ceil(1 + Math.random() * 4);
        drops.push({
          x: x - size / 2,
          y: y - size / 2,
          dx: Math.cos(angle) * reach,
          dy: Math.sin(angle) * reach,
          size,
          start,
        });
      }
    }

    function move(event: PointerEvent) {
      if (!enabled.matches || event.pointerType === "touch") return;
      const x = event.clientX / cell,
        y = event.clientY / cell;
      const time = performance.now();
      if (last && time - last.time < 150) {
        const dx = x - last.x,
          dy = y - last.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 2) return;
        const count = Math.min(24, Math.ceil(distance / 4));
        const speed = Math.min(1.5, distance / Math.max(1, time - last.time));
        for (let i = 1; i <= count; i++) {
          splash(
            last.x + (dx * i) / count,
            last.y + (dy * i) / count,
            speed,
            time,
          );
        }
      } else {
        splash(x, y, 0.5, time);
      }
      last = { x, y, time };
      schedule();
    }

    // Goku's Kamehameha lights the dragon along its path.
    function blast(event: Event) {
      if (!enabled.matches) return;
      const { x, y } = (event as CustomEvent<{ x: number; y: number }>).detail;
      splash(x / cell, y / cell, 1.5, performance.now());
      schedule();
    }

    reset();
    document.addEventListener("pointermove", move);
    document.addEventListener("kamehameha", blast);
    window.addEventListener("resize", reset);
    enabled.addEventListener("change", reset);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(wake);
      document.removeEventListener("pointermove", move);
      document.removeEventListener("kamehameha", blast);
      window.removeEventListener("resize", reset);
      enabled.removeEventListener("change", reset);
    };
  });
</script>

<div class="dragon-print" aria-hidden="true">
  <canvas bind:this={layer}></canvas>
</div>
