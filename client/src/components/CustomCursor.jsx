import { useEffect, useRef, useState } from "react";
import "../styles/customCursor.css";

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], label, summary, [data-cursor="interactive"]';
const TEXT_SELECTOR = 'input:not([type="checkbox"]):not([type="radio"]):not([type="submit"]), textarea, select';

export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState("default"); // "default" | "interactive" | "glyph" | "text"
  const [pressed, setPressed] = useState(false);

  const arrowRef = useRef(null);
  const ringRef = useRef(null);
  const targetRef = useRef({ x: -100, y: -100 });
  const ringPosRef = useRef({ x: -100, y: -100 });
  const hasMovedRef = useRef(false);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (!finePointer) return;

    setEnabled(true);
    document.body.classList.add("ss-cursor-active");

    let rafId;
    const animate = () => {
      // Smooth spring-like trailing interpolation for the outer ring
      const ease = 0.15;
      ringPosRef.current.x += (targetRef.current.x - ringPosRef.current.x) * ease;
      ringPosRef.current.y += (targetRef.current.y - ringPosRef.current.y) * ease;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPosRef.current.x}px, ${ringPosRef.current.y}px, 0)`;
      }
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    const onMouseMove = (e) => {
      targetRef.current.x = e.clientX;
      targetRef.current.y = e.clientY;

      // Snap ring to pointer on very first move so it doesn't fly in from (-100, -100)
      if (!hasMovedRef.current) {
        hasMovedRef.current = true;
        ringPosRef.current.x = e.clientX;
        ringPosRef.current.y = e.clientY;
        setVisible(true);
      }

      if (arrowRef.current) {
        arrowRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }

      const el = e.target;
      if (el instanceof Element) {
        if (el.closest('[data-cursor="glyph"]')) {
          setMode("glyph");
        } else if (el.closest(TEXT_SELECTOR)) {
          setMode("text");
        } else if (el.closest(INTERACTIVE_SELECTOR)) {
          setMode("interactive");
        } else {
          setMode("default");
        }
      }
    };

    const onMouseDown = () => setPressed(true);
    const onMouseUp = () => setPressed(false);
    const onMouseLeave = () => setVisible(false);
    const onMouseEnter = () => {
      if (hasMovedRef.current) setVisible(true);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);
    document.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("mouseenter", onMouseEnter);

    return () => {
      cancelAnimationFrame(rafId);
      document.body.classList.remove("ss-cursor-active");
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("mouseenter", onMouseEnter);
    };
  }, []);

  if (!enabled) return null;

  const ringClass = [
    "ss-cursor-ring",
    mode !== "default" ? `ss-cursor-ring--${mode}` : "",
    pressed ? "ss-cursor-ring--down" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      {/* Smooth Trailing Ring */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className={ringClass}
        style={{ opacity: visible ? 1 : 0 }}
      />

      {/* Instant Sharp Gold Pointer */}
      <div
        ref={arrowRef}
        aria-hidden="true"
        className={`ss-cursor-arrow ${pressed ? "ss-cursor-arrow--down" : ""}`}
        style={{ opacity: visible ? 1 : 0 }}
      >
        <svg viewBox="0 0 24 24" fill="none">
          <path
            d="M3 2.5L20.5 11.2L12.6 13.4L9.2 21L3 2.5Z"
            fill="#D4AF37"
            stroke="#161616"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </>
  );
}