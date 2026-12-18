import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import RadarChart from "@/components/RadarChart";

describe("radar labels", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it.each([
    { size: 200, wideLabels: false },
    { size: 260, wideLabels: false },
    { size: 300, wideLabels: true },
  ])("draws complete long labels within a $size px canvas", ({ size, wideLabels }) => {
    const fillText = vi.fn();
    const setTransform = vi.fn();
    const measureText = (text: string) => ({ width: text.length * 5 } as TextMetrics);
    const context: Partial<CanvasRenderingContext2D> = {
      setTransform,
      clearRect: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      closePath: vi.fn(),
      stroke: vi.fn(),
      save: vi.fn(),
      fill: vi.fn(),
      restore: vi.fn(),
      arc: vi.fn(),
      fillText,
      measureText,
    };
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context as CanvasRenderingContext2D);
    const logicalWidth = size + (wideLabels ? 40 : 0);
    let displayWidth = logicalWidth;
    let displayHeight = size;
    vi.spyOn(HTMLCanvasElement.prototype, "getBoundingClientRect").mockImplementation(
      () => ({
        x: 0, y: 0, left: 0, top: 0, right: displayWidth, bottom: displayHeight,
        width: displayWidth, height: displayHeight, toJSON: () => ({}),
      }),
    );
    vi.stubGlobal("devicePixelRatio", 1);
    let notifyResize = () => {};
    vi.stubGlobal("ResizeObserver", class {
      constructor(callback: () => void) { notifyResize = callback; }
      observe() {}
      disconnect() {}
    });

    const labels = ["μmax", "High-frequency loss @0.1T/20kHz", "TRS", "Low-frequency loss @0.5T/60Hz"];
    const { getByLabelText } = render(
      <RadarChart size={size} wideLabels={wideLabels} labels={labels} datasets={[{ label: "Test", data: [50, 50, 50, 50], color: "blue" }]} />,
    );
    const canvas = getByLabelText("Radar chart") as HTMLCanvasElement;
    const calls = fillText.mock.calls;

    expect(context.font).toBe(`600 8px ${getComputedStyle(canvas).fontFamily || "Arial, Helvetica, sans-serif"}`);
    expect(calls.map(([text]) => text).join(" ")).toBe(labels.join(" "));
    calls.forEach(([text, x, y]) => {
      const halfWidth = measureText(text).width / 2;
      expect(x - halfWidth).toBeGreaterThanOrEqual(0);
      expect(x + halfWidth).toBeLessThanOrEqual(canvas.width);
      expect(y).toBeGreaterThanOrEqual(5);
      expect(y).toBeLessThanOrEqual(canvas.height - 5);
    });

    displayWidth = logicalWidth * 0.8;
    displayHeight = size * 0.8;
    vi.stubGlobal("devicePixelRatio", 2);
    notifyResize();
    expect(canvas.width).toBe(Math.round(displayWidth * 2));
    expect(canvas.height).toBe(Math.round(displayHeight * 2));
    expect(setTransform).toHaveBeenLastCalledWith(canvas.width / logicalWidth, 0, 0, canvas.height / size, 0, 0);
    expect(context.font).toBe(`600 8px ${getComputedStyle(canvas).fontFamily || "Arial, Helvetica, sans-serif"}`);
  });
});
