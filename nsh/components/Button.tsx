import { split, type JSX } from "nsh";
import { Button as BaseButton, type ButtonProps as BaseButtonProps } from "nsh/base";
import { Icon } from "../icons";
import { cx, type SemiSize } from "../utils";

export type SemiButtonType = "primary" | "secondary" | "tertiary" | "danger" | "warning";
export type SemiButtonTheme = "solid" | "light" | "outline" | "borderless";

export interface ButtonProps extends BaseButtonProps {
  /** Semi's semantic button type (`danger` is Semi's name for the destructive tone). */
  type?: SemiButtonType;
  /** Semi's fill treatment. */
  theme?: SemiButtonTheme;
  size?: SemiSize;
  /** Marks the action busy and replaces the icon with a spinner. */
  loading?: boolean;
  /** Takes the parent's full width. */
  block?: boolean;
  /** Leading icon, usually this library's `Icon`. */
  icon?: JSX.Element;
  /** Which side of the text the icon sits on. */
  iconPosition?: "left" | "right";
}

const sizes: Record<SemiSize, string> = {
  small: "h-6 px-3 text-sm",
  default: "h-8 px-4 text-sm",
  large: "h-10 px-4 text-sm",
};

const solid: Record<SemiButtonType, string> = {
  primary: "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active focus-visible:ring-primary-light-active",
  secondary: "bg-secondary text-secondary-foreground hover:bg-secondary-hover active:bg-secondary-active focus-visible:ring-primary-light-active",
  tertiary: "bg-tertiary text-tertiary-foreground hover:bg-tertiary-hover active:bg-tertiary-active focus-visible:ring-primary-light-active",
  danger: "bg-destructive text-destructive-foreground hover:bg-destructive-hover active:bg-destructive-active focus-visible:ring-destructive-light-active",
  warning: "bg-warning text-warning-foreground hover:bg-warning-hover active:bg-warning-active focus-visible:ring-warning-light-active",
};

const lightText: Record<SemiButtonType, string> = {
  primary: "text-primary",
  secondary: "text-secondary",
  tertiary: "text-foreground/80",
  danger: "text-destructive",
  warning: "text-warning",
};

const outlineBorder: Partial<Record<SemiButtonType, string>> = {
  danger: "border-destructive",
  warning: "border-warning",
};

function tone(type: SemiButtonType, theme: SemiButtonTheme): string {
  if (theme === "light") {
    return `bg-fill-0 hover:bg-fill-1 active:bg-fill-2 focus-visible:ring-primary-light-active ${lightText[type]}`;
  }
  if (theme === "outline") {
    return `border ${outlineBorder[type] ?? "border-border"} bg-transparent hover:bg-fill-0 active:bg-fill-1 focus-visible:ring-primary-light-active ${lightText[type]}`;
  }
  if (theme === "borderless") {
    return `bg-transparent hover:bg-fill-0 active:bg-fill-1 focus-visible:ring-primary-light-active ${lightText[type]}`;
  }
  return solid[type];
}

/** Semi's button, rebuilt as a styled NSH wrapper over `nsh/base`'s behavior-only Button. */
export function Button(props: ButtonProps) {
  const [own, rest] = split(props, ["type", "theme", "size", "loading", "block", "icon", "iconPosition"]);
  const type = () => own.type ?? "primary";
  const theme = () => own.theme ?? "light";
  return (
    <BaseButton
      {...rest}
      busy={own.loading}
      disabled={props.disabled}
      class={cx(
        "flex-row items-center justify-center gap-2 self-start rounded-(--radius) font-semibold transition-colors duration-150 motion-reduce:transition-none focus-visible:ring-2 active:scale-[0.98] disabled:bg-disabled disabled:text-disabled-foreground disabled:border-border disabled:active:scale-100",
        sizes[own.size ?? "default"],
        tone(type(), theme()),
        own.block && "w-full self-stretch",
        props.class,
      )}
    >
      {own.iconPosition === "right" ? props.children : null}
      {own.loading ? <Icon name="spinner" size={14} tint="currentColor" class="animate-spin" /> : own.icon}
      {own.iconPosition === "right" ? null : props.children}
    </BaseButton>
  );
}
