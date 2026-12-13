import { split, Text, token, View, type JSX } from "nsh";
import { Input as BaseInput, type InputProps as BaseInputProps } from "nsh/base";
import { cx, type SemiSize } from "../utils";

export interface InputProps extends BaseInputProps {
  size?: SemiSize;
  /** Error state (Semi's `validateStatus="error"`). */
  invalid?: boolean;
  prefix?: JSX.Element;
  suffix?: JSX.Element;
}

const sizes: Record<SemiSize, string> = {
  small: "min-h-6 text-xs",
  default: "min-h-8 text-sm",
  large: "min-h-10 text-sm",
};

/** Semi's filled input well, preserving the native input behavior of `nsh/base`. */
export function Input(props: InputProps) {
  const [own, rest] = split(props, ["size", "invalid", "prefix", "suffix"]);
  const edge = () =>
    own.invalid
      ? "border-destructive focus-within:border-destructive"
      : "border-input hover:border-primary focus-within:border-primary";
  return (
    <View
      class={cx(
        "flex-row items-center rounded-(--radius) border bg-muted px-3 transition-colors duration-150 motion-reduce:transition-none focus-within:bg-background disabled:opacity-50",
        sizes[own.size ?? "default"],
        edge(),
        props.disabled && "opacity-50",
        props.class,
      )}
      disabled={props.disabled}
      testID={props.testID}
    >
      {own.prefix}
      <BaseInput
        {...rest}
        class="flex-1 border-0 bg-transparent px-0 py-1 text-foreground"
        style={[{ placeholderColor: token("muted-foreground") }, props.style]}
      />
      {own.suffix}
    </View>
  );
}

export interface TextAreaProps extends InputProps {
  rows?: number;
}

/** Semi's multiline input. */
export function TextArea(props: TextAreaProps) {
  const [own, input] = split(props, ["rows"]);
  const rows = own.rows ?? 3;
  return <Input {...input} multiline style={[{ minHeight: rows * 22 }, props.style]} />;
}

/** A labelled field: visible label, input, and help/error line. */
export interface FieldProps extends InputProps {
  label: string;
  help?: string;
  error?: string | null;
}

export function Field(props: FieldProps) {
  const [own, input] = split(props, ["label", "help", "error"]);
  const message = () => own.error ?? own.help;
  return (
    <View class="gap-1.5">
      <Text class="text-sm font-medium text-foreground">{own.label}</Text>
      <Input {...input} invalid={!!own.error || props.invalid} accessibilityLabel={own.label} />
      <If when={message()}>
        <Text class={own.error ? "text-xs text-destructive" : "text-xs text-muted-foreground"}>{message()}</Text>
      </If>
    </View>
  );
}
