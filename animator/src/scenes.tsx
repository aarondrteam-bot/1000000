import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { geoOrthographic, geoPath, geoCentroid, geoGraticule10 } from "d3-geo";
import { feature } from "topojson-client";
import world from "world-atlas/countries-110m.json";
import { Background, Emoji, Label, clamp, ease, useActorTransform, useSpring, useTheme } from "./lib";
import { StickScene, Stickman } from "./stick";
import { GeoMap } from "./geomap";
import { Product } from "./product";
import { Battle3D } from "./battle3d";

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
      <Emoji name={a.emoji} size={size} style={{ position: "relative", filter: "drop-shadow(0 26px 30px rgba(0,0,0,.5))" }} />
    </div>
  );
};

// ---------- counter: cifra que sube ----------
export const Counter: React.FC<{ v: V }> = ({ v }) => {
  const th = useTheme();
  const f = useCurrentFrame();
  const d = dur(v);
  const p = interpolate(f, [2, Math.max(8, d * 0.45)], [0, 1], { ...clamp, easing: ease });
  const val = (v.from ?? 0) + ((v.to ?? 100) - (v.from ?? 0)) * p;
  const fmt = Math.abs(v.to) >= 1000 ? Math.round(val).toLocaleString("es-ES") : (Number.isInteger(v.to) ? Math.round(val) : val.toFixed(1));
  const s = useSpring(0);
  return (
    <>
      <Background kind={v.background} seed={v.__i} />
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
    <div style={{ position: "absolute", left: x, top: 800, width: 440, height: 800, transform: `translateX(${(1 - s) * from}px)`,
      background: good ? `linear-gradient(180deg, ${th.accent}44, ${th.accent}11)` : "linear-gradient(180deg, #ff4d4d33, #ff4d4d0a)",
      border: `4px solid ${good ? th.accent : "#ff5a5a"}`, borderRadius: 40, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 70 }}>
      <Emoji name={o?.emoji || (good ? "rocket" : "snail")} size={260} />
      <div style={{ fontFamily: "Hook", fontSize: Math.min(64, Math.max(40, 330 / Math.max(5, Math.max(...String(o?.label || "").split(" ").map((w: string) => w.length)) * 0.5))),
        color: "#fff", marginTop: 40, textAlign: "center", padding: "0 34px", lineHeight: 1.08, wordBreak: "break-word" }}>{o?.label}</div>
      <div style={{ marginTop: 50, transform: `scale(${useSpring(30, 10, 180)})` }}><Emoji name={good ? "check-mark-button" : "cross-mark"} size={120} /></div>
    </div>
  );
  return (
    <>
      <Background kind={v.background} seed={v.__i} />
      {side(v.left, 90, sl, false, -700)}
      {side(v.right, 550, sr, true, 700)}
      <div style={{ position: "absolute", left: 465, top: 700, width: 150, height: 150, borderRadius: "50%", background: th.warm,
        display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Hook", fontSize: 70, color: "#111", transform: `scale(${vs})`,
        boxShadow: "0 10px 50px rgba(0,0,0,.5)" }}>VS</div>
    </>
  );
};

