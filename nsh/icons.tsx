import { Canvas, Path2D, type CanvasRenderingContext2D } from "nsh";

/** The small icon set needed by the core controls. The full Semi icon port can extend this map. */
export type SemiIconName =
  | "check"
  | "minus"
  | "plus"
  | "chevron-up"
  | "chevron-down"
  | "chevron-left"
  | "chevron-right"
  | "close"
  | "search"
  | "info"
  | "success"
  | "warning"
  | "error"
  | "calendar"
  | "clock"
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
  check: "M17.41 7.3c.66.51.78 1.45.28 2.11l-6.5 8.5a1.5 1.5 0 0 1-2.37.01l-3.5-4.5a1.5 1.5 0 1 1 2.36-1.84L10 14.54l5.32-6.95a1.5 1.5 0 0 1 2.1-.28Z",
  minus: "M2 12c0-.83.67-1.5 1.5-1.5h17a1.5 1.5 0 0 1 0 3h-17A1.5 1.5 0 0 1 2 12Z",
  plus: "M20.5 13.5a1.5 1.5 0 0 0 0-3h-7v-7a1.5 1.5 0 0 0-3 0v7h-7a1.5 1.5 0 0 0 0 3h7v7a1.5 1.5 0 0 0 3 0v-7h7Z",
  "chevron-up": "M19.64 16.44a1.5 1.5 0 0 1-2.12 0l-5.66-5.66-5.66 5.66a1.5 1.5 0 1 1-2.12-2.12L10.8 7.6a1.5 1.5 0 0 1 2.12 0l6.72 6.72a1.5 1.5 0 0 1 0 2.12Z",
  "chevron-down": "M4.08 7.6a1.5 1.5 0 0 1 2.12 0l5.66 5.65 5.66-5.65a1.5 1.5 0 1 1 2.12 2.12l-6.72 6.72a1.5 1.5 0 0 1-2.12 0L4.08 9.72a1.5 1.5 0 0 1 0-2.12Z",
  "chevron-left": "M16.28 4.24a1.5 1.5 0 0 1 0 2.12l-5.66 5.66 5.66 5.65a1.5 1.5 0 1 1-2.12 2.13l-6.72-6.72a1.5 1.5 0 0 1 0-2.12l6.72-6.72a1.5 1.5 0 0 1 2.12 0Z",
  "chevron-right": "M7.44 19.8a1.5 1.5 0 0 1 0-2.13l5.66-5.65-5.66-5.66a1.5 1.5 0 1 1 2.12-2.12l6.72 6.72a1.5 1.5 0 0 1 0 2.12L9.56 19.8a1.5 1.5 0 0 1-2.12 0Z",
  close: "M17.66 19.78a1.5 1.5 0 0 0 2.12-2.12L14.12 12l5.66-5.66a1.5 1.5 0 0 0-2.12-2.12L12 9.88 6.34 4.22a1.5 1.5 0 1 0-2.12 2.12L9.88 12l-5.66 5.66a1.5 1.5 0 0 0 2.12 2.12L12 14.12l5.66 5.66Z",
  search: "M10.5 2a8.5 8.5 0 1 0 4.86 15.48l4.08 4.08a1.5 1.5 0 1 0 2.12-2.12l-4.08-4.08A8.5 8.5 0 0 0 10.5 2ZM5 10.5a5.5 5.5 0 1 1 11 0 5.5 5.5 0 0 1-11 0Z",
  calendar: "M4 20V8h16v12H4ZM2 4c0-1.1.9-2 2-2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4Zm4 6.5c0-.28.22-.5.5-.5h2c.28 0 .5.22.5.5v2a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1-.5-.5v-2Zm.5 4.5a.5.5 0 0 0-.5.5v2c0 .28.22.5.5.5h2a.5.5 0 0 0 .5-.5v-2a.5.5 0 0 0-.5-.5h-2Zm4-4.5c0-.28.22-.5.5-.5h2c.28 0 .5.22.5.5v2a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1-.5-.5v-2ZM11 15a.5.5 0 0 0-.5.5v2c0 .28.22.5.5.5h2a.5.5 0 0 0 .5-.5v-2a.5.5 0 0 0-.5-.5h-2Zm4-4.5c0-.28.22-.5.5-.5h2c.28 0 .5.22.5.5v2a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1-.5-.5v-2Zm.5 4.5a.5.5 0 0 0-.5.5v2c0 .28.22.5.5.5h2a.5.5 0 0 0 .5-.5v-2a.5.5 0 0 0-.5-.5h-2Z",
  clock: "M12 23a11 11 0 1 0 0-22 11 11 0 0 0 0 22Zm1.5-16.5v4.88l3.56 3.56a1.5 1.5 0 0 1-2.12 2.12l-4-4A1.5 1.5 0 0 1 10.5 12V6.5a1.5 1.5 0 0 1 3 0Z",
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
