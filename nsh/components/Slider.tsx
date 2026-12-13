import { split, Text } from "nsh";
import { Slider as BaseSlider, type SliderProps as BaseSliderProps } from "nsh/base";
import { cx } from "../utils";

export interface SliderProps extends BaseSliderProps {
  label?: string;
  showValue?: boolean;
  format?: (value: number | [number, number]) => string;
}

/** Semi's slider, styled with its filled primary range and circular thumb. */
export function Slider(props: SliderProps) {
  const [own, rest] = split(props, ["label", "showValue", "format"]);
  const text = () => {
    if (!own.showValue) return null;
    const value = props.value ?? props.defaultValue ?? 0;
    return own.format ? own.format(value) : Array.isArray(value) ? `${value[0]}–${value[1]}` : String(value);
  };
  return (
    <BaseSlider
      {...rest}
      class={cx("gap-2", props.class)}
      trackClass="group h-6 justify-center"
      indicatorClass="h-1 rounded-full bg-muted"
      rangeClass="rounded-full bg-primary"
      thumbClass="size-4 rounded-full border-2 border-primary bg-card shadow-sm transition-transform hover:scale-110 active:scale-110 focus-visible:scale-110 disabled:border-border disabled:bg-muted"
    >
      {props.children}
      {own.label || own.showValue ? (
        <Text class="text-xs text-muted-foreground">
          {own.label ?? ""}
          {own.label && own.showValue ? " " : ""}
          {text()}
        </Text>
      ) : null}
    </BaseSlider>
  );
}
