import React from "react";
import { Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Background, Burst, Emoji, Label, clamp, ease, useActorTransform, useSpring } from "./lib";

// Personaje "stickman" 2D (el estilo que más rinde en los tutoriales analizados: personaje simple
// sobre escenario, haciendo literalmente lo que dice la voz). Todo en SVG, sin IA ni cuentas.
type V = Record<string, any>;
const dur = (v: V) => Math.round((v.__dur || 3) * 30);

// Ángulos en grados desde la vertical hacia abajo; positivo = hacia donde mira el personaje.
// [hombro, codo] para cada brazo (delante, detrás) y [cadera, rodilla] para cada pierna.
type Pose = { fa: [number, number]; ba: [number, number]; fl: [number, number]; bl: [number, number]; lean?: number; tilt?: number };
const POSES: Record<string, Pose> = {
  stand:     { fa: [12, 4],    ba: [-12, -4],   fl: [8, 0],   bl: [-8, 0] },
  point:     { fa: [95, 90],   ba: [-10, -4],   fl: [10, 0],  bl: [-8, 0], lean: 4 },
  think:     { fa: [35, 160],  ba: [25, 95],    fl: [6, 0],   bl: [-6, 0], tilt: 10 },
  shock:     { fa: [150, 175], ba: [-150, -175], fl: [16, 0], bl: [-16, 0], lean: -6 },
  celebrate: { fa: [155, 165], ba: [-155, -165], fl: [14, -10], bl: [-14, 10] },
  sad:       { fa: [4, 0],     ba: [-4, 0],     fl: [4, 0],   bl: [-4, 0], lean: 10, tilt: 18 },
  hold:      { fa: [55, 100],  ba: [-10, -4],   fl: [8, 0],   bl: [-8, 0] },
  shrug:     { fa: [45, 135],  ba: [-45, -135], fl: [8, 0],   bl: [-8, 0], tilt: -8 },
  angry:     { fa: [40, 120],  ba: [-40, -120], fl: [18, 0],  bl: [-18, 0], lean: 8 },
  sit:       { fa: [30, 70],   ba: [-20, 40],   fl: [90, 0],  bl: [80, 0] },
};
const L = { upper: 82, fore: 76, thigh: 98, shin: 92, torso: 170, head: 72 };

function limb(x: number, y: number, a1: number, a2: number, l1: number, l2: number) {
  const r = Math.PI / 180;
  const ex = x + Math.sin(a1 * r) * l1, ey = y + Math.cos(a1 * r) * l1;
  const hx = ex + Math.sin(a2 * r) * l2, hy = ey + Math.cos(a2 * r) * l2;
  return { ex, ey, hx, hy, d: `M${x},${y} L${ex},${ey} L${hx},${hy}` };
}

const Face: React.FC<{ mood: string; blink: boolean; talk?: number }> = ({ mood, blink, talk }) => {
  const eyeH = blink ? 2 : mood === "shock" ? 15 : 10;
  const mouth =
    talk != null && (mood === "happy" || mood === "neutral") ? <ellipse cx={0} cy={22} rx={mood === "happy" ? 20 : 15} ry={3 + talk * 15} fill="#111" /> :
    mood === "happy" ? <path d="M-22,14 Q0,36 22,14" fill="none" stroke="#111" strokeWidth={7} strokeLinecap="round" /> :
    mood === "sad" ? <path d="M-20,28 Q0,10 20,28" fill="none" stroke="#111" strokeWidth={7} strokeLinecap="round" /> :
    mood === "shock" ? <ellipse cx={0} cy={22} rx={13} ry={17} fill="#111" /> :
    mood === "angry" ? <path d="M-20,24 L20,24" stroke="#111" strokeWidth={7} strokeLinecap="round" /> :
    <path d="M-16,20 L16,20" stroke="#111" strokeWidth={7} strokeLinecap="round" />;
  return (
    <g>
      <ellipse cx={-20} cy={-8} rx={8} ry={eyeH} fill="#111" />
      <ellipse cx={20} cy={-8} rx={8} ry={eyeH} fill="#111" />
      {mood === "angry" && <><path d="M-34,-30 L-8,-20" stroke="#111" strokeWidth={7} strokeLinecap="round" /><path d="M34,-30 L8,-20" stroke="#111" strokeWidth={7} strokeLinecap="round" /></>}
      {mood === "sad" && <><path d="M-32,-26 L-10,-30" stroke="#111" strokeWidth={6} strokeLinecap="round" /><path d="M32,-26 L10,-30" stroke="#111" strokeWidth={6} strokeLinecap="round" /></>}
      {mouth}
    </g>
  );
};

