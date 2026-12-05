import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { geoMercator, geoPath, geoCentroid, geoGraticule, geoBounds } from "d3-geo";
import { feature, mesh } from "topojson-client";
import world from "world-atlas/countries-50m.json";
import { Emoji, Label, clamp, ease, useSpring } from "./lib";
import { Stickman } from "./stick";

// ---------- geomap: mapa plano estilo "atlas de papel" que hace zoom hasta un lugar ----------
// Props: center [lon,lat], zoom (1 = mundo entero de ancho), from {center, zoom} (plano inicial del zoom),
// countries [{name, color, label}], border [paísA, paísB] (frontera brillante animada),
// markers [{at:[lon,lat], emoji, label}], presenter (mascota explorador), figures (stickmen encima del mapa).
type V = Record<string, any>;
const W: any = world as any;
const COUNTRIES: any[] = (feature(W, W.objects.countries) as any).features;
// caja de cada país, para dibujar solo los que se ven (el render con todos era ~10x más lento)
const BOX = COUNTRIES.map((c) => geoBounds(c));
const MESH = new Map<string, any>(); // fronteras ya calculadas (mesh es caro: antes se hacía en cada fotograma)
const borderOf = (a: any, b: any) => {
  const k = a + "|" + b;
  if (!MESH.has(k)) MESH.set(k, mesh(W, W.objects.countries, (x: any, y: any) => (x.id === a && y.id === b) || (x.id === b && y.id === a)));
  return MESH.get(k);
};
const byName = (n: string) => COUNTRIES.find((c) => c.properties.name.toLowerCase() === String(n).toLowerCase());
const BASE = 172; // escala Mercator en la que el mundo mide 1080 px de ancho
const OCEAN = "#2b6f9e", LAND = "#f3e4c4", EDGE = "#8a6d4a";
const PALETTE = ["#ff6b4a", "#3ecf8e", "#ffd23f", "#b07cff"];

