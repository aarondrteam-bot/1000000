import React from "react";
import { Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Background, Emoji, Label, clamp, ease, useSpring, useTheme } from "./lib";
import { Stickman } from "./stick";

// ---------- product: foto real del producto (recorte PNG o tarjeta) con movimiento constante ----------
// Props: img (ruta dentro de public, p. ej. "product/vest_on.png"), img_on (se funde encima a mitad de escena: "se enciende"),
// mode "cutout" (flota con halo) | "card" (imagen entera en tarjeta con Ken Burns), badges [{emoji, text}],
// price {old, now, note}, glow (color del halo), background, figures (stickmen), label.
type V = Record<string, any>;

export const Product: React.FC<{ v: V }> = ({ v }) => {
  const f = useCurrentFrame();
  const th = useTheme();
  const d = Math.round((v.__dur || 2) * 30);
  const s = useSpring(0, 13, 150);
  const card = v.mode === "card";
  const on = v.img_on ? interpolate(f, [d * 0.35, d * 0.55], [0, 1], clamp) : 0;
  const zoom = interpolate(f, [0, d], [1, 1.12], { ...clamp, easing: ease });
  const bob = Math.sin(f / 9) * 14;
  const rot = card ? 0 : Math.sin(f / 14) * 2.5;
  const size = v.size || (card ? 800 : 720);
  const glow = v.glow || (v.img_on ? "#ff4a1c" : th.accent);
  const top = v.y ?? (card ? 600 : 600);
  return (
    <>
      <Background kind={v.background || "warm"} seed={v.__i} />
      {!card && <div style={{ position: "absolute", left: 540 - 520, top: top + size / 2 - 520, width: 1040, height: 1040, borderRadius: "50%",
        background: `radial-gradient(circle, ${glow}${on || !v.img_on ? "99" : "44"} 0%, transparent 62%)`, filter: "blur(10px)",
        transform: `scale(${0.85 + 0.15 * Math.sin(f / 7) + on * 0.2})` }} />}
      <div style={{ position: "absolute", left: 540 - size / 2, top: top + bob, width: size, height: size,
        transform: `scale(${s * zoom}) rotate(${rot}deg)`, transformOrigin: "50% 50%" }}>
        {card ? (
          <div style={{ width: "100%", height: "100%", borderRadius: 48, overflow: "hidden", border: "10px solid #fff", boxShadow: "0 30px 60px rgba(0,0,0,.55)" }}>
            <Img src={staticFile(v.img)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.05 + f / d * 0.12})` }} />
          </div>
        ) : (<>
          <Img src={staticFile(v.img)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain",
            filter: "drop-shadow(0 40px 40px rgba(0,0,0,.6))" }} />
          {v.img_on && <Img src={staticFile(v.img_on)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", opacity: on,
            filter: `drop-shadow(0 0 ${30 + 30 * on}px ${glow})` }} />}
        </>)}
      </div>
      {(v.badges || []).map((b: V, i: number) => <Badge key={i} b={b} i={i} side={i % 2 ? 1 : -1} y={(v.badges_y || 560) + i * 260} delay={8 + i * 9} />)}
      {v.price && <Price p={v.price} delay={Math.round(d * 0.3)} />}
      {(v.figures || []).map((fg: V, i: number) => <Stickman key={"f" + i} s={{ scale: 1.1, ...fg }} i={i} d={d} />)}
      <Label text={v.label} y={v.label_y || 1560} delay={Math.round(d * 0.35)} />
    </>
  );
};

const Badge: React.FC<{ b: V; i: number; side: number; y: number; delay: number }> = ({ b, i, side, y, delay }) => {
  const f = useCurrentFrame();
  const s = useSpring(delay, 11, 170);
  const x = side < 0 ? 40 : 1080 - 40;
  return (
    <div style={{ position: "absolute", top: y + Math.sin(f / 11 + i) * 8, [side < 0 ? "left" : "right"]: 40 + interpolate(s, [0, 1], [-400, 0]),
      display: "flex", alignItems: "center", gap: 14, padding: "14px 30px 14px 18px", borderRadius: 999, background: "#fff",
      boxShadow: "0 12px 30px rgba(0,0,0,.4)", fontFamily: "CaptionBold", fontSize: 46, color: "#1a1a1a", opacity: Math.min(1, s * 2) } as any}>
      {b.emoji && <Emoji name={b.emoji} size={70} style={{ position: "relative" }} />}
      <span>{b.text}</span>
    </div>
  );
};

const Price: React.FC<{ p: V; delay: number }> = ({ p, delay }) => {
  const f = useCurrentFrame();
  const s = useSpring(delay, 9, 180);
  const th = useTheme();
  return (
    <div style={{ position: "absolute", right: 60, top: 1180, transform: `scale(${s}) rotate(${-6 + Math.sin(f / 10) * 2}deg)`, textAlign: "center",
      padding: "22px 40px", borderRadius: 34, background: th.warm, border: "8px solid #fff", boxShadow: "0 18px 40px rgba(0,0,0,.5)", color: "#fff" }}>
      {p.old && <div style={{ fontFamily: "Caption", fontSize: 44, textDecoration: "line-through", opacity: 0.85 }}>{p.old}</div>}
      <div style={{ fontFamily: "Hook", fontSize: 110, lineHeight: 1 }}>{p.now}</div>
      {p.note && <div style={{ fontFamily: "CaptionBold", fontSize: 40 }}>{p.note}</div>}
    </div>
  );
};

// Nieve + escarcha en los bordes: cualquier escena con visual.snow = true
export const Snow: React.FC<{ seed?: number }> = ({ seed = 0 }) => {
  const f = useCurrentFrame();
  const flakes = React.useMemo(() => Array.from({ length: 70 }, (_, i) => {
    const r = (k: number) => { const x = Math.sin(i * k + seed * 13) * 10000; return x - Math.floor(x); };
    return { x: r(12.9) * 1080, y: r(78.2) * 1920, s: 6 + r(3.7) * 16, v: 3 + r(9.1) * 6, w: r(5.3) * 6 };
  }), [seed]);
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {flakes.map((k, i) => (
        <div key={i} style={{ position: "absolute", left: (k.x + Math.sin((f + i * 20) / 18) * 30 + f * 1.2) % 1080, top: (k.y + f * k.v) % 1960 - 40,
          width: k.s, height: k.s, borderRadius: "50%", background: "#fff", opacity: 0.85, filter: k.s > 16 ? "blur(2px)" : "none" }} />
      ))}
      <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 220px 60px rgba(190,225,255,.55)" }} />
    </div>
  );
};
