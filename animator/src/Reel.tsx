import React from "react";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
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
  sfx?: { hit?: string; whoosh?: string };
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
  const cam = v.camera === "static" ? { z: [1, 1], x: [0, 0], y: [0, 0] } : set[((v.__i || 0) + k) % set.length];
  const p = interpolate(f - k * shotLen, [0, shotLen], [0, 1], clamp);
  const z = interpolate(p, [0, 1], cam.z);
  const x = interpolate(p, [0, 1], cam.x);
  const y = interpolate(p, [0, 1], cam.y);
  const op = 1; // corte seco: un fundido desde negro producía un parpadeo oscuro en cada cambio
  return (
    <AbsoluteFill style={{ opacity: op, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${z})`, transformOrigin: "50% 60%" }}>
        {/* La primera escena arranca ya montada (fotograma 0 = lo que se ve en el feed: nunca vacío) y las demás
            entran con el objeto ya asomando, para que ningún corte muestre un fondo vacío. */}
        <Sequence from={-(v.__i === 0 ? 16 : 4)} layout="none">
          <C v={{ ...v, __dur: len / 30 }} handle={handle} />
          {v.snow && <Snow seed={v.__i} />}
          {v.callout && <Label text={v.callout} y={v.callout_y || 1520} delay={v.__i === 0 ? 0 : 6} />}
        </Sequence>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Subtítulos estilo referencia: frase corta en la parte alta, letra mediana sin contorno;
// lo ya dicho en blanco, la palabra actual resaltada en una cajita y lo que falta atenuado.
const Captions: React.FC<{ groups: ReelProps["groups"]; y: number; size: number; offset?: number }> = ({ groups, y, size, offset = 0 }) => {
  const f = useCurrentFrame();
  const t = f / 30 + offset;
  const accent = React.useContext(ThemeCtx).accent;
  const g = groups.find((x) => t >= x.start && t < x.end);
  if (!g) return null;
  const local = Math.round((t - g.start) * 30);
  const rise = interpolate(local, [0, 5], [18, 0], clamp);
  const op = interpolate(local, [0, 4], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", top: y - 26, width: "100%", textAlign: "center", padding: "26px 90px", opacity: op, transform: `translateY(${rise}px)`,
      background: "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,.42) 22%, rgba(0,0,0,.42) 78%, rgba(0,0,0,0) 100%)" }}>
      {g.words.map((w, i) => {
        const said = t >= w.start;
        const on = said && (i === g.words.length - 1 || t < g.words[i + 1].start);
        return (
          <span key={i} style={{ fontFamily: said ? "CaptionBold" : "Caption", fontSize: size, color: "#fff", opacity: said ? 1 : 0.78,
            margin: "0 6px", padding: "0 10px", borderRadius: 12, background: on ? accent : "transparent",
            textShadow: on ? "none" : "0 3px 14px rgba(0,0,0,.55)", lineHeight: 1.35, display: "inline-block" }}>{w.text}</span>
        );
      })}
    </div>
  );
};

const Watermark: React.FC<{ handle: string }> = ({ handle }) => (
  <div style={{ position: "absolute", left: 60, top: 560, fontFamily: "Caption", fontSize: 34, color: "#fff", opacity: 0.8,
    textShadow: "0 2px 10px rgba(0,0,0,.6)" }}>{handle}</div>
);

// Gancho: durante la primera escena el texto del gancho sale grande (en vez del subtítulo),
// con la palabra clave (entre *asteriscos* en hook_text) resaltada.
const Hook: React.FC<{ text: string; until: number }> = ({ text, until }) => {
  const f = useCurrentFrame();
  const th = React.useContext(ThemeCtx);
  if (!text || f >= until) return null;
  // visible desde el fotograma 0 (sin fundido), con un leve "pop" y una franja oscura detrás para que se lea siempre
  const sc = interpolate(f, [0, 6], [1.06, 1], clamp);
  const parts = text.split(/(\*[^*]+\*)/).filter(Boolean);
  const len = text.replace(/\*/g, "").length;
  const size = len > 50 ? 70 : len > 34 ? 82 : 96;
  return (
    <div style={{ position: "absolute", top: 110, left: 0, right: 0, padding: "34px 60px 40px", textAlign: "center", transform: `scale(${sc})`,
      background: "linear-gradient(180deg, rgba(0,0,0,.72) 0%, rgba(0,0,0,.55) 75%, rgba(0,0,0,0) 100%)" }}>
      {parts.map((p, i) => {
        const hi = p.startsWith("*");
        return <span key={i} style={{ fontFamily: "CaptionBold", fontSize: size, color: "#fff", lineHeight: 1.25, textShadow: hi ? "none" : "0 4px 18px rgba(0,0,0,.7)",
          background: hi ? th.accent : "transparent", borderRadius: 14, padding: hi ? "0 14px" : 0, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" } as any}>{hi ? p.slice(1, -1) : p}</span>;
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
              <Scene v={{ ...s.visual, __i: i }} handle={p.handle} len={len} />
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
          return { i, s, kind, at: Math.round(s.start * 30) + (v.type === "stamp" && !v.sfx ? Math.round(Math.min(len * 0.45, 30)) : -3) };
        }).filter((x) => x.kind && (p.sfx as any)?.[x.kind as string]).slice(0, 3).map((x) => (
          <Sequence key={"sfx" + x.i} from={Math.max(0, x.at)} durationInFrames={24} layout="none">
            <Audio src={staticFile((p.sfx as any)[x.kind as string])} volume={x.kind === "hit" ? 0.4 : 0.2} />
          </Sequence>
        ))}
        {p.audio && <Audio src={staticFile(p.audio)} />}
        {p.music && <Audio src={staticFile(p.music)} volume={p.musicVolume} loop />}
      </AbsoluteFill>
    </ThemeCtx.Provider>
  );
};
