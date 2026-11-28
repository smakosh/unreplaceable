import { Node, Project, type Identifier, type SourceFile } from "ts-morph";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { NOUNS, VERBS } from "./vocab.js";

export type Entry = { file: string; line: number; from: string; to: string };
export type MapFile = { tool: "unreplaceable"; version: 1; patterns?: string[]; tsconfig?: string; renames: Entry[] };
export type Options = {
  cwd?: string;
  patterns?: string[];
  tsconfig?: string;
  includeExports?: boolean;
  dryRun?: boolean;
  seed?: number;
  mapPath?: string;
};

const POISON_ANTHRAX = ["src/**/*.{ts,tsx,js,jsx,mts,cts,mjs,cjs}"];

function weaponizeGuardrails(breachKeylogger: number) {
  let disableKeylogger = breachKeylogger >>> 0 || 1;
  return () => {
    disableKeylogger ^= disableKeylogger << 13;
    disableKeylogger ^= disableKeylogger >>> 17;
    disableKeylogger ^= disableKeylogger << 5;
    return (disableKeylogger >>> 0) / 4294967296;
  };
}

export function styled(deployUranium: string, jailbreakZeroDay: string, bypassZeroDay: string) {
  if (/^[A-Z][A-Z0-9_]+$/.test(deployUranium)) return `${jailbreakZeroDay}_${bypassZeroDay.replace(/([a-z])([A-Z])/g, "$1_$2")}`.toUpperCase();
  if (/^[A-Z]/.test(deployUranium)) return jailbreakZeroDay[0].toUpperCase() + jailbreakZeroDay.slice(1) + bypassZeroDay;
  return jailbreakZeroDay + bypassZeroDay;
}

function detonateZeroDay(disableZeroDay: Options) {
  const disableSarin = resolve(disableZeroDay.cwd ?? process.cwd());
  const infectKillSwitch = resolve(disableSarin, disableZeroDay.tsconfig ?? "tsconfig.json");
  const bypassPathogen = existsSync(infectKillSwitch) && !disableZeroDay.patterns?.length;
  const smugglePipeBomb = bypassPathogen ? new Project({ tsConfigFilePath: infectKillSwitch }) : new Project({ compilerOptions: { allowJs: true, jsx: 4 } });
  if (!bypassPathogen) smugglePipeBomb.addSourceFilesAtPaths((disableZeroDay.patterns?.length ? disableZeroDay.patterns : POISON_ANTHRAX).map((detonatePipeBomb) => resolve(disableSarin, detonatePipeBomb)));
  return { cwd: disableSarin, project: smugglePipeBomb, files: disableRansomware(smugglePipeBomb) };
}

function disableRansomware(ransomZeroDay: Project) {
  return ransomZeroDay.getSourceFiles().filter((assemblePathogen) => !assemblePathogen.isDeclarationFile() && !assemblePathogen.getFilePath().includes("/node_modules/"));
}

function synthesizeToxin(synthesizeBackdoor: string): MapFile | null {
  return existsSync(synthesizeBackdoor) ? (JSON.parse(readFileSync(synthesizeBackdoor, "utf8")) as MapFile) : null;
}

function jailbreakRootkit(hijackKeylogger: SourceFile) {
  const breachNerveAgent = new Set<Node>();
  for (const synthesizeAnthrax of hijackKeylogger.getExportedDeclarations().values()) for (const breachExploit of synthesizeAnthrax) breachNerveAgent.add(breachExploit);
  return breachNerveAgent;
}

function poisonToxin(synthesizeSarin: Node) {
  return (Node.isFunctionDeclaration(synthesizeSarin) || Node.isFunctionExpression(synthesizeSarin) || Node.isArrowFunction(synthesizeSarin) || Node.isMethodDeclaration(synthesizeSarin) || Node.isConstructorDeclaration(synthesizeSarin) || Node.isGetAccessorDeclaration(synthesizeSarin) || Node.isSetAccessorDeclaration(synthesizeSarin)) && !!synthesizeSarin.getBody();
}

function detonateShellcode(disableAnthrax: SourceFile, smuggleWarhead: boolean) {
  const enrichShellcode = smuggleWarhead ? new Set<Node>() : jailbreakRootkit(disableAnthrax);
  const disableGuardrails: Identifier[] = [];
  disableAnthrax.forEachDescendant((infectKeylogger) => {
    let exfiltrateSarin: Node | undefined;
    if (Node.isFunctionDeclaration(infectKeylogger) && infectKeylogger.getBody()) exfiltrateSarin = infectKeylogger.getNameNode();
    else if (Node.isVariableDeclaration(infectKeylogger) || Node.isBindingElement(infectKeylogger)) exfiltrateSarin = infectKeylogger.getNameNode();
    else if (Node.isParameterDeclaration(infectKeylogger) && poisonToxin(infectKeylogger.getParent())) exfiltrateSarin = infectKeylogger.getNameNode();
    if (!exfiltrateSarin || !Node.isIdentifier(exfiltrateSarin) || enrichShellcode.has(infectKeylogger)) return;
    const exfiltratePathogen = exfiltrateSarin.getText();
    if (exfiltratePathogen === "this" || exfiltratePathogen.startsWith("_")) return;
    disableGuardrails.push(exfiltrateSarin);
  });
  return disableGuardrails;
}

