"use client";

import { useRef, type ReactNode } from "react";

/** Leans its child a few degrees toward the pointer, like a camera following the cursor (mouse and pen only).
 *  Eases back to flat when the pointer leaves. Off under reduced motion and on touch. */
export function HeroTilt({ children, off = false }: { children: ReactNode; off?: boolean }) {
  const ref = useRef<HTMLDivElement | null>(null);
  if (off) return <>{children}</>;
  const set = (rx: number, ry: number) => ref.current?.style.setProperty("transform", `perspective(1400px) rotateX(${rx}deg) rotateY(${ry}deg)`);
  return (
    <div
      ref={ref}
      className="sys-tilt"
      onPointerMove={(e) => {
        if (e.pointerType === "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const r = e.currentTarget.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        set(-py * 5, px * 7);
      }}
      onPointerLeave={() => set(0, 0)}
    >
      {children}
    </div>
  );
}
