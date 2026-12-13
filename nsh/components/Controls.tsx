import { platform, split, Text, token, View, type JSX } from "nsh";
import {
  Checkbox as BaseCheckbox,
  Radio as BaseRadio,
  RadioGroup as BaseRadioGroup,
  Switch as BaseSwitch,
  type CheckboxProps as BaseCheckboxProps,
  type RadioGroupProps as BaseRadioGroupProps,
  type RadioProps as BaseRadioProps,
  type SwitchProps as BaseSwitchProps,
} from "nsh/base";
import { Icon } from "../icons";
import { cx } from "../utils";

export interface CheckboxProps extends BaseCheckboxProps {
  label?: string;
  extra?: string;
}

/** Semi's checkbox: a 16 pt box, primary fill while checked, native behavior underneath. */
export function Checkbox(props: CheckboxProps) {
  const [own, rest] = split(props, ["label", "extra"]);
  const terminal = platform.idiom === "terminal";
  return (
    <BaseCheckbox
      {...rest}
      class={cx("group flex-row items-center gap-2 self-start disabled:opacity-50", props.class)}
      indicatorClass="size-4 items-center justify-center rounded-[3px] border border-input bg-transparent transition-colors duration-150 hover:border-primary checked:border-primary checked:bg-primary indeterminate:border-primary indeterminate:bg-primary disabled:border-border disabled:bg-muted"
      indicator={
        terminal || (!props.checked && !props.indeterminate) ? undefined : (
          <Icon name={props.indeterminate ? "minus" : "check"} size={12} tint={token("primary-foreground")} />
        )
      }
    >
      <View class="gap-0.5">
        <If when={own.label || props.children}>
          <Text class="text-sm text-foreground">{own.label ?? props.children}</Text>
        </If>
        <If when={own.extra}>
          <Text class="text-xs text-muted-foreground">{own.extra}</Text>
        </If>
      </View>
    </BaseCheckbox>
  );
}

export interface RadioProps extends BaseRadioProps {
  label?: string;
  extra?: string;
}

/** Semi's radio option. Keep related options inside `RadioGroup`. */
export function Radio(props: RadioProps) {
  const [own, rest] = split(props, ["label", "extra"]);
  const terminal = platform.idiom === "terminal";
  return (
    <BaseRadio {...rest} class={cx("group flex-row items-center gap-2 self-start disabled:opacity-50", props.class)}>
      {!terminal && (
        <View class="size-4 items-center justify-center rounded-full border border-input transition-colors duration-150 group-hover:border-primary group-checked:border-primary group-disabled:border-border">
          <View class="size-2 rounded-full bg-transparent group-checked:bg-primary group-disabled:bg-muted-foreground" />
        </View>
      )}
      <View class="gap-0.5">
        <If when={own.label || props.children}>
          <Text class="text-sm text-foreground">{own.label ?? props.children}</Text>
        </If>
        <If when={own.extra}>
          <Text class="text-xs text-muted-foreground">{own.extra}</Text>
        </If>
      </View>
    </BaseRadio>
  );
}

export interface RadioGroupProps extends BaseRadioGroupProps {
  direction?: "horizontal" | "vertical";
}

export function RadioGroup(props: RadioGroupProps) {
  const [own, rest] = split(props, ["direction"]);
  return <BaseRadioGroup {...rest} axis={own.direction ?? props.axis} class={cx(own.direction === "vertical" ? "gap-3" : "flex-row flex-wrap gap-4", props.class)}>{props.children}</BaseRadioGroup>;
}

export interface SwitchProps extends BaseSwitchProps {
  label?: string;
  size?: "default" | "small";
}

/** Semi's switch, with a native track and thumb supplied by the styled layer. */
export function Switch(props: SwitchProps) {
  const [own, rest] = split(props, ["label", "size"]);
  const small = own.size === "small";
  return (
    <BaseSwitch
      {...rest}
      class={cx("flex-row items-center gap-2 self-start disabled:opacity-50", props.class)}
      trackClass={cx(
        small ? "h-4 w-7 rounded-full p-0.5" : "h-5 w-9 rounded-full p-0.5",
        "bg-muted transition-colors duration-150 checked:bg-primary active:opacity-90",
      )}
      thumbClass={cx(
        small ? "size-3 rounded-full checked:translate-x-3" : "size-4 rounded-full checked:translate-x-4",
        "bg-card shadow-sm transition-transform duration-150 motion-reduce:transition-none",
      )}
    >
      <If when={own.label || props.children}>
        <Text class="text-sm text-foreground">{own.label ?? props.children}</Text>
      </If>
    </BaseSwitch>
  );
}