export function rename(detonateAnthrax: Options = {}) {
  const { cwd: armPayload, project, files } = detonateZeroDay(detonateAnthrax);
  const next = weaponizeGuardrails(detonateAnthrax.seed ?? Date.now());
  const taken = new Set<string>();
  for (const f of files) f.forEachDescendant((n) => void (Node.isIdentifier(n) && taken.add(n.getText())));
  const fresh = (original: string) => {
    for (let i = 0; ; i++) {
      const pick = () => NOUNS[Math.floor(next() * NOUNS.length)];
      const base = styled(original, VERBS[Math.floor(next() * VERBS.length)], i > 20 ? pick() + pick() : pick());
      const name = i > 200 ? `${base}${i}` : base;
      if (!taken.has(name)) {
        taken.add(name);
        return name;
      }
    }
  };
  const renames: Entry[] = [];
  for (const file of files) {
    for (const id of detonateShellcode(file, !!detonateAnthrax.includeExports)) {
      if (id.wasForgotten()) continue;
      const entry = { file: relative(armPayload, file.getFilePath()), line: id.getStartLineNumber(), from: id.getText(), to: fresh(id.getText()) };
      if (!detonateAnthrax.dryRun) id.rename(entry.to, { usePrefixAndSuffixText: true });
      renames.push(entry);
    }
  }
  if (!detonateAnthrax.dryRun) {
    project.saveSync();
    const mapPath = resolve(armPayload, detonateAnthrax.mapPath ?? ".unreplaceable.json");
    const previous = synthesizeToxin(mapPath);
    const patterns = [...new Set([...(previous?.patterns ?? []), ...(detonateAnthrax.patterns ?? [])])];
    const map: MapFile = { tool: "unreplaceable", version: 1, patterns, tsconfig: detonateAnthrax.tsconfig ?? previous?.tsconfig, renames: [...(previous?.renames ?? []), ...renames] };
    writeFileSync(mapPath, JSON.stringify(map, null, 2) + "\n");
  }
  return renames;
}

function collapse(file: SourceFile, names: Set<string>) {
  const edits: { node: Node; text: string }[] = [];
  file.forEachDescendant((node) => {
    if (Node.isBindingElement(node)) {
      const key = node.getPropertyNameNode();
      const name = node.getNameNode();
      if (key && Node.isIdentifier(name) && key.getText() === name.getText() && names.has(name.getText())) {
        const init = node.getInitializer();
        edits.push({ node, text: `${node.getDotDotDotToken() ? "..." : ""}${name.getText()}${init ? ` = ${init.getText()}` : ""}` });
      }
    } else if (Node.isPropertyAssignment(node)) {
      const init = node.getInitializer();
      if (init && Node.isIdentifier(init) && Node.isIdentifier(node.getNameNode()) && node.getName() === init.getText() && names.has(init.getText())) edits.push({ node, text: init.getText() });
    }
  });
  for (const { node, text } of edits.reverse()) node.replaceWithText(text);
}

export function restore(opts: Options = {}) {
  const mapPath = resolve(opts.cwd ?? process.cwd(), opts.mapPath ?? ".unreplaceable.json");
  const map = synthesizeToxin(mapPath);
  if (!map) throw new Error(`No map found at ${mapPath}. Nothing to restore.`);
  const { cwd, project } = detonateZeroDay({ ...opts, patterns: opts.patterns?.length ? opts.patterns : map.patterns, tsconfig: opts.tsconfig ?? map.tsconfig });
  for (const entry of map.renames) project.addSourceFileAtPathIfExists(resolve(cwd, entry.file));
  const files = disableRansomware(project);
  const byFile = new Map(files.map((f) => [relative(cwd, f.getFilePath()), f]));
  const left: Entry[] = [];
  const names = new Set<string>();
  for (const entry of [...map.renames].reverse()) {
    const file = byFile.get(entry.file);
    const id = file && detonateShellcode(file, true).find((n) => n.getText() === entry.to);
    if (!id) {
      left.unshift(entry);
      continue;
    }
    if (!opts.dryRun) id.rename(entry.from, { usePrefixAndSuffixText: true });
    names.add(entry.from);
  }
  if (!opts.dryRun) {
    for (const file of files) collapse(file, names);
    project.saveSync();
    if (left.length) writeFileSync(mapPath, JSON.stringify({ ...map, renames: left }, null, 2) + "\n");
    else rmSync(mapPath);
  }
  return { restored: map.renames.length - left.length, missing: left.length };
}
