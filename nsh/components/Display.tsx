import { signal, split, Text, View, type JSX } from "nsh";
import {
  Avatar as BaseAvatar,
  Progress as BaseProgress,
  type AvatarProps as BaseAvatarProps,
  type ProgressProps as BaseProgressProps,
} from "nsh/base";
import { Icon } from "../icons";
import { cx, type SemiSize, type SemiTone } from "../utils";

const tagTones: Record<SemiTone, string> = {
  primary: "bg-primary/10 text-primary",
  secondary: "bg-secondary/10 text-secondary",
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  danger: "bg-destructive/10 text-destructive",
  default: "bg-muted text-muted-foreground",
};

export interface TagProps {
  color?: SemiTone;
  size?: "default" | "small" | "large";
  closable?: boolean;
  visible?: boolean;
  onClose?: () => void;
  class?: string;
  children?: JSX.Element;
}

/** Semi's compact status tag. */
export function Tag(props: TagProps) {
  const dismissed = signal(false);
  const close = () => {
    props.onClose?.();
    if (props.visible === undefined) dismissed.set(true);
  };
  return (
    <If when={props.visible ?? !dismissed()}>
      <View
        class={cx(
          "flex-row items-center gap-1 self-start rounded-(--radius) font-medium",
          props.size === "large" ? "h-6 px-2 text-sm" : props.size === "small" ? "h-5 px-2 text-xs" : "h-5 px-2 text-xs",
          tagTones[props.color ?? "default"],
          props.class,
        )}
      >
        <Text class="text-inherit">{props.children}</Text>
        {props.closable ? (
          <View onPress={close} role="button" accessibilityLabel="Close" class="rounded-full p-0.5 transition-colors hover:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-ring active:opacity-70">
            <Icon name="close" size={10} />
          </View>
        ) : null}
      </View>
    </If>
  );
}

export interface BadgeProps {
  count?: number;
  dot?: boolean;
  type?: "primary" | "secondary" | "tertiary" | "success" | "warning" | "danger";
  maxCount?: number;
  overflowCount?: number;
  class?: string;
  children?: JSX.Element;
}

/** Semi's notification badge, standalone or wrapped around content. */
const badgeTypes = {
  primary: "bg-primary text-primary-foreground",
  secondary: "bg-secondary text-secondary-foreground",
  tertiary: "bg-muted text-muted-foreground",
  success: "bg-success text-success-foreground",
  warning: "bg-warning text-warning-foreground",
  danger: "bg-destructive text-destructive-foreground",
} as const;

export function Badge(props: BadgeProps) {
  const overflow = () => props.overflowCount ?? props.maxCount;
  const label = () => (props.count !== undefined && overflow() !== undefined && props.count > overflow()! ? `${overflow()}+` : String(props.count ?? ""));
  const tone = badgeTypes[props.type ?? "primary"];
  const badge = (
    <View class={cx("items-center justify-center rounded-full", tone, props.dot ? "size-2" : "min-w-4 px-1 py-0.5")}>
      {!props.dot && <Text class="text-[10px] font-semibold leading-none text-inherit">{label()}</Text>}
    </View>
  );
  if (!props.dot && props.count === undefined) return props.children ?? null;
  if (!props.children) return <View class={props.class}>{badge}</View>;
  return (
    <View class={cx("relative self-start", props.class)}>
      {props.children}
      <View class="absolute -right-1 -top-1">{badge}</View>
    </View>
  );
}

export interface CardProps {
  title?: string;
  extra?: JSX.Element;
  headerExtraContent?: JSX.Element;
  headerLine?: boolean;
  bordered?: boolean;
  class?: string;
  children?: JSX.Element;
}

/** Semi's elevated content card. */
export function Card(props: CardProps) {
  const extra = props.headerExtraContent ?? props.extra;
  return (
    <View class={cx("overflow-hidden rounded-(--radius-medium) bg-card text-card-foreground", props.bordered !== false && "border border-border", props.class)}>
      {props.title || extra ? (
        <View class={cx("flex-row items-center justify-between gap-3 px-4 py-3", props.headerLine !== false && "border-b border-border")}>
          <Text class="min-w-0 flex-1 truncate text-base font-semibold text-card-foreground">{props.title ?? ""}</Text>
          <View class="shrink-0">{extra}</View>
        </View>
      ) : null}
      <View class="p-4">{props.children}</View>
    </View>
  );
}

