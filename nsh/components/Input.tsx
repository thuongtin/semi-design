import { signal, split, Text, token, View, type JSX, type ViewRef } from "nsh";
import {
  Input as BaseInput,
  NumberInput as BaseNumberInput,
  type InputProps as BaseInputProps,
  type NumberInputProps as BaseNumberInputProps,
} from "nsh/base";
import { Icon } from "../icons";
import { cx, type SemiSize } from "../utils";

export interface InputProps extends BaseInputProps {
  size?: SemiSize;
  /** Error state (Semi's `validateStatus="error"`). */
  invalid?: boolean;
  prefix?: JSX.Element;
  suffix?: JSX.Element;
}

const sizes: Record<SemiSize, string> = {
  small: "min-h-6 text-sm",
  default: "min-h-8 text-sm",
  large: "min-h-10 text-base",
};

const inputEdge = (invalid?: boolean) =>
  invalid
    ? "border-destructive-light-default bg-destructive-light-default hover:border-destructive-light-hover hover:bg-destructive-light-hover focus-within:border-destructive focus-within:bg-destructive-light-default"
    : "border-transparent bg-muted hover:bg-accent focus-within:border-primary focus-within:bg-muted";

/** Semi's filled input well, preserving the native input behavior of `nsh/base`. */
export function Input(props: InputProps) {
  const [own, rest] = split(props, ["size", "invalid", "prefix", "suffix"]);
  return (
    <View
      class={cx(
        "flex-row items-center gap-2 rounded-(--radius) border px-3 transition-colors duration-150 motion-reduce:transition-none disabled:opacity-50",
        sizes[own.size ?? "default"],
        inputEdge(own.invalid),
        props.disabled && "opacity-50",
        props.class,
      )}
      disabled={props.disabled}
    >
      {own.prefix}
      <BaseInput
        {...rest}
        accessibilityState={{ ...props.accessibilityState, invalid: own.invalid ? true : props.accessibilityState?.invalid }}
        class="flex-1 border-0 bg-transparent px-0 py-1 text-foreground"
        style={[{ placeholderColor: token("muted-foreground") }, props.style]}
      />
      {own.suffix}
    </View>
  );
}

export interface NumberInputProps extends BaseNumberInputProps {
  size?: SemiSize;
  /** Error state (Semi's `validateStatus="error"`). */
  invalid?: boolean;
}

/** Semi's filled numeric input with native stepping behavior. */
export function NumberInput(props: NumberInputProps) {
  const [own, rest] = split(props, ["size", "invalid"]);
  return (
    <BaseNumberInput
      {...rest}
      controlsRight={props.controlsRight ?? true}
      class={cx(
        "w-32 flex-row items-center self-start rounded-(--radius) border transition-colors duration-150 motion-reduce:transition-none disabled:opacity-50",
        sizes[own.size ?? "default"],
        inputEdge(own.invalid),
        props.class,
      )}
      accessibilityState={{ ...props.accessibilityState, invalid: own.invalid ? true : props.accessibilityState?.invalid }}
      inputClass="flex-1 border-0 bg-transparent px-3 py-1 text-foreground"
      inputStyle={[{ placeholderColor: token("muted-foreground") }, props.inputStyle]}
      controlsClass="w-6 border-l border-input"
      incrementButtonClass="h-1/2 items-center justify-center hover:bg-accent active:bg-fill-2 disabled:opacity-40"
      decrementButtonClass="h-1/2 items-center justify-center border-t border-input hover:bg-accent active:bg-fill-2 disabled:opacity-40"
      incrementButton={props.incrementButton ?? <Icon name="chevron-up" size={12} tint={token("muted-foreground")} />}
      decrementButton={props.decrementButton ?? <Icon name="chevron-down" size={12} tint={token("muted-foreground")} />}
    />
  );
}

export interface TextAreaProps extends InputProps {
  rows?: number;
}

/** Semi's multiline input. */
export function TextArea(props: TextAreaProps) {
  const [own, input] = split(props, ["rows"]);
  const rows = own.rows ?? 4;
  return <Input {...input} multiline class={cx("items-start", props.class)} style={[{ minHeight: rows * 22 }, props.style]} />;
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
  const messageNode = signal<ViewRef | null>(null);
  return (
    <View class="gap-1.5">
      <Text class={cx("text-sm font-semibold text-foreground", props.disabled && "text-muted-foreground opacity-50")}>{own.label}</Text>
      <Input {...input} invalid={!!own.error || props.invalid} accessibilityLabel={own.label} accessibilityDescribedBy={message() ? messageNode() : props.accessibilityDescribedBy} />
      <If when={message()}>
        <View class="flex-row items-center gap-1">
          {own.error ? <Icon name="error" size={12} tint={token("destructive")} /> : null}
          <Text ref={(node) => messageNode.set(node)} class={own.error ? "text-sm text-destructive" : "text-sm text-muted-foreground"}>{message()}</Text>
        </View>
      </If>
    </View>
  );
}
