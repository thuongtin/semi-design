import { effect, signal, split, token } from "nsh";
import {
  Combobox as BaseCombobox,
  type ComboboxProps as BaseComboboxProps,
  type OpenChangeReason,
  type SelectItem,
} from "nsh/base";
import { Icon } from "../icons";
import { cx, type SemiSize } from "../utils";

export interface AutoCompleteProps extends Omit<BaseComboboxProps, "items" | "value" | "defaultValue" | "multiple" | "onChange"> {
  /** Semi's string suggestions, or native `SelectItem`s. */
  data?: (string | SelectItem)[];
  /** Semi's single string value. */
  value?: string | null;
  defaultValue?: string | null;
  size?: SemiSize;
  invalid?: boolean;
  onChange?: (event: { value: string | null }) => void;
}

const sizes: Record<SemiSize, string> = {
  small: "min-h-6 text-sm",
  default: "min-h-8 text-sm",
  large: "min-h-10 text-base",
};

function itemOf(item: string | SelectItem): SelectItem {
  return typeof item === "string" ? { value: item, title: item } : item;
}

const FREE_TEXT = "\u001fsemi-autocomplete-free-text";

/** Semi's filtering text input with suggestions, over `nsh/base`'s combobox behavior. */
export function AutoComplete(props: AutoCompleteProps) {
  const [own, rest] = split(props, ["data", "size", "invalid", "value", "defaultValue", "onChange"]);
  const inner = signal(props.defaultValue ?? "");
  const query = signal("");
  const opened = signal(false);
  const controlled = props.value !== undefined;
  effect(() => {
    if (props.open === undefined) return;
    opened.set(props.open === true);
    if (!props.open) query.set("");
  });
  const items = () => {
    const mapped = (own.data ?? []).map(itemOf);
    const current = text();
    const displayItem = current && (!opened() || !query());
    return displayItem && !mapped.some((item) => item.value === current)
      ? [...mapped, { value: FREE_TEXT, title: current }]
      : mapped;
  };
  const text = () => (controlled ? props.value ?? "" : inner());
  const value = () => {
    const current = text();
    if (items().some((item) => item.value === current)) return [current];
    return current ? [FREE_TEXT] : [];
  };
  const changed = (event: { value: string[] }) => {
    const chosen = event.value[0] ?? null;
    const next = chosen === FREE_TEXT ? text() || null : chosen;
    if (next === null) query.set("");
    if (!controlled) inner.set(next ?? "");
    props.onChange?.({ value: next });
  };
  const openChanged = (event: { open: boolean; reason: OpenChangeReason }) => {
    opened.set(event.open);
    if (!event.open) query.set("");
    props.onOpenChange?.(event);
  };
  const queryChanged = (event: { query: string }) => {
    query.set(event.query);
    if (!controlled) inner.set(event.query);
    props.onChange?.({ value: event.query || null });
    props.onQueryChange?.(event);
  };
  return (
    <BaseCombobox
      {...rest}
      items={items()}
      value={value()}
      onChange={changed}
      query={query()}
      onQueryChange={queryChanged}
      onOpenChange={openChanged}
      class={cx(
        "w-full flex-row items-center self-start rounded-(--radius) border transition-colors duration-150 motion-reduce:transition-none disabled:opacity-50",
        sizes[own.size ?? "default"],
        own.invalid
          ? "border-destructive-light-default bg-destructive-light-default hover:border-destructive-light-hover hover:bg-destructive-light-hover focus-within:border-destructive focus-within:bg-destructive-light-default"
          : "border-transparent bg-muted hover:bg-accent focus-within:border-primary focus-within:bg-muted",
        props.class,
      )}
      accessibilityState={{ ...props.accessibilityState, invalid: own.invalid ? true : props.accessibilityState?.invalid }}
      inputClass="flex-1 border-0 bg-transparent px-3 py-1 text-foreground"
      inputStyle={[{ placeholderColor: token("muted-foreground") }, props.inputStyle]}
      popupClass="rounded-(--radius-medium) border border-border bg-popover p-1 text-popover-foreground shadow-lg"
      popupStartingClass="opacity-0 scale-95"
      popupEndingClass="opacity-0 scale-95"
      listClass="gap-0.5"
      itemClass="rounded-(--radius) px-2 py-1.5 text-sm text-popover-foreground transition-colors focus:bg-muted selected:font-semibold disabled:opacity-50"
      groupClass="px-2 py-1 text-xs font-medium text-muted-foreground"
      clearButtonClass="rounded-full p-1 hover:bg-muted"
      clearButton={props.clearButton ?? <Icon name="close" size={12} tint={token("muted-foreground")} />}
      clearButtonAccessibilityLabel={props.clearButtonAccessibilityLabel ?? "Clear input"}
      triggerButton={props.triggerButton}
    />
  );
}
