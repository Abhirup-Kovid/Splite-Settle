import { useEffect, useRef, useState } from "react";
import {
  getIntroMuted,
  playAssembleSound,
  playShatterSound,
  setIntroMuted,
  stopIntroAudio,
  unlockIntroAudio,
} from "../utils/shatterSound";
import "../styles/shatterIntro.css";

const BEATS = [
  {
    segments: [{ text: "Welcome", color: "#F2F1ED" }],
    assembleMs: 380,
    holdMs: 300,
    shatterMs: 320,
    fontScale: 0.14,
    maxFont: 120,
    cols: 16,
    rows: 6,
  },
  {
    segments: [{ text: "to", color: "#D5CFC7" }],
    assembleMs: 280,
    holdMs: 240,
    shatterMs: 300,
    fontScale: 0.115,
    maxFont: 94,
    cols: 8,
    rows: 5,
  },
  {
    segments: [
      { text: "Split ", color: "#F2F1ED" },
      { text: "Settle", color: "#D4AF37" },
    ],
    assembleMs: 440,
    holdMs: 680,
    shatterMs: 560,
    fontScale: 0.145,
    maxFont: 136,
    cols: 20,
    rows: 7,
    isHero: true,
  },
];

const GLINT_COLORS = [
  "rgba(212, 175, 55, 0.95)",  // Gold
  "rgba(229, 198, 107, 0.92)", // Champagne Gold
  "rgba(158, 0, 28, 0.92)",    // Vibrant Crimson
  "rgba(242, 241, 237, 0.8)",  // Soft Pearl
];

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInCubic = (t) => t * t * t;
const clamp01 = (v) => Math.max(0, Math.min(1, v));

