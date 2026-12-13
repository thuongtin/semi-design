import { split, Text, View, type JSX } from "nsh";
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
  size?: "default" | "small";
  closable?: boolean;
  onClose?: () => void;
  class?: string;
  children?: JSX.Element;
}

/** Semi's compact status tag. */
export function Tag(props: TagProps) {
  return (
    <View
      class={cx(
        "flex-row items-center gap-1 self-start rounded-(--radius) font-medium",
        props.size === "small" ? "px-1.5 py-0.5 text-xs" : "px-2 py-1 text-xs",
        tagTones[props.color ?? "default"],
        props.class,
      )}
    >
      <Text class="text-inherit">{props.children}</Text>
      {props.closable ? (
        <View onPress={props.onClose} role="button" accessibilityLabel="Close" class="rounded-full p-0.5 hover:bg-foreground/10 active:opacity-70">
          <Icon name="close" size={10} />
        </View>
      ) : null}
    </View>
  );
}

export interface BadgeProps {
  count?: number;
  dot?: boolean;
  maxCount?: number;
  class?: string;
  children?: JSX.Element;
}

/** Semi's notification badge, standalone or wrapped around content. */
export function Badge(props: BadgeProps) {
  const label = () => (props.count !== undefined && props.maxCount !== undefined && props.count > props.maxCount ? `${props.maxCount}+` : String(props.count ?? ""));
  const badge = (
    <View class={cx("items-center justify-center rounded-full bg-destructive", props.dot ? "size-2" : "min-w-4 px-1 py-0.5")}>
      {!props.dot && <Text class="text-[10px] font-semibold leading-none text-destructive-foreground">{label()}</Text>}
    </View>
  );
  if (!props.children) return badge;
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
  bordered?: boolean;
  class?: string;
  children?: JSX.Element;
}

/** Semi's elevated content card. */
export function Card(props: CardProps) {
  return (
    <View class={cx("rounded-(--radius-medium) bg-card p-4 text-card-foreground", props.bordered !== false && "border border-border", props.class)}>
      {props.title || props.extra ? (
        <View class="mb-3 flex-row items-center justify-between gap-3">
          <Text class="text-base font-semibold text-card-foreground">{props.title ?? ""}</Text>
          {props.extra}
        </View>
      ) : null}
      {props.children}
    </View>
  );
}

const dividerMargins = {
  horizontal: { small: "my-2", default: "my-4", large: "my-6" },
  vertical: { small: "mx-2", default: "mx-4", large: "mx-6" },
} as const;

export function Divider(props: { vertical?: boolean; margin?: "small" | "default" | "large"; class?: string }) {
  const margin = props.margin ?? "default";
  return (
    <View
      class={cx(
        "shrink-0 bg-border",
        props.vertical ? `w-px self-stretch ${dividerMargins.vertical[margin]}` : `h-px w-full ${dividerMargins.horizontal[margin]}`,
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
  const size = typeof own.size === "number" ? own.size : own.size === "small" ? 24 : own.size === "large" ? 40 : 32;
  return (
    <BaseAvatar
      {...rest}
      class={cx("overflow-hidden rounded-full", props.class)}
      style={[{ width: size, height: size }, props.style]}
      imageClass="rounded-full object-cover transition-opacity"
      fallbackClass="items-center justify-center bg-primary/10 text-xs font-semibold text-primary"
    />
  );
}

export interface ProgressProps extends BaseProgressProps {
  tone?: "primary" | "success" | "warning" | "danger";
}

const progressTones = {
  primary: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-destructive",
} as const;

/** Semi's linear progress bar. */
export function Progress(props: ProgressProps) {
  const [own, rest] = split(props, ["tone"]);
  return (
    <BaseProgress
      {...rest}
      class={cx("w-full", props.class)}
      trackClass="h-1.5 overflow-hidden rounded-full bg-muted"
      indicatorClass={cx("h-full rounded-full transition-all duration-200", progressTones[own.tone ?? "primary"])}
    >
      {props.children}
    </BaseProgress>
  );
}

const bannerTones: Record<Exclude<SemiTone, "default" | "secondary">, { icon: "info" | "success" | "warning" | "error"; classes: string }> = {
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
  const tone = bannerTones[props.type ?? "primary"];
  return (
    <View class={cx("w-full flex-row gap-3 rounded-(--radius-medium) border p-3", tone.classes, props.class)}>
      <Icon name={tone.icon} size={16} />
      <View class="flex-1 gap-1">
        {props.title ? <Text class="text-sm font-semibold text-foreground">{props.title}</Text> : null}
        {props.description ? <Text class="text-sm text-foreground">{props.description}</Text> : null}
        {props.children}
      </View>
      {props.closable ? (
        <View onPress={props.onClose} role="button" accessibilityLabel="Close banner" class="rounded-full p-1 hover:bg-foreground/10 active:opacity-70">
          <Icon name="close" size={12} />
        </View>
      ) : null}
    </View>
  );
}
