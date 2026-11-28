import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const cli = join(root, "dist/cli.js");
const tsc = join(root, "node_modules/.bin/tsc");

const fixture = {
  "tsconfig.json": JSON.stringify({ compilerOptions: { target: "ES2022", module: "commonjs", strict: true, rootDir: "src", outDir: "out" }, include: ["src"] }),
  "src/math.ts": `const TAX_RATE = 0.25;

function round(value: number, digits = 2) {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

export function withTax(price: number) {
  const { total } = { total: price * (1 + TAX_RATE) };
  return round(total);
}
`,
  "src/index.ts": `import { withTax } from "./math";

function Receipt(items: number[]) {
  const lines = items.map((item, index) => \`#\${index + 1} \${withTax(item)}\`);
  const total = items.reduce((sum, item) => sum + withTax(item), 0);
  return [...lines, \`total \${total}\`].join("\\n");
}

const basket = [10, 19.99, 3];
console.log(Receipt(basket));
`,
};

function setup() {
  const dir = mkdtempSync(join(tmpdir(), "unreplaceable-"));
  for (const [path, body] of Object.entries(fixture)) {
    mkdirSync(join(dir, path, ".."), { recursive: true });
    writeFileSync(join(dir, path), body);
  }
  return dir;
}

const run = (dir) => {
  execFileSync(tsc, ["-p", "."], { cwd: dir });
  return execFileSync("node", ["out/index.js"], { cwd: dir, encoding: "utf8" });
};
const read = (dir) => Object.keys(fixture).map((p) => readFileSync(join(dir, p), "utf8"));

test("renames, still compiles and runs the same, then restores byte for byte", () => {
  const dir = setup();
  const before = run(dir);

  const out = execFileSync("node", [cli, "--seed", "42"], { cwd: dir, encoding: "utf8" });
  assert.match(out, /Renamed \d+ identifiers/);
  const [, math, index] = read(dir);
  for (const name of ["TAX_RATE", "round", "factor", "Receipt", "basket", "lines"]) {
    assert.doesNotMatch(math + index, new RegExp(`(?<![.\\w])${name}\\b`), `${name} should be renamed`);
  }
  assert.match(math, /export function withTax/, "exports stay untouched by default");
  assert.match(index, /function [A-Z][a-z]+[A-Z]/, "PascalCase stays PascalCase");
  assert.match(math, /const [A-Z]+_[A-Z_]+ = 0\.25/, "UPPER_SNAKE stays UPPER_SNAKE");
  assert.equal(run(dir), before, "behaviour is unchanged");

  const back = execFileSync("node", [cli, "--restore"], { cwd: dir, encoding: "utf8" });
  assert.match(back, /Restored \d+ names/);
  assert.deepEqual(read(dir), Object.values(fixture));
});

test("a glob run is restored by a bare --restore", () => {
  const dir = mkdtempSync(join(tmpdir(), "unreplaceable-"));
  const source = "function greet(name) {\n  const message = `hi ${name}`;\n  return message;\n}\nconsole.log(greet(\"you\"));\n";
  mkdirSync(join(dir, "lib"));
  writeFileSync(join(dir, "lib/app.js"), source);
  execFileSync("node", [cli, "lib/**/*.js"], { cwd: dir });
  assert.notEqual(readFileSync(join(dir, "lib/app.js"), "utf8"), source);
  execFileSync("node", [cli, "--restore"], { cwd: dir });
  assert.equal(readFileSync(join(dir, "lib/app.js"), "utf8"), source);
  assert.equal(existsSync(join(dir, ".unreplaceable.json")), false, "an empty map is removed");
});

test("entries that cannot be found stay in the map", () => {
  const dir = setup();
  execFileSync("node", [cli, "--seed", "1"], { cwd: dir });
  const map = JSON.parse(readFileSync(join(dir, ".unreplaceable.json"), "utf8"));
  const gone = map.renames.find((r) => r.file === "src/index.ts");
  const file = join(dir, gone.file);
  writeFileSync(file, readFileSync(file, "utf8").replaceAll(gone.to, "handEdited"));
  const out = execFileSync("node", [cli, "--restore"], { cwd: dir, encoding: "utf8" });
  assert.match(out, /1 could not be found/);
  const left = JSON.parse(readFileSync(join(dir, ".unreplaceable.json"), "utf8")).renames;
  assert.deepEqual(left.map((r) => r.to), [gone.to]);
});

test("--dry-run writes nothing", () => {
  const dir = setup();
  const out = execFileSync("node", [cli, "--dry-run"], { cwd: dir, encoding: "utf8" });
  assert.match(out, /Would rename \d+ identifiers/);
  assert.deepEqual(read(dir), Object.values(fixture));
  assert.equal(existsSync(join(dir, ".unreplaceable.json")), false);

  execFileSync("node", [cli], { cwd: dir });
  const renamed = read(dir);
  const map = readFileSync(join(dir, ".unreplaceable.json"), "utf8");
  const preview = execFileSync("node", [cli, "--restore", "--dry-run"], { cwd: dir, encoding: "utf8" });
  assert.match(preview, /Would restore \d+ names/);
  assert.deepEqual(read(dir), renamed, "--restore --dry-run leaves files alone");
  assert.equal(readFileSync(join(dir, ".unreplaceable.json"), "utf8"), map, "and keeps the map");
});
