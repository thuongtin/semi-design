import { Canvas, type CanvasRenderingContext2D } from "nsh";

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

function drawGlyph(cx: CanvasRenderingContext2D, name: SemiIconName) {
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
    case "info":
      circle(cx, 8, 8, 6.5);
      stroke(cx, [[8, 7.2], [8, 11.5]]);
      stroke(cx, [[8, 4.7], [8.01, 4.7]]);
      return;
    case "success":
      circle(cx, 8, 8, 6.5);
      stroke(cx, [[5, 8.3], [7.1, 10.4], [11, 5.6]]);
      return;
    case "warning":
      stroke(cx, [[8, 2.5], [14, 13], [2, 13]], true);
      stroke(cx, [[8, 6.2], [8, 9.4]]);
      stroke(cx, [[8, 11.2], [8.01, 11.2]]);
      return;
    case "error":
      circle(cx, 8, 8, 6.5);
      stroke(cx, [[5.7, 5.7], [10.3, 10.3]]);
      stroke(cx, [[10.3, 5.7], [5.7, 10.3]]);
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
        cx.strokeStyle = props.tint ?? "currentColor";
        cx.lineWidth = 1.6;
        cx.lineCap = "round";
        cx.lineJoin = "round";
        drawGlyph(cx, props.name);
      }}
    />
  );
}
