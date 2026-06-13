# Blockbound Survival

`Blockbound Survival` is a playable original 2D sandbox survival game built for this workspace. It includes a browser-playable version and a GDevelop 5 project file generated from the same runtime.

## Open and Play

- Browser version: open `index.html`
- GDevelop version: open `game.json` in GDevelop 5 and preview the `MainMenu` scene

## Controls

- `A` / `D`: move
- `Space`: jump
- `Shift`: sprint
- Left mouse: mine blocks or attack enemies
- Right mouse: place selected block or use food/potion
- `E`: inventory and crafting
- `Q`: drop selected hotbar item
- `1`-`9`: select hotbar slot
- `F`: interact with crafting tables, furnaces, chests, NPC, arenas, and portals
- `Tab`: objectives
- `Esc`: pause
- `F5`: quick save

## Notes

The game now looks for matching files in the local `textures` folder first. If an imported texture is missing or cannot be matched, the runtime falls back to generated pixel-art placeholders so the game still runs.

## Progression

The intended progression is now:

`wood -> stone -> iron -> crystal -> shadow -> final boss`

Boss gates add milestones inside that path: King Slime Ancient, Iron Golem Guardian, Crystal Dragon, then the Shadow Overlord through the final portal.

## Inventory and Crafting

- `E` opens basic crafting with a recipe-book panel.
- Standing near a crafting table and pressing `F` opens Crafting Table mode with table recipes unlocked.
- Standing near a furnace and pressing `F` opens Furnace mode with input, fuel, progress, and output slots.
- Recipes now have categories, discovery requirements, station locks, ingredient previews, Craft 1, and Craft Max.
- Furnace recipes use fuel from coal, wood logs, or planks. Smelted output stays in the furnace output slot until collected.
- Item tooltips include type, category, description, damage, mining power, defense, hunger restoration, placeable block info, and rarity.

## Hunger Balance

- Idle: about 1 hunger per 90 seconds.
- Walking: about 1 hunger per 60 seconds.
- Sprinting: about 1 hunger per 12 seconds.
- Mining: about 1 hunger per 25 mined blocks, with a slow backup drain while holding mine.
- Combat: about 1 hunger per 10 attacks.
- Starvation: 2 health every 10 seconds; Easy mode starvation stops at 10 health.
- Respawn: at least 70 health, 60 hunger, 70 stamina, and 5 seconds of protection.

## Graphics

The game supports two texture packs: `Imported` and `Default`. Imported mode uses matched assets from `textures` for blocks, item icons, HUD hearts/hunger, recipe slots, boss bars, buttons, panels, clouds, the sun, player/enemy textures, and menu previews. Default mode uses generated pixel-art fallbacks.

Graphics settings include texture style, texture pack, lighting, particles, FPS display, UI scale, resolution scale, screen shake, fullscreen, and accessibility options.

## Worlds and Saves

Saves are now stored as separate worlds instead of one hardcoded slot. The world list tracks world name, ID, seed, last played date, game mode, difficulty, days survived, health/hunger, texture pack, imported status, and a generated thumbnail.

Worlds can be created, loaded, renamed, duplicated, deleted with confirmation, exported to JSON, and imported from pasted text or a `.json` file. Each world keeps a backup save so corrupt data can fall back safely.

The Create World menu supports name, seed, game mode, difficulty, world size, structures, starting chest, keep inventory, cheats, and texture pack. The pause menu includes save, world settings, controls, graphics, audio, export, and return-to-menu confirmation.

## Verification

- Runtime self-test: open `tools/selftest.html`
- The self-test checks world boot, spawn health, generated textures, texture reporting, hunger drain, eating, starvation, stacking, Craft Max, station-locked recipes, recipe categories, furnace smelting/output collection, boss gates, boss death, continuous damage, death/respawn, placement safety, enemy spawn safety, objective order, separate multi-world saves, export validation, import listing, and save/load.
