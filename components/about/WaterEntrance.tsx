import { motion, useMotionValue, useReducedMotion } from "framer-motion";
import { useEffect, useId, useRef, useState } from "react";
import { WATER_RIPPLE_SPEED, type WaterRippleProgress } from "./useWaterRipples";

type Props = {
  onImpact: (clientX: number, clientY: number) => WaterRippleProgress | null;
  onComplete: () => void;
};

export default function WaterEntrance({ onImpact, onComplete }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const startedRef = useRef(false);
  const impactRef = useRef<{ wave: WaterRippleProgress | null; time: number } | null>(null);
  const maskId = `water-entrance-${useId().replace(/:/g, "")}`;
  const reducedMotion = useReducedMotion();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [phase, setPhase] = useState<"idle" | "opening">("idle");
  const revealRadius = useMotionValue(0);
  const radius = Math.min(84, Math.max(48, Math.min(size.width, size.height) * 0.1));
  const feather = Math.min(24, Math.max(14, radius * 0.27));
  const centerX = size.width / 2;
  const centerY = size.height / 2;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const measure = () => setSize({ width: root.clientWidth, height: root.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    buttonRef.current?.focus({ preventScroll: true });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (phase !== "opening") revealRadius.set(radius);
  }, [radius, phase, revealRadius]);

  useEffect(() => {
    if (phase !== "opening" || !impactRef.current) return;
    let frame = 0;
    let finished = false;
    const impact = impactRef.current;
    function update(time: number) {
      if (finished) return;
      const elapsed = (time - impact.time) / 1000;
      const target = Math.hypot(size.width / 2, size.height / 2) + feather * 4;
      // Follow the actual simulated wave, including frame timing and pauses.
      // Without WebGL, use the same propagation speed over the static image.
      const front = reducedMotion ? radius + (target - radius) * Math.min(elapsed / 0.18, 1)
        : impact.wave?.getRadius() ?? WATER_RIPPLE_SPEED * size.height * elapsed;
      revealRadius.set(Math.max(radius, front));
      if (front >= target) {
        finished = true;
        onComplete();
      } else frame = window.requestAnimationFrame(update);
    }
    frame = window.requestAnimationFrame(update);
    return () => { finished = true; window.cancelAnimationFrame(frame); };
  }, [phase, size.width, size.height, feather, radius, reducedMotion, revealRadius, onComplete]);

  return (
    <div ref={rootRef} data-water-entrance className="absolute inset-0 z-20 overflow-hidden" onPointerDown={(event) => event.stopPropagation()}>
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
        <defs>
          <filter id={`${maskId}-soft`} x="-100%" y="-100%" width="300%" height="300%" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation={feather} />
          </filter>
          <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={size.width} height={size.height}>
            <rect width="100%" height="100%" fill="white" />
            <motion.circle cx={centerX} cy={centerY} r={revealRadius} fill="black" filter={`url(#${maskId}-soft)`} />
          </mask>
        </defs>
        <rect width="100%" height="100%" fill="black" mask={size.width ? `url(#${maskId})` : undefined} />
      </svg>
      <button
        ref={buttonRef}
        type="button"
        aria-label="수면을 건드려 About 페이지에 들어가기"
        aria-describedby={`${maskId}-hint`}
        disabled={phase !== "idle"}
        onClick={() => {
          if (startedRef.current) return;
          startedRef.current = true;
          const rect = rootRef.current?.getBoundingClientRect();
          const wave = rect && !reducedMotion ? onImpact(rect.left + rect.width / 2, rect.top + rect.height / 2) : null;
          impactRef.current = { wave, time: performance.now() };
          setPhase("opening");
        }}
        className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-0 bg-transparent focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-white/60 disabled:cursor-default"
        style={{ left: centerX, top: centerY, width: radius * 2, height: radius * 2, opacity: phase === "idle" ? 1 : 0 }}
      />
      <motion.p id={`${maskId}-hint`} initial={false} animate={{ opacity: phase === "idle" ? 1 : 0 }} transition={{ duration: reducedMotion ? 0 : 0.2 }} className="pointer-events-none absolute inset-x-4 text-center text-sm tracking-wide text-white/75 sm:text-base" style={{ top: centerY + radius + feather + 24 }}>
        수면을 가볍게 건드려 보세요
      </motion.p>

    </div>
  );
}
