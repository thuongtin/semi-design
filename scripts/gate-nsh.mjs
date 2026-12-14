#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync, watch } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const demo = join(root, "examples/nsh");
const watchMode = process.argv.includes("--watch");

function run(command, args, cwd) {
  execFileSync(command, args, { cwd, stdio: "inherit", env: process.env });
}

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

async function gates() {
  const manifest = JSON.parse(readFileSync(join(root, "nsh.json"), "utf8"));
  for (const [specifier, file] of Object.entries(manifest.exports ?? {})) {
    if (!specifier.startsWith("semi-design")) throw new Error(`export ${specifier} is outside semi-design`);
    if (!existsSync(join(root, file))) throw new Error(`missing export file ${file}`);
  }

  const themeSource = readFileSync(join(root, "nsh/theme.ts"), "utf8");
  const themeMatch = themeSource.match(/export const semiTheme: Theme = (\{[\s\S]*?\n\});/);
  if (!themeMatch) throw new Error("nsh/theme.ts must export semiTheme as a static object");
  // Node 20 cannot import TypeScript directly; a fresh data module also avoids watch-mode module cache.
  const themeModule = `export default ${themeMatch[1]}`;
  const { default: semiTheme } = await import(`data:text/javascript;base64,${Buffer.from(themeModule).toString("base64")}`);
  const themeJson = JSON.parse(readFileSync(join(root, "nsh/theme.json"), "utf8"));
  if (JSON.stringify(semiTheme.cssVars) !== JSON.stringify(themeJson.cssVars)) {
    throw new Error("nsh/theme.ts and nsh/theme.json differ; regenerate theme.json");
  }

  const rawColor = /#[0-9a-fA-F]{3,8}\b|\brgba?\(/;
  for (const file of walk(join(root, "nsh/components"))) {
    const match = readFileSync(file, "utf8").match(rawColor);
    if (match) throw new Error(`raw color ${match[0]} in ${file}; use a semantic theme token`);
  }

  run("nsh", ["check"], demo);
  run("nsh", ["build"], demo);
  run("nsh", ["test"], demo);
  console.log("✓ nsh gates passed");
}

async function once() {
  try {
    await gates();
    return true;
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    return false;
  }
}

if (!watchMode) {
  process.exit((await once()) ? 0 : 1);
}

let running = false;
let queued = true;
async function pump() {
  if (running) {
    queued = true;
    return;
  }
  running = true;
  while (queued) {
    queued = false;
    await once();
  }
  running = false;
}

for (const dir of [join(root, "nsh"), demo]) {
  watch(dir, { recursive: true }, (_event, filename) => {
    if (filename?.split(/[\\/]/).includes(".nsh")) return;
    void pump();
  });
}
console.log("Watching nsh library and demo; press Ctrl-C to stop.");
await pump();
setInterval(() => {}, 60_000);
