"use client";

import { useEffect, useRef, useState } from "react";
import type * as T from "three";

export type PathRow = { right: boolean; risk: number; speak: boolean; base: boolean };
type Props = { rows: PathRow[]; step: number; tau: number; profile: string };
type Engine = { build(rows: PathRow[], tau: number, step: number): void; warm(): void; setStep(step: number): void; dispose(): void };

const H = 2.4; // scene height of risk = 1
const GAP = 1.15; // distance between stones along the path
const R = 0.36; // stone radius
const FLAT = 0.05; // height of a stone the session has not reached yet
const MAX_YAW = 0.26, MAX_PITCH = 0.1; // how far the view turns from its resting angle, in radians
const BASE_YAW = -0.24, BASE_PITCH = 0.3;
const FOV = 24, LOOK_Y = 1.02; // LOOK_Y: height the camera looks at when following a long session
const MAX_STONES = 12;
const FIT_STONES = 10; // sessions up to this long are framed whole; longer ones are followed

const pctOf = (x: number) => `${Math.round(x * 100)}%`;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** The session as a path of stepping stones, in step with the replay controls. Each stone is one first try; its height is the
 *  ARIA-Pace stuck risk after that try (the rows come from the same policy call that fills the two panes). A paper cap is a
 *  right try, a muted red cap a wrong one; the gold plane is the threshold; a gold ring and beam mark a hint from the gate; a
 *  small tick on the floor marks where the speak-on-every-wrong-step baseline spoke. The camera glides to keep the current
 *  stone in view (a short session is framed whole). Drag or use the left and right arrow keys to turn it a little. three.js loads after the page has loaded and
 *  the figure is near the screen; without WebGL nothing is shown and the sandbox works as before. Under reduced motion every
 *  change is immediate. */
export default function Path3D({ rows, step, tau, profile }: Props) {
  const host = useRef<HTMLDivElement | null>(null);
  const engine = useRef<Engine | null>(null);
  const latest = useRef({ rows, step, tau });
  const [off, setOff] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const probe = document.createElement("canvas");
    if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) { setOff(true); return; }
    let disposed = false;
    // Each stage (load the library, make the renderer, build the scene, compile its shaders) runs in its own idle slot,
    // so no single stage holds the main thread for long while the page is being read or scrolled.
    const idle = () => new Promise<void>((done) => {
      if ("requestIdleCallback" in window) window.requestIdleCallback(() => done(), { timeout: 600 });
      else (window as Window).setTimeout(done, 120);
    });
    const start = async () => {
      try {
        await idle();
        if (disposed) return;
        const THREE = await import("three");
        await idle();
        if (disposed) return;
        const eng = createEngine(THREE, el);
        engine.current = eng;
        await idle();
        if (disposed) return;
        eng.build(latest.current.rows, latest.current.tau, latest.current.step);
        await idle();
        if (!disposed) eng.warm();
      } catch { setOff(true); }
    };
    const whenLoaded = () => { if (!disposed) void start(); };
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      if (document.readyState === "complete") whenLoaded();
      else window.addEventListener("load", whenLoaded, { once: true });
    }, { rootMargin: "96px 0px" });
    io.observe(el);
    return () => {
      disposed = true;
      io.disconnect();
      window.removeEventListener("load", whenLoaded);
      engine.current?.dispose();
      engine.current = null;
    };
  }, []);

  useEffect(() => {
    const prev = latest.current;
    latest.current = { rows, step, tau };
    if (!engine.current) return;
    if (prev.rows !== rows || prev.tau !== tau) engine.current.build(rows, tau, step);
    else engine.current.setStep(step);
  }, [rows, step, tau]);

  if (off) return null;
  const cur = step > 0 ? rows[Math.min(step, rows.length) - 1] : null;
  const label = cur
    ? `Session path in 3D. Try ${Math.min(step, rows.length)} of ${rows.length}: ${cur.right ? "right" : "wrong"} answer, stuck risk ${pctOf(cur.risk)}, threshold ${pctOf(tau)}. The gate ${cur.speak ? "gives a hint" : cur.right ? "stays quiet" : "waits"}.`
    : `Session path in 3D. ${rows.length} tries ahead, none played yet. Threshold ${pctOf(tau)}.`;
  return (
    <>
    <div
      ref={host}
      className="sbx__path"
      role="img"
      aria-label={label}
      aria-roledescription="3D chart. Drag or use the left and right arrow keys to turn it."
      tabIndex={0}
    >
      <span className="sbx__pathlabel sbx__pathlabel--tau" data-l="tau" aria-hidden="true">{cap(profile)} {pctOf(tau)}</span>
      <span className="sbx__pathlabel sbx__pathlabel--try" data-l="try" aria-hidden="true">
        {cur ? <><b>Try {Math.min(step, rows.length)}</b>Stuck risk {pctOf(cur.risk)}</> : null}
      </span>
    </div>
    {/* Key for the two marks that stand for the two panes below, in the panes' own words. */}
    <ul className="sbx__pathkey">
      <li><span className="sbx__pathkey-tick" aria-hidden="true" />Simulated immediate-intervention baseline</li>
      <li><span className="sbx__pathkey-ring" aria-hidden="true" />ARIA-Pace gate</li>
    </ul>
    </>
  );
}

