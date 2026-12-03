import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { geoOrthographic, geoPath, geoCentroid, geoGraticule10 } from "d3-geo";
import { feature } from "topojson-client";
import world from "world-atlas/countries-110m.json";
import { Background, Emoji, Label, clamp, ease, useActorTransform, useSpring, useTheme } from "./lib";

type V = Record<string, any>;
const dur = (v: V) => Math.round((v.__dur || 3) * 30);

// ---------- actors: ilustración con objetos que entran y se mueven ----------
export const Actors: React.FC<{ v: V }> = ({ v }) => {
  const actors: V[] = (v.actors || []).slice(0, 5);
  return (
    <>
      <Background kind={v.background} seed={v.__i} />
      {actors.map((a, i) => <Actor key={i} a={a} i={i} />)}
      <Label text={v.label} />
    </>
  );
};
const Actor: React.FC<{ a: V; i: number }> = ({ a, i }) => {
  const size = a.size || 360;
  const t = useActorTransform(a.enter || "pop", a.motion || "float", a.delay ?? i * 8, i);
  return (
    <div style={{ position: "absolute", left: (a.x ?? 540) - size / 2, top: (a.y ?? 1150) - size / 2, width: size, height: size, ...t }}>
      <div style={{ position: "absolute", inset: "15%", borderRadius: "50%", filter: "blur(40px)", background: "rgba(30,138,255,.35)" }} />
      <Emoji name={a.emoji} size={size} style={{ position: "relative", filter: "drop-shadow(0 18px 30px rgba(0,0,0,.45))" }} />
    </div>
  );
};

// ---------- counter: cifra que sube ----------
export const Counter: React.FC<{ v: V }> = ({ v }) => {
  const th = useTheme();
  const f = useCurrentFrame();
  const d = dur(v);
  const p = interpolate(f, [4, Math.max(10, d * 0.7)], [0, 1], { ...clamp, easing: ease });
  const val = (v.from ?? 0) + ((v.to ?? 100) - (v.from ?? 0)) * p;
  const fmt = Math.abs(v.to) >= 1000 ? Math.round(val).toLocaleString("es-ES") : (Number.isInteger(v.to) ? Math.round(val) : val.toFixed(1));
  const s = useSpring(0);
  return (
    <>
      <Background seed={v.__i} />
      <svg width={760} height={760} style={{ position: "absolute", left: 160, top: 760 }}>
        <circle cx={380} cy={380} r={330} stroke="#ffffff18" strokeWidth={34} fill="none" />
        <circle cx={380} cy={380} r={330} stroke={th.accent} strokeWidth={34} fill="none" strokeLinecap="round"
          strokeDasharray={2 * Math.PI * 330} strokeDashoffset={2 * Math.PI * 330 * (1 - p)} transform="rotate(-90 380 380)" />
      </svg>
      <div style={{ position: "absolute", top: 1000, width: "100%", textAlign: "center", transform: `scale(${s})` }}>
        <div style={{ fontFamily: "Hook", fontSize: Math.min(190, 1150 / Math.max(3, `${v.prefix || ""}${fmt}${v.suffix || ""}`.length)), color: "#fff",
          textShadow: `0 0 40px ${th.accent}` }}>{v.prefix || ""}{fmt}{v.suffix || ""}</div>
      </div>
      {v.label && <Label text={v.label} y={1580} delay={8} size={70} />}
      <div>
      </div>
      {v.emoji && <div style={{ position: "absolute", left: 750, top: 700, ...useActorTransform("pop", "bounce", 10, 2) }}><Emoji name={v.emoji} size={230} /></div>}
    </>
  );
};

