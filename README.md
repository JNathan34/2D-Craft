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

The Create World menu now uses a Bedrock-style layout with a top back bar, left preview/sidebar tabs, a green Create button, and right-side settings panels. It supports name, seed, game mode, difficulty, world size, structures, starting chest, keep inventory, cheats, and texture pack. The pause menu includes save, world settings, controls, graphics, audio, export, and return-to-menu confirmation.

## Multiplayer

Room-code multiplayer now has a working client and relay. Local preview uses a same-browser fallback for quick testing; deployed internet play uses the Cloudflare Worker in `worker/multiplayer-worker.js`.

- Host Room starts a shared world and gives a code.
- Join Code connects to that code, receives the host world, shows remote players, and syncs mined/placed blocks and background walls.
- Deploy the Worker with the config in `worker/wrangler.toml`, then route `/api/multiplayer` to it or set `window.BLOCKBOUND_MULTIPLAYER_URL` before loading `src/blockbound.js`.

## Verification

- Runtime self-test: open `tools/selftest.html`
- The self-test checks world boot, spawn health, generated textures, texture reporting, hunger drain, eating, starvation, stacking, Craft Max, station-locked recipes, recipe categories, furnace smelting/output collection, boss gates, boss death, continuous damage, death/respawn, placement safety, enemy spawn safety, objective order, separate multi-world saves, export validation, import listing, and save/load.

- Worlds screen rethemed to match the Play/Settings dark pixel UI. The small button next to Create New is now an Import button for world files.

Latest update:

- Create/Edit World screens: fixed right-side clipping, reserved scrollbar spacing, and increased menu scroll ranges.
- Export naming now increments: 1_Blockbound.zip, 2_Blockbound.zip, 3_Blockbound.zip, etc.

Latest update:
- Fixed copper and gold armour inventory icons to use the Minecraft texture files from `textures/item/` instead of fallback coloured shapes.

Patch 5 changes:
- Added Terraria-style background wall items for eligible building blocks. Walls place behind blocks, do not block movement, save/load with worlds, show with a dim back-layer look, and can be mined back when the foreground tile is empty.
- Added wall crafting recipes: 1 normal building block -> 4 matching background walls.
- Player no longer creates light by default at night; light comes from a Head Torch helmet, torch in offhand, or placed light blocks.
- Added craftable Head Torch item.
- Dragon Crystal now uses the End Crystal texture.
- Creative inventory deletes a held mouse item if clicked back into the creative item grid.

Patch 6 changes:
- Fixed underground random light splodges by removing the free player glow and stopping hidden light blocks behind stone from lighting through walls.
- Player light now only comes from an equipped Head Torch or a torch in the offhand.
- Placed light blocks still work, but only when exposed/visible instead of glowing through buried terrain.

Patch 7 changes:
- Background walls now render with the full normal block texture and only a small dark overlay instead of being transparent.
- Wall items now have a green outline in inventory/creative menus so they are easy to identify.
- Creative inventory now uses mouse-wheel scrolling/pages instead of Prev/Next buttons.
- Search bar now only appears on the Search tab. Other tabs show their full category without search filtering.
- Adjusted Search tab spacing so the search bar and item grid sit cleaner.

Latest update:
- Updated the Head Torch to use the new uploaded `head_torch.png` icon in both Minecraft texture-pack mode and Default texture mode.


Patch 9 changes:
- Worn armour now renders in separate helmet, chestplate, leggings, and boots layers on the player and inventory preview.
- Head Torch now appears on the character when equipped.
- Head Torch and offhand torch light only turn on at night or underground.
- Player light is smaller and warmer/yellow instead of a giant blue fog circle.
- New worlds generate natural underground background walls behind caves/terrain.
- Background wall rendering is about 10% darker than the normal block texture with a small depth bevel.

Patch 10 changes:
- Weather now respects enclosed spaces: rain and storms only draw where the sky can reach.
- Foreground blocks act like roofs; background wall blocks do not block rain.
- Storm flashes and weather darkness no longer apply while the player is fully sheltered.

Patch 11 changes:
- Added hammer tools for wall mining: wooden, stone, iron, gold, crystal, and shadow hammers.
- Background wall blocks can now only be broken using hammers.
- Improved player rendering with clearer arms, better held-item placement, and armour pieces matching the worn armour system.
- Inventory character previews now use the same improved armour/held-item character renderer.
- Wall blocks now have connected 1px darker edge borders where they meet open space or solid foreground blocks.
- Character feet now render flush with the floor block.

Patch 12 changes:
- Reworked worn armour rendering so helmet, chestplate, leggings, and boots are visually distinct while the player face stays visible.
- Head Torch now renders as a golden helmet with a small white/yellow lamp square.
- Natural cave background walls no longer use cobbled deepslate or polished andesite. Stone-level backgrounds use stone/gravel/andesite; deepslate-level backgrounds use plain deepslate.
- Background walls now have stronger depth/shadow edging.
- Added user-provided Minecraft-style textures for anvil, chest, and enchanting table assets.

## 14_Blockbound.zip

