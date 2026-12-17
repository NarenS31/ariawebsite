"use client";

import { useEffect, useRef } from "react";
import type * as T from "three";

/** The ARIA mark as a real 3D object behind the hero screenshot: two paper-white strokes and the gold crossbar (the hint),
 *  turning toward the pointer and floating slightly. three.js is loaded only here, only on wide screens with WebGL,
 *  and never under reduced motion; otherwise nothing renders and the hero is unchanged. Decorative (aria-hidden).
 *  Rendering pauses when the hero is off screen or the tab is hidden. */
export function HeroMark3D() {
  const host = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(min-width: 64rem) and (pointer: fine)").matches) return;
    const probe = document.createElement("canvas");
    if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) return;

    let disposed = false;
    let cleanup = () => {};

    // Load three.js only after the page is up: once the preloader has handed over and the browser is idle,
    // so the 3D mark never competes with the headline and screenshot for bandwidth or the main thread.
    const root = document.documentElement;
    let mo: MutationObserver | null = null;
    const whenReady = (fn: () => void) => {
      const run = () => {
        const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
        if (w.requestIdleCallback) w.requestIdleCallback(fn, { timeout: 1500 });
        else window.setTimeout(fn, 300);
      };
      const afterLoad = () => (document.readyState === "complete" ? run() : window.addEventListener("load", run, { once: true }));
      if (!root.classList.contains("pre-run")) return afterLoad();
      mo = new MutationObserver(() => { if (!root.classList.contains("pre-run")) { mo?.disconnect(); afterLoad(); } });
      mo.observe(root, { attributes: true, attributeFilter: ["class"] });
    };
    whenReady(() => import("three").then((THREE) => {
      if (disposed) return;
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.AgXToneMapping;
      el.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
      camera.position.set(0, 0, 5.4);

      // Lights: warm key, ARIA-blue rim from behind, gold fill at the crossbar.
      scene.add(new THREE.AmbientLight(0xffffff, 0.35));
      const key = new THREE.DirectionalLight(0xfff3dd, 2.2);
      key.position.set(2.5, 3, 4);
      scene.add(key);
      const rim = new THREE.DirectionalLight(0x4c8df0, 2.4);
      rim.position.set(-3, 1, -3);
      scene.add(rim);
      const fill = new THREE.PointLight(0xefb928, 3, 6, 2);
      fill.position.set(0, -0.3, 1.2);
      scene.add(fill);

      const mark = new THREE.Group();
      scene.add(mark);

      const paper = new THREE.MeshPhysicalMaterial({ color: 0xf3f1ea, roughness: 0.32, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.18 });
      const gold = new THREE.MeshStandardMaterial({ color: 0xefb928, emissive: 0xefb928, emissiveIntensity: 0.22, roughness: 0.3, metalness: 0.35 });

      // A stroke between two points, as a capsule (round caps, like the logo's strokes).
      const stroke = (a: T.Vector3, b: T.Vector3, r: number, mat: T.Material) => {
        const len = a.distanceTo(b);
        const geo = new THREE.CapsuleGeometry(r, len, 8, 24);
        const m = new THREE.Mesh(geo, mat);
        m.position.copy(a).add(b).multiplyScalar(0.5);
        m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
        return m;
      };
      // Proportions from public/brand/aria-symbol-dark.svg (64-unit box), centred and scaled.
      const P = (x: number, y: number) => new THREE.Vector3((x - 32) / 22, (31.5 - y) / 22, 0);
      const apex = P(32, 9), left = P(9, 54), right = P(55, 54);
      mark.add(stroke(apex, left, 0.2, paper), stroke(apex, right, 0.2, paper));
      const bar = stroke(P(19.5, 38), P(44.5, 38), 0.16, gold);
      bar.position.z = 0.04;
      mark.add(bar);

      // Soft glow behind the crossbar: a sprite with a radial gradient drawn once.
      const g = document.createElement("canvas");
      g.width = g.height = 128;
      const ctx = g.getContext("2d")!;
      const grd = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      grd.addColorStop(0, "rgba(239,185,40,0.55)");
      grd.addColorStop(1, "rgba(239,185,40,0)");
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, 128, 128);
      const glowTex = new THREE.CanvasTexture(g);
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
      glow.scale.set(2.6, 1.3, 1);
      glow.position.set(0, bar.position.y, -0.2);
      mark.add(glow);

      const resize = () => {
        const w = el.clientWidth, h = el.clientHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / Math.max(1, h);
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(el);

      // Pointer: target angles; the mark eases toward them each frame (critically damped, no overshoot).
      let tx = 0, ty = 0, rx = 0, ry = 0;
      const onMove = (e: PointerEvent) => {
        tx = (e.clientY / window.innerHeight - 0.5) * 0.5;
        ty = (e.clientX / window.innerWidth - 0.5) * 0.8;
      };
      window.addEventListener("pointermove", onMove, { passive: true });

      // Grab and spin: the mark follows the drag 1:1, keeps the release velocity as it decays (no snap), then eases
      // back to its resting angle (critically damped). While held, it stops following the page pointer.
      let spin = 0, spinV = 0, tilt = 0, held = false, lastX = 0, lastY = 0, lastT = 0, prevT = performance.now();
      const onDown = (e: PointerEvent) => {
        held = true; spinV = 0; lastX = e.clientX; lastY = e.clientY; lastT = e.timeStamp;
        el.setPointerCapture(e.pointerId);
        el.classList.add("is-grabbing");
      };
      const onDrag = (e: PointerEvent) => {
        if (!held) return;
        const dx = e.clientX - lastX, dy = e.clientY - lastY, dtm = Math.max(1, e.timeStamp - lastT);
        const d = (dx / el.clientWidth) * Math.PI * 1.6;
        spin += d;
        spinV = (d / dtm) * 1000;
        tilt = Math.max(-0.5, Math.min(0.5, tilt + (dy / el.clientHeight) * 1.2));
        lastX = e.clientX; lastY = e.clientY; lastT = e.timeStamp;
      };
      const onUp = (e: PointerEvent) => {
        held = false;
        if (e.timeStamp - lastT > 80) spinV = 0; // paused before letting go: no throw
        el.classList.remove("is-grabbing");
      };
      el.addEventListener("pointerdown", onDown);
      el.addEventListener("pointermove", onDrag);
      el.addEventListener("pointerup", onUp);
      el.addEventListener("pointercancel", onUp);

      // The crossbar grows in once the preloader has handed over.
      let barIn = 0;
      let running = true, raf = 0;
      const frame = (t: number) => {
        if (!running) return;
        const ready = !document.documentElement.classList.contains("pre-run");
        if (ready) barIn = Math.min(1, barIn + 0.035);
        const e = 1 - Math.pow(1 - barIn, 3);
        bar.scale.set(1, Math.max(0.001, e), 1); // capsule's long axis is local Y
        glow.material.opacity = e;
        const dt = Math.min(0.05, (t - prevT) / 1000);
        prevT = t;
        if (!held) {
          rx += (tx - rx) * 0.06;
          ry += (ty - ry) * 0.06;
          if (Math.abs(spinV) > 0.01) { spin += spinV * dt; spinV *= Math.pow(0.02, dt); } // momentum, decaying
          else {
            // Ease back to rest the short way round (critically damped).
            const rest = Math.round(spin / (Math.PI * 2)) * Math.PI * 2;
            const k = 1 - Math.exp(-dt / 0.18);
            spin += (rest - spin) * k;
            tilt += (0 - tilt) * k;
          }
        }
        // No idle bobbing (slow looping motion is a vestibular trigger); the mark moves only in answer to the pointer.
        mark.rotation.set(rx + tilt, ry - 0.35 + spin, 0);
        renderer.render(scene, camera);
        raf = requestAnimationFrame(frame);
      };
      const start = () => { if (!running) { running = true; raf = requestAnimationFrame(frame); } };
      const stop = () => { running = false; cancelAnimationFrame(raf); };
      raf = requestAnimationFrame(frame);
      el.classList.add("is-live");

      const io = new IntersectionObserver(([en]) => (en.isIntersecting && !document.hidden ? start() : stop()));
      io.observe(el);
      const onVis = () => (document.hidden ? stop() : start());
      document.addEventListener("visibilitychange", onVis);

      cleanup = () => {
        stop();
        io.disconnect();
        ro.disconnect();
        document.removeEventListener("visibilitychange", onVis);
        window.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerdown", onDown);
        el.removeEventListener("pointermove", onDrag);
        el.removeEventListener("pointerup", onUp);
        el.removeEventListener("pointercancel", onUp);
        scene.traverse((o) => {
          const m = o as T.Mesh;
          m.geometry?.dispose();
        });
        paper.dispose(); gold.dispose(); glowTex.dispose(); glow.material.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    }));

    return () => { disposed = true; mo?.disconnect(); cleanup(); };
  }, []);

  return <div ref={host} className="hero3d" aria-hidden="true" />;
}
