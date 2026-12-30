// Les armes propres à chaque carte, en 3D : objets lancés ou posés, zones au sol, barrières, jets et ondes. Les réglages viennent de src/looks.js.
import { LOOKS, LOOK_LIST, BULLET_FROM, DEVICE_FROM, TINTS } from '../../src/looks.js';
import { UPGRADES } from '../../src/upgrades.js';
import { fish } from './chiefs.js';

const box2 = (k, c, w = 0.6) => k.box(w, w * 0.8, w * 0.9, c, 0, 0, 0).box(w * 0.16, w * 0.81, w * 0.91, '#e8cf9c', 0, 0, 0);
const wheel = (k, r, w, x, y, z) => k.tube(r, r, w, '#14181b', x, y, z, { rot: [0, 0, 1.57] }).tube(r * 0.5, r * 0.5, w + 0.02, '#c9ced1', x, y, z, { rot: [0, 0, 1.57] });
export const ARM_PROPS = {
  staple: k => k.box(0.3, 0.05, 0.07, '#e6ecef', 0, 0, 0, { glow: true }).box(0.05, 0.05, 0.3, '#e6ecef', 0.13, 0, 0.13, { glow: true }).box(0.05, 0.05, 0.3, '#e6ecef', -0.13, 0, 0.13, { glow: true }),
  cup2: k => k.tube(0.22, 0.17, 0.42, '#ffffff').tube(0.18, 0.18, 0.03, '#4a2916', 0, 0.21, 0).ring(0.12, 0.04, '#ffffff', 0.26, 0, 0),
  chair2: k => { k.soft(0.84, 0.16, 0.8, '#3d6fb8', 0, 0.56, 0, 0.07).soft(0.78, 0.86, 0.13, '#3d6fb8', 0, 1.1, 0.42, 0.06).tube(0.05, 0.05, 0.36, '#8790a5', 0, 0.32, 0); for (let i = 0; i < 5; i++) { const a = i * 1.257; k.box(0.42, 0.06, 0.08, '#20242f', Math.cos(a) * 0.2, 0.13, Math.sin(a) * 0.2, { rot: [0, -a, 0] }).ball(0.07, '#14181b', Math.cos(a) * 0.4, 0.07, Math.sin(a) * 0.4); } },
  postit2: k => k.box(0.42, 0.03, 0.42, '#ffe14d', 0, 0, 0, { glow: true }).box(0.28, 0.035, 0.04, '#6b5a10', 0, 0, -0.05).box(0.28, 0.035, 0.04, '#6b5a10', 0, 0, 0.07),
  keycap: k => k.soft(0.36, 0.24, 0.36, '#4b5563', 0, 0, 0, 0.05).box(0.26, 0.03, 0.26, '#eef2f5', 0, 0.12, 0).box(0.05, 0.035, 0.14, '#20262b', 0, 0.125, 0),
  mail2: k => { k.box(0.62, 0.05, 0.42, '#ffffff'); for (const s of [-1, 1]) k.box(0.36, 0.06, 0.03, '#2f8fd8', s * 0.14, 0.01, -0.06, { rot: [0, s * 0.6, 0] }); k.ball(0.07, '#e8485a', 0.24, 0.03, -0.14, { glow: true }); },
  strapclip: k => k.ring(0.24, 0.04, '#2f3f4c'),
  pallet2: k => { for (let i = 0; i < 5; i++) k.box(1.5, 0.08, 0.22, '#c69a62', 0, 0.1, -0.56 + i * 0.28); for (const s of [-1, 0, 1]) k.box(0.18, 0.16, 1.35, '#a57c48', s * 0.62, -0.02, 0); },
  plank: k => k.box(0.2, 0.07, 1, '#c69a62'),
  snow2: k => { k.ball(0.42, '#dff2fd'); for (let i = 0; i < 6; i++) k.ball(0.15, '#a9d4ee', Math.cos(i * 1.05) * 0.34, Math.sin(i * 1.7) * 0.2, Math.sin(i * 1.05) * 0.34); },
  iceshard: k => k.cone(0.11, 0.6, '#c9f1ff', 0, 0, 0, { rot: [1.57, 0, 0], glow: true }),
  peas2: k => k.soft(0.5, 0.62, 0.26, '#3f9b4f', 0, 0, 0, 0.1).box(0.4, 0.26, 0.28, '#eaf7ff', 0, -0.03, 0).ball(0.08, '#8be05f', -0.1, 0, 0.13).ball(0.08, '#8be05f', 0.08, -0.04, 0.13).ball(0.08, '#8be05f', 0, 0, -0.13).box(0.54, 0.08, 0.1, '#2f7a3c', 0, 0.32, 0),
  pea: k => k.ball(0.15, '#7be04a', 0, 0.13, 0),
  thermo2: k => k.tube(0.07, 0.07, 0.7, '#ffffff', 0, 0, 0, { rot: [1.57, 0, 0] }).tube(0.045, 0.045, 0.5, '#d8302a', 0, 0.04, -0.05, { rot: [1.57, 0, 0], glow: true }).ball(0.14, '#d8302a', 0, 0, -0.36, { glow: true }),
  cable2: k => k.tube(0.04, 0.04, 0.6, '#e07a20', 0, 0, 0, { rot: [1.57, 0, 0], glow: true }).box(0.13, 0.11, 0.16, '#f3f6f8', 0, 0, 0.34),
  usb2: k => k.soft(0.3, 0.16, 0.52, '#5a6fd8', 0, 0, 0, 0.05).box(0.2, 0.1, 0.2, '#c9ced1', 0, 0, 0.34).ball(0.06, '#ff3a2a', 0, 0.09, -0.1, { glow: true }),
  orb: k => { k.ball(0.42, '#7fe0ff', 0, 0, 0, { glow: true }).ball(0.24, '#ffffff', 0, 0.18, 0.14, { glow: true }); for (let i = 0; i < 3; i++) k.ring(0.56, 0.03, '#d8f6ff', 0, 0, 0, { rot: [i * 1.05, i, 0], glow: true }); },
  disk2: k => k.soft(0.56, 0.12, 0.72, '#8c98a5', 0, 0, 0, 0.04).tube(0.23, 0.23, 0.14, '#e8edf0', 0, 0.01, 0.06).tube(0.06, 0.06, 0.16, '#39434a', 0, 0.01, 0.06).box(0.05, 0.15, 0.3, '#d8302a', 0.13, 0.01, -0.14, { rot: [0, 0.6, 0] }),
  bottle2: k => k.tube(0.36, 0.36, 0.72, '#8fd0f5', 0, 0, 0, { rot: [0, 0, 1.57] }).tube(0.37, 0.37, 0.1, '#4fa8e0', -0.1, 0, 0, { rot: [0, 0, 1.57] }).tube(0.13, 0.2, 0.2, '#2f7fd8', 0.44, 0, 0, { rot: [0, 0, -1.57] }),
  wbomb: k => k.ball(0.3, '#3f9bf0', 0, 0, 0, { scale: [1, 1.15, 1] }).cone(0.09, 0.14, '#1f5fb0', 0, 0.38, 0).ball(0.08, '#d8efff', 0.1, 0.14, 0.2),
  tray2: k => k.soft(1, 0.08, 0.66, '#c07a30', 0, 0, 0, 0.03).tube(0.2, 0.17, 0.08, '#ffffff', -0.2, 0.08, 0).ball(0.14, '#f3dc8a', -0.2, 0.13, 0, { scale: [1, 0.6, 1] }).box(0.2, 0.18, 0.2, '#e8485a', 0.26, 0.12, 0.05),
  ball2: k => { k.ball(0.32, '#ff8ab0'); for (const s of [-1, 1]) k.ball(0.05, '#20262b', s * 0.12, 0.08, 0.28).ball(0.05, '#20262b', s * 0.12, 0.08, -0.28); },
  parcel2: k => box2(k, '#b98549', 0.62),
  tyre2: k => { k.ring(0.5, 0.2, '#23272b', 0, 0.68, 0, { rot: [0, 1.57, 0] }).tube(0.32, 0.32, 0.22, '#c9ced1', 0, 0.68, 0, { rot: [0, 0, 1.57] }).tube(0.09, 0.09, 0.26, '#59646e', 0, 0.68, 0, { rot: [0, 0, 1.57] }); },
  flare2: k => k.tube(0.09, 0.09, 0.5, '#e8303a', 0, 0, 0, { rot: [1.57, 0, 0] }).ball(0.2, '#ffcf5a', 0, 0, 0.32, { glow: true }),
  rocket: k => { k.tube(0.13, 0.13, 0.6, '#eef2f5', 0, 0, 0, { rot: [1.57, 0, 0] }).cone(0.13, 0.24, '#2f9e8b', 0, 0, 0.42, { rot: [1.57, 0, 0] }).ball(0.11, '#ffb040', 0, 0, -0.36, { glow: true }); for (const s of [-1, 1]) k.box(0.22, 0.03, 0.2, '#e8485a', s * 0.18, 0, -0.2).box(0.03, 0.22, 0.2, '#e8485a', 0, s * 0.18, -0.2); },
  nitro2: k => k.tube(0.2, 0.2, 0.5, '#c9d4f5').tube(0.21, 0.21, 0.16, '#4a5fc8').tube(0.1, 0.14, 0.14, '#59646e', 0, 0.3, 0),
  needle: k => k.cone(0.09, 1, '#ffd766', 0, 0, 0.1, { rot: [1.57, 0, 0], glow: true }).ring(0.1, 0.035, '#c8a030', 0, 0, -0.45, { rot: [1.57, 0, 0] }),
  arrow2: k => k.tube(0.035, 0.035, 0.9, '#d8f8ff', 0, 0, 0, { rot: [1.57, 0, 0], glow: true }).cone(0.15, 0.32, '#5fe0f0', 0, 0, 0.55, { rot: [1.57, 0, 0], glow: true }).ring(0.18, 0.03, '#5fe0f0', 0, 0, -0.2, { glow: true }),
  bolt2: k => k.cone(0.13, 1.1, '#c9f1ff', 0, 0, 0.1, { rot: [1.57, 0, 0], glow: true }).box(0.3, 0.03, 0.2, '#8a5a30', 0, 0, -0.45),
  medkit2: k => k.soft(0.7, 0.5, 0.34, '#e8485a', 0, 0, 0, 0.06).box(0.12, 0.34, 0.36, '#ffffff').box(0.34, 0.12, 0.36, '#ffffff').box(0.24, 0.06, 0.08, '#8f2a34', 0, 0.3, 0),
  plant2: k => { k.tube(0.34, 0.24, 0.46, '#c8693a', 0, 0.23, 0).tube(0.36, 0.36, 0.1, '#b0572c', 0, 0.46, 0).tube(0.07, 0.09, 0.75, '#2f7a3c', 0, 0.85, 0); k.at(0, 1.3, 0.12, q => { for (const s of [-1, 1]) { q.ball(0.4, s > 0 ? '#3f9b4f' : '#57b868', 0, s * 0.16, 0, { scale: [1, 0.5, 1.1], rot: [-s * 0.35, 0, 0] }); for (let i = 0; i < 6; i++) q.cone(0.045, 0.17, '#ffffff', Math.sin((i - 2.5) * 0.42) * 0.34, s * 0.03, Math.cos((i - 2.5) * 0.42) * 0.38, { rot: [s > 0 ? 3.14 : 0, 0, 0] }); } q.ball(0.28, '#c8304a', 0, 0, 0.04, { scale: [1, 0.3, 1] }); }); for (const s of [-1, 1]) k.ball(0.22, '#57b868', s * 0.3, 0.62, 0, { scale: [1.2, 0.25, 0.6], rot: [0, 0, s * 0.4] }); },
  heater2: k => { k.soft(1.3, 0.85, 0.3, '#f1f4f6', 0, 0.62, 0, 0.08); for (const z of [-0.17, 0.17]) for (const y of [0.42, 0.62, 0.82]) k.tube(0.05, 0.05, 1.05, '#ff4a20', 0, y, z, { rot: [0, 0, 1.57], glow: true }); for (const s of [-1, 1]) k.box(0.1, 0.12, 0.5, '#59646e', s * 0.46, 0.1, 0); },
  penguin2: k => { k.ball(0.36, '#26323a', 0, 0.5, 0, { scale: [0.95, 1.3, 0.9] }).ball(0.29, '#ffffff', 0, 0.46, 0.12, { scale: [0.9, 1.3, 0.85] }).ball(0.26, '#26323a', 0, 1, 0).cone(0.08, 0.2, '#ff9a2e', 0, 0.98, 0.3, { rot: [1.57, 0, 0] }).box(0.5, 0.14, 0.44, '#ffc21f', 0, 0.72, 0.02); for (const s of [-1, 1]) k.ball(0.055, '#ffffff', s * 0.1, 1.06, 0.2).ball(0.03, '#14181b', s * 0.1, 1.06, 0.245).soft(0.1, 0.5, 0.24, '#1b252b', s * 0.38, 0.56, 0, 0.04, { rot: [0, 0, s * 0.35] }).box(0.2, 0.06, 0.28, '#ff9a2e', s * 0.15, 0.04, 0.08); },
  robot2: k => { k.soft(0.62, 0.5, 0.56, '#eef2f5', 0, 0.5, 0, 0.12).soft(0.52, 0.4, 0.46, '#2f9e5b', 0, 0.98, 0, 0.12).box(0.4, 0.17, 0.03, '#14231a', 0, 1, 0.23).tube(0.02, 0.02, 0.26, '#59646e', 0, 1.3, 0).ball(0.06, '#6ff0a0', 0, 1.44, 0, { glow: true }).box(0.1, 0.26, 0.03, '#2f9e5b', 0, 0.52, 0.29).box(0.26, 0.1, 0.03, '#2f9e5b', 0, 0.52, 0.29); for (const s of [-1, 1]) { k.ball(0.055, '#6ff0a0', s * 0.1, 1, 0.24, { glow: true }).box(0.1, 0.34, 0.14, '#c9d2d8', s * 0.38, 0.52, 0.04); wheel(k, 0.18, 0.14, s * 0.3, 0.18, 0); } },
  pigeon2: k => { k.ball(0.3, '#9aa6b5', 0, 0, 0, { scale: [0.85, 0.85, 1.4] }).ball(0.18, '#6d7a90', 0, 0.2, 0.36).cone(0.06, 0.16, '#ff9a2e', 0, 0.18, 0.56, { rot: [1.57, 0, 0] }).box(0.26, 0.04, 0.34, '#59657a', 0, 0.02, -0.5).box(0.22, 0.16, 0.2, '#ffffff', 0, -0.32, 0.05); for (const s of [-1, 1]) k.ball(0.03, '#14181b', s * 0.12, 0.25, 0.46).box(0.75, 0.05, 0.4, '#7f8a99', s * 0.52, 0.1, 0, { rot: [0, s * 0.2, s * 0.25] }); },
  scooter2: k => { k.soft(0.36, 0.14, 1, '#d04f9a', 0, 0.36, 0, 0.05).soft(0.42, 0.42, 0.6, '#d04f9a', 0, 0.62, -0.36, 0.1).box(0.36, 0.1, 0.55, '#20262b', 0, 0.87, -0.34).soft(0.42, 0.75, 0.12, '#d04f9a', 0, 0.72, 0.52, 0.05, { rot: [-0.2, 0, 0] }).tube(0.03, 0.03, 0.7, '#20262b', 0, 1.18, 0.42, { rot: [0, 0, 1.57] }).ball(0.09, '#fff3b0', 0, 1, 0.6, { glow: true }).box(0.56, 0.5, 0.46, '#b98549', 0, 1.15, -0.62); wheel(k, 0.24, 0.16, 0, 0.24, 0.6); wheel(k, 0.24, 0.16, 0, 0.24, -0.6); },
  forklift2: k => { k.soft(1.1, 0.7, 1.4, '#f0a020', 0, 0.6, -0.3, 0.1).box(1, 0.1, 0.9, '#20262b', 0, 1.95, -0.3).box(0.5, 0.4, 0.5, '#39434a', 0, 1.1, -0.35); for (const s of [-1, 1]) { k.box(0.08, 1.05, 0.08, '#20262b', s * 0.45, 1.42, 0.12).box(0.08, 1.05, 0.08, '#20262b', s * 0.45, 1.42, -0.7).box(0.1, 2, 0.12, '#39434a', s * 0.32, 1.05, 0.52).box(0.16, 0.08, 1.2, '#c9ced1', s * 0.28, 0.16, 1.1); for (const z of [-0.75, 0.2]) wheel(k, 0.27, 0.2, s * 0.5, 0.27, z); } k.box(0.9, 0.7, 0.8, '#b98549', 0, 0.57, 1.05).box(0.14, 0.71, 0.81, '#e8cf9c', 0, 0.57, 1.05).ball(0.12, '#ff5a1a', 0, 2.08, -0.3, { glow: true }); },
  camera2: k => k.soft(0.34, 0.3, 0.74, '#eef2f5', 0, 0, 0, 0.05).tube(0.13, 0.13, 0.12, '#14181b', 0, 0, 0.42, { rot: [1.57, 0, 0] }).ball(0.08, '#ff2a2a', 0, 0, 0.47, { glow: true }).box(0.06, 0.4, 0.06, '#59646e', 0, 0.28, -0.12),
  cone2: k => k.box(0.72, 0.08, 0.72, '#ff7a1f', 0, 0.04, 0).cone(0.27, 0.95, '#ff7a1f', 0, 0.54, 0).tube(0.13, 0.18, 0.2, '#ffffff', 0, 0.56, 0),
  clock2: k => { k.tube(0.44, 0.44, 0.24, '#e04a3a', 0, 0.58, 0, { rot: [1.57, 0, 0] }).tube(0.37, 0.37, 0.27, '#ffffff', 0, 0.58, 0, { rot: [1.57, 0, 0] }).box(0.05, 0.26, 0.3, '#20262b', 0, 0.68, 0).box(0.2, 0.05, 0.3, '#20262b', 0.08, 0.58, 0); for (const s of [-1, 1]) k.dome(0.2, '#ffc21f', s * 0.27, 0.98, 0, 1.5, { rot: [0, 0, -s * 0.5] }).box(0.09, 0.26, 0.09, '#20262b', s * 0.27, 0.12, 0, { rot: [0, 0, s * 0.4] }); },
  trap2: k => { k.tube(0.5, 0.52, 0.07, '#6b5a48', 0, 0.04, 0).tube(0.17, 0.17, 0.1, '#c8402f', 0, 0.07, 0); for (let i = 0; i < 12; i++) { const a = i * 0.5236; k.cone(0.07, 0.28, '#d9dee2', Math.cos(a) * 0.46, 0.18, Math.sin(a) * 0.46); } },
  cuckoo2: k => { k.box(0.6, 0.55, 0.42, '#b98549', 0, 0, 0); for (const s of [-1, 1]) k.box(0.52, 0.07, 0.54, '#8a5a30', s * 0.2, 0.36, 0, { rot: [0, 0, -s * 0.65] }).box(0.6, 0.04, 0.3, '#ffd21f', s * 0.52, 0.05, -0.05, { rot: [0, 0, s * 0.35] }); k.tube(0.17, 0.17, 0.03, '#ffffff', 0, -0.06, 0.22, { rot: [1.57, 0, 0] }).box(0.03, 0.13, 0.04, '#20262b', 0, -0.02, 0.235).ball(0.11, '#ffd21f', 0, 0.2, 0.28).cone(0.04, 0.1, '#ff8a2e', 0, 0.2, 0.42, { rot: [1.57, 0, 0] }); },
  icicle2: k => k.cone(0.26, 1.7, '#c9f1ff', 0, 0.8, 0, { rot: [3.14, 0, 0], glow: true }).cone(0.13, 0.9, '#8fdcf5', 0.2, 1.1, 0.05, { rot: [3.14, 0, 0], glow: true }),
  table2: k => { k.tube(0.95, 0.95, 0.1, '#b98549', 0, 0.72, 0).tube(0.1, 0.14, 0.7, '#59646e', 0, 0.36, 0).box(0.4, 0.03, 0.3, '#39434a', 0, 0.79, 0).box(0.4, 0.28, 0.03, '#7fd0ee', 0, 0.94, -0.15, { rot: [-0.2, 0, 0], glow: true }); for (let i = 0; i < 4; i++) k.box(0.2, 0.02, 0.28, '#ffffff', Math.cos(i * 1.57 + 0.8) * 0.6, 0.78, Math.sin(i * 1.57 + 0.8) * 0.6); },
  glass2: k => { for (const y of [0.06, 1.34]) k.tube(0.5, 0.5, 0.12, '#b98030', 0, y, 0); k.cone(0.38, 0.6, '#dff4fb', 0, 0.42, 0).cone(0.38, 0.6, '#dff4fb', 0, 0.98, 0, { rot: [3.14, 0, 0] }).cone(0.3, 0.34, '#f0c050', 0, 0.3, 0, { glow: true }); for (let i = 0; i < 3; i++) k.tube(0.04, 0.04, 1.2, '#8a5a30', Math.cos(i * 2.09) * 0.42, 0.7, Math.sin(i * 2.09) * 0.42); },
  icebrick: k => { k.soft(0.6, 1.25, 0.46, '#5fbfee', 0, 0.62, 0, 0.07).box(0.1, 0.8, 0.02, '#e6f8ff', -0.14, 0.7, 0.235, { glow: true }).box(0.1, 0.8, 0.02, '#e6f8ff', 0.14, 0.7, -0.235, { glow: true }).box(0.5, 0.05, 0.36, '#e6f8ff', 0, 1.25, 0, { glow: true }); },
  beltslat: k => k.box(0.42, 0.1, 1.3, '#4c585f', 0, 0.07, 0).box(0.1, 0.03, 1.28, '#f0a020', 0.12, 0.13, 0).box(0.42, 0.22, 0.1, '#c9ced1', 0, 0.12, 0.68).box(0.42, 0.22, 0.1, '#c9ced1', 0, 0.12, -0.68),
  wetsign: k => { for (const s of [-1, 1]) k.box(0.5, 0.86, 0.05, '#ffd21f', 0, 0.42, s * 0.14, { rot: [-s * 0.3, 0, 0] }).box(0.1, 0.34, 0.06, '#20262b', 0, 0.44, s * 0.15, { rot: [-s * 0.3, 0, 0.3] }); },
  folder2: k => k.soft(0.6, 0.14, 0.46, '#d8a860', 0, 0, 0, 0.03).box(0.5, 0.06, 0.4, '#ffffff', 0, 0.09, 0),
  // armes de mêlée : le manche vers le joueur, la pointe vers l'avant (+z)
  swMouse: k => { k.soft(0.36, 0.22, 0.52, '#eef2f5', 0, 0, 0.1, 0.1).box(0.02, 0.23, 0.2, '#8a96a0', 0, 0.005, 0.25).tube(0.04, 0.04, 0.08, '#39434a', 0, 0.12, 0.22, { rot: [0, 0, 1.57] }); },
  swCutter: k => k.soft(0.16, 0.14, 0.6, '#ffc21f', 0, 0, -0.2, 0.04).box(0.12, 0.03, 0.6, '#dfe6ea', 0, 0, 0.35, { glow: true }).box(0.06, 0.16, 0.12, '#20262b', 0, 0.02, -0.1),
  swFish: k => k.at(0, 0, 0, q => fish(q, 1.25), [0, -1.57, 0]),
  swUmbrella: k => { k.tube(0.03, 0.03, 1.1, '#20262b', 0, 0, -0.1, { rot: [1.57, 0, 0] }).dome(0.62, '#26324a', 0, 0, 0.2, 1.2, { rot: [1.57, 0, 0] }).ball(0.05, '#ffc21f', 0, 0, 0.86); },
  swWhip: k => k.soft(0.3, 0.14, 0.42, '#c9ced1', 0, 0, 0.1, 0.04).ring(0.14, 0.05, '#ff7a1f', 0, 0, 0.36),
  swWiper: k => k.box(0.08, 0.08, 1.7, '#20262b', 0, 0.08, 0).box(0.05, 0.22, 1.9, '#39434a', 0, -0.06, 0.1).box(0.16, 0.1, 0.24, '#c9ced1', 0, 0.1, -0.2),
  swPendulum: k => k.tube(0.05, 0.05, 1.3, '#c8a030', 0, 0, -0.35, { rot: [1.57, 0, 0] }).tube(0.42, 0.42, 0.12, '#ffd766', 0, 0, 0.5).tube(0.26, 0.26, 0.14, '#c8a030', 0, 0, 0.5),
  swClocker: k => k.soft(0.44, 0.34, 0.5, '#6d3fc4', 0, 0, 0.05, 0.06).box(0.34, 0.06, 0.2, '#ffffff', 0, 0.17, 0.1).box(0.3, 0.1, 0.1, '#20262b', 0, -0.05, 0.33).tube(0.05, 0.05, 0.4, '#20262b', 0, 0, -0.35, { rot: [1.57, 0, 0] }),
  swTorch: k => k.tube(0.07, 0.05, 1, '#8a5a30', 0, 0, -0.2, { rot: [1.57, 0, 0] }).tube(0.12, 0.09, 0.26, '#5a4326', 0, 0, 0.32, { rot: [1.57, 0, 0] }).ball(0.2, '#ff8a2a', 0, 0, 0.55, { glow: true }).ball(0.12, '#ffe27a', 0, 0.02, 0.68, { glow: true }),
  swPickaxe: k => k.tube(0.05, 0.05, 1.2, '#8a5a30', 0, 0, -0.2, { rot: [1.57, 0, 0] }).cone(0.08, 0.5, '#c9ced1', 0.26, 0, 0.36, { rot: [0, 0, -1.57] }).cone(0.08, 0.5, '#c9ced1', -0.26, 0, 0.36, { rot: [0, 0, 1.57] }).box(0.16, 0.14, 0.14, '#8a96a0', 0, 0, 0.36),
  dust: k => k.box(0.2, 0.02, 0.2, '#ffffff', 0, 0, 0, { glow: true }),
};
export const ARM_CAPS = { ...Object.fromEntries(Object.keys(ARM_PROPS).map(k => [k, 40])), staple: 120, pea: 200, postit2: 70, keycap: 120, mail2: 170, iceshard: 110, cable2: 130, needle: 120, icicle2: 70, icebrick: 120, beltslat: 120, cone2: 80, folder2: 90, dust: 260, trap2: 60, plank: 60, wetsign: 24 };