// ---------- compare: A vs B ----------
export const Compare: React.FC<{ v: V }> = ({ v }) => {
  const th = useTheme();
  const sl = useSpring(0, 14, 120);
  const sr = useSpring(10, 14, 120);
  const vs = useSpring(22, 9, 200);
  const side = (o: V, x: number, s: number, good: boolean, from: number) => (
    <div style={{ position: "absolute", left: x, top: 780, width: 500, height: 880, transform: `translateX(${(1 - s) * from}px)`,
      background: good ? `linear-gradient(180deg, ${th.accent}44, ${th.accent}11)` : "linear-gradient(180deg, #ff4d4d33, #ff4d4d0a)",
      border: `4px solid ${good ? th.accent : "#ff5a5a"}`, borderRadius: 40, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 70 }}>
      <Emoji name={o?.emoji || (good ? "rocket" : "snail")} size={260} />
      <div style={{ fontFamily: "Hook", fontSize: Math.min(70, Math.max(44, 560 / Math.max(6, Math.max(...String(o?.label || "").split(" ").map((w: string) => w.length)) * 1.0))),
        color: "#fff", marginTop: 40, textAlign: "center", padding: "0 34px", lineHeight: 1.08, wordBreak: "break-word" }}>{o?.label}</div>
      <div style={{ marginTop: 50, transform: `scale(${useSpring(30, 10, 180)})` }}><Emoji name={good ? "check-mark-button" : "cross-mark"} size={120} /></div>
    </div>
  );
  return (
    <>
      <Background seed={v.__i} />
      {side(v.left, 30, sl, false, -700)}
      {side(v.right, 550, sr, true, 700)}
      <div style={{ position: "absolute", left: 440, top: 1110, width: 200, height: 200, borderRadius: "50%", background: th.warm,
        display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Hook", fontSize: 90, color: "#111", transform: `scale(${vs})`,
        boxShadow: "0 10px 50px rgba(0,0,0,.5)" }}>VS</div>
    </>
  );
};

// ---------- list: elementos que aparecen uno a uno ----------
export const List: React.FC<{ v: V }> = ({ v }) => {
  const th = useTheme();
  const items: V[] = (v.items || []).slice(0, 4);
  const d = dur(v);
  const step = Math.max(8, Math.floor((d * 0.8) / Math.max(1, items.length)));
  return (
    <>
      <Background seed={v.__i} />
      {v.title && <Label text={v.title} y={830} delay={0} size={80} />}
      {items.map((it, i) => {
        const s = useSpring(6 + i * step, 13, 150);
        return (
          <div key={i} style={{ position: "absolute", left: 90, top: 990 + i * 220, width: 900, height: 200, borderRadius: 36,
            background: "rgba(255,255,255,.07)", border: `3px solid ${th.accent}88`, display: "flex", alignItems: "center", gap: 36, padding: "0 40px",
            transform: `translateX(${(1 - s) * 1100}px)`, boxShadow: `0 10px 30px rgba(0,0,0,.35)` }}>
            <div style={{ fontFamily: "Hook", fontSize: 80, color: th.accent, width: 60 }}>{i + 1}</div>
            <Emoji name={it.emoji} size={130} />
            <div style={{ fontFamily: "Caption", fontSize: 58, color: "#fff", lineHeight: 1.1 }}>{it.text}</div>
          </div>
        );
      })}
    </>
  );
};

// ---------- chart: barras que crecen ----------
export const Chart: React.FC<{ v: V }> = ({ v }) => {
  const th = useTheme();
  const f = useCurrentFrame();
  const bars: V[] = (v.bars || []).slice(0, 5);
  const max = Math.max(...bars.map((b) => b.value || 1), 1);
  const w = 760 / Math.max(1, bars.length);
  return (
    <>
      <Background seed={v.__i} />
      {v.title && <Label text={v.title} y={720} delay={0} size={78} />}
      <div style={{ position: "absolute", left: 160, top: 1650, width: 760, height: 6, background: "#ffffff55" }} />
      {bars.map((b, i) => {
        const p = interpolate(f, [6 + i * 6, 30 + i * 6], [0, 1], { ...clamp, easing: ease });
        const h = 700 * ((b.value || 0) / max) * p;
        const hi = i === bars.length - 1 || b.highlight;
        return (
          <div key={i} style={{ position: "absolute", left: 160 + i * w + w * 0.12, width: w * 0.76, top: 1650 - h, height: h,
            background: hi ? `linear-gradient(180deg, ${th.accent}, ${th.accent}88)` : "linear-gradient(180deg, #8aa0c8, #8aa0c855)", borderRadius: "18px 18px 0 0" }}>
            <div style={{ position: "absolute", top: -90, width: "100%", textAlign: "center", fontFamily: "Hook", fontSize: 56, color: "#fff", opacity: p }}>
              {Math.round((b.value || 0) * p)}{v.unit || ""}</div>
            {b.emoji && <div style={{ position: "absolute", top: -200, left: "50%", marginLeft: -50, opacity: p }}><Emoji name={b.emoji} size={100} /></div>}
            <div style={{ position: "absolute", bottom: -80, width: "100%", textAlign: "center", fontFamily: "Caption", fontSize: 40, color: "#cfe0ff", whiteSpace: "nowrap" }}>{b.label}</div>
          </div>
        );
      })}
    </>
  );
};