export const Stickman: React.FC<{ s: V; i: number; d: number }> = ({ s, i, d }) => {
  const f = useCurrentFrame();
  const delay = s.delay ?? i * 6;
  const face = s.face === "left" ? -1 : 1;
  const scale = s.scale || 1.65;
  const ground = s.y ?? 1700;
  const walking = s.walk_to != null;
  const walkEnd = Math.max(10, d * 0.6);
  const x = walking ? interpolate(f, [delay, delay + walkEnd], [s.x ?? 540, s.walk_to], { ...clamp, easing: ease }) : (s.x ?? 540);
  const isWalking = walking && f < delay + walkEnd;
  const enter = useActorTransform(walking ? "fade" : (s.enter || "pop"), "none", delay, i);
  const base = POSES[s.pose] || POSES.stand;
  let p: Pose = base;
  if (isWalking || s.pose === "walk" || s.pose === "run") {
    const run = s.pose === "run";
    const sw = Math.sin((f - delay) / (run ? 3 : 4.5)) * (run ? 45 : 28);
    p = { fa: [sw, sw + (run ? 70 : 20)], ba: [-sw, -sw + (run ? 70 : 20)], fl: [-sw, -sw > 0 ? 0 : -sw * 0.9], bl: [sw, sw > 0 ? 0 : sw * 0.9], lean: run ? 14 : 4 };
  }
  // MOVIMIENTO CONSTANTE (nunca un personaje quieto): gesticula con los brazos, cambia el peso de pierna,
  // se balancea y mueve la cabeza, como alguien que habla o reacciona.
  if (!isWalking && s.pose !== "walk" && s.pose !== "run") {
    const g = Math.sin(f / 6 + i * 2), g2 = Math.sin(f / 9 + i);
    const amp = s.pose === "point" ? 10 : s.pose === "celebrate" ? 16 : s.pose === "shock" ? 8 : s.pose === "think" ? 4 : 9;
    p = { ...p,
      fa: [p.fa[0] + g * amp, p.fa[1] + g * amp * 1.4],
      ba: [p.ba[0] - g2 * amp * 0.7, p.ba[1] - g2 * amp],
      fl: [p.fl[0] + g2 * 3, p.fl[1]], bl: [p.bl[0] - g2 * 3, p.bl[1]],
      lean: (p.lean || 0) + Math.sin(f / 11 + i) * 4,
      tilt: (p.tilt || 0) + Math.sin(f / 8 + i * 3) * 6 };
  }
  // pequeños movimientos de vida: respiración, rebote al celebrar, temblor al asustarse
  const breathe = Math.sin(f / 9 + i) * 3;
  const bounce = s.pose === "celebrate" ? -Math.abs(Math.sin(f / 5)) * 26 : isWalking ? -Math.abs(Math.sin((f - delay) / 4.5)) * 8 : 0;
  const jitter = s.shiver ? Math.sin(f * 3.1) * 6 : s.pose === "shock" ? Math.sin(f * 2.2) * (f - delay < 16 ? 7 : 2.5) : s.pose === "angry" ? Math.sin(f * 1.6) * 3 : 0;
  const blink = (f + i * 37) % 95 < 3;
  const mood = s.mood || (s.pose === "celebrate" ? "happy" : s.pose === "shock" ? "shock" : s.pose === "sad" ? "sad" : s.pose === "angry" ? "angry" : "neutral");

  const sitting = s.pose === "sit";
  const hipY = -(L.thigh + L.shin) + (sitting ? L.thigh * 0.9 : 0);
  const neckY = hipY - L.torso + breathe;
  const shoulderY = neckY + 22;
  const lean = p.lean || 0;
  const r = Math.PI / 180;
  const nx = Math.sin(lean * r) * L.torso;
  const fa = limb(nx, shoulderY, p.fa[0], p.fa[1], L.upper, L.fore);
  const ba = limb(nx, shoulderY, p.ba[0], p.ba[1], L.upper, L.fore);
  const fl = limb(0, hipY, p.fl[0], p.fl[1], L.thigh, L.shin);
  const bl = limb(0, hipY, p.bl[0], p.bl[1], L.thigh, L.shin);
  const headX = nx + Math.sin(lean * r) * 30, headY = neckY - L.head + 4;
  const body = `M0,${hipY} L${nx},${neckY}`;
  const nova = s.char === "nova";
  const atlas = s.char === "atlas"; // mascota del canal de mapas: chaleco naranja + salacot de explorador
  const vest = nova ? "#2f7bff" : atlas ? "#f28c28" : null;
  const color = s.color || "#ffffff";
  const W = 520, H = 640;
  const stroke = (dd: string, k: string) => (
    <g key={k}>
      <path d={dd} fill="none" stroke="#111" strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" />
      <path d={dd} fill="none" stroke={color} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
  const propSize = s.prop?.size || 170;
  return (
    <div style={{ position: "absolute", left: x - (W * scale) / 2 + jitter, top: ground - H * scale + bounce, width: W * scale, height: H * scale, ...enter }}>
      <svg viewBox={`${-W / 2} ${-H + 20} ${W} ${H}`} width={W * scale} height={H * scale} style={{ overflow: "visible", filter: "drop-shadow(0 18px 18px rgba(0,0,0,.45))" }}>
        <ellipse cx={0} cy={4} rx={90} ry={16} fill="rgba(0,0,0,.28)" />
        <g transform={`scale(${face},1)`}>
          {stroke(ba.d, "ba")}
          {stroke(bl.d, "bl")}
          {s.wear === "vest" ? (
            <g>
              {/* chaleco acolchado negro; con heat: paneles de calor rojos que laten */}
              <path d={body} fill="none" stroke="#111" strokeWidth={96} strokeLinecap="round" />
              <path d={body} fill="none" stroke="#2a2a2e" strokeWidth={80} strokeLinecap="round" />
              {[0.3, 0.55, 0.8].map((t) => <path key={t} d={`M${nx * t - 36},${hipY + (neckY - hipY) * t} l72,0`} stroke="#111" strokeWidth={5} />)}
              {s.heat && <g opacity={0.75 + 0.25 * Math.sin(f / 4)}>
                <path d={body} fill="none" stroke="#ff3b1c" strokeWidth={46} strokeLinecap="round" opacity={0.55} style={{ filter: "blur(10px)" }} />
                {[0.25, 0.45, 0.65].map((t) => <path key={t} d={`M${nx * t - 22},${hipY + (neckY - hipY) * t} q11,-12 22,0 t22,0`} fill="none" stroke="#ffb199" strokeWidth={6} strokeLinecap="round" />)}
              </g>}
            </g>
          ) : vest ? (
            <g>
              <path d={body} fill="none" stroke="#111" strokeWidth={66} strokeLinecap="round" />
              <path d={body} fill="none" stroke={vest} strokeWidth={50} strokeLinecap="round" />
              {nova && <path d={`M${nx * 0.5 - 14},${(hipY + neckY) / 2 - 10} l14,-14 l14,14`} fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />}
              {atlas && <circle cx={nx * 0.5} cy={(hipY + neckY) / 2 - 8} r={11} fill="#fff" stroke="#111" strokeWidth={5} />}
            </g>
          ) : stroke(body, "body")}
          {stroke(fl.d, "fl")}
          <g transform={`rotate(${(p.tilt || 0)} ${headX} ${headY})`}>
            {nova && <>
              <path d={`M${headX},${headY - L.head} L${headX + 8},${headY - L.head - 46}`} stroke="#111" strokeWidth={8} strokeLinecap="round" />
              <polygon transform={`translate(${headX + 8},${headY - L.head - 58}) rotate(${Math.sin(f / 6) * 12})`}
                points="0,-24 7,-8 24,-7 11,4 15,22 0,12 -15,22 -11,4 -24,-7 -7,-8" fill="#ffd23f" stroke="#111" strokeWidth={5} strokeLinejoin="round" />
            </>}
            <circle cx={headX} cy={headY} r={L.head} fill={color} stroke="#111" strokeWidth={8} />
            {nova && <path d={`M${headX - L.head + 4},${headY - 18} Q${headX},${headY - L.head - 26} ${headX + L.head - 4},${headY - 18}`} fill="#2f7bff" stroke="#111" strokeWidth={7} />}
            {atlas && <g>
              <path d={`M${headX - L.head + 2},${headY - 22} Q${headX},${headY - L.head - 62} ${headX + L.head - 2},${headY - 22} Z`} fill="#d9b779" stroke="#111" strokeWidth={7} strokeLinejoin="round" />
              <path d={`M${headX - L.head + 6},${headY - 30} L${headX + L.head - 6},${headY - 30}`} stroke="#8a5a2b" strokeWidth={10} />
              <ellipse cx={headX} cy={headY - 22} rx={L.head + 30} ry={13} fill="#d9b779" stroke="#111" strokeWidth={7} />
            </g>}
            <g transform={`translate(${headX + 6},${headY}) scale(${face},1)`}><Face mood={mood} blink={blink} talk={(s.talk ?? (nova || atlas)) ? Math.abs(Math.sin(f / 2.3 + i)) * (0.55 + 0.45 * Math.sin(f / 7)) : undefined} /></g>
          </g>
          {stroke(fa.d, "fa")}
        </g>
      </svg>
      {s.prop?.emoji && (
        <div style={{ position: "absolute", left: (W / 2 + fa.hx * face) * scale - propSize / 2, top: (H - 20 + fa.hy) * scale - propSize / 2 }}>
          <Emoji name={s.prop.emoji} size={propSize} />
        </div>
      )}
      {s.prop?.img && (
        <div style={{ position: "absolute", left: (W / 2 + fa.hx * face) * scale - propSize / 2, top: (H - 20 + fa.hy) * scale - propSize / 2 }}>
          <Img src={staticFile(s.prop.img)} style={{ width: propSize, height: propSize, objectFit: "contain", filter: "drop-shadow(0 12px 14px rgba(0,0,0,.5))" }} />
        </div>
      )}
      {s.thought?.emoji && <Thought emoji={s.thought.emoji} x={(W / 2 + headX * face + 175 * face) * scale} y={(H - 20 + headY) * scale - 20} delay={delay + 8} />}
    </div>
  );
};

const Thought: React.FC<{ emoji: string; x: number; y: number; delay: number }> = ({ emoji, x, y, delay }) => {
  const s = useSpring(delay, 12, 160);
  return (
    <div style={{ position: "absolute", left: x - 135, top: y - 135, width: 270, height: 270, borderRadius: "50%", background: "#fff", border: "6px solid #111",
      display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${s})`, boxShadow: "0 10px 24px rgba(0,0,0,.35)" }}>
      <Emoji name={emoji} size={175} />
    </div>
  );
};

// Escena: uno o dos personajes en un escenario contextual, más objetos opcionales.
export const StickScene: React.FC<{ v: V }> = ({ v }) => {
  const d = dur(v);
  const figs: V[] = (v.figures || [{ pose: "stand" }]).slice(0, 3);
  const actors: V[] = (v.actors || []).slice(0, 3);
  return (
    <>
      <Background kind={v.background} seed={v.__i} />
      {v.burst && <Burst color={v.burst === true ? undefined : v.burst} />}
      {actors.map((a, i) => <Prop key={"a" + i} a={a} i={i} />)}
      {figs.map((s, i) => <Stickman key={i} s={s} i={i} d={d} />)}
      <Label text={v.label} />
    </>
  );
};
const Prop: React.FC<{ a: V; i: number }> = ({ a, i }) => {
  const size = a.size || 260;
  const t = useActorTransform(a.enter || "pop", a.motion || "float", a.delay ?? 6 + i * 6, i + 3);
  return (
    <div style={{ position: "absolute", left: (a.x ?? 800) - size / 2, top: (a.y ?? 1250) - size / 2, width: size, height: size, ...t }}>
      <Emoji name={a.emoji} size={size} style={{ filter: "drop-shadow(0 20px 24px rgba(0,0,0,.45))" }} />
    </div>
  );
};
