import { split, type JSX } from "nsh";
import { Button as BaseButton, type ButtonProps as BaseButtonProps } from "nsh/base";
import { Icon } from "../icons";
import { cx, type SemiSize } from "../utils";

export type SemiButtonType = "primary" | "secondary" | "danger" | "warning" | "default";
export type SemiButtonTheme = "solid" | "light" | "outline" | "borderless";

export interface ButtonProps extends BaseButtonProps {
  /** Semi's semantic button type (`danger` is Semi's name for the destructive tone). */
  type?: SemiButtonType;
  /** Semi's fill treatment. */
  theme?: SemiButtonTheme;
  size?: SemiSize;
  /** Marks the action busy and refuses further presses. */
  loading?: boolean;
  /** Takes the parent's full width. */
  block?: boolean;
  /** Leading icon, usually this library's `Icon`. */
  icon?: JSX.Element;
}

const sizes: Record<SemiSize, string> = {
  small: "h-6 px-2 text-xs",
  default: "h-8 px-3 text-sm",
  large: "h-10 px-4 text-sm",
};

const solid: Record<SemiButtonType, string> = {
  primary: "border-primary bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/80",
  secondary: "border-secondary bg-secondary text-secondary-foreground hover:bg-secondary/90 active:bg-secondary/80",
  danger: "border-destructive bg-destructive text-destructive-foreground hover:bg-destructive/90 active:bg-destructive/80",
  warning: "border-warning bg-warning text-warning-foreground hover:bg-warning/90 active:bg-warning/80",
  default: "border-border bg-muted text-foreground hover:bg-accent active:bg-accent/80",
};

const light: Record<SemiButtonType, string> = {
  primary: "border-transparent bg-primary/10 text-primary hover:bg-primary/15 active:bg-primary/20",
  secondary: "border-transparent bg-secondary/10 text-secondary hover:bg-secondary/15 active:bg-secondary/20",
  danger: "border-transparent bg-destructive/10 text-destructive hover:bg-destructive/15 active:bg-destructive/20",
  warning: "border-transparent bg-warning/10 text-warning hover:bg-warning/15 active:bg-warning/20",
  default: "border-transparent bg-muted text-foreground hover:bg-accent active:bg-accent/80",
};

const outline: Record<SemiButtonType, string> = {
  primary: "border-primary bg-transparent text-primary hover:bg-primary/10 active:bg-primary/15",
  secondary: "border-secondary bg-transparent text-secondary hover:bg-secondary/10 active:bg-secondary/15",
  danger: "border-destructive bg-transparent text-destructive hover:bg-destructive/10 active:bg-destructive/15",
  warning: "border-warning bg-transparent text-warning hover:bg-warning/10 active:bg-warning/15",
  default: "border-border bg-transparent text-foreground hover:bg-muted active:bg-accent",
};

const borderless: Record<SemiButtonType, string> = {
  primary: "border-transparent bg-transparent text-primary hover:bg-primary/10 active:bg-primary/15",
  secondary: "border-transparent bg-transparent text-secondary hover:bg-secondary/10 active:bg-secondary/15",
  danger: "border-transparent bg-transparent text-destructive hover:bg-destructive/10 active:bg-destructive/15",
  warning: "border-transparent bg-transparent text-warning hover:bg-warning/10 active:bg-warning/15",
  default: "border-transparent bg-transparent text-foreground hover:bg-muted active:bg-accent",
};

function tone(type: SemiButtonType, theme: SemiButtonTheme): string {
  if (theme === "light") return light[type];
  if (theme === "outline") return outline[type];
  if (theme === "borderless") return borderless[type];
  return solid[type];
}

/** Semi's button, rebuilt as a styled NSH wrapper over `nsh/base`'s behavior-only Button. */
export function Button(props: ButtonProps) {
  const [own, rest] = split(props, ["type", "theme", "size", "loading", "block", "icon"]);
  const type = () => own.type ?? "primary";
  const theme = () => own.theme ?? "solid";
  return (
    <BaseButton
      {...rest}
      busy={own.loading}
      disabled={props.disabled || own.loading}
      class={cx(
        "flex-row items-center justify-center gap-2 self-start rounded-(--radius) border font-medium transition-colors duration-150 motion-reduce:transition-none active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100",
        sizes[own.size ?? "default"],
        tone(type(), theme()),
        own.block && "w-full self-stretch",
        props.class,
      )}
    >
      {own.loading ? <Icon name="spinner" size={14} tint="currentColor" class="animate-spin" /> : own.icon}
      {props.children}
    </BaseButton>
  );
}
