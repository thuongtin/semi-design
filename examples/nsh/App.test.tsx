import { expect, open, test } from "nsh/test";

async function openDemo() {
  return open("./App.tsx", { width: 500, height: 1600, clock: { time: new Date(2026, 9, 28, 12) } });
}

test("renders the themed gallery", async () => {
  const app = await openDemo();
  await app.waitFor("Semi Design for NSH");
  for (const text of ["TSX nshm", "Primary", "Project name", "Primary", "Card title", "Current tab: overview"]) {
    expect(app.texts()).toContain(text);
  }
  expect(app.enabled("role:button[Disabled]")).toBe(false);
  expect(app.texts()).toContain("Semi Design repository");
  expect(app.accessibility("role:link[Semi Design repository]")?.role).toBe("link");
});

test("controlled checkbox, radio and switch update through onChange", async () => {
  const app = await openDemo();
  await app.waitFor("role:checkbox[Checked]");
  expect(app.accessibility("role:checkbox[Checked]")?.checked).toBe("true");
  await app.press("role:checkbox[Checked]");
  expect(app.accessibility("role:checkbox[Checked]")?.checked).toBe("false");

  await app.press("role:radio[Choice B]");
  expect(app.accessibility("role:radio[Choice B]")?.checked).toBe("true");

  expect(app.accessibility("role:switch[Enabled]")?.checked).toBe("true");
  await app.press("role:switch[Enabled]");
  expect(app.accessibility("role:switch[Enabled]")?.checked).toBe("false");
});

test("the autocomplete filters and chooses a suggestion", async () => {
  const app = await openDemo();
  await app.type("role:combobox[Component search]", "ta");
  await app.waitFor("role:option[Table]");
  expect(app.shows("role:option[Modal]")).toBe(false);
  await app.waitFor("AutoComplete: ta");
  await app.press("role:option[Table]");
  await app.waitFor("AutoComplete: Table");
});

test("the autocomplete keeps free text after the popup closes", async () => {
  const app = await openDemo();
  await app.type("role:combobox[Component search]", "ta");
  await app.waitFor("AutoComplete: ta");
  await app.back();
  await app.waitUntil(() => !app.shows("role:option[Table]"));
  expect(app.value("role:combobox[Component search]")).toBe("ta");
  await app.keyboard.press("down");
  await app.waitFor("role:option[Table]");
  expect(app.value("role:combobox[Component search]")).toBe("ta");
  expect(app.shows("role:option[Input]")).toBe(true);
  expect(app.shows("role:option[Modal]")).toBe(true);
});

test("the autocomplete clear button removes typed text", async () => {
  const app = await openDemo();
  await app.type("role:combobox[Component search]", "ta");
  await app.waitFor("AutoComplete: ta");
  await app.back();
  await app.waitUntil(() => !app.shows("role:option[Table]"));
  await app.press("role:button[Clear input]");
  await app.waitFor("AutoComplete: none");
  expect(app.value("role:combobox[Component search]")).toBe("");
});

test("enter accepts a free-text autocomplete value", async () => {
  const app = await openDemo();
  await app.type("role:combobox[Component search]", "zz");
  await app.waitFor("AutoComplete: zz");
  expect(app.shows("role:option[zz]")).toBe(false);
  await app.back();
  await app.waitUntil(() => !app.shows("role:option[Input]"));
  await app.keyboard.press("down");
  await app.waitFor("role:option[zz]");
  await app.keyboard.press("enter");
  await app.waitUntil(() => !app.shows("role:option[zz]"));
  expect(app.value("role:combobox[Component search]")).toBe("zz");
  await app.waitFor("AutoComplete: zz");
});

test("the autocomplete popup closes while its anchor scrolls", async () => {
  const app = await openDemo();
  await app.type("role:combobox[Component search]", "ta");
  await app.waitFor("role:option[Table]");
  await app.scroll("id:demo-root", 500);
  await app.waitUntil(() => !app.shows("role:option[Table]"));
  await app.keyboard.press("down");
  await app.waitFor("role:option[Input]");
  expect(app.shows("role:option[Table]")).toBe(true);
  expect(app.shows("role:option[Modal]")).toBe(true);
  expect(app.value("role:combobox[Component search]")).toBe("ta");
});

