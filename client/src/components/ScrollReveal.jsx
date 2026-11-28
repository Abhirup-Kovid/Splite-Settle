import { useEffect, useRef, useState } from "react";
import "../styles/scrollReveal.css";

export default function ScrollReveal({
  as: Tag = "div",
  variant = "up",
  delay = 0,
  duration = 780,
  threshold = 0.12,
  once = true,
  className = "",
  children,
}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          if (once) observer.unobserve(node);
        } else if (!once) {
          setVisible(false);
        }
      },
      {
        threshold,
        rootMargin: "0px 0px -70px 0px",
      }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [once, threshold]);

  return (
    <Tag
      ref={ref}
      className={`sr-item sr-${variant} ${visible ? "sr-visible" : ""} ${className}`}
      style={{
        "--sr-delay": `${delay}ms`,
        "--sr-duration": `${duration}ms`,
      }}
    >
      {children}
    </Tag>
  );
}