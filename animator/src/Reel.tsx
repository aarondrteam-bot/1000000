import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import { SCENES } from "./scenes";
import { ThemeCtx, Theme, clamp, useSpring, Label } from "./lib";
import { Snow } from "./product";

type Word = { text: string; start: number; end: number };
export type ReelProps = {
  fps: number;
  duration: number;
  hook: string;
  theme: Theme;
  captions: { y: number; size: number };
  audio: string | null;
  music: string | null;
  musicVolume: number;
  handle: string;
  sfx?: { hit?: string; whoosh?: string; riser?: string };
  scenes: { start: number; end: number; visual: Record<string, any> }[];
  groups: { start: number; end: number; words: Word[] }[];
};

const FONTS = [
  ["Caption", "fonts/Poppins-SemiBold.ttf"],
  ["CaptionBold", "fonts/Poppins-ExtraBold.ttf"],
  ["Hook", "fonts/Anton-Regular.ttf"],
];
function useFonts() {
  const [h] = React.useState(() => delayRender("fonts"));
  React.useEffect(() => {
    Promise.all(FONTS.map(([n, p]) => new FontFace(n, `url(${staticFile(p)})`).load().then((ff) => (document as any).fonts.add(ff))))
      .catch(() => null).finally(() => continueRender(h));
  }, [h]);
}