// ---------- steps: proceso con flechas ----------
export const Steps: React.FC<{ v: V }> = ({ v }) => {
  const th = useTheme();
  const f = useCurrentFrame();
  const steps: V[] = (v.steps || []).slice(0, 4);
  const d = dur(v);
  const step = Math.max(8, Math.floor((d * 0.8) / Math.max(1, steps.length)));
  return (
    <>
      <Background seed={v.__i} />
      {steps.map((st, i) => {
        const s = useSpring(4 + i * step, 12, 150);
        const y = 760 + i * 260;
        const line = interpolate(f, [4 + i * step + 6, 4 + (i + 1) * step], [0, 1], clamp);
        return (
          <React.Fragment key={i}>
            {i < steps.length - 1 && <div style={{ position: "absolute", left: 238, top: y + 190, width: 8, height: 70 * line, background: th.accent, borderRadius: 4 }} />}
            <div style={{ position: "absolute", left: 140, top: y, width: 200, height: 200, borderRadius: "50%", background: `${th.accent}33`,
              border: `5px solid ${th.accent}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${s})` }}>
              <Emoji name={st.emoji} size={120} />
            </div>
            <div style={{ position: "absolute", left: 380, top: y + 55, width: 640, fontFamily: "Caption", fontSize: 60, color: "#fff", opacity: s,
              transform: `translateX(${(1 - s) * 80}px)` }}>{st.text}</div>
          </React.Fragment>
        );
      })}
    </>
  );
};

// ---------- phone: móvil con chat o notificaciones ----------
export const Phone: React.FC<{ v: V }> = ({ v }) => {
  const th = useTheme();
  const f = useCurrentFrame();
  const d = dur(v);
  const s = useSpring(0, 14, 110);
  const items: V[] = (v.messages || v.notifications || []).slice(0, 6);
  const step = Math.max(8, Math.floor((d * 0.85) / Math.max(1, items.length)));
  const isChat = v.mode !== "notifications";
  return (
    <>
      <Background kind="night" seed={v.__i} />
      <div style={{ position: "absolute", left: 190, top: 640, width: 700, height: 1220, borderRadius: 80, background: "#0b0f1d",
        border: "14px solid #1c2440", boxShadow: `0 30px 90px rgba(0,0,0,.6), 0 0 80px ${th.accent}44`, transform: `translateY(${(1 - s) * 900}px) rotate(${(1 - s) * 8}deg)`, overflow: "hidden" }}>
        <div style={{ height: 120, background: "#121933", display: "flex", alignItems: "center", gap: 20, padding: "0 30px" }}>
          <Emoji name={v.emoji || (isChat ? "robot" : "bell")} size={70} />
          <div style={{ fontFamily: "Caption", fontSize: 40, color: "#fff" }}>{v.title || (isChat ? "Asistente IA" : "Notificaciones")}</div>
        </div>
        {items.map((m, i) => {
          const ms = useSpring(10 + i * step, 13, 170);
          const mine = m.from === "user";
          return isChat ? (
            <div key={i} style={{ display: "flex", justifyContent: mine ? "flex-end" : "flex-start", padding: "16px 26px", transform: `scale(${ms})`, transformOrigin: mine ? "right" : "left" }}>
              <div style={{ maxWidth: 480, padding: "20px 28px", borderRadius: 30, fontFamily: "Caption", fontSize: 36, color: "#fff", lineHeight: 1.2,
                background: mine ? "#2a3350" : th.accent }}>{m.text}</div>
            </div>
          ) : (
            <div key={i} style={{ margin: "18px 24px", padding: "22px 26px", borderRadius: 26, background: "#18203c", display: "flex", gap: 20, alignItems: "center",
              transform: `translateX(${(1 - ms) * 700}px)` }}>
              <Emoji name={m.emoji || "money-bag"} size={70} />
              <div style={{ fontFamily: "Caption", fontSize: 36, color: "#fff" }}>{m.text}</div>
            </div>
          );
        })}
      </div>
    </>
  );
};