// Les petits objets sont grossis : on doit les suivre des yeux de loin.
const BIGGER = { staple: 1.8, keycap: 1.6, postit2: 1.7, cup2: 1.5, mail2: 1.35, iceshard: 1.3, pea: 1.5, cable2: 1.2, ball2: 1.2, wbomb: 1.3, usb2: 1.3, peas2: 1.5, nitro2: 1.4, disk2: 1.2, needle: 1.6, arrow2: 1.5, bolt2: 1.5, flare2: 1.2, dust: 1.6, tray2: 1.2, medkit2: 1.2, thermo2: 1.2 };
const MIX = ['#ffd21f', '#48d77c', '#3f8fd8', '#d0487f', '#ff8a3a'];
// Armes que l'on voit balayer, par leur clé dans UPGRADES ; rope : au bout d'un fil.
const SWING = { mouse: ['swMouse', '#20262b'], cutter: ['swCutter'], fish: ['swFish'], umbrella: ['swUmbrella'], whip: ['swWhip', '#ff7a1f'], wiper: ['swWiper', '#39434a'], pendulum: ['swPendulum'], clocker: ['swClocker'], torch: ['swTorch'], pickaxe: ['swPickaxe'] };
// tools : ce que world.js sait dessiner (item, mark, beam, puff, light, fan), U : échelle.
export function armStage({ item, mark, beam, puff, light, fan, col, U, yawOf, along, isSide, eye }) {
  const seen = new Map();
  function bullet([id, , , a, kind, size], x, y, now) {
    const key = LOOK_LIST[kind - BULLET_FROM], l = LOOKS[key]; if (!l) return; const X = x / U, Z = y / U;
    // Un lancer en cloche monte (la taille reçue est sa hauteur) ; une boule de neige grossit.
    const lofted = !isSide() && (key === 'cup2' || key === 'nitro2' || key === 'peas2' || key === 'usb2' || key === 'parcel2' || key === 'medkit2' || key === 'flare2'), h = l.flat ? 0.02 : lofted ? 0.9 + size / 45 : l.grow ? 0.42 * (size / 14 + 0.4) : key === 'orb' ? 1.15 : isSide() ? 0.75 : 1.05;
    const s = l.grow ? size / 14 + 0.4 : key === 'pallet2' ? Math.max(1, size / 26) : key === 'orb' ? 1 + 0.08 * Math.sin(now / 60) : (BIGGER[key] ?? 1) * (isSide() ? 1.25 : 1);
    if (l.spin) item(key).at(X, h, Z, l.flat || key === 'disk2' || key === 'pallet2' ? 0 : now / 130 * l.spin + id, l.flat ? key === 'tyre2' ? yawOf(a) : now / 120 * l.spin : key === 'disk2' || key === 'pallet2' ? now / 90 * l.spin : yawOf(a), 0, s);
    else item(key).at(X, h, Z, ...along(a), 0, s);
    if (l.trail) beam(x - Math.cos(a) * 42, h, y - Math.sin(a) * 42, x, h, y, 0.07, l.trail, '#ffffff');
    if (lofted) mark('disc', x, y, 15, '#000000', 0.25, 0.03);
    if (l.spark) { light(1, x, y, l.c, 26); mark('disc', x, y, 60, l.c, 0.35 + 0.15 * Math.sin(now / 70), 0.04, 0, null, true); }
    if (key === 'flare2') puff(x, h, y, 0.2, '#ffb04a'); if (key === 'snow2') mark('disc', x, y, 24 * s, '#2f6f9a', 0.35, 0.03); if (key === 'tyre2') mark('disc', x, y, 22, '#000000', 0.3, 0.03);
  }
  function device([id, x, y, kind, a, size, done], now) {
    const key = LOOK_LIST[kind - DEVICE_FROM], l = LOOKS[key]; if (!l) return; const X = x / U, Z = y / U, r = size;
    if (l.s === 'zone' || l.s === 'ring') return zone(key, l, id, x, y, r, now);
    if (l.s === 'wall') return wall(key, l, id, x, y, a, r, now);
    if (key === 'icicle2') { if (!r) { const k = Math.max(0, 1 - done / 100); mark('ring', x, y, 40, '#7fd8ff', 0.7, 0.05); item(key).at(X, 0.2 + 9 * k, Z, 0, id, 0, 1); } else item(key).at(X, 0, Z, 0, id, 0, 0.9); return; }
    if (l.zone) { mark('disc', x, y, r, l.c, l.zone * (0.7 + 0.3 * Math.sin(now / 160)), 0.03); mark('ring', x, y, r, l.c, 0.8, 0.04); }
    if (l.bite) mark('ring', x, y, r, l.c, 0.35, 0.03);
    const old = seen.get(id), moved = old && Math.hypot(old[0] - x, old[1] - y) > 0.4; seen.set(id, [x, y]); if (seen.size > 300) seen.clear();
    const hop = l.walk && moved ? Math.abs(Math.sin(now / 90)) * 0.14 : 0, h = (l.h ?? 0) + (l.bob ? Math.sin(now / 170 + id) * 0.14 : 0) + hop, tilt = l.shake ? Math.sin(now / 22) * 0.12 : l.bite ? Math.sin(now / 300 + id) * 0.1 : 0;
    if (key === 'thermo2') { item(key).at(X, 2, Z, 1.2, now / 400, 0, 1); mark('ring', x, y, r, l.c, 0.6, 0.04); return; }
    if (key === 'scooter2' || key === 'forklift2') { light(1, x, y, l.c, 10); }
    item(key).at(X, h, Z, tilt, key === 'heater2' || key === 'table2' || key === 'glass2' || key === 'clock2' || key === 'trap2' || key === 'cone2' ? id % 7 * 0.2 : yawOf(a), tilt, 1);
    if (l.h && !l.bob) return; if (l.p) for (let j = 0; j < 4; j++) { const f = (now / 900 + j / 4 + id * 0.3) % 1; puff(x + Math.sin(j * 2.4 + id) * r * 0.5, f * 1.5, y + Math.cos(j * 3.1 + id) * r * 0.5, 0.13 * (1 - f), l.p); }
  }
  function zone(key, l, id, x, y, r, now) {
    if (r < 3) return; if (isSide()) { // vue de côté : une nappe posée sur le plancher
      beam(x - r, 0.05, y, x + r, 0.05, y, 0.16, l.c, '#ffffff'); if (l.sign) item('wetsign').at(x / U, 0, y / U, 0, 0, 0, 1); return;
    }
    if (l.s === 'ring') { for (let j = 0; j < 14; j++) { const t = j * 0.449 + now / 900, f = (now / 420 + j * 0.37) % 1; puff(x + Math.cos(t) * r, f * 1.2, y + Math.sin(t) * r, 0.22 * (1 - f), j % 2 ? '#ff7a2a' : '#ffc04a'); } mark('thick', x, y, r, l.c, 0.5, 0.04, 0, null, true); return; }
    const al = l.a ?? 0.7; mark('disc', x, y, r, l.c, al, 0.025 + id % 7 * 0.002); if (key === 'warm') { mark('ring', x, y, r, '#ffe9a8', 0.5, 0.05); light(1, x, y, '#ffcf6a', 16); return; }
    if (key === 'cold2' || key === 'ice2' || key === 'honey2') mark('ring', x, y, r, '#ffffff', 0.5, 0.04);
    if (key === 'oil2') mark('disc', x - r * 0.25, y - r * 0.2, r * 0.35, '#5a4a8f', 0.4, 0.05); if (key === 'honey2') for (let j = 0; j < 3; j++) mark('disc', x + Math.sin(j * 2.2 + id) * r * 0.5, y + Math.cos(j * 2.2 + id) * r * 0.5, r * 0.2, '#ffe08a', 0.6, 0.05);
    if (key === 'tape2') mark('disc', x, y, r * 0.6, '#f3dc9c', 0.5, 0.04);
    if (key === 'confetti') { for (let j = 0; j < 13; j++) { const t = now / 260 + j * 1.7 + id, d = r * (0.25 + 0.7 * ((j * 0.618) % 1)); item('dust').at((x + Math.cos(t) * d) / U, 0.4 + (j * 0.37 % 1) * 1.4, (y + Math.sin(t) * d) / U, t * 2, t, 0, 1.6, col.set(MIX[j % 5])); } return; }
    if (l.p) for (let j = 0; j < 7; j++) { const f = (now / 1100 + j / 7 + id * 0.37) % 1, d = r * Math.sqrt((j * 0.618 + 0.1) % 1); puff(x + Math.sin(j * 2.4 + id) * d, 0.1 + f * 1.4, y + Math.cos(j * 2.4 + id) * d, (key === 'cold2' ? 0.3 : 0.17) * (1 - f), l.p === 'fire' ? j % 2 ? '#ff7a2a' : '#ffc04a' : l.p); }
  }
  function wall(key, l, id, x, y, a, len, now) {
    const c = Math.cos(a), s = Math.sin(a);
    if (key === 'icewall2') { const n = Math.max(3, Math.round(len / 27)); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n - 0.5; item('icebrick').at((x + c * len * t) / U, 0, (y + s * len * t) / U, 0, -a, 0, 0.92 + 0.18 * Math.abs(Math.sin(i * 2.7 + id))); } mark('disc', x, y, len * 0.5, '#bfeaff', 0.14, 0.02); }
    else if (key === 'flames') { const n = Math.round(len / 12); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n - 0.5, f = (now / 430 + i * 0.41) % 1; puff(x + c * len * t, f * 1.9, y + s * len * t, 0.34 * (1 - f) + 0.05, i % 3 ? '#ff7a2a' : '#ffd04a'); } beam(x - c * len / 2, 0.1, y - s * len / 2, x + c * len / 2, 0.1, y + s * len / 2, 0.22, '#ff5a1a', '#ffd04a'); light(1, x, y, '#ff8a3a', 34); }
    else { const n = Math.max(4, Math.round(len / 21)), off = (now / 1000 * 210 / 21) % 1; for (let i = 0; i < n; i++) { const t = (i + off) / n - 0.5; item('beltslat').at((x + c * len * t) / U, 0, (y + s * len * t) / U, 0, -a, 0, 1); } }
  }
  // Éclats envoyés par l'hôte. Renvoie vrai s'il est à nous. life : de 0,3 à 0.
  function effect(f, life, now) {
    const o = Math.min(1, life / 0.2), k = 1 - life / 0.3;
    if (f[0] === 'o') { const [, x, y, r, t] = f, c = TINTS[t]; if (eye()) for (const h of [0.6, 1.1, 1.6]) mark('ring', x, y, r * (0.1 + 0.9 * k), c, (1 - k) * 0.7, h, 0, null, true); mark('thick', x, y, r * (0.3 + 0.7 * k), c, 1 - k, 0.12); mark('disc', x, y, r * (0.4 + 0.6 * k), c, (1 - k) * 0.4, 0.1, 0, null, true); if (r > 70) light(0, x, y, c, 34 * (1 - k)); return true; }
    const own = (x, y) => eye() && Math.hypot(eye().position.x - x / U, eye().position.z - y / U) < 1.2; // parti de nos mains, à la première personne
    if (f[0] === 'l') { let [, x1, y1, x2, y2, t, w] = f, h1 = 1.1; if (own(x1, y1)) { const a = Math.atan2(y2 - y1, x2 - x1); x1 += Math.cos(a) * 34 - Math.sin(a) * 9; y1 += Math.sin(a) * 34 + Math.cos(a) * 9; h1 = eye().position.y - 0.2; w *= 0.3; } beam(x1, h1, y1, x2, w > 6 && isSide() ? 0.9 : 0.95, y2, 0.045 * w * o, TINTS[t], '#ffffff'); if (w > 5) puff(x2, 0.9, y2, 0.3 * o, TINTS[t]); return true; }
    if (f[0] === 'w') { const [, x, y, a, r, half, t, blade] = f, c = TINTS[t], sw = SWING[UPGRADES[blade]?.key];
      if (sw) { const q = Math.min(1, k * 1.1), b = half > 3 ? a + q * Math.PI * 2 : a + half * (2 * q - 1), d = isSide() ? 0.62 : 0.6, X = x + Math.cos(b) * r * d, Y = y + Math.sin(b) * r * d, H = isSide() ? 0.4 : 1; if (q < 1) { item(sw[0]).at(X / U, H, Y / U, ...(isSide() ? along(b) : [0, yawOf(b)]), 0, Math.min(1.7, 0.75 + r / 200)); if (sw[1]) beam(x, H, y, X, H, Y, 0.035, sw[1], sw[1]); } }
      if (own(x, y) && half < 3) { const h0 = eye().position.y - 0.16; for (let j = 0; j < 14; j++) { const u = (j * 0.618 + k * 1.4) % 1, v = Math.min(1, u + 0.12), b = a + (((j * 0.37) % 1) - 0.5) * 1.7 * half, up = Math.sin(j * 5) * 0.4, at = q => [x + Math.cos(a) * 26 - Math.sin(a) * 9 * (1 - q) + (Math.cos(b) * r) * q, y + Math.sin(a) * 26 + Math.cos(a) * 9 * (1 - q) + (Math.sin(b) * r) * q], [x1, y1] = at(u), [x2, y2] = at(v); beam(x1, h0 + up * u, y1, x2, h0 + up * v, y2, 0.006 + 0.03 * u, c, '#ffffff'); if (t === 2 && j % 3 === 0) puff(x2, h0 + up * v, y2, 0.02 + 0.09 * u, '#d8f3ff'); } return true; } if (half > 3) { mark('disc', x, y, r, c, 0.32 * o, 0.5); mark('thick', x, y, r * (0.5 + 0.5 * k), c, 0.8 * o, 0.52); return true; }
      if (half < 0.6 && !isSide()) { for (let j = 0; j < 7; j++) { const u = (j * 0.618 + k) % 1, b = a + (((j * 0.37) % 1) - 0.5) * 2 * half; puff(x + Math.cos(b) * r * u, 1 - 0.2 * u, y + Math.sin(b) * r * u, 0.1 + 0.2 * u, c); } }
      const g = fan(half); mark(g, x, y, r, c, 0.22 * o, 0.5, -a); mark(g, x, y, r * (0.45 + 0.55 * k), '#ffffff', 0.2 * o, 0.6, -a); return true; }
    if (f[0] === 'e') { const [, x, w, up, y] = f, base = 1400; if (up) { beam(x - w, 0.1, up === 2 ? base : y, x - w, 0.1, 620, 0.1, '#b48cff'); beam(x + w, 0.1, up === 2 ? base : y, x + w, 0.1, 620, 0.1, '#b48cff'); for (let j = 0; j < 6; j++) beam(x - w + w * j / 2.5, 0.2, y - k * 620 + j * 9, x - w + w * j / 2.5, 0.2, y - k * 620 + 60 + j * 9, 0.12, '#d9c8ff'); } else for (let j = 0; j < 12; j++) item('folder2').at((x + ((j * 0.618) % 1 * 2 - 1) * w) / U, 0, (620 + ((j * 0.37 + k) % 1) * 780) / U, k * 5 + j, j, 0, 1); return true; }
    if (f[0] === 'a2') { const [, x, y, all] = f; for (const v of all ? [0, 185, 370, 555, 740] : [0]) beam(400, 0.8, all ? 1362 - v : y, 2000, 0.8, all ? 1362 - v : y, 0.3 * o, '#ff4a3a', '#ffd0c8'); mark('thick', x, y, 60 + 260 * k, '#ff5a4a', o, 0.3); return true; }
    return false;
  }
  return { bullet, device, effect };
}