- Changed wall depth shading so it only draws on the bottom edge.
- Removed the side/top wall seams that made wall blocks look like every tile had a full border.
- Made the bottom wall shadow darker, including on dark underground walls.


## Patch 15
- Inverted door visuals: closed doors now render as a thin edge-on door, while open doors show the full door face.
- Open doors are slightly darker and have a bottom shadow for depth.

## Patch 16
- Reduced lava block lighting so lava no longer creates a giant bright yellow glow underground.
- Lava now has a smaller, softer orange light and a much weaker warm glow overlay while torches/head-torches still work normally.


## Patch 17
- Added the new tombstone texture and tombstones now render as tombstones instead of chests after death when Keep Inventory is off.
- Creative worlds now automatically enable cheats when created, edited, or loaded.
- Updated the character sprite: idle pose has a clearer front-facing face, and running now uses a side running pose with moving arms and legs.


Patch 18 changes:
- Fixed poppy texture so poppies appear red.
- Added block placement into water/lava to fill fluids.
- Added simple Minecraft-like water and lava flow.
- Added empty bucket, water bucket, and lava bucket.
- Added placeable enchanting table with texture support.


Patch 19 changes:
- Reworked the player character renderer with better front idle and side running sprites.
- Arms and legs now animate when walking/running.
- Helmet and head torch now turn sideways when the player faces sideways.
- Armour pieces remain distinct while moving: helmet, chestplate, leggings, boots, hands and shoes.
- Held tools/blocks are drawn closer to the moving hand.
- Inventory character preview now uses the same improved body/armour renderer.


Patch 20 changes:
- Reworked station GUIs into Minecraft-style layouts while keeping the dark Blockbound theme.
- Added functional themed screens for Crafting Table, Furnace, Blast Furnace, Smoker, Anvil, Grindstone, Stonecutter and Enchanting Table.
- Added placeable Blast Furnace, Smoker, Grindstone and Stonecutter blocks/items with recipes and creative inventory support.
- Furnace-style stations now share smelting functionality; Stonecutter and Grindstone have starter recipes; Enchanting Table has an Enchanted Book recipe.
- Added close buttons and themed recipe panels to station menus.


Patch 21 changes:
- Removed the recipe-book side panel from all station screens except the Crafting Table.
- Furnace, Blast Furnace and Smoker now use Minecraft-style input + fuel + output slots.
- Furnace-style stations now smelt from their own slots instead of crafting from the recipe list.
- Anvil, Grindstone, Stonecutter and Enchanting Table now use direct station slots and output slots instead of recipe buttons.
- Stonecutter has selectable output options, Enchanting Table has selectable enchant rows, and temporary station slots return items when closed.


## Patch 22
- Fixed furnace runtime crash caused by recipe-panel hitboxes being checked on non-recipe station GUIs.
- Furnace, Blast Furnace, and Smoker now use their normal/off texture by default and switch to the on/lit texture while smelting.
- Cleaned old furnace output collection logic.


## 23_Blockbound update
- Water now renders as a proper blue fluid instead of looking white/pale.
- Animated Minecraft water texture strips are cropped to a frame before tinting, so they no longer compress into a white block.
- Water bucket icon colour was updated to match the new blue water.


## Patch 24
- Updated core crafting recipes to use Minecraft-style ingredient counts where the game has matching items.
- Stone now drops Cobblestone, Deepslate drops Cobbled Deepslate, and ores now drop raw ores/gems/dusts instead of ore blocks.
- Added raw copper/raw iron/raw gold, diamond, emerald, lapis, redstone, quartz, nuggets, book, paper, and flint materials.
- Added raw ore smelting and block compression/decompression recipes.
- Furnace, Blast Furnace, and Smoker now show a fuel flame meter, smelting progress, output flash, and lit/on textures while active.


Patch 25 changes: smaller tombstones, new chest/stonecutter/grindstone textures, F4 gamemode switcher, chat commands, smooth creative scrolling, more doors/tools/food/spawn eggs, creative station menus, mouse-targeted use, chest GUI cleanup, and furnace lit-state fixes.


Patch 26: Fixed startup black screen caused by extra door/tool/food/spawn-egg registration running before recipes existed.


Patch 27: fixed the F4 gamemode switcher runtime crash by adding the missing overlay renderer and safe chat overlay rendering.

## 28_Blockbound.zip
- Removed all copper door variants from the game door registry.
- Removed leftover copper door texture assets so they no longer show up as placeable/creative items.
- Kept the normal wood/nether door types working.


## 29_Blockbound.zip changes
- Added Minecraft-like tool breaking rules: pickaxes for stone/ores, axes for wood/tree blocks, shovels for dirt/sand/gravel/snow, shears/axes for leaves and plants, hammers for walls.
- Added water swimming and drowning, plus lava contact damage in fluids.
- Armour now reduces damage instead of adding extra hearts.
- Added start-biome selection in world creation.
- Improved terrain/biome tree generation with varied shapes and pass-through natural trees.
- Added common slab and stair block variants with recipes.