// Cámara: cada escena hace un empuje lento (zoom + paneo) como en las referencias,
// y entra con un corte rápido (fundido de 4 frames + pequeño "whip").
// Encuadres por plano: general, primer plano centrado, primer plano a un lado... El empuje es suave
// (sin efectos raros) y cada plano dura como mucho 2 s: si la frase es más larga, se corta a otro encuadre.
// Cada toma empuja la cámara de forma visible (zoom + paneo) para que siempre haya movimiento.
const SHOTS = [
  { z: [1.0, 1.07], x: [0, -12], y: [0, -20] },
  { z: [1.1, 1.17], x: [10, -10], y: [-30, -50] },
  { z: [1.06, 1.12], x: [-30, 0], y: [-10, -20] },
  { z: [1.13, 1.19], x: [25, 5], y: [-50, -65] },
];
// Planos marcados para escenas con personajes: el cambio general -> primer plano se percibe como un corte de toma real.
const STRONG = [
  { z: [1.0, 1.07], x: [0, -15], y: [0, -20] },
  { z: [1.34, 1.42], x: [10, -10], y: [-60, -80] },
  { z: [1.16, 1.23], x: [80, 50], y: [-20, -35] },
  { z: [1.22, 1.29], x: [-80, -50], y: [-40, -55] },
];
const MAX_SHOT = 50; // como mucho ~1,7 s por toma: más largo, se corta a otro encuadre
const Scene: React.FC<{ v: Record<string, any>; handle: string; len: number }> = ({ v, handle, len }) => {
  const f = useCurrentFrame();
  const C = SCENES[v.type] || SCENES.actors;
  const n = Math.max(1, Math.ceil(len / MAX_SHOT));
  const shotLen = len / n;
  const k = Math.min(n - 1, Math.floor(f / shotLen));
  const set = v.type === "stick" || v.type === "actors" ? STRONG : SHOTS;
  const cam = v.camera === "static" || v.type === "battle3d" ? { z: [1, 1], x: [0, 0], y: [0, 0] } : set[((v.__i || 0) + k) % set.length];
  const p = interpolate(f - k * shotLen, [0, shotLen], [0, 1], clamp);
  const z = interpolate(p, [0, 1], cam.z);
  const x = interpolate(p, [0, 1], cam.x);
  const y = interpolate(p, [0, 1], cam.y);
  // v2: cada corte entra con un "golpe" de zoom (1,12 -> 1 en 6 fotogramas) y un pequeño latigazo lateral alterno;
  // las escenas con impacto (sfx "hit" o sello) añaden sacudida y un destello blanco de 5 fotogramas.
  const first = v.__i === 0 || v.type === "battle3d";
  const punch = first ? 1 : interpolate(f, [0, 6], [1.12, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const whip = first ? 0 : interpolate(f, [0, 6], [(v.__i % 2 ? 1 : -1) * 46, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const impact = !first && (v.sfx === "hit" || v.sfx === "riser" || v.type === "stamp" || v.impact);
  const shake = impact && f < 12 ? Math.sin(f * 2.6) * (12 - f) * 1.5 : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${x + whip + shake}px, ${y - shake * 0.6}px) scale(${z * punch})`, transformOrigin: "50% 60%" }}>
        {/* La primera escena arranca ya montada (fotograma 0 = lo que se ve en el feed: nunca vacío) y las demás
            entran con el objeto ya asomando, para que ningún corte muestre un fondo vacío. */}
        <Sequence from={-(v.__i === 0 ? 16 : 4)} layout="none">
          <C v={{ ...v, __dur: len / 30 }} handle={handle} />
          {v.snow && <Snow seed={v.__i} />}
          {v.callout && <Label text={v.callout} y={v.callout_y || 1520} delay={v.__i === 0 ? 0 : 6} />}
        </Sequence>
      </AbsoluteFill>
      {impact && f < 6 && <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f, [0, 6], [0.5, 0], clamp) }} />}
    </AbsoluteFill>
  );
};

// Subtítulos v2 (estilo de los Shorts que retienen): 2-3 palabras grandes en mayúsculas con contorno negro grueso,
// cada grupo entra con un "pop" y la palabra que suena se pone en amarillo y crece. Sin banda gris detrás.
const Captions: React.FC<{ groups: ReelProps["groups"]; y: number; size: number; offset?: number }> = ({ groups, y, size, offset = 0 }) => {
  const f = useCurrentFrame();
  const t = f / 30 + offset;
  const gi = groups.findIndex((x) => t >= x.start && t < x.end);
  if (gi < 0) return null;
  const g = groups[gi];
  const local = (t - g.start) * 30;
  const pop = interpolate(local, [0, 4], [0.8, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  const chars = g.words.reduce((n, w) => n + w.text.length + 1, 0);
  const sz = chars > 22 ? size * 0.86 : size;
  return (
    <div style={{ position: "absolute", top: y, left: 0, width: "100%", textAlign: "center", padding: "0 60px", boxSizing: "border-box",
      transform: `scale(${pop}) rotate(${gi % 2 ? 1.5 : -1.5}deg)`, transformOrigin: "50% 50%" }}>
      {g.words.map((w, i) => {
        const on = t >= w.start && (i === g.words.length - 1 || t < g.words[i + 1].start);
        const k = on ? interpolate((t - w.start) * 30, [0, 3], [1.22, 1.08], clamp) : 1;
        return (
          <span key={i} style={{ fontFamily: "CaptionBold", fontSize: sz, color: on ? "#ffe234" : "#fff", textTransform: "uppercase",
            margin: "0 20px", lineHeight: 1.18, display: "inline-block", transform: `scale(${k})`,
            WebkitTextStroke: `${Math.round(sz * 0.16)}px #0b0b12`, paintOrder: "stroke fill",
            textShadow: "0 8px 0 #0b0b12, 0 14px 26px rgba(0,0,0,.55)" } as any}>{w.text}</span>
        );
      })}
    </div>
  );
};

const Watermark: React.FC<{ handle: string }> = ({ handle }) => (
  <div style={{ position: "absolute", left: 0, right: 0, textAlign: "center", top: 1840, fontFamily: "Caption", fontSize: 30, color: "#fff", opacity: 0.55,
    textShadow: "0 2px 10px rgba(0,0,0,.6)" }}>{handle}</div>
);

