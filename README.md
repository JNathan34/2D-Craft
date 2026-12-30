# Blockbound Survival

<p align="center">
  <img src="docs/showcase/blockbound-banner.svg" width="100%" alt="Blockbound Survival: a 2D sandbox game, illustrated as a cross-section of grassy terrain and blue caves.">
</p>

<p align="center"><strong>Build a shelter above ground. Dig below it. Come back with enough to take on the next boss.</strong><br>
Browser game · GDevelop 5 project · Keyboard and mouse</p>

<p align="center"><a href="#start-a-world">Start a world</a> · <a href="#what-you-can-do">Features</a> · <a href="#controls">Controls</a> · <a href="#development">Development</a></p>

## Start a world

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

**Artwork:** The illustrations above were made for this README; they aren’t screenshots. The game includes an original **Default** pixel-art mode and a separate imported texture pack.

**Asset credits:** Blockbound Survival was created by Jacob Nathan. The imported vanilla Minecraft textures, UI artwork and logos are by Mojang Studios and Microsoft, not part of the original Blockbound art. The [Default Texture Pack](https://texture-packs.com/resourcepack/default-pack/) is the source identified for the imported pack. These assets retain their owners’ rights; this repository does not grant a licence to reuse or redistribute them. See the [Minecraft EULA](https://www.minecraft.net/en-us/eula). Blockbound Survival is not affiliated with or endorsed by Mojang or Microsoft.
