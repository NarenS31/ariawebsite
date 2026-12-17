"use client";

import type { ReactNode } from "react";

/** A surface with a soft light that follows the pointer (.sys-lit in system.css). Mouse and pen only. */
export function PointerLight({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`sys-lit ${className}`.trim()}
      onPointerMove={(e) => {
        if (e.pointerType === "touch") return;
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
    >
      {children}
    </div>
  );
}
