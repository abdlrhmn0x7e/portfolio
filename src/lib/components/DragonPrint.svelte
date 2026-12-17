<script lang="ts">
  import { onMount } from "svelte";
  const cell = 4;

  type Drop = {
    x: number;
    y: number;
    dx: number;
    dy: number;
    size: number;
    start: number;
    life: number;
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
    const drops: Drop[] = [];

    const reset = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      drops.length = 0;
      last = undefined;
      layer.width = Math.ceil(layer.clientWidth / cell);
      layer.height = Math.ceil(layer.clientHeight / cell);
    };

    // Only the fine speckles see this canvas. The dragon's outline stays still.
    const paint = (now: number) => {
      ctx.clearRect(0, 0, layer.width, layer.height);
      ctx.fillStyle = getComputedStyle(layer).color;
      for (let i = drops.length - 1; i >= 0; i--) {
        const drop = drops[i]!;
        const age = Math.max(0, now - drop.start) / drop.life;
        if (age >= 1) {
          drops.splice(i, 1);
          continue;
        }
        const spread = 1 - (1 - age) ** 6;
        ctx.globalAlpha = 1 - Math.floor(age * 6) / 6;
        ctx.fillRect(
          Math.round(drop.x + drop.dx * spread),
          Math.round(drop.y + drop.dy * spread + age * age * 3),
          drop.size,
          drop.size,
        );
      }
      frame = drops.length ? requestAnimationFrame(paint) : 0;
    };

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
          life: 650 + Math.random() * 1250,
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
      if (drops.length > 1500) drops.splice(0, drops.length - 1500);
      last = { x, y, time };
      if (!frame) frame = requestAnimationFrame(paint);
    }

    reset();
    document.addEventListener("pointermove", move);
    window.addEventListener("resize", reset);
    enabled.addEventListener("change", reset);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointermove", move);
      window.removeEventListener("resize", reset);
      enabled.removeEventListener("change", reset);
    };
  });
</script>

<div class="dragon-print" aria-hidden="true">
  <canvas bind:this={layer}></canvas>
</div>
