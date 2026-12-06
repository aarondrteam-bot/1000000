import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { PLACES, Place } from "./places";

export type Theme = { bg1: string; bg2: string; accent: string; text: string; warm: string };
export const ThemeCtx = React.createContext<Theme>({ bg1: "#050a1a", bg2: "#0b2a6b", accent: "#1e8aff", text: "#fff", warm: "#ffb020" });
export const useTheme = () => React.useContext(ThemeCtx);

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Muelle normalizado 0→1 a partir de `delay` frames. */
export function useSpring(delay = 0, damping = 12, stiffness = 140) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: { damping, stiffness, mass: 0.8 } });
}

export const Emoji: React.FC<{ name: string; size: number; style?: React.CSSProperties }> = ({ name, size, style }) => (
  <Img src={staticFile(`emoji/${name}.svg`)} style={{ width: size, height: size, ...style }} />
);

type Enter = "pop" | "left" | "right" | "top" | "bottom" | "fade" | "drop";
export type Motion = "float" | "bounce" | "shake" | "spin" | "pulse" | "walk" | "swing" | "none";

/** Transform de entrada + movimiento en reposo para un "actor". */
export function useActorTransform(enter: Enter = "pop", motion: Motion = "float", delay = 0, seed = 0) {
  const f = useCurrentFrame();
  const s = useSpring(delay, 11, 120);
  const t = Math.max(0, f - delay) / 30;
  let tx = 0, ty = 0, sc = 1, rot = 0, op = 1;
  switch (enter) {
    case "left": tx = interpolate(s, [0, 1], [-900, 0]); break;
    case "right": tx = interpolate(s, [0, 1], [900, 0]); break;
    case "top": ty = interpolate(s, [0, 1], [-1200, 0]); break;
    case "bottom": ty = interpolate(s, [0, 1], [1200, 0]); break;
    case "drop": ty = interpolate(s, [0, 1], [-700, 0]); rot = interpolate(s, [0, 1], [-25, 0]); break;
    case "fade": op = interpolate(f - delay, [0, 12], [0, 1], clamp); break;
    default: sc = s;
  }
  if (f < delay) op = 0;
  const ph = seed * 1.7;
  switch (motion) {
    case "float": ty += Math.sin(t * 2 + ph) * 18; rot += Math.sin(t * 1.3 + ph) * 3; break;
    case "bounce": ty -= Math.abs(Math.sin(t * 4 + ph)) * 50; break;
    case "shake": tx += Math.sin(t * 30) * 5 * (t < 0.5 ? 1 : 0); rot += Math.sin(t * 30) * 2 * (t < 0.5 ? 1 : 0); break;
    case "spin": rot += Math.sin(t * 2 + ph) * 10; break;
    case "pulse": sc *= 1 + Math.sin(t * 5 + ph) * 0.06; break;
    case "walk": tx += interpolate(t, [0, 4], [-120, 120], clamp); ty -= Math.abs(Math.sin(t * 8)) * 22; break;
    case "swing": rot += Math.sin(t * 3 + ph) * 12; break;
  }
  return { transform: `translate(${tx}px, ${ty}px) scale(${sc}) rotate(${rot}deg)`, opacity: op };
}

