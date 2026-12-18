import { useRef, useEffect, useState } from "react";
import { brandColors } from "@/lib/brandColors";

interface Dataset {
  label: string;
  data: number[];
  color: string;
}

interface RadarChartProps {
  datasets: Dataset[];
  labels: string[];
  size?: number;
  showSingleDatasetLegend?: boolean;
  wideLabels?: boolean;
}

const RadarChart = ({ datasets, labels, size = 240, showSingleDatasetLegend = false, wideLabels = false }: RadarChartProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);
  const width = size + (wideLabels ? 40 : 0);

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || labels.length === 0 || datasets.length === 0) return;

    const bounds = canvas.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width) * width;
    const y = ((event.clientY - bounds.top) / bounds.height) * size;
    const centerX = width / 2;
    const centerY = size / 2;
    const radius = size / 2 - 50;
    const step = (2 * Math.PI) / labels.length;
    let closestLabel: string | null = null;
    let closestDistance = 16 * 16;

    datasets.forEach((dataset) => {
      dataset.data.forEach((value, index) => {
        const pointRadius = (radius * value) / 100;
        const angle = index * step - Math.PI / 2;
        const pointX = centerX + pointRadius * Math.cos(angle);
        const pointY = centerY + pointRadius * Math.sin(angle);
        const distance = (x - pointX) ** 2 + (y - pointY) ** 2;

        if (distance <= closestDistance) {
          closestDistance = distance;
          closestLabel = labels[index];
        }
      });
    });

    setHoveredLabel((current) => current === closestLabel ? current : closestLabel);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const draw = () => {
      const bounds = canvas.getBoundingClientRect();
      if (bounds.width === 0 || bounds.height === 0) return;
      const styles = window.getComputedStyle(canvas);
      const gridColor = styles.getPropertyValue("--chart-grid").trim() || brandColors.grey20;
      const labelColor = styles.getPropertyValue("--chart-label").trim() || brandColors.grey70;

      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.round(bounds.width * dpr));
      canvas.height = Math.max(1, Math.round(bounds.height * dpr));
      ctx.setTransform(canvas.width / width, 0, 0, canvas.height / size, 0, 0);

      const cx = width / 2;
      const cy = size / 2;
      const radius = size / 2 - 50;
      const n = labels.length;
      const step = (2 * Math.PI) / n;

      ctx.clearRect(0, 0, width, size);

      // Draw grid
      for (let level = 1; level <= 5; level++) {
        const r = (radius * level) / 5;
        ctx.beginPath();
        for (let i = 0; i <= n; i++) {
          const angle = i * step - Math.PI / 2;
          const x = cx + r * Math.cos(angle);
          const y = cy + r * Math.sin(angle);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = gridColor;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }

      // Draw axes
      for (let i = 0; i < n; i++) {
        const angle = i * step - Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + radius * Math.cos(angle), cy + radius * Math.sin(angle));
        ctx.strokeStyle = gridColor;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }

      // Draw datasets
      datasets.forEach((dataset) => {
        ctx.beginPath();
        dataset.data.forEach((value, i) => {
          const r = (radius * value) / 100;
          const angle = i * step - Math.PI / 2;
          const x = cx + r * Math.cos(angle);
          const y = cy + r * Math.sin(angle);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.closePath();

        ctx.save();
        ctx.globalAlpha = 0.12;
        ctx.fillStyle = dataset.color;
        ctx.fill();
        ctx.restore();
        ctx.strokeStyle = dataset.color;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Draw points
        dataset.data.forEach((value, i) => {
          const r = (radius * value) / 100;
          const angle = i * step - Math.PI / 2;
          const x = cx + r * Math.cos(angle);
          const y = cy + r * Math.sin(angle);
          ctx.beginPath();
          ctx.arc(x, y, 3, 0, 2 * Math.PI);
          ctx.fillStyle = dataset.color;
          ctx.fill();
        });
      });

      // Draw complete property names around the chart.
      ctx.font = `600 8px ${styles.fontFamily || "Arial, Helvetica, sans-serif"}`;
      ctx.fillStyle = labelColor;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const wrapLabel = (label: string): string[] => {
        const words = label.split(/\s+/);
        const lines: string[] = [];
        let line = "";

        words.forEach((word) => {
          const candidate = line ? `${line} ${word}` : word;
          if (candidate.length <= 15 || line.length === 0) {
            line = candidate;
          } else {
            lines.push(line);
            line = word;
          }
        });
        if (line) lines.push(line);
        return lines;
      };

      labels.forEach((label, i) => {
        const angle = i * step - Math.PI / 2;
        const lx = cx + (radius + 34) * Math.cos(angle);
        const ly = cy + (radius + 34) * Math.sin(angle);
        const lines = wrapLabel(label);
        const lineHeight = 10;
        const halfWidth = Math.max(0, ...lines.map((line) => ctx.measureText(line).width)) / 2;
        const labelX = Math.max(halfWidth, Math.min(width - halfWidth, lx));
        const height = (lines.length - 1) * lineHeight;
        const startY = Math.max(6, Math.min(size - 6 - height, ly - height / 2));

        lines.forEach((line, lineIndex) => {
          ctx.fillText(line, labelX, startY + lineIndex * lineHeight);
        });
      });
    };

    draw();
    const resizeObserver = new ResizeObserver(draw);
    resizeObserver.observe(canvas);
    window.addEventListener("resize", draw);
    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", draw);
    };
  }, [datasets, labels, size, wideLabels, width]);

  return (
    <div className="relative flex flex-col items-center">
      {hoveredLabel && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none absolute left-1/2 top-1 z-10 max-w-[calc(100%-1rem)] -translate-x-1/2 whitespace-normal break-words rounded-md border border-border bg-card/95 px-3 py-1.5 text-center text-[11px] font-semibold leading-snug text-foreground shadow-sm"
        >
          {hoveredLabel}
        </div>
      )}
      <canvas
        ref={canvasRef}
        style={wideLabels ? { width, maxWidth: "100%", height: "auto", aspectRatio: `${width} / ${size}` } : { width: size, height: size }}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setHoveredLabel(null)}
        aria-label="Radar chart"
      />
      {(datasets.length > 1 || (showSingleDatasetLegend && datasets.length === 1)) && (
        <div className="mt-2 flex items-center gap-4">
          {datasets.map((d) => (
            <div key={d.label} className="flex items-center gap-1.5">
              <div
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: d.color }}
              />
              <span className="text-[10px] text-foreground">{d.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RadarChart;
