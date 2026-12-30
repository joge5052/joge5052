import { useCallback, useEffect, useRef, useState } from "react";

import "./GradientText.css";

const DEFAULT_COLORS = ["#5227FF", "#FF9FFC", "#B19EEF"];

export default function GradientText({
  children,
  className = "",
  colors = DEFAULT_COLORS,
  animationSpeed = 8,
  showBorder = false,
  direction = "horizontal",
  pauseOnHover = false,
  yoyo = true,
}) {
  const [isPaused, setIsPaused] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [isPageVisible, setIsPageVisible] = useState(
    () => typeof document === "undefined" || !document.hidden,
  );
  const containerRef = useRef(null);
  const overlayRef = useRef(null);
  const textRef = useRef(null);
  const elapsedRef = useRef(0);
  const lastTimeRef = useRef(null);

  const animationDuration = animationSpeed * 1000;
  const gradientAngle =
    direction === "horizontal"
      ? "to right"
      : direction === "vertical"
        ? "to bottom"
        : "to bottom right";
  const gradientColors = [...colors, colors[0]].join(", ");
  const gradientStyle = {
    backgroundImage: `linear-gradient(${gradientAngle}, ${gradientColors})`,
    backgroundSize:
      direction === "horizontal"
        ? "300% 100%"
        : direction === "vertical"
          ? "100% 300%"
          : "300% 300%",
    backgroundRepeat: "repeat",
  };

  useEffect(() => {
    elapsedRef.current = 0;
    lastTimeRef.current = null;
    const position =
      direction === "vertical" ? "50% 0%" : "0% 50%";
    if (overlayRef.current) {
      overlayRef.current.style.backgroundPosition = position;
    }
    if (textRef.current) {
      textRef.current.style.backgroundPosition = position;
    }
  }, [animationSpeed, direction, yoyo]);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return undefined;
    if (typeof IntersectionObserver !== "function") {
      setIsInView(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { rootMargin: "120px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const handleVisibilityChange = () =>
      setIsPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange,
      );
  }, []);

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduceMotion || !isInView || !isPageVisible) return undefined;

    let animationFrame;
    let lastRender = 0;
    lastTimeRef.current = null;
    const update = (time) => {
      animationFrame = window.requestAnimationFrame(update);
      if (time - lastRender < 1000 / 30) return;
      lastRender = time;
      if (isPaused) {
        lastTimeRef.current = null;
        return;
      }
      if (lastTimeRef.current === null) {
        lastTimeRef.current = time;
        return;
      }

      const deltaTime = time - lastTimeRef.current;
      lastTimeRef.current = time;
      elapsedRef.current += deltaTime;

      let progress;
      if (yoyo) {
        const fullCycle = animationDuration * 2;
        const cycleTime = elapsedRef.current % fullCycle;
        progress =
          cycleTime < animationDuration
            ? (cycleTime / animationDuration) * 100
            : 100 -
              ((cycleTime - animationDuration) / animationDuration) * 100;
      } else {
        progress = (elapsedRef.current / animationDuration) * 100;
      }

      const position =
        direction === "vertical"
          ? `50% ${progress}%`
          : `${progress}% 50%`;
      if (overlayRef.current) {
        overlayRef.current.style.backgroundPosition = position;
      }
      if (textRef.current) {
        textRef.current.style.backgroundPosition = position;
      }
    };
    animationFrame = window.requestAnimationFrame(update);
    return () => {
      window.cancelAnimationFrame(animationFrame);
      lastTimeRef.current = null;
    };
  }, [
    animationDuration,
    direction,
    isInView,
    isPageVisible,
    isPaused,
    yoyo,
  ]);

  const handleMouseEnter = useCallback(() => {
    if (pauseOnHover) setIsPaused(true);
  }, [pauseOnHover]);

  const handleMouseLeave = useCallback(() => {
    if (pauseOnHover) setIsPaused(false);
  }, [pauseOnHover]);

  return (
    <div
      ref={containerRef}
      className={`animated-gradient-text ${
        showBorder ? "with-border" : ""
      } ${className}`.trim()}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {showBorder ? (
        <div
          ref={overlayRef}
          className="gradient-overlay"
          style={gradientStyle}
        />
      ) : null}
      <div
        ref={textRef}
        className="gradient-text-content"
        style={gradientStyle}
      >
        {children}
      </div>
    </div>
  );
}
