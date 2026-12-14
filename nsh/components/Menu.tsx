import { split, Text, token, View, type JSX } from "nsh";
import {
  Menu as BaseMenu,
  MenuItem as BaseMenuItem,
  MenuSeparator as BaseMenuSeparator,
  Submenu as BaseSubmenu,
  type MenuProps as BaseMenuProps,
} from "nsh/base";
import { Icon } from "../icons";

export interface DropdownMenuItem {
  id?: string;
  label?: string;
  disabled?: boolean;
  destructive?: boolean;
  checked?: boolean;
  separator?: boolean;
  children?: DropdownMenuItem[];
  onSelect?: (event: { id: string }) => void;
}

export interface DropdownProps extends Omit<BaseMenuProps, "children"> {
  /** Semi's `menu` data: items, separators and nested items. */
  menu: DropdownMenuItem[];
  onSelect?: (event: { id: string }) => void;
}

const rowClass =
  "group w-full flex-row items-center gap-2 rounded-(--radius) px-2 py-1.5 text-sm text-popover-foreground transition-colors hover:bg-accent focus:bg-accent disabled:opacity-50 data-destructive:text-destructive";

function rowText(label: string, destructive?: boolean): JSX.Element {
  return <Text class={destructive ? "flex-1 text-destructive group-checked:font-semibold" : "flex-1 text-inherit group-checked:font-semibold"}>{label}</Text>;
}

function submenuTrigger(label: string): JSX.Element {
  return (
    <View class={rowClass}>
      {rowText(label)}
      <Icon name="chevron-right" size={13} tint={token("muted-foreground")} />
    </View>
  );
}

function submenuBack(): JSX.Element {
  return (
    <View class={rowClass}>
      <Icon name="chevron-left" size={13} tint={token("muted-foreground")} />
      {rowText("Back")}
    </View>
  );
}

function renderItems(items: DropdownMenuItem[], select: (id: string, item: DropdownMenuItem) => void): JSX.Element {
  const reserveIndicator = items.some((item) => item.checked !== undefined);
  return items.map((item) => {
    if (item.separator) return <BaseMenuSeparator class="my-1 h-px bg-border" />;
    if (item.children?.length) {
      return (
        <BaseSubmenu disabled={item.disabled} trigger={submenuTrigger(item.label ?? "")} back={submenuBack()}>
          {renderItems(item.children, select)}
        </BaseSubmenu>
      );
    }
    const id = item.id ?? item.label ?? "item";
    return (
      <BaseMenuItem
        disabled={item.disabled}
        destructive={item.destructive}
        checked={item.checked}
        class={rowClass}
        indicatorClass="w-4"
        indicator={reserveIndicator ? <Icon name="check" size={12} tint="currentColor" class="opacity-0 group-checked:opacity-100" /> : undefined}
        onSelect={() => select(id, item)}
      >
        {rowText(item.label ?? id, item.destructive)}
      </BaseMenuItem>
    );
  });
}

/** Semi's dropdown menu over `nsh/base`'s native popup/sheet menu behavior. */
export function Dropdown(props: DropdownProps) {
  const [own, rest] = split(props, ["menu", "onSelect"]);
  const select = (id: string, item: DropdownMenuItem) => {
    item.onSelect?.({ id });
    own.onSelect?.({ id });
  };
  return (
    <BaseMenu
      {...rest}
      popupClass="min-w-40 max-w-72 rounded-(--radius-medium) border border-border bg-popover p-1 text-popover-foreground shadow-lg"
      popupStartingClass="opacity-0 scale-95"
      popupEndingClass="opacity-0 scale-95"
    >
      {renderItems(own.menu ?? [], select)}
    </BaseMenu>
  );
}
