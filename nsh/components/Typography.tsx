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
  secondary: "text-text-1",
  tertiary: "text-text-2",
  quaternary: "text-text-3",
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
    props.mark && "rounded-sm bg-primary/10 px-0.5",
    props.code && "rounded-(--radius) border border-border bg-muted px-1 py-0.5 font-mono text-xs text-muted-foreground",
    props.disabled && "opacity-50",
    props.class,
  );
}

/** Semi's inline text typography. */
export function TypographyText(props: TypographyTextProps) {
  const [own] = split(props, ["type", "size", "weight", "strong", "disabled", "underline", "delete", "mark", "code", "class"]);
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
  1: "text-[32px]",
  2: "text-[28px]",
  3: "text-2xl",
  4: "text-xl",
  5: "text-lg",
  6: "text-base",
} as const;

/** Semi's semantic heading typography. */
export function TypographyTitle(props: TypographyTitleProps) {
  const [own] = split(props, ["type", "weight", "strong", "disabled", "underline", "delete", "mark", "code", "heading", "class"]);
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
  const [own] = split(props, ["type", "size", "weight", "strong", "disabled", "underline", "delete", "mark", "code", "spacing", "class"]);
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
