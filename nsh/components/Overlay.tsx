import { safeArea, split, Text, token, View, type JSX } from "nsh";
import {
  Popover as BasePopover,
  Tooltip as BaseTooltip,
  type PopoverProps as BasePopoverProps,
  type TooltipProps as BaseTooltipProps,
  Dialog as BaseDialog,
  Sheet as BaseSheet,
  type DialogProps as BaseDialogProps,
  type SheetProps as BaseSheetProps,
} from "nsh/base";
import { Button } from "./Button";
import { Icon } from "../icons";
import { cx } from "../utils";

/** Semi's dark, compact tooltip. Assign it to an element's `tooltip` prop. */
export function Tooltip(props: BaseTooltipProps) {
  return (
    <BaseTooltip
      {...props}
      class={cx("max-w-60 rounded-(--radius-medium) bg-foreground px-2 py-1 text-xs text-background shadow-lg", props.class)}
      startingClass="opacity-0 scale-95"
      endingClass="opacity-0 scale-95"
    >
      {typeof props.children === "string" ? <Text class="text-inherit">{props.children}</Text> : props.children}
    </BaseTooltip>
  );
}

/** Semi's popover surface. */
export function Popover(props: BasePopoverProps) {
  return (
    <BasePopover
      {...props}
      popupClass={cx("rounded-(--radius-medium) border border-border bg-popover p-3 text-popover-foreground shadow-lg", props.popupClass)}
      popupStartingClass="opacity-0 scale-95"
      popupEndingClass="opacity-0 scale-95"
    >
      {typeof props.children === "string" ? <Text class="text-sm text-popover-foreground">{props.children}</Text> : props.children}
    </BasePopover>
  );
}

export interface ModalProps extends BaseDialogProps {
  title?: string;
  description?: string;
  footer?: JSX.Element;
  width?: number;
  closable?: boolean;
  okText?: string;
  cancelText?: string;
  onOk?: () => void;
}

/** Semi's centered modal dialog surface. */
export function Modal(props: ModalProps) {
  const [own, rest] = split(props, ["title", "description", "footer", "width", "closable", "okText", "cancelText", "onOk"]);
  const close = () => {
    props.onCancel?.();
    props.onOpenChange?.({ open: false, reason: "cancel" });
  };
  const defaultFooter = (
    <View class="flex-row justify-end gap-2">
      <Button type="tertiary" theme="light" onPress={close}>{own.cancelText ?? "Cancel"}</Button>
      <Button theme="solid" onPress={() => own.onOk?.()}>{own.okText ?? "OK"}</Button>
    </View>
  );
  return (
    <BaseDialog
      {...rest}
      animation={props.animation ?? "fade"}
      accessibilityLabel={props.accessibilityLabel ?? own.title}
      accessibilityDescription={props.accessibilityDescription ?? own.description}
      backdropClass={cx("bg-overlay", props.backdropClass)}
      style={[{ margin: "auto", width: own.width ?? 380, maxWidth: "90%" }, props.style]}
    >
      <View class="gap-4 rounded-(--radius-large) border border-border bg-popover p-5 text-popover-foreground shadow-xl">
        <If when={own.title || own.description || own.closable !== false}>
          <View class="flex-row items-start justify-between gap-4">
            <View class="flex-1 gap-1">
              <If when={own.title}>
                <Text class="text-base font-semibold text-foreground">{own.title}</Text>
              </If>
              <If when={own.description}>
                <Text class="text-sm text-muted-foreground">{own.description}</Text>
              </If>
            </View>
            <If when={own.closable !== false}>
              <View role="button" accessibilityLabel="Close" class="rounded-full p-1 hover:bg-muted" onPress={close}>
                <Icon name="close" size={14} tint={token("muted-foreground")} />
              </View>
            </If>
          </View>
        </If>
        {props.children}
        {own.footer === undefined ? defaultFooter : own.footer}
      </View>
    </BaseDialog>
  );
}

export interface DrawerProps extends BaseSheetProps {
  title?: string;
  width?: number;
  closable?: boolean;
  footer?: JSX.Element;
}

/** Semi's right-edge drawer surface over `nsh/base`'s native sheet behavior. */
export function Drawer(props: DrawerProps) {
  const [own, rest] = split(props, ["title", "width", "closable", "footer"]);
  const side = props.side ?? "right";
  const close = () => {
    props.onCancel?.();
    props.onOpenChange?.({ open: false, reason: "cancel" });
  };
  return (
    <BaseSheet
      {...rest}
      side={side}
      accessibilityLabel={props.accessibilityLabel ?? own.title}
      backdropClass={cx("bg-overlay", props.backdropClass)}
      popupClass={cx(
        "bg-popover text-popover-foreground shadow-xl",
        side === "left" ? "h-full border-r border-border" : side === "right" ? "h-full border-l border-border" : side === "top" ? "w-full border-b border-border" : "w-full border-t border-border",
        props.popupClass,
      )}
      popupStyle={[side === "left" || side === "right" ? { width: own.width ?? 380, maxWidth: "84%" } : {}, props.popupStyle]}
      footer={own.footer ? <View class="border-t border-border p-4" style={{ paddingBottom: safeArea().bottom + 16 }}>{own.footer}</View> : undefined}
    >
      <View testID="semi-drawer-content" class="flex-1 gap-4 p-5" style={{ paddingTop: safeArea().top + 20, paddingBottom: (own.footer ? 20 : safeArea().bottom + 20) }}>
        <View class="flex-row items-start justify-between gap-4">
          <If when={own.title}><Text class="flex-1 text-base font-semibold text-foreground">{own.title}</Text></If>
          <If when={own.closable !== false}>
            <View role="button" accessibilityLabel="Close drawer" class="rounded-full p-1 hover:bg-muted" onPress={close}>
              <Icon name="close" size={14} tint={token("muted-foreground")} />
            </View>
          </If>
        </View>
        {props.children}
      </View>
    </BaseSheet>
  );
}
