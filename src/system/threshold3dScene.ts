import * as THREE from "three";
import type * as T from "three";
import { baselinesQuiet, settings } from "../v2/paceData";
import { BASE_GLYPH, BASE_KEYS, BASE_LABEL, ROWS, X_MAX, Y_MAX, type Glyph } from "./thresholdData";

/* The WebGL scene of Figure 1b (/pace), kept apart from the React shell (Threshold3D.tsx) so that this file and three.js
 * are fetched only when the figure nears the screen. Nothing here runs at page load.
 *
 * Axes (all from the data, nothing invented):
 *   x = hints given per student, 0 to 3      y = missed help, 0 to 60% (Figure 1's range)      z = threshold tau, 0 (back) to 1 (front)
 * At tau = 1 the policy never hints (0 hints, 100% missed), which is off the 60% scale: the point rests where that last
 * segment leaves the top of the chart, and the readout in the shell shows the true values. */
const SX = 4.2, SY = 1.8, SZ = 3.0;
const YAW0 = -0.5, YAW_LEFT = 0.5, YAW_RIGHT = 0.24; // how far it turns each way from the resting angle (less on a phone, where the box sits closer)
const PITCH0 = 0.32, PITCH_MIN = 0.2, PITCH_MAX = 0.52;

interface Palette { bg: number; line: number; grid: number; edge: number; tube: number; halo: number; haloAdd: boolean; curtain: number; mark: number; gold: number; glow: number }
const DARK: Palette = { bg: 0x0a0b0b, line: 0xffffff, grid: 0.075, edge: 0.2, tube: 0x5b9bff, halo: 0.2, haloAdd: true, curtain: 0.2, mark: 0xe9e7e0, gold: 0xefb928, glow: 0.62 };
const LIGHT: Palette = { bg: 0xffffff, line: 0x0b0d0c, grid: 0.085, edge: 0.26, tube: 0x2563d9, halo: 0.13, haloAdd: false, curtain: 0.13, mark: 0x2b2d2a, gold: 0xefb928, glow: 0.5 };
const isLight = () => document.documentElement.dataset.pref === "light";

export interface ThresholdScene { setTau(t: number): void; dispose(): void }

/** Builds the scene inside `el` and returns its controls, or null when a WebGL context cannot be made.
 *  `calm` is the reduced-motion preference: no intro animation, no momentum, the point moves at once. */
