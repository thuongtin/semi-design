import { Canvas, Path2D, type CanvasRenderingContext2D } from "nsh";

/** The small icon set needed by the core controls. The full Semi icon port can extend this map. */
export type SemiIconName =
  | "check"
  | "minus"
  | "plus"
  | "chevron-down"
  | "chevron-left"
  | "chevron-right"
  | "close"
  | "search"
  | "info"
  | "success"
  | "warning"
  | "error"
  | "spinner";

function stroke(cx: CanvasRenderingContext2D, points: [number, number][], close = false) {
  cx.beginPath();
  points.forEach(([x, y], index) => (index === 0 ? cx.moveTo(x, y) : cx.lineTo(x, y)));
  if (close) cx.closePath();
  cx.stroke();
}

function circle(cx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  cx.beginPath();
  cx.arc(x, y, r, 0, Math.PI * 2);
  cx.stroke();
}

const filledStatusPaths: Partial<Record<SemiIconName, string>> = {
  info: "M12 23a11 11 0 1 0 0-22 11 11 0 0 0 0 22Zm2-16a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm-5 3.75c0-.41.34-.75.75-.75h2.75a1 1 0 0 1 1 1v5.5h.75a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1 0-1.5h.75v-5h-.75a.75.75 0 0 1-.75-.75Z",
  success: "M12 23a11 11 0 1 0 0-22 11 11 0 0 0 0 22Zm5.88-13.18-6.2 7.6a1.5 1.5 0 0 1-2.37 0l-3.5-4a1.5 1.5 0 1 1 2.37-1.84l2.3 2.46L15.5 8a1.5 1.5 0 1 1 2.38 1.82Z",
  warning: "m10.23 2.4-8.7 16.67A2 2 0 0 0 3.3 22h17.4a2 2 0 0 0 1.77-2.93L13.77 2.4a2 2 0 0 0-3.54 0ZM13.14 14a1.15 1.15 0 0 1-2.28 0l-.58-4.03a1.73 1.73 0 1 1 3.44 0l-.58 4.03Zm.36 4.49a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z",
  error: "M23 12a11 11 0 1 1-22 0 11 11 0 0 1 22 0Zm-9.5 5.5a1.5 1.5 0 1 0-3 0 1.5 1.5 0 0 0 3 0ZM12 5a1.9 1.9 0 0 0-1.89 2l.3 5.5a1.59 1.59 0 0 0 3.17 0l.3-5.5c.07-1.09-.8-2-1.88-2Z",
};

function drawGlyph(cx: CanvasRenderingContext2D, name: SemiIconName) {
  const filledPath = filledStatusPaths[name];
  if (filledPath) {
    cx.save();
    cx.scale(16 / 24, 16 / 24);
    cx.fill(new Path2D(filledPath), "evenodd");
    cx.restore();
    return;
  }
  switch (name) {
    case "check":
      stroke(cx, [[3.5, 8.5], [7, 12], [13, 4.5]]);
      return;
    case "minus":
      stroke(cx, [[4, 8], [12, 8]]);
      return;
    case "plus":
      stroke(cx, [[4, 8], [12, 8]]);
      stroke(cx, [[8, 4], [8, 12]]);
      return;
    case "chevron-down":
      stroke(cx, [[4, 6], [8, 10], [12, 6]]);
      return;
    case "chevron-left":
      stroke(cx, [[10, 4], [6, 8], [10, 12]]);
      return;
    case "chevron-right":
      stroke(cx, [[6, 4], [10, 8], [6, 12]]);
      return;
    case "close":
      stroke(cx, [[4.5, 4.5], [11.5, 11.5]]);
      stroke(cx, [[11.5, 4.5], [4.5, 11.5]]);
      return;
    case "search":
      circle(cx, 7, 7, 4.2);
      stroke(cx, [[10.2, 10.2], [13.5, 13.5]]);
      return;
    case "spinner":
      cx.beginPath();
      cx.arc(8, 8, 5.8, -Math.PI / 2, Math.PI * 0.95);
      cx.stroke();
      return;
  }
}

/** A control glyph drawn natively in a 16×16 box. */
export function Icon(props: { name: SemiIconName; size?: number; tint?: string; class?: string }) {
  const size = props.size ?? 16;
  return (
    <Canvas
      class={props.class}
      style={{ width: size, height: size }}
      draw={(cx) => {
        cx.scale(size / 16, size / 16);
        cx.fillStyle = props.tint ?? "currentColor";
        cx.strokeStyle = props.tint ?? "currentColor";
        cx.lineWidth = 1.6;
        cx.lineCap = "round";
        cx.lineJoin = "round";
        drawGlyph(cx, props.name);
      }}
    />
  );
}
