import {
  Popover as BasePopover,
  Tooltip as BaseTooltip,
  type PopoverProps as BasePopoverProps,
  type TooltipProps as BaseTooltipProps,
} from "nsh/base";
import { cx } from "../utils";

/** Semi's dark, compact tooltip. Assign it to an element's `tooltip` prop. */
export function Tooltip(props: BaseTooltipProps) {
  return (
    <BaseTooltip
      {...props}
      class={cx("rounded-(--radius) bg-foreground px-2 py-1 text-xs text-background shadow-lg", props.class)}
      startingClass="opacity-0 scale-95"
      endingClass="opacity-0 scale-95"
    >
      {props.children}
    </BaseTooltip>
  );
}

/** Semi's popover surface. */
export function Popover(props: BasePopoverProps) {
  return (
    <BasePopover
      {...props}
      popupClass={cx("rounded-(--radius-medium) border border-border bg-popover p-3 text-popover-foreground shadow-lg", props.popupClass)}
      popupStartingClass="opacity-0 scale-95"
      popupEndingClass="opacity-0 scale-95"
    >
      {props.children}
    </BasePopover>
  );
}
