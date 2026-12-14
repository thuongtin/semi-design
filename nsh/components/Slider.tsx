import { signal, split, Text } from "nsh";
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
  const inner = signal(props.defaultValue ?? 0);
  const changed = (event: { value: number | [number, number] }) => {
    inner.set(event.value);
    props.onChange?.(event);
  };
  const text = () => {
    if (!own.showValue) return null;
    const value = props.value ?? inner();
    return own.format ? own.format(value) : Array.isArray(value) ? `${value[0]}–${value[1]}` : String(value);
  };
  return (
    <BaseSlider
      {...rest}
      onChange={changed}
      class={cx("gap-2", props.class)}
      trackClass="group h-6 justify-center"
      indicatorClass="h-1 rounded-full bg-muted"
      rangeClass="rounded-full bg-primary disabled:bg-primary-disabled"
      thumbClass="size-6 rounded-full bg-card shadow-md transition-transform hover:scale-105 active:scale-105 focus-visible:ring-2 focus-visible:ring-primary-light-active disabled:border disabled:border-border disabled:bg-disabled-fill disabled:shadow-none"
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
