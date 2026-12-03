import React from "react";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import { SCENES } from "./scenes";
import { ThemeCtx, Theme, clamp, useSpring } from "./lib";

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

const Scene: React.FC<{ v: Record<string, any>; handle: string; len: number }> = ({ v, handle, len }) => {
  const f = useCurrentFrame();
  const C = SCENES[v.type] || SCENES.actors;
  // transición: entra con un pequeño zoom + fundido
  const op = interpolate(f, [0, 6], [0, 1], clamp);
  const sc = interpolate(f, [0, 8], [1.08, 1], clamp);
  return (
    <AbsoluteFill style={{ opacity: op, transform: `scale(${sc})` }}>
      <C v={{ ...v, __dur: len / 30 }} handle={handle} />
    </AbsoluteFill>
  );
};

const Captions: React.FC<{ groups: ReelProps["groups"]; y: number; size: number }> = ({ groups, y, size }) => {
  const f = useCurrentFrame();
  const t = f / 30;
  const accent = React.useContext(ThemeCtx).accent;
  const g = groups.find((x) => t >= x.start && t < x.end);
  if (!g) return null;
  const local = Math.round((t - g.start) * 30);
  const pop = interpolate(local, [0, 4], [1.15, 1], clamp);
  // mientras se ve el gancho (primeros ~2,7 s) los subtítulos bajan para no pisarlo
  const shift = interpolate(f, [72, 84], [300, 0], clamp);
  return (
    <div style={{ position: "absolute", top: y - size + shift, width: "100%", textAlign: "center", padding: "0 70px", transform: `scale(${pop})` }}>
      {g.words.map((w, i) => {
        const on = t >= w.start && (i === g.words.length - 1 || t < g.words[i + 1].start);
        return (
          <span key={i} style={{ fontFamily: on ? "CaptionBold" : "Caption", fontSize: size, color: on ? accent : "#fff", margin: "0 12px",
            WebkitTextStroke: "10px #000", paintOrder: "stroke fill", textShadow: "0 6px 18px rgba(0,0,0,.6)", lineHeight: 1.25, display: "inline-block" }}>{w.text}</span>
        );
      })}
    </div>
  );
};

const Hook: React.FC<{ text: string }> = ({ text }) => {
  const f = useCurrentFrame();
  const s = useSpring(0, 10, 180);
  const th = React.useContext(ThemeCtx);
  if (!text || f > 80) return null;
  const out = interpolate(f, [70, 80], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: 120, width: "100%", textAlign: "center", padding: "0 70px", transform: `scale(${s})`, opacity: out }}>
      <span style={{ fontFamily: "Hook", fontSize: text.length > 30 ? 92 : 108, color: "#fff", background: th.accent, padding: "6px 30px", lineHeight: 1.35,
        boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone", borderRadius: 16 } as any}>{text}</span>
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
        <Captions groups={p.groups} y={p.captions.y} size={p.captions.size} />
        <Hook text={p.hook} />
        <div style={{ position: "absolute", bottom: 0, left: 0, height: 10, width: `${(f / total) * 100}%`, background: p.theme.accent }} />
        {p.audio && <Audio src={staticFile(p.audio)} />}
        {p.music && <Audio src={staticFile(p.music)} volume={p.musicVolume} loop />}
      </AbsoluteFill>
    </ThemeCtx.Provider>
  );
};
