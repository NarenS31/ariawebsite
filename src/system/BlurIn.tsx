import type { ElementType } from "react";

/** Splits text into words that blur in one after another (CSS only, so it works before hydration).
 *  Screen readers get the whole string once; the animated words are hidden from them. */
export function BlurIn({ text, as: Tag = "span", className = "", start = 0, id }: { text: string; as?: ElementType; className?: string; start?: number; id?: string }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <Tag id={id} className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} aria-hidden="true">
          <span className="sys-blur-word" style={{ ["--i" as string]: start + i }}>{w}</span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </Tag>
  );
}
