import { platform, signal, split, Text, token, View, type JSX, type ViewRef } from "nsh";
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
  const extraNode = signal<ViewRef | null>(null);
  return (
    <BaseCheckbox
      {...rest}
      accessibilityLabel={own.label ?? props.accessibilityLabel}
      accessibilityDescribedBy={own.extra ? extraNode() : props.accessibilityDescribedBy}
      class={cx("group flex-row items-center gap-2 self-start disabled:opacity-50", props.class)}
      indicatorClass="size-4 items-center justify-center rounded-[3px] border border-text-3 bg-transparent transition-colors duration-150 hover:border-primary hover:bg-muted checked:border-primary checked:bg-primary checked:hover:border-primary-hover checked:hover:bg-primary-hover indeterminate:border-primary indeterminate:bg-primary indeterminate:hover:border-primary-hover indeterminate:hover:bg-primary-hover disabled:border-border disabled:bg-disabled-fill checked:disabled:border-primary-disabled checked:disabled:bg-primary-disabled indeterminate:disabled:border-primary-disabled indeterminate:disabled:bg-primary-disabled"
      indicator={
        terminal ? undefined : (
          <View class="relative size-3 items-center justify-center">
            <Icon name="check" size={12} tint={token("primary-foreground")} class="absolute opacity-0 group-checked:opacity-100 group-indeterminate:opacity-0" />
            <Icon name="minus" size={12} tint={token("primary-foreground")} class="absolute opacity-0 group-indeterminate:opacity-100" />
          </View>
        )
      }
    >
      <View class="gap-0.5">
        <If when={own.label || props.children}>
          <Text class="text-sm text-foreground">{own.label ?? props.children}</Text>
        </If>
        <If when={own.extra}>
          <Text ref={(node) => extraNode.set(node)} class="text-sm text-muted-foreground">{own.extra}</Text>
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
  const extraNode = signal<ViewRef | null>(null);
  return (
    <BaseRadio {...rest} accessibilityLabel={own.label ?? props.accessibilityLabel} accessibilityDescribedBy={own.extra ? extraNode() : props.accessibilityDescribedBy} class={cx("group flex-row items-center gap-2 self-start disabled:opacity-50", props.class)}>
      {!terminal && (
        <View class="size-4 items-center justify-center rounded-full border border-text-3 bg-transparent transition-colors duration-150 group-hover:border-primary group-hover:bg-muted group-checked:border-primary group-checked:bg-primary group-disabled:border-border group-disabled:bg-disabled-fill group-checked:group-disabled:border-primary-disabled group-checked:group-disabled:bg-primary-disabled">
          <View class="size-2 rounded-full bg-transparent group-checked:bg-primary-foreground" />
        </View>
      )}
      <View class="gap-0.5">
        <If when={own.label || props.children}>
          <Text class="text-sm text-foreground">{own.label ?? props.children}</Text>
        </If>
        <If when={own.extra}>
          <Text ref={(node) => extraNode.set(node)} class="text-sm text-muted-foreground">{own.extra}</Text>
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
  return <BaseRadioGroup {...rest} axis={own.direction ?? props.axis ?? "horizontal"} class={cx(own.direction === "vertical" ? "gap-3" : "flex-row flex-wrap gap-4", props.class)}>{props.children}</BaseRadioGroup>;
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
        small ? "h-4 w-[26px] rounded-full p-0.5" : "h-6 w-10 rounded-full p-[3px]",
        "bg-muted transition-colors duration-150 hover:bg-accent checked:bg-success checked:hover:bg-success-hover active:opacity-90 focus-visible:ring-2 focus-visible:ring-primary-light-active",
      )}
      thumbClass={cx(
        small ? "size-3 rounded-full checked:translate-x-2.5" : "size-[18px] rounded-full checked:translate-x-4",
        "bg-card shadow-sm transition-transform duration-150 motion-reduce:transition-none",
      )}
    >
      <If when={own.label || props.children}>
        <Text class="text-sm text-foreground">{own.label ?? props.children}</Text>
      </If>
    </BaseSwitch>
  );
}