// ---------- map: globo que gira hasta un país ----------
const countries: any = feature(world as any, (world as any).objects.countries);
export const MapScene: React.FC<{ v: V }> = ({ v }) => {
  const th = useTheme();
  const f = useCurrentFrame();
  const d = dur(v);
  const target = countries.features.find((c: any) => c.properties.name.toLowerCase() === String(v.country || "Spain").toLowerCase())
    || countries.features.find((c: any) => c.properties.name === "Spain");
  const [lon, lat] = geoCentroid(target);
  const p = interpolate(f, [0, Math.max(12, d * 0.6)], [0, 1], { ...clamp, easing: ease });
  const proj = geoOrthographic().scale(interpolate(p, [0, 1], [430, 900])).translate([540, 1150])
    .rotate([interpolate(p, [0, 1], [-lon + 120, -lon]), interpolate(p, [0, 1], [0, -lat])]).clipAngle(90);
  const path = geoPath(proj);
  const pt = proj([lon, lat]);
  const pulse = (f % 30) / 30;
  return (
    <>
      <Background kind="space" seed={v.__i} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <circle cx={540} cy={1150} r={proj.scale()} fill="#0d2a55" stroke={th.accent} strokeWidth={4} />
        <path d={path(geoGraticule10()) || ""} fill="none" stroke="#ffffff14" strokeWidth={2} />
        {countries.features.map((c: any, i: number) => (
          <path key={i} d={path(c) || ""} fill={c === target ? th.warm : "#2d6a8f"} stroke="#0b1a33" strokeWidth={1.5} />
        ))}
        {pt && p > 0.6 && <>
          <circle cx={pt[0]} cy={pt[1]} r={20 + pulse * 70} fill="none" stroke={th.warm} strokeWidth={6} opacity={1 - pulse} />
          <circle cx={pt[0]} cy={pt[1]} r={18} fill={th.warm} />
        </>}
      </svg>
      <Label text={v.label} y={1640} delay={Math.round(d * 0.5)} />
    </>
  );
};

// ---------- cta: tarjeta de perfil + flecha al enlace ----------
export const Cta: React.FC<{ v: V; handle: string }> = ({ v, handle }) => {
  const th = useTheme();
  const f = useCurrentFrame();
  const s = useSpring(0, 12, 130);
  const robot = useActorTransform("pop", "swing", 4, 1);
  return (
    <>
      <Background seed={v.__i} />
      <div style={{ position: "absolute", left: 90, top: 820, width: 900, height: 560, borderRadius: 50, background: "#0e1630",
        border: `4px solid ${th.accent}`, transform: `scale(${s})`, boxShadow: `0 0 90px ${th.accent}55`, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 60 }}>
        <div style={{ fontFamily: "Hook", fontSize: 70, color: "#fff" }}>{handle}</div>
        <div style={{ fontFamily: "Caption", fontSize: 42, color: "#9fb6e6", marginTop: 16, textAlign: "center", padding: "0 40px" }}>{v.text || "Aprende a crear vídeos con IA"}</div>
        <div style={{ marginTop: 50, display: "flex", alignItems: "center", gap: 20, padding: "24px 60px", borderRadius: 999, background: th.accent,
          transform: `scale(${1 + Math.sin(f / 5) * 0.05})`, boxShadow: `0 0 50px ${th.accent}` }}>
          <Emoji name="link" size={70} />
          <span style={{ fontFamily: "Hook", fontSize: 60, color: "#fff" }}>{v.button || "ENLACE EN EL PERFIL"}</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 420, top: 1430, ...robot }}><Emoji name="robot" size={260} /></div>
      <div style={{ position: "absolute", left: 830, top: 640 + Math.sin(f / 4) * 25 }}><Emoji name="backhand-index-pointing-up" size={150} /></div>
    </>
  );
};

export const SCENES: Record<string, React.FC<any>> = {
  actors: Actors, counter: Counter, compare: Compare, list: List, chart: Chart, steps: Steps, phone: Phone, map: MapScene, cta: Cta,
};