type Stone = { body: T.Mesh; cap: T.Mesh; capMat: T.MeshBasicMaterial; ring: T.Mesh; ringMat: T.MeshBasicMaterial; beam: T.Mesh; beamMat: T.MeshBasicMaterial; tick: T.Mesh; tickMat: T.MeshBasicMaterial; g: number; flash: number; x: number; z: number };

function createEngine(THREE: typeof import("three"), el: HTMLDivElement): Engine {
  const calmQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.className = "sbx__pathcanvas";
  renderer.domElement.setAttribute("aria-hidden", "true");
  el.prepend(renderer.domElement);
  const lTau = el.querySelector<HTMLElement>('[data-l="tau"]')!;
  const lTry = el.querySelector<HTMLElement>('[data-l="try"]')!;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 120);
  const ambient = new THREE.AmbientLight(0xffffff, 1);
  const key = new THREE.DirectionalLight(0xffffff, 2);
  key.position.set(-3, 6, 5);
  scene.add(ambient, key);
  const world = new THREE.Group();
  scene.add(world);

  // Shared geometry. Stones are unit-height columns standing on y = 0, scaled to their risk.
  const stoneGeo = new THREE.CylinderGeometry(R, R, 1, 48).translate(0, 0.5, 0);
  const capGeo = new THREE.CylinderGeometry(R, R, 0.02, 48).translate(0, 0.01, 0);
  const ringGeo = new THREE.TorusGeometry(R + 0.1, 0.016, 8, 64).rotateX(Math.PI / 2);
  const beamGeo = new THREE.CylinderGeometry(R * 0.72, R * 0.72, 1, 40, 1, true).translate(0, 0.5, 0);
  const tickGeo = new THREE.PlaneGeometry(0.3, 0.045).rotateX(-Math.PI / 2);
  const bodyMat = new THREE.MeshLambertMaterial();
  const fade = document.createElement("canvas");
  fade.width = 2; fade.height = 64;
  const fctx = fade.getContext("2d")!;
  const grad = fctx.createLinearGradient(0, 0, 0, 64);
  grad.addColorStop(0, "#000"); grad.addColorStop(1, "#fff");
  fctx.fillStyle = grad; fctx.fillRect(0, 0, 2, 64);
  const fadeTex = new THREE.CanvasTexture(fade);

  // Floor grid, threshold plane and the line joining the stone tops are rebuilt per session (their length follows the path).
  const gridMat = new THREE.LineBasicMaterial({ transparent: true });
  const planeMat = new THREE.MeshBasicMaterial({ color: 0xefb928, transparent: true, side: THREE.DoubleSide, depthWrite: false });
  const edgeMat = new THREE.LineBasicMaterial({ transparent: true });
  const lineMat = new THREE.LineBasicMaterial({ transparent: true });
  let grid: T.LineSegments | null = null, plane: T.Mesh | null = null, edge: T.LineSegments | null = null;
  const linePos = new Float32Array(MAX_STONES * 3);
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute("position", new THREE.BufferAttribute(linePos, 3));
  const line = new THREE.Line(lineGeo, lineMat);
  line.frustumCulled = false;
  world.add(line);

  const stones: Stone[] = [];
  const v = new THREE.Vector3();
  let rows: PathRow[] = [], tau = 0.57, step = 0, x0 = 0, x1 = 0;
  const cRight = new THREE.Color(), cWrong = new THREE.Color(), cGhost = new THREE.Color();
  let light = false, beamRest = 0.16;

  const theme = () => {
    light = document.documentElement.dataset.pref === "light";
    bodyMat.color.set(light ? 0xc3c6cc : 0x2a2d32);
    cRight.set(light ? 0xffffff : 0xf3f1ea);
    cWrong.set(light ? 0xc4493f : 0xd0605a);
    cGhost.set(light ? 0xd6d8dc : 0x3a3e44);
    ambient.intensity = light ? 1.9 : 1.1;
    key.intensity = light ? 1.5 : 2.2;
    gridMat.color.set(light ? 0x000000 : 0xffffff); gridMat.opacity = light ? 0.07 : 0.055;
    planeMat.opacity = light ? 0.2 : 0.13;
    edgeMat.color.set(light ? 0xc99412 : 0xefb928); edgeMat.opacity = light ? 0.95 : 0.8;
    lineMat.color.set(light ? 0x1b1c19 : 0xf3f1ea); lineMat.opacity = light ? 0.35 : 0.3;
    beamRest = light ? 0.3 : 0.16;
    for (const s of stones) { s.ringMat.color.set(light ? 0xd9a00f : 0xefb928); s.beamMat.color.set(light ? 0xe9ae17 : 0xefb928); s.tickMat.color.set(light ? 0x1b1c19 : 0xf3f1ea); }
    kick();
  };

  const clearSession = () => {
    for (const s of stones) {
      world.remove(s.body, s.cap, s.ring, s.beam, s.tick);
      s.capMat.dispose(); s.ringMat.dispose(); s.beamMat.dispose(); s.tickMat.dispose();
    }
    stones.length = 0;
    for (const o of [grid, plane, edge]) if (o) { world.remove(o); o.geometry.dispose(); }
    grid = plane = edge = null;
  };

  const zAt = (i: number) => Math.sin(i * 0.9 + 0.4) * 0.32;
  const hOf = (i: number) => Math.max(FLAT, rows[i].risk * H);

  function build(nextRows: PathRow[], nextTau: number, nextStep: number) {
    clearSession();
    rows = nextRows.slice(0, MAX_STONES); tau = nextTau; step = Math.min(nextStep, rows.length);
    const n = rows.length;
    x0 = (-(n - 1) / 2) * GAP; x1 = -x0;
    rows.forEach((r, i) => {
      const x = x0 + i * GAP, z = zAt(i);
      const body = new THREE.Mesh(stoneGeo, bodyMat);
      const capMat = new THREE.MeshBasicMaterial();
      const capMesh = new THREE.Mesh(capGeo, capMat);
      const ringMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      const beamMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, alphaMap: fadeTex, side: THREE.DoubleSide, depthWrite: false });
      const beam = new THREE.Mesh(beamGeo, beamMat);
      const tickMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
      const tick = new THREE.Mesh(tickGeo, tickMat);
      body.position.set(x, 0, z); capMesh.position.set(x, 0, z); ring.position.set(x, 0, z); beam.position.set(x, 0, z);
      tick.position.set(x, 0.004, z + R + 0.2);
      beam.scale.y = 1.25;
      // Rings, beams and ticks that never show stay in the scene at zero opacity, so every shader is compiled up front.
      world.add(body, capMesh, ring, beam, tick);
      stones.push({ body, cap: capMesh, capMat, ring, ringMat, beam, beamMat, tick, tickMat, g: i < step ? 1 : 0, flash: 0, x, z });
    });

    // Floor: a faint grid under the path.
    const gx0 = Math.floor(x0 - 2), gx1 = Math.ceil(x1 + 2), gz = 2;
    const pts: number[] = [];
    for (let x = gx0; x <= gx1; x += 0.5) pts.push(x, 0, -gz, x, 0, gz);
    for (let z = -gz; z <= gz; z += 0.5) pts.push(gx0, 0, z, gx1, 0, z);
    const gg = new THREE.BufferGeometry();
    gg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pts), 3));
    grid = new THREE.LineSegments(gg, gridMat);
    world.add(grid);

    // Threshold: a translucent plane at tau with a brighter outline.
    const pw = (n - 1) * GAP + 1.5, pd = 1.7;
    plane = new THREE.Mesh(new THREE.PlaneGeometry(pw, pd).rotateX(-Math.PI / 2), planeMat);
    plane.position.y = tau * H;
    plane.renderOrder = 2;
    const a = pw / 2, b = pd / 2;
    const eg = new THREE.BufferGeometry();
    eg.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-a, 0, -b, a, 0, -b, a, 0, -b, a, 0, b, a, 0, b, -a, 0, b, -a, 0, b, -a, 0, -b]), 3));
    edge = new THREE.LineSegments(eg, edgeMat);
    edge.position.y = tau * H;
    world.add(plane, edge);

    theme();
    fit();
    camTarget();
    if (calmQuery.matches || !sized) { camX = camGoal; camV = 0; }
    kick();
  }

  function setStep(next: number) {
    const to = Math.min(next, rows.length);
    if (to > step && !calmQuery.matches) for (let i = step; i < to; i++) if (rows[i].speak) stones[i].flash = 1;
    step = to;
    camTarget();
    kick();
  }

  // Camera. A session of up to FIT_STONES stones is framed whole: the camera stands back just far enough that every stone at
  // its full height, the threshold plane and the floor ticks fit inside the panel, so on a narrow phone it stands further back
  // and nothing slides off an edge as the session plays. A longer session is followed instead: the point the camera looks at
  // slides along the path, holding the current stone right of centre so the few before it stay in view. Critically damped, so
  // it eases in and settles without overshoot.
  let camX = 0, camV = 0, camGoal = 0, dist = 9, halfW = 4, lookY = LOOK_Y, sized = false, whole = true;
  let yaw = 0, pitch = 0, yawGoal = 0, pitchGoal = 0;
  function camTarget() {
    if (whole) return; // camGoal was set by fit()
    const curX = step > 0 ? stones[step - 1].x : x0;
    const lo = x0 + halfW - 1.1, hi = x1 - halfW + 1.1;
    camGoal = lo >= hi ? (x0 + x1) / 2 : Math.max(lo, Math.min(hi, curX - halfW * 0.3));
  }
  const fitPts: number[] = [];
  const aim = (x: number, y: number, d: number) => {
    camera.position.set(x + d * Math.sin(BASE_YAW) * Math.cos(BASE_PITCH), y + d * Math.sin(BASE_PITCH), d * Math.cos(BASE_YAW) * Math.cos(BASE_PITCH));
    camera.lookAt(x, y, 0);
    camera.updateMatrixWorld();
  };
  // Where the scene's outline lands on screen from distance d, with the camera re-centred on it: the largest overshoot past
  // the safe margins (above 1 means something is cut off) and the look-at point that centres it.
  const spread = (d: number) => {
    const t = Math.tan((FOV * Math.PI) / 360);
    let x = (x0 + x1) / 2, y = LOOK_Y, worst = 0;
    for (let pass = 0; pass < 4; pass++) {
      aim(x, y, d);
      let lo = Infinity, hi = -Infinity, top = -Infinity, bottom = Infinity;
      for (let i = 0; i < fitPts.length; i += 3) {
        v.set(fitPts[i], fitPts[i + 1], fitPts[i + 2]).project(camera);
        lo = Math.min(lo, v.x); hi = Math.max(hi, v.x); top = Math.max(top, v.y); bottom = Math.min(bottom, v.y);
      }
      x += ((lo + hi) / 2) * d * t * camera.aspect;
      y += ((top + bottom) / 2 - 0.02) * d * t;
      worst = Math.max((hi - lo) / 2 / 0.9, (top - bottom) / 2 / 0.8);
    }
    return { x, y, worst };
  };
  function fit() {
    const t = Math.tan((FOV * Math.PI) / 360);
    whole = rows.length <= FIT_STONES;
    if (whole) {
      fitPts.length = 0;
      rows.forEach((_, i) => {
        const s = stones[i], top = Math.max(FLAT, rows[i].risk * H) + 0.05, r = R + 0.12;
        fitPts.push(s.x - r, 0, s.z + r, s.x + r, 0, s.z + r, s.x - r, top, s.z, s.x + r, top, s.z, s.x, 0.004, s.z + R + 0.24);
      });
      const a = ((rows.length - 1) * GAP + 1.5) / 2;
      for (const px of [-a, a]) for (const pz of [-0.85, 0.85]) fitPts.push(px, tau * H, pz);
      let near = 6, far = 60;
      for (let k = 0; k < 24; k++) { const mid = (near + far) / 2; if (spread(mid).worst > 1) near = mid; else far = mid; }
      dist = Math.max(9.4, far);
      const at = spread(dist);
      camGoal = at.x; lookY = at.y;
    } else {
      const span = x1 - x0 + 2.6;
      dist = Math.max(9.4, Math.min(camera.aspect < 1.6 ? 20 : 13, span / (2 * t * camera.aspect)));
      lookY = LOOK_Y;
    }
    halfW = dist * t * camera.aspect * 0.9;
    // From further back the floor ticks would shrink to specks; grow them with the distance so they stay legible.
    const k = Math.max(1, Math.min(2.2, dist / 9.4));
    for (const s of stones) s.tick.scale.set(k, 1, k);
  }
  const frameCamera = () => {
    const y = BASE_YAW + yaw, p = BASE_PITCH + pitch;
    camera.position.set(camX + dist * Math.sin(y) * Math.cos(p), lookY + dist * Math.sin(p), dist * Math.cos(y) * Math.cos(p));
    camera.lookAt(camX, lookY, 0);
    camera.updateMatrixWorld();
  };

  let w = 1, h = 1;
  const place = (node: HTMLElement, x: number, y: number, z: number, show: boolean, pad: number) => {
    if (!show) { if (node.style.opacity !== "0") node.style.opacity = "0"; return; }
    v.set(x, y, z).project(camera);
    const px = Math.max(pad, Math.min(w - pad, Math.round((v.x * 0.5 + 0.5) * w))), py = Math.round((-v.y * 0.5 + 0.5) * h);
    const key = px * 4096 + py;
    if (node.dataset.k !== String(key)) { node.dataset.k = String(key); node.style.transform = `translate3d(${px}px, ${py}px, 0)`; }
    if (node.style.opacity !== "1") node.style.opacity = "1";
  };

  let raf = 0, running = false, prev = 0, dragging = false, visible = true, dead = false, ready = false, snap = false;
  const frame = (now: number) => {
    const calm = calmQuery.matches || snap; // coming back on screen: show the current state, do not replay what was missed
    snap = false;
    const dt = Math.min(0.05, (now - prev) / 1000);
    prev = now;
    let active = dragging;

    // Camera glide (closed-form critically damped step).
    if (calm) { camX = camGoal; camV = 0; yaw = yawGoal; pitch = pitchGoal; }
    else {
      const omega = 2 / 0.42, k = omega * dt, decay = 1 / (1 + k + 0.48 * k * k + 0.235 * k * k * k);
      const change = camX - camGoal, temp = (camV + omega * change) * dt;
      camV = (camV - omega * temp) * decay;
      camX = camGoal + (change + temp) * decay;
      if (Math.abs(camX - camGoal) < 0.0008 && Math.abs(camV) < 0.0008) { camX = camGoal; camV = 0; } else active = true;
      const e = 1 - Math.exp(-dt / 0.09);
      yaw += (yawGoal - yaw) * e; pitch += (pitchGoal - pitch) * e;
      if (Math.abs(yawGoal - yaw) < 0.0008 && Math.abs(pitchGoal - pitch) < 0.0008) { yaw = yawGoal; pitch = pitchGoal; } else active = true;
    }
    frameCamera();

    // Stones rise as the session reaches them and sink when it is stepped back.
    for (let i = 0; i < stones.length; i++) {
      const s = stones[i], goal = i < step ? 1 : 0;
      if (calm) { s.g = goal; s.flash = 0; }
      else if (s.g !== goal) { s.g = goal > s.g ? Math.min(1, s.g + dt / 0.55) : Math.max(0, s.g - dt / 0.3); active = true; }
      const e = 1 - Math.pow(1 - s.g, 3);
      const top = FLAT + (hOf(i) - FLAT) * e;
      s.body.scale.y = top;
      s.cap.position.y = top;
      s.capMat.color.lerpColors(cGhost, rows[i].right ? cRight : cWrong, Math.min(1, e * 1.6));
      if (rows[i].speak) {
        if (s.flash > 0) { s.flash = Math.max(0, s.flash - dt / 1.1); active = true; }
        const f = s.flash * s.flash;
        s.ring.position.y = top + 0.012;
        s.ringMat.opacity = e;
        s.ring.scale.setScalar(1 + f * 0.5);
        s.beam.position.y = top;
        s.beamMat.opacity = e * (beamRest + f * 0.55);
      }
      if (rows[i].base) s.tickMat.opacity = e * (light ? 0.6 : 0.5);
      linePos[i * 3] = s.x; linePos[i * 3 + 1] = top + 0.02; linePos[i * 3 + 2] = s.z;
    }
    lineGeo.attributes.position.needsUpdate = true;
    lineGeo.setDrawRange(0, step);

    renderer.render(scene, camera);

    const cur = step > 0 ? stones[step - 1] : null;
    place(lTry, cur ? cur.x : 0, 0, cur ? cur.z + R + 0.5 : 0, !!cur, 66); // keeps the two-line label inside the panel
    place(lTau, Math.max(x0 - 0.7, Math.min(x1, camX - halfW * 0.8)), tau * H, -0.85, true, 8);

    if (active && visible && !document.hidden) raf = requestAnimationFrame(frame);
    else running = false;
  };
  function kick() {
    if (running || dead || !ready || !sized || !visible || document.hidden) return;
    running = true;
    prev = performance.now();
    raf = requestAnimationFrame(frame);
  }

  const resize = () => {
    w = el.clientWidth; h = el.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const first = !sized;
    sized = true;
    if (stones.length) { fit(); camTarget(); if (first || calmQuery.matches) { camX = camGoal; camV = 0; } }
    kick();
  };
  const ro = new ResizeObserver(resize);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { snap = true; kick(); } });
  const onVis = () => { if (!document.hidden) { snap = true; kick(); } };
  const mo = new MutationObserver(theme);

  let lastX = 0, lastY = 0, mouse = false;
  const onDown = (ev: PointerEvent) => {
    dragging = true; lastX = ev.clientX; lastY = ev.clientY; mouse = ev.pointerType === "mouse";
    el.setPointerCapture(ev.pointerId);
    el.classList.add("is-grabbing");
    kick();
  };
  const onMove = (ev: PointerEvent) => {
    if (!dragging) return;
    yawGoal = Math.max(-MAX_YAW, Math.min(MAX_YAW, yawGoal - ((ev.clientX - lastX) / w) * 1.1));
    if (mouse) pitchGoal = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, pitchGoal + ((ev.clientY - lastY) / h) * 0.8));
    lastX = ev.clientX; lastY = ev.clientY;
  };
  const onUp = () => { dragging = false; el.classList.remove("is-grabbing"); kick(); };
  const onKey = (ev: KeyboardEvent) => {
    if (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight") return;
    ev.preventDefault();
    yawGoal = Math.max(-MAX_YAW, Math.min(MAX_YAW, yawGoal + (ev.key === "ArrowLeft" ? 0.065 : -0.065)));
    kick();
  };
  el.addEventListener("pointerdown", onDown);
  el.addEventListener("pointermove", onMove);
  el.addEventListener("pointerup", onUp);
  el.addEventListener("pointercancel", onUp);
  el.addEventListener("keydown", onKey);
  document.addEventListener("visibilitychange", onVis);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-pref"] });
  ro.observe(el);
  io.observe(el);
  resize();

  // Shaders compile before the first frame (off the main thread where the browser can), then the canvas fades in.
  function warm() {
    const show = () => { if (dead) return; ready = true; el.classList.add("is-ready"); kick(); };
    renderer.compileAsync(scene, camera).then(show, show);
  }

  return {
    build, setStep, warm,
    dispose() {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect(); mo.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("keydown", onKey);
      el.classList.remove("is-ready", "is-grabbing");
      clearSession();
      for (const d of [stoneGeo, capGeo, ringGeo, beamGeo, tickGeo, lineGeo, bodyMat, gridMat, planeMat, edgeMat, lineMat, fadeTex]) d.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
