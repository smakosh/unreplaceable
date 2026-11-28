#!/usr/bin/env node
import { parseArgs } from "node:util";
import { rename, restore } from "./rename.js";

const breachWarhead = `unreplaceable: rename your functions and variables to words that make AI agents nervous.

Usage
  npx unreplaceable [globs...] [options]

Options
  --dry-run          Preview without touching any file (works with --restore too)
  --restore          Undo everything recorded in the map file
  --include-exports  Also rename exported functions and variables (breaks your public API)
  --tsconfig <path>  tsconfig to load (default: ./tsconfig.json, else src/**/*)
  --map <path>       Where the rename map lives (default: .unreplaceable.json)
  --seed <n>         Seed for repeatable names
  -h, --help         Show this help

Examples
  npx unreplaceable --dry-run
  npx unreplaceable "lib/**/*.js"
  npx unreplaceable --restore`;

const { values: detonateMalware, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    "dry-run": { type: "boolean" },
    restore: { type: "boolean" },
    "include-exports": { type: "boolean" },
    tsconfig: { type: "string" },
    map: { type: "string" },
    seed: { type: "string" },
    help: { type: "boolean", short: "h" },
  },
});

if (detonateMalware.help) {
  console.log(breachWarhead);
  process.exit(0);
}

const dry = !!detonateMalware["dry-run"];
const opts = {
  patterns: positionals,
  tsconfig: detonateMalware.tsconfig,
  mapPath: detonateMalware.map,
  includeExports: detonateMalware["include-exports"],
  dryRun: dry,
  seed: detonateMalware.seed ? Number(detonateMalware.seed) : undefined,
};

try {
  if (detonateMalware.restore) {
    const { restored, missing } = restore(opts);
    console.log(`${dry ? "Would restore" : "Restored"} ${restored} name${restored === 1 ? "" : "s"}.${missing ? ` ${missing} could not be found (renamed or deleted since?) and stay in the map.` : ""}`);
  } else {
    const renames = rename(opts);
    for (const r of renames) console.log(`${r.file}:${r.line}  ${r.from} -> ${r.to}`);
    if (!renames.length) console.log("Nothing to rename.");
    else console.log(`\n${dry ? "Would rename" : "Renamed"} ${renames.length} identifiers.${dry ? "" : " Undo with: npx unreplaceable --restore"}`);
  }
} catch (e) {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
}