// ---------- list: elementos que aparecen uno a uno ----------
export const List: React.FC<{ v: V }> = ({ v }) => {
  const th = useTheme();
  const items: V[] = (v.items || []).slice(0, 4);
  const d = dur(v);
  const step = Math.max(5, Math.floor((d * 0.5) / Math.max(1, items.length)));
  return (
    <>
      <Background kind={v.background} seed={v.__i} />
      {v.title && <Label text={v.title} y={830} delay={0} size={80} />}
      {items.map((it, i) => {
        const s = useSpring(6 + i * step, 13, 150);
        return (
          <div key={i} style={{ position: "absolute", left: 90, top: 990 + i * 220, width: 900, height: 200, borderRadius: 36,
            background: "rgba(10,14,28,.78)", border: `3px solid ${th.accent}aa`, display: "flex", alignItems: "center", gap: 36, padding: "0 40px",
            transform: `translateX(${(1 - s) * 1100}px)`, boxShadow: `0 10px 30px rgba(0,0,0,.35)` }}>
            <div style={{ fontFamily: "Hook", fontSize: 80, color: th.accent, width: 60 }}>{i + 1}</div>
            <Emoji name={it.emoji} size={130} />
            <div style={{ fontFamily: "CaptionBold", fontSize: 64, color: "#fff", lineHeight: 1.1 }}>{it.text}</div>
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
  if (v.style === "line") return <LineChart v={v} />;
  return (
    <>
      <Background kind={v.background} seed={v.__i} />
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
              {["$", "£"].includes(v.unit) ? v.unit : ""}{Math.round((b.value || 0) * p)}{["$", "£"].includes(v.unit) ? "" : (v.unit || "")}</div>
            {b.emoji && <div style={{ position: "absolute", top: -200, left: "50%", marginLeft: -50, opacity: p }}><Emoji name={b.emoji} size={100} /></div>}
            <div style={{ position: "absolute", bottom: -80, width: "100%", textAlign: "center", fontFamily: "Caption", fontSize: 40, color: "#cfe0ff", whiteSpace: "nowrap" }}>{b.label}</div>
          </div>
        );
      })}
    </>
  );
};

// ---------- gráfica de líneas: evolución (ventas, precio, usuarios...) en una pizarra, con Nova señalando ----------
const LineChart: React.FC<{ v: V }> = ({ v }) => {
  const th = useTheme();
  const f = useCurrentFrame();
  const d = dur(v);
  const pts: V[] = (v.bars || v.points || []).slice(0, 7);
  const vals = pts.map((b) => b.value || 0);
  const max = Math.max(...vals, 1), min = Math.min(0, ...vals);
  const presenter = v.presenter !== false;
  const X0 = 150, X1 = 930, Y0 = presenter ? 1330 : 1560, Y1 = presenter ? 900 : 1000;
  const xy = pts.map((_, i) => [X0 + 40 + (i * (X1 - X0 - 80)) / Math.max(1, pts.length - 1), Y0 - ((vals[i] - min) / (max - min || 1)) * (Y0 - Y1)]);
  const p = interpolate(f, [4, Math.max(12, d * 0.55)], [0, 1], { ...clamp, easing: ease });
  const path = xy.map((q, i) => (i ? "L" : "M") + q[0] + "," + q[1]).join(" ");
  const len = xy.reduce((a, q, i) => (i ? a + Math.hypot(q[0] - xy[i - 1][0], q[1] - xy[i - 1][1]) : 0), 0) || 1;
  const up = vals[vals.length - 1] >= vals[0];
  const col = v.color || (up ? "#2ecc71" : "#ff4d4d");
  const unit = v.unit || "";
  const num = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));
  const fmt = (n: number) => (["$", "£"].includes(unit) ? unit + num(n) : num(n) + (unit ? " " + unit : ""));
  return (
    <>
      <Background kind={v.background} seed={v.__i} />
      <div style={{ position: "absolute", left: 90, top: Y1 - 170, width: 900, height: Y0 - Y1 + 300, borderRadius: 40, background: "rgba(10,14,28,.82)", border: `3px solid ${th.accent}66` }} />
      {v.title && <div style={{ position: "absolute", left: 90, width: 900, top: Y1 - 140, textAlign: "center", fontFamily: "Hook", fontSize: 64, color: "#fff" }}>{v.title}</div>}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        {[0, 1, 2, 3].map((k) => <line key={k} x1={X0} x2={X1} y1={Y1 + (k * (Y0 - Y1)) / 3} y2={Y1 + (k * (Y0 - Y1)) / 3} stroke="#ffffff22" strokeWidth={3} />)}
        <path d={`${path} L${xy[xy.length - 1]?.[0]},${Y0} L${xy[0]?.[0]},${Y0} Z`} fill={col} opacity={0.15 * p} />
        <path d={path} fill="none" stroke={col} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
        {xy.map((q, i) => {
          const on = p >= i / Math.max(1, pts.length - 1) - 0.001;
          return on ? <circle key={i} cx={q[0]} cy={q[1]} r={pts[i].highlight || i === pts.length - 1 ? 22 : 14} fill="#fff" stroke={col} strokeWidth={8} /> : null;
        })}
      </svg>
      {xy.map((q, i) => (p >= i / Math.max(1, pts.length - 1) - 0.001) && (
        <React.Fragment key={i}>
          {(pts[i].highlight || i === 0 || i === pts.length - 1) && <div style={{ position: "absolute", left: q[0] - 120, width: 240, top: q[1] - 92, textAlign: "center", fontFamily: "Hook", fontSize: 54, color: "#fff" }}>{fmt(vals[i])}</div>}
          <div style={{ position: "absolute", left: q[0] - 100, width: 200, top: Y0 + 24, textAlign: "center", fontFamily: "Caption", fontSize: 34, color: "#cfe0ff" }}>{pts[i].label}</div>
        </React.Fragment>
      ))}
      {presenter && <Stickman s={{ char: "nova", pose: "point", face: "left", x: 880, y: 1910, scale: 0.95, enter: "right", delay: 2 }} i={0} d={d} />}
    </>
  );
};