test("the select popup chooses an item", async () => {
  const app = await openDemo();
  await app.waitFor("role:combobox[Framework]");
  await app.press("role:combobox[Framework]");
  await app.waitFor("role:option[Native Shell]");
  await app.press("role:option[Native Shell]");
  await app.waitUntil(() => app.texts().includes("Native Shell"));
  expect(app.shows("role:option[Semi Design]")).toBe(false);

  expect(app.shows("role:button[Clear selection]")).toBe(true);
  await app.press("role:button[Clear selection]");
  await app.waitUntil(() => app.texts().includes("Choose a framework"));
});

test("tabs and pagination are controlled", async () => {
  const app = await openDemo();
  await app.press("role:tab[Spec]");
  await app.waitFor("Current tab: spec");
  expect(app.accessibility("role:button[Previous page]")?.name).toBe("Previous page");
  expect(app.accessibility("role:button[Next page]")?.name).toBe("Next page");
  await app.press("role:button[3]");
  expect(app.accessibility("role:button[3]")?.selected).toBe(true);
});

test("typography exposes headings and semantic text", async () => {
  const app = await openDemo();
  await app.waitFor("Typography samples");
  expect(app.accessibility("role:header[Typography samples]")?.level).toBe(3);
  await app.waitFor("Semantic text styles use the same foreground scale as Semi.");
  await app.waitFor("semiTheme");
});

test("steps and breadcrumb expose navigation semantics", async () => {
  const app = await openDemo();
  await app.waitFor("Breadcrumb");
  await app.waitFor("Semi Design");
  await app.press("text:Validate");
  await app.waitFor("Current step: 2");
  let texts = app.texts();
  expect(texts.slice(texts.indexOf("Semi Design repository"), texts.indexOf("Current step: 2"))).not.toContain("1");
  await app.press("role:button[Publish]");
  await app.waitFor("Current step: 3");
  texts = app.texts();
  expect(texts.slice(texts.indexOf("Semi Design repository"), texts.indexOf("Current step: 3"))).not.toContain("2");
});

test("the table renders Semi's data rows", async () => {
  const app = await openDemo();
  await app.waitFor("Component table");
  for (const text of ["Name", "Kind", "Status", "Input", "Table", "Modal"]) {
    await app.waitFor(text);
  }
  await app.press("text:Name");
  await app.keyboard.press("space");
  const texts = app.texts();
  const tableNames = texts
    .slice(texts.indexOf("Current step: 1"), texts.indexOf("Name"))
    .filter((text) => ["Input", "Table", "Modal"].includes(text));
  expect(tableNames).toEqual(["Input", "Modal", "Table"]);
  await app.press("id:sort:name");
  const sortedTexts = app.texts();
  const descending = sortedTexts
    .slice(sortedTexts.indexOf("Current step: 1"), sortedTexts.indexOf("Name"))
    .filter((text) => ["Input", "Table", "Modal"].includes(text));
  expect(descending).toEqual(["Table", "Modal", "Input"]);
});

test("the carousel controls move through Semi's slides", async () => {
  const app = await openDemo();
  await app.waitFor("Carousel slide: 1");
  await app.press("role:button[Next slide]");
  await app.waitFor("Carousel slide: 2");
  await app.press("role:button[Go to slide 3]");
  await app.waitFor("Carousel slide: 3");
  await app.press("role:button[Next slide]");
  await app.waitFor("Carousel slide: 1");
});

test("the tree expands and selects controlled items", async () => {
  const app = await openDemo();
  await app.waitFor("Tree selection: input");
  await app.press("role:treeitem[Navigation]");
  await app.waitFor("Tree selection: navigation");
  await app.press("role:treeitem[Components]");
  await app.waitUntil(() => !app.shows("role:treeitem[Input]"));
});

