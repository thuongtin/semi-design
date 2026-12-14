import { Overlay, platform, safeArea, signal, Text, token, View } from "nsh";
import { Toast as BaseToast, ToastManager, ToastStack, type ToastEntry } from "nsh/base";
import { Icon, type SemiIconName } from "../icons";
import { cx } from "../utils";

export type SemiToastType = "success" | "warning" | "error" | "info" | "loading";

export interface SemiToastOptions {
  id?: string;
  type?: SemiToastType;
  title?: string;
  content: string;
  /** A trailing action label; pressing it dismisses the toast. */
  action?: string;
  /** Milliseconds before automatic dismissal (3000; `Infinity` keeps it). */
  duration?: number;
  closeable?: boolean;
  /** Semi's spelling; `closeable` remains accepted for compatibility. */
  closable?: boolean;
  onClose?: (event: { id: string }) => void;
  onAction?: (event: { id: string }) => void;
}

const LIMIT = 3;
const TICK = 50;
const pointer = platform.desktop;
const TOOLBAR = 64;

const manager = new ToastManager();
const entries = signal<ToastEntry[]>([]);
const contents = signal<Record<string, SemiToastOptions>>({});
const expanded = signal(false);
const lingering = new Map<string, number>();
let ticking: ReturnType<typeof setInterval> | undefined;
let count = 0;

function sync() {
  entries.set(manager.visible(LIMIT));
}

function finish(id: string) {
  const content = contents()[id];
  content?.onClose?.({ id });
  const { [id]: _, ...rest } = contents();
  contents.set(rest);
  lingering.delete(id);
}

function tick() {
  if (!expanded()) {
    for (const [id, left] of lingering) {
      if (left - TICK > 0) lingering.set(id, left - TICK);
      else {
        lingering.delete(id);
        manager.dismiss(id);
      }
    }
  }
  const advanced = manager.advance(expanded());
  for (const removed of advanced.removed) finish(removed.id);
  if (advanced.changed) sync();
  if (manager.isEmpty() && ticking !== undefined) {
    clearInterval(ticking);
    ticking = undefined;
  }
}

function run() {
  sync();
  ticking ??= setInterval(tick, TICK);
}

function show(options: SemiToastOptions): string {
  const id = options.id ?? `semi-toast-${++count}`;
  const duration = options.duration ?? 3000;
  contents.set({ ...contents(), [id]: { ...options, id, duration, closeable: options.closeable ?? options.closable ?? true } });
  if (Number.isFinite(duration)) lingering.set(id, duration);
  else lingering.delete(id);
  manager.push(id, id, { timeout: Infinity });
  run();
  return id;
}

function update(id: string, change: Partial<Omit<SemiToastOptions, "id">>): boolean {
  const current = contents()[id];
  if (!current) return false;
  contents.set({ ...contents(), [id]: { ...current, ...change } });
  if (change.duration !== undefined) {
    if (Number.isFinite(change.duration)) lingering.set(id, change.duration);
    else lingering.delete(id);
  }
  return true;
}

function dismiss(id?: string) {
  if (id === undefined) {
    manager.dismissAll();
  } else {
    manager.dismiss(id);
  }
  run();
}

/** Semi's imperative toast API. Place `<Toaster />` once at the app root. */
export const Toast = {
  show,
  update,
  dismiss,
  success(content: string, options: Omit<SemiToastOptions, "content" | "type"> = {}) {
    return show({ ...options, content, type: "success" });
  },
  warning(content: string, options: Omit<SemiToastOptions, "content" | "type"> = {}) {
    return show({ ...options, content, type: "warning" });
  },
  error(content: string, options: Omit<SemiToastOptions, "content" | "type"> = {}) {
    return show({ ...options, content, type: "error" });
  },
  info(content: string, options: Omit<SemiToastOptions, "content" | "type"> = {}) {
    return show({ ...options, content, type: "info" });
  },
  loading(content: string, options: Omit<SemiToastOptions, "content" | "type"> = {}) {
    return show({ duration: Infinity, ...options, content, type: "loading" });
  },
};

const tones: Record<SemiToastType, SemiIconName> = {
  success: "success",
  warning: "warning",
  error: "error",
  info: "info",
  loading: "spinner",
};

function choose(id: string) {
  contents()[id]?.onAction?.({ id });
  manager.dismiss(id);
  run();
}

function close(id: string) {
  dismiss(id);
}


function toastTint(type: SemiToastType): string {
  if (type === "success") return token("success");
  if (type === "warning") return token("warning");
  if (type === "error") return token("destructive");
  if (type === "info") return token("primary");
  return token("muted-foreground");
}

function ToastItem(props: { entry: ToastEntry }) {
  const content = () => contents()[props.entry.id] ?? { content: "" };
  const type = () => content().type;
  return (
    <BaseToast
      transitionStatus={props.entry.status}
      accessibilityLabel={[content().title, content().content].filter(Boolean).join(". ")}
      onDismissRequest={() => close(props.entry.id)}
      class="w-full flex-row items-start gap-3 rounded-(--radius-medium) border border-border bg-popover p-3 text-popover-foreground shadow-lg transition-all duration-200 ease-out"
      startingClass="opacity-0 translate-y-4"
      endingClass="opacity-0 scale-95"
      swipingClass="transition-none"
      swipeDirection={pointer ? "right" : "down"}
    >
      <If when={type()}>
        <Icon
          name={tones[type() ?? "info"]}
          size={17}
          tint={toastTint(type() ?? "info")}
          class={type() === "loading" ? "animate-spin" : undefined}
        />
      </If>
      <View class="flex-1 gap-1">
        <If when={content().title}>
          <Text class="text-sm font-semibold text-foreground">{content().title}</Text>
        </If>
        <Text class="text-sm text-foreground">{content().content}</Text>
      </View>
      <If when={content().action}>
        <View role="button" class="rounded-(--radius) px-2 py-1 hover:bg-accent" onPress={() => choose(props.entry.id)}>
          <Text class="text-xs font-medium text-primary">{content().action}</Text>
        </View>
      </If>
      <If when={content().closeable !== false}>
        <View role="button" accessibilityLabel="Close toast" class="rounded-full p-1 hover:bg-muted" onPress={() => close(props.entry.id)}>
          <Icon name="close" size={12} tint={token("muted-foreground")} />
        </View>
      </If>
    </BaseToast>
  );
}

export interface ToasterProps {
  class?: string;
}

/** The toast viewport. Mount it once, after the app's content. */
export function Toaster(props: ToasterProps = {}) {
  return (
    <Overlay
      style={
        pointer
          ? { pointerEvents: "box-none", left: 0, right: 0, top: 0, paddingHorizontal: 16, paddingTop: safeArea().top + 16, paddingBottom: 16, alignItems: "center" }
          : { pointerEvents: "box-none", left: 0, right: 0, bottom: 0, paddingTop: 16, paddingBottom: safeArea().bottom + TOOLBAR, paddingLeft: safeArea().left + 12, paddingRight: safeArea().right + 12, alignItems: "center" }
      }
    >
      <ToastStack
        placement={pointer ? "topCenter" : "bottomCenter"}
        class={cx(pointer ? "w-80 max-w-full" : "w-full max-w-md", props.class)}
        onExpandedChange={({ expanded: open }) => expanded.set(open)}
        onCancel={() => {
          const newest = entries().filter((entry) => entry.status !== "ending").at(-1);
          if (newest) close(newest.id);
        }}
      >
        <Each of={entries()} key={(entry: ToastEntry) => entry.id}>
          {(entry) => <ToastItem entry={entry()} />}
        </Each>
      </ToastStack>
    </Overlay>
  );
}