// Gancho: durante la primera escena el texto del gancho sale grande (en vez del subtítulo),
// con la palabra clave (entre *asteriscos* en hook_text) resaltada.
const Hook: React.FC<{ text: string; until: number }> = ({ text, until }) => {
  const f = useCurrentFrame();
  const th = React.useContext(ThemeCtx);
  if (!text || f >= until) return null;
  // visible desde el fotograma 0 (sin fundido), con un leve "pop" y una franja oscura detrás para que se lea siempre
  const sc = interpolate(f, [0, 6], [1.1, 1], clamp);
  const beat = 1 + Math.max(0, Math.sin(f / 3.2)) * 0.05; // la palabra clave late
  const parts = text.split(/(\*[^*]+\*)/).filter(Boolean);
  const len = text.replace(/\*/g, "").length;
  const size = len > 50 ? 70 : len > 34 ? 82 : 96;
  return (
    <div style={{ position: "absolute", top: 110, left: 0, right: 0, padding: "34px 60px 40px", textAlign: "center", transform: `scale(${sc}) rotate(-1.5deg)`,
      background: "linear-gradient(180deg, rgba(0,0,0,.72) 0%, rgba(0,0,0,.55) 75%, rgba(0,0,0,0) 100%)" }}>
      {parts.map((p, i) => {
        const hi = p.startsWith("*");
        return <span key={i} style={{ fontFamily: "CaptionBold", fontSize: hi ? size * 1.08 : size, color: "#fff", lineHeight: 1.25, textTransform: "uppercase",
          textShadow: hi ? "0 6px 0 rgba(0,0,0,.35)" : "0 6px 0 #0b0b12, 0 4px 18px rgba(0,0,0,.7)",
          background: hi ? th.accent : "transparent", borderRadius: 14, padding: hi ? "0 16px" : 0, display: hi ? "inline-block" : "inline",
          transform: hi ? `scale(${beat}) rotate(1.5deg)` : undefined, boxShadow: hi ? "0 10px 0 rgba(0,0,0,.35)" : undefined } as any}>{hi ? p.slice(1, -1) : p}</span>;
      })}
    </div>
  );
};

export const Reel: React.FC<ReelProps> = (p) => {
  useFonts();
  const f = useCurrentFrame();
  const total = Math.ceil(p.duration * 30);
  return (
    <ThemeCtx.Provider value={p.theme}>
      <AbsoluteFill style={{ background: p.theme.bg1 }}>
        {p.scenes.map((s, i) => {
          const from = Math.round(s.start * 30);
          const len = Math.max(1, Math.round(s.end * 30) - from);
          return (
            <Sequence key={i} from={from} durationInFrames={len} layout="none">
              <Scene v={{ ...s.visual, __i: i, __t0: s.start }} handle={p.handle} len={len} />
            </Sequence>
          );
        })}
        {(() => {
          const hookEnd = p.hook && p.scenes.length ? Math.round(p.scenes[0].end * 30) : 0;
          return (<>
            <Sequence from={hookEnd} layout="none"><Watermark handle={p.handle} /></Sequence>
            <Sequence from={hookEnd} layout="none"><Captions groups={p.groups} y={p.captions.y} size={p.captions.size} offset={hookEnd / 30} /></Sequence>
            <Hook text={p.hook} until={hookEnd} />
          </>);
        })()}
        {p.sfx?.hit && <Audio src={staticFile(p.sfx.hit)} volume={0.55} />}
        {/* Efectos solo en momentos puntuales: una escena los pide con visual.sfx ("whoosh" | "hit"),
            y los sellos (stamp) suenan al caer. Nunca en todos los cortes: como mucho 3 por vídeo. */}
        {p.scenes.slice(1).map((s, i) => {
          const v = s.visual || {};
          const len = Math.round((s.end - s.start) * 30);
          const kind = v.sfx === "none" ? null : v.sfx || (v.type === "stamp" ? "hit" : null);
          return { i, s, kind, at: Math.round(s.start * 30) + (v.type === "stamp" && !v.sfx ? Math.round(Math.min(len * 0.45, 30)) : kind === "riser" ? -24 : -3) };
        }).filter((x) => x.kind && (p.sfx as any)?.[x.kind as string]).slice(0, 5).map((x) => (
          <Sequence key={"sfx" + x.i} from={Math.max(0, x.at)} durationInFrames={x.kind === "riser" ? 26 : 24} layout="none">
            <Audio src={staticFile((p.sfx as any)[x.kind as string])} volume={x.kind === "hit" ? 0.4 : x.kind === "riser" ? 0.3 : 0.2} />
          </Sequence>
        ))}
        {p.audio && <Audio src={staticFile(p.audio)} />}
        {p.music && <Audio src={staticFile(p.music)} volume={p.musicVolume} loop />}
      </AbsoluteFill>
    </ThemeCtx.Provider>
  );
};