function buildBeatMesh(beat, width, height, dpr) {
  const off = document.createElement("canvas");
  off.width = Math.ceil(width * dpr);
  off.height = Math.ceil(height * dpr);
  const ctx = off.getContext("2d", { willReadFrequently: true });
  ctx.scale(dpr, dpr);

  const fontSize = Math.max(48, Math.min(width * beat.fontScale, beat.maxFont));
  const font = `800 ${fontSize}px ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
  ctx.font = font;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";

  const totalWidth = beat.segments.reduce((acc, seg) => acc + ctx.measureText(seg.text).width, 0);
  let cursorX = (width - totalWidth) / 2;
  const centerY = height / 2;

  for (const seg of beat.segments) {
    ctx.save();
    if (seg.color === "#D4AF37") {
      ctx.shadowColor = "rgba(212, 175, 55, 0.5)";
      ctx.shadowBlur = 28;
    } else {
      ctx.shadowColor = "rgba(113, 0, 20, 0.45)";
      ctx.shadowBlur = 18;
    }
    ctx.fillStyle = seg.color;
    ctx.fillText(seg.text, cursorX, centerY);
    ctx.restore();
    cursorX += ctx.measureText(seg.text).width;
  }

  const padX = 28;
  const padY = fontSize * 0.65;
  const minX = Math.max(0, (width - totalWidth) / 2 - padX);
  const maxX = Math.min(width, (width + totalWidth) / 2 + padX);
  const minY = Math.max(0, centerY - padY);
  const maxY = Math.min(height, centerY + padY);
  const boxW = Math.max(1, maxX - minX);
  const boxH = Math.max(1, maxY - minY);

  const { cols, rows } = beat;
  const stepX = boxW / cols;
  const stepY = boxH / rows;
  const grid = [];

  for (let r = 0; r <= rows; r++) {
    const row = [];
    for (let c = 0; c <= cols; c++) {
      const isEdgeX = c === 0 || c === cols;
      const isEdgeY = r === 0 || r === rows;
      const jx = isEdgeX ? 0 : (Math.random() - 0.5) * stepX * 0.62;
      const jy = isEdgeY ? 0 : (Math.random() - 0.5) * stepY * 0.62;
      row.push({
        x: minX + c * stepX + jx,
        y: minY + r * stepY + jy,
      });
    }
    grid.push(row);
  }

  const imgData = ctx.getImageData(0, 0, off.width, off.height).data;
  const hasVisiblePixels = (p1, p2, p3) => {
    const tMinX = Math.max(0, Math.floor(Math.min(p1.x, p2.x, p3.x) * dpr));
    const tMaxX = Math.min(off.width - 1, Math.ceil(Math.max(p1.x, p2.x, p3.x) * dpr));
    const tMinY = Math.max(0, Math.floor(Math.min(p1.y, p2.y, p3.y) * dpr));
    const tMaxY = Math.min(off.height - 1, Math.ceil(Math.max(p1.y, p2.y, p3.y) * dpr));
    const stride = Math.max(2, Math.round(3 * dpr));

    for (let y = tMinY; y <= tMaxY; y += stride) {
      for (let x = tMinX; x <= tMaxX; x += stride) {
        if (imgData[(y * off.width + x) * 4 + 3] > 20) return true;
      }
    }
    return false;
  };

  const shards = [];
  const createShard = (p1, p2, p3) => {
    if (!hasVisiblePixels(p1, p2, p3)) return;
    const cx = (p1.x + p2.x + p3.x) / 3;
    const cy = (p1.y + p2.y + p3.y) / 3;
    const dx = cx - width / 2;
    const dy = cy - centerY;
    const dist = Math.hypot(dx, dy) || 1;
    const burst = (beat.isHero ? 160 : 105) + Math.random() * (beat.isHero ? 140 : 85);

    shards.push({
      p1,
      p2,
      p3,
      cx,
      cy,
      vx: (dx / dist) * burst + (Math.random() - 0.5) * 90,
      vy: (dy / dist) * burst + (Math.random() - 0.5) * 90,
      rot: (Math.random() - 0.5) * 2.2,
      delay: clamp01((cx - minX) / boxW),
      glintColor: GLINT_COLORS[Math.floor(Math.random() * GLINT_COLORS.length)],
      hasGlint: Math.random() < 0.45,
    });
  };

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const tl = grid[r][c];
      const tr = grid[r][c + 1];
      const bl = grid[r + 1][c];
      const br = grid[r + 1][c + 1];

      if ((r + c) % 2 === 0) {
        createShard(tl, tr, br);
        createShard(tl, br, bl);
      } else {
        createShard(tl, tr, bl);
        createShard(tr, br, bl);
      }
    }
  }

  return { offscreen: off, shards };
}

export default function ShatterIntro({ onComplete }) {
  const canvasRef = useRef(null);
  const backdropRef = useRef(null);
  const completedRef = useRef(false);
  const [exiting, setExiting] = useState(false);
  const [muted, setMuted] = useState(() => getIntroMuted());

  const finishIntro = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  };

  const handleSkip = () => {
    if (exiting || completedRef.current) return;
    stopIntroAudio();
    setExiting(true);
    setTimeout(finishIntro, 220);
  };

  const toggleMute = (e) => {
    e.stopPropagation();
    const next = !muted;
    setMuted(next);
    setIntroMuted(next);
    if (!next) unlockIntroAudio();
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") handleSkip();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [exiting]);

  useEffect(() => {
    unlockIntroAudio();

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = setTimeout(handleSkip, 850);
      return () => clearTimeout(t);
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.ceil(width * dpr);
    canvas.height = Math.ceil(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext("2d");

    const meshes = BEATS.map((beat) => buildBeatMesh(beat, width, height, dpr));

    let cursor = 0;
    const timeline = BEATS.map((beat, index) => {
      const start = cursor;
      const assembleEnd = start + beat.assembleMs;
      const holdEnd = assembleEnd + beat.holdMs;
      const end = holdEnd + beat.shatterMs;
      cursor = end;
      return {
        beat,
        mesh: meshes[index],
        start,
        assembleEnd,
        holdEnd,
        end,
        playedAssemble: false,
        playedShatter: false,
      };
    });
    const totalDuration = cursor;

    let rafId = null;
    const startTime = performance.now();

    const drawShards = (mesh, progress, mode) => {
      const { offscreen, shards } = mesh;
      const stagger = 0.28;

      for (let i = 0; i < shards.length; i++) {
        const s = shards[i];
        const localT = clamp01((progress - s.delay * stagger) / (1 - stagger));

        let tx = 0;
        let ty = 0;
        let angle = 0;
        let scale = 1;
        let alpha = 1;
        let edgeAlpha = 0;

        if (mode === "assemble") {
          const inv = 1 - easeOutCubic(localT);
          tx = s.vx * inv * 0.55;
          ty = s.vy * inv * 0.55;
          angle = s.rot * inv * 0.7;
          scale = 1 - inv * 0.18;
          alpha = clamp01(localT * 1.6);
          edgeAlpha = Math.sin(localT * Math.PI) * 0.75;
        } else {
          const e = easeInCubic(localT);
          tx = s.vx * e;
          ty = s.vy * e;
          angle = s.rot * e;
          scale = 1 + e * 0.12;
          alpha = 1 - e;
          edgeAlpha = Math.sin(clamp01(localT * 1.4) * Math.PI) * 0.9;
        }

        if (alpha <= 0.01) continue;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(s.cx + tx, s.cy + ty);
        ctx.rotate(angle);
        ctx.scale(scale, scale);
        ctx.translate(-s.cx, -s.cy);

        ctx.beginPath();
        ctx.moveTo(s.p1.x, s.p1.y);
        ctx.lineTo(s.p2.x, s.p2.y);
        ctx.lineTo(s.p3.x, s.p3.y);
        ctx.closePath();

        ctx.save();
        ctx.clip();
        ctx.drawImage(offscreen, 0, 0, width, height);

        if (s.hasGlint && edgeAlpha > 0.08) {
          ctx.fillStyle = s.glintColor;
          ctx.globalAlpha = alpha * edgeAlpha * 0.22;
          ctx.fill();
        }
        ctx.restore();

        if (edgeAlpha > 0.04) {
          ctx.strokeStyle = s.glintColor;
          ctx.globalAlpha = alpha * edgeAlpha * 0.65;
          ctx.lineWidth = 0.85;
          ctx.stroke();
        }

        ctx.restore();
      }
    };

    const render = (now) => {
      const elapsed = now - startTime;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Smoothly fade the CSS backdrop out during the final shatter
      const last = timeline[timeline.length - 1];
      let backdropAlpha = 1;
      if (elapsed > last.holdEnd) {
        const fadeT = clamp01((elapsed - last.holdEnd) / last.beat.shatterMs);
        backdropAlpha = 1 - easeInCubic(fadeT);
      }
      if (backdropRef.current) {
        backdropRef.current.style.opacity = String(backdropAlpha);
      }

      const current = timeline.find((item) => elapsed >= item.start && elapsed < item.end);
      if (current) {
        if (elapsed < current.assembleEnd) {
          if (!current.playedAssemble) {
            current.playedAssemble = true;
            playAssembleSound({
              isHero: Boolean(current.beat.isHero),
              durationMs: current.beat.assembleMs,
            });
          }
          const p = (elapsed - current.start) / current.beat.assembleMs;
          drawShards(current.mesh, p, "assemble");
        } else if (elapsed < current.holdEnd) {
          ctx.drawImage(current.mesh.offscreen, 0, 0, width, height);
        } else {
          if (!current.playedShatter) {
            current.playedShatter = true;
            playShatterSound({ isHero: Boolean(current.beat.isHero) });
          }
          const p = (elapsed - current.holdEnd) / current.beat.shatterMs;
          drawShards(current.mesh, p, "shatter");
        }
      }

      if (elapsed >= totalDuration) {
        finishIntro();
        return;
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      onClick={handleSkip}
      className={`ss-intro-stage cursor-pointer select-none transition-opacity duration-200 ${
        exiting ? "opacity-0" : "opacity-100"
      }`}
    >
      {/* Vibrant Crimson-Obsidian Backdrop Layers */}
      <div ref={backdropRef} className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="ss-intro-aurora" />
        <div className="ss-intro-grid" />
        <div className="ss-intro-ring" />
        <div className="ss-intro-beam" />
        <div className="ss-intro-vignette" />
        <div className="ss-intro-hairline-top" />
        <div className="ss-intro-hairline-bottom" />
      </div>

      {/* Top-Left Subtle Brand Telemetry */}
      <div className="pointer-events-none absolute top-6 left-6 z-20 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-[#D4AF37]/80">
        <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF37] shadow-[0_0_8px_rgba(212,175,55,0.95)]" />
        <span>Split Settle // Ledger</span>
      </div>

      {/* Transparent Shatter Typography Canvas */}
      <canvas ref={canvasRef} className="relative z-10 block w-full h-full" />

      {/* Frosted Controls Pill (Bottom Right) */}
      <div className="fixed bottom-6 right-6 z-20 inline-flex items-center gap-3.5 rounded-full border border-[#D4AF37]/25 bg-[#161213]/80 backdrop-blur-md px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#D5CFC7] shadow-lg shadow-black/60">
        <button
          type="button"
          onClick={toggleMute}
          className="hover:text-[#D4AF37] transition-colors cursor-pointer"
        >
          {muted ? "Sound Off" : "Sound On"}
        </button>
        <span className="text-[#D4AF37]/35">•</span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleSkip();
          }}
          className="hover:text-[#D4AF37] transition-colors cursor-pointer"
        >
          Skip →
        </button>
      </div>
    </div>
  );
}