export const GeoMap: React.FC<{ v: V }> = ({ v }) => {
  const f = useCurrentFrame();
  const d = Math.round((v.__dur || 3) * 30);
  const to = { center: v.center || [0, 20], zoom: v.zoom || 1 };
  const from = v.from || { center: to.center, zoom: to.zoom * 0.7 };
  const p = interpolate(f, [0, Math.max(10, d * 0.7)], [0, 1], { ...clamp, easing: ease });
  // zoom en escala logarítmica para que el viaje se sienta continuo; después sigue un empuje lento
  const z = Math.exp(interpolate(p, [0, 1], [Math.log(from.zoom), Math.log(to.zoom)])) * (1 + f / Math.max(d, 1) * 0.06);
  const cx: number = interpolate(p, [0, 1], [Number(from.center[0]), Number(to.center[0])]);
  const cy: number = interpolate(p, [0, 1], [Number(from.center[1]), Number(to.center[1])]);
  const proj = geoMercator().scale(BASE * z).center([cx, cy]).translate([540, v.y_center || 1050]);
  const path = geoPath(proj);
  const hi: V[] = (v.countries || []).map((c: V, i: number) => ({ ...c, feat: byName(c.name), color: c.color || PALETTE[i % PALETTE.length] }));
  const reveal = v.instant ? 1 : interpolate(f, [d * 0.1, d * 0.35], [0, 1], clamp);
  const tl = proj.invert!([-200, -200])!, br = proj.invert!([1280, 2120])!;
  const visible = (i: number) => {
    const [[x0, y0], [x1, y1]] = BOX[i];
    if (x1 - x0 > 180) return true; // países que cruzan el antimeridiano
    return !(x1 < tl[0] || x0 > br[0] || y1 < br[1] || y0 > tl[1]);
  };
  let borderD = "";
  if (v.border?.length === 2) {
    const [a, b] = v.border.map((n: string) => byName(n)?.id);
    borderD = path(borderOf(a, b)) || "";
  }
  const dash = v.instant ? 0 : interpolate(f, [d * 0.05, d * 0.5], [4000, 0], clamp);
  const waves = (f * 0.6) % 80;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 45%, #3b88bb 0%, ${OCEAN} 55%, #174a6e 100%)` }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="waves" width="80" height="40" patternUnits="userSpaceOnUse" patternTransform={`translate(${waves},0)`}>
            <path d="M0,20 q20,-10 40,0 t40,0" fill="none" stroke="#ffffff18" strokeWidth={3} />
          </pattern>
          <filter id="glow"><feGaussianBlur stdDeviation="8" /></filter>
        </defs>
        <rect width={1080} height={1920} fill="url(#waves)" />
        <path d={path(geoGraticule().step([10, 10] as [number, number])()) || ""} fill="none" stroke="#ffffff22" strokeWidth={2} strokeDasharray="6 10" />
        {COUNTRIES.map((c, i) => {
          if (!visible(i)) return null;
          const h = hi.find((x) => x.feat === c);
          return <path key={i} d={path(c) || ""} fill={h ? h.color : LAND} fillOpacity={h ? 0.35 + 0.65 * reveal : 1}
            stroke={EDGE} strokeWidth={h ? 4 : 2} strokeLinejoin="round" />;
        })}
        {borderD && <>
          <path d={borderD} fill="none" stroke="#ff2e4d" strokeWidth={26} opacity={0.55} filter="url(#glow)" strokeDasharray="4000" strokeDashoffset={dash} />
          <path d={borderD} fill="none" stroke="#ff2e4d" strokeWidth={10} strokeLinecap="round" strokeDasharray="4000" strokeDashoffset={dash} />
        </>}
      </svg>
      {hi.filter((h) => h.label && h.feat).map((h, i) => {
        const pt = proj(h.at || geoCentroid(h.feat));
        return pt && <MapTag key={i} x={pt[0]} y={pt[1]} text={h.label} color={h.color} delay={v.instant ? 0 : Math.round(d * 0.2) + i * 6} />;
      })}
      {(v.markers || []).map((m: V, i: number) => {
        const pt = proj(m.at);
        return pt && <Pin key={"m" + i} x={pt[0]} y={pt[1]} m={m} delay={m.delay ?? (v.instant ? 0 : Math.round(d * 0.25) + i * 8)} />;
      })}
      {(v.figures || []).map((fg: V, i: number) => <Stickman key={"f" + i} s={{ scale: 1.2, ...fg }} i={i} d={d} />)}
      {v.presenter && <Stickman s={{ char: "atlas", pose: "point", face: "left", mood: "happy", x: 900, y: 1900, scale: 1.0, enter: "right", delay: 6, ...(typeof v.presenter === "object" ? v.presenter : {}) }} i={9} d={d} />}
      <Label text={v.label} y={v.label_y || 1520} delay={Math.round(d * 0.45)} />
    </>
  );
};

const MapTag: React.FC<{ x: number; y: number; text: string; color: string; delay: number }> = ({ x, y, text, color, delay }) => {
  const s = useSpring(delay, 12, 170);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, padding: "10px 26px", borderRadius: 18,
      background: "#111a", border: `5px solid ${color}`, fontFamily: "CaptionBold", fontSize: 50, color: "#fff", whiteSpace: "nowrap",
      textShadow: "0 3px 10px #000" }}>{text}</div>
  );
};

const Pin: React.FC<{ x: number; y: number; m: V; delay: number }> = ({ x, y, m, delay }) => {
  const f = useCurrentFrame();
  const s = useSpring(delay, 10, 160);
  const drop = interpolate(s, [0, 1], [-140, 0]);
  const pulse = ((f - delay) % 30) / 30;
  const size = m.size || 150;
  return (
    <>
      {f > delay && <div style={{ position: "absolute", left: x - 30 - pulse * 60, top: y - 30 - pulse * 60, width: 60 + pulse * 120, height: 60 + pulse * 120,
        borderRadius: "50%", border: "6px solid #ff2e4d", opacity: 1 - pulse }} />}
      <div style={{ position: "absolute", left: x - size / 2, top: y - size + drop, opacity: Math.min(1, s * 2) }}>
        <Emoji name={m.emoji || "round-pushpin"} size={size} style={{ position: "relative", filter: "drop-shadow(0 14px 14px rgba(0,0,0,.5))" }} />
      </div>
      {m.label && <MapTag x={x} y={y + 70} text={m.label} color="#ff2e4d" delay={delay + 6} />}
    </>
  );
};
