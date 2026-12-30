# Changelog

## [1.1.12] - 2026-12-30

### Changed

- Corrected the notice and README about the old debug setting: a macOS build exported from RPG Maker MV can still contain it. Windows and Linux builds are not affected.
- If you released a macOS version of a game and used "Setup Debugger" of version 1.1.10 or earlier on it, remove the setting ("Remove it" or "Prepare for Release"), then export the macOS version again and replace the released one.

## [1.1.11] - 2026-12-30

### Changed

- Changed how the debugger is configured. Updating is recommended.
- The debug setting is no longer written into your project's `package.json`; it is used only while you debug. If an older version left one there, Dev Tools offers to remove it (with one click) when you open the project or set up the debugger, and "Prepare for Release" removes it as well. Your own arguments are kept.

## [1.1.10] - 2026-12-25

### Fixed

- **Note Tag Editor removed text from notes when saving.** Plain text, tags with spaces in the name (`<Passive State: 5>`) and tags in Japanese disappeared, also when nothing was changed. A save now changes only the tags you edited; everything else in the note and in the data file stays as it was
- Note Tag Editor: unchecking a tag now removes it, and typed values are no longer lost when a tag is added or removed
- Note Tag Editor: a note that RPG Maker MV changed after it was loaded is no longer overwritten
- **Setup Debugger replaced a `launch.json` that has comments** (the file VS Code creates has them). Your own configurations and comments are now kept
- Format Annotation keeps the indentation in `@help`, and no longer doubles a block written on one line
- Deleting a `.ts` plugin now moves its built `.js` to the trash instead of deleting it for good

## [1.1.9] - 2026-12-08

### Added

- TypeScript auto-build can now use esbuild: new setting `rmmv.typescript.builder` (`tsc` default, `esbuild`). esbuild only strips types, so rebuilds are much faster; output follows the same `tsconfig.json` layout as tsc (`rootDir` → `outDir`, `.js.map`, `"use strict"`), and the `/*:` / `/*~struct~` plugin annotation blocks are kept. Uses the project's own `node_modules/esbuild` when installed, otherwise the bundled `esbuild-wasm` (no network access) (suggested in rmmz-dev-tools#21 by @cursed-steven)
- New command **RMMV: Type Check TypeScript (tsc)** runs a one-off `tsc --noEmit` and shows type errors in the Problems panel
- The TypeScript build status bar item now shows the active builder

## [1.1.8] - 2026-04-04

### Added

- Struct annotation snippets `rmmv-struct` / `rmmv-struct-l10n` (JS and TS) for `/*~struct~TypeName:` blocks

## [1.1.7] - 2026-03-29

### Fixed

- Add `HTMLScriptElement` and `document.currentScript` types to avoid build errors with plugins such as PluginCommonBase
- Debugger setup supports macOS NW.js

## [1.1.6] - 2026-03-27

### Fixed

- Revert `RMMV_StorageManager` → `StorageManager` to match runtime name and prevent `ReferenceError`
- Remove `"DOM"` from generated tsconfig `lib` to avoid irreconcilable name conflicts with DOM globals
- Add `dom-rmmv.d.ts` providing essential DOM type declarations without conflicting `Window`/`StorageManager` globals

## [1.1.5] - 2026-03-26

### Fixed

- Comprehensive type fixes, conflict report ordering, auto-build persistence

## [1.1.4] - 2026-03-25

### Fixed

- Fix `Game_Action.itemTargetCandidates` return type to `(Game_Actor | Game_Enemy)[]`
- Add `Sprite.dy` and `Sprite.ry` properties used by `Sprite_Damage`
- Fix `Window.initialize` signature to allow `Window_Base` override
- Add `id` property to `RPG_MapInfo` type definition
- Add index signature to `Game_BattlerBase` and `TextManager` for dynamic access

### Changed

- Remove internal docs from repository

## [1.1.3] - 2026-03-24

### Fixed

- Add missing `@type` values: `icon`, `color` (MV 1.5.0+)
- Support multi-dimensional array types like `number[][]`

## [0.1.0] - 2026-03-17

### Added

- Annotation syntax highlighting for `/*:`, `/*:ja`, and `/*~struct~` blocks
- Context-aware `@tag` completion (scope-sensitive: top-level, @param, @command, @arg, struct)
- `@type` value completion with descriptions (22+ types including database and struct)
- Real-time annotation validation (unknown tags, invalid types, scope violations, type mismatches)
- Hover documentation for all annotation tags and type values
- IntelliSense one-click setup (`jsconfig.json` generation with MZ project detection)
- Debugger one-click setup (`launch.json` for NW.js, auto-repair of `package.json` chromium-args)
- Plugin template generator with interactive prompts
