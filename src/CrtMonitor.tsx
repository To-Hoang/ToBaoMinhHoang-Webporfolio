import { useEffect, useRef, useState, type ReactNode } from "react";

function createBarrelMap() {
  const canvas = document.createElement("canvas");
  const size = 512;
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return "";

  const map = context.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const horizontal = 2 * x / (size - 1) - 1;
      const vertical = 2 * y / (size - 1) - 1;
      const radiusSquared = (horizontal ** 2 + vertical ** 2) / 2;
      const offset = (y * size + x) * 4;

      // Red and green encode the horizontal and vertical offsets.
      map.data[offset] = 128 + 127 * horizontal * radiusSquared;
      map.data[offset + 1] = 128 + 127 * vertical * radiusSquared;
      map.data[offset + 2] = 128;
      map.data[offset + 3] = 255;
    }
  }
  context.putImageData(map, 0, 0);
  return canvas.toDataURL();
}

function CurvedScanlines() {
  const scanlines = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = scanlines.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    function draw() {
      if (!canvas || !context) return;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;

      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.ceil(width * pixelRatio);
      canvas.height = Math.ceil(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      context.strokeStyle = "rgba(0, 0, 0, 0.15)";
      context.lineWidth = 0.95;

      // The raster bows gradually toward the edges of the curved glass.
      const maxBow = Math.min(11, Math.min(width, height) * 0.018);
      context.beginPath();
      for (let y = 0; y < height + maxBow; y += 3.5) {
        const bow = (1 - 2 * y / height) * maxBow;
        context.moveTo(0, y + bow);
        context.quadraticCurveTo(width / 2, y - bow, width, y + bow);
      }
      context.stroke();
    }

    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    window.addEventListener("resize", draw);
    draw();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", draw);
    };
  }, []);

  return <canvas className="crt-scanlines" ref={scanlines} />;
}

export function CrtMonitor({ children, powered, onPowerToggle }: {
  children: ReactNode;
  powered: boolean;
  onPowerToggle: () => void;
}) {
  const [barrelMap] = useState(createBarrelMap);
  const [filterSize, setFilterSize] = useState({ width: 0, height: 0 });
  const screen = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = screen.current;
    if (!element) return;

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setFilterSize({ width, height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const warpReady = Boolean(barrelMap) && filterSize.width > 0 && filterSize.height > 0;
  const distortionScale = Math.min(filterSize.width, filterSize.height) * 0.05;

  return (
    <div className="monitor-room">
      <svg className="crt-shape-definitions" aria-hidden="true" focusable="false">
        <defs>
          {warpReady && (
            <filter id="crt-barrel" x="0" y="0" width={filterSize.width} height={filterSize.height}
              filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
              <feImage href={barrelMap} x="0" y="0" width={filterSize.width} height={filterSize.height}
                preserveAspectRatio="none" result="warp" />
              {/* Blend neighboring pixels before and after displacement to preserve thin strokes. */}
              <feConvolveMatrix in="SourceGraphic" order="3" kernelMatrix="0 .05 0 .05 .8 .05 0 .05 0"
                divisor="1" edgeMode="duplicate" result="antialiased" />
              <feDisplacementMap in="antialiased" in2="warp" scale={distortionScale}
                xChannelSelector="R" yChannelSelector="G" result="curved" />
              <feConvolveMatrix in="curved" order="3" kernelMatrix="0 .05 0 .05 .8 .05 0 .05 0"
                divisor="1" edgeMode="duplicate" />
            </filter>
          )}
          <clipPath id="crt-glass-shape" clipPathUnits="objectBoundingBox">
            <path d="M .077 .025 C .32 .004 .68 .004 .923 .025
              C .959 .028 .981 .05 .986 .095
              C .998 .34 .998 .66 .986 .905
              C .981 .95 .959 .972 .923 .975
              C .68 .996 .32 .996 .077 .975
              C .041 .972 .019 .95 .014 .905
              C .002 .66 .002 .34 .014 .095
              C .019 .05 .041 .028 .077 .025 Z" />
          </clipPath>
        </defs>
      </svg>

      <div className={"monitor-housing" + (powered ? "" : " powered-off")}>
        <div className="monitor-bezel">
          <main className="terminal" ref={screen} data-warp={warpReady ? "active" : undefined} inert={!powered}>
            {children}
            <div className="crt-glass-effects" aria-hidden="true">
              <div className="crt-glare" />
              <CurvedScanlines />
              <div className="crt-sweep" />
              <div className="crt-tracking-noise" />
              <div className="crt-vignette" />
            </div>
          </main>
        </div>

        <div className="monitor-controls">
          <span className="monitor-control-label" aria-hidden="true">5D / T-05</span>
          <div className="monitor-speaker" aria-hidden="true" />
          <button
            className="monitor-power-button"
            type="button"
            aria-label="Monitor power"
            aria-pressed={powered}
            title={powered ? "Turn monitor off" : "Turn monitor on"}
            onClick={onPowerToggle}
          >
            <span className="monitor-indicator">
              <span className="monitor-power-light" aria-hidden="true" />
              <span>POWER</span>
            </span>
            <span className="monitor-dial-well" aria-hidden="true"><span className="monitor-dial" /></span>
          </button>
          <div className="monitor-vents" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