export function mountThreshold3D(el: HTMLElement, o: { tau: number; calm: boolean; onWide(wide: boolean): void }): ThresholdScene | null {
  const calm = o.calm;
  let disposed = false;
  let pal = isLight() ? LIGHT : DARK;
  let renderer: T.WebGLRenderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "low-power" }); }
  catch { return null; } // the context can still be refused after the probe: the caller shows the 2D chart
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(pal.bg, 1);
  renderer.domElement.className = "thr3d__canvas";
  renderer.domElement.setAttribute("aria-hidden", "true");
  el.appendChild(renderer.domElement);
  const labels = document.createElement("div");
  labels.className = "thr3d__labels";
  labels.setAttribute("aria-hidden", "true");
  el.appendChild(labels);

  const FOV = 30;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 80);
  const world = new THREE.Group();
  world.rotation.order = "XYZ";
  scene.add(world);
  const disposables: { dispose(): void }[] = [];
  const keep = <D extends { dispose(): void }>(d: D) => (disposables.push(d), d);

  const X = (hints: number) => (hints / X_MAX - 0.5) * SX;
  const Y = (missed: number) => (Math.min(missed, Y_MAX) / Y_MAX - 0.5) * SY;
  const Z = (t: number) => (t - 0.5) * SZ;
  const x0 = X(0), x1 = X(X_MAX), y0 = Y(0), y1 = Y(Y_MAX), z0 = Z(0), z1 = Z(1);

  // ---- Walls: floor (hints x threshold), back wall (hints x missed help, Figure 1), left wall (threshold x missed help)
  const seg = (a: number[], out: number[]) => out.push(...a);
  const gridPts: number[] = [], edgePts: number[] = [];
  for (let h = 0.5; h < X_MAX; h += 0.5) { seg([X(h), y0, z0, X(h), y0, z1], gridPts); seg([X(h), y0, z0, X(h), y1, z0], gridPts); }
  for (let m = 10; m < Y_MAX; m += 10) { seg([x0, Y(m), z0, x1, Y(m), z0], gridPts); seg([x0, Y(m), z0, x0, Y(m), z1], gridPts); }
  for (let t = 0.25; t < 1; t += 0.25) { seg([x0, y0, Z(t), x1, y0, Z(t)], gridPts); seg([x0, y0, Z(t), x0, y1, Z(t)], gridPts); }
  seg([x0, y0, z0, x1, y0, z0, x0, y0, z0, x0, y1, z0, x0, y0, z0, x0, y0, z1], edgePts); // the three axes
  seg([x1, y0, z0, x1, y0, z1, x0, y0, z1, x1, y0, z1, x1, y0, z0, x1, y1, z0, x0, y1, z0, x1, y1, z0, x0, y1, z0, x0, y1, z1, x0, y0, z1, x0, y1, z1], gridPts);
  const lineOf = (pts: number[], opacity: number) => {
    const g = keep(new THREE.BufferGeometry());
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    const m = keep(new THREE.LineBasicMaterial({ color: pal.line, transparent: true, opacity, depthWrite: false }));
    const l = new THREE.LineSegments(g, m);
    world.add(l);
    return m;
  };
  const gridMat = lineOf(gridPts, pal.grid);
  const edgeMat = lineOf(edgePts, pal.edge);

  // ---- The sweep as a path. P[0..99] are rows tau 0.00 to 0.99; P[100] is where the last segment leaves the top of the chart.
  const P: T.Vector3[] = ROWS.slice(0, 100).map(([t, h, m]) => new THREE.Vector3(X(h), Y(m), Z(t)));
  {
    const a = ROWS[99], b = ROWS[100];
    const k = (Y_MAX - a[2]) / (b[2] - a[2]);
    P.push(new THREE.Vector3(X(a[1] + (b[1] - a[1]) * k), y1, Z(a[0] + (b[0] - a[0]) * k)));
  }
  class Path extends THREE.Curve<T.Vector3> {
    constructor(private pts: T.Vector3[], private flatY: number | null, private flatZ: number | null) { super(); this.arcLengthDivisions = 800; }
    getPoint(u: number, target = new THREE.Vector3()) {
      const f = Math.max(0, Math.min(1, u)) * (this.pts.length - 1);
      const i = Math.min(this.pts.length - 2, Math.floor(f));
      target.lerpVectors(this.pts[i], this.pts[i + 1], f - i);
      if (this.flatY !== null) target.y = this.flatY;
      if (this.flatZ !== null) target.z = this.flatZ;
      return target;
    }
  }
  const main = P.slice(0, 100);
  // The path's shadows on the back wall (Figure 1's curve) and on the floor. Rows that coincide once flattened are dropped.
  const flat = (to: (p: T.Vector3) => T.Vector3) => main.map(to).filter((p, i, a) => !i || p.distanceToSquared(a[i - 1]) > 1e-10);
  const onWall = flat((p) => new THREE.Vector3(p.x, p.y, z0)), onFloor = flat((p) => new THREE.Vector3(p.x, y0, p.z));
  const TUBULAR = 500, RADIAL = 8;
  const tubeMat = keep(new THREE.MeshBasicMaterial({ color: pal.tube }));
  const haloMat = keep(new THREE.MeshBasicMaterial({ color: pal.tube, transparent: true, opacity: pal.halo, depthWrite: false, blending: pal.haloAdd ? THREE.AdditiveBlending : THREE.NormalBlending }));
  const shadowMat = keep(new THREE.MeshBasicMaterial({ color: pal.line, transparent: true, opacity: 0.3, depthWrite: false }));
  const tailMat = keep(new THREE.MeshBasicMaterial({ color: pal.tube, transparent: true, opacity: 0.3, depthWrite: false }));
  const tube = new THREE.Mesh(undefined, tubeMat), halo = new THREE.Mesh(undefined, haloMat);
  const wallShadow = new THREE.Mesh(undefined, shadowMat), floorShadow = new THREE.Mesh(undefined, shadowMat), tail = new THREE.Mesh(undefined, tailMat);
  halo.renderOrder = 1; tube.renderOrder = 2;
  world.add(wallShadow, floorShadow, halo, tube, tail);
  let builtFor = 0;
  /** Tube radii are set in screen pixels, so the path keeps its weight on a phone; rebuilt only when the scale changes by a fifth. */
  const buildTubes = (unitPerPx: number) => {
    if (builtFor && Math.abs(unitPerPx / builtFor - 1) < 0.2) return;
    builtFor = unitPerPx;
    for (const mesh of [tube, halo, wallShadow, floorShadow, tail]) mesh.geometry?.dispose();
    tube.geometry = new THREE.TubeGeometry(new Path(main, null, null), TUBULAR, 1.7 * unitPerPx, RADIAL, false);
    halo.geometry = new THREE.TubeGeometry(new Path(main, null, null), TUBULAR, 5.5 * unitPerPx, RADIAL, false);
    wallShadow.geometry = new THREE.TubeGeometry(new Path(onWall, null, null), 240, 0.6 * unitPerPx, 5, false);
    floorShadow.geometry = new THREE.TubeGeometry(new Path(onFloor, null, null), 240, 0.6 * unitPerPx, 5, false);
    tail.geometry = new THREE.TubeGeometry(new Path([P[99], P[100]], null, null), 4, 0.8 * unitPerPx, 5, false);
  };

  // A faint curtain from the path down to the floor, so its height (missed help) reads at any angle.
  const curtainGeo = keep(new THREE.BufferGeometry());
  {
    const pos: number[] = [], col: number[] = [], idx: number[] = [];
    main.forEach((p, i) => {
      pos.push(p.x, p.y, p.z, p.x, y0, p.z);
      col.push(1, 1, 1, 1, 1, 1, 1, 0);
      if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    });
    curtainGeo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    curtainGeo.setAttribute("color", new THREE.Float32BufferAttribute(col, 4));
    curtainGeo.setIndex(idx);
  }
  const curtainMat = keep(new THREE.MeshBasicMaterial({ color: pal.tube, vertexColors: true, transparent: true, opacity: pal.curtain, side: THREE.DoubleSide, depthWrite: false }));
  const curtain = new THREE.Mesh(curtainGeo, curtainMat);
  world.add(curtain);

  // ---- Markers: flat glyphs that always face the viewer, sized in screen pixels (the same shapes as Figure 1).
  const glyph = (kind: Glyph | "glow") => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d")!;
    g.fillStyle = g.strokeStyle = "#fff";
    g.lineWidth = 9;
    g.lineCap = "round";
    if (kind === "glow") {
      const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(0.25, "rgba(255,255,255,0.55)");
      grad.addColorStop(0.6, "rgba(255,255,255,0.12)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, 64, 64);
    } else if (kind === "disc") { g.beginPath(); g.arc(32, 32, 28, 0, Math.PI * 2); g.fill(); }
    else if (kind === "ring") { g.beginPath(); g.arc(32, 32, 23, 0, Math.PI * 2); g.stroke(); }
    else if (kind === "square") g.fillRect(8, 8, 48, 48);
    else if (kind === "squareHollow") g.strokeRect(12, 12, 40, 40);
    else if (kind === "cross") { g.beginPath(); g.moveTo(11, 11); g.lineTo(53, 53); g.moveTo(53, 11); g.lineTo(11, 53); g.stroke(); }
    else { g.beginPath(); g.moveTo(32, 3); g.lineTo(61, 32); g.lineTo(32, 61); g.lineTo(3, 32); g.closePath(); g.fill(); }
    const tex = keep(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
  const tex: Partial<Record<Glyph | "glow", T.Texture>> = {};
  const sized: { s: T.Sprite; px: number }[] = [];
  const sprite = (kind: Glyph | "glow", color: number, px: number, order: number, opacity = 1, additive = false, parent: T.Object3D = world) => {
    const map = (tex[kind] ??= glyph(kind));
    const m = keep(new THREE.SpriteMaterial({ map, color, opacity, transparent: true, depthTest: false, depthWrite: false, sizeAttenuation: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
    const s = new THREE.Sprite(m);
    s.renderOrder = order;
    parent.add(s);
    sized.push({ s, px });
    return s;
  };
  const base = (key: string) => baselinesQuiet.find((b) => b.key === key)!;
  const markMats: T.SpriteMaterial[] = [], knockMats: T.SpriteMaterial[] = [];
  const baseAt: Record<string, T.Vector3> = {};
  for (const key of BASE_KEYS) {
    const b = base(key);
    const s = sprite(BASE_GLYPH[key], pal.mark, key === "always" ? 9 : 10, 5);
    s.position.set(X(b.interventions), Y(b.missedPct), z0);
    baseAt[key] = s.position;
    markMats.push(s.material);
  }
  // The three settings: gold, each on the path at its frozen threshold. Only Quiet has a glow.
  const setAt: Record<string, T.Vector3> = {};
  let quietGlow: T.Sprite | null = null;
  for (const st of settings) {
    const p = P[st.threshold];
    if (st.id === "quiet") { quietGlow = sprite("glow", pal.gold, 46, 6, pal.glow * 0.7, pal.haloAdd); quietGlow.position.copy(p); }
    const k = sprite("disc", pal.bg, st.id === "quiet" ? 15 : 13, 7); k.position.copy(p); knockMats.push(k.material);
    const s = sprite("disc", pal.gold, st.id === "quiet" ? 11 : 9, 8); s.position.copy(p);
    setAt[st.id] = p;
  }

  // ---- The chosen threshold: a bright point with guide lines to the floor and both walls.
  const cursor = new THREE.Group();
  world.add(cursor);
  const glow = sprite("glow", pal.gold, 64, 9, pal.glow, pal.haloAdd, cursor);
  const cKnock = sprite("disc", pal.bg, 21, 10, 1, false, cursor); knockMats.push(cKnock.material);
  const cRing = sprite("disc", pal.gold, 17, 11, 1, false, cursor);
  const cCore = sprite("disc", 0xfff6d8, 7, 12, 1, false, cursor);
  void cRing; void cCore;
  const guideGeo = keep(new THREE.BoxGeometry(1, 1, 1));
  const guideMat = keep(new THREE.MeshBasicMaterial({ color: pal.gold, transparent: true, opacity: 0.5, depthWrite: false }));
  const gDown = new THREE.Mesh(guideGeo, guideMat), gBack = new THREE.Mesh(guideGeo, guideMat), gLeft = new THREE.Mesh(guideGeo, guideMat);
  world.add(gDown, gBack, gLeft);
  const footWall = sprite("ring", pal.gold, 9, 6), footFloor = sprite("ring", pal.gold, 7, 6);
  const here = new THREE.Vector3();
  let guideT = 0.01;
  let shownF = o.tau * 100, targetF = shownF;
  const place = () => {
    const f = Math.max(0, Math.min(100, shownF));
    const i = Math.min(99, Math.floor(f));
    here.lerpVectors(P[i], P[i + 1], f - i);
    cursor.position.copy(here);
    gDown.position.set(here.x, (here.y + y0) / 2, here.z); gDown.scale.set(guideT, Math.max(1e-4, here.y - y0), guideT);
    gBack.position.set(here.x, here.y, (here.z + z0) / 2); gBack.scale.set(guideT, guideT, Math.max(1e-4, here.z - z0));
    gLeft.position.set((here.x + x0) / 2, here.y, here.z); gLeft.scale.set(Math.max(1e-4, here.x - x0), guideT, guideT);
    footWall.position.set(here.x, here.y, z0);
    footFloor.position.set(here.x, y0, here.z);
  };

  // ---- Labels: HTML over the canvas, placed from the 3D positions after each rendered frame.
  // Each label hangs off its point by a pixel offset and an anchor (ax, ay: which part of the label sits there).
  // Edge labels (ticks, axis titles) are instead pushed outward from their edge, whatever the angle, and axis titles
  // run along the edge. Where two labels would collide at some angle, the less important one is hidden.
  interface Lab {
    el: HTMLSpanElement; at: T.Vector3; ax: number; ay: number; dx: number; dy: number; rank: number;
    out: T.Vector3 | null; push: number; along: T.Vector3 | null; wideOnly: boolean;
    w: number; h: number; x: number; y: number; a: number; on: boolean; cx: number; cy: number; cos: number; sin: number;
  }
  const labs: Lab[] = [];
  const lab = (text: string, at: T.Vector3, cls: string, rank: number, o: Partial<Pick<Lab, "ax" | "ay" | "dx" | "dy" | "out" | "push" | "along" | "wideOnly">> = {}) => {
    const s = document.createElement("span");
    s.className = `thr3d__lab ${cls}`;
    const cut = text.indexOf("τ");
    if (cut < 0) s.textContent = text;
    else { const t = document.createElement("i"); t.textContent = "τ"; s.append(text.slice(0, cut), t, text.slice(cut + 1)); } // keeps τ out of the uppercase transform
    labels.appendChild(s);
    const l: Lab = { el: s, at, ax: 0.5, ay: 0.5, dx: 0, dy: 0, rank, out: null, push: 0, along: null, wideOnly: false, w: 0, h: 0, x: NaN, y: NaN, a: 0, on: true, cx: 0, cy: 0, cos: 1, sin: 0, ...o };
    labs.push(l);
    return l;
  };
  const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const outX = v3(0, -0.45, 1), outY = v3(-1, 0, 0.25), outZ = v3(1, -0.45, 0);
  lab("Quiet", setAt.quiet, "thr3d__lab--set is-quiet", 0, { ay: 1, dy: -14 });
  lab("Balanced", setAt.balanced, "thr3d__lab--set", 1, { ay: 0, dy: 14 });
  const supportiveLab = lab("Supportive", setAt.supportive, "thr3d__lab--set", 1, { ax: 1, ay: 1, dx: 8, dy: -10 });
  lab("Hints given per student", v3(X(1.5), y0, z1), "thr3d__lab--axis", 2, { out: outX, push: 40, along: v3(1, 0, 0) });
  lab("Missed help", v3(x0, y1, z1), "thr3d__lab--axis", 2, { ay: 1, out: v3(0, 1, 0), push: 18 });
  const tauLab = lab("Threshold τ", v3(x1, y0, Z(0.5)), "thr3d__lab--axis", 2, { out: outZ, push: 40, along: v3(0, 0, 1) });
  for (const h of [1, 2, 3]) lab(String(h), v3(X(h), y0, z1), "thr3d__lab--tick", 3, { out: outX, push: 15 });
  for (const m of [0, 20, 40, 60]) lab(`${m}%`, v3(x0, Y(m), z1), "thr3d__lab--tick", 3, { ax: 1, out: outY, push: 10 });
  for (const t of [0, 0.5, 1]) lab(t === 0.5 ? "0.5" : String(t), v3(x1, y0, Z(t)), "thr3d__lab--tick", 3, { ax: 0, out: outZ, push: 10 });
  const baseOffset: Record<string, Partial<Lab>> = { always: { ax: 0, ay: 0.8, dx: 12 }, pfa: { ax: 0, ay: 0.9, dx: 12 }, head: { ax: 1, ay: 0.7, dx: -12 } };
  for (const key of BASE_KEYS) lab(BASE_LABEL[key], baseAt[key], "thr3d__lab--base", 4, { ax: 0, dx: 13, wideOnly: true, ...baseOffset[key] });
  labs.sort((p, q) => p.rank - q.rank);
  /** True when q lies clear of p along either of p's own two directions (half of a separating-axis test). */
  const apart = (p: Lab, q: Lab) => {
    const dx = q.cx - p.cx, dy = q.cy - p.cy;
    const c = Math.abs(p.cos * q.cos + p.sin * q.sin), sn = Math.abs(p.sin * q.cos - p.cos * q.sin);
    return Math.abs(dx * p.cos + dy * p.sin) > (p.w + q.w * c + q.h * sn) / 2 + 3 || Math.abs(dy * p.cos - dx * p.sin) > (p.h + q.w * sn + q.h * c) / 2 + 1;
  };
  const measure = () => { for (const l of labs) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; l.x = NaN; } };
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
  let cw = 1, ch = 1, narrow: boolean | null = null;
  const placeLabels = () => {
    for (let i = 0; i < labs.length; i++) {
      const l = labs[i];
      let on = !(l.wideOnly && narrow);
      if (on) {
        tmp.copy(l.at).applyMatrix4(world.matrixWorld).project(camera);
        let x = (tmp.x * 0.5 + 0.5) * cw + l.dx, y = (-tmp.y * 0.5 + 0.5) * ch + l.dy, a = 0;
        if (l.out) {
          tmp2.copy(l.at).addScaledVector(l.out, 0.2).applyMatrix4(world.matrixWorld).project(camera);
          const ox = (tmp2.x - tmp.x) * cw, oy = -(tmp2.y - tmp.y) * ch;
          const n = Math.hypot(ox, oy) || 1;
          x += (ox / n) * l.push; y += (oy / n) * l.push;
        }
        if (l.along) {
          tmp2.copy(l.at).addScaledVector(l.along, 0.2).applyMatrix4(world.matrixWorld).project(camera);
          a = Math.atan2(-(tmp2.y - tmp.y) * ch, (tmp2.x - tmp.x) * cw);
          if (a > Math.PI / 2) a -= Math.PI; else if (a < -Math.PI / 2) a += Math.PI; // never upside down
        }
        // Footprint on screen (centre and direction), then give way to any more important label it would touch.
        l.cx = x + (0.5 - l.ax) * l.w; l.cy = y + (0.5 - l.ay) * l.h; l.cos = Math.cos(a); l.sin = Math.sin(a);
        for (let j = 0; j < i && on; j++) if (labs[j].on && apart(l, labs[j]) === false && apart(labs[j], l) === false) on = false;
        if (on) {
          const px = Math.round((x - l.ax * l.w) * 2) / 2, py = Math.round((y - l.ay * l.h) * 2) / 2, deg = Math.round(a * (180 / Math.PI) * 4) / 4;
          if (px !== l.x || py !== l.y || deg !== l.a) {
            l.x = px; l.y = py; l.a = deg;
            l.el.style.transform = deg ? `translate(${px}px,${py}px) rotate(${deg}deg)` : `translate(${px}px,${py}px)`;
          }
        }
      }
      if (on !== l.on) { l.on = on; l.el.style.opacity = on ? "" : "0"; }
    }
  };

  // ---- Camera fit, sizes in pixels
  const tanHalf = Math.tan((FOV * Math.PI) / 360);
  const corners: T.Vector3[] = [];
  for (const cx of [x0, x1]) for (const cy of [y0, y1]) for (const cz of [z0, z1]) corners.push(v3(cx, cy, cz));
  const rot = new THREE.Matrix4(), euler = new THREE.Euler(0, 0, 0, "XYZ");
  let yawMin = YAW0 - YAW_LEFT, yawMax = YAW0 + YAW_RIGHT;
  let dist = 10, bandMid = 0, spanY = 0, midY = 0;
  /** Vertical extent of the box at an angle, in normalised screen units (camera level with the box centre). */
  const extent = (yawA: number, pitchA: number, d: number, aspect: number) => {
    rot.makeRotationFromEuler(euler.set(pitchA, yawA, 0));
    let lo = Infinity, hi = -Infinity, wide = 0;
    for (const c of corners) {
      tmp.copy(c).applyMatrix4(rot);
      const depth = (d - tmp.z) * tanHalf;
      const ny = tmp.y / depth;
      if (ny < lo) lo = ny;
      if (ny > hi) hi = ny;
      wide = Math.max(wide, Math.abs(tmp.x / (depth * aspect)));
    }
    spanY = hi - lo; midY = (hi + lo) / 2;
    return wide;
  };
  const POSES = [[0, PITCH0], [-1, PITCH0], [1, PITCH0], [0, PITCH_MIN], [0, PITCH_MAX]]; // [share of the swing, pitch]
  const resize = () => {
    cw = Math.max(1, el.clientWidth); ch = Math.max(1, el.clientHeight);
    renderer.setSize(cw, ch, false);
    const aspect = cw / ch;
    camera.aspect = aspect;
    const isNarrow = cw < 620;
    if (isNarrow !== narrow) { narrow = isNarrow; o.onWide(!isNarrow); }
    supportiveLab.ax = isNarrow ? 0 : 1; supportiveLab.dx = isNarrow ? -8 : 8; // on a phone the corner to its right is free
    tauLab.push = isNarrow ? 32 : 40;
    measure();
    // Room for the edge labels, in pixels, as a share of half the stage. The camera then sits as close as it can
    // while the whole box still fits at the ends of the turning range.
    const swing = isNarrow ? 0.62 : 1;
    yawMin = YAW0 - swing * YAW_LEFT; yawMax = YAW0 + swing * YAW_RIGHT;
    yaw = clamp(yaw, yawMin, yawMax);
    const mx = (isNarrow ? 50 : 70) / (cw / 2), top = 36 / (ch / 2), bottom = (isNarrow ? 46 : 54) / (ch / 2);
    bandMid = (bottom - top) / 2;
    let lo = 4, hi = 60;
    for (let i = 0; i < 20; i++) {
      const mid = (lo + hi) / 2;
      const ok = POSES.every(([dy, pp]) => extent(YAW0 + dy * swing * (dy < 0 ? YAW_LEFT : YAW_RIGHT), pp, mid, aspect) <= 1 - mx && spanY <= 2 - top - bottom);
      if (ok) hi = mid; else lo = mid;
    }
    dist = hi;
    camera.position.set(0, 0, dist);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    const unitPerPx = (2 * dist * tanHalf) / ch;
    const k = (2 * tanHalf) / ch; // sprite scale for one pixel (sizeAttenuation off)
    const shrink = isNarrow ? 0.86 : 1;
    for (const { s, px } of sized) s.scale.setScalar(px * k * shrink);
    guideT = 0.9 * unitPerPx;
    buildTubes(unitPerPx * (isNarrow ? 0.85 : 1));
    if (intro >= 1) tube.geometry.setDrawRange(0, Infinity);
    place();
    kick();
  };
  const ro = new ResizeObserver(resize);

  // ---- Frame loop: runs only while something is moving, and never offscreen or in a hidden tab.
  let yaw = YAW0, pitch = PITCH0, vYaw = 0, vPitch = 0, dragging = false, lastX = 0, lastY = 0, lastT = 0;
  let intro = calm ? 1 : 0;
  let raf = 0, running = false, prev = performance.now(), onscreen = true;
  const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - prev) / 1000);
    prev = now;
    let active = dragging;
    if (intro < 1) { intro = Math.min(1, intro + dt / 1.1); active = true; }
    if (!dragging && !calm && (Math.abs(vYaw) > 0.002 || Math.abs(vPitch) > 0.002)) {
      yaw = clamp(yaw + vYaw * dt, yawMin, yawMax); pitch = clamp(pitch + vPitch * dt, PITCH_MIN, PITCH_MAX);
      const decay = Math.pow(0.004, dt); vYaw *= decay; vPitch *= decay;
      active = true;
    }
    if (shownF !== targetF) {
      // Critically damped approach to the chosen row: no overshoot.
      shownF = calm || Math.abs(targetF - shownF) < 0.02 ? targetF : shownF + (targetF - shownF) * (1 - Math.exp(-dt / 0.09));
      place();
      active = active || shownF !== targetF;
    }
    const e = 1 - Math.pow(1 - intro, 3);
    if (intro < 1 || tube.geometry.drawRange.count !== Infinity) {
      const n = intro >= 1 ? Infinity : Math.floor(e * TUBULAR) * RADIAL * 6;
      tube.geometry.setDrawRange(0, n); halo.geometry.setDrawRange(0, n);
      curtainMat.opacity = pal.curtain * e;
    }
    world.rotation.set(pitch, yaw, 0);
    extent(yaw, pitch, dist, camera.aspect);
    world.position.y = (bandMid - midY) * dist * tanHalf; // keeps the box centred between the label margins as it tilts
    renderer.render(scene, camera);
    placeLabels();
    if (active && onscreen && !document.hidden) raf = requestAnimationFrame(frame);
    else running = false;
  };
  function kick() {
    if (running || !onscreen || document.hidden) return;
    running = true;
    prev = performance.now();
    raf = requestAnimationFrame(frame);
  }
  const vis = new IntersectionObserver(([en]) => { onscreen = en.isIntersecting; if (onscreen) kick(); });
  const onVis = () => { if (!document.hidden) kick(); };

  const applyTheme = () => {
    pal = isLight() ? LIGHT : DARK;
    renderer.setClearColor(pal.bg, 1);
    gridMat.color.setHex(pal.line); gridMat.opacity = pal.grid;
    edgeMat.color.setHex(pal.line); edgeMat.opacity = pal.edge;
    shadowMat.color.setHex(pal.line);
    tubeMat.color.setHex(pal.tube); tailMat.color.setHex(pal.tube); curtainMat.color.setHex(pal.tube);
    curtainMat.opacity = pal.curtain;
    haloMat.color.setHex(pal.tube); haloMat.opacity = pal.halo;
    const blend = pal.haloAdd ? THREE.AdditiveBlending : THREE.NormalBlending;
    haloMat.blending = blend; haloMat.needsUpdate = true;
    for (const g of [glow, quietGlow]) if (g) { g.material.blending = blend; g.material.opacity = g === glow ? pal.glow : pal.glow * 0.7; g.material.needsUpdate = true; }
    markMats.forEach((m) => m.color.setHex(pal.mark));
    knockMats.forEach((m) => m.color.setHex(pal.bg));
    kick();
  };

  // ---- Turning: follows the pointer while dragging; on release it keeps a little speed and settles (none under reduced motion).
  const onDown = (ev: PointerEvent) => {
    dragging = true; vYaw = vPitch = 0; lastX = ev.clientX; lastY = ev.clientY; lastT = ev.timeStamp;
    el.setPointerCapture(ev.pointerId);
    el.classList.add("is-grabbing");
    kick();
  };
  const onMove = (ev: PointerEvent) => {
    if (!dragging) return;
    const dtm = Math.max(1, ev.timeStamp - lastT);
    const dy = ev.pointerType === "touch" ? 0 : ((ev.clientY - lastY) / ch) * 1.6; // touch keeps vertical drags for scrolling the page
    const dx = ((ev.clientX - lastX) / cw) * 2.2;
    const y2 = clamp(yaw + dx, yawMin, yawMax), p2 = clamp(pitch + dy, PITCH_MIN, PITCH_MAX);
    vYaw = ((y2 - yaw) / dtm) * 1000; vPitch = ((p2 - pitch) / dtm) * 1000;
    yaw = y2; pitch = p2;
    lastX = ev.clientX; lastY = ev.clientY; lastT = ev.timeStamp;
  };
  const onUp = (ev: PointerEvent) => {
    if (!dragging) return;
    dragging = false;
    if (ev.timeStamp - lastT > 80) vYaw = vPitch = 0; // a pause before letting go means no throw
    el.classList.remove("is-grabbing");
    kick();
  };
  const onKey = (ev: KeyboardEvent) => {
    const k = ev.key;
    if (k !== "ArrowLeft" && k !== "ArrowRight" && k !== "ArrowUp" && k !== "ArrowDown") return;
    ev.preventDefault();
    if (k === "ArrowLeft" || k === "ArrowRight") yaw = clamp(yaw + (k === "ArrowLeft" ? -0.12 : 0.12), yawMin, yawMax);
    else pitch = clamp(pitch + (k === "ArrowUp" ? 0.08 : -0.08), PITCH_MIN, PITCH_MAX);
    vYaw = vPitch = 0;
    kick();
  };
  el.addEventListener("pointerdown", onDown);
  el.addEventListener("pointermove", onMove);
  el.addEventListener("pointerup", onUp);
  el.addEventListener("pointercancel", onUp);
  el.addEventListener("keydown", onKey);
  window.addEventListener("aria-theme-change", applyTheme);
  document.addEventListener("visibilitychange", onVis);
  document.fonts?.ready.then(() => { if (!disposed) { measure(); kick(); } });
  ro.observe(el);
  vis.observe(el);
  resize();

  const dispose = () => {
    disposed = true;
    cancelAnimationFrame(raf);
    ro.disconnect();
    vis.disconnect();
    el.removeEventListener("pointerdown", onDown);
    el.removeEventListener("pointermove", onMove);
    el.removeEventListener("pointerup", onUp);
    el.removeEventListener("pointercancel", onUp);
    el.removeEventListener("keydown", onKey);
    window.removeEventListener("aria-theme-change", applyTheme);
    document.removeEventListener("visibilitychange", onVis);
    for (const mesh of [tube, halo, wallShadow, floorShadow, tail]) mesh.geometry?.dispose();
    disposables.forEach((d) => d.dispose());
    renderer.dispose();
    renderer.domElement.remove();
    labels.remove();
  };
  return { setTau(t) { targetF = t * 100; kick(); }, dispose };
}