test("inputs, progress and collapse expose native behavior", async () => {
  const app = await openDemo();
  await app.type("label:Project name", " for NSH");
  expect(app.value("label:Project name")).toBe(" for NSH");
  expect(app.shows("role:progressbar[Demo progress]")).toBe(true);
  expect(app.accessibility("role:adjustable[Volume]")?.value).toBe("40");
  await app.press("role:button[What is converted?]");
  expect(app.accessibility("role:button[What is converted?]")?.expanded).toBe(false);
});

test("the number input steps within its range", async () => {
  const app = await openDemo();
  await app.type("label:Seats", "");
  await app.keyboard.press("up");
  await app.waitUntil(() => app.accessibility("role:spinbutton[Seats]")?.value === "3");
  await app.type("label:Seats", "0");
  expect(app.accessibility("role:spinbutton[Seats]")?.value).toBe("30");
});

test("the calendar exposes named month navigation", async () => {
  const app = await openDemo();
  expect(app.accessibility("role:button[Previous month]")?.role).toBe("button");
  expect(app.accessibility("role:button[Next month]")?.role).toBe("button");
});

test("the date picker chooses and clears a date", async () => {
  const app = await openDemo();
  expect(app.shows("label:2026-09-15")).toBe(true);
  await app.press("role:combobox[Due date]");
  await app.waitFor("label:2026-10-30");
  await app.press("label:2026-10-30");
  await app.waitUntil(() => app.texts().includes("2026-10-30"));
  await app.press("role:button[Clear date]");
  await app.waitUntil(() => app.texts().includes("Pick a date"));
});

test("the date picker clear button stays inside its trigger", async () => {
  const app = await openDemo();
  await app.press("role:combobox[Due date]");
  await app.press("label:2026-10-30");
  await app.waitUntil(() => app.texts().includes("2026-10-30"));
  const trigger = app.layout("role:combobox[Due date]");
  const clear = app.layout("role:button[Clear date]");
  expect(trigger).not.toBeNull();
  expect(clear).not.toBeNull();
  expect(clear!.x).toBeGreaterThanOrEqual(trigger!.x);
  expect(clear!.x + clear!.width).toBeLessThanOrEqual(trigger!.x + trigger!.width);
});

test("the time field edits segments", async () => {
  const app = await openDemo();
  await app.type("label:Meeting time", "1430");
  await app.waitUntil(() => app.value("label:Meeting time") === "14:30");
});

test("the tooltip shows its text on hover", async () => {
  const app = await open("./App.tsx", { width: 500, height: 1600, platform: "macos", clock: { time: new Date(2026, 9, 28, 12) } });
  await app.hover("text:Tooltip trigger");
  await app.waitFor("text:Semantic token tooltip");
});

test("the popover trigger toggles its panel", async () => {
  const app = await openDemo();
  await app.press("role:button[Open popover]");
  await app.waitFor("A themed Semi popover.");
  await app.press("role:button[Open popover]");
  await app.waitUntil(() => !app.shows("A themed Semi popover."));
});

test("the modal opens and closes through its actions", async () => {
  const app = await openDemo();
  await app.press("role:button[Open modal]");
  await app.waitFor("Semi Modal");
  expect(app.accessibility("role:dialog[Semi Modal]")?.role).toBe("dialog");
  await app.press("role:button[OK]");
  await app.waitUntil(() => !app.shows("Semi Modal"));
  await app.press("role:button[Open modal]");
  await app.waitFor("Semi Modal");
  await app.press("role:button[Close]");
  await app.waitUntil(() => !app.shows("Semi Modal"));
});

test("the dropdown chooses a menu item", async () => {
  const app = await openDemo();
  await app.press("role:button[Dropdown]");
  await app.waitFor("role:menuitem[Edit]");
  await app.press("role:menuitem[Edit]");
  await app.waitFor("Menu action: edit");
  await app.waitUntil(() => !app.shows("role:menuitem[Edit]"));
});

