import { useEffect, useRef, useState } from "react";

function shouldDisableMotion(): boolean {
  if (import.meta.env.MODE === "test") {
    return true;
  }

  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return true;
  }

  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function easeOutCubic(progress: number): number {
  return 1 - Math.pow(1 - progress, 3);
}

/**
 * Smoothly interpolates numeric display values when inputs change so users
 * visually perceive how loan adjustments affect EMI, interest, and total cost.
 * Respects prefers-reduced-motion and snaps instantaneously in test runs.
 */
export function useAnimatedNumber(
  target: number | null,
  durationMs = 280
): number | null {
  const [displayValue, setDisplayValue] = useState<number | null>(target);
  const currentValueRef = useRef<number | null>(target);

  useEffect(() => {
    if (target === null) {
      currentValueRef.current = null;
      setDisplayValue(null);
      return;
    }

    const startValue = currentValueRef.current;

    if (
      startValue === null ||
      shouldDisableMotion() ||
      Math.abs(target - startValue) < 0.001
    ) {
      currentValueRef.current = target;
      setDisplayValue(target);
      return;
    }

    let frameId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = easeOutCubic(progress);
      const nextValue = startValue + (target - startValue) * eased;

      currentValueRef.current = nextValue;
      setDisplayValue(nextValue);

      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      } else {
        currentValueRef.current = target;
        setDisplayValue(target);
      }
    };

    frameId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [target, durationMs]);

  return displayValue;
}
