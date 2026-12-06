import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { continueRender, delayRender, interpolate, spring, useCurrentFrame } from "remotion";

// ---------- battle3d: serie «1 comentario = 1 soldado» en 3D por código (three.js) ----------
// Un pingüino pequeño frente a un ejército vikingo enorme en un fiordo nevado. Personaje y mundo propios.
// visual: { type:"battle3d", shot:"hero|low|wide|army|sign|recruits|face", boards:["TEXTO",...], recruits:0-3,
//           mood:"calm|scared|brave", __t0 (lo pone el motor: segundo absoluto en que empieza la escena) }
type V = Record<string, any>;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const rnd = (i: number, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

const SHOTS: Record<string, { a: number[]; b: number[]; la: number[]; lb?: number[]; fov: number }> = {
  hero:     { a: [0, 1.0, 5.0],    b: [0, 0.85, 4.0],    la: [0, 0.6, 0.6], fov: 34 },
  face:     { a: [0.5, 0.8, 3.0],  b: [-0.3, 0.75, 2.7], la: [0, 0.62, 0.6], fov: 30 },
  low:      { a: [1.0, 0.3, 4.6],  b: [0.4, 0.26, 4.1],  la: [0, 0.95, -1], fov: 40 },
  wide:     { a: [0, 2.2, 7.5],    b: [0, 4.6, 10.5],    la: [0, 0.8, -8], lb: [0, 0.6, -12], fov: 42 },
  army:     { a: [-8, 2.6, -2.5],  b: [6, 3.0, -3.0],    la: [-5, 1.2, -16], lb: [5, 1.2, -16], fov: 40 },
  sign:     { a: [0.9, 1.9, 4.6],  b: [0.6, 2.0, 4.0],   la: [0.5, 1.75, -2.4], fov: 36 },
  recruits: { a: [0, 3.2, 7.4],    b: [0, 2.5, 6.4],     la: [0, 0.9, -1.2], fov: 40 },
};

const Cam: React.FC<{ shot: string; p: number }> = ({ shot, p }) => {
  const { camera } = useThree();
  const s = SHOTS[shot] || SHOTS.hero;
  const e = 1 - Math.pow(1 - p, 2);
  const L = (a: number[], b: number[]) => a.map((x, i) => x + (b[i] - x) * e);
  const pos = L(s.a, s.b), la = L(s.la, s.lb || s.la);
  camera.position.set(pos[0], pos[1], pos[2]);
  (camera as THREE.PerspectiveCamera).fov = s.fov;
  camera.lookAt(la[0], la[1], la[2]);
  (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  return null;
};

const mat = (color: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => <meshStandardMaterial color={color} roughness={0.75} metalness={0} {...o} />;

// Pingüino redondo y simpático. kind: hero | warrior | archer | rider
const Penguin: React.FC<{ t: number; x?: number; z?: number; s?: number; kind?: string; seed?: number; mood?: string; appear?: number; rot?: number }> = ({ t, x = 0, z = 0, s = 1, kind = "hero", seed = 0, mood = "calm", appear = 1, rot = 0 }) => {
  const bob = Math.abs(Math.sin(t * 5 + seed)) * 0.035;
  const sway = Math.sin(t * 2.5 + seed * 2) * 0.07;
  const flap = Math.sin(t * (mood === "scared" ? 22 : 7) + seed) * (mood === "scared" ? 0.35 : mood === "brave" ? 0.5 : 0.18);
  const blink = ((t * 30 + seed * 40) % 100) < 4 ? 0.12 : 1;
  const shake = mood === "scared" ? Math.sin(t * 45) * 0.012 : 0;
  const squash = 1 + Math.sin(t * 5 + seed) * 0.025;
  const eye = mood === "scared" ? 1.35 : 1;
  const ride = kind === "rider" ? 0.42 : 0;
  return (
    <group position={[x + shake, 0, z]} scale={s * appear} rotation={[0, rot + sway * 0.6, 0]}>
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[kind === "rider" ? 0.75 : 0.48, 24]} /><meshBasicMaterial color="#5d7696" transparent opacity={0.35} /></mesh>
      {kind === "rider" && <group position={[0, 0, 0]}>
        {/* foca: su montura */}
        <mesh position={[0, 0.26, 0.05]} scale={[0.42, 0.3, 0.8]}><sphereGeometry args={[1, 24, 18]} />{mat("#8b98a8")}</mesh>
        <mesh position={[0, 0.42, 0.78]} scale={[0.26, 0.25, 0.27]}><sphereGeometry args={[1, 20, 16]} />{mat("#97a4b3")}</mesh>
        <mesh position={[0.1, 0.48, 0.99]}><sphereGeometry args={[0.035, 10, 10]} />{mat("#10131a")}</mesh>
        <mesh position={[-0.1, 0.48, 0.99]}><sphereGeometry args={[0.035, 10, 10]} />{mat("#10131a")}</mesh>
        <mesh position={[0, 0.4, 1.04]}><sphereGeometry args={[0.045, 10, 10]} />{mat("#2a2f3a")}</mesh>
        <mesh position={[0.42, 0.1, 0.25]} rotation={[0, 0, -0.5 + Math.sin(t * 6) * 0.2]} scale={[0.22, 0.05, 0.14]}><sphereGeometry args={[1, 12, 10]} />{mat("#7d8a9a")}</mesh>
        <mesh position={[-0.42, 0.1, 0.25]} rotation={[0, 0, 0.5 - Math.sin(t * 6) * 0.2]} scale={[0.22, 0.05, 0.14]}><sphereGeometry args={[1, 12, 10]} />{mat("#7d8a9a")}</mesh>
      </group>}
      <group position={[0, ride + bob, 0]} scale={[1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash)]}>
        <mesh position={[0, 0.5, 0]} scale={[0.4, 0.5, 0.38]}><sphereGeometry args={[1, 40, 32]} />{mat("#232b3d", { roughness: 0.6 })}</mesh>
        <mesh position={[0, 0.44, 0.1]} scale={[0.31, 0.4, 0.31]}><sphereGeometry args={[1, 36, 28]} />{mat("#fbfdff", { roughness: 0.85 })}</mesh>
        {/* mejillas */}
        <mesh position={[0.2, 0.6, 0.31]} scale={[0.07, 0.045, 0.02]}><sphereGeometry args={[1, 12, 10]} /><meshBasicMaterial color="#ffb3b8" transparent opacity={0.8} /></mesh>
        <mesh position={[-0.2, 0.6, 0.31]} scale={[0.07, 0.045, 0.02]}><sphereGeometry args={[1, 12, 10]} /><meshBasicMaterial color="#ffb3b8" transparent opacity={0.8} /></mesh>
        {/* ojos */}
        {[1, -1].map((k) => <group key={k} position={[0.13 * k, 0.72, 0.31]} scale={[eye, eye * blink, eye]}>
          <mesh><sphereGeometry args={[0.058, 16, 14]} />{mat("#0c0f16", { roughness: 0.2 })}</mesh>
          <mesh position={[0.018, 0.022, 0.045]}><sphereGeometry args={[0.018, 8, 8]} /><meshBasicMaterial color="#fff" /></mesh>
        </group>)}
        <mesh position={[0, 0.63, 0.4]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.7]}><coneGeometry args={[0.07, 0.16, 16]} />{mat("#ff9a1f", { roughness: 0.5 })}</mesh>
        {/* aletas */}
        <group position={[0.38, 0.58, 0]} rotation={[0, 0, -0.35 - flap]}><mesh position={[0.02, -0.2, 0]} scale={[0.06, 0.24, 0.13]}><sphereGeometry args={[1, 14, 12]} />{mat("#1c2333")}</mesh>
          {kind === "warrior" && <group position={[0.03, -0.42, 0.05]} rotation={[1.2, 0, 0]}>
            <mesh position={[0, 0.3, 0]}><boxGeometry args={[0.05, 0.55, 0.015]} />{mat("#dfe6ee", { metalness: 0.7, roughness: 0.25 })}</mesh>
            <mesh><boxGeometry args={[0.2, 0.04, 0.04]} />{mat("#c9972b", { metalness: 0.5, roughness: 0.4 })}</mesh>
          </group>}
        </group>
        <group position={[-0.38, 0.58, 0]} rotation={[0, 0, 0.35 + flap]}><mesh position={[-0.02, -0.2, 0]} scale={[0.06, 0.24, 0.13]}><sphereGeometry args={[1, 14, 12]} />{mat("#1c2333")}</mesh>
          {kind === "archer" && <group position={[-0.05, -0.36, 0.1]} rotation={[0, 0.4, 0]}>
            <mesh rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.3, 0.018, 8, 20, Math.PI]} />{mat("#8a5a2b")}</mesh>
            <mesh><cylinderGeometry args={[0.004, 0.004, 0.6, 4]} />{mat("#f4f4f4")}</mesh>
          </group>}
        </group>
        {/* patas */}
        {kind !== "rider" && [1, -1].map((k) => <mesh key={k} position={[0.15 * k, 0.03, 0.16]} scale={[0.11, 0.035, 0.16]}><sphereGeometry args={[1, 12, 10]} />{mat("#ff9a1f", { roughness: 0.5 })}</mesh>)}
        {/* tocados */}
        {(kind === "warrior" || kind === "rider") && <group position={[0, 0.9, 0.02]}>
          <mesh scale={[1, 0.8, 1]}><sphereGeometry args={[0.27, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />{mat("#c7d0db", { metalness: 0.75, roughness: 0.3 })}</mesh>
          <mesh position={[0, 0.22, -0.02]} rotation={[0, 0, 0]} scale={[0.25, 1, 1]}><sphereGeometry args={[0.16, 12, 10]} />{mat(kind === "rider" ? "#2f7bff" : "#e23a3a")}</mesh>
        </group>}
        {kind === "archer" && <mesh position={[0, 1.02, -0.02]} rotation={[-0.25, 0, 0]}><coneGeometry args={[0.27, 0.36, 20]} />{mat("#2f9e4f")}</mesh>}
        {kind === "hero" && <group position={[0, 0.98, 0]} rotation={[0.1, 0, Math.sin(t * 2) * 0.05]}>
          {/* corona de laurel dorada: el jefe */}
          <mesh position={[0, -0.03, 0.02]} rotation={[Math.PI / 2 - 0.25, 0, 0]}><torusGeometry args={[0.15, 0.028, 8, 24]} />{mat("#f2c230", { metalness: 0.6, roughness: 0.35 })}</mesh>
        </group>}
      </group>
    </group>
  );
};