## Patch 30
- Reorganised the creative inventory with Bedrock-style family ordering, grouping variants such as logs, planks, stairs, slabs, doors, armour/tool tiers, and spawn eggs.
- Kept the player facing left/right while moving in the air and made the side-running pose stay active during sideways jumps/falls.
- Cleaned up chest world rendering so chests no longer appear as a weird tiny chest inside a bigger block.


## Patch 31
- Creative mode now hides hearts, armour bar, and hunger bar.
- Removed the Wanderer from the world.
- Added a Help tab to Settings with controls and gameplay information.
- Removed the objective HUD and replaced it with a Minecraft-style achievements screen opened with K.
- Chat now only opens during normal gameplay, so typing in menus/search boxes will not trigger chat.


## 32_Blockbound.zip changes
- Fixed Crafting Table runtime crash from missing recipe-book draw helpers.
- Crafting Table 3x3 grid now crafts table recipes properly.
- Chests placed by the player now open empty and show their chest GUI even in Creative.
- Cleaned the Crafting Table block texture so it no longer draws like a tiny item inside a block.
- Survival inventory layout adjusted closer to Minecraft style.
- Furnace, Blast Furnace, and Smoker smelting is slower and lit textures update when they can actually smelt.
- Anvil, Grindstone, Stonecutter, and Enchanting Table station slots kept functional.
- Player is visually/physically taller, closer to 1.8 blocks.


Patch 34:
- Fixed Help menu crash/missing background draw function.
- Rebuilt the Help screen so its buttons and sections render correctly.
- Restored a cleaner Minecraft-style survival inventory layout so the recipe book and player inventory do not overlap.


Patch 35:
- Made the survival inventory panel thinner so it takes less space.
- Removed the large recipe information/actions panel from the normal inventory recipe book.
- Recipe book clicks now fill the 2x2/3x3 crafting grid with ingredients.
- Shift-clicking a recipe crafts up to one stack when resources are available.


Patch 36:
- Improved player walk/run animation so arms pivot from shoulders, legs pivot from hips, and feet stay attached to the leg ends while swinging.


Patch 37:
- Slimmed and realigned the survival inventory panel.
- Moved the 2x2 crafting grid left and lined the inventory/hotbar with the armour slot edge.
- Recipe book now has smooth mouse-wheel scrolling and two extra rows instead of Prev/Next buttons.
- Recipe clicks now place ingredients into the crafting grid in more Minecraft-like positions.
- Recipe checks now count resources already sitting in the crafting grid.
- Adjusted core recipes closer to Minecraft where available.


Patch 38:
- Expanded the survival recipe book grid from 5 columns to 7 columns.
- Kept smooth mouse-wheel scrolling for the recipe book.
- Made newly generated ores rarer, especially gold, crystal/diamond-tier, and shadow-tier ores.


Patch 39:
- Removed Creative full/split/inventory view buttons and locked Creative to the split layout.
- Fixed recipe book placement so crafting table recipes no longer become sticks.
- Added shape-aware crafting-grid matching for common Minecraft recipes.
- Removed craftable enchanted books; books now become enchanted books through the Enchanting Table.
- Added generic plank/log matching for recipe ingredients where possible.


Patch 40:
- Added Potion assets and small/big potion variants for healing, swiftness, strength, regeneration, water breathing, fire resistance, and leaping.
- Added Brewing Stand, bottles, brewing ingredients, and Brewing Stand GUI/functionality.
- Added Minecraft-style tool/weapon/bow durability values and durability loss.
- Bow now requires arrows in Survival.
- HUD now uses the texture-pack HUD food/armor/air/XP assets where available.
- Added drowning air bubbles that only show while in water.
- Added active potion effect icons and timers.

## Patch 5 multiplayer notes

This build simplifies the multiplayer menu and fixes stale "Connecting" states.

Flow:
1. Multiplayer -> Host World -> choose a saved world -> Host.
2. Share the room code shown in the multiplayer HUD.
3. Second player opens Multiplayer -> enters code -> Join Room.

The game now uses the Cloudflare Worker relay URL directly and sends a full compressed world snapshot when hosting, so joiners receive the actual hosted world instead of a separate local room world. Live block, chest, door, fluid, time, and weather patches are then relayed after joining.


## Patch 63 - multiplayer freeze throttle
- Quieted debug-console traffic spam so player/clock/worldPatch logs no longer re-render the console hundreds of times.
- Blocked repeated shared-state worldPatch echoes after receiving remote patches.
- Blocked joiners from sending passive/open/close/furnace tick patches; joiners still send block changes and actual chest/station slot edits.
- Deduplicated and throttled shared chest/station patches to reduce freeze risk.
- Removed duplicate ping/pong handling from older multiplayer patches.

## Patch 65 - input queue freeze watchdog
- Added safer multiplayer message queue so player/clock/worldPatch packets apply inside the game loop instead of directly from WebSocket callbacks.
- Added movement/sprint key safety, stuck-key reset on blur/snapshot, and repeat-key protection.
- Added hard render/update watchdog with recovery logs if a frame stalls.
- Added safer remote-player drawing and data sanitising to stop bad packets freezing the canvas.
