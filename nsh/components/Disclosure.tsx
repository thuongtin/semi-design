import { Text, token } from "nsh";
import {
  Accordion as BaseAccordion,
  AccordionHeader as BaseAccordionHeader,
  AccordionItem as BaseAccordionItem,
  AccordionPanel as BaseAccordionPanel,
  AccordionTrigger as BaseAccordionTrigger,
  type AccordionHeaderProps,
  type AccordionItemProps,
  type AccordionPanelProps,
  type AccordionProps,
  type AccordionTriggerProps,
} from "nsh/base";
import { Icon } from "../icons";
import { cx } from "../utils";

/** Semi's collapse container (`Accordion` in NSH's vocabulary). */
export function Collapse(props: AccordionProps) {
  return <BaseAccordion {...props} class={cx("w-full", props.class)}>{props.children}</BaseAccordion>;
}

export function CollapseItem(props: AccordionItemProps) {
  return <BaseAccordionItem {...props} class={cx("border-b border-border", props.class)}>{props.children}</BaseAccordionItem>;
}

export function CollapseHeader(props: AccordionHeaderProps) {
  return <BaseAccordionHeader {...props} class={props.class}>{props.children}</BaseAccordionHeader>;
}

/** A collapse trigger with Semi's down-facing chevron that turns up while open. */
export function CollapseTrigger(props: AccordionTriggerProps) {
  return (
    <BaseAccordionTrigger
      {...props}
      class={cx("group w-full flex-row items-center justify-between gap-3 rounded-(--radius) px-2 py-3 text-sm font-medium text-foreground transition-colors hover:bg-muted active:bg-accent disabled:hover:bg-transparent disabled:opacity-50", props.class)}
    >
      {typeof props.children === "string" ? <Text class="text-inherit">{props.children}</Text> : props.children}
      <Icon name="chevron-down" size={14} tint={token("muted-foreground")} class="transition-transform duration-150 group-aria-expanded:rotate-180" />
    </BaseAccordionTrigger>
  );
}

export function CollapsePanel(props: AccordionPanelProps) {
  return (
    <BaseAccordionPanel {...props} reveal={props.reveal ?? true} class={cx("pb-3 text-sm text-muted-foreground", props.class)}>
      {typeof props.children === "string" ? <Text class="text-inherit">{props.children}</Text> : props.children}
    </BaseAccordionPanel>
  );
}