/** Fondo animado: degradado + manchas de luz + partículas, con zoom de cámara lento. */
export const Background: React.FC<{ kind?: string; seed?: number }> = ({ kind = "plain", seed = 0 }) => {
  const th = useTheme();
  const f = useCurrentFrame();
  const z = 1 + f * 0.0006;
  const stars = React.useMemo(() => Array.from({ length: 40 }, (_, i) => {
    const r = Math.sin(i * 999 + seed * 77) * 10000;
    const x = (r - Math.floor(r)) * 1080;
    const r2 = Math.sin(i * 123 + seed * 31) * 10000;
    return { x, y: (r2 - Math.floor(r2)) * 1920, s: 2 + (i % 4), p: i };
  }), [seed]);
  const sky =
    kind === "night" || kind === "space" ? `linear-gradient(180deg, #02030a 0%, ${th.bg1} 55%, ${th.bg2} 130%)` :
    kind === "nature" ? `linear-gradient(180deg, #0a2440 0%, #123d5c 50%, #0f5a4a 100%)` :
    kind === "warm" ? `linear-gradient(180deg, #1a0b1f 0%, #3a1430 55%, #6b2a1a 120%)` :
    `radial-gradient(circle at 50% 35%, ${th.bg2} 0%, ${th.bg1} 70%)`;
  if (PLACES.includes(kind)) return <Place kind={kind} />;
  if (kind === "bokeh" || kind === "wood" || kind === "sunset" || kind === "water") {
    return (
      <div style={{ position: "absolute", inset: -80, overflow: "hidden" }}>
        {kind === "bokeh" && <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 40%, #3f86c9 0%, #123a6b 60%, #071a33 100%)` }} />}
        {kind === "wood" && <Wood />}
        {kind === "sunset" && <Sunset />}
        {kind === "water" && <Water />}
        <Bokeh tint={kind === "wood" ? "#ffd59a" : "#ffffff"} seed={seed} />
      </div>
    );
  }
  return (
    <div style={{ position: "absolute", inset: -80, background: sky, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${z})` }}>
        <div style={{ position: "absolute", width: 900, height: 900, borderRadius: "50%", left: -200 + Math.sin(f / 60) * 60, top: 200,
          background: `radial-gradient(circle, ${th.accent}55 0%, transparent 65%)`, filter: "blur(20px)" }} />
        <div style={{ position: "absolute", width: 800, height: 800, borderRadius: "50%", right: -250, bottom: 150 + Math.cos(f / 70) * 60,
          background: `radial-gradient(circle, ${th.accent}33 0%, transparent 65%)`, filter: "blur(30px)" }} />
        {stars.map((s) => (
          <div key={s.p} style={{ position: "absolute", left: s.x, top: (s.y - f * (0.3 + (s.p % 3) * 0.2) + 1920) % 1920,
            width: s.s, height: s.s, borderRadius: "50%", background: "#fff", opacity: 0.25 + 0.35 * Math.abs(Math.sin(f / 20 + s.p)) }} />
        ))}
        {kind === "city" && <Skyline />}
        {kind === "office" && <Floor />}
        {kind === "nature" && <Hills />}
      </div>
    </div>
  );
};

const Skyline: React.FC = () => {
  const th = useTheme();
  const f = useCurrentFrame();
  const b = React.useMemo(() => Array.from({ length: 14 }, (_, i) => ({ w: 70 + ((i * 37) % 60), h: 250 + ((i * 89) % 420) })), []);
  let x = -40;
  return (
    <div style={{ position: "absolute", bottom: 0, left: -f * 0.4, width: 1400, height: 800 }}>
      {b.map((d, i) => { const left = x; x += d.w + 8; return (
        <div key={i} style={{ position: "absolute", left, bottom: 0, width: d.w, height: d.h, background: "#0a1430", borderTop: `3px solid ${th.accent}66` }}>
          {Array.from({ length: Math.floor(d.h / 60) }, (_, k) => (
            <div key={k} style={{ position: "absolute", left: 14, top: 20 + k * 60, width: d.w - 28, height: 18,
              background: (i + k + Math.floor(f / 45)) % 4 === 0 ? th.warm + "cc" : th.accent + "22" }} />
          ))}
        </div>); })}
    </div>
  );
};
const Floor: React.FC = () => {
  const th = useTheme();
  return <div style={{ position: "absolute", bottom: 0, width: "100%", height: 520, background: `linear-gradient(180deg, ${th.bg2}55, #02040c)`, borderTop: `4px solid ${th.accent}55` }} />;
};
const Hills: React.FC = () => (
  <svg style={{ position: "absolute", bottom: 0 }} width={1080} height={700} viewBox="0 0 1080 700">
    <path d="M0 400 Q 270 250 540 380 T 1080 330 V700 H0Z" fill="#0f4a3a" />
    <path d="M0 520 Q 300 420 600 520 T 1080 480 V700 H0Z" fill="#0b3329" />
  </svg>
);

/** Rótulo tipo "callout" de las referencias: pastilla oscura con borde y texto amarillos. */
export const Label: React.FC<{ text?: string; y?: number; delay?: number; color?: string; size?: number; x?: number }> = ({ text, y = 1560, delay = 6, color, size = 64, x }) => {
  const th = useTheme();
  const s = useSpring(delay, 13, 170);
  if (!text) return null;
  const c = color || th.warm;
  // ancho máximo ~760 px para que el zoom de cámara no lo corte
  const sz = Math.min(size, Math.max(34, 760 / (Math.max(8, String(text).length) * 0.68)));
  return (
    <div style={{ position: "absolute", top: y, left: x !== undefined ? x : 0, width: x !== undefined ? undefined : "100%", textAlign: "center",
      transform: `scale(${s})`, transformOrigin: "center" }}>
      <span style={{ fontFamily: "CaptionBold", fontSize: sz, color: c, background: "rgba(10,14,30,.88)", padding: "8px 30px",
        border: `5px solid ${c}`, borderRadius: 18, boxShadow: "0 10px 30px rgba(0,0,0,.45)", textTransform: "uppercase", whiteSpace: "nowrap" }}>{text}</span>
    </div>
  );
};

/** Fondos "fotográficos" ilustrados (desenfocados) inspirados en las referencias. */
const Bokeh: React.FC<{ tint: string; seed: number }> = ({ tint, seed }) => {
  const f = useCurrentFrame();
  const dots = React.useMemo(() => Array.from({ length: 18 }, (_, i) => {
    const r = (k: number) => { const v = Math.sin(i * 91.7 + seed * 13 + k) * 10000; return v - Math.floor(v); };
    return { x: r(1) * 1080, y: r(2) * 1920, s: 120 + r(3) * 260, o: 0.12 + r(4) * 0.3, sp: 0.2 + r(5) * 0.5 };
  }), [seed]);
  return (
    <>
      {dots.map((d, i) => (
        <div key={i} style={{ position: "absolute", left: d.x - d.s / 2, top: ((d.y - f * d.sp + 2200) % 2200) - 140, width: d.s, height: d.s,
          borderRadius: "50%", background: `radial-gradient(circle, ${tint} 0%, ${tint}00 70%)`, opacity: d.o, filter: "blur(6px)" }} />
      ))}
    </>
  );
};
const Wood: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(90deg, #5a3a22 0px, #6b4529 40px, #5d3c23 90px, #4e321d 140px)" }}>
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 45%, transparent 30%, rgba(0,0,0,.65) 100%)" }} />
  </div>
);
const Sunset: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #2b1a4a 0%, #a8436b 38%, #f08a5d 52%, #1b2440 53%, #0c1226 100%)" }} />
      <div style={{ position: "absolute", left: 340, top: 820, width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, #ffe2a8 0%, #ffb36b55 45%, transparent 70%)" }} />
      <svg style={{ position: "absolute", left: 0, top: 1010 }} width={1080} height={910}>
        <path d="M480 0 L600 0 L1080 910 L0 910 Z" fill="#232a3f" />
        {Array.from({ length: 8 }, (_, i) => { const t = ((i / 8 + f / 90) % 1); const yy = t * t * 910; const w = 4 + t * 18; return (
          <rect key={i} x={540 - w / 2} y={yy} width={w} height={20 + t * 90} fill="#ffd36b" opacity={0.9} />); })}
      </svg>
    </>
  );
};
const Water: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #7fd3f7 0%, #1d8fd6 40%, #0a4f99 100%)" }} />
      {Array.from({ length: 14 }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: (i * 167) % 1080, top: ((1920 - ((f * (3 + (i % 4)) + i * 211) % 2100))), width: 26 + (i % 3) * 14,
          height: 26 + (i % 3) * 14, borderRadius: "50%", border: "3px solid rgba(255,255,255,.75)", background: "rgba(255,255,255,.15)" }} />
      ))}
      <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(115deg, rgba(255,255,255,.07) 0 30px, transparent 30px 110px)",
        transform: `translateX(${Math.sin(f / 25) * 40}px)` }} />
    </>
  );
};


// Rayos giratorios detrás del objeto clave (visual.burst): énfasis en el momento del giro o del dato.
export const Burst: React.FC<{ color?: string }> = ({ color }) => {
  const f = useCurrentFrame();
  const th = useTheme();
  const s = interpolate(f, [0, 8], [0.3, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 540 - 1500, top: 1150 - 1500, width: 3000, height: 3000, zIndex: 0, opacity: 0.5,
      transform: `scale(${s}) rotate(${f * 0.7}deg)`, borderRadius: "50%",
      background: `repeating-conic-gradient(${color || th.warm} 0deg 9deg, transparent 9deg 18deg)`,
      WebkitMaskImage: "radial-gradient(circle, #000 0%, #000 30%, transparent 62%)" }} />
  );
};


export const ease = Easing.bezier(0.22, 1, 0.36, 1);
