import React, { useEffect, useRef } from "react";

// Project a stack of rounded squares. Each slice hides the lines behind it.
function draw(canvas, progress, twist) {
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = getComputedStyle(canvas).color;
  ctx.lineWidth = 2.7;
  ctx.save();
  ctx.translate(160, 245);
  const height = progress * 30;
  for (let i = 0; i <= height; i++) {
    const phase = i / 30;
    ctx.save();
    ctx.translate(0, -i * 5.6);
    ctx.scale(1, 0.48);
    ctx.rotate(Math.PI / 4 + Math.sin(phase * Math.PI) * twist);
    ctx.beginPath();
    ctx.roundRect(-90, -90, 180, 180, 20);
    ctx.globalCompositeOperation = "destination-out";
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    ctx.stroke();
    if (i === Math.floor(height)) {
      for (let size = 81; size > 0; size -= 9) {
        ctx.beginPath();
        ctx.roundRect(-size, -size, 2 * size, 2 * size, size * 0.22);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  ctx.restore();
}

export default function Layers({ count, appearance }) {
  const ref = useRef(null);
  const state = useRef({ progress: 0, twist: 0 });
  useEffect(() => {
    const canvas = ref.current;
    const start = performance.now();
    const from = state.current;
    const target = 0.54 + Math.min(Math.log10(count) * 0.21, 0.59);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame;
    function animate(now) {
      const t = motion.matches
        ? 1
        : Math.min(
            1,
            Math.max(0, now - start) / (from.progress === 1 ? 460 : 950),
          );
      const ease = 1 - (1 - t) ** 3;
      const progress = from.progress + (1 - from.progress) * ease;
      const twist = from.twist + (target - from.twist) * ease;
      state.current = { progress, twist };
      draw(canvas, progress, twist);
      if (t < 1) frame = requestAnimationFrame(animate);
    }
    animate(start);
    return () => cancelAnimationFrame(frame);
  }, [count, appearance]);
  return (
    <canvas
      aria-hidden="true"
      className="layers"
      ref={ref}
      width="320"
      height="320"
    />
  );
}