// Ejército vikingo: cientos de instancias baratas (cuerpo, cabeza, casco, escudo, lanza) con niebla al fondo.
const COLS = 46, ROWS = 26;
const Army: React.FC<{ t: number }> = ({ t }) => {
  const body = React.useRef<THREE.InstancedMesh>(null), head = React.useRef<THREE.InstancedMesh>(null), helm = React.useRef<THREE.InstancedMesh>(null),
    shield = React.useRef<THREE.InstancedMesh>(null), spear = React.useRef<THREE.InstancedMesh>(null), horn = React.useRef<THREE.InstancedMesh>(null), beard = React.useRef<THREE.InstancedMesh>(null);
  const n = COLS * ROWS;
  React.useLayoutEffect(() => {
    const m = new THREE.Object3D(), c = new THREE.Color();
    const tunics = ["#7a2e2e", "#3d5a80", "#5b4636", "#6b3f6b", "#2f5d50"], shields = ["#c0392b", "#f2c230", "#2f6fb3", "#e8e2d4"];
    for (let i = 0; i < n; i++) {
      const col = i % COLS, row = Math.floor(i / COLS);
      const x = (col - COLS / 2 + 0.5) * 1.15 + (rnd(i) - 0.5) * 0.35;
      const z = -11 - row * 1.5 + (rnd(i, 1) - 0.5) * 0.4;
      const y = Math.abs(Math.sin(t * 3.2 + rnd(i, 2) * 6.3)) * 0.06;
      const sc = 1.25 + rnd(i, 3) * 0.3;
      m.rotation.set(0, 0, 0);
      m.position.set(x, 0.5 * sc + y, z); m.scale.set(sc, sc, sc); m.updateMatrix(); body.current!.setMatrixAt(i, m.matrix);
      body.current!.setColorAt(i, c.set(tunics[Math.floor(rnd(i, 4) * tunics.length)]));
      m.position.set(x, 1.12 * sc + y, z); m.updateMatrix(); head.current!.setMatrixAt(i, m.matrix);
      m.position.set(x, 1.2 * sc + y, z); m.updateMatrix(); helm.current!.setMatrixAt(i, m.matrix);
      m.position.set(x, 1.36 * sc + y, z); m.updateMatrix(); horn.current!.setMatrixAt(i, m.matrix);
      m.position.set(x, 1.0 * sc + y, z + 0.14 * sc); m.updateMatrix(); beard.current!.setMatrixAt(i, m.matrix);
      m.position.set(x - 0.28 * sc, 0.62 * sc + y, z + 0.3 * sc); m.rotation.set(Math.PI / 2, 0, 0); m.updateMatrix(); shield.current!.setMatrixAt(i, m.matrix);
      shield.current!.setColorAt(i, c.set(shields[Math.floor(rnd(i, 5) * shields.length)]));
      m.rotation.set(0, 0, Math.sin(t * 2 + rnd(i, 6) * 6) * 0.05); m.position.set(x + 0.36 * sc, 1.05 * sc + y, z + 0.1); m.updateMatrix(); spear.current!.setMatrixAt(i, m.matrix);
    }
    for (const r of [body, head, helm, shield, spear, horn, beard]) { r.current!.instanceMatrix.needsUpdate = true; if (r.current!.instanceColor) r.current!.instanceColor.needsUpdate = true; }
  });
  return (
    <>
      <instancedMesh ref={body} args={[undefined, undefined, n]} frustumCulled={false}><cylinderGeometry args={[0.24, 0.3, 0.95, 10]} />{mat("#ffffff")}</instancedMesh>
      <instancedMesh ref={head} args={[undefined, undefined, n]} frustumCulled={false}><sphereGeometry args={[0.2, 12, 10]} />{mat("#e8b98f")}</instancedMesh>
      <instancedMesh ref={helm} args={[undefined, undefined, n]} frustumCulled={false}><sphereGeometry args={[0.215, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />{mat("#9aa5b1", { metalness: 0.7, roughness: 0.35 })}</instancedMesh>
      <instancedMesh ref={horn} args={[undefined, undefined, n]} frustumCulled={false}><boxGeometry args={[0.56, 0.07, 0.07]} />{mat("#efe6d2")}</instancedMesh>
      <instancedMesh ref={beard} args={[undefined, undefined, n]} frustumCulled={false}><sphereGeometry args={[0.15, 10, 8]} />{mat("#b5651d")}</instancedMesh>
      <instancedMesh ref={shield} args={[undefined, undefined, n]} frustumCulled={false}><cylinderGeometry args={[0.34, 0.34, 0.06, 16]} />{mat("#ffffff")}</instancedMesh>
      <instancedMesh ref={spear} args={[undefined, undefined, n]} frustumCulled={false}><cylinderGeometry args={[0.02, 0.02, 2.3, 5]} />{mat("#5a3d22")}</instancedMesh>
      {/* estandartes rojos */}
      {[-18, -9, 0, 9, 18].map((x, i) => <group key={i} position={[x + 0.5, 0, -11.5 - (i % 2) * 4]}>
        <mesh position={[0, 2, 0]}><cylinderGeometry args={[0.04, 0.04, 4, 6]} />{mat("#4a3320")}</mesh>
        <mesh position={[0.5 + Math.sin(t * 3 + i) * 0.03, 3.4, 0]} rotation={[0, Math.sin(t * 3 + i) * 0.25, 0]}><boxGeometry args={[1, 1.1, 0.03]} />{mat("#c0392b")}</mesh>
      </group>)}
    </>
  );
};

function boardTexture(text: string, small = false) {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#8a5a30"; g.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(60,35,15,${0.12 + rnd(i) * 0.2})`; g.lineWidth = 2 + rnd(i, 1) * 4; g.beginPath(); const y = rnd(i, 2) * 256; g.moveTo(0, y); g.bezierCurveTo(300, y + 14, 700, y - 14, 1024, y + 6); g.stroke(); }
  g.strokeStyle = "#4b2e14"; g.lineWidth = 14; g.strokeRect(7, 7, 1010, 242);
  g.fillStyle = "#fff6e0"; g.textAlign = "center"; g.textBaseline = "middle";
  let size = small ? 120 : 132; g.font = `${size}px CaptionBold, sans-serif`;
  while (g.measureText(text).width > 930 && size > 40) { size -= 6; g.font = `${size}px CaptionBold, sans-serif`; }
  g.shadowColor = "rgba(0,0,0,.45)"; g.shadowOffsetY = 5; g.shadowBlur = 0;
  g.fillText(text, 512, 134);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

const Sign: React.FC<{ boards: string[]; f: number; fps: number; onlyLast?: boolean }> = ({ boards, f, fps, onlyLast }) => {
  const tex = React.useMemo(() => boards.map((b, i) => boardTexture(b, i > 0)), [boards.join("|")]);
  const top = 1.75 + boards.length * 0.4;
  return (
    <group position={[0.5, 0, -2.9]} rotation={[0, -0.05, 0]}>
      <mesh position={[0, top / 2, 0]}><cylinderGeometry args={[0.06, 0.07, top, 8]} />{mat("#5a3b1e")}</mesh>
      {boards.map((b, i) => {
        const s = onlyLast && i < boards.length - 1 ? 1 : spring({ frame: f - 4 - (onlyLast ? 0 : i * 9), fps, config: { damping: 9, stiffness: 160, mass: 0.7 } });
        const w = i === 0 ? 1.7 : 1.2;
        return <mesh key={i} position={[0, top - 0.25 - i * 0.44, 0.08]} rotation={[0, 0, (i % 2 ? 1 : -1) * 0.025 + (1 - s) * 0.5]} scale={[s, s, 1]}>
          <boxGeometry args={[w, i === 0 ? 0.46 : 0.36, 0.06]} />
          <meshStandardMaterial map={tex[i]} roughness={0.9} />
        </mesh>;
      })}
    </group>
  );
};

const World: React.FC<{ v: V; f: number; fps: number; d: number }> = ({ v, f, fps, d }) => {
  const t = (v.__t0 || 0) + f / fps;
  const shot = v.shot || "hero";
  const rec = Math.max(0, Math.min(3, v.recruits || 0));
  const kinds = ["warrior", "archer", "rider"], slots = [[-0.8, -0.55], [0.8, -0.7], [-0.15, -1.75]];
  const mountains = React.useMemo(() => Array.from({ length: 14 }, (_, i) => ({ x: -90 + i * 14 + rnd(i) * 6, h: 14 + rnd(i, 1) * 16, r: 12 + rnd(i, 2) * 8, z: -95 - rnd(i, 3) * 25 })), []);
  const flakes = React.useMemo(() => Array.from({ length: 160 }, (_, i) => ({ x: (rnd(i, 7) - 0.5) * 18, y: rnd(i, 8) * 7, z: 3 - rnd(i, 9) * 14, s: 0.6 + rnd(i, 10) })), []);
  return (
    <>
      <Cam shot={shot} p={interpolate(f, [0, Math.max(20, d)], [0, 1], clamp)} />
      <fog attach="fog" args={["#cfe3f5", 16, 70]} />
      <hemisphereLight args={["#ffffff", "#9db7d6", 1.55]} />
      <directionalLight position={[6, 9, 5]} intensity={1.9} color="#fff3dc" />
      <directionalLight position={[-5, 3, -6]} intensity={0.7} color="#9cc6ff" />
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[400, 400]} />{mat("#eef5fc", { roughness: 1 })}</mesh>
      {mountains.map((m, i) => <group key={i} position={[m.x, 0, m.z]}>
        <mesh position={[0, m.h / 2, 0]}><coneGeometry args={[m.r, m.h, 7]} />{mat(i % 2 ? "#8fa9c7" : "#7f9cbd", { flatShading: true })}</mesh>
        <mesh position={[0, m.h * 0.8, 0]}><coneGeometry args={[m.r * 0.41, m.h * 0.4, 7]} />{mat("#ffffff", { flatShading: true })}</mesh>
      </group>)}
      {/* montículos de nieve y rocas */}
      {Array.from({ length: 16 }, (_, i) => <mesh key={i} position={[(rnd(i, 11) - 0.5) * 16, -0.12, 1.5 - rnd(i, 12) * 9]} scale={[0.5 + rnd(i, 13) * 0.9, 0.22, 0.5 + rnd(i, 14) * 0.6]}><sphereGeometry args={[1, 14, 10]} />{mat(i % 5 === 0 ? "#8894a3" : "#ffffff", { roughness: 1 })}</mesh>)}
      <Army t={t} />
      {v.boards?.length ? <Sign boards={v.boards} f={v.boards_instant ? 999 : f} fps={fps} onlyLast={!!v.boards_new} /> : null}
      <Penguin t={t} z={0.6} mood={v.mood || "calm"} rot={v.turn ? Math.PI : 0} />
      {kinds.slice(0, rec).map((k, i) => {
        const isNew = i === rec - 1 && !v.recruits_instant;
        const s = isNew ? spring({ frame: f - 5, fps, config: { damping: 8, stiffness: 150, mass: 0.7 } }) : 1;
        return <Penguin key={k} t={t} kind={k} x={slots[i][0]} z={slots[i][1]} s={k === "rider" ? 0.95 : 0.88} seed={i + 2} appear={s} mood="brave" rot={-slots[i][0] * 0.12} />;
      })}
      {flakes.map((p, i) => <mesh key={i} position={[p.x + Math.sin(t * 0.8 + i) * 0.3, ((p.y - t * 0.55 * p.s) % 7 + 7) % 7, p.z]}><sphereGeometry args={[0.018 * p.s, 5, 4]} /><meshBasicMaterial color="#fff" /></mesh>)}
    </>
  );
};

export const Battle3D: React.FC<{ v: V }> = ({ v }) => {
  const f = useCurrentFrame();
  const d = Math.round((v.__dur || 3) * 30);
  // las tablas del cartel se pintan con la fuente de los subtítulos: se espera a que esté cargada
  const [ready, setReady] = React.useState(false);
  const [h] = React.useState(() => delayRender("battle-font"));
  React.useEffect(() => { (document as any).fonts.load("100px CaptionBold").catch(() => null).finally(() => { setReady(true); continueRender(h); }); }, [h]);
  return (
    <div style={{ position: "absolute", inset: -80, background: "linear-gradient(180deg, #5fa3e6 0%, #a9d1f5 38%, #e6f1fb 62%, #eef5fc 100%)" }}>
      <div style={{ position: "absolute", left: 80, top: 80, width: 1080, height: 1920 }}>
        {ready && <ThreeCanvas width={1080} height={1920} linear={false} camera={{ fov: 36, near: 0.1, far: 400, position: [0, 1, 4] }} gl={{ antialias: true, alpha: true }}>
          <World v={v} f={f} fps={30} d={d} />
        </ThreeCanvas>}
      </div>
    </div>
  );
};