// Ce que l'on tient en main dans la salle des serveurs : l'arme à tenir la plus haute en niveau, sinon le pistolet à étiquettes.
const fist = k => k.ball(0.15, '#ffffff', 0, -0.16, 0).ball(0.08, '#ffffff', -0.1, -0.06, 0.06);
export const HELD_ARMS = {
  shotcable: k => { fist(k); k.soft(0.17, 0.2, 0.5, '#7a4a2a', 0, 0, 0.02, 0.05); for (const s of [-1, 1]) k.tube(0.07, 0.07, 0.75, '#39434a', s * 0.075, 0.07, 0.6, { rot: [1.57, 0, 0] }).tube(0.05, 0.05, 0.03, '#e07a20', s * 0.075, 0.07, 0.98, { rot: [1.57, 0, 0], glow: true }); k.ring(0.13, 0.045, '#e07a20', 0, 0.1, 0.12, { rot: [1.57, 0, 0] }).box(0.24, 0.07, 0.22, '#c9ced1', 0, -0.03, 0.55); },
  fibre: k => { fist(k); k.soft(0.14, 0.2, 0.6, '#eef2f5', 0, 0, 0.05, 0.05).tube(0.045, 0.045, 1.1, '#39434a', 0, 0.04, 0.8, { rot: [1.57, 0, 0] }).tube(0.03, 0.03, 0.9, '#6ff0a0', 0, 0.11, 0.6, { rot: [1.57, 0, 0], glow: true }).tube(0.07, 0.07, 0.34, '#20262b', 0, 0.2, 0.08, { rot: [1.57, 0, 0] }).ball(0.055, '#6ff0a0', 0, 0.04, 1.36, { glow: true }); },
  airduster: k => { fist(k); k.tube(0.15, 0.15, 0.5, '#3f8fd8', 0, 0.02, 0.05).tube(0.152, 0.152, 0.16, '#ffffff', 0, 0, 0.05).tube(0.07, 0.12, 0.1, '#d8302a', 0, 0.32, 0.05).tube(0.022, 0.022, 0.6, '#ffd21f', 0, 0.33, 0.36, { rot: [1.57, 0, 0] }); },
  ups: k => { fist(k); k.soft(0.34, 0.34, 0.5, '#39434a', 0, 0.02, 0.15, 0.06).ball(0.13, '#7fe0ff', 0, 0.04, 0.5, { glow: true }).ring(0.16, 0.03, '#c9ced1', 0, 0.04, 0.44).box(0.2, 0.06, 0.02, '#48d77c', 0, 0.2, -0.05, { glow: true }); },
  rackfan: k => { fist(k); k.ring(0.3, 0.05, '#39434a', 0, 0.12, 0.35).ball(0.07, '#20262b', 0, 0.12, 0.35).box(0.08, 0.24, 0.1, '#39434a', 0, -0.05, 0.25); for (let i = 0; i < 5; i++) k.box(0.1, 0.24, 0.02, '#c9ced1', Math.sin(i * 1.257) * 0.15, 0.12 + Math.cos(i * 1.257) * 0.15, 0.35, { rot: [0.3, 0, -i * 1.257] }); },
};
