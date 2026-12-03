import React from "react";
import { Composition } from "remotion";
import { Reel, ReelProps } from "./Reel";

const demo: ReelProps = {
  fps: 30,
  duration: 6,
  hook: "¿SABÍAS ESTO?",
  theme: { bg1: "#050a1a", bg2: "#0b2a6b", accent: "#1e8aff", text: "#ffffff", warm: "#ffb020" },
  captions: { y: 640, size: 92 },
  audio: null,
  music: null,
  musicVolume: 0.1,
  handle: "@cuenta",
  scenes: [{ start: 0, end: 6, visual: { type: "actors", actors: [{ emoji: "robot", x: 540, y: 1150, size: 420, enter: "pop", motion: "float" }], label: "Demo" } }],
  groups: [],
};

export const Root: React.FC = () => (
  <Composition
    id="Reel"
    component={Reel as any}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={180}
    defaultProps={demo as any}
    calculateMetadata={({ props }) => ({
      durationInFrames: Math.max(30, Math.ceil(((props as any).duration || 6) * 30)),
    })}
  />
);
