import { split, Text } from "nsh";
import type { JSX, StyleProp, TextStyle } from "nsh";
import { cx } from "../utils";

export type SemiTypographyType = "primary" | "secondary" | "tertiary" | "quaternary" | "success" | "warning" | "danger";
export type SemiTypographySize = "small" | "normal";
export type SemiTypographyWeight = "light" | "regular" | "medium" | "semibold" | "bold" | number;

export interface TypographyTextProps {
  type?: SemiTypographyType;
  size?: SemiTypographySize;
  weight?: SemiTypographyWeight;
  strong?: boolean;
  disabled?: boolean;
  underline?: boolean;
  delete?: boolean;
  mark?: boolean;
  code?: boolean;
  class?: string;
  style?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
  children?: JSX.Element;
}

const toneClasses: Record<SemiTypographyType, string> = {
  primary: "text-foreground",
  secondary: "text-muted-foreground",
  tertiary: "text-muted-foreground/80",
  quaternary: "text-muted-foreground/60",
  success: "text-success",
  warning: "text-warning",
  danger: "text-destructive",
};

const weightClasses: Record<string, string> = {
  light: "font-light",
  regular: "font-normal",
  medium: "font-medium",
  semibold: "font-semibold",
  bold: "font-bold",
};

function weightClass(weight: SemiTypographyWeight | undefined, strong: boolean | undefined): string | undefined {
  if (typeof weight === "number") {
    if (weight >= 700) return "font-bold";
    if (weight >= 600) return "font-semibold";
    if (weight >= 500) return "font-medium";
    if (weight <= 300) return "font-light";
    return "font-normal";
  }
  return weightClasses[weight ?? ""] ?? (strong ? "font-semibold" : undefined);
}

function typographyClass(props: TypographyTextProps, defaults: { size: string; tone?: string }): string {
  return cx(
    "self-start",
    defaults.size,
    toneClasses[props.type ?? "primary"] ?? defaults.tone,
    weightClass(props.weight, props.strong),
    props.underline && "underline",
    props.delete && "line-through",
    props.mark && "rounded-sm bg-warning/20 px-0.5",
    props.code && "rounded-(--radius) bg-muted px-1 py-0.5 font-mono text-xs",
    props.disabled && "opacity-50",
    props.class,
  );
}

/** Semi's inline text typography. */
export function TypographyText(props: TypographyTextProps) {
  const [own] = split(props, ["type", "size", "weight", "strong", "disabled", "underline", "delete", "mark", "code"]);
  return (
    <Text
      accessibilityLabel={props.accessibilityLabel}
      class={typographyClass(own, { size: own.size === "small" ? "text-xs" : "text-sm" })}
      style={props.style}
    >
      {props.children}
    </Text>
  );
}

export interface TypographyTitleProps extends Omit<TypographyTextProps, "size"> {
  heading?: 1 | 2 | 3 | 4 | 5 | 6;
}

const headingSizes = {
  1: "text-3xl",
  2: "text-2xl",
  3: "text-xl",
  4: "text-lg",
  5: "text-base",
  6: "text-sm",
} as const;

/** Semi's semantic heading typography. */
export function TypographyTitle(props: TypographyTitleProps) {
  const [own] = split(props, ["type", "weight", "strong", "disabled", "underline", "delete", "mark", "code", "heading"]);
  const heading = own.heading ?? 1;
  return (
    <Text
      role="header"
      accessibilityLevel={heading}
      accessibilityLabel={props.accessibilityLabel}
      class={typographyClass({ ...own, strong: own.strong ?? true }, { size: headingSizes[heading] })}
      style={props.style}
    >
      {props.children}
    </Text>
  );
}

export interface TypographyParagraphProps extends TypographyTextProps {
  spacing?: "normal" | "extended";
}

/** Semi's body paragraph typography. */
export function TypographyParagraph(props: TypographyParagraphProps) {
  const [own] = split(props, ["type", "size", "weight", "strong", "disabled", "underline", "delete", "mark", "code", "spacing"]);
  return (
    <Text
      accessibilityLabel={props.accessibilityLabel}
      class={cx(typographyClass(own, { size: own.size === "small" ? "text-xs" : "text-sm" }), own.spacing === "extended" ? "leading-8" : "leading-6")}
      style={props.style}
    >
      {props.children}
    </Text>
  );
}

/** Semi's typography namespace: `Typography.Title`, `Typography.Text` and `Typography.Paragraph`. */
export const Typography = Object.assign(TypographyText, {
  Text: TypographyText,
  Title: TypographyTitle,
  Paragraph: TypographyParagraph,
});
