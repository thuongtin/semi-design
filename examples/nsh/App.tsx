import { mount, Scroll, setTheme, signal, Text, View, type JSX } from "nsh";
import { Application, Window } from "nsh/desktop";
import {
  AutoComplete,
  Avatar,
  Carousel,
  Badge,
  Breadcrumb,
  Banner,
  Button,
  Card,
  Calendar,
  Checkbox,
  Collapse,
  CollapseHeader,
  CollapseItem,
  CollapsePanel,
  CollapseTrigger,
  DatePicker,
  Divider,
  Drawer,
  Dropdown,
  Field,
  Icon,
  Input,
  Link,
  Modal,
  NumberInput,
  Pagination,
  Popover,
  Progress,
  Radio,
  RadioGroup,
  Select,
  Slider,
  Steps,
  Switch,
  Tab,
  Table,
  Tabs,
  Tag,
  TextArea,
  TimeField,
  Toast,
  Toaster,
  Tree,
  Tooltip,
  Typography,
  type DatePickerValue,
} from "semi-design";
import { semiTheme } from "semi-design/theme";

setTheme(semiTheme);

const mainWindowOpen = signal(true);
Application.on("reopen", () => mainWindowOpen.set(true));

const selectOptions = [
  { value: "semi", title: "Semi Design" },
  { value: "nsh", title: "Native Shell" },
  { value: "rust", title: "Rust", disabled: true },
];

function Section(props: { title: string; children: JSX.Element }) {
  return (
    <View class="gap-3">
      <Text class="text-lg font-semibold text-foreground">{props.title}</Text>
      {props.children}
    </View>
  );
}

