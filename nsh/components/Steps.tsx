import { split, Text, token, View } from "nsh";
import type { JSX, StyleProp, ViewStyle } from "nsh";
import { Icon } from "../icons";
import { cx } from "../utils";

export type SemiStepStatus = "wait" | "process" | "finish" | "error" | "warning";

export interface StepItem {
  title: string;
  description?: string;
  status?: SemiStepStatus;
}

export interface StepsProps {
  items: StepItem[];
  current?: number;
  /** Status of the current step when the item does not override it. */
  status?: SemiStepStatus;
  direction?: "horizontal" | "vertical";
  size?: "small" | "default";
  class?: string;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  onChange?: (event: { index: number; item: StepItem }) => void;
}

function statusOf(item: StepItem, index: number, current: number, currentStatus?: SemiStepStatus): SemiStepStatus {
  if (item.status) return item.status;
  if (index === current && currentStatus) return currentStatus;
  if (index < current) return "finish";
  if (index === current) return "process";
  return "wait";
}

const titleClasses: Record<SemiStepStatus, string> = {
  wait: "text-muted-foreground",
  process: "font-semibold text-foreground",
  finish: "text-foreground",
  error: "font-semibold text-destructive",
  warning: "font-semibold text-warning",
};

function StepCircle(props: { index: number; status: () => SemiStepStatus; size: "small" | "default" }) {
  const small = props.size === "small";
  const box = small ? "size-6" : "size-8";
  const iconSize = small ? 20 : 24;
  return (
    <View class={cx("items-center justify-center", box)}>
      <If when={props.status() === "finish"}>
        <Icon name="success" size={iconSize} tint={token("primary")} />
      </If>
      <If when={props.status() === "error"}>
        <Icon name="error" size={iconSize} tint={token("destructive")} />
      </If>
      <If when={props.status() === "warning"}>
        <Icon name="warning" size={iconSize} tint={token("warning")} />
      </If>
      <If when={props.status() === "wait" || props.status() === "process"}>
        <View class={cx("items-center justify-center rounded-full", box, props.status() === "process" ? "bg-primary" : "bg-muted")}>
          <Text class={cx(small ? "text-xs" : "text-sm", props.status() === "process" ? "text-primary-foreground" : "text-muted-foreground")}>{props.index + 1}</Text>
        </View>
      </If>
    </View>
  );
}

function StepText(props: { item: StepItem; status: SemiStepStatus; size: "small" | "default"; center?: boolean }) {
  return (
    <View class={cx("gap-0.5", props.center && "items-center")}>
      <Text class={cx(props.size === "small" ? "text-xs" : "text-sm", titleClasses[props.status])}>{props.item.title}</Text>
      {props.item.description ? <Text class="text-xs text-muted-foreground">{props.item.description}</Text> : undefined}
    </View>
  );
}

/** Semi's step progress display, with a data-driven NSH API. */
export function Steps(props: StepsProps) {
  const [own, rest] = split(props, ["items", "current", "status", "direction", "size", "onChange"]);
  const current = () => own.current ?? 0;
  const direction = () => own.direction ?? "horizontal";
  const size = () => own.size ?? "default";
  const control = (item: StepItem, index: number, content: JSX.Element) => {
    const interactive = !!own.onChange;
    return (
      <View
        role={interactive ? "button" : undefined}
        accessibilityLabel={item.title}
        accessibilityState={index === current() ? { current: "step" } : undefined}
        class={cx("rounded-(--radius)", interactive && "hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring")}
        onPress={interactive ? () => {
          if (index !== current()) own.onChange?.({ index, item });
        } : undefined}
      >
        {content}
      </View>
    );
  };
  const horizontal = (item: StepItem, index: number) => {
    const status = () => statusOf(item, index, current(), own.status);
    const last = index === (own.items?.length ?? 0) - 1;
    const done = () => index < current();
    return (
      <View class={cx("flex-row items-start", last ? "flex-none" : "flex-1")}>
        {control(
          item,
          index,
          <View class="flex-row items-start gap-2">
            <StepCircle index={index} status={status} size={size()} />
            <View class="pt-1">
              <StepText item={item} status={status()} size={size()} />
            </View>
          </View>,
        )}
        {!last ? <View class={cx("mx-2 h-px flex-1", done() ? "bg-primary" : "bg-border", size() === "small" ? "mt-3" : "mt-4")} /> : undefined}
      </View>
    );
  };
  const vertical = (item: StepItem, index: number) => {
    const status = () => statusOf(item, index, current(), own.status);
    const last = index === (own.items?.length ?? 0) - 1;
    const done = () => index < current();
    return (
      <View class="flex-row gap-3">
        <View class="items-center">
          <StepCircle index={index} status={status} size={size()} />
          {!last ? <View class={cx("my-1 w-px flex-1", done() ? "bg-primary" : "bg-border")} style={{ minHeight: 24 }} /> : undefined}
        </View>
        <View class="pb-5 pt-1">
          {control(item, index, <StepText item={item} status={status()} size={size()} />)}
        </View>
      </View>
    );
  };
  return (
    <View
      {...rest}
      role="list"
      accessibilityLabel={props.accessibilityLabel ?? "Steps"}
      class={cx(direction() === "horizontal" ? "w-full flex-row items-start" : "flex-col", props.class)}
      style={props.style}
    >
      <Each of={own.items ?? []} key="index">
        {(item, index) => direction() === "horizontal" ? horizontal(item(), index()) : vertical(item(), index())}
      </Each>
    </View>
  );
}
