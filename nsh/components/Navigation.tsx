import { split, Text, View, type JSX } from "nsh";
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
import { Icon } from "../icons";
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
        "self-start rounded-sm text-sm font-semibold text-primary transition-colors duration-150 hover:text-primary/80 focus-visible:ring-2 focus-visible:ring-ring active:text-primary/70 disabled:opacity-50",
        own.underline && "hover:underline active:underline",
        props.class,
      )}
    >
      {typeof props.children === "string" ? <Text class="text-inherit">{props.children}</Text> : props.children}
    </BaseLink>
  );
}


export interface BreadcrumbRoute {
  name: string;
  href?: string;
  onPress?: () => void;
}

export interface BreadcrumbProps {
  routes: (string | BreadcrumbRoute)[];
  activeIndex?: number;
  separator?: JSX.Element;
  class?: string;
  accessibilityLabel?: string;
}

function routeName(route: string | BreadcrumbRoute): string {
  return typeof route === "string" ? route : route.name;
}

/** Semi's breadcrumb trail over native links and navigation semantics. */
export function Breadcrumb(props: BreadcrumbProps) {
  const [own, rest] = split(props, ["routes", "activeIndex", "separator"]);
  const routes = () => own.routes ?? [];
  const activeIndex = () => own.activeIndex ?? routes().length - 1;
  const separator = () => own.separator ?? <Text class="text-xs text-muted-foreground">/</Text>;
  const item = (route: string | BreadcrumbRoute, index: number) => {
    const active = index === activeIndex();
    const label = routeName(route);
    const interactive = !active && typeof route !== "string" && (route.href || route.onPress);
    const content = interactive ? (
      route.href ? (
        <BaseLink
          href={route.href}
          onPress={route.onPress}
          class="self-start rounded-sm text-xs text-muted-foreground transition-colors hover:text-primary active:text-primary/80 focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Text class="text-inherit">{label}</Text>
        </BaseLink>
      ) : (
        <View
          role="button"
          accessibilityLabel={label}
          class="self-start rounded-sm text-xs text-muted-foreground transition-colors hover:text-primary active:text-primary/80 focus-visible:ring-2 focus-visible:ring-ring"
          onPress={route.onPress}
        >
          <Text class="text-inherit">{label}</Text>
        </View>
      )
    ) : (
      <Text
        accessibilityState={active ? { current: "page" } : undefined}
        class={active ? "text-xs font-semibold text-foreground" : "text-xs text-muted-foreground"}
      >
        {label}
      </Text>
    );
    return (
      <View class="flex-row items-center gap-1.5">
        {index > 0 ? separator() : undefined}
        {content}
      </View>
    );
  };
  return (
    <View {...rest} role="navigation" accessibilityLabel={props.accessibilityLabel ?? "Breadcrumb"} class={cx("flex-row flex-wrap items-center gap-1.5", props.class)}>
      {routes().map(item)}
    </View>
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
      orientation={rest.orientation ?? "horizontal"}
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
        "group items-center justify-center rounded-sm px-3 py-2 text-sm font-normal transition-colors duration-150 motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50",
        card ? "rounded-(--radius) text-muted-foreground selected:font-semibold selected:text-foreground" : "text-muted-foreground hover:text-foreground selected:font-semibold selected:text-foreground",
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
      class={cx("flex-row flex-wrap items-center gap-1", props.class)}
      visiblePages={props.visiblePages ?? 7}
      previousAccessibilityLabel={props.previousAccessibilityLabel ?? "Previous page"}
      nextAccessibilityLabel={props.nextAccessibilityLabel ?? "Next page"}
      itemClass="min-w-8 items-center justify-center rounded-(--radius) px-2 py-1 text-sm text-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring selected:bg-primary/10 selected:font-semibold selected:text-primary disabled:opacity-40"
      renderItem={props.renderItem ?? ((item) => {
        if (item.kind === "previous") return <Icon name="chevron-left" size={14} tint="currentColor" />;
        if (item.kind === "next") return <Icon name="chevron-right" size={14} tint="currentColor" />;
        return <Text class="text-inherit">{item.kind === "ellipsis" ? "…" : String(item.page)}</Text>;
      })}
    >
      {props.children}
    </BasePagination>
  );
}
