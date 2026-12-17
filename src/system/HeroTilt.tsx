"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Leans its child a few degrees toward the pointer, like a camera following the cursor (mouse and pen only).
 *  Follows every frame from its current angle (critically damped, so it never overshoots and can be redirected
 *  mid-move), and eases back to flat when the pointer leaves. Off under reduced motion and on touch. */
export function HeroTilt({ children, off = false }: { children: ReactNode; off?: boolean }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const target = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const el = ref.current;
    if (off || !el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let x = 0, y = 0, raf = 0, last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const k = 1 - Math.exp(-dt / 0.09); // exponential approach: ~0.35 s to settle, no overshoot
      x += (target.current.x - x) * k;
      y += (target.current.y - y) * k;
      el.style.transform = `perspective(1400px) rotateX(${x.toFixed(3)}deg) rotateY(${y.toFixed(3)}deg)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [off]);

  if (off) return <>{children}</>;
  return (
    <div
      ref={ref}
      className="sys-tilt"
      onPointerMove={(e) => {
        if (e.pointerType === "touch") return;
        const r = e.currentTarget.getBoundingClientRect();
        target.current = { x: -((e.clientY - r.top) / r.height - 0.5) * 5, y: ((e.clientX - r.left) / r.width - 0.5) * 7 };
      }}
      onPointerLeave={() => { target.current = { x: 0, y: 0 }; }}
    >
      {children}
    </div>
  );
}
