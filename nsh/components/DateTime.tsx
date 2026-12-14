import { split, Text, token, View, type JSX } from "nsh";
import {
  Calendar as BaseCalendar,
  DatePicker as BaseDatePicker,
  TimeField as BaseTimeField,
  type CalendarProps as BaseCalendarProps,
  type DatePickerProps as BaseDatePickerProps,
  type TimeFieldProps as BaseTimeFieldProps,
  type CalendarEntry,
  type DatePickerValue,
  type TimeFieldSegmentEntry,
} from "nsh/base";
import { Icon } from "../icons";
import { cx, type SemiSize } from "../utils";

export type { DatePickerValue } from "nsh/base";

const calendarItemClass =
  "min-w-8 h-8 items-center justify-center whitespace-nowrap rounded-(--radius) px-1 text-center text-sm text-foreground transition-colors duration-150 hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:bg-disabled-fill disabled:text-muted-foreground data-outside:invisible data-today:font-semibold data-today:text-primary selected:bg-primary selected:text-primary-foreground selected:hover:bg-primary selected:hover:text-primary-foreground data-range-middle:rounded-none data-range-middle:bg-primary/10 data-range-middle:text-foreground";

const monthsLong = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const monthsShort = monthsLong.map((month) => month.slice(0, 3));
const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function itemText(item: CalendarEntry): string {
  switch (item.kind) {
    case "monthToggle":
      return monthsLong[item.value - 1] ?? String(item.value);
    case "yearToggle":
    case "year":
      return String(item.year || item.value);
    case "weekday":
      return weekdays[item.value] ?? String(item.value);
    case "month":
      return monthsShort[item.value - 1] ?? String(item.value);
    default:
      return String(item.value);
  }
}

function renderCalendarItem(item: CalendarEntry): JSX.Element {
  if (item.kind === "previous") return <Icon name="chevron-left" size={14} tint={token("muted-foreground")} />;
  if (item.kind === "next") return <Icon name="chevron-right" size={14} tint={token("muted-foreground")} />;
  return <Text class={item.kind === "weekday" ? "text-xs font-medium text-muted-foreground" : "text-inherit"}>{itemText(item)}</Text>;
}

export interface CalendarProps extends BaseCalendarProps {}

/** Semi's calendar look over the native calendar behavior. */
export function Calendar(props: CalendarProps) {
  return (
    <BaseCalendar
      {...props}
      class={cx("self-start rounded-(--radius-medium) border border-border bg-card p-3 text-card-foreground", props.class)}
      headerClass="mb-1 flex-row items-center justify-between text-sm font-medium text-foreground"
      bodyClass="gap-4"
      monthClass="gap-1"
      rowClass="gap-1"
      itemClass={calendarItemClass}
      renderItem={props.renderItem ?? renderCalendarItem}
      previousAccessibilityLabel={props.previousAccessibilityLabel ?? "Previous month"}
      nextAccessibilityLabel={props.nextAccessibilityLabel ?? "Next month"}
    />
  );
}

export interface DatePickerProps extends BaseDatePickerProps {
  /** Text shown while no date or range is chosen. */
  placeholder?: string;
  size?: SemiSize;
  invalid?: boolean;
}

const triggerSizes: Record<SemiSize, string> = {
  small: "min-h-6 px-2 text-sm",
  default: "min-h-8 px-3 text-sm",
  large: "min-h-10 px-3 text-base",
};

function valueText(value: DatePickerValue): string | null {
  if (Array.isArray(value)) {
    const [start, end] = value;
    if (start && end) return `${start} ~ ${end}`;
    if (start) return `${start} ~ `;
    if (end) return ` ~ ${end}`;
    return null;
  }
  return value?.replace("T", " ") ?? null;
}


export interface TimeFieldProps extends BaseTimeFieldProps {
  size?: SemiSize;
  invalid?: boolean;
}

function renderTimeSegment(segment: TimeFieldSegmentEntry): JSX.Element {
  return <Text class="text-inherit">{segment.label}</Text>;
}