const dividerMargins = {
  horizontal: { small: "my-2", default: "my-4", large: "my-6" },
  vertical: { small: "mx-2", default: "mx-4", large: "mx-6" },
} as const;

export function Divider(props: { vertical?: boolean; layout?: "horizontal" | "vertical"; margin?: "small" | "default" | "large"; class?: string }) {
  const margin = props.margin ?? "default";
  const vertical = props.layout ? props.layout === "vertical" : props.vertical;
  return (
    <View
      class={cx(
        "shrink-0 bg-border",
        vertical ? `w-px self-stretch ${dividerMargins.vertical[margin]}` : `h-px w-full ${dividerMargins.horizontal[margin]}`,
        props.class,
      )}
    />
  );
}

export interface AvatarProps extends BaseAvatarProps {
  size?: SemiSize | number;
}

/** Semi's circular avatar, preserving native image loading and fallback behavior. */
export function Avatar(props: AvatarProps) {
  const [own, rest] = split(props, ["size"]);
  const size = typeof own.size === "number" ? own.size : own.size === "small" ? 32 : own.size === "large" ? 72 : own.size === "default" ? 40 : 48;
  return (
    <BaseAvatar
      {...rest}
      class={cx("overflow-hidden rounded-full", props.class)}
      style={[{ width: size, height: size }, props.style]}
      imageClass="rounded-full object-cover transition-opacity"
      fallbackClass="items-center justify-center bg-muted text-xs font-semibold text-muted-foreground"
    />
  );
}

export interface ProgressProps extends BaseProgressProps {
  tone?: "primary" | "success" | "warning" | "danger";
  size?: "default" | "large";
}

const progressTones = {
  primary: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-destructive",
} as const;

/** Semi's linear progress bar. */
export function Progress(props: ProgressProps) {
  const [own, rest] = split(props, ["tone", "size"]);
  return (
    <BaseProgress
      {...rest}
      class={cx("w-full", props.class)}
      trackClass={cx("overflow-hidden rounded-full bg-muted", own.size === "large" ? "h-1.5" : "h-1")}
      indicatorClass={cx("h-full rounded-full transition-all duration-200", progressTones[own.tone ?? "success"])}
    >
      {props.children}
    </BaseProgress>
  );
}

const bannerTones: Record<"info" | "primary" | "success" | "warning" | "danger", { icon: "info" | "success" | "warning" | "error"; classes: string }> = {
  info: { icon: "info", classes: "border-info/20 bg-info/10 text-info" },
  primary: { icon: "info", classes: "border-primary/20 bg-primary/10 text-primary" },
  success: { icon: "success", classes: "border-success/20 bg-success/10 text-success" },
  warning: { icon: "warning", classes: "border-warning/20 bg-warning/10 text-warning" },
  danger: { icon: "error", classes: "border-destructive/20 bg-destructive/10 text-destructive" },
};

export interface BannerProps {
  type?: keyof typeof bannerTones;
  title?: string;
  description?: string;
  closable?: boolean;
  onClose?: () => void;
  class?: string;
  children?: JSX.Element;
}

/** Semi's inline banner for persistent feedback. */
export function Banner(props: BannerProps) {
  const dismissed = signal(false);
  const tone = bannerTones[props.type ?? "info"];
  const close = () => {
    props.onClose?.();
    dismissed.set(true);
  };
  return (
    <If when={!dismissed()}>
    <View role="alert" class={cx("w-full flex-row gap-3 rounded-(--radius-medium) border p-3", tone.classes, props.class)}>
      <Icon name={tone.icon} size={16} />
      <View class="flex-1 gap-1">
        {props.title ? <Text class="text-sm font-semibold text-foreground">{props.title}</Text> : null}
        {props.description ? <Text class="text-sm text-foreground">{props.description}</Text> : null}
        {props.children}
      </View>
      {props.closable ? (
        <View onPress={close} role="button" accessibilityLabel="Close banner" class="rounded-full p-1 transition-colors hover:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-ring active:opacity-70">
          <Icon name="close" size={12} />
        </View>
      ) : null}
    </View>
    </If>
  );
}