test("the drawer opens and closes through its actions", async () => {
  const app = await openDemo();
  await app.press("role:button[Open drawer]");
  await app.waitFor("A right-edge panel built on the native sheet primitive.");
  expect(app.accessibility("role:dialog[Semi Drawer]")?.role).toBe("dialog");
  expect(app.layout("id:semi-drawer-content")?.width).toBe(379);
  await app.press("role:button[Save]");
  await app.waitUntil(() => !app.shows("A right-edge panel built on the native sheet primitive."));
  await app.press("role:button[Open drawer]");
  await app.waitFor("Semi Drawer");
  await app.press("role:button[Close drawer]");
  await app.waitUntil(() => !app.shows("A right-edge panel built on the native sheet primitive."));
});

test("the drawer clears the phone safe-area inset", async () => {
  const app = await open("./App.tsx", {
    width: 390,
    height: 1600,
    safeArea: { top: 47, bottom: 34 },
    clock: { time: new Date(2026, 9, 28, 12) },
  });
  await app.press("role:button[Open drawer]");
  await app.waitFor("role:button[Close drawer]");
  expect(app.layout("role:button[Close drawer]")?.y).toBeGreaterThanOrEqual(47);
});

test("the drawer leaves backdrop visible on a narrow phone", async () => {
  const app = await open("./App.tsx", { width: 320, height: 900, clock: { time: new Date(2026, 9, 28, 12) } });
  await app.scroll("id:demo-root", 10000);
  await app.press("role:button[Open drawer]");
  await app.waitFor("role:button[Close drawer]");
  const content = app.layout("id:semi-drawer-content");
  expect(content?.x).toBeGreaterThan(30);
  expect((content?.x ?? 0) + (content?.width ?? 999)).toBeLessThanOrEqual(320);
});

test("the toaster shows and dismisses a Semi toast", async () => {
  const app = await openDemo();
  await app.press("role:button[Show toast]");
  await app.waitFor("Project saved");
  expect(app.accessibility("role:alert[Semi toast. Project saved]")?.name).toBe("Semi toast. Project saved");
  await app.press("role:button[Close toast]");
  await app.waitUntil(() => !app.shows("Project saved"));
});

test("overlay actions wrap within a phone-width viewport", async () => {
  const app = await open("./App.tsx", { width: 360, height: 800, clock: { time: new Date(2026, 9, 28, 12) } });
  await app.scroll("id:demo-root", 10000);
  for (const label of ["Dropdown", "Show toast", "Open modal", "Open drawer", "Open popover"]) {
    const box = app.layout(`role:button[${label}]`);
    expect(box?.clipped).toBe(false);
    expect((box?.x ?? 999) + (box?.width ?? 999)).toBeLessThanOrEqual(360);
  }
});

test("the macOS window reopens after its close button", async () => {
  const app = await open("./App.tsx", { width: 500, height: 1600, platform: "macos", clock: { time: new Date(2026, 9, 28, 12) } });
  expect(app.window("main").state()).not.toBeNull();
  await app.window("main").pressClose();
  await app.waitUntil(() => app.window("main").state() === null);
  await app.reopen();
  await app.waitUntil(() => app.window("main").state() !== null);
  await app.waitFor("Semi Design for NSH");
});

test("applies Semi light and dark background tokens", async () => {
  const light = await open("./App.tsx", { width: 500, height: 1600, clock: {}, colorScheme: "light" });
  const dark = await open("./App.tsx", { width: 500, height: 1600, clock: {}, colorScheme: "dark" });
  expect(light.viewStyle("id:demo-root")?.backgroundColor).toBe("#ffffffff");
  expect(dark.viewStyle("id:demo-root")?.backgroundColor).toBe("#16161aff");
  expect(light.viewStyle("role:button[Primary]")?.backgroundColor).toBe("#0064faff");
  expect(dark.viewStyle("role:button[Primary]")?.backgroundColor).toBe("#54a9ffff");
  expect(light.viewStyle("role:button[Loading]")?.backgroundColor).toBe("#2e32380d");
  expect(dark.viewStyle("role:button[Loading]")?.backgroundColor).toBe("#ffffff1f");
  expect(light.viewStyle("role:button[Disabled]")?.backgroundColor).toBe("#e6e8eaff");
  expect(dark.viewStyle("role:button[Disabled]")?.backgroundColor).toBe("#2e3238ff");
});
