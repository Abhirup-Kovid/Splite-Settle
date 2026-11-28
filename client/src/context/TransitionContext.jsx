import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "../styles/pageTransition.css";

const ROUTE_LABELS = {
  "/": "Home",
  "/features": "Features",
  "/about": "About",
  "/login": "Sign In",
  "/register": "Register",
  "/dashboard": "Dashboard",
};

function getRouteLabel(path) {
  const cleanPath = (path || "/").split("?")[0].split("#")[0];
  if (ROUTE_LABELS[cleanPath]) return ROUTE_LABELS[cleanPath];
  if (cleanPath.startsWith("/groups/")) return "Group";
  const segment = cleanPath.replace(/^\/+/, "").split("/")[0];
  return segment ? segment.charAt(0).toUpperCase() + segment.slice(1) : "Split Settle";
}

const TransitionContext = createContext(null);

export function TransitionProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  // phase: "idle" | "enter" | "exit"
  const [phase, setPhase] = useState("idle");
  const [label, setLabel] = useState("");
  const busyRef = useRef(false);
  const timersRef = useRef([]);

  const clearTimers = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const navigateWithTransition = useCallback(
    (to, options = {}) => {
      const targetPath = typeof to === "string" ? to : to?.pathname || "/";

      if (targetPath === location.pathname) {
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        navigate(to, options);
        window.scrollTo(0, 0);
        return;
      }

      if (busyRef.current) return;
      busyRef.current = true;
      clearTimers();

      setLabel(options.transitionLabel || getRouteLabel(targetPath));
      setPhase("enter");

      // Backdrop is 100% opaque by 100ms — swap route silently behind it at 160ms
      const t1 = setTimeout(() => {
        navigate(to, options);
        window.scrollTo(0, 0);
      }, 160);

      // Word lands at 280ms, brackets snap in at 340ms -> brief 120ms read beat -> exit at 460ms
      const t2 = setTimeout(() => {
        setPhase("exit");
      }, 460);

      // Cleanup once exit fade finishes (460 + 220 = 680ms)
      const t3 = setTimeout(() => {
        setPhase("idle");
        busyRef.current = false;
      }, 680);

      timersRef.current = [t1, t2, t3];
    },
    [location.pathname, navigate]
  );

  return (
    <TransitionContext.Provider
      value={{ navigateWithTransition, isTransitioning: phase !== "idle" }}
    >
      {children}

      {phase !== "idle" && (
        <div aria-hidden="true" className={`pt-overlay pt-overlay--${phase}`}>
          <div className="pt-label">
            <span className="pt-bracket pt-bracket--left">&lt;</span>
            <span className="pt-text">{label}</span>
            <span className="pt-bracket pt-bracket--right">&gt;</span>
          </div>
        </div>
      )}
    </TransitionContext.Provider>
  );
}

export function usePageTransition() {
  return useContext(TransitionContext);
}

export function TransitionLink({
  to,
  state,
  replace,
  transitionLabel,
  onClick,
  children,
  ...rest
}) {
  const transition = usePageTransition();

  const handleClick = (e) => {
    if (onClick) onClick(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      rest.target === "_blank"
    ) {
      return;
    }

    if (transition) {
      e.preventDefault();
      transition.navigateWithTransition(to, { state, replace, transitionLabel });
    }
  };

  return (
    <Link to={to} state={state} replace={replace} onClick={handleClick} {...rest}>
      {children}
    </Link>
  );
}