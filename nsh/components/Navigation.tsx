import { split, Text } from "nsh";
import {
  Link as BaseLink,
  Pagination as BasePagination,
  Tab as BaseTab,
  Tabs as BaseTabs,
  type LinkProps as BaseLinkProps,
  type PaginationProps as BasePaginationProps,
  type TabProps as BaseTabProps,
  type TabsProps as BaseTabsProps,
} from "nsh/base";
import { cx } from "../utils";

export interface LinkProps extends BaseLinkProps {
  underline?: boolean;
}

/** Semi's blue text link. */
export function Link(props: LinkProps) {
  const [own, rest] = split(props, ["underline"]);
  return (
    <BaseLink
      {...rest}
      class={cx(
        "self-start text-primary transition-colors duration-150 hover:text-primary/80 active:text-primary/70 disabled:opacity-50",
        own.underline !== false && "underline",
        props.class,
      )}
    >
      {typeof props.children === "string" ? <Text class="text-inherit">{props.children}</Text> : props.children}
    </BaseLink>
  );
}

export interface TabsProps extends BaseTabsProps {
  type?: "line" | "card";
}

/** Semi's tab strip. Selection remains controlled by each `Tab`. */
export function Tabs(props: TabsProps) {
  const [own, rest] = split(props, ["type"]);
  const card = own.type === "card";
  return (
    <BaseTabs
      {...rest}
      class={cx(
        card ? "flex-row gap-1 rounded-(--radius-medium) bg-muted p-1" : "flex-row gap-1 border-b border-border",
        props.class,
      )}
      indicatorClass={card ? "inset-y-1 rounded-(--radius) bg-card shadow-sm" : "bottom-0 h-0.5 bg-primary"}
    >
      {props.children}
    </BaseTabs>
  );
}

export interface TabProps extends BaseTabProps {
  type?: "line" | "card";
}

/** One styled tab. The app owns `selected` and changes it from `onPress`. */
export function Tab(props: TabProps) {
  const [own, rest] = split(props, ["type"]);
  const card = own.type === "card";
  return (
    <BaseTab
      {...rest}
      class={cx(
        "group items-center justify-center px-3 py-2 text-sm font-medium transition-colors duration-150 motion-reduce:transition-none disabled:opacity-50",
        card ? "rounded-(--radius) text-muted-foreground selected:text-foreground" : "text-muted-foreground hover:text-foreground selected:text-primary",
        props.class,
      )}
    >
      {typeof props.children === "string" ? <Text class="text-inherit">{props.children}</Text> : props.children}
    </BaseTab>
  );
}

/** Semi's pagination row over the native keyboard/accessibility behavior. */
export function Pagination(props: BasePaginationProps) {
  return (
    <BasePagination
      {...props}
      class={cx("flex-row items-center gap-1", props.class)}
      itemClass="min-w-8 items-center justify-center rounded-(--radius) px-2 py-1 text-sm text-foreground transition-colors hover:bg-muted selected:bg-primary selected:text-primary-foreground disabled:opacity-40"
    >
      {props.children}
    </BasePagination>
  );
}
