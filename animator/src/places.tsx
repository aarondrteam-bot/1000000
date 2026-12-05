// Escenarios ilustrados (fondos con contexto). Se dibujan algo desenfocados y oscurecidos
// para dar profundidad de campo: el objeto principal de la escena va delante y nítido.
import React from "react";
import { useCurrentFrame } from "remotion";

const W = 1240, H = 2080; // con margen para los movimientos de cámara

const rnd = (i: number, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

const Window: React.FC<{ x: number; y: number; w: number; h: number; night?: boolean }> = ({ x, y, w, h, night }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={night ? "#0b1631" : "#9fd3f2"} />
    {Array.from({ length: 7 }, (_, i) => {
      const bw = w / 7, bh = h * (0.35 + rnd(i, 3) * 0.5);
      return <rect key={i} x={x + i * bw} y={y + h - bh} width={bw - 6} height={bh} fill={night ? "#16234a" : "#6f9fc4"} />;
    })}
    {night && Array.from({ length: 24 }, (_, i) => (
      <rect key={i} x={x + rnd(i, 5) * w} y={y + h * 0.5 + rnd(i, 6) * h * 0.45} width={10} height={14} fill="#ffd27a" opacity={0.8} />
    ))}
    <rect x={x} y={y} width={w} height={h} fill="none" stroke="#e8e2d6" strokeWidth={22} />
    <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} stroke="#e8e2d6" strokeWidth={14} />
  </g>
);

const Plant: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {Array.from({ length: 7 }, (_, i) => (
      <ellipse key={i} cx={(i - 3) * 22} cy={-120 - (i % 3) * 40} rx={34} ry={90} fill={i % 2 ? "#2f8f5b" : "#3fae6c"} transform={`rotate(${(i - 3) * 16} ${(i - 3) * 22} -60)`} />
    ))}
    <path d="M-70 -20 L70 -20 L55 110 L-55 110 Z" fill="#d97b4a" />
  </g>
);

const Box: React.FC<{ x: number; y: number; w: number; h: number; c?: string }> = ({ x, y, w, h, c = "#c99a5e" }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={c} stroke="#00000022" strokeWidth={4} />
    <rect x={x + w * 0.42} y={y} width={w * 0.16} height={h} fill="#00000014" />
  </g>
);

const Shelf: React.FC<{ x: number; y: number; w: number; rows: number; kind: "shop" | "warehouse" }> = ({ x, y, w, rows, kind }) => (
  <g>
    {Array.from({ length: rows }, (_, r) => (
      <g key={r}>
        {Array.from({ length: kind === "shop" ? 9 : 4 }, (_, i) => {
          const n = kind === "shop" ? 9 : 4, bw = w / n - 14, bh = kind === "shop" ? 110 + rnd(i, r) * 60 : 170;
          const cols = ["#e8505b", "#f9a826", "#14b1ab", "#5b8def", "#f3d250", "#9b5de5"];
          return kind === "shop"
            ? <rect key={i} x={x + i * (bw + 14)} y={y + r * 260 + 230 - bh} width={bw} height={bh} rx={8} fill={cols[(i + r) % cols.length]} />
            : <Box key={i} x={x + i * (bw + 14)} y={y + r * 260 + 230 - bh} w={bw} h={bh} />;
        })}
        <rect x={x - 20} y={y + r * 260 + 230} width={w + 40} height={22} fill={kind === "shop" ? "#efe9df" : "#e07b2a"} />
      </g>
    ))}
    {kind === "warehouse" && <>
      <rect x={x - 30} y={y - 20} width={20} height={rows * 260 + 260} fill="#2f5d9e" />
      <rect x={x + w + 10} y={y - 20} width={20} height={rows * 260 + 260} fill="#2f5d9e" />
    </>}
  </g>
);

