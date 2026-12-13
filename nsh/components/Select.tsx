import { signal, split, Text, token, View } from "nsh";
import {
  Select as BaseSelect,
  type SelectItem,
  type SelectProps as BaseSelectProps,
} from "nsh/base";
import { Icon } from "../icons";
import { cx, type SemiSize } from "../utils";

export interface SelectProps extends Omit<BaseSelectProps, "trigger"> {
  /** Semi's `optionList`; `items` remains accepted as the NSH-native spelling. */
  optionList?: SelectItem[];
  size?: SemiSize;
  invalid?: boolean;
}

const triggerSizes: Record<SemiSize, string> = {
  small: "min-h-6 px-2 text-xs",
  default: "min-h-8 px-3 text-sm",
  large: "min-h-10 px-3 text-sm",
};

/** Semi's single-select field over `nsh/base`'s native Select popup/sheet. */
export function Select(props: SelectProps) {
  const [own, rest] = split(props, ["optionList", "size", "invalid"]);
  const inner = signal(props.value ?? props.defaultValue ?? null);
  const controlled = props.value !== undefined;
  const items = () => own.optionList ?? props.items ?? [];
  const value = () => (controlled ? props.value ?? null : inner());
  const label = () => {
    const current = value();
    return items().find((item) => item.value === current)?.title ?? props.placeholder ?? "Select";
  };
  const changed = (event: { value: string | null }) => {
    if (!controlled) inner.set(event.value);
    props.onChange?.(event);
  };
  return (
    <BaseSelect
      {...rest}
      items={items()}
      value={value()}
      onChange={changed}
      class={cx("relative", props.class)}
      popupClass="rounded-(--radius-medium) border border-border bg-popover p-1 text-popover-foreground shadow-lg"
      popupStartingClass="opacity-0 scale-95"
      popupEndingClass="opacity-0 scale-95"
      listClass="gap-0.5"
      itemClass="rounded-(--radius) px-2 py-1.5 text-sm text-popover-foreground transition-colors focus:bg-accent selected:bg-primary/10 selected:text-primary disabled:opacity-50"
      groupClass="px-2 py-1 text-xs font-medium text-muted-foreground"
      searchClass="mb-1 h-8 rounded-(--radius) border border-input bg-muted px-2 text-sm text-foreground focus:border-primary"
      clearButtonClass="absolute right-8 top-1/2 -translate-y-1/2 rounded-full p-1 hover:bg-muted"
      clearButton={props.clearButton ?? <Icon name="close" size={12} tint={token("muted-foreground")} />}
      clearButtonAccessibilityLabel={props.clearButtonAccessibilityLabel ?? "Clear selection"}
      trigger={
        <View
          class={cx(
            "w-full flex-row items-center justify-between gap-2 rounded-(--radius) border bg-muted transition-colors duration-150 motion-reduce:transition-none",
            triggerSizes[own.size ?? "default"],
            own.invalid ? "border-destructive" : "border-input hover:border-primary aria-expanded:border-primary",
          )}
        >
          <Text class={value() ? "text-foreground" : "text-muted-foreground"}>{label()}</Text>
          <Icon name="chevron-down" size={14} tint={token("muted-foreground")} />
        </View>
      }
    />
  );
}
