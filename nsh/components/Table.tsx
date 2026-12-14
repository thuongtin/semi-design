import { split, Text } from "nsh";
import { DataTable, type DataTableProps } from "nsh/base";
import { cx } from "../utils";

export interface TableProps<T = any> extends Omit<DataTableProps<T>, "data"> {
  /** Semi's `dataSource`; `data` from the underlying native table is also accepted. */
  dataSource?: T[];
  data?: T[];
  size?: "small" | "middle" | "default";
  bordered?: boolean;
}

const defaultClasses = {
  root: "overflow-hidden rounded-(--radius-medium) border border-border bg-card text-sm text-card-foreground",
  header: "border-b-2 border-border bg-card",
  headerCell: "px-4 text-sm font-semibold text-muted-foreground",
  headerContent: "flex-row items-center gap-1",
  headerCellSelected: "bg-accent",
  sortIndicator: "rounded-sm p-0.5 hover:bg-accent",
  sortAscending: "text-muted-foreground selected:text-primary",
  sortDescending: "text-muted-foreground selected:text-primary",
  resizeHandle: "bg-border",
  moveIndicator: "bg-primary",
  row: "border-b border-border last:border-b-0",
  rowOdd: "bg-muted/20",
  rowHover: "bg-muted",
  rowSelected: "bg-primary/10",
  rowActive: "bg-accent",
  cell: "px-4 text-sm text-foreground",
  cellSelected: "bg-primary/10",
  cellActive: "bg-accent",
  cellColumnSelected: "bg-accent/40",
  rowHeader: "bg-muted/40 text-xs text-muted-foreground",
  rowHeaderHighlighted: "bg-accent text-foreground",
  rowHeaderCorner: "bg-muted/50",
  fixedEdge: "bg-border",
  selectionFill: "bg-primary/10",
  selectionOutline: "border-primary",
  empty: "items-center justify-center p-6 text-sm text-muted-foreground",
};

/** Semi's data table over `nsh/base`'s virtualized native table behavior. */
export function Table<T = any>(props: TableProps<T>) {
  const [own, rest] = split(props, ["dataSource", "size", "bordered"]);
  const small = own.size === "small";
  return (
    <DataTable
      {...rest}
      data={props.data ?? own.dataSource}
      columns={props.columns?.map((column) => ({ ...column, grow: column.grow ?? 1 }))}
      rowHeight={props.rowHeight ?? (small ? 32 : own.size === "middle" ? 40 : 48)}
      headerHeight={props.headerHeight ?? (small ? 32 : own.size === "middle" ? 40 : 48)}
      stripe={props.stripe ?? false}
      class={cx("w-full", props.class)}
      classes={{
        ...defaultClasses,
        root: cx(defaultClasses.root, own.bordered !== true && "border-0"),
        ...props.classes,
      }}
      empty={props.empty ?? <Text class="text-sm text-muted-foreground">No Result</Text>}
    />
  );
}