const Person: React.FC<{ x: number; y: number; c: string; s?: number }> = ({ x, y, c, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={0.9}>
    <circle cx={0} cy={-230} r={60} fill="#f1c7a2" />
    <path d="M-100 0 Q-100 -150 0 -160 Q100 -150 100 0 Z" fill={c} />
  </g>
);

function scene(kind: string, f: number) {
  switch (kind) {
    case "office": return (<>
      <rect width={W} height={H} fill="#dfe6ee" />
      <Window x={140} y={300} w={960} h={760} />
      <rect y={1300} width={W} height={H - 1300} fill="#b9c4d1" />
      <rect x={0} y={1420} width={W} height={60} fill="#8a6a4a" />
      <rect x={0} y={1480} width={W} height={700} fill="#6e523a" />
      <rect x={180} y={1130} width={360} height={240} rx={14} fill="#1d2433" />
      <rect x={200} y={1150} width={320} height={200} fill="#3d7bd9" opacity={0.6 + 0.2 * Math.sin(f / 20)} />
      <rect x={340} y={1370} width={40} height={50} fill="#1d2433" />
      <Plant x={1000} y={1310} s={1.2} />
      <rect x={620} y={1360} width={180} height={60} rx={10} fill="#f4f4f4" />
    </>);
    case "home": return (<>
      <rect width={W} height={H} fill="#1a1f3a" />
      <Window x={620} y={260} w={500} h={640} night />
      <circle cx={980} cy={380} r={50} fill="#f4f1d0" />
      <rect y={1350} width={W} height={H - 1350} fill="#3a2b26" />
      <rect x={0} y={1330} width={W} height={50} fill="#5a4034" />
      <path d="M170 1330 L250 1000 L330 1330 Z" fill="#2a2f4f" />
      <ellipse cx={250} cy={980} rx={110} ry={50} fill="#ffd27a" />
      <ellipse cx={250} cy={1250} rx={360} ry={240} fill="#ffd27a" opacity={0.18} />
      <rect x={420} y={1080} width={460} height={290} rx={18} fill="#2a2f3d" />
      <rect x={440} y={1100} width={420} height={250} fill="#6fb6ff" opacity={0.75} />
      <ellipse cx={650} cy={1230} rx={420} ry={260} fill="#6fb6ff" opacity={0.12} />
    </>);
    case "shop": return (<>
      <rect width={W} height={H} fill="#f6efe4" />
      <Shelf x={90} y={260} w={1060} rows={4} kind="shop" />
      <rect y={1360} width={W} height={H - 1360} fill="#d9cdb8" />
      <rect x={60} y={1330} width={1120} height={150} rx={20} fill="#c0392b" />
      <rect x={760} y={1190} width={260} height={150} rx={14} fill="#2d3436" />
      <rect x={780} y={1205} width={220} height={90} fill="#55efc4" />
      <Person x={300} y={1340} c="#2d6cdf" />
    </>);
    case "street": return (<>
      <rect width={W} height={H} fill="#9fd3f2" />
      {[0, 1, 2].map((i) => {
        const x = i * 420 - 20, cols = ["#e6a57e", "#c9d6df", "#f2d398"];
        return (<g key={i}>
          <rect x={x} y={260 + i * 60} width={420} height={1240} fill={cols[i]} />
          {Array.from({ length: 6 }, (_, k) => <rect key={k} x={x + 50 + (k % 2) * 180} y={360 + i * 60 + Math.floor(k / 2) * 220} width={130} height={150} fill="#5c7fa3" />)}
          <rect x={x + 40} y={1180} width={340} height={300} fill="#3b4b5c" />
          <rect x={x + 30} y={1110} width={360} height={70} fill={["#d63031", "#0984e3", "#00b894"][i]} />
        </g>);
      })}
      <rect y={1500} width={W} height={200} fill="#cfcfcf" />
      <rect y={1700} width={W} height={H - 1700} fill="#555" />
      {Array.from({ length: 6 }, (_, i) => <rect key={i} x={((i * 260 - f * 6) % 1560) - 160} y={1860} width={150} height={20} fill="#f5f5f5" />)}
      <Person x={250} y={1640} c="#e17055" s={0.9} />
      <Person x={900} y={1650} c="#6c5ce7" s={0.85} />
    </>);
    case "bank": return (<>
      <rect width={W} height={H} fill="#e9e4da" />
      <path d="M100 520 L620 220 L1140 520 Z" fill="#cfc6b6" />
      {Array.from({ length: 5 }, (_, i) => <rect key={i} x={160 + i * 200} y={560} width={110} height={900} fill="#f7f3ea" stroke="#d6cfc0" strokeWidth={6} />)}
      <rect y={1460} width={W} height={H - 1460} fill="#bfb6a4" />
      <circle cx={620} cy={420} r={70} fill="#e1b84b" />
      <text x={620} y={450} textAnchor="middle" fontSize={90} fontFamily="Arial" fontWeight={700} fill="#8a6a10">€</text>
    </>);
    case "warehouse": return (<>
      <rect width={W} height={H} fill="#cfd6dd" />
      <Shelf x={130} y={220} w={980} rows={4} kind="warehouse" />
      <rect y={1360} width={W} height={H - 1360} fill="#9aa4ad" />
      <rect x={0} y={1600} width={W} height={18} fill="#f1c40f" />
      <Box x={140} y={1180} w={220} h={180} />
      <Box x={380} y={1240} w={160} h={120} c="#b8874f" />
    </>);
    case "cafe": return (<>
      <rect width={W} height={H} fill="#3b2a22" />
      {Array.from({ length: 5 }, (_, i) => (<g key={i}>
        <line x1={160 + i * 230} y1={0} x2={160 + i * 230} y2={300 + (i % 2) * 80} stroke="#111" strokeWidth={4} />
        <circle cx={160 + i * 230} cy={320 + (i % 2) * 80} r={36} fill="#ffcf7a" />
        <circle cx={160 + i * 230} cy={320 + (i % 2) * 80} r={140} fill="#ffcf7a" opacity={0.12} />
      </g>))}
      <rect x={60} y={620} width={1120} height={420} fill="#2a1d17" />
      {Array.from({ length: 6 }, (_, i) => <rect key={i} x={110 + i * 180} y={680} width={120} height={300} rx={10} fill={i % 2 ? "#8d6e63" : "#a1887f"} />)}
      <rect y={1340} width={W} height={H - 1340} fill="#6d4c41" />
      <rect x={0} y={1320} width={W} height={60} fill="#8d6e63" />
      <rect x={760} y={1080} width={300} height={260} rx={20} fill="#b0bec5" />
      <rect x={820} y={1250} width={70} height={90} fill="#fff" />
    </>);
    case "meeting": return (<>
      <rect width={W} height={H} fill="#e8edf3" />
      <rect x={180} y={320} width={880} height={600} rx={14} fill="#fff" stroke="#c5ccd6" strokeWidth={12} />
      <polyline points="260,820 420,700 560,760 720,560 900,430" fill="none" stroke="#2d9cdb" strokeWidth={16} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={280 + i * 170} y={860 - (i + 1) * 70} width={80} height={(i + 1) * 70} fill="#27ae6088" />)}
      <rect y={1350} width={W} height={H - 1350} fill="#c3cbd6" />
      <ellipse cx={620} cy={1500} rx={560} ry={140} fill="#7b5b43" />
      <Person x={220} y={1420} c="#34495e" />
      <Person x={1020} y={1420} c="#8e44ad" />
    </>);
    case "classroom": return (<>
      <rect width={W} height={H} fill="#e9dfc9" />
      <rect x={120} y={300} width={1000} height={620} fill="#2e4d3c" stroke="#8a6a4a" strokeWidth={24} />
      <rect y={1350} width={W} height={H - 1350} fill="#b98d5f" />
      {[0, 1, 2].map((i) => <rect key={i} x={120 + i * 360} y={1380} width={280} height={40} fill="#7a5537" />)}
    </>);
    case "factory": return (<>
      <rect width={W} height={H} fill="#c9d1d8" />
      {[0, 1, 2].map((i) => <rect key={i} x={140 + i * 360} y={260} width={120} height={500} fill="#7f8c8d" />)}
      {[0, 1, 2].map((i) => <circle key={i} cx={200 + i * 360} cy={230 - ((f * 2 + i * 40) % 160)} r={60} fill="#ecf0f1" opacity={0.7} />)}
      <rect x={60} y={760} width={1120} height={560} fill="#95a5a6" />
      <rect y={1320} width={W} height={H - 1320} fill="#7f8c8d" />
      <rect x={0} y={1380} width={W} height={70} fill="#2c3e50" />
      {Array.from({ length: 5 }, (_, i) => <Box key={i} x={((i * 300 + f * 5) % 1500) - 200} y={1270} w={140} h={110} />)}
    </>);
    default: return null;
  }
}

export const PLACES = ["office", "home", "shop", "street", "bank", "warehouse", "cafe", "meeting", "classroom", "factory"];

export const Place: React.FC<{ kind: string }> = ({ kind }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", inset: -80, overflow: "hidden" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, filter: "blur(5px) saturate(1.05)" }}>
        {scene(kind, f)}
      </svg>
      {/* viñeta + oscurecido arriba para que se lean los subtítulos */}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,.15) 30%, rgba(0,0,0,.1) 70%, rgba(0,0,0,.45) 100%)" }} />
    </div>
  );
};
