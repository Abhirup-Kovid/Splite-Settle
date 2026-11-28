import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { usePageTransition } from "../context/TransitionContext";
import "../styles/developerBadge.css";

const SIZES = {
  sm: "h-8 w-8",
  md: "h-9 w-9",
  lg: "h-12 w-12",
};

export default function DeveloperBadge({
  size = "md",
  to = "/about",
  showTooltip = true,
  className = "",
}) {
  const [rotation, setRotation] = useState(0);
  const [bulging, setBulging] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const timerRef = useRef(null);
  const location = useLocation();
  const transition = usePageTransition();

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleMouseEnter = () => {
    setRotation((prev) => prev + 360);
  };

  const handleClick = () => {
    setBulging(false);
    requestAnimationFrame(() => setBulging(true));

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setBulging(false), 460);

    if (to && location.pathname !== to && transition) {
      setTimeout(() => {
        transition.navigateWithTransition(to);
      }, 240);
    } else if (location.pathname === to) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className={`ak-badge-wrap ${className}`}>
      <button
        type="button"
        onMouseEnter={handleMouseEnter}
        onClick={handleClick}
        aria-label="Abhirup Kovid — Developer Signature"
        className={`ak-badge-btn ${SIZES[size] || SIZES.md} ${
          bulging ? "ak-badge-btn--bulge" : ""
        }`}
      >
        <span className="ak-badge-ring" aria-hidden="true" />
        <span className="ak-badge-clip">
          {imgFailed ? (
            <span
              className="ak-badge-img flex items-center justify-center font-serif italic font-bold text-xs text-[#E5C66B] bg-[#1A0D10]"
              style={{ transform: `rotate(${rotation}deg)` }}
            >
              AK
            </span>
          ) : (
            <img
              src="/ak-logo.jpg"
              alt="AK — Abhirup Kovid"
              onError={() => setImgFailed(true)}
              className="ak-badge-img"
              style={{ transform: `rotate(${rotation}deg) scale(1.06)` }}
              draggable={false}
            />
          )}
        </span>
      </button>

      {showTooltip && (
        <span className="ak-badge-tip" aria-hidden="true">
          Abhirup Kovid · AK
        </span>
      )}
    </div>
  );
}