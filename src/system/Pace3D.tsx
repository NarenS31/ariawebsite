"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type * as T from "three";
import { DEFAULT_PROFILE, PROFILES, shouldIntervene } from "../pace/policy";
import { FROZEN } from "../pace/frozen";
import { PaceScene } from "./PaceScene";

/** The "stall" session from src/sandbox/transcripts.ts as first tries (1 = right, 0 = wrong). */
const STALL = [0, 1, 0, 0, 1, 0, 0, 0];
const H = 2.4; // scene height of risk = 1
const MAX_YAW = 0.95; // radians either way before the view resists (rubber band)

/** ARIA-Pace's risk as a 3D landscape you can turn: a blue ridge of stuck risk over the eight tries, the three settings'
 *  thresholds as planes (Quiet in gold), and gold points where Quiet steps in. Every value comes from the parity-tested
 *  policy port and the frozen thresholds. Drag (or use the arrow keys) to turn it; it keeps a little momentum and eases
 *  back if pushed past the edge. three.js loads only when the figure nears the screen; without WebGL the 2D scene shows.
 *  Under reduced motion there is no intro animation and no momentum. */
export function Pace3D({ label }: { label: string }) {
  const rows = useMemo(() => {
    const obs: number[] = [];
    return STALL.map((v) => {
      obs.push(v);
      return { right: v === 1, ...shouldIntervene(obs, DEFAULT_PROFILE) };
    });
  }, []);
  const host = useRef<HTMLDivElement | null>(null);
  const [mode, setMode] = useState<"pending" | "3d" | "2d">("pending");

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const probe = document.createElement("canvas");
    if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) { setMode("2d"); return; }
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cleanup = () => {};
    let disposed = false;

    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      import("three").then((THREE) => {
        if (disposed) return;
        setMode("3d");
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.AgXToneMapping;
        renderer.domElement.className = "pace3d__canvas";
        el.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 80);
        const frameCamera = () => {
          // Pull back on narrow stages so the whole ridge fits at any turn angle.
          const dist = 10.2 * Math.max(1, 1.75 / camera.aspect);
          camera.position.set(0, dist * 0.27, dist);
          camera.lookAt(0, 1.05, 0);
        };
        scene.add(new THREE.AmbientLight(0xffffff, 0.55));
        const key = new THREE.DirectionalLight(0xfff3dd, 2.0);
        key.position.set(3, 5, 6);
        scene.add(key);
        const rim = new THREE.DirectionalLight(0x4c8df0, 1.6);
        rim.position.set(-4, 2, -4);
        scene.add(rim);

        const world = new THREE.Group();
        scene.add(world);
        const xAt = (i: number) => (i - (STALL.length - 1) / 2) * 1.0;
        const disposables: { dispose(): void }[] = [];
        const keep = <D extends { dispose(): void }>(d: D) => (disposables.push(d), d);

        // Floor: a faint grid so the ridge reads as standing on something.
        const grid = new THREE.GridHelper(9, 18, 0x3a3f3b, 0x262a27);
        (grid.material as T.Material).transparent = true;
        (grid.material as T.Material).opacity = 0.55;
        world.add(grid);

        // The ridge: risk at each try, extruded into a solid wall.
        const shape = new THREE.Shape();
        shape.moveTo(xAt(0), 0);
        rows.forEach((r, i) => shape.lineTo(xAt(i), (r.risk ?? 0) * H));
        shape.lineTo(xAt(STALL.length - 1), 0);
        shape.lineTo(xAt(0), 0);
        const ridgeGeo = keep(new THREE.ExtrudeGeometry(shape, { depth: 0.5, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }));
        ridgeGeo.translate(0, 0, -0.25);
        const ridgeMat = keep(new THREE.MeshPhysicalMaterial({ color: 0x4c8df0, roughness: 0.35, metalness: 0.05, clearcoat: 0.6, transparent: true, opacity: 0.92 }));
        const ridge = new THREE.Mesh(ridgeGeo, ridgeMat);
        world.add(ridge);

        // Threshold planes: Quiet in gold, the other two settings faint.
        const planes: T.Mesh[] = [];
        for (const prof of PROFILES) {
          const tau = FROZEN.taus[prof];
          const quiet = prof === "quiet";
          const g = keep(new THREE.PlaneGeometry(STALL.length + 0.8, 2.4));
          const m = keep(new THREE.MeshBasicMaterial({ color: quiet ? 0xefb928 : 0xf3f1ea, transparent: true, opacity: quiet ? 0.2 : 0.06, side: THREE.DoubleSide, depthWrite: false }));
          const plane = new THREE.Mesh(g, m);
          plane.rotation.x = -Math.PI / 2;
          plane.position.y = tau * H;
          world.add(plane);
          planes.push(plane);
          const edge = new THREE.LineSegments(keep(new THREE.EdgesGeometry(g)), keep(new THREE.LineBasicMaterial({ color: quiet ? 0xefb928 : 0xf3f1ea, transparent: true, opacity: quiet ? 0.9 : 0.25 })));
          edge.rotation.x = -Math.PI / 2;
          edge.position.y = tau * H;
          world.add(edge);
        }

        // Points: one per try. Gold and larger where Quiet steps in; red for a wrong try it holds; paper for a right try.
        const dotGeo = keep(new THREE.SphereGeometry(1, 24, 16));
        const gold = keep(new THREE.MeshStandardMaterial({ color: 0xefb928, emissive: 0xefb928, emissiveIntensity: 0.6, roughness: 0.3 }));
        const red = keep(new THREE.MeshStandardMaterial({ color: 0xf0605a, roughness: 0.4 }));
        const paper = keep(new THREE.MeshStandardMaterial({ color: 0xf3f1ea, roughness: 0.4 }));
        rows.forEach((r, i) => {
          const dot = new THREE.Mesh(dotGeo, r.speak ? gold : r.right ? paper : red);
          const s = r.speak ? 0.14 : 0.09;
          dot.scale.setScalar(s);
          dot.position.set(xAt(i), (r.risk ?? 0) * H, 0.3); // centred exactly on its risk, so a held 0.55 sits below the 0.57 plane
          world.add(dot);
        });

        const resize = () => {
          const w = el.clientWidth, h = el.clientHeight;
          renderer.setSize(w, h, false);
          camera.aspect = w / Math.max(1, h);
          frameCamera();
          camera.updateProjectionMatrix();
          kick();
        };
        const ro = new ResizeObserver(resize);

        // Turning: yaw follows the pointer 1:1 while dragging; on release it keeps the drag's velocity and decays
        // (no snap), resisting past ±MAX_YAW and easing back inside the range. Pitch is fixed for a readable angle.
        let yaw = -0.35, vel = 0, dragging = false, lastX = 0, lastT = 0, intro = calm ? 1 : 0;
        const rubber = (over: number) => (over * 0.6) / (1 + Math.abs(over) * 2.5);
        let raf = 0, running = false, prev = performance.now();
        const frame = (now: number) => {
          const dt = Math.min(0.05, (now - prev) / 1000);
          prev = now;
          let active = dragging;
          if (intro < 1) { intro = Math.min(1, intro + dt / 0.9); active = true; }
          if (!dragging) {
            if (!calm && Math.abs(vel) > 0.0005) { yaw += vel * dt; vel *= Math.pow(0.0025, dt); active = true; }
            const lim = Math.sign(yaw) * MAX_YAW;
            if (Math.abs(yaw) > MAX_YAW) { yaw += (lim - yaw) * (1 - Math.exp(-dt / 0.08)); vel = 0; active = active || Math.abs(yaw - lim) > 0.0005; }
          }
          const e = 1 - Math.pow(1 - intro, 3);
          ridge.scale.y = Math.max(0.001, e);
          planes.forEach((p) => ((p.material as T.MeshBasicMaterial).opacity = (p.position.y === FROZEN.taus.quiet * H ? 0.2 : 0.06) * e));
          const shown = Math.abs(yaw) > MAX_YAW ? Math.sign(yaw) * (MAX_YAW + rubber(Math.abs(yaw) - MAX_YAW)) : yaw;
          world.rotation.y = shown;
          renderer.render(scene, camera);
          if (active) raf = requestAnimationFrame(frame);
          else running = false;
        };
        function kick() {
          if (running) return;
          running = true;
          prev = performance.now();
          raf = requestAnimationFrame(frame);
        }

        const onDown = (ev: PointerEvent) => {
          dragging = true; vel = 0; lastX = ev.clientX; lastT = ev.timeStamp;
          el.setPointerCapture(ev.pointerId);
          el.classList.add("is-grabbing");
          kick();
        };
        const onMove = (ev: PointerEvent) => {
          if (!dragging) return;
          const dx = ev.clientX - lastX, dtm = Math.max(1, ev.timeStamp - lastT);
          const d = (dx / el.clientWidth) * 2.4;
          yaw += d;
          vel = (d / dtm) * 1000;
          lastX = ev.clientX; lastT = ev.timeStamp;
        };
        const onUp = (ev: PointerEvent) => {
          dragging = false;
          if (ev.timeStamp - lastT > 80) vel = 0; // a pause before letting go means no throw
          el.classList.remove("is-grabbing");
          kick();
        };
        const onKey = (ev: KeyboardEvent) => {
          if (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight") return;
          ev.preventDefault();
          yaw = Math.max(-MAX_YAW, Math.min(MAX_YAW, yaw + (ev.key === "ArrowLeft" ? -0.15 : 0.15)));
          kick();
        };
        el.addEventListener("pointerdown", onDown);
        el.addEventListener("pointermove", onMove);
        el.addEventListener("pointerup", onUp);
        el.addEventListener("pointercancel", onUp);
        el.addEventListener("keydown", onKey);
        ro.observe(el);
        resize();

        cleanup = () => {
          cancelAnimationFrame(raf);
          ro.disconnect();
          el.removeEventListener("pointerdown", onDown);
          el.removeEventListener("pointermove", onMove);
          el.removeEventListener("pointerup", onUp);
          el.removeEventListener("pointercancel", onUp);
          el.removeEventListener("keydown", onKey);
          disposables.forEach((d) => d.dispose());
          grid.geometry.dispose();
          (grid.material as T.Material).dispose();
          renderer.dispose();
          renderer.domElement.remove();
        };
      });
    }, { rootMargin: "400px 0px" });
    io.observe(el);
    return () => { disposed = true; io.disconnect(); cleanup(); };
  }, [rows]);

  if (mode === "2d") return <PaceScene label={label} />;
  return (
    <div className="pace3d">
      <div
        ref={host}
        className="pace3d__stage"
        role="img"
        aria-label={label}
        tabIndex={0}
        aria-roledescription="3D chart. Drag or use the left and right arrow keys to turn it."
      />
      <ul className="pace3d__key" aria-hidden="true">
        <li><i className="k-ridge" />stuck risk</li>
        <li><i className="k-quiet" />Quiet τ {FROZEN.taus.quiet}</li>
        <li><i className="k-plane" />Balanced τ {FROZEN.taus.balanced} · Supportive τ {FROZEN.taus.supportive}</li>
        <li><i className="k-hint" />Quiet steps in</li>
        <li><i className="k-held" />wrong try, held</li>
        <li><i className="k-right" />right try</li>
      </ul>
    </div>
  );
}
