# Blockbound Survival

A 2D survival sandbox. Build a shelter, dig for resources below it, and craft better gear for the next boss.

**[Play in your browser](https://2d-craft.pages.dev/)** · [See the game](#in-game) · [Controls](#controls) · [Run locally](#run-locally)

[![Blockbound Survival gameplay: a player beside a chest in a forest, with the health bar and hotbar visible](docs/showcase/02-survival.png)](https://2d-craft.pages.dev/)

*The surface world in Default pixel-art mode. Click the screenshot to play.*

## In game

| Title screen | Inventory and crafting |
| :---: | :---: |
| [![Blockbound title screen with world, multiplayer and character menus](docs/showcase/01-title.png)](docs/showcase/01-title.png) | [![Inventory and crafting recipe browser with materials in the hotbar](docs/showcase/03-inventory.png)](docs/showcase/03-inventory.png) |
| Pick a world or customise your character. | See what you can make with the materials you’ve gathered. |

[![Torch-lit underground cave with exposed ore](docs/showcase/04-underground.png)](docs/showcase/04-underground.png)

*Underground: torches light the cave and reveal ore. All four captures are from the game’s renderer in a sample world using Default art.*

## Run locally

Open [`index.html`](index.html) in a desktop browser and choose **Play → Create New**. For the development tools and import/export checks, serve the project from a local static server rather than opening individual files. No build is needed for the browser game.

```sh
python -m http.server 8000
```

Open <http://localhost:8000>. To work in GDevelop, open [`game.json`](game.json) in GDevelop 5 and preview **MainMenu**.

## What you can do

| Build & survive | Craft & explore | Fight & progress |
| --- | --- | --- |
| Dig individual tiles, place foreground blocks or background walls, build a base, and manage hunger and stamina. | Use hand crafting, then unlock station recipes. Furnaces take fuel and hold output until you collect it. | Work from wood to stone, iron, crystal and shadow. Bosses gate the route to the final portal. |

![Progression diagram with five material tiers and a final portal](docs/showcase/progression.svg)

### Your worlds

Create separate worlds with their own seeds, difficulty and settings. Survival and Creative modes have different constraints. World saves live in the browser and can be exported as JSON, so export anything you want to keep before clearing browser data.

### Play together

Room codes use a local fallback for development. Internet multiplayer needs the separate [Cloudflare Worker](worker/), configured by the host. You don’t need the relay to play a single-player world.

## Controls

| Input | Action |
| --- | --- |
| **A / D**, **Space**, **Shift** | Move, jump and sprint |
| **Left click**, **right click** | Mine or attack; place or use the selected item |
| **E**, **F** | Inventory and crafting; interact with a nearby station |
| **1–9**, **Q** | Select a hotbar slot; drop its item |
| **K**, **Esc** | Achievements; pause |
| **F5** | Quick save |

![Controls illustration showing movement, interaction, crafting and mouse actions](docs/showcase/controls.svg)

## Development

| Path | What it contains |
| --- | --- |
| [`src/blockbound.js`](src/blockbound.js) | Game runtime for worlds, rendering, crafting, combat and saves |
| [`game.json`](game.json) | GDevelop project |
| [`tools/selftest.html`](tools/selftest.html) | Browser checks for world boot, crafting, combat and saves |
| [`worker/`](worker/) | Optional multiplayer relay |
| [`docs/CHANGELOG.md`](docs/CHANGELOG.md) | Original development notes and patch history |

**Artwork:** The gameplay images use the Default pixel-art mode. The progression and controls diagrams are separate README illustrations. The game also has an imported texture-pack mode.

**Asset credits:** Blockbound Survival was created by Jacob Nathan. The imported vanilla Minecraft textures, UI artwork and logos are by Mojang Studios and Microsoft, not part of the original Blockbound art. The [Default Texture Pack](https://texture-packs.com/resourcepack/default-pack/) is the source identified for the imported pack. These assets retain their owners’ rights; this repository does not grant a licence to reuse or redistribute them. See the [Minecraft EULA](https://www.minecraft.net/en-us/eula). Blockbound Survival is not affiliated with or endorsed by Mojang or Microsoft.
