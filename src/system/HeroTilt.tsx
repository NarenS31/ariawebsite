"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Leans its child a few degrees toward the pointer, like a camera following the cursor (mouse and pen only).
 *  Follows from its current angle each frame (critically damped: no overshoot, redirectable mid-move) and eases
 *  back to flat when the pointer leaves. The frame loop sleeps once settled and wakes on pointer movement.
 *  `light` also moves a soft highlight (.sys-lit) with the pointer. Off under reduced motion and on touch. */
export function HeroTilt({ children, off = false, className = "", strength = 1, light = false }: { children: ReactNode; off?: boolean; className?: string; strength?: number; light?: boolean }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const target = useRef({ x: 0, y: 0 });
  const wake = useRef<() => void>(() => {});

  useEffect(() => {
    const el = ref.current;
    if (off || !el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let x = 0, y = 0, raf = 0, last = 0, running = false;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const k = 1 - Math.exp(-dt / 0.09); // exponential approach: ~0.35 s to settle, no overshoot
      x += (target.current.x - x) * k;
      y += (target.current.y - y) * k;
      const settled = Math.abs(target.current.x - x) < 0.005 && Math.abs(target.current.y - y) < 0.005;
      if (settled) { x = target.current.x; y = target.current.y; }
      el.style.transform = x === 0 && y === 0 ? "" : `perspective(1400px) rotateX(${x.toFixed(3)}deg) rotateY(${y.toFixed(3)}deg)`;
      if (settled) { running = false; return; }
      raf = requestAnimationFrame(tick);
    };
    wake.current = () => {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    return () => { cancelAnimationFrame(raf); wake.current = () => {}; };
  }, [off]);

  if (off) return className ? <div className={className}>{children}</div> : <>{children}</>;
  return (
    <div
      ref={ref}
      className={`sys-tilt${light ? " sys-lit" : ""}${className ? " " + className : ""}`}
      onPointerMove={(e) => {
        if (e.pointerType === "touch") return;
        const r = e.currentTarget.getBoundingClientRect();
        target.current = { x: -((e.clientY - r.top) / r.height - 0.5) * 5 * strength, y: ((e.clientX - r.left) / r.width - 0.5) * 7 * strength };
        if (light) {
          e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
          e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
        }
        wake.current();
      }}
      onPointerLeave={() => { target.current = { x: 0, y: 0 }; wake.current(); }}
    >
      {children}
    </div>
  );
}
