import { useEffect, useRef } from "react";
import { useTheme } from "../lib/theme";

// A live field of requests moving through a grid, drawn on a canvas behind the hero.
//
// Each packet travels left to right along the grid lines, sometimes stepping up or down a row.
// Amber packets are waiting (they pause at a node, like a request queued for a model), cobalt ones
// are streaming. When a packet leaves a node after a wait, the node rings once. The dots near the
// pointer swell and turn cobalt, and window "signal-burst" events (sent while AK Bot streams an
// answer) release extra packets.
//
// The animation pauses while the field is off screen or the tab is hidden. With reduced motion
// it draws one still frame.

const TONES = {
  paper: {
    dot: [183, 189, 182],
    signal: [46, 70, 245],
    amber: [184, 110, 0],
    dotAlpha: 0.55,
  },
  // The paper tone in the dark theme
  "paper-dark": {
    dot: [72, 80, 90],
    signal: [151, 165, 255],
    amber: [240, 180, 90],
    dotAlpha: 0.6,
  },
  night: {
    dot: [62, 68, 77],
    signal: [151, 165, 255],
    amber: [240, 180, 90],
    dotAlpha: 0.7,
  },
};

const rgba = ([r, g, b], a) => `rgba(${r},${g},${b},${a})`;

// Deterministic randomness, so the still frame is the same on every visit
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export default function SignalField({ tone = "paper", className = "", spacing = 28, maxPackets = 26 }) {
  const canvasRef = useRef(null);
  const theme = useTheme();
  const palette = tone === "paper" && theme === "dark" ? "paper-dark" : tone;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    const colors = TONES[palette] ?? TONES.paper;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rand = rng(7);

    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let dpr = 1;
    let packets = [];
    let rings = [];
    let pointer = { x: -9999, y: -9999, active: false };
    let lens = 0; // eases in and out with the pointer
    let raf = 0;
    let last = 0;
    let visible = true;
    let spawnTimer = 0;

    const S = spacing;
    const node = (gx, gy) => ({ x: gx * S + S / 2, y: gy * S + S / 2 });

    function resize() {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(width / S) + 1;
      rows = Math.max(1, Math.floor(height / S));
    }

    function spawn(atX) {
      const gy = Math.floor(rand() * rows);
      const waiting = rand() < 0.4;
      const startGx = atX ?? -1;
      const p = node(startGx, gy);
      packets.push({
        gx: startGx,
        gy,
        x: p.x,
        y: p.y,
        dir: [1, 0],
        target: [startGx + 1, gy],
        speed: 70 + rand() * 120,
        // A waiting packet pauses once, somewhere along its way, then streams
        waitAt: waiting ? startGx + 3 + Math.floor(rand() * Math.max(3, cols - 6)) : -1,
        waitLeft: 0,
        waited: !waiting,
        corners: [{ x: p.x, y: p.y }],
        trail: 120 + rand() * 160,
      });
    }

    function step(dt) {
      // Keep a steady flow of packets
      spawnTimer -= dt;
      if (spawnTimer <= 0 && packets.length < maxPackets) {
        spawn();
        spawnTimer = 0.12 + rand() * 0.3;
      }

      for (const pk of packets) {
        if (pk.waitLeft > 0) {
          pk.waitLeft -= dt;
          if (pk.waitLeft <= 0) {
            pk.waited = true;
            rings.push({ x: pk.x, y: pk.y, t: 0 });
          }
          continue;
        }
        const tgt = node(pk.target[0], pk.target[1]);
        const dx = tgt.x - pk.x;
        const dy = tgt.y - pk.y;
        const dist = Math.hypot(dx, dy);
        const move = pk.speed * dt;
        if (move >= dist) {
          // Arrived at a node: decide where to go next
          pk.x = tgt.x;
          pk.y = tgt.y;
          pk.gx = pk.target[0];
          pk.gy = pk.target[1];
          let next = [1, 0];
          if (pk.dir[0] === 1 && rand() < 0.16) {
            const up = rand() < 0.5 ? -1 : 1;
            if (pk.gy + up >= 0 && pk.gy + up < rows) next = [0, up];
          } else if (pk.dir[1] !== 0 && rand() < 0.45) {
            const ny = pk.gy + pk.dir[1];
            if (ny >= 0 && ny < rows) next = pk.dir;
          }
          if (next[0] !== pk.dir[0] || next[1] !== pk.dir[1]) pk.corners.push({ x: pk.x, y: pk.y });
          pk.dir = next;
          pk.target = [pk.gx + next[0], pk.gy + next[1]];
          if (!pk.waited && pk.gx === pk.waitAt) {
            pk.waitLeft = 0.5 + rand() * 0.9;
            pk.corners.push({ x: pk.x, y: pk.y });
          }
        } else {
          pk.x += (dx / dist) * move;
          pk.y += (dy / dist) * move;
        }
        if (pk.corners.length > 8) pk.corners.splice(0, pk.corners.length - 8);
      }
      packets = packets.filter((pk) => pk.x < width + pk.trail + S);

      for (const r of rings) r.t += dt;
      rings = rings.filter((r) => r.t < 0.9);

      const goal = pointer.active ? 1 : 0;
      lens += (goal - lens) * Math.min(1, dt * 6);
    }

    function drawDots() {
      const R = 150;
      for (let gx = 0; gx < cols; gx++) {
        for (let gy = 0; gy < rows; gy++) {
          const { x, y } = node(gx, gy);
          let r = 1;
          let a = colors.dotAlpha;
          let c = colors.dot;
          if (lens > 0.01) {
            const d = Math.hypot(x - pointer.x, y - pointer.y);
            if (d < R) {
              const k = (1 - d / R) ** 2 * lens;
              r = 1 + k * 1.6;
              a = colors.dotAlpha + k * 0.45;
              if (k > 0.15) c = colors.signal;
            }
          }
          ctx.fillStyle = rgba(c, a);
          ctx.fillRect(x - r, y - r, r * 2, r * 2);
        }
      }
    }

    // The visible tail: walk back from the head along the corners for `trail` pixels
    function tailPoints(pk) {
      const pts = [{ x: pk.x, y: pk.y }];
      let left = pk.trail;
      for (let i = pk.corners.length - 1; i >= 0 && left > 0; i--) {
        const prev = pts[pts.length - 1];
        const c = pk.corners[i];
        const d = Math.hypot(prev.x - c.x, prev.y - c.y);
        if (d >= left) {
          const k = left / d;
          pts.push({ x: prev.x + (c.x - prev.x) * k, y: prev.y + (c.y - prev.y) * k });
          left = 0;
        } else {
          pts.push(c);
          left -= d;
        }
      }
      return pts;
    }

    function drawPackets() {
      for (const pk of packets) {
        const color = pk.waited ? colors.signal : colors.amber;
        const pts = tailPoints(pk);
        if (pts.length > 1) {
          const tail = pts[pts.length - 1];
          const grad = ctx.createLinearGradient(pk.x, pk.y, tail.x, tail.y);
          grad.addColorStop(0, rgba(color, 0.95));
          grad.addColorStop(1, rgba(color, 0));
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.75;
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
          ctx.stroke();
        }
        // Head: a small square; a waiting packet breathes
        const s = pk.waitLeft > 0 ? 3 + Math.sin(performance.now() / 90) * 0.8 : 2.5;
        ctx.fillStyle = rgba(color, 1);
        ctx.fillRect(pk.x - s, pk.y - s, s * 2, s * 2);
      }
      for (const r of rings) {
        const k = r.t / 0.9;
        ctx.strokeStyle = rgba(colors.signal, 0.55 * (1 - k));
        ctx.lineWidth = 1;
        ctx.strokeRect(r.x - 4 - k * 14, r.y - 4 - k * 14, 8 + k * 28, 8 + k * 28);
      }
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      drawDots();
      drawPackets();
    }

    function frame(t) {
      const dt = Math.min(0.05, (t - (last || t)) / 1000);
      last = t;
      step(dt);
      draw();
      raf = requestAnimationFrame(frame);
    }

    function start() {
      if (reduce || raf || !visible || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    }

    function stop() {
      cancelAnimationFrame(raf);
      raf = 0;
    }

    resize();
    // Begin with the field already populated, so the first frame isn't empty
    for (let i = 0; i < maxPackets; i++) spawn(Math.floor(rand() * cols * 0.9));
    for (let i = 0; i < 90; i++) step(1 / 30);
    draw();

    const ro = new ResizeObserver(() => {
      resize();
      draw();
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(canvas);

    const onVisibility = () => (document.hidden ? stop() : start());
    // Listen on the whole section, since the content above the canvas takes the pointer
    const host = canvas.closest("section") ?? canvas.parentElement;
    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer = { x: e.clientX - rect.left, y: e.clientY - rect.top, active: true };
    };
    const onLeave = () => {
      pointer = { ...pointer, active: false };
    };
    const onBurst = () => {
      for (let i = 0; i < 3 && packets.length < maxPackets + 10; i++) spawn();
    };

    document.addEventListener("visibilitychange", onVisibility);
    host?.addEventListener("pointermove", onMove);
    host?.addEventListener("pointerleave", onLeave);
    window.addEventListener("signal-burst", onBurst);
    start();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      host?.removeEventListener("pointermove", onMove);
      host?.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("signal-burst", onBurst);
    };
  }, [palette, spacing, maxPackets]);

  return <canvas ref={canvasRef} aria-hidden="true" className={`pointer-events-none block h-full w-full ${className}`} />;
}