// ---------- steps: proceso con flechas ----------
export const Steps: React.FC<{ v: V }> = ({ v }) => {
  const th = useTheme();
  const f = useCurrentFrame();
  const steps: V[] = (v.steps || []).slice(0, 4);
  const d = dur(v);
  const step = Math.max(5, Math.floor((d * 0.5) / Math.max(1, steps.length)));
  return (
    <>
      <Background kind={v.background} seed={v.__i} />
      {steps.map((st, i) => {
        const s = useSpring(4 + i * step, 12, 150);
        const y = 760 + i * 260;
        const line = interpolate(f, [4 + i * step + 6, Math.max(4 + i * step + 7, 4 + (i + 1) * step)], [0, 1], clamp);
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

// ---------- phone: móvil realista (chat claro tipo mensajería o notificaciones) ----------
export const Phone: React.FC<{ v: V }> = ({ v }) => {
  const f = useCurrentFrame();
  const d = dur(v);
  const s = useSpring(0, 15, 110);
  const items: V[] = (v.messages || v.notifications || []).slice(0, 6);
  const step = Math.max(5, Math.floor((d * 0.55) / Math.max(1, items.length)));
  const isChat = v.mode !== "notifications";
  const title = v.title || (isChat ? "Asistente IA" : "Notificaciones");
  const typing = isChat && (f % 40) < 30;
  const tilt = Math.sin(f / 40) * 2.5 - 4;
  return (
    <>
      <Background kind={v.background || "bokeh"} seed={v.__i} />
      <div style={{ position: "absolute", left: 150, top: 780, width: 780, height: 1000, borderRadius: 90, background: "#d9dde6", padding: 16,
        boxShadow: "0 40px 100px rgba(0,0,0,.55)", transform: `translateY(${(1 - s) * 1000}px) rotate(${tilt + (1 - s) * 10}deg)` }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 76, overflow: "hidden", background: "#f3ece1", position: "relative",
          border: "6px solid #20232b" }}>
          <div style={{ position: "absolute", left: 270, top: 18, width: 180, height: 46, borderRadius: 30, background: "#111" }} />
          <div style={{ height: 190, background: isChat ? "#0f5c55" : "#1b2235", display: "flex", alignItems: "flex-end", gap: 24, padding: "0 36px 26px" }}>
            <div style={{ width: 90, height: 90, borderRadius: "50%", background: "#f6c6cf", display: "flex", alignItems: "center", justifyContent: "center",
              fontFamily: "CaptionBold", fontSize: 46, color: "#c0304a" }}>{v.emoji ? <Emoji name={v.emoji} size={64} /> : String(title)[0]}</div>
            <div>
              <div style={{ fontFamily: "CaptionBold", fontSize: 44, color: "#fff" }}>{title}</div>
              <div style={{ fontFamily: "Caption", fontSize: 30, color: "#cfe9e5", opacity: typing ? 1 : 0.6 }}>{v.status || (isChat ? "escribiendo..." : "ahora")}</div>
            </div>
          </div>
          <div style={{ padding: "30px 26px" }}>
            {items.map((m, i) => {
              const ms = useSpring(8 + i * step, 13, 170);
              const mine = m.from === "user";
              return isChat ? (
                <div key={i} style={{ display: "flex", justifyContent: mine ? "flex-end" : "flex-start", margin: "14px 0", transform: `scale(${ms})`, transformOrigin: mine ? "right" : "left" }}>
                  <div style={{ maxWidth: 620, padding: "26px 34px", borderRadius: 30, fontFamily: "CaptionBold", fontSize: 54, color: "#111", lineHeight: 1.25,
                    background: mine ? "#d6f5c4" : "#fff", boxShadow: "0 3px 8px rgba(0,0,0,.12)" }}>{m.text}</div>
                </div>
              ) : (
                <div key={i} style={{ margin: "16px 0", padding: "22px 26px", borderRadius: 28, background: "#fff", display: "flex", gap: 22, alignItems: "center",
                  boxShadow: "0 4px 12px rgba(0,0,0,.12)", transform: `translateY(${(1 - ms) * -300}px)`, opacity: ms }}>
                  <Emoji name={m.emoji || "money-bag"} size={92} />
                  <div style={{ fontFamily: "CaptionBold", fontSize: 48, color: "#111", lineHeight: 1.15 }}>{m.text}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
};

// ---------- document: hoja / libro / noticia con frases subrayadas ----------
export const Document: React.FC<{ v: V }> = ({ v }) => {
  const f = useCurrentFrame();
  const d = dur(v);
  const s = useSpring(0, 15, 110);
  const text: string = v.text || "";
  const marks: string[] = (v.highlight || []).map((x: string) => String(x));
  // trocea el texto en partes normales y partes a resaltar
  const parts: { t: string; m: number }[] = [];
  let rest = text;
  let mi = 0;
  while (rest.length) {
    let best = -1, bl = 0;
    marks.forEach((m) => { const k = rest.toLowerCase().indexOf(m.toLowerCase()); if (k >= 0 && (best < 0 || k < best)) { best = k; bl = m.length; } });
    if (best < 0) { parts.push({ t: rest, m: -1 }); break; }
    if (best > 0) parts.push({ t: rest.slice(0, best), m: -1 });
    parts.push({ t: rest.slice(best, best + bl), m: mi++ });
    rest = rest.slice(best + bl);
  }
  const per = Math.max(6, (d * 0.45) / Math.max(1, mi));
  const old = v.style !== "modern";
  const len = text.length;
  const fs = len > 160 ? 50 : len > 100 ? 58 : 68;
  return (
    <>
      <Background kind={v.background || "wood"} seed={v.__i} />
      <div style={{ position: "absolute", left: 110, top: 700, width: 860, minHeight: 1000, padding: "70px 70px 90px", background: old ? "#efe4c8" : "#fafafa",
        boxShadow: "0 40px 90px rgba(0,0,0,.55)", transform: `translateY(${(1 - s) * 900}px) rotate(${(v.__i % 2 ? 1.5 : -1.5) + (1 - s) * 8}deg)`,
        backgroundImage: old ? "radial-gradient(circle at 30% 20%, rgba(255,255,255,.35), transparent 60%), radial-gradient(circle at 80% 90%, rgba(120,80,30,.18), transparent 50%)" : undefined }}>
        {v.title && <div style={{ fontFamily: "Georgia, 'DejaVu Serif', serif", fontSize: 38, letterSpacing: 4, color: "#3b2f20", textAlign: "center",
          textTransform: "uppercase", borderBottom: "3px solid #3b2f20", paddingBottom: 18, marginBottom: 44 }}>{v.title}</div>}
        <div style={{ fontFamily: "Georgia, 'DejaVu Serif', serif", fontStyle: old ? "italic" : "normal", fontSize: fs, lineHeight: 1.45, color: "#2a2118" }}>
          {parts.map((p, i) => {
            if (p.m < 0) return <span key={i}>{p.t}</span>;
            const hp = interpolate(f, [10 + p.m * per, 10 + p.m * per + 14], [0, 100], clamp);
            return <span key={i} style={{ backgroundImage: "linear-gradient(#ffd84a, #ffd84a)", backgroundRepeat: "no-repeat",
              backgroundSize: `${hp}% 100%`, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone", padding: "0 4px" } as any}>{p.t}</span>;
          })}
        </div>
        {v.footer && <div style={{ position: "absolute", bottom: 34, width: "calc(100% - 140px)", textAlign: "center", fontFamily: "Georgia, 'DejaVu Serif', serif",
          fontSize: 36, color: "#5a4a35" }}>— {v.footer} —</div>}
      </div>
      <Label text={v.label} y={1760} delay={Math.round(d * 0.4)} />
    </>
  );
};

// ---------- stamp: cartel o tarjeta con un sello que cae encima (MITO, FALSO, VERDAD...) ----------
export const Stamp: React.FC<{ v: V }> = ({ v }) => {
  const d = dur(v);
  const s = useSpring(0, 14, 120);
  const at = Math.round(Math.min(d * 0.45, 30));
  const st = useSpring(at, 9, 260);
  const f = useCurrentFrame();
  const shake = f > at && f < at + 8 ? Math.sin(f * 3) * 10 : 0;
  const good = /verdad|real|cierto|true|century|s[ií]/i.test(v.stamp || "");
  const c = good ? "#22a64a" : "#e0242c";
  return (
    <>
      <Background kind={v.background || "sunset"} seed={v.__i} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `translate(${shake}px, ${(1 - s) * 900}px)` }}>
        <div style={{ position: "absolute", left: 525, top: 1250, width: 30, height: 700, background: "linear-gradient(90deg,#9aa3ad,#d5dbe0,#8a939c)" }} />
        <div style={{ position: "absolute", left: 140, top: 760, width: 800, minHeight: 520, background: "#fff", borderRadius: 30, border: "18px solid #d8262e",
          boxShadow: "0 30px 70px rgba(0,0,0,.45)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 50px" }}>
          {v.sign_title && <div style={{ fontFamily: "Hook", fontSize: 92, color: "#d8262e", letterSpacing: 3 }}>{v.sign_title}</div>}
          <div style={{ fontFamily: "CaptionBold", fontSize: String(v.sign || "").length > 40 ? 52 : 64, color: "#222", textAlign: "center", lineHeight: 1.15 }}>{v.sign}</div>
        </div>
      </div>
      {f >= at && <div style={{ position: "absolute", top: 1170, width: "100%", textAlign: "center", opacity: Math.min(1, st * 1.4),
        transform: `scale(${interpolate(st, [0, 1], [2.2, 1])}) rotate(-10deg)` }}>
        <span style={{ fontFamily: "Hook", fontSize: 190, color: c, border: `14px solid ${c}`, borderRadius: 30, padding: "0 50px", letterSpacing: 8,
          background: "rgba(255,255,255,.92)", textShadow: "0 0 2px rgba(0,0,0,.2)" }}>{v.stamp || "MITO"}</span>
      </div>}
    </>
  );
};

// ---------- papers: montón de documentos / estudios con una lupa que los recorre ----------
export const Papers: React.FC<{ v: V }> = ({ v }) => {
  const f = useCurrentFrame();
  const d = dur(v);
  const n = Math.min(14, v.count || 12);
  const lx = interpolate(f, [0, d], [260, 760], clamp);
  const ly = 1150 + Math.sin(f / 14) * 140;
  return (
    <>
      <Background kind={v.background || "bokeh"} seed={v.__i} />
      {Array.from({ length: n }, (_, i) => {
        const r = (k: number) => { const x = Math.sin(i * 77.3 + k * 13.1) * 10000; return x - Math.floor(x); };
        const s = useSpring(i * 2, 14, 140);
        const x = 120 + r(1) * 620, y = 760 + r(2) * 760, rot = (r(3) - 0.5) * 50;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: 300, height: 390, background: "#fbf6ea", borderRadius: 8, padding: 26,
            boxShadow: "0 10px 26px rgba(0,0,0,.35)", transform: `translateY(${(1 - s) * -1400}px) rotate(${rot}deg)` }}>
            <div style={{ width: 110, height: 16, background: "#d63a2e", marginBottom: 20 }} />
            {Array.from({ length: 7 }, (_, k) => <div key={k} style={{ height: 10, width: `${70 + ((k * 37 + i * 11) % 30)}%`, background: "#8b8f99", margin: "14px 0", borderRadius: 5 }} />)}
            <svg width={240} height={80}><polyline points={`0,70 40,${40 + (i % 3) * 10} 80,55 120,${20 + (i % 4) * 8} 160,35 200,${10 + (i % 2) * 15} 240,20`} fill="none" stroke="#3a78c9" strokeWidth={5} /></svg>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: lx - 150, top: ly - 150, width: 300, height: 300, borderRadius: "50%", border: "22px solid #c7ccd4",
        background: "rgba(220,240,255,.25)", boxShadow: "0 20px 50px rgba(0,0,0,.4), inset 0 0 40px rgba(255,255,255,.5)" }} />
      <div style={{ position: "absolute", left: lx + 95, top: ly + 95, width: 60, height: 230, background: "#8e949c", borderRadius: 30, transform: "rotate(-45deg)", transformOrigin: "top center" }} />
      <Label text={v.label} y={1640} delay={Math.round(d * 0.4)} />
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
      <Background kind={v.background || "space"} seed={v.__i} />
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
  return (
    <>
      <Background kind={v.background} seed={v.__i} />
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
      {/* Nova, el personaje de la marca, señala el enlace */}
      <Stickman s={{ char: v.char || "nova", pose: "celebrate", mood: "happy", x: 540, y: 2160, scale: 1.25, enter: "bottom", delay: 4 }} i={0} d={90} />
      <div style={{ position: "absolute", left: 830, top: 640 + Math.sin(f / 4) * 25 }}><Emoji name="backhand-index-pointing-up" size={150} /></div>
    </>
  );
};

export const SCENES: Record<string, React.FC<any>> = {
  actors: Actors, counter: Counter, compare: Compare, list: List, chart: Chart, steps: Steps, phone: Phone, map: MapScene, cta: Cta,
  document: Document, stamp: Stamp, papers: Papers, stick: StickScene, geomap: GeoMap, product: Product, battle3d: Battle3D,
};
