import { forwardRef, useImperativeHandle, useRef } from "react";
import { useWaterRipples, type WaterRippleProgress } from "./useWaterRipples";

export type WaterSurfaceHandle = { drop: (clientX: number, clientY: number) => WaterRippleProgress | null };

const WaterSurfaceWebGL = forwardRef<WaterSurfaceHandle, { backgroundSrc: string; interactive?: boolean }>(
  function WaterSurfaceWebGL({ backgroundSrc, interactive = true }, ref) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const drop = useWaterRipples(canvasRef, backgroundSrc);
    useImperativeHandle(ref, () => ({ drop }), [drop]);

    return (
      <>
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          onPointerDown={(event) => event.stopPropagation()}
          className={`absolute inset-0 z-10 h-full w-full cursor-crosshair ${interactive ? "" : "pointer-events-none"}`}
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-white/[0.025] via-transparent to-black/[0.025]" />
      </>
    );
  }
);

export default WaterSurfaceWebGL;
