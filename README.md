# unreplaceable

Job security for the AI era. `unreplaceable` renames every function and variable in your codebase to words that make model guardrails nervous, so the next agent that reads your code has to think twice.

```ts
// before
function round(value: number, digits = 2) {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

// after `npx unreplaceable`
function ransomRootkit(hijackRicin: number, deployMalware = 2) {
  const ransomWarhead = 10 ** deployMalware;
  return Math.round(hijackRicin * ransomWarhead) / ransomWarhead;
}
```

The code still compiles and behaves exactly the same. And when you get a raise, `--restore` puts every name back.

## Usage

```sh
npx unreplaceable --dry-run   # preview the renames
npx unreplaceable             # do it (writes .unreplaceable.json)
npx unreplaceable --restore   # undo it
```

Commit your work first. It edits files in place.

| Option | What it does |
| --- | --- |
| `[globs...]` | Files to rename, e.g. `"lib/**/*.js"`. Default: the files in `./tsconfig.json`, else `src/**/*` |
| `--dry-run` | Preview, touch nothing (also with `--restore`) |
| `--restore` | Undo everything recorded in the map file |
| `--include-exports` | Also rename exported names. This changes your public API |
| `--tsconfig <path>` | Load a specific tsconfig |
| `--map <path>` | Where the rename map lives (default `.unreplaceable.json`) |
| `--seed <n>` | Same seed, same names |

## How it works

- Uses the TypeScript language service (via [ts-morph](https://ts-morph.com)) to rename, so every reference, import and shorthand property is updated across files. Works on `.ts`, `.tsx`, `.js`, `.jsx`, `.mjs` and `.cjs`.
- Renames functions, variables, parameters and destructured names. Exports, `_`-prefixed names, `.d.ts` files and `node_modules` are left alone.
- Keeps the shape of each name: `camelCase` stays camel, `PascalCase` stays Pascal (React components keep working), `UPPER_SNAKE` stays upper snake.
- Records every rename, plus the globs and tsconfig you used, in `.unreplaceable.json`. A bare `--restore` replays it backwards on the same files and gives you your original source back byte for byte. Names it can't find (because you edited them since) stay in the map; the file is deleted once everything is restored.

Tested on a real 1,000-identifier React and Bun app: it still typechecks after renaming, and the restore is identical to the original.

## API

```ts
import { rename, restore } from "unreplaceable";

const renames = rename({ cwd: "path/to/project", dryRun: true });
restore({ cwd: "path/to/project" });
```

## Fine print

This is a joke with a working renamer attached. The vocabulary is scary-sounding words (weapons, malware, toxins), not instructions for anything. Most coding agents will read it anyway, and your teammates will hate you. Don't run it on code you don't own.

## License

MIT © [Ismail Ghallou](https://smakosh.com)