/** Semi's filled time input over `nsh/base`'s segmented time behavior. */
export function TimeField(props: TimeFieldProps) {
  const [own, rest] = split(props, ["size", "invalid"]);
  return (
    <View class="relative self-start">
      <BaseTimeField
        {...rest}
        class={cx(
          "w-28 flex-row items-center self-start rounded-(--radius) border pr-7 transition-colors duration-150 motion-reduce:transition-none disabled:opacity-50",
          triggerSizes[own.size ?? "default"],
          own.invalid
            ? "border-destructive-light-default bg-destructive-light-default hover:border-destructive-light-hover hover:bg-destructive-light-hover focus-within:border-destructive focus-within:bg-destructive-light-default"
            : "border-transparent bg-muted hover:bg-accent focus-within:border-primary focus-within:bg-muted",
          props.class,
        )}
        segmentClass="rounded px-0.5 text-foreground focus:bg-accent"
        separatorClass="text-muted-foreground"
        renderSegment={props.renderSegment ?? renderTimeSegment}
      />
      <View class="absolute bottom-0 right-2 top-0 justify-center" style={{ pointerEvents: "none" }}>
        <Icon name="clock" size={14} tint={token("muted-foreground")} />
      </View>
    </View>
  );
}

/** Semi's date picker field over `nsh/base`'s calendar popup/sheet. */
export function DatePicker(props: DatePickerProps) {
  const [own, rest] = split(props, ["placeholder", "size", "invalid"]);
  const text = () => valueText(props.value ?? props.defaultValue ?? null);
  const label = () => text() ?? own.placeholder ?? (props.range ? "Start date ~ End date" : "Select date");
  return (
    <BaseDatePicker
      {...rest}
      class={cx("relative self-start", props.class)}
      popupClass="rounded-(--radius-medium) border border-border bg-popover p-2 text-popover-foreground shadow-lg"
      popupStartingClass="opacity-0 scale-95"
      popupEndingClass="opacity-0 scale-95"
      contentClass="gap-3"
      presetsClass="w-28 gap-1 border-r border-border pr-2"
      presetClass="rounded-(--radius) px-2 py-1.5 text-left text-sm text-popover-foreground transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
      presetDescriptionClass="text-xs text-muted-foreground"
      calendarClass="gap-2"
      headerClass="mb-1 flex-row items-center justify-between text-sm font-medium text-foreground"
      bodyClass="gap-4"
      monthClass="gap-1"
      rowClass="gap-1"
      itemClass={calendarItemClass}
      renderItem={props.renderItem ?? renderCalendarItem}
      previousAccessibilityLabel={props.previousAccessibilityLabel ?? "Previous month"}
      nextAccessibilityLabel={props.nextAccessibilityLabel ?? "Next month"}
      timeClass="mt-2 flex-row items-center justify-between border-t border-border pt-2"
      timeFieldClass="flex-row items-center rounded-(--radius) border border-transparent bg-muted px-2 py-1"
      segmentClass="rounded px-1 text-sm text-foreground focus:bg-accent"
      separatorClass="text-sm text-muted-foreground"
      clearButtonClass={cx("absolute top-1/2 -translate-y-1/2 rounded-full p-1 hover:bg-muted", text() ? "right-2" : "right-8")}
      clearButton={props.clearButton ?? <Icon name="close" size={12} tint={token("muted-foreground")} />}
      clearButtonAccessibilityLabel={props.clearButtonAccessibilityLabel ?? "Clear date"}
      trigger={
        props.trigger ?? (
          <View
            class={cx(
              "group w-56 flex-row items-center justify-between gap-2 rounded-(--radius) border transition-colors duration-150 motion-reduce:transition-none",
              triggerSizes[own.size ?? "default"],
              own.invalid
                ? "border-destructive-light-default bg-destructive-light-default hover:border-destructive-light-hover hover:bg-destructive-light-hover aria-expanded:border-destructive"
                : "border-transparent bg-muted hover:bg-accent aria-expanded:border-primary",
            )}
          >
            <Text class={text() ? "text-foreground" : "text-muted-foreground"}>{label()}</Text>
            {text() ? null : <Icon name="calendar" size={14} tint={token("muted-foreground")} />}
          </View>
        )
      }
    />
  );
}
