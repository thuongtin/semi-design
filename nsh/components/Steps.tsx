import { split, Text, View } from "nsh";
import type { JSX, StyleProp, ViewStyle } from "nsh";
import { Icon } from "../icons";
import { cx } from "../utils";

export type SemiStepStatus = "wait" | "process" | "finish" | "error";

export interface StepItem {
  title: string;
  description?: string;
  status?: SemiStepStatus;
}

export interface StepsProps {
  items: StepItem[];
  current?: number;
  direction?: "horizontal" | "vertical";
  size?: "small" | "default";
  class?: string;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  onChange?: (event: { index: number; item: StepItem }) => void;
}

function statusOf(item: StepItem, index: number, current: number): SemiStepStatus {
  if (item.status) return item.status;
  if (index < current) return "finish";
  if (index === current) return "process";
  return "wait";
}

const circleClasses: Record<SemiStepStatus, string> = {
  wait: "border border-input bg-muted text-muted-foreground",
  process: "border border-primary bg-primary text-primary-foreground",
  finish: "border border-success bg-success text-primary-foreground",
  error: "border border-destructive bg-destructive text-primary-foreground",
};

const titleClasses: Record<SemiStepStatus, string> = {
  wait: "text-muted-foreground",
  process: "font-medium text-foreground",
  finish: "text-foreground",
  error: "font-medium text-destructive",
};

function StepCircle(props: { index: number; status: SemiStepStatus; size: "small" | "default" }) {
  const small = props.size === "small";
  return (
    <View class={cx("items-center justify-center rounded-full", small ? "size-6" : "size-8", circleClasses[props.status])}>
      {props.status === "finish" ? (
        <Icon name="check" size={small ? 11 : 13} tint="currentColor" />
      ) : props.status === "error" ? (
        <Icon name="close" size={small ? 11 : 13} tint="currentColor" />
      ) : (
        <Text class={small ? "text-xs" : "text-sm"}>{props.index + 1}</Text>
      )}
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
  const [own, rest] = split(props, ["items", "current", "direction", "size", "onChange"]);
  const current = () => own.current ?? 0;
  const direction = () => own.direction ?? "horizontal";
  const size = () => own.size ?? "default";
  const control = (item: StepItem, index: number, status: () => SemiStepStatus, content: JSX.Element) => {
    if (!own.onChange) return content;
    return (
      <View
        role="button"
        accessibilityLabel={item.title}
        accessibilityState={{ current: status() === "process" ? "step" : undefined }}
        class="rounded-(--radius) focus-visible:ring-2 focus-visible:ring-ring"
        onPress={() => own.onChange?.({ index, item })}
      >
        {content}
      </View>
    );
  };
  const horizontal = (item: StepItem, index: number) => {
    const status = () => statusOf(item, index, current());
    const last = index === (own.items?.length ?? 0) - 1;
    return (
      <View class="flex-1 flex-row items-start">
        {control(
          item,
          index,
          status,
          <View class="items-center gap-2">
            <StepCircle index={index} status={status()} size={size()} />
            <StepText item={item} status={status()} size={size()} center />
          </View>,
        )}
        {!last ? <View class={cx("mx-2 h-px flex-1 bg-border", size() === "small" ? "mt-3" : "mt-4")} /> : undefined}
      </View>
    );
  };
  const vertical = (item: StepItem, index: number) => {
    const status = () => statusOf(item, index, current());
    const last = index === (own.items?.length ?? 0) - 1;
    return (
      control(
        item,
        index,
        status,
        <View class="flex-row gap-3">
          <View class="items-center">
            <StepCircle index={index} status={status()} size={size()} />
            {!last ? <View class="my-1 w-px flex-1 bg-border" style={{ minHeight: 24 }} /> : undefined}
          </View>
          <View class="pb-5 pt-1">
            <StepText item={item} status={status()} size={size()} />
          </View>
        </View>,
      )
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