function App() {
  const checked = signal(true);
  const radio = signal("a");
  const switched = signal(true);
  const selected = signal<string | null>("semi");
  const auto = signal<string | null>(null);
  const autoOpen = signal(false);
  const seats = signal<number | null>(2);
  const due = signal<DatePickerValue>(null);
  const meeting = signal<string | null>("09:00");
  const slider = signal(40);
  const slide = signal(0);
  const tab = signal("overview");
  const page = signal(2);
  const step = signal(0);
  const treeExpanded = signal(["components"]);
  const treeSelected = signal<string | null>("input");
  const tableSort = signal<{ key: string; direction?: "ascending" | "descending" } | null>(null);
  const open = signal(false);
  const modal = signal(false);
  const drawer = signal(false);
  const menuAction = signal("none");
  const collapse = signal(["one"]);

  const tableRows = [
    { name: "Input", kind: "Form", status: "Stable" },
    { name: "Table", kind: "Data", status: "New" },
    { name: "Modal", kind: "Feedback", status: "Stable" },
  ];
  const sortedTableRows = () => {
    const sort = tableSort();
    if (!sort) return tableRows;
    return [...tableRows].sort((a, b) => {
      const result = a.name.localeCompare(b.name);
      return sort.direction === "descending" ? -result : result;
    });
  };

  return (
    <View style={{ flex: 1 }} class="bg-background">
      <Scroll testID="demo-root" class="flex-1 bg-background" contentClass="gap-8 p-6 pb-12" onScroll={() => autoOpen.set(false)}>
      <View class="gap-2">
        <Text class="text-2xl font-bold text-foreground">Semi Design for NSH</Text>
        <Text class="text-sm text-muted-foreground">A styled component library built on nsh/base behavior.</Text>
      </View>

      <Banner type="primary" title="TSX nshm" description="Components consume semantic theme tokens and native controls." />

      <Section title="Buttons">
        <View class="flex-row flex-wrap gap-3">
          <Button theme="solid" onPress={() => {}}>Primary</Button>
          <Button type="secondary" theme="light" onPress={() => {}}>Secondary</Button>
          <Button type="danger" theme="outline" onPress={() => {}}>Danger</Button>
          <Button type="warning" theme="borderless" onPress={() => {}}>Warning</Button>
          <Button loading onPress={() => {}}>Loading</Button>
          <Button disabled onPress={() => {}}>Disabled</Button>
        </View>
      </Section>

      <Section title="Forms">
        <View class="max-w-md gap-4">
          <Field label="Project name" placeholder="semi-design" help="Native input with Semi's filled well." />
          <Input placeholder="Search" prefix={<Icon name="search" size={14} />} />
          <AutoComplete
            accessibilityLabel="Component search"
            data={["Input", "Table", "Modal"]}
            value={auto()}
            onChange={({ value }) => auto.set(value)}
            open={autoOpen()}
            onOpenChange={({ open }) => autoOpen.set(open)}
            placeholder="Type a component"
            cleanable
          />
          <Text class="text-xs text-muted-foreground">AutoComplete: {auto() ?? "none"}</Text>
          <TextArea placeholder="Several lines" rows={3} />
          <NumberInput accessibilityLabel="Seats" value={seats()} min={1} max={8} onChange={({ value }) => seats.set(value)} />
          <DatePicker accessibilityLabel="Due date" value={due()} onChange={({ value }) => due.set(value)} placeholder="Pick a date" cleanable />
          <TimeField accessibilityLabel="Meeting time" value={meeting()} onChange={({ value }) => meeting.set(value)} />
          <Select
            accessibilityLabel="Framework"
            optionList={selectOptions}
            value={selected()}
            onChange={({ value }) => selected.set(value)}
            placeholder="Choose a framework"
            cleanable
            searchable
          />
        </View>
      </Section>

      <Section title="Controls">
        <Checkbox checked={checked()} onChange={({ checked: next }) => checked.set(next)} label="Checked" extra="Controlled by a signal" />
        <RadioGroup accessibilityLabel="Choices" direction="horizontal">
          <Radio checked={radio() === "a"} onChange={() => radio.set("a")} label="Choice A" />
          <Radio checked={radio() === "b"} onChange={() => radio.set("b")} label="Choice B" />
        </RadioGroup>
        <Switch checked={switched()} onChange={({ checked: next }) => switched.set(next)} label="Enabled" />
        <Slider accessibilityLabel="Volume" value={slider()} onChange={({ value }) => slider.set(value as number)} min={0} max={100} label="Volume" showValue />
      </Section>

      <Section title="Display">

        <Typography.Title heading={3}>Typography samples</Typography.Title>
        <Typography.Paragraph type="secondary">Semantic text styles use the same foreground scale as Semi.</Typography.Paragraph>
        <Typography.Text code>semiTheme</Typography.Text>
        <View class="flex-row flex-wrap items-center gap-3">
          <Tag color="primary">Primary</Tag>
          <Tag color="success">Success</Tag>
          <Tag color="warning">Warning</Tag>
          <Tag color="danger">Danger</Tag>
          <Badge count={8} />
          <Avatar name="Semi Design" />
        </View>
        <Progress value={slider()} accessibilityLabel="Demo progress" />
        <Carousel accessibilityLabel="Feature carousel" class="h-32 w-full max-w-md" activeIndex={slide()} onChange={(index) => slide.set(index)}>
          <View class="h-full items-center justify-center bg-primary"><Text class="font-semibold text-primary-foreground">Input</Text></View>
          <View class="h-full items-center justify-center bg-secondary"><Text class="font-semibold text-secondary-foreground">Table</Text></View>
          <View class="h-full items-center justify-center bg-warning"><Text class="font-semibold text-white">Feedback</Text></View>
        </Carousel>
        <Text class="text-xs text-muted-foreground">Carousel slide: {slide() + 1}</Text>
        <Calendar testID="demo-calendar" defaultMonth="2026-09-01" />
        <Divider />
        <Card title="Card title" extra={<Tag color="success">Stable</Tag>}>
          <Text class="text-sm text-muted-foreground">Cards use the popover/card surface tokens and Semi's medium radius.</Text>
        </Card>
      </Section>

      <Section title="Navigation">
        <Tabs accessibilityLabel="Demo sections">
          <Tab selected={tab() === "overview"} onPress={() => tab.set("overview")}>Overview</Tab>
          <Tab selected={tab() === "spec"} onPress={() => tab.set("spec")}>Spec</Tab>
          <Tab selected={tab() === "tokens"} onPress={() => tab.set("tokens")}>Tokens</Tab>
        </Tabs>
        <Text class="text-sm text-muted-foreground">Current tab: {tab()}</Text>
        <Pagination page={page()} totalPages={8} onChange={({ page: next }) => page.set(next)} accessibilityLabel="Demo pages" />
        <Link href="https://github.com/thuongtin/semi-design">Semi Design repository</Link>

        <Breadcrumb
          routes={[
            { name: "Home", href: "https://semi.design" },
            { name: "Components", href: "https://semi.design/en-US/start/overview" },
            { name: "Semi Design" },
          ]}
        />
        <Steps
          items={[
            { title: "Create", description: "Project" },
            { title: "Validate", description: "Schema" },
            { title: "Publish", description: "Library" },
          ]}
          current={step()}
          onChange={({ index }) => step.set(index)}
        />
        <Text class="text-xs text-muted-foreground">Current step: {step() + 1}</Text>


        <Table
          accessibilityLabel="Component table"
          class="h-44"
          columns={[
            { key: "name", title: "Name", width: 140, sortable: true },
            { key: "kind", title: "Kind", width: 120 },
            { key: "status", title: "Status", width: 120 },
          ]}
          dataSource={sortedTableRows()}
          sort={tableSort()}
          onSortChange={({ sort }) => tableSort.set(sort)}
          rowSelectable={false}
        />
        <Tree
          accessibilityLabel="Component tree"
          items={[
            { id: "components", label: "Components", children: [
              { id: "input", label: "Input" },
              { id: "button", label: "Button" },
            ] },
            { id: "navigation", label: "Navigation", children: [
              { id: "steps", label: "Steps" },
            ] },
          ]}
          expanded={treeExpanded()}
          selected={treeSelected()}
          onExpandedChange={({ expanded }) => treeExpanded.set(expanded)}
          onSelectedChange={({ selected }) => treeSelected.set(selected)}
        />
        <Text class="text-xs text-muted-foreground">Tree selection: {treeSelected()}</Text>


      </Section>

      <Section title="Disclosure and overlays">
        <Collapse value={collapse()} onChange={({ value }) => collapse.set(value)}>
          <CollapseItem value="one">
            <CollapseHeader>
              <CollapseTrigger>What is converted?</CollapseTrigger>
            </CollapseHeader>
            <CollapsePanel>Theme tokens, styled controls, native behavior and headless tests.</CollapsePanel>
          </CollapseItem>
        </Collapse>
        <View class="flex-row flex-wrap gap-3">
          <Button
            theme="outline"
            type="tertiary"
            tooltip={<Tooltip>Semantic token tooltip</Tooltip>}
          >
            Tooltip trigger
          </Button>
          <Dropdown
            menu={[
              { id: "edit", label: "Edit" },
              { id: "copy", label: "Copy" },
              { separator: true },
              { id: "delete", label: "Delete", destructive: true },
            ]}
            onSelect={({ id }) => menuAction.set(id)}
            trigger={<Button type="tertiary" theme="light">Dropdown</Button>}
          />
          <Button
            type="tertiary"
            theme="light"
            onPress={() => Toast.success("Project saved", { title: "Semi toast", action: "Undo" })}
          >
            Show toast
          </Button>
          <Button type="tertiary" theme="light" onPress={() => modal.set(true)}>Open modal</Button>
          <Button type="tertiary" theme="light" onPress={() => drawer.set(true)}>Open drawer</Button>
          <Popover
            open={open()}
            onOpenChange={({ open: next }) => open.set(next)}
            trigger={<Button type="tertiary" theme="light">Open popover</Button>}
          >
            <Text class="text-sm text-popover-foreground">A themed Semi popover.</Text>
          </Popover>
        </View>
        <Text class="text-xs text-muted-foreground">Menu action: {menuAction()}</Text>


        <Drawer
          open={drawer()}
          title="Semi Drawer"
          onCancel={() => drawer.set(false)}
          onOpenChange={({ open: next }) => drawer.set(next)}
          footer={
            <View class="flex-row justify-end gap-2">
              <Button type="tertiary" theme="light" onPress={() => drawer.set(false)}>Cancel</Button>
              <Button onPress={() => drawer.set(false)}>Save</Button>
            </View>
          }
        >
          <Text class="text-sm text-foreground">A right-edge panel built on the native sheet primitive.</Text>
        </Drawer>

        <Modal
          open={modal()}
          title="Semi Modal"
          description="A centered native dialog using overlay tokens."
          onCancel={() => modal.set(false)}
          onOpenChange={({ open: next }) => modal.set(next)}
          footer={
            <View class="flex-row justify-end gap-2">
              <Button type="tertiary" theme="light" onPress={() => modal.set(false)}>Cancel</Button>
              <Button onPress={() => modal.set(false)}>OK</Button>
            </View>
          }
        >
          <Text class="text-sm text-foreground">Dialog content stays composable.</Text>
        </Modal>
      </Section>
      </Scroll>
      <Toaster />
    </View>
  );
}

mount(() => (
  <Window id="main" open={mainWindowOpen()} onOpenChange={({ open }) => mainWindowOpen.set(open)}>
    {App}
  </Window>
));
