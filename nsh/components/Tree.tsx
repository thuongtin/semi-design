import { Text, View } from "nsh";
import { Tree as BaseTree, type TreeEntry, type TreeProps as BaseTreeProps } from "nsh/base";
import { Icon } from "../icons";
import { cx } from "../utils";

export interface TreeProps extends BaseTreeProps {}

function renderTreeItem(entry: TreeEntry) {
  return (
    <View class="flex-row items-center gap-1.5" style={{ paddingLeft: entry.depth * 20 }}>
      {entry.folder ? (
        <Icon name="chevron-right" size={12} tint="currentColor" class="text-muted-foreground transition-transform group-aria-expanded:rotate-90" />
      ) : (
        <View class="w-3" />
      )}
      <Text class="text-inherit">{entry.label}</Text>
    </View>
  );
}

/** Semi's tree rows over `nsh/base`'s virtualized keyboard/tree behavior. */
export function Tree(props: TreeProps) {
  return (
    <BaseTree
      {...props}
      class={cx("w-full rounded-(--radius-medium) bg-card p-1 text-sm text-card-foreground", props.class)}
      listClass={cx("gap-0.5", props.listClass)}
      itemClass={cx("group flex-row items-center rounded-(--radius) px-2 py-1.5 transition-colors hover:bg-muted active:bg-accent focus-visible:ring-2 focus-visible:ring-ring selected:bg-primary/10 selected:hover:bg-primary/10 selected:text-foreground disabled:opacity-50", props.itemClass)}
      renderItem={props.renderItem ?? renderTreeItem}
      empty={props.empty ?? <Text class="px-3 py-6 text-center text-sm text-muted-foreground">No Result</Text>}
    />
  );
}
