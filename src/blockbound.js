(function () {
  if (window.BlockboundRuntime) return;

  "use strict";

  const W = 960;
  const H = 540;
  const TILE = 32;
  const WORLD_W = 260;
  const WORLD_H = 120;
  const DROP_ITEM_SIZE = 14;
  const DROP_PICKUP_RANGE = 42;
  const DROP_GRAVITY = 720;
  const DROP_MAX_FALL_SPEED = 560;
  const GAME_VERSION = "1.2.0";
  const SAVE_VERSION = 4;
  const EXPORT_FORMAT_VERSION = 2;
  const SAVE_KEY = "blockbound-survival-save-v1";
  const WORLD_LIST_KEY = "blockbound-survival-worlds-v1";
  const WORLD_KEY_PREFIX = "blockbound-survival-world-";
  const WORLD_BACKUP_SUFFIX = "-backup";
  const SETTINGS_KEY = "blockbound-survival-settings-v1";
  const TEXTURE_PACK_KEY_PREFIXES = ["block.", "item."];
  const TWO_PI = Math.PI * 2;

  const BLOCK = {
    AIR: 0,
    GRASS: 1,
    DIRT: 2,
    STONE: 3,
    SAND: 4,
    SNOW: 5,
    WOOD: 6,
    LEAVES: 7,
    PLANKS: 8,
    BEDROCK: 9,
    COAL_ORE: 10,
    COPPER_ORE: 11,
    IRON_ORE: 12,
    GOLD_ORE: 13,
    CRYSTAL_ORE: 14,
    SHADOW_ORE: 15,
    CRAFTING_TABLE: 16,
    FURNACE: 17,
    CHEST: 18,
    TORCH: 19,
    DOOR: 20,
    LADDER: 21,
    PLATFORM: 22,
    STONE_BRICKS: 23,
    GLASS: 24,
    SPIKES: 25,
    LAVA: 26,
    CORRUPTION: 27,
    WATER: 28,
    FLOWER: 29,
    GRASS_DECOR: 30,
    ANVIL: 31,
    PORTAL_FRAME: 32
  };

  const BLOCKS = {
    0: { id: 0, name: "Air", color: "transparent", solid: false, breakable: false, placeable: false, hardness: 0, req: 0 },
    1: { id: 1, name: "Grass", color: "#58a84f", edge: "#3d7e39", solid: true, breakable: true, placeable: true, hardness: 0.7, req: 0, drop: "dirt" },
    2: { id: 2, name: "Dirt", color: "#7a5132", edge: "#5c3b24", solid: true, breakable: true, placeable: true, hardness: 0.55, req: 0, drop: "dirt" },
    3: { id: 3, name: "Stone", color: "#777b82", edge: "#585d63", solid: true, breakable: true, placeable: true, hardness: 1.6, req: 1, drop: "stone" },
    4: { id: 4, name: "Sand", color: "#d6bc72", edge: "#b89c55", solid: true, breakable: true, placeable: true, hardness: 0.45, req: 0, drop: "sand" },
    5: { id: 5, name: "Snow", color: "#dbeeff", edge: "#a8c7d8", solid: true, breakable: true, placeable: true, hardness: 0.45, req: 0, drop: "snow" },
    6: { id: 6, name: "Wood", color: "#7b4a27", edge: "#4f2e19", solid: true, breakable: true, placeable: true, hardness: 0.9, req: 0, drop: "wood" },
    7: { id: 7, name: "Leaves", color: "#3f8f45", edge: "#2f6a34", solid: true, breakable: true, placeable: true, hardness: 0.35, req: 0, drop: "leaf", dropsExtra: [{ id: "apple", chance: 0.08 }] },
    8: { id: 8, name: "Planks", color: "#b77a3d", edge: "#87582b", solid: true, breakable: true, placeable: true, hardness: 0.75, req: 0, drop: "planks" },
    9: { id: 9, name: "Bedrock", color: "#242630", edge: "#15171d", solid: true, breakable: false, placeable: false, hardness: 999, req: 99 },
    10: { id: 10, name: "Coal Ore", color: "#6b6e73", edge: "#222326", speck: "#17181b", solid: true, breakable: true, placeable: true, hardness: 1.9, req: 1, drop: "coalOre" },
    11: { id: 11, name: "Copper Ore", color: "#7b6b58", edge: "#4f473d", speck: "#d2793d", solid: true, breakable: true, placeable: true, hardness: 2, req: 1, drop: "copperOre" },
    12: { id: 12, name: "Iron Ore", color: "#6e7378", edge: "#4d5358", speck: "#c0a08a", solid: true, breakable: true, placeable: true, hardness: 2.3, req: 2, drop: "ironOre" },
    13: { id: 13, name: "Gold Ore", color: "#756c4d", edge: "#524a35", speck: "#ffd153", solid: true, breakable: true, placeable: true, hardness: 2.8, req: 3, drop: "goldOre" },
    14: { id: 14, name: "Crystal Ore", color: "#53697d", edge: "#31414e", speck: "#85eaff", solid: true, breakable: true, placeable: true, hardness: 3.1, req: 3, drop: "crystalShard" },
    15: { id: 15, name: "Shadow Ore", color: "#363044", edge: "#211a2d", speck: "#b15cff", solid: true, breakable: true, placeable: true, hardness: 4, req: 4, drop: "shadowOre" },
    16: { id: 16, name: "Crafting Table", color: "#9a642e", edge: "#5f391d", solid: true, breakable: true, placeable: true, hardness: 0.8, req: 0, drop: "craftingTable", station: "table" },
    17: { id: 17, name: "Furnace", color: "#52565d", edge: "#30343a", solid: true, breakable: true, placeable: true, hardness: 1.8, req: 1, drop: "furnace", station: "furnace" },
    18: { id: 18, name: "Chest", color: "#a66c2f", edge: "#5e3b1b", solid: true, breakable: true, placeable: true, hardness: 0.9, req: 0, drop: "chest", station: "chest" },
    19: { id: 19, name: "Torch", color: "#d58b37", edge: "#ffda70", solid: false, breakable: true, placeable: true, hardness: 0.1, req: 0, drop: "torch", light: 140 },
    20: { id: 20, name: "Door", color: "#8f572b", edge: "#5b341a", solid: false, breakable: true, placeable: true, hardness: 0.6, req: 0, drop: "door" },
    21: { id: 21, name: "Ladder", color: "#9a6732", edge: "#65401d", solid: false, breakable: true, placeable: true, hardness: 0.4, req: 0, drop: "ladder" },
    22: { id: 22, name: "Wooden Platform", color: "#b1793d", edge: "#7c4e25", solid: false, platform: true, breakable: true, placeable: true, hardness: 0.4, req: 0, drop: "platform" },
    23: { id: 23, name: "Stone Bricks", color: "#70757a", edge: "#4d5258", solid: true, breakable: true, placeable: true, hardness: 1.6, req: 1, drop: "stoneBricks" },
    24: { id: 24, name: "Glass", color: "#b9e5f4", edge: "#7eb7ca", solid: true, breakable: true, placeable: true, hardness: 0.4, req: 0, drop: "glass", alpha: 0.55 },
    25: { id: 25, name: "Spikes", color: "#949aa5", edge: "#393d45", solid: false, breakable: true, placeable: true, hardness: 1.1, req: 1, drop: "spikes", danger: 12 },
    26: { id: 26, name: "Lava", color: "#f47a23", edge: "#ffcf48", solid: false, breakable: false, placeable: true, hardness: 0, req: 0, drop: "lava", danger: 24, light: 170 },
    27: { id: 27, name: "Corruption Block", color: "#51305f", edge: "#2b1738", solid: true, breakable: true, placeable: true, hardness: 2.4, req: 3, drop: "corruptionBlock" },
    28: { id: 28, name: "Water", color: "#397fbd", edge: "#245684", solid: false, breakable: false, placeable: true, hardness: 0, req: 0, drop: "water" },
    29: { id: 29, name: "Berry Bush", color: "#e85b8f", edge: "#ffd469", solid: false, breakable: true, placeable: true, hardness: 0.05, req: 0, drop: "berry", dropsExtra: [{ id: "berry", chance: 0.45 }] },
    30: { id: 30, name: "Wild Grain", color: "#62b954", edge: "#d8c46a", solid: false, breakable: true, placeable: true, hardness: 0.05, req: 0, drop: "wildGrain", dropsExtra: [{ id: "fiber", chance: 0.35 }] },
    31: { id: 31, name: "Anvil", color: "#575a64", edge: "#292b32", solid: true, breakable: true, placeable: true, hardness: 1.8, req: 1, drop: "anvil", station: "anvil" },
    32: { id: 32, name: "Portal Frame", color: "#24192f", edge: "#a650ff", solid: true, breakable: true, placeable: true, hardness: 3, req: 3, drop: "portalFrame", station: "portal" }
  };

  const ITEMS = {
    dirt: item("Dirt", "Block", 64, { place: BLOCK.DIRT, icon: "#7a5132" }),
    grass: item("Grass", "Block", 64, { place: BLOCK.GRASS, icon: "#58a84f" }),
    stone: item("Stone", "Block", 64, { place: BLOCK.STONE, icon: "#777b82" }),
    sand: item("Sand", "Block", 64, { place: BLOCK.SAND, icon: "#d6bc72" }),
    snow: item("Snow", "Block", 64, { place: BLOCK.SNOW, icon: "#dbeeff" }),
    wood: item("Wood Log", "Block", 64, { place: BLOCK.WOOD, icon: "#7b4a27" }),
    leaf: item("Leaf Block", "Block", 64, { place: BLOCK.LEAVES, icon: "#3f8f45" }),
    planks: item("Planks", "Block", 64, { place: BLOCK.PLANKS, icon: "#b77a3d" }),
    coalOre: item("Coal Ore", "Block", 64, { place: BLOCK.COAL_ORE, icon: "#33343a" }),
    copperOre: item("Copper Ore", "Block", 64, { place: BLOCK.COPPER_ORE, icon: "#c76f37" }),
    ironOre: item("Iron Ore", "Block", 64, { place: BLOCK.IRON_ORE, icon: "#bca08c" }),
    goldOre: item("Gold Ore", "Block", 64, { place: BLOCK.GOLD_ORE, icon: "#ffd153" }),
    crystalOre: item("Crystal Ore", "Block", 64, { place: BLOCK.CRYSTAL_ORE, icon: "#85eaff" }),
    shadowOre: item("Shadow Ore", "Material", 64, { place: BLOCK.SHADOW_ORE, icon: "#9b55db" }),
    coal: item("Coal", "Material", 64, { icon: "#1d1e23" }),
    copperBar: item("Copper Bar", "Material", 64, { icon: "#dc8344" }),
    ironBar: item("Iron Bar", "Material", 64, { icon: "#bcc6c9" }),
    goldBar: item("Gold Bar", "Material", 64, { icon: "#ffd95a" }),
    crystalShard: item("Crystal Shard", "Material", 64, { icon: "#7ff2ff" }),
    shadowEssence: item("Shadow Essence", "Material", 64, { icon: "#c166ff" }),
    slimeGel: item("Slime Gel", "Material", 64, { icon: "#5ce083" }),
    leather: item("Leather", "Material", 64, { icon: "#8a542e" }),
    fiber: item("Fiber", "Material", 64, { icon: "#83c969" }),
    wildGrain: item("Wild Grain", "Material", 64, { icon: "#d8c46a" }),
    mushroom: item("Mushroom", "Material", 64, { icon: "#c78ab5" }),
    ancientCore: item("Ancient Core", "Material", 1, { icon: "#51ffa3" }),
    guardianPlate: item("Guardian Plate", "Material", 1, { icon: "#9aa0a8" }),
    dragonCrystal: item("Dragon Crystal", "Material", 1, { icon: "#78eaff" }),
    shadowHeart: item("Shadow Heart", "Material", 1, { icon: "#ff4cc8" }),
    sticks: item("Sticks", "Material", 64, { icon: "#a77542" }),
    craftingTable: item("Crafting Table", "Block", 64, { place: BLOCK.CRAFTING_TABLE, icon: "#9a642e" }),
    furnace: item("Furnace", "Block", 64, { place: BLOCK.FURNACE, icon: "#52565d" }),
    chest: item("Chest", "Block", 64, { place: BLOCK.CHEST, icon: "#a66c2f" }),
    torch: item("Torch", "Block", 64, { place: BLOCK.TORCH, icon: "#ffcc52" }),
    door: item("Door", "Block", 64, { place: BLOCK.DOOR, icon: "#8f572b" }),
    ladder: item("Ladder", "Block", 64, { place: BLOCK.LADDER, icon: "#9a6732" }),
    platform: item("Wooden Platform", "Block", 64, { place: BLOCK.PLATFORM, icon: "#b1793d" }),
    stoneBricks: item("Stone Bricks", "Block", 64, { place: BLOCK.STONE_BRICKS, icon: "#70757a" }),
    glass: item("Glass", "Block", 64, { place: BLOCK.GLASS, icon: "#b9e5f4" }),
    spikes: item("Spikes", "Block", 64, { place: BLOCK.SPIKES, icon: "#949aa5" }),
    corruptionBlock: item("Corruption Block", "Block", 64, { place: BLOCK.CORRUPTION, icon: "#51305f" }),
    anvil: item("Anvil", "Block", 64, { place: BLOCK.ANVIL, icon: "#575a64" }),
    portalFrame: item("Portal Frame", "Block", 64, { place: BLOCK.PORTAL_FRAME, icon: "#a650ff" }),
    woodenPickaxe: tool("Wooden Pickaxe", 1, 1.1, "#bd8448"),
    stonePickaxe: tool("Stone Pickaxe", 2, 1.8, "#8e949a"),
    ironPickaxe: tool("Iron Pickaxe", 3, 2.6, "#cad2d5"),
    goldPickaxe: tool("Gold Pickaxe", 3, 3.4, "#ffd45d"),
    crystalPickaxe: tool("Crystal Pickaxe", 4, 4.2, "#87f4ff"),
    shadowPickaxe: tool("Shadow Pickaxe", 5, 5.2, "#b564ff"),
    axe: tool("Axe", 1, 1.35, "#b98245"),
    shovel: tool("Shovel", 1, 1.2, "#8e949a"),
    woodenSword: weapon("Wooden Sword", 10, 0.55, "#b98245"),
    stoneSword: weapon("Stone Sword", 15, 0.65, "#8e949a"),
    ironSword: weapon("Iron Sword", 25, 0.75, "#ccd6d9"),
    goldSword: weapon("Gold Sword", 20, 0.38, "#ffd45d"),
    crystalSword: weapon("Crystal Sword", 40, 0.7, "#87f4ff"),
    shadowBlade: weapon("Shadow Blade", 60, 0.65, "#bc67ff"),
    bow: weapon("Bow", 18, 0.8, "#a56e34", { ranged: "arrow" }),
    fireStaff: weapon("Fire Staff", 32, 1.1, "#ff8a3b", { ranged: "fire" }),
    arrow: item("Arrow", "Material", 64, { icon: "#d8c090" }),
    basicShield: shield("Wooden Shield", "wood", 0.6, 90, "#b77a3d"),
    ironShield: shield("Iron Shield", "iron", 0.75, 180, "#c1c8cb"),
    crystalShield: shield("Crystal Shield", "crystal", 0.85, 280, "#80ecff", { magicGlow: true }),
    shadowShield: shield("Shadow Shield", "shadow", 0.95, 420, "#b564ff", { reflectKnockback: true }),
    leatherHelmet: armor("Leather Helmet", "helmet", 1, 0, "#87532d"),
    leatherChestplate: armor("Leather Chestplate", "chest", 3, 4, "#87532d"),
    leatherLeggings: armor("Leather Leggings", "legs", 2, 2, "#87532d"),
    leatherBoots: armor("Leather Boots", "boots", 1, 0, "#87532d"),
    copperHelmet: armor("Copper Helmet", "helmet", 2, 1, "#dc8344"),
    copperChestplate: armor("Copper Chestplate", "chest", 4, 6, "#dc8344"),
    copperLeggings: armor("Copper Leggings", "legs", 3, 3, "#dc8344"),
    copperBoots: armor("Copper Boots", "boots", 1, 1, "#dc8344"),
    ironHelmet: armor("Iron Helmet", "helmet", 2, 2, "#c1c8cb"),
    ironChestplate: armor("Iron Chestplate", "chest", 6, 10, "#c1c8cb"),
    ironLeggings: armor("Iron Leggings", "legs", 5, 6, "#c1c8cb"),
    ironBoots: armor("Iron Boots", "boots", 2, 2, "#c1c8cb"),
    goldHelmet: armor("Gold Helmet", "helmet", 2, 2, "#ffd45d"),
    goldChestplate: armor("Gold Chestplate", "chest", 5, 8, "#ffd45d"),
    goldLeggings: armor("Gold Leggings", "legs", 3, 4, "#ffd45d"),
    goldBoots: armor("Gold Boots", "boots", 1, 2, "#ffd45d"),
    crystalHelmet: armor("Crystal Helmet", "helmet", 3, 4, "#80ecff"),
    crystalChestplate: armor("Crystal Chestplate", "chest", 8, 18, "#80ecff"),
    crystalLeggings: armor("Crystal Leggings", "legs", 6, 12, "#80ecff"),
    crystalBoots: armor("Crystal Boots", "boots", 3, 4, "#80ecff"),
    shadowHelmet: armor("Shadow Helmet", "helmet", 4, 6, "#b564ff"),
    shadowChestplate: armor("Shadow Chestplate", "chest", 8, 24, "#b564ff"),
    shadowLeggings: armor("Shadow Leggings", "legs", 7, 16, "#b564ff"),
    shadowBoots: armor("Shadow Boots", "boots", 4, 6, "#b564ff"),
    apple: food("Apple", 15, "#e65454"),
    berry: food("Berry", 8, "#bf4cff"),
    rawMeat: food("Raw Meat", 20, "#b9504b", { poisonChance: 0.12 }),
    cookedMeat: food("Cooked Meat", 40, "#a95b2d"),
    bread: food("Bread", 30, "#d6a45a"),
    mushroomStew: food("Mushroom Stew", 45, "#b47a52"),
    goldenStew: food("Golden Stew", 80, "#ffd45d", { regen: 18 }),
    healingPotion: consumable("Healing Potion", "#e84f66", { heal: 50 }),
    bigHealingPotion: consumable("Big Healing Potion", "#ff6f87", { heal: 120 }),
    speedPotion: consumable("Speed Potion", "#6eeaff", { buff: "speed", duration: 45 }),
    strengthPotion: consumable("Strength Potion", "#ff8a42", { buff: "strength", duration: 45 }),
    regenerationPotion: consumable("Regeneration Potion", "#84ff8d", { buff: "regen", duration: 40 }),
    torchPotion: consumable("Torch Potion", "#ffe273", { buff: "light", duration: 60 }),
    slimeCrown: consumable("Slime Crown", "#67ffa8", { summon: "kingSlime" }),
    coinsCopper: item("Copper Coin", "Coin", 99, { icon: "#c26c3a" }),
    coinsSilver: item("Silver Coin", "Coin", 99, { icon: "#c7ced6" }),
    coinsGold: item("Gold Coin", "Coin", 99, { icon: "#ffd45d" })
  };

  const RECIPES = [
    recipe("planks4", "Wood Log -> 4 Planks", "none", [["wood", 1]], ["planks", 4]),
    recipe("sticks4", "2 Planks -> 4 Sticks", "none", [["planks", 2]], ["sticks", 4]),
    recipe("table", "Crafting Table", "none", [["wood", 1], ["planks", 4]], ["craftingTable", 1]),
    recipe("bread", "Bread", "none", [["wildGrain", 3]], ["bread", 1]),
    recipe("woodPick", "Wooden Pickaxe", "table", [["planks", 4], ["sticks", 2]], ["woodenPickaxe", 1]),
    recipe("woodSword", "Wooden Sword", "table", [["planks", 3], ["sticks", 1]], ["woodenSword", 1]),
    recipe("axe", "Axe", "table", [["planks", 3], ["sticks", 2]], ["axe", 1]),
    recipe("shovel", "Shovel", "table", [["planks", 1], ["sticks", 2]], ["shovel", 1]),
    recipe("torch4", "4 Torches", "table", [["coal", 1], ["sticks", 1]], ["torch", 4]),
    recipe("torchOre4", "Coal Ore Torches", "table", [["coalOre", 1], ["sticks", 1]], ["torch", 3]),
    recipe("stonePick", "Stone Pickaxe", "table", [["stone", 6], ["sticks", 2]], ["stonePickaxe", 1]),
    recipe("stoneSword", "Stone Sword", "table", [["stone", 4], ["sticks", 1]], ["stoneSword", 1]),
    recipe("furnace", "Furnace", "table", [["stone", 8]], ["furnace", 1]),
    recipe("chest", "Chest", "table", [["planks", 8]], ["chest", 1]),
    recipe("door", "Door", "table", [["planks", 6]], ["door", 1]),
    recipe("ladder", "Ladders", "table", [["sticks", 7]], ["ladder", 4]),
    recipe("platform", "Platforms", "table", [["planks", 2]], ["platform", 4]),
    recipe("bricks", "Stone Bricks", "table", [["stone", 4]], ["stoneBricks", 4]),
    recipe("arrow4", "4 Arrows", "table", [["sticks", 1], ["stone", 1]], ["arrow", 4]),
    recipe("leatherArmor", "Leather Armor Set", "table", [["leather", 20], ["fiber", 8]], ["leatherChestplate", 1], [["leatherHelmet", 1], ["leatherLeggings", 1], ["leatherBoots", 1]]),
    recipe("basicShield", "Wooden Shield", "table", [["planks", 6], ["ironBar", 1]], ["basicShield", 1]),
    recipe("anvil", "Anvil", "table", [["ironBar", 8], ["stone", 8]], ["anvil", 1]),
    recipe("ironPick", "Iron Pickaxe", "table", [["ironBar", 6], ["sticks", 2]], ["ironPickaxe", 1]),
    recipe("ironSword", "Iron Sword", "table", [["ironBar", 5], ["sticks", 1]], ["ironSword", 1]),
    recipe("goldPick", "Gold Pickaxe", "table", [["goldBar", 6], ["sticks", 2]], ["goldPickaxe", 1]),
    recipe("goldSword", "Gold Sword", "table", [["goldBar", 4], ["sticks", 1]], ["goldSword", 1]),
    recipe("crystalPick", "Crystal Pickaxe", "table", [["crystalShard", 8], ["ironBar", 3], ["sticks", 2]], ["crystalPickaxe", 1]),
    recipe("crystalSword", "Crystal Sword", "table", [["crystalShard", 8], ["ironBar", 3]], ["crystalSword", 1]),
    recipe("bow", "Bow", "table", [["sticks", 6], ["fiber", 4]], ["bow", 1]),
    recipe("fireStaff", "Fire Staff", "anvil", [["crystalShard", 6], ["goldBar", 3], ["sticks", 3]], ["fireStaff", 1]),
    recipe("slimeCrown", "Slime Crown", "table", [["slimeGel", 15], ["goldBar", 3]], ["slimeCrown", 1]),
    recipe("copperArmor", "Copper Armor Set", "anvil", [["copperBar", 28], ["leather", 3]], ["copperChestplate", 1], [["copperHelmet", 1], ["copperLeggings", 1], ["copperBoots", 1]]),
    recipe("ironArmor", "Iron Armor Set", "anvil", [["ironBar", 28], ["leather", 4]], ["ironChestplate", 1], [["ironHelmet", 1], ["ironLeggings", 1], ["ironBoots", 1]]),
    recipe("goldArmor", "Gold Armor Set", "anvil", [["goldBar", 24], ["leather", 4]], ["goldChestplate", 1], [["goldHelmet", 1], ["goldLeggings", 1], ["goldBoots", 1]]),
    recipe("ironShield", "Iron Shield", "anvil", [["basicShield", 1], ["ironBar", 4]], ["ironShield", 1]),
    recipe("crystalArmor", "Crystal Armor Set", "anvil", [["crystalShard", 28], ["ironBar", 14]], ["crystalChestplate", 1], [["crystalHelmet", 1], ["crystalLeggings", 1], ["crystalBoots", 1]]),
    recipe("crystalShield", "Crystal Shield", "anvil", [["ironShield", 1], ["crystalShard", 4], ["goldBar", 1]], ["crystalShield", 1]),
    recipe("shadowGear", "Shadow Blade", "anvil", [["shadowOre", 12], ["shadowEssence", 10], ["dragonCrystal", 1]], ["shadowBlade", 1]),
    recipe("shadowPick", "Shadow Pickaxe", "anvil", [["shadowOre", 12], ["shadowEssence", 10], ["guardianPlate", 1]], ["shadowPickaxe", 1]),
    recipe("shadowArmor", "Shadow Armor Set", "anvil", [["shadowOre", 35], ["shadowEssence", 18]], ["shadowChestplate", 1], [["shadowHelmet", 1], ["shadowLeggings", 1], ["shadowBoots", 1]]),
    recipe("shadowShield", "Shadow Shield", "anvil", [["crystalShield", 1], ["shadowEssence", 4], ["shadowOre", 2]], ["shadowShield", 1]),
    recipe("portalFrame", "Portal Frame", "anvil", [["corruptionBlock", 10], ["crystalShard", 8], ["shadowEssence", 4]], ["portalFrame", 4]),
    recipe("coal", "Coal Ore -> Coal", "furnace", [["coalOre", 1]], ["coal", 2]),
    recipe("copperBar", "Copper Bar", "furnace", [["copperOre", 2]], ["copperBar", 1]),
    recipe("ironBar", "Iron Bar", "furnace", [["ironOre", 2]], ["ironBar", 1]),
    recipe("goldBar", "Gold Bar", "furnace", [["goldOre", 2]], ["goldBar", 1]),
    recipe("glass", "Sand -> Glass", "furnace", [["sand", 2]], ["glass", 2]),
    recipe("cookedMeat", "Cooked Meat", "furnace", [["rawMeat", 1]], ["cookedMeat", 1]),
    recipe("mushroomStew", "Mushroom Stew", "furnace", [["mushroom", 2]], ["mushroomStew", 1]),
    recipe("healingPotion", "Healing Potion", "table", [["berry", 3], ["slimeGel", 2]], ["healingPotion", 1]),
    recipe("bigHealingPotion", "Big Healing Potion", "anvil", [["healingPotion", 2], ["crystalShard", 2]], ["bigHealingPotion", 1]),
    recipe("goldenStew", "Golden Stew", "furnace", [["cookedMeat", 1], ["goldBar", 1], ["berry", 2]], ["goldenStew", 1])
  ];

  const RECIPE_CATEGORIES = [
    { id: "all", label: "All", icon: "*" },
    { id: "building", label: "Building", icon: "B" },
    { id: "tools", label: "Tools", icon: "T" },
    { id: "weapons", label: "Weapons", icon: "W" },
    { id: "armor", label: "Armor", icon: "A" },
    { id: "food", label: "Food", icon: "F" },
    { id: "materials", label: "Materials", icon: "M" },
    { id: "utility", label: "Utility", icon: "U" },
    { id: "magic", label: "Magic", icon: "!" }
  ];

  const CREATIVE_CATEGORIES = [
    { id: "building", label: "Building", icon: "building" },
    { id: "tools", label: "Tools", icon: "tools" },
    { id: "misc", label: "Misc", icon: "misc" },
    { id: "nature", label: "Nature", icon: "nature" },
    { id: "search", label: "Search", icon: "search" }
  ];

  const CREATIVE_VIEW_MODES = [
    { id: "book", label: "Full Creative Book", icon: "book" },
    { id: "split", label: "Creative + Inventory", icon: "split" },
    { id: "chest", label: "Inventory Only", icon: "chest" }
  ];

  const STATION_LABELS = {
    none: "Crafting",
    table: "Crafting Table",
    furnace: "Furnace",
    anvil: "Anvil",
    chest: "Chest",
    trader: "Wanderer",
    portal: "Portal"
  };

  const RARITY_COLORS = {
    Common: "#e6eefc",
    Uncommon: "#7be989",
    Rare: "#75d7ff",
    Epic: "#c47cff",
    Legendary: "#ffd86b",
    Shadow: "#ff70d4"
  };

  const DIFFICULTIES = ["Peaceful", "Easy", "Normal", "Hard", "Nightmare"];
  const GAME_MODES = ["Survival", "Creative", "Adventure"];
  const WORLD_SIZES = ["Small", "Medium", "Large"];
  const TEXTURE_STYLES = ["Classic Pixel", "Smooth Pixel", "High Detail"];
  const TEXTURE_PACKS = ["Imported", "Default"];
  const SETTINGS_TABS = [
    { id: "Controls", label: "Controls", group: "Controls", icon: "keyboard" },
    { id: "Mobile", label: "Touch", group: "Controls", icon: "touch" },
    { id: "World", label: "World", group: "Game", icon: "world" },
    { id: "Gameplay", label: "Gameplay", group: "Game", icon: "profile" },
    { id: "Graphics", label: "Video", group: "General", icon: "video" },
    { id: "Audio", label: "Audio", group: "General", icon: "audio" },
    { id: "Accessibility", label: "Accessibility", group: "General", icon: "access" },
    { id: "Texture Packs", label: "Texture Packs", group: "General", icon: "blocks" }
  ];
  const CONTROL_MODES = ["Auto Detect", "Keyboard + Mouse", "Mobile Touch"];
  const JOYSTICK_MODES = ["Fixed", "Floating"];
  const MOBILE_LAYOUTS = ["Right Handed", "Left Handed", "Compact"];
  const MOBILE_PLACEMENT_MODES = ["Hybrid", "Button Only", "Tap World"];
  const LOADING_TIPS = [
    "Torches keep caves visible.",
    "Cooked food restores more hunger.",
    "Better pickaxes mine faster.",
    "Some ores require stronger tools.",
    "Build shelter before night.",
    "Bosses unlock stronger equipment."
  ];

  function isTexturePackKey(key) {
    return TEXTURE_PACK_KEY_PREFIXES.some(prefix => String(key || "").startsWith(prefix));
  }

  function texturePackDisplayName(value) {
    return value === "Imported" ? "Local Textures" : "Default Art";
  }

  function settingsTabDefinition(id) {
    return SETTINGS_TABS.find(tab => tab.id === id) || SETTINGS_TABS[0];
  }

  const TEXTURE_CANDIDATES = Object.freeze({
    ["block." + BLOCK.GRASS]: ["textures/block/grass_block_top.png", "textures/block/grass_block_side.png", "textures/blocks/grass.png", "textures/grass.png"],
    ["block." + BLOCK.DIRT]: ["textures/block/dirt.png", "textures/blocks/dirt.png", "textures/dirt.png"],
    ["block." + BLOCK.STONE]: ["textures/block/stone.png", "textures/block/cobblestone.png", "textures/blocks/stone.png", "textures/stone_block.png"],
    ["block." + BLOCK.SAND]: ["textures/block/sand.png", "textures/blocks/sand.png", "textures/sand.png"],
    ["block." + BLOCK.SNOW]: ["textures/block/snow.png", "textures/block/snow_block.png", "textures/blocks/snow.png", "textures/snow.png"],
    ["block." + BLOCK.WOOD]: ["textures/block/oak_log.png", "textures/block/oak_log_side.png", "textures/blocks/log.png", "textures/log.png", "textures/wood.png"],
    ["block." + BLOCK.LEAVES]: ["textures/block/oak_leaves.png", "textures/block/azalea_leaves.png", "textures/blocks/leaves.png", "textures/leaves.png"],
    ["block." + BLOCK.PLANKS]: ["textures/block/oak_planks.png", "textures/blocks/planks.png", "textures/plank.png", "textures/planks.png"],
    ["block." + BLOCK.BEDROCK]: ["textures/block/bedrock.png", "textures/blocks/bedrock.png"],
    ["block." + BLOCK.COAL_ORE]: ["textures/block/coal_ore.png", "textures/block/deepslate_coal_ore.png", "textures/blocks/coal_ore.png"],
    ["block." + BLOCK.COPPER_ORE]: ["textures/block/copper_ore.png", "textures/block/deepslate_copper_ore.png", "textures/blocks/copper_ore.png"],
    ["block." + BLOCK.IRON_ORE]: ["textures/block/iron_ore.png", "textures/block/deepslate_iron_ore.png", "textures/blocks/iron_ore.png"],
    ["block." + BLOCK.GOLD_ORE]: ["textures/block/gold_ore.png", "textures/block/deepslate_gold_ore.png", "textures/blocks/gold_ore.png"],
    ["block." + BLOCK.CRYSTAL_ORE]: ["textures/block/amethyst_block.png", "textures/block/budding_amethyst.png", "textures/block/diamond_ore.png", "textures/blocks/crystal_ore.png"],
    ["block." + BLOCK.SHADOW_ORE]: ["textures/block/blackstone.png", "textures/block/deepslate.png", "textures/block/obsidian.png", "textures/blocks/shadow_ore.png"],
    ["block." + BLOCK.CRAFTING_TABLE]: ["textures/block/crafting_table_top.png", "textures/block/crafting_table_front.png", "textures/block/crafting_table_side.png", "textures/blocks/crafting_table.png"],
    ["block." + BLOCK.FURNACE]: ["textures/block/furnace_front_on.png", "textures/block/furnace_front.png", "textures/block/furnace_side.png", "textures/blocks/furnace.png"],
    ["block." + BLOCK.CHEST]: ["textures/block/barrel_side.png", "textures/entity/chest/normal.png", "textures/blocks/chest.png", "textures/chest.png"],
    ["block." + BLOCK.TORCH]: ["textures/block/torch.png", "textures/block/soul_torch.png", "textures/blocks/torch.png"],
    ["block." + BLOCK.DOOR]: ["textures/block/oak_door_top.png", "textures/block/oak_door_bottom.png", "textures/blocks/door.png"],
    ["block." + BLOCK.LADDER]: ["textures/block/ladder.png", "textures/blocks/ladder.png"],
    ["block." + BLOCK.PLATFORM]: ["textures/block/oak_planks.png", "textures/block/bamboo_planks.png", "textures/blocks/platform.png"],
    ["block." + BLOCK.STONE_BRICKS]: ["textures/block/stone_bricks.png", "textures/block/mossy_stone_bricks.png", "textures/blocks/stone_bricks.png"],
    ["block." + BLOCK.GLASS]: ["textures/block/glass.png", "textures/block/tinted_glass.png", "textures/blocks/glass.png"],
    ["block." + BLOCK.SPIKES]: ["textures/block/pointed_dripstone_up_tip.png", "textures/block/iron_bars.png", "textures/blocks/spikes.png"],
    ["block." + BLOCK.LAVA]: ["textures/block/lava_still.png", "textures/block/lava_flow.png", "textures/blocks/lava.png"],
    ["block." + BLOCK.CORRUPTION]: ["textures/block/crying_obsidian.png", "textures/block/obsidian.png", "textures/block/blackstone.png", "textures/blocks/corruption.png"],
    ["block." + BLOCK.WATER]: ["textures/block/water_still.png", "textures/block/water_flow.png", "textures/blocks/water.png"],
    ["block." + BLOCK.FLOWER]: ["textures/block/poppy.png", "textures/block/allium.png", "textures/block/azure_bluet.png", "textures/blocks/flower.png"],
    ["block." + BLOCK.GRASS_DECOR]: ["textures/block/short_grass.png", "textures/block/tall_grass_top.png", "textures/block/wheat_stage7.png", "textures/blocks/grass_decor.png"],
    ["block." + BLOCK.ANVIL]: ["textures/block/anvil.png", "textures/block/anvil_top.png", "textures/blocks/anvil.png"],
    ["block." + BLOCK.PORTAL_FRAME]: ["textures/block/end_portal_frame_top.png", "textures/block/end_portal_frame_eye.png", "textures/block/obsidian.png", "textures/blocks/portal_frame.png"],

    "item.dirt": ["textures/block/dirt.png"],
    "item.grass": ["textures/block/grass_block_top.png", "textures/block/grass_block_side.png"],
    "item.stone": ["textures/block/stone.png", "textures/block/cobblestone.png"],
    "item.sand": ["textures/block/sand.png"],
    "item.snow": ["textures/block/snow.png", "textures/block/snow_block.png"],
    "item.wood": ["textures/block/oak_log.png", "textures/item/oak_log.png"],
    "item.leaf": ["textures/block/oak_leaves.png", "textures/item/oak_leaves.png"],
    "item.planks": ["textures/block/oak_planks.png", "textures/item/oak_planks.png"],
    "item.coalOre": ["textures/block/coal_ore.png"],
    "item.copperOre": ["textures/block/copper_ore.png"],
    "item.ironOre": ["textures/block/iron_ore.png"],
    "item.goldOre": ["textures/block/gold_ore.png"],
    "item.crystalOre": ["textures/block/amethyst_block.png", "textures/block/diamond_ore.png"],
    "item.shadowOre": ["textures/block/blackstone.png", "textures/block/obsidian.png"],
    "item.coal": ["textures/item/coal.png"],
    "item.copperBar": ["textures/item/copper_ingot.png"],
    "item.ironBar": ["textures/item/iron_ingot.png"],
    "item.goldBar": ["textures/item/gold_ingot.png"],
    "item.crystalShard": ["textures/item/amethyst_shard.png", "textures/item/diamond.png"],
    "item.shadowEssence": ["textures/item/echo_shard.png", "textures/item/ender_pearl.png", "textures/item/nether_star.png"],
    "item.slimeGel": ["textures/item/slime_ball.png"],
    "item.leather": ["textures/item/leather.png", "textures/entity/equipment/humanoid/leather.png"],
    "item.fiber": ["textures/item/string.png", "textures/item/wheat.png"],
    "item.wildGrain": ["textures/item/wheat.png"],
    "item.mushroom": ["textures/block/brown_mushroom.png", "textures/block/red_mushroom.png"],
    "item.ancientCore": ["textures/item/nether_star.png", "textures/item/heart_of_the_sea.png"],
    "item.guardianPlate": ["textures/item/scute.png", "textures/item/iron_chestplate.png"],
    "item.dragonCrystal": ["textures/item/dragon_breath.png", "textures/item/ender_eye.png"],
    "item.shadowHeart": ["textures/item/heart_of_the_sea.png", "textures/item/nether_star.png"],
    "item.sticks": ["textures/item/stick.png"],
    "item.craftingTable": ["textures/block/crafting_table_top.png", "textures/block/crafting_table_front.png"],
    "item.furnace": ["textures/block/furnace_front.png", "textures/block/furnace_front_on.png"],
    "item.chest": ["textures/block/barrel_side.png", "textures/entity/chest/normal.png"],
    "item.torch": ["textures/block/torch.png", "textures/item/torch.png"],
    "item.door": ["textures/item/oak_door.png", "textures/block/oak_door_top.png"],
    "item.ladder": ["textures/block/ladder.png"],
    "item.platform": ["textures/block/oak_planks.png"],
    "item.stoneBricks": ["textures/block/stone_bricks.png"],
    "item.glass": ["textures/block/glass.png"],
    "item.spikes": ["textures/block/pointed_dripstone_up_tip.png", "textures/block/iron_bars.png"],
    "item.corruptionBlock": ["textures/block/crying_obsidian.png", "textures/block/obsidian.png"],
    "item.anvil": ["textures/block/anvil.png"],
    "item.portalFrame": ["textures/block/end_portal_frame_top.png", "textures/block/end_portal_frame_eye.png"],
    "item.woodenPickaxe": ["textures/item/wooden_pickaxe.png"],
    "item.stonePickaxe": ["textures/item/stone_pickaxe.png"],
    "item.ironPickaxe": ["textures/item/iron_pickaxe.png"],
    "item.goldPickaxe": ["textures/item/golden_pickaxe.png", "textures/item/gold_pickaxe.png"],
    "item.crystalPickaxe": ["textures/item/diamond_pickaxe.png", "textures/item/amethyst_shard.png"],
    "item.shadowPickaxe": ["textures/item/netherite_pickaxe.png", "textures/item/diamond_pickaxe.png"],
    "item.axe": ["textures/item/wooden_axe.png", "textures/item/stone_axe.png"],
    "item.shovel": ["textures/item/stone_shovel.png", "textures/item/wooden_shovel.png"],
    "item.woodenSword": ["textures/item/wooden_sword.png"],
    "item.stoneSword": ["textures/item/stone_sword.png"],
    "item.ironSword": ["textures/item/iron_sword.png"],
    "item.goldSword": ["textures/item/golden_sword.png", "textures/item/gold_sword.png"],
    "item.crystalSword": ["textures/item/diamond_sword.png"],
    "item.shadowBlade": ["textures/item/netherite_sword.png"],
    "item.bow": ["textures/item/bow.png", "textures/item/bow_standby.png"],
    "item.fireStaff": ["textures/item/blaze_rod.png", "textures/item/fire_charge.png"],
    "item.arrow": ["textures/item/arrow.png"],
    "item.leatherHelmet": ["textures/item/leather_helmet.png"],
    "item.leatherChestplate": ["textures/item/leather_chestplate.png"],
    "item.leatherLeggings": ["textures/item/leather_leggings.png"],
    "item.leatherBoots": ["textures/item/leather_boots.png"],
    "item.ironHelmet": ["textures/item/iron_helmet.png"],
    "item.ironChestplate": ["textures/item/iron_chestplate.png"],
    "item.ironLeggings": ["textures/item/iron_leggings.png"],
    "item.ironBoots": ["textures/item/iron_boots.png"],
    "item.crystalHelmet": ["textures/item/diamond_helmet.png"],
    "item.crystalChestplate": ["textures/item/diamond_chestplate.png"],
    "item.crystalLeggings": ["textures/item/diamond_leggings.png"],
    "item.crystalBoots": ["textures/item/diamond_boots.png"],
    "item.shadowHelmet": ["textures/item/netherite_helmet.png"],
    "item.shadowChestplate": ["textures/item/netherite_chestplate.png"],
    "item.shadowLeggings": ["textures/item/netherite_leggings.png"],
    "item.shadowBoots": ["textures/item/netherite_boots.png"],
    "item.apple": ["textures/item/apple.png"],
    "item.berry": ["textures/item/sweet_berries.png", "textures/item/glow_berries.png"],
    "item.rawMeat": ["textures/item/beef.png", "textures/item/porkchop.png", "textures/item/chicken.png"],
    "item.cookedMeat": ["textures/item/cooked_beef.png", "textures/item/cooked_porkchop.png", "textures/item/cooked_chicken.png"],
    "item.bread": ["textures/item/bread.png"],
    "item.mushroomStew": ["textures/item/mushroom_stew.png"],
    "item.goldenStew": ["textures/item/rabbit_stew.png", "textures/item/golden_apple.png"],
    "item.healingPotion": ["textures/item/potion.png", "textures/item/honey_bottle.png"],
    "item.bigHealingPotion": ["textures/item/potion.png", "textures/item/dragon_breath.png"],
    "item.speedPotion": ["textures/item/potion.png"],
    "item.strengthPotion": ["textures/item/potion.png"],
    "item.regenerationPotion": ["textures/item/potion.png"],
    "item.torchPotion": ["textures/item/potion.png", "textures/item/blaze_powder.png"],
    "item.slimeCrown": ["textures/item/slime_ball.png", "textures/item/golden_helmet.png"],
    "item.coinsCopper": ["textures/item/copper_ingot.png", "textures/item/copper_nugget.png"],
    "item.coinsSilver": ["textures/item/iron_nugget.png", "textures/item/iron_ingot.png"],
    "item.coinsGold": ["textures/item/gold_nugget.png", "textures/item/gold_ingot.png"],

    "ui.button": ["textures/gui/sprites/recipe_book/button.png", "textures/gui/sprites/dialog/warning_button.png", "textures/gui/sprites/container/beacon/button.png"],
    "ui.buttonHover": ["textures/gui/sprites/container/beacon/button_highlighted.png", "textures/gui/sprites/dialog/warning_button_highlighted.png"],
    "ui.inventoryPanel": ["textures/gui/container/inventory.png"],
    "ui.panel": ["textures/gui/menu_background.png", "textures/gui/inworld_menu_background.png", "textures/gui/container/inventory.png"],
    "ui.listPanel": ["textures/gui/menu_list_background.png", "textures/gui/inworld_menu_list_background.png"],
    "ui.slot": ["textures/gui/sprites/container/slot.png", "textures/gui/sprites/container/bundle/slot_background.png"],
    "ui.slotHover": ["textures/gui/sprites/container/slot_highlight_back.png", "textures/gui/sprites/container/slot_highlight_front.png"],
    "ui.slotHelmet": ["textures/gui/sprites/container/slot/helmet.png"],
    "ui.slotChestplate": ["textures/gui/sprites/container/slot/chestplate.png"],
    "ui.slotLeggings": ["textures/gui/sprites/container/slot/leggings.png"],
    "ui.slotBoots": ["textures/gui/sprites/container/slot/boots.png"],
    "ui.slotShield": ["textures/gui/sprites/container/slot/shield.png"],
    "ui.hotbar": ["textures/gui/sprites/hud/hotbar.png"],
    "ui.hotbarSelection": ["textures/gui/sprites/hud/hotbar_selection.png"],
    "ui.heart": ["textures/gui/sprites/hud/heart/full.png"],
    "ui.hunger": ["textures/gui/sprites/hud/food_full.png"],
    "ui.crosshair": ["textures/gui/sprites/hud/crosshair.png"],
    "ui.recipeCraftable": ["textures/gui/sprites/recipe_book/slot_craftable.png"],
    "ui.recipeMissing": ["textures/gui/sprites/recipe_book/slot_uncraftable.png"],
    "ui.recipeTab": ["textures/gui/sprites/recipe_book/tab.png"],
    "ui.recipeTabSelected": ["textures/gui/sprites/recipe_book/tab_selected.png"],
    "ui.bossBarBack": ["textures/gui/sprites/boss_bar/pink_background.png", "textures/gui/sprites/boss_bar/red_background.png"],
    "ui.bossBarFill": ["textures/gui/sprites/boss_bar/pink_progress.png", "textures/gui/sprites/boss_bar/red_progress.png"],
    "ui.popup": ["textures/gui/sprites/popup/background.png", "textures/gui/menu_list_background.png"],

    "entity.player": ["textures/entity/player/wide/steve.png", "textures/entity/player/slim/alex.png", "textures/entity/player.png"],
    "entity.slime": ["textures/entity/slime/slime.png", "textures/block/slime_block.png"],
    "entity.kingSlime": ["textures/entity/slime/slime.png", "textures/block/slime_block.png"],
    "entity.bat": ["textures/entity/bat/bat.png"],
    "entity.boar": ["textures/entity/pig/pig.png"],
    "entity.deer": ["textures/entity/cow/cow.png", "textures/entity/horse/horse_chestnut.png"],
    "entity.sheep": ["textures/entity/sheep/sheep.png"],
    "entity.chicken": ["textures/entity/chicken/chicken.png"],
    "entity.nightStalker": ["textures/entity/zombie/zombie.png", "textures/entity/skeleton/wither_skeleton.png"],
    "entity.crawler": ["textures/entity/spider/spider.png"],
    "entity.wisp": ["textures/entity/allay/allay.png", "textures/entity/vex/vex.png"],
    "entity.shadowling": ["textures/entity/enderman/enderman.png", "textures/entity/skeleton/wither_skeleton.png"],
    "entity.brute": ["textures/entity/zombie/zombie.png"],
    "entity.golem": ["textures/entity/iron_golem/iron_golem.png"],
    "entity.dragon": ["textures/entity/enderdragon/dragon.png"],
    "entity.overlord": ["textures/entity/wither/wither.png", "textures/entity/enderman/enderman.png"],
    "entity.wanderer": ["textures/entity/villager/villager.png"],

    "background.clouds": ["textures/environment/clouds.png", "textures/backgrounds/clouds.png"],
    "background.sun": ["textures/environment/celestial/sun.png", "textures/environment/sun.png"],
    "background.menu": ["textures/gui/title/background/panorama_0.png", "textures/gui/menu_background.png", "textures/backgrounds/menu.png"],
    "background.menuList": ["textures/gui/menu_list_background.png", "textures/gui/inworld_menu_list_background.png"]
  });

  const FURNACE_FUELS = {
    coal: 4,
    wood: 2,
    planks: 1
  };

  const RECIPE_UNLOCKS = {
    planks4: ["wood"],
    sticks4: ["planks", "wood"],
    table: ["wood", "planks"],
    bread: ["wildGrain"],
    woodPick: ["planks", "sticks"],
    woodSword: ["planks", "sticks"],
    axe: ["planks", "sticks"],
    shovel: ["planks", "sticks"],
    torch4: ["coal"],
    torchOre4: ["coalOre"],
    stonePick: ["stone"],
    stoneSword: ["stone"],
    furnace: ["stone"],
    chest: ["planks"],
    door: ["planks"],
    ladder: ["sticks"],
    platform: ["planks"],
    bricks: ["stone"],
    arrow4: ["stone", "sticks"],
    leatherArmor: ["leather"],
    basicShield: ["planks", "ironBar"],
    anvil: ["ironBar"],
    ironPick: ["ironBar"],
    ironSword: ["ironBar"],
    goldPick: ["goldBar"],
    goldSword: ["goldBar"],
    crystalPick: ["crystalShard"],
    crystalSword: ["crystalShard"],
    bow: ["fiber"],
    fireStaff: ["crystalShard", "goldBar"],
    slimeCrown: ["slimeGel"],
    copperArmor: ["copperBar", "leather"],
    ironArmor: ["ironBar", "leather"],
    goldArmor: ["goldBar", "leather"],
    ironShield: ["basicShield", "ironBar"],
    crystalArmor: ["crystalShard", "ironBar"],
    crystalShield: ["ironShield", "crystalShard"],
    shadowGear: ["shadowOre", "shadowEssence", "dragonCrystal"],
    shadowPick: ["shadowOre", "shadowEssence", "guardianPlate"],
    shadowArmor: ["shadowOre", "shadowEssence"],
    shadowShield: ["crystalShield", "shadowEssence"],
    portalFrame: ["shadowEssence", "corruptionBlock"],
    coal: ["coalOre"],
    copperBar: ["copperOre"],
    ironBar: ["ironOre"],
    goldBar: ["goldOre"],
    glass: ["sand"],
    cookedMeat: ["rawMeat"],
    mushroomStew: ["mushroom"],
    healingPotion: ["berry", "slimeGel"],
    bigHealingPotion: ["healingPotion", "crystalShard"],
    goldenStew: ["cookedMeat", "goldBar"]
  };

  const ENEMY_TYPES = {
    slime: { name: "Slime", hp: 30, damage: 8, speed: 44, color: "#55d67c", drop: [["slimeGel", 1, 3], ["coinsCopper", 1, 2]], ai: "hopper" },
    boar: { name: "Wild Boar", hp: 48, damage: 12, speed: 78, color: "#8b5a34", drop: [["rawMeat", 1, 2], ["leather", 1, 1]], ai: "charger" },
    nightStalker: { name: "Night Stalker", hp: 70, damage: 18, speed: 70, color: "#2d3141", drop: [["shadowEssence", 1, 1], ["coinsSilver", 1, 2]], ai: "walker" },
    bat: { name: "Cave Bat", hp: 24, damage: 10, speed: 92, color: "#4b465a", drop: [["fiber", 1, 2], ["coinsCopper", 1, 2]], ai: "flyer" },
    crawler: { name: "Rock Crawler", hp: 90, damage: 20, speed: 40, color: "#6d6f75", drop: [["stone", 2, 5], ["ironOre", 0, 1]], ai: "walker", defense: 5 },
    wisp: { name: "Crystal Wisp", hp: 65, damage: 14, speed: 64, color: "#7feaff", drop: [["crystalShard", 1, 3]], ai: "shooter" },
    shadowling: { name: "Shadowling", hp: 85, damage: 25, speed: 105, color: "#8b45d1", drop: [["shadowEssence", 1, 3]], ai: "teleporter" },
    brute: { name: "Corrupted Brute", hp: 180, damage: 34, speed: 35, color: "#5a2f68", drop: [["shadowOre", 0, 2], ["shadowEssence", 1, 2]], ai: "walker" },
    deer: { name: "Deer", hp: 35, damage: 0, speed: 58, color: "#a16c3c", drop: [["rawMeat", 1, 2], ["leather", 1, 2]], ai: "passive" },
    chicken: { name: "Chicken", hp: 18, damage: 0, speed: 45, color: "#f3eee0", drop: [["rawMeat", 1, 1]], ai: "passive" },
    sheep: { name: "Sheep", hp: 30, damage: 0, speed: 38, color: "#d9d9c9", drop: [["rawMeat", 1, 1], ["fiber", 1, 3]], ai: "passive" },
    kingSlime: { name: "King Slime Ancient", hp: 500, damage: 22, speed: 54, color: "#39f18d", drop: [["ancientCore", 1, 1], ["slimeGel", 20, 35], ["coinsGold", 1, 3]], ai: "bossSlime", boss: true },
    golem: { name: "Iron Golem Guardian", hp: 1000, damage: 32, speed: 38, color: "#90969d", drop: [["guardianPlate", 1, 1], ["ironBar", 10, 18], ["coinsGold", 3, 5]], ai: "bossGolem", boss: true },
    dragon: { name: "Crystal Dragon", hp: 1800, damage: 42, speed: 72, color: "#70eaff", drop: [["dragonCrystal", 1, 1], ["crystalShard", 20, 32], ["coinsGold", 5, 8]], ai: "bossDragon", boss: true },
    overlord: { name: "Shadow Overlord", hp: 3000, damage: 52, speed: 62, color: "#b65cff", drop: [["shadowHeart", 1, 1], ["shadowEssence", 30, 50]], ai: "bossOverlord", boss: true }
  };

  const OBJECTIVES = [
    { text: "Collect 10 wood", done: g => countItem(g.inventory, "wood") >= 10 || g.stats.woodCollected >= 10 },
    { text: "Craft planks", done: g => countItem(g.inventory, "planks") > 0 || g.stats.crafted.planks },
    { text: "Craft a crafting table", done: g => countItem(g.inventory, "craftingTable") > 0 || g.stats.crafted.craftingTable },
    { text: "Craft a wooden pickaxe", done: g => countItem(g.inventory, "woodenPickaxe") > 0 || g.stats.crafted.woodenPickaxe },
    { text: "Mine 20 stone", done: g => countItem(g.inventory, "stone") >= 20 || g.stats.stoneMined >= 20 },
    { text: "Craft a furnace", done: g => countItem(g.inventory, "furnace") > 0 || g.stats.crafted.furnace },
    { text: "Find coal", done: g => countItem(g.inventory, "coal") > 0 || countItem(g.inventory, "coalOre") > 0 || g.stats.crafted.coal },
    { text: "Craft torches", done: g => g.stats.crafted.torch || g.stats.crafted.torchOre4 || g.stats.crafted.torch4 },
    { text: "Mine iron ore", done: g => countItem(g.inventory, "ironOre") > 0 || countItem(g.inventory, "ironBar") > 0 || g.stats.crafted.ironBar },
    { text: "Smelt iron bars", done: g => countItem(g.inventory, "ironBar") > 0 || g.stats.crafted.ironBar },
    { text: "Craft iron sword or iron pickaxe", done: g => countItem(g.inventory, "ironSword") > 0 || countItem(g.inventory, "ironPickaxe") > 0 || g.stats.crafted.ironSword || g.stats.crafted.ironPickaxe },
    { text: "Defeat King Slime Ancient", done: g => g.bossesDefeated.kingSlime },
    { text: "Find crystal cave", done: g => g.player.y / TILE > 72 || g.stats.foundCrystalCave },
    { text: "Defeat Crystal Dragon", done: g => g.bossesDefeated.dragon },
    { text: "Enter corrupted biome", done: g => g.biomeAtPixel(g.player.x) === "Corrupted" || g.stats.enteredCorruption },
    { text: "Defeat Shadow Overlord", done: g => g.bossesDefeated.overlord }
  ];

  function item(name, type, maxStack, extra) {
    return Object.assign({ name, type, maxStack }, extra || {});
  }

  function tool(name, level, power, icon) {
    return item(name, "Tool", 1, { toolLevel: level, miningPower: power, icon });
  }

  function weapon(name, damage, cooldown, icon, extra) {
    return item(name, "Weapon", 1, Object.assign({ damage, cooldown, icon }, extra || {}));
  }

  function armor(name, slot, defense, maxHealth, icon) {
    return item(name, "Armor", 1, { armorSlot: slot, defense, maxHealth, icon });
  }

  function shield(name, tier, reduction, durability, icon, extra) {
    return item(name, "Shield", 1, Object.assign({
      shield: true,
      offhand: true,
      shieldTier: tier,
      blockReduction: reduction,
      durabilityMax: durability,
      icon
    }, extra || {}));
  }

  function food(name, hunger, icon, extra) {
    return item(name, "Food", 16, Object.assign({ hungerRestore: hunger, icon }, extra || {}));
  }

  function consumable(name, icon, extra) {
    return item(name, "Consumable", 16, Object.assign({ icon }, extra || {}));
  }

  function recipe(id, name, station, ingredients, output, extraOutputs, meta) {
    return Object.assign({ id, name, station, ingredients, output, extraOutputs: extraOutputs || [] }, meta || {});
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function rectsOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function dist(a, b, c, d) {
    return Math.hypot(a - c, b - d);
  }

  function randFrom(seed) {
    let t = seed >>> 0;
    return function () {
      t += 0x6D2B79F5;
      let r = Math.imul(t ^ t >>> 15, 1 | t);
      r ^= r + Math.imul(r ^ r >>> 7, 61 | r);
      return ((r ^ r >>> 14) >>> 0) / 4294967296;
    };
  }

  function hashSeed(input) {
    const text = String(input || Date.now());
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function createStack(id, count, extra) {
    const stack = { id, count };
    const data = ITEMS[id];
    if (data && data.durabilityMax) {
      stack.durability = data.durabilityMax;
      stack.maxDurability = data.durabilityMax;
    }
    return Object.assign(stack, extra || {});
  }

  function cloneStack(stack) {
    if (!stack) return null;
    const cloned = { id: stack.id, count: stack.count };
    if (stack.durability !== undefined) cloned.durability = stack.durability;
    if (stack.maxDurability !== undefined) cloned.maxDurability = stack.maxDurability;
    return cloned;
  }

  function safeParseJSON(raw, fallback) {
    if (!raw) return fallback;
    try {
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function readJSONStorage(key, fallback) {
    try {
      return safeParseJSON(localStorage.getItem(key), fallback);
    } catch (e) {
      return fallback;
    }
  }

  function writeJSONStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function nowISO() {
    return new Date().toISOString();
  }

  function friendlyDate(value) {
    if (!value) return "Never";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Unknown";
    return date.toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  }

  function createWorldId() {
    const random = Math.floor(Math.random() * 0xffffff).toString(36);
    return "world-" + Date.now().toString(36) + "-" + random;
  }

  function sanitizeWorldName(name) {
    const cleaned = String(name || "").replace(/\s+/g, " ").trim();
    return cleaned ? cleaned.slice(0, 32) : "New World";
  }

  function cycleValue(list, value, step) {
    const index = Math.max(0, list.indexOf(value));
    return list[(index + (step || 1) + list.length) % list.length];
  }

  function checksumText(text) {
    let hash = 2166136261;
    for (let i = 0; i < text.length; i++) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(16).padStart(8, "0");
  }

  function cloneSaveValue(value) {
    return value == null ? value : JSON.parse(JSON.stringify(value));
  }

  function defaultSettings() {
    return {
      masterVolume: 100,
      musicVolume: 35,
      soundVolume: 55,
      uiVolume: 70,
      ambientVolume: 55,
      showFps: false,
      fullscreen: false,
      screenShake: true,
      difficulty: "Normal",
      particles: "Medium",
      lighting: "Simple",
      textureStyle: "Classic Pixel",
      texturePack: "Imported",
      uiScale: 1,
      resolutionScale: 1,
      autoSaveInterval: 120,
      showObjectives: true,
      showDamageNumbers: true,
      autoPickup: true,
      hungerWarnings: true,
      showTutorials: true,
      showCoordinates: false,
      hudScale: 1,
      hudPosition: "Classic Bottom",
      showArmorBar: true,
      showNumericHealth: false,
      showXPBar: true,
      showOffhandSlot: true,
      showEmptyArmorIcons: true,
      controlMode: "Auto Detect",
      joystickMode: "Fixed",
      mobileLayout: "Right Handed",
      mobileButtonSize: 56,
      mobileJoystickSize: 86,
      mobileButtonOpacity: 0.72,
      mobileHudScale: 1,
      mobileHotbarScale: 1,
      mobileTouchSensitivity: 1,
      mobileTapToMine: true,
      mobileTapToPlace: true,
      mobileAutoJump: true,
      mobileVibration: false,
      mobilePlacementMode: "Hybrid",
      mobileMiningMode: "Hybrid",
      mobileShowHelp: true,
      mobilePerformanceMode: false,
      mobileRenderDistance: "Normal",
      mobileShowRotateWarning: true,
      largerText: false,
      highContrast: false,
      reduceFlashing: false,
      colourBlindBars: false
    };
  }

  function defaultWorldOptions(nextName) {
    return {
      name: sanitizeWorldName(nextName || "New World"),
      seed: "",
      gameMode: "Survival",
      difficulty: "Normal",
      worldSize: "Medium",
      generateStructures: true,
      generateCaves: true,
      generateOres: true,
      generateTrees: true,
      startingChest: true,
      keepInventory: false,
      cheats: false,
      texturePack: "Imported"
    };
  }

  function stationLabel(station) {
    return STATION_LABELS[station] || station || "Crafting";
  }

  function inferItemCategory(id, data) {
    if (data.type === "Tool") return "Tools";
    if (data.type === "Weapon") return "Weapons";
    if (data.type === "Armor" || data.type === "Shield") return "Armor";
    if (data.type === "Food" || data.type === "Consumable") return "Food";
    if (id === "craftingTable" || id === "furnace" || id === "chest" || id === "anvil" || id === "portalFrame") return "Utility";
    if (id === "torch" || id === "door" || id === "ladder" || id === "platform") return "Building";
    if (data.place) return "Building";
    if (/shadow|crystal|core|heart|plate|dragon|crown/i.test(id)) return "Magic";
    if (data.type === "Coin") return "Misc";
    return "Materials";
  }

  function inferItemRarity(id, data) {
    if (/shadow/i.test(id)) return "Shadow";
    if (/dragon|heart|ancientCore|guardianPlate|slimeCrown|fireStaff/i.test(id)) return "Legendary";
    if (/crystal|bigHealing|golden/i.test(id)) return "Epic";
    if (/gold|iron|regeneration|strength|speed/i.test(id)) return "Rare";
    if (/copper|coal|stone|leather|slime|healing/i.test(id)) return "Uncommon";
    return data.type === "Coin" ? "Uncommon" : "Common";
  }

  function inferItemDescription(id, data) {
    if (data.place) return "Placeable block used for building, crafting stations, or world utility.";
    if (data.type === "Tool") return "Mining tool with a clear tier and faster block breaking.";
    if (data.type === "Weapon") return data.ranged ? "Ranged weapon for fighting enemies from a safer distance." : "Melee weapon for close combat.";
    if (data.type === "Armor") return "Equippable armor piece that raises defense and maximum health.";
    if (data.type === "Shield") return "Offhand Shield that blocks front-facing damage while raised.";
    if (data.type === "Food") return "Food item that restores hunger when used from the hotbar.";
    if (data.type === "Consumable") return data.summon ? "Special consumable used to summon or unlock boss progression." : "Potion item with a temporary survival effect.";
    if (data.type === "Coin") return "Currency dropped by enemies and found in loot.";
    if (/bar/i.test(id)) return "Refined metal used for stronger tools, weapons, armor, and stations.";
    if (/ore/i.test(id)) return "Raw ore that becomes more useful after smelting.";
    if (/shard|essence|core|plate|heart|crystal/i.test(id)) return "Rare progression material for advanced gear and boss crafting.";
    return "Crafting material used in survival recipes.";
  }

  function setupItemCatalog() {
    for (const [id, data] of Object.entries(ITEMS)) {
      data.id = id;
      data.category = data.category || inferItemCategory(id, data);
      data.rarity = data.rarity || inferItemRarity(id, data);
      data.description = data.description || inferItemDescription(id, data);
    }
  }

  function inferRecipeCategory(recipeData) {
    const outputId = recipeData.output[0];
    const itemData = ITEMS[outputId] || {};
    if (["craftingTable", "furnace", "chest", "anvil", "portalFrame"].includes(outputId)) return "utility";
    if (["planks", "stoneBricks", "glass", "door", "ladder", "platform", "torch"].includes(outputId)) return "building";
    if (itemData.type === "Tool") return "tools";
    if (itemData.type === "Weapon" || outputId === "arrow") return "weapons";
    if (itemData.type === "Armor" || itemData.type === "Shield" || (recipeData.extraOutputs || []).some(out => ITEMS[out[0]] && ITEMS[out[0]].type === "Armor")) return "armor";
    if (itemData.type === "Food" || itemData.type === "Consumable") return outputId === "slimeCrown" ? "magic" : "food";
    if (/shadow|crystal|portal|core|heart|plate/i.test(recipeData.id + outputId)) return "magic";
    return "materials";
  }

  function setupRecipeCatalog() {
    const alwaysVisible = new Set(["planks4", "sticks4", "table", "bread"]);
    RECIPES.forEach((recipeData, index) => {
      const outputId = recipeData.output[0];
      recipeData.outputItemID = outputId;
      recipeData.outputCount = recipeData.output[1];
      recipeData.requiredStation = recipeData.station;
      recipeData.category = recipeData.category || inferRecipeCategory(recipeData);
      recipeData.unlock = recipeData.unlock || RECIPE_UNLOCKS[recipeData.id] || recipeData.ingredients.map(v => v[0]);
      recipeData.discoveredByDefault = recipeData.discoveredByDefault || alwaysVisible.has(recipeData.id);
      recipeData.requiresFuel = recipeData.requiresFuel || recipeData.station === "furnace";
      recipeData.sortOrder = recipeData.sortOrder || (index + 1) * 10;
    });
  }

  function countItem(inv, id) {
    let total = 0;
    for (const stack of inv) if (stack && stack.id === id) total += stack.count;
    return total;
  }

  function defaultBosses() {
    return { kingSlime: false, golem: false, dragon: false, overlord: false };
  }

  function defaultStats() {
    return {
      daysSurvived: 1,
      blocksMined: 0,
      enemiesDefeated: 0,
      bossesDefeated: 0,
      itemsCrafted: 0,
      woodCollected: 0,
      stoneMined: 0,
      foundCrystalCave: false,
      enteredCorruption: false,
      crafted: {}
    };
  }

  function mergeStats(saved) {
    const merged = defaultStats();
    Object.assign(merged, saved || {});
    merged.crafted = Object.assign({}, defaultStats().crafted, (saved && saved.crafted) || {});
    return merged;
  }

  function normalizeInventory(inv, size) {
    const normalized = Array.from({ length: size }, () => null);
    if (!Array.isArray(inv)) return normalized;
    for (let i = 0; i < Math.min(size, inv.length); i++) {
      const stack = inv[i];
      if (stack && ITEMS[stack.id] && stack.count > 0) {
        normalized[i] = cloneStack(stack);
        normalized[i].count = Math.min(stack.count, ITEMS[stack.id].maxStack || 64);
        if (ITEMS[stack.id].durabilityMax && normalized[i].durability === undefined) {
          normalized[i].durability = ITEMS[stack.id].durabilityMax;
          normalized[i].maxDurability = ITEMS[stack.id].durabilityMax;
        }
      }
    }
    return normalized;
  }

  setupItemCatalog();
  setupRecipeCatalog();

  class BlockboundGame {
    constructor(options) {
      this.options = options || {};
      this.host = this.options.host || document.body;
      this.canvas = document.createElement("canvas");
      this.canvas.width = W;
      this.canvas.height = H;
      this.canvas.className = "blockbound-canvas";
      this.canvas.tabIndex = 0;
      this.canvas.setAttribute("aria-label", "Blockbound Survival playable canvas");
      this.ctx = this.canvas.getContext("2d");
      this.ctx.imageSmoothingEnabled = false;
      this.host.innerHTML = "";
      this.host.appendChild(this.canvas);
      this.statusEl = document.createElement("div");
      this.statusEl.id = "blockbound-status";
      this.statusEl.hidden = true;
      this.host.appendChild(this.statusEl);
      this.audio = null;
      this.keys = Object.create(null);
      this.mouse = { x: 0, y: 0, wx: 0, wy: 0, down: false, right: false, clicked: false, rightClicked: false };
      this.touch = this.defaultTouchState();
      this.lastInputType = this.hasTouchSupport() ? "touchCandidate" : "keyboard";
      this.viewport = { width: W, height: H, portrait: false, safeBottom: 0 };
      this.mobileButtonRects = [];
      this.mobileHudVisible = false;
      this.craftingGrid = Array.from({ length: 4 }, () => null);
      this.inventoryDrag = null;
      this.hoveredInventorySlotRef = null;
      this.creativeCategory = "building";
      this.creativeViewMode = "split";
      this.creativeSearch = "";
      this.creativeSearchActive = false;
      this.creativePage = 0;
      this.lastCreativeHover = "";
      this.buttons = [];
      this.notifications = [];
      this.uiHover = null;
      this.state = "mainMenu";
      this.menuMode = "main";
      this.returnToPause = false;
      this.settingsTab = "Graphics";
      this.worldListScroll = 0;
      this.selectedWorldId = null;
      this.exportText = "";
      this.importExportMessage = "";
      this.popup = null;
      this.loadingTip = LOADING_TIPS[Math.floor(Math.random() * LOADING_TIPS.length)];
      this.last = performance.now();
      this.camera = { x: 0, y: 0, shake: 0 };
      this.screenFlash = 0;
      this.fps = 0;
      this.fpsAccum = 0;
      this.fpsFrames = 0;
      this.settings = defaultSettings();
      this.loadSettings();
      this.savedWorlds = this.loadWorldList();
      this.currentWorldId = localStorage.getItem("blockbound-survival-last-world-v1") || "";
      this.worldMeta = null;
      this.worldOptions = null;
      this.autoSaveTimer = 0;
      this.saveFlash = 0;
      this.createWorldDraft = defaultWorldOptions(this.nextWorldName());
      this.createWorldDraft.difficulty = this.settings.difficulty || "Normal";
      this.createWorldDraft.texturePack = this.settings.texturePack || "Imported";
      window.__blockboundGame = this;
      this.generateOrApplyImprovedTextures();
      this.loadImportedTextures();
      this.migrateLegacySaveIfNeeded();
      this.savedWorlds = this.loadWorldList();
      this.writeStatus();
      this.updateViewportInfo();
      this.bindInput();
      setTimeout(() => this.canvas.focus(), 0);
      this.loop = this.loop.bind(this);
      requestAnimationFrame(this.loop);
    }

    loadSettings() {
      const saved = readJSONStorage(SETTINGS_KEY, null);
      if (saved && typeof saved === "object") {
        this.settings = Object.assign(defaultSettings(), saved);
      }
      if (!DIFFICULTIES.includes(this.settings.difficulty)) this.settings.difficulty = "Normal";
      if (!TEXTURE_STYLES.includes(this.settings.textureStyle)) this.settings.textureStyle = "Classic Pixel";
      if (!TEXTURE_PACKS.includes(this.settings.texturePack)) this.settings.texturePack = "Imported";
      if (!["Classic Bottom", "Top Left", "Compact"].includes(this.settings.hudPosition)) this.settings.hudPosition = "Classic Bottom";
      if (!CONTROL_MODES.includes(this.settings.controlMode)) this.settings.controlMode = "Auto Detect";
      if (!JOYSTICK_MODES.includes(this.settings.joystickMode)) this.settings.joystickMode = "Fixed";
      if (!MOBILE_LAYOUTS.includes(this.settings.mobileLayout)) this.settings.mobileLayout = "Right Handed";
      if (!MOBILE_PLACEMENT_MODES.includes(this.settings.mobilePlacementMode)) this.settings.mobilePlacementMode = "Hybrid";
      if (!["Hybrid", "Button Only", "Tap World"].includes(this.settings.mobileMiningMode)) this.settings.mobileMiningMode = "Hybrid";
      this.settings.hudScale = clamp(Number(this.settings.hudScale) || 1, 0.75, 1.35);
      this.settings.mobileHudScale = clamp(Number(this.settings.mobileHudScale) || 1, 0.8, 1.3);
      this.settings.mobileHotbarScale = clamp(Number(this.settings.mobileHotbarScale) || 1, 0.85, 1.25);
      this.settings.mobileButtonSize = clamp(Number(this.settings.mobileButtonSize) || 56, 46, 76);
      this.settings.mobileJoystickSize = clamp(Number(this.settings.mobileJoystickSize) || 86, 70, 118);
      this.settings.mobileButtonOpacity = clamp(Number(this.settings.mobileButtonOpacity) || 0.72, 0.45, 0.95);
      this.settings.mobileTouchSensitivity = clamp(Number(this.settings.mobileTouchSensitivity) || 1, 0.65, 1.5);
      return this.settings;
    }

    saveSettings(silent) {
      try {
        writeJSONStorage(SETTINGS_KEY, this.settings);
        if (!silent) this.addNotification("Settings saved");
        return true;
      } catch (e) {
        if (!silent) this.addNotification("Settings could not be saved");
        return false;
      }
    }

    resetSettings() {
      this.settings = defaultSettings();
      this.settingsTab = "Graphics";
      this.saveSettings(true);
      this.addNotification("Settings reset");
    }

    texturePackEnabled() {
      return (this.settings.texturePack || "Imported") === "Imported";
    }

    loadImportedTextures() {
      const entries = Object.entries(TEXTURE_CANDIDATES).filter(([key]) => isTexturePackKey(key));
      this.importedTextures = {
        ready: false,
        total: entries.length,
        loaded: 0,
        map: Object.create(null),
        used: [],
        missing: [],
        tried: Object.create(null)
      };
      if (!entries.length) {
        this.importedTextures.ready = true;
        return;
      }
      let pending = entries.length;
      const done = () => {
        pending--;
        if (pending <= 0) {
          this.importedTextures.ready = true;
          this.importedTextures.used.sort((a, b) => a.key.localeCompare(b.key));
          this.importedTextures.missing.sort((a, b) => a.key.localeCompare(b.key));
          if (this.importedTextures.loaded > 0) this.addNotification("Texture pack items/blocks loaded: " + this.importedTextures.loaded);
        }
      };
      for (const [key, paths] of entries) {
        this.loadFirstTextureCandidate(key, paths, done);
      }
    }

    textureCandidatePathsFor(key, paths) {
      const list = Array.isArray(paths) ? paths.slice() : [];
      return list.filter(path => !String(path).startsWith("imported_inventory_gui/"));
    }

    loadFirstTextureCandidate(key, paths, done) {
      const list = this.textureCandidatePathsFor(key, paths);
      this.importedTextures.tried[key] = list.slice();
      let index = 0;
      const tryNext = () => {
        if (index >= list.length) {
          this.importedTextures.missing.push({ key, tried: list });
          done();
          return;
        }
        const path = list[index++];
        const img = new Image();
        img.onload = () => {
          this.importedTextures.map[key] = img;
          this.importedTextures.loaded++;
          this.importedTextures.used.push({ key, path, width: img.naturalWidth || img.width, height: img.naturalHeight || img.height });
          done();
        };
        img.onerror = tryNext;
        img.src = path;
      };
      tryNext();
    }

    reloadTextures() {
      this.loadImportedTextures();
      this.addNotification("Reloading item/block textures");
    }

    textureFor(key) {
      if (!this.texturePackEnabled() || !this.importedTextures) return null;
      if (!isTexturePackKey(key)) return null;
      return this.importedTextures.map[key] || null;
    }

    blockTextureFor(id) {
      return this.textureFor("block." + id) || (this.blockTextures && this.blockTextures[id]) || null;
    }

    itemTextureFor(id) {
      const direct = this.textureFor("item." + id);
      if (direct) return direct;
      const data = ITEMS[id];
      if (data && data.place) return this.textureFor("block." + data.place);
      return null;
    }

    entityTextureFor(type) {
      return this.textureFor("entity." + type);
    }

    applyTextureSmoothing(ctx) {
      const style = this.settings.textureStyle || "Classic Pixel";
      ctx.imageSmoothingEnabled = style !== "Classic Pixel";
      if (ctx.imageSmoothingQuality) ctx.imageSmoothingQuality = style === "High Detail" ? "high" : "low";
    }

    drawTextureImage(ctx, img, x, y, w, h, alpha) {
      if (!img) return false;
      ctx.save();
      if (alpha !== undefined) ctx.globalAlpha *= alpha;
      this.applyTextureSmoothing(ctx);
      ctx.drawImage(img, Math.round(x), Math.round(y), Math.round(w), Math.round(h));
      ctx.restore();
      return true;
    }

    drawTextureFit(ctx, img, x, y, w, h, pad) {
      if (!img) return false;
      const inset = pad || 0;
      const iw = img.naturalWidth || img.width || 1;
      const ih = img.naturalHeight || img.height || 1;
      const aw = Math.max(1, w - inset * 2);
      const ah = Math.max(1, h - inset * 2);
      const scale = Math.min(aw / iw, ah / ih);
      const dw = Math.max(1, iw * scale);
      const dh = Math.max(1, ih * scale);
      return this.drawTextureImage(ctx, img, x + inset + (aw - dw) / 2, y + inset + (ah - dh) / 2, dw, dh);
    }

    drawTextureTiled(ctx, img, x, y, w, h, tileSize, alpha) {
      if (!img) return false;
      const size = tileSize || 32;
      ctx.save();
      if (alpha !== undefined) ctx.globalAlpha *= alpha;
      this.applyTextureSmoothing(ctx);
      for (let yy = y; yy < y + h; yy += size) {
        for (let xx = x; xx < x + w; xx += size) {
          ctx.drawImage(img, Math.round(xx), Math.round(yy), Math.min(size, x + w - xx), Math.min(size, y + h - yy));
        }
      }
      ctx.restore();
      return true;
    }

    textureReport() {
      const report = this.importedTextures || { used: [], missing: [] };
      return {
        loaded: report.loaded || 0,
        total: report.total || Object.keys(TEXTURE_CANDIDATES).filter(isTexturePackKey).length,
        used: (report.used || []).map(v => v.key + " -> " + v.path),
        missing: (report.missing || []).map(v => v.key + " tried " + v.tried.join(", "))
      };
    }

    loadWorldList() {
      const saved = readJSONStorage(WORLD_LIST_KEY, []);
      const list = Array.isArray(saved) ? saved : [];
      return list
        .filter(w => w && w.id)
        .map(w => Object.assign({ version: GAME_VERSION, days: 1, imported: false }, w))
        .sort((a, b) => String(b.lastPlayed || "").localeCompare(String(a.lastPlayed || "")));
    }

    saveWorldList(list) {
      const clean = (Array.isArray(list) ? list : this.savedWorlds || [])
        .filter(w => w && w.id)
        .sort((a, b) => String(b.lastPlayed || "").localeCompare(String(a.lastPlayed || "")));
      this.savedWorlds = clean;
      writeJSONStorage(WORLD_LIST_KEY, clean);
      return clean;
    }

    upsertWorldMetadata(meta) {
      const list = this.loadWorldList().filter(w => w.id !== meta.id);
      list.push(meta);
      return this.saveWorldList(list);
    }

    nextWorldName() {
      const count = this.loadWorldList().length + 1;
      return "World " + count;
    }

    worldMetadataFromPayload(payload) {
      const meta = payload.Metadata || payload.metadata || {};
      const player = payload.player || payload.PlayerData || {};
      const id = payload.WorldID || payload.worldId || meta.id || createWorldId();
      return {
        id,
        name: sanitizeWorldName(payload.WorldName || payload.worldName || meta.name || "New World"),
        seedText: payload.SeedText || payload.seedText || meta.seedText || String(payload.seed || ""),
        seed: payload.seed || meta.seed || 1,
        created: payload.CreatedDate || meta.created || nowISO(),
        lastPlayed: payload.LastPlayedDate || meta.lastPlayed || nowISO(),
        gameMode: payload.GameMode || meta.gameMode || "Survival",
        difficulty: payload.Difficulty || meta.difficulty || "Normal",
        worldSize: payload.WorldSize || meta.worldSize || "Medium",
        days: payload.dayNumber || payload.DaysSurvived || meta.days || 1,
        health: Math.round(player.health || 100),
        hunger: Math.round(player.hunger || 100),
        cheats: !!(payload.CheatsEnabled || meta.cheats),
        keepInventory: !!(payload.KeepInventory || meta.keepInventory),
        texturePack: payload.TexturePack || meta.texturePack || "Imported",
        imported: !!(payload.Imported || meta.imported),
        version: payload.GameVersion || meta.version || GAME_VERSION,
        thumbnail: payload.Thumbnail || meta.thumbnail || null
      };
    }

    migrateLegacySaveIfNeeded() {
      const list = this.loadWorldList();
      if (list.length > 0 || localStorage.getItem("blockbound-survival-legacy-migrated-v1")) return;
      const legacy = readJSONStorage(SAVE_KEY, null);
      if (!legacy || !legacy.player) return;
      const id = createWorldId();
      const payload = Object.assign({}, legacy, {
        FormatName: "BlockboundWorld",
        FormatVersion: EXPORT_FORMAT_VERSION,
        GameVersion: GAME_VERSION,
        SaveVersion: SAVE_VERSION,
        WorldID: id,
        WorldName: "Legacy World",
        CreatedDate: nowISO(),
        LastPlayedDate: nowISO(),
        GameMode: "Survival",
        Difficulty: (legacy.settings && legacy.settings.difficulty) || "Normal",
        WorldSize: "Medium",
        TexturePack: "Imported",
        Imported: false
      });
      try {
        localStorage.setItem(WORLD_KEY_PREFIX + id, JSON.stringify(payload));
        this.upsertWorldMetadata(this.worldMetadataFromPayload(payload));
        localStorage.setItem("blockbound-survival-last-world-v1", id);
        localStorage.setItem("blockbound-survival-legacy-migrated-v1", "1");
      } catch (e) {
        this.addNotification("Could not migrate old save");
      }
    }

    bindInput() {
      const updateMouseFromEvent = event => {
        const rect = this.canvas.getBoundingClientRect();
        this.mouse.x = (event.clientX - rect.left) * W / rect.width;
        this.mouse.y = (event.clientY - rect.top) * H / rect.height;
      };
      this.canvas.addEventListener("mousemove", event => {
        updateMouseFromEvent(event);
        this.noteInputType("mouse");
        if (this.inventoryOpen && this.inventoryDrag) this.updateInventoryDrag();
      });
      this.canvas.addEventListener("mousedown", event => {
        updateMouseFromEvent(event);
        this.noteInputType("mouse");
        this.ensureAudio();
        this.canvas.focus();
        if (event.button === 0) {
          this.mouse.down = true;
          this.mouse.clicked = true;
        }
        if (event.button === 2) {
          this.mouse.right = true;
          this.mouse.rightClicked = true;
        }
        event.preventDefault();
      });
      window.addEventListener("mouseup", event => {
        updateMouseFromEvent(event);
        if (this.inventoryOpen && this.inventoryDrag) this.finishInventoryDrag(event);
        if (event.button === 0) this.mouse.down = false;
        if (event.button === 2) this.mouse.right = false;
      });
      this.canvas.addEventListener("contextmenu", event => event.preventDefault());
      this.canvas.addEventListener("wheel", event => {
        if (!this.player || this.inventoryOpen) return;
        this.noteInputType("mouse");
        this.selectedHotbar = (this.selectedHotbar + (event.deltaY > 0 ? 1 : 8)) % 9;
        this.playTone(520, 0.025);
        event.preventDefault();
      }, { passive: false });
      window.addEventListener("keydown", event => {
        const key = event.key.toLowerCase();
        this.noteInputType("keyboard");
        this.keys[key] = true;
        this.handleKeyPress(key, event);
        if ([" ", "tab", "escape"].includes(key)) event.preventDefault();
      });
      window.addEventListener("keyup", event => {
        this.keys[event.key.toLowerCase()] = false;
      });
      this.canvas.addEventListener("touchstart", event => this.handleTouchStart(event), { passive: false });
      this.canvas.addEventListener("touchmove", event => this.handleTouchMove(event), { passive: false });
      this.canvas.addEventListener("touchend", event => this.handleTouchEnd(event), { passive: false });
      this.canvas.addEventListener("touchcancel", event => this.handleTouchEnd(event), { passive: false });
      window.addEventListener("resize", () => this.updateViewportInfo());
      window.addEventListener("orientationchange", () => setTimeout(() => this.updateViewportInfo(), 80));
    }

    defaultTouchState() {
      return {
        active: false,
        started: false,
        activeButtons: Object.create(null),
        buttons: Object.create(null),
        joystick: { active: false, id: null, startX: 0, startY: 0, x: 0, y: 0, dx: 0, dy: 0, mag: 0 },
        worldPointerId: null,
        actionPointerId: null,
        worldMining: false,
        isTouchingUI: false,
        targetScreen: { x: W / 2, y: H / 2 },
        targetWorld: { x: 0, y: 0 },
        placeRepeat: 0,
        lastTapTime: 0,
        lastTapSlot: -1,
        longPress: null,
        lastInputAt: 0
      };
    }

    hasTouchSupport() {
      return !!(navigator.maxTouchPoints > 0 || navigator.msMaxTouchPoints > 0 || "ontouchstart" in window);
    }

    detectTouchInput() {
      return this.hasTouchSupport() || this.lastInputType === "touch" || !!(this.touch && this.touch.started);
    }

    noteInputType(type) {
      if (type === "touch") {
        this.lastInputType = "touch";
        if (this.touch) this.touch.started = true;
      } else if (this.settings && this.settings.controlMode !== "Mobile Touch") {
        this.lastInputType = type || "keyboard";
      }
    }

    setControlMode(mode) {
      if (!CONTROL_MODES.includes(mode)) return false;
      this.settings.controlMode = mode;
      if (mode === "Mobile Touch") this.lastInputType = "touch";
      if (mode === "Keyboard + Mouse") this.lastInputType = "keyboard";
      this.saveSettings(true);
      return true;
    }

    updateControlMode(inputKind) {
      if (inputKind) this.noteInputType(inputKind);
      return this.settings.controlMode || "Auto Detect";
    }

    usingMobileControls() {
      const mode = this.settings && this.settings.controlMode ? this.settings.controlMode : "Auto Detect";
      if (mode === "Mobile Touch") return true;
      if (mode === "Keyboard + Mouse") return false;
      return this.lastInputType === "touch" || !!(this.touch && (this.touch.active || this.touch.started && this.hasTouchSupport()));
    }

    updateViewportInfo() {
      const width = window.innerWidth || W;
      const height = window.innerHeight || H;
      this.viewport = {
        width,
        height,
        portrait: height > width,
        safeBottom: height > width ? 14 : 0
      };
    }

    canvasPointFromTouch(touch) {
      const rect = this.canvas.getBoundingClientRect();
      const rw = rect.width || W;
      const rh = rect.height || H;
      return {
        x: clamp((touch.clientX - rect.left) * W / rw, 0, W),
        y: clamp((touch.clientY - rect.top) * H / rh, 0, H)
      };
    }

    routeTouchAsClick(point, rightClick) {
      this.mouse.x = point.x;
      this.mouse.y = point.y;
      this.updateMouseWorld();
      if (rightClick) this.mouse.rightClicked = true;
      else this.mouse.clicked = true;
    }

    handleTouchStart(event) {
      event.preventDefault();
      this.ensureAudio();
      this.canvas.focus();
      this.noteInputType("touch");
      this.touch.active = true;
      this.touch.lastInputAt = performance.now();
      for (const raw of event.changedTouches) {
        const point = this.canvasPointFromTouch(raw);
        if (this.state !== "playing" || this.inventoryOpen) {
          if (this.inventoryOpen && this.state === "playing") {
            this.mouse.x = point.x;
            this.mouse.y = point.y;
            this.touch.longPress = { id: raw.identifier, x: point.x, y: point.y, start: performance.now(), moved: false };
            continue;
          }
          this.routeTouchAsClick(point, false);
          continue;
        }
        const hotbarSlot = this.hotbarSlotAt(point.x, point.y);
        if (hotbarSlot >= 0) {
          this.selectMobileHotbarSlot(hotbarSlot);
          this.touch.activeButtons[raw.identifier] = "hotbar";
          continue;
        }
        const control = this.mobileControlAt(point.x, point.y);
        if (control) {
          if (control.action === "joystick") this.startJoystickTouch(raw.identifier, point);
          else this.pressMobileButton(control.action, raw.identifier, point);
          continue;
        }
        this.startMobileWorldTouch(raw.identifier, point);
      }
    }

    handleTouchMove(event) {
      event.preventDefault();
      this.noteInputType("touch");
      this.touch.lastInputAt = performance.now();
      for (const raw of event.changedTouches) {
        const point = this.canvasPointFromTouch(raw);
        if (this.touch.joystick.id === raw.identifier) {
          this.updateJoystickTouch(point);
        } else if (this.touch.worldPointerId === raw.identifier) {
          this.setMobileWorldTarget(point.x, point.y);
          this.touch.worldMining = this.settings.mobileMiningMode !== "Button Only";
        } else if (this.touch.longPress && this.touch.longPress.id === raw.identifier) {
          this.mouse.x = point.x;
          this.mouse.y = point.y;
          if (dist(point.x, point.y, this.touch.longPress.x, this.touch.longPress.y) > 10) this.touch.longPress.moved = true;
        } else if (this.touch.activeButtons[raw.identifier]) {
          const action = this.touch.activeButtons[raw.identifier];
          if (action !== "hotbar") {
            const control = this.mobileControlAt(point.x, point.y);
            this.touch.buttons[action] = !!(control && control.action === action);
          }
        } else if (this.state !== "playing" || this.inventoryOpen) {
          this.mouse.x = point.x;
          this.mouse.y = point.y;
        }
      }
    }

    handleTouchEnd(event) {
      event.preventDefault();
      for (const raw of event.changedTouches) {
        if (this.touch.joystick.id === raw.identifier) {
          this.stopJoystickTouch();
        }
        if (this.touch.worldPointerId === raw.identifier) {
          this.touch.worldPointerId = null;
          this.touch.worldMining = false;
        }
        if (this.touch.longPress && this.touch.longPress.id === raw.identifier) {
          const lp = this.touch.longPress;
          const point = this.canvasPointFromTouch(raw);
          this.touch.longPress = null;
          this.routeTouchAsClick(point, !lp.moved && performance.now() - lp.start > 420);
        }
        const action = this.touch.activeButtons[raw.identifier];
        if (action) {
          if (action !== "hotbar") this.releaseMobileButton(action);
          delete this.touch.activeButtons[raw.identifier];
        }
      }
      if (event.touches.length === 0) {
        this.touch.active = false;
        this.touch.isTouchingUI = false;
        this.touch.longPress = null;
        this.mouse.down = false;
        this.mouse.right = false;
      }
    }

    startJoystickTouch(identifier, point) {
      const layout = this.mobileControlLayout();
      const stick = layout.joystick;
      this.touch.joystick.active = true;
      this.touch.joystick.id = identifier;
      this.touch.joystick.startX = this.settings.joystickMode === "Floating" ? point.x : stick.cx;
      this.touch.joystick.startY = this.settings.joystickMode === "Floating" ? point.y : stick.cy;
      this.touch.joystick.x = point.x;
      this.touch.joystick.y = point.y;
      this.touch.activeButtons[identifier] = "joystick";
      this.updateJoystickTouch(point);
    }

    updateJoystickTouch(point) {
      const stick = this.touch.joystick;
      const max = Math.max(18, (this.settings.mobileJoystickSize || 86) * 0.42);
      const dx = point.x - stick.startX;
      const dy = point.y - stick.startY;
      const mag = Math.min(1, Math.hypot(dx, dy) / max);
      const angle = Math.atan2(dy, dx);
      stick.dx = Math.cos(angle) * mag;
      stick.dy = Math.sin(angle) * mag;
      stick.mag = mag;
      stick.x = stick.startX + Math.cos(angle) * max * mag;
      stick.y = stick.startY + Math.sin(angle) * max * mag;
    }

    stopJoystickTouch() {
      this.touch.joystick = { active: false, id: null, startX: 0, startY: 0, x: 0, y: 0, dx: 0, dy: 0, mag: 0 };
    }

    mobileMoveAxis() {
      const stick = this.touch && this.touch.joystick;
      if (!stick || !stick.active || stick.mag < 0.16) return 0;
      return clamp(stick.dx, -1, 1);
    }

    startMobileWorldTouch(identifier, point) {
      this.touch.worldPointerId = identifier;
      this.touch.activeButtons[identifier] = "world";
      this.setMobileWorldTarget(point.x, point.y);
      const held = this.getSelectedItem();
      const data = held ? ITEMS[held.id] : null;
      if (this.settings.mobilePlacementMode === "Tap World" && this.settings.mobileTapToPlace && data && data.place) {
        this.mouse.rightClicked = true;
        this.mobileVibrate(12);
      } else {
        this.touch.worldMining = this.settings.mobileTapToMine !== false && this.settings.mobileMiningMode !== "Button Only";
        if (this.touch.worldMining) this.mouse.down = true;
      }
    }

    setMobileWorldTarget(screenX, screenY) {
      this.touch.targetScreen = { x: clamp(screenX, 0, W), y: clamp(screenY, 0, H) };
      this.mouse.x = this.touch.targetScreen.x;
      this.mouse.y = this.touch.targetScreen.y;
      this.updateMouseWorld();
      this.touch.targetWorld = { x: this.mouse.wx, y: this.mouse.wy };
    }

    setMobileAimFromPlayerFacing() {
      if (!this.player) return;
      const x = clamp(this.player.x + this.player.w / 2 - this.camera.x + this.player.facing * TILE * 2.2, 12, W - 12);
      const y = clamp(this.player.y + this.player.h / 2 - this.camera.y, 20, H - 20);
      this.setMobileWorldTarget(x, y);
    }

    selectMobileHotbarSlot(slot) {
      this.selectedHotbar = clamp(slot, 0, 8);
      const now = performance.now();
      const stack = this.inventory && this.inventory[slot];
      if (stack && this.touch.lastTapSlot === slot && now - this.touch.lastTapTime < 330) {
        this.useSelectedItem();
      }
      this.touch.lastTapSlot = slot;
      this.touch.lastTapTime = now;
      this.playTone(520, 0.03);
      this.mobileVibrate(8);
    }

    pressMobileButton(action, identifier, point) {
      this.touch.buttons[action] = true;
      this.touch.activeButtons[identifier] = action;
      this.touch.isTouchingUI = true;
      if (["attack", "place", "shield", "jump", "sprint", "sneak"].includes(action)) this.setMobileAimFromPlayerFacing();
      if (action === "place") {
        this.mouse.rightClicked = true;
        this.touch.placeRepeat = 0.24;
      } else if (action === "inventory") {
        this.toggleInventory();
        this.releaseMobileButton(action);
      } else if (action === "interact") {
        this.interact();
        this.releaseMobileButton(action);
      } else if (action === "pause") {
        this.saveGame(true);
        this.state = "pause";
        this.releaseMobileButton(action);
      } else if (action === "objectives") {
        this.questOpen = !this.questOpen;
        this.releaseMobileButton(action);
      } else if (action === "drop") {
        this.dropSelected();
        this.releaseMobileButton(action);
      } else if (action === "save") {
        this.saveGame();
        this.releaseMobileButton(action);
      }
      this.playTone(action === "attack" ? 360 : action === "place" ? 260 : 520, 0.025);
      this.mobileVibrate(action === "attack" ? 10 : 6);
    }

    releaseMobileButton(action) {
      if (!this.touch || !this.touch.buttons) return;
      this.touch.buttons[action] = false;
      if (action === "attack") this.mouse.down = false;
      if (action === "shield" && this.shieldBlock) this.shieldBlock.active = false;
    }

    updateMobileInput(dt) {
      if (!this.usingMobileControls()) return;
      if (!this.touch) this.touch = this.defaultTouchState();
      if (this.state !== "playing" || this.inventoryOpen) {
        this.touch.worldMining = false;
        this.mouse.down = this.lastInputType === "touch" ? false : this.mouse.down;
        return;
      }
      if (this.touch.buttons.attack || this.touch.worldMining) {
        this.mouse.down = true;
      } else if (this.lastInputType === "touch") {
        this.mouse.down = false;
      }
      if (this.touch.buttons.place) {
        this.touch.placeRepeat -= dt;
        if (this.touch.placeRepeat <= 0) {
          this.setMobileAimFromPlayerFacing();
          this.mouse.rightClicked = true;
          this.touch.placeRepeat = 0.24;
        }
      }
    }

    mobileVibrate(ms) {
      if (!this.settings.mobileVibration || !navigator.vibrate) return;
      try { navigator.vibrate(ms || 8); } catch (e) {}
    }

    mobileControlLayout() {
      const scale = clamp((this.settings.mobileHudScale || 1), 0.8, 1.3);
      const compact = this.settings.mobileLayout === "Compact";
      const leftHanded = this.settings.mobileLayout === "Left Handed";
      const size = Math.round((this.settings.mobileButtonSize || 56) * (compact ? 0.88 : 1) * scale);
      const gap = Math.round(8 * scale);
      const joySize = Math.round((this.settings.mobileJoystickSize || 86) * (compact ? 0.86 : 1) * scale);
      const joyRadius = joySize / 2;
      const bottom = H - Math.round(58 * scale);
      const joyCx = leftHanded ? W - 84 : 84;
      const joyCy = H - Math.round(96 * scale);
      const actionEdge = leftHanded ? 22 : W - 22 - size;
      const actionSign = leftHanded ? 1 : -1;
      const rowY = bottom - size;
      const buttons = [
        { action: "attack", label: "Mine", icon: "pick", x: actionEdge, y: rowY, w: size, h: size, primary: true },
        { action: "jump", label: "Jump", icon: "up", x: actionEdge + actionSign * (size + gap), y: rowY + Math.round(size * 0.32), w: size, h: size },
        { action: "place", label: "Place", icon: "block", x: actionEdge + actionSign * (size + gap), y: rowY - size - gap, w: size, h: size },
        { action: "shield", label: "Shield", icon: "shield", x: actionEdge, y: rowY - size - gap, w: size, h: size },
        { action: "interact", label: "Use", icon: "hand", x: actionEdge + actionSign * (size * 2 + gap * 2), y: rowY - Math.round(size * 0.35), w: size, h: size },
        { action: "sprint", label: "Run", icon: "dash", x: leftHanded ? W - 22 - size : 22, y: H - size - 26, w: size, h: size },
        { action: "inventory", label: "Bag", icon: "bag", x: leftHanded ? 22 : W - 22 - size, y: 58, w: size, h: size },
        { action: "pause", label: "Pause", icon: "pause", x: leftHanded ? 22 + size + gap : W - 22 - size * 2 - gap, y: 58, w: size, h: size },
        { action: "objectives", label: "Quest", icon: "quest", x: leftHanded ? 22 + (size + gap) * 2 : W - 22 - size * 3 - gap * 2, y: 58, w: size, h: size }
      ];
      if (!compact) {
        buttons.push(
          { action: "drop", label: "Drop", icon: "drop", x: leftHanded ? 22 + (size + gap) * 3 : W - 22 - size * 4 - gap * 3, y: 58, w: size, h: size },
          { action: "save", label: "Save", icon: "save", x: leftHanded ? W - 22 - size : 22, y: 58, w: size, h: size }
        );
      }
      return {
        joystick: { action: "joystick", cx: joyCx, cy: joyCy, r: joyRadius, x: joyCx - joyRadius, y: joyCy - joyRadius, w: joySize, h: joySize },
        buttons
      };
    }

    mobileControlAt(x, y) {
      if (!this.usingMobileControls()) return null;
      const layout = this.mobileControlLayout();
      for (const b of layout.buttons) if (this.pointInRect(x, y, b)) return b;
      const joy = layout.joystick;
      if (dist(x, y, joy.cx, joy.cy) <= joy.r * 1.18) return joy;
      return null;
    }

    isTouchOverMobileUI(x, y) {
      return !!(this.mobileControlAt(x, y) || this.hotbarSlotAt(x, y) >= 0);
    }

    DetectTouchInput() { return this.detectTouchInput(); }
    SetControlMode(mode) { return this.setControlMode(mode); }
    UpdateControlMode(inputKind) { return this.updateControlMode(inputKind); }
    UsingMobileControls() { return this.usingMobileControls(); }
    MobileControlLayout() { return this.mobileControlLayout(); }
    MobileControlAt(x, y) { return this.mobileControlAt(x, y); }
    IsTouchOverMobileUI(x, y) { return this.isTouchOverMobileUI(x, y); }
    StartMobileWorldTouch(id, point) { return this.startMobileWorldTouch(id, point || { x: W / 2, y: H / 2 }); }
    UpdateMobileInput(dt) { return this.updateMobileInput(dt || 0.016); }

    handleKeyPress(key, event) {
      if (this.state === "mainMenu") {
        if (key === "enter") this.startLastWorld();
        if (key === "escape") {
          if (this.returnToPause) {
            this.state = "pause";
            this.menuMode = "main";
            this.returnToPause = false;
          } else if (this.menuMode !== "main") {
            this.menuMode = "main";
          }
        }
        return;
      }
      if (!this.player) return;
      if (this.state !== "playing" && this.state !== "pause") return;
      if (this.inventoryOpen && this.isCreative() && this.handleCreativeSearchKey(key, event)) return;
      if (key >= "1" && key <= "9") {
        if (this.state !== "playing") return;
        if (this.inventoryOpen) {
          this.swapHoveredSlotWithHotbar(Number(key) - 1);
          event.preventDefault();
          return;
        }
        this.selectedHotbar = Number(key) - 1;
        this.playTone(520, 0.03);
      }
      if (key === "e" && this.state === "playing") {
        this.toggleInventory();
      }
      if (key === "q" && this.state === "playing") {
        this.dropSelected();
      }
      if (key === "tab" && this.state === "playing") {
        this.questOpen = !this.questOpen;
      }
      if (key === "escape") {
        if (this.inventoryOpen) {
          this.closeInventory();
        } else if (this.state === "playing") {
          this.state = "pause";
        } else if (this.state === "pause") {
          this.state = "playing";
        }
      }
      if (key === "f" && this.state === "playing") {
        this.interact();
      }
      if (key === "f5" && this.state === "playing") {
        this.saveGame();
        event.preventDefault();
      }
    }

    ensureAudio() {
      if (!this.audio && window.AudioContext) {
        this.audio = new AudioContext();
      }
    }

    playTone(freq, dur, type) {
      const master = this.settings.masterVolume === undefined ? 100 : this.settings.masterVolume;
      if (!this.audio || this.settings.soundVolume <= 0 || master <= 0) return;
      const osc = this.audio.createOscillator();
      const gain = this.audio.createGain();
      osc.type = type || "square";
      osc.frequency.value = freq;
      gain.gain.value = (master / 100) * (this.settings.soundVolume / 100) * 0.055;
      gain.gain.exponentialRampToValueAtTime(0.0001, this.audio.currentTime + dur);
      osc.connect(gain);
      gain.connect(this.audio.destination);
      osc.start();
      osc.stop(this.audio.currentTime + dur);
    }

    generateOrApplyImprovedTextures() {
      this.blockTextures = {};
      const make = (id, base, accent, kind) => {
        const c = document.createElement("canvas");
        c.width = TILE;
        c.height = TILE;
        const ctx = c.getContext("2d");
        ctx.imageSmoothingEnabled = false;
        const rng = randFrom(hashSeed("block-texture-" + id + "-" + kind));
        ctx.fillStyle = base;
        ctx.fillRect(0, 0, TILE, TILE);
        const dot = (color, count, min, max) => {
          ctx.fillStyle = color;
          for (let i = 0; i < count; i++) {
            const s = min + Math.floor(rng() * (max - min + 1));
            ctx.fillRect(Math.floor(rng() * TILE), Math.floor(rng() * TILE), s, s);
          }
        };
        const line = (color, count) => {
          ctx.strokeStyle = color;
          ctx.lineWidth = 1;
          for (let i = 0; i < count; i++) {
            const x = Math.floor(rng() * TILE);
            const y = Math.floor(rng() * TILE);
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + Math.floor(rng() * 9) - 4, y + Math.floor(rng() * 9) - 4);
            ctx.stroke();
          }
        };
        if (kind === "grass") {
          dot("#6b432b", 42, 1, 3);
          dot("#9b6742", 18, 1, 2);
          ctx.fillStyle = "#3f9f45";
          ctx.fillRect(0, 0, TILE, 8);
          dot("#62c85e", 20, 1, 3);
          ctx.fillStyle = "#2f7a34";
          for (let x = 0; x < TILE; x += 4) ctx.fillRect(x, 6 + Math.floor(rng() * 5), 2, 6);
          dot("#5a3926", 9, 1, 2);
        } else if (kind === "dirt") {
          dot("#5b3824", 58, 1, 3);
          dot("#9a6946", 24, 1, 2);
          line("#3f281b", 10);
        } else if (kind === "stone") {
          dot("#60656c", 45, 1, 3);
          dot("#969ba2", 18, 1, 2);
          line("#444950", 20);
        } else if (kind === "ore") {
          dot("#5e636a", 42, 1, 3);
          line("#43474d", 15);
          dot(accent, 12, 2, 4);
          dot("#f3f5ff", 3, 1, 1);
        } else if (kind === "wood") {
          ctx.fillStyle = base;
          ctx.fillRect(0, 0, TILE, TILE);
          for (let x = 3; x < TILE; x += 6) {
            ctx.fillStyle = x % 12 === 3 ? "#5f361d" : "#9a6130";
            ctx.fillRect(x, 0, 2, TILE);
          }
          line("#442817", 12);
        } else if (kind === "leaves") {
          dot("#2f6f35", 70, 2, 4);
          dot("#5ab65b", 44, 1, 3);
          dot("#204d28", 30, 1, 2);
        } else if (kind === "planks") {
          for (let y = 0; y < TILE; y += 8) {
            ctx.fillStyle = y % 16 === 0 ? "#b77a3d" : "#9f6431";
            ctx.fillRect(0, y, TILE, 8);
            ctx.fillStyle = "#6a3f1d";
            ctx.fillRect(0, y, TILE, 1);
          }
          dot("#4e2f18", 8, 1, 2);
        } else if (kind === "sand" || kind === "snow") {
          dot(accent, 70, 1, 2);
          dot(kind === "snow" ? "#ffffff" : "#efd98a", 22, 1, 2);
        } else if (kind === "bedrock" || kind === "shadow") {
          dot("#161821", 50, 1, 4);
          line(accent, 22);
          dot(accent, kind === "shadow" ? 14 : 5, 1, 3);
        } else if (kind === "glass") {
          ctx.globalAlpha = 0.55;
          dot("#e8fbff", 18, 1, 3);
          ctx.globalAlpha = 1;
          ctx.strokeStyle = "#eaffff";
          ctx.beginPath();
          ctx.moveTo(7, 24);
          ctx.lineTo(24, 7);
          ctx.stroke();
        } else if (kind === "liquid") {
          dot(accent, 34, 2, 5);
          ctx.fillStyle = "rgba(255,255,255,0.18)";
          for (let x = 0; x < TILE; x += 8) ctx.fillRect(x, 8 + Math.floor(rng() * 8), 6, 2);
        } else if (kind === "station") {
          dot(accent, 34, 1, 3);
          ctx.strokeStyle = "#1b1d22";
          ctx.strokeRect(4, 4, 24, 24);
        } else {
          dot(accent, 40, 1, 3);
          line("rgba(0,0,0,0.24)", 8);
        }
        ctx.strokeStyle = "rgba(0,0,0,0.35)";
        ctx.strokeRect(0, 0, TILE, TILE);
        this.blockTextures[id] = c;
      };
      make(BLOCK.GRASS, "#7a5132", "#58a84f", "grass");
      make(BLOCK.DIRT, "#7a5132", "#9a6946", "dirt");
      make(BLOCK.STONE, "#777b82", "#969ba2", "stone");
      make(BLOCK.COAL_ORE, "#777b82", "#15161a", "ore");
      make(BLOCK.COPPER_ORE, "#777b82", "#d2793d", "ore");
      make(BLOCK.IRON_ORE, "#777b82", "#d5aa83", "ore");
      make(BLOCK.GOLD_ORE, "#777b82", "#ffd153", "ore");
      make(BLOCK.CRYSTAL_ORE, "#53697d", "#85eaff", "ore");
      make(BLOCK.SHADOW_ORE, "#363044", "#b15cff", "shadow");
      make(BLOCK.WOOD, "#7b4a27", "#9a6130", "wood");
      make(BLOCK.LEAVES, "#3f8f45", "#62c85e", "leaves");
      make(BLOCK.PLANKS, "#b77a3d", "#6a3f1d", "planks");
      make(BLOCK.SAND, "#d6bc72", "#b89c55", "sand");
      make(BLOCK.SNOW, "#dbeeff", "#a8c7d8", "snow");
      make(BLOCK.BEDROCK, "#242630", "#555967", "bedrock");
      make(BLOCK.STONE_BRICKS, "#70757a", "#4d5258", "station");
      make(BLOCK.GLASS, "#b9e5f4", "#7eb7ca", "glass");
      make(BLOCK.CORRUPTION, "#51305f", "#b15cff", "shadow");
      make(BLOCK.WATER, "#397fbd", "#78c7ff", "liquid");
      make(BLOCK.LAVA, "#f47a23", "#ffcf48", "liquid");
      make(BLOCK.CRAFTING_TABLE, "#9a642e", "#d4a45d", "station");
      make(BLOCK.FURNACE, "#52565d", "#262930", "station");
      make(BLOCK.CHEST, "#a66c2f", "#ffd16a", "station");
      make(BLOCK.TORCH, "#d58b37", "#ffda70", "station");
      make(BLOCK.DOOR, "#8f572b", "#c48a4f", "planks");
      make(BLOCK.LADDER, "#9a6732", "#d09a54", "planks");
      make(BLOCK.PLATFORM, "#b1793d", "#7c4e25", "planks");
      make(BLOCK.SPIKES, "#949aa5", "#393d45", "stone");
      make(BLOCK.FLOWER, "#326b35", "#bf4cff", "leaves");
      make(BLOCK.GRASS_DECOR, "#6b8f35", "#d8c46a", "leaves");
      make(BLOCK.ANVIL, "#575a64", "#c5c9d0", "station");
      make(BLOCK.PORTAL_FRAME, "#24192f", "#a650ff", "shadow");
    }

    newGame(seedText, options) {
      if (seedText && typeof seedText === "object") {
        options = seedText;
        seedText = options.seed;
      }
      const baseOptions = defaultWorldOptions(this.nextWorldName());
      const worldOptions = Object.assign(baseOptions, options || {});
      worldOptions.name = sanitizeWorldName(worldOptions.name || baseOptions.name);
      if (!DIFFICULTIES.includes(worldOptions.difficulty)) worldOptions.difficulty = this.settings.difficulty || "Normal";
      if (!GAME_MODES.includes(worldOptions.gameMode)) worldOptions.gameMode = "Survival";
      if (!WORLD_SIZES.includes(worldOptions.worldSize)) worldOptions.worldSize = "Medium";
      if (!TEXTURE_PACKS.includes(worldOptions.texturePack)) worldOptions.texturePack = this.settings.texturePack || "Imported";
      const worldId = worldOptions.worldId || createWorldId();
      const created = nowISO();
      const seedSource = String(seedText || worldOptions.seed || ("seed-" + Date.now()));
      this.currentWorldId = worldId;
      this.worldOptions = Object.assign({}, worldOptions);
      this.worldMeta = {
        id: worldId,
        name: worldOptions.name,
        seedText: seedSource,
        created,
        lastPlayed: created,
        gameMode: worldOptions.gameMode,
        difficulty: worldOptions.difficulty,
        worldSize: worldOptions.worldSize,
        keepInventory: !!worldOptions.keepInventory,
        cheats: !!worldOptions.cheats,
        texturePack: worldOptions.texturePack,
        imported: false,
        version: GAME_VERSION
      };
      this.settings.difficulty = worldOptions.difficulty;
      this.settings.texturePack = worldOptions.texturePack;
      this.saveSettings(true);
      localStorage.setItem("blockbound-survival-last-world-v1", worldId);
      this.loadingTip = LOADING_TIPS[Math.floor(this.rand ? this.rand() * LOADING_TIPS.length : Math.random() * LOADING_TIPS.length)];
      this.seed = hashSeed(seedSource);
      this.rand = randFrom(this.seed);
      this.generateWorld();
      const spawnX = Math.floor(WORLD_W * 0.18);
      const spawnY = this.surface[spawnX] * TILE - 42;
      this.spawnPoint = { x: spawnX * TILE, y: spawnY };
      this.clearSpawnPocket(spawnX);
      if (worldOptions.generateStructures !== false) this.createStarterCamp(spawnX, worldOptions.startingChest !== false);
      this.player = {
        x: this.spawnPoint.x,
        y: this.spawnPoint.y,
        w: 22,
        h: 42,
        vx: 0,
        vy: 0,
        facing: 1,
        grounded: false,
        health: 100,
        maxHealth: 100,
        hunger: 100,
        stamina: 100,
        playerXP: 0,
        playerLevel: 0,
        xpToNextLevel: 25,
        baseDamage: 5,
        defense: 0,
        invuln: 0,
        attackCooldown: 0,
        fallStart: 0,
        poison: 0,
        lightBonus: 0,
        recentDamage: 0,
        regenTimer: 0,
        starvationTimer: 0,
        miningHungerTimer: 0,
        minedBlocksSinceHunger: 0,
        attacksSinceHunger: 0,
        hungerWarnings: { hungry: false, starving: false, empty: false },
        spawnProtection: 5
      };
      this.inventory = Array.from({ length: 36 }, () => null);
      this.armor = { helmet: null, chest: null, legs: null, boots: null };
      this.offhand = null;
      this.shieldBlock = { active: false, cooldown: 0, flash: 0, justBlocked: 0 };
      this.hudAnim = { health: 0, hunger: 0, xp: 0, level: 0 };
      this.selectedHotbar = 0;
      this.hand = null;
      this.craftingGrid = Array.from({ length: 4 }, () => null);
      this.inventoryDrag = null;
      this.hoveredInventorySlotRef = null;
      this.inventoryOpen = false;
      this.stationContext = "none";
      this.chestOpen = null;
      this.recipeCategory = "all";
      this.showCraftableOnly = false;
      this.selectedRecipeId = "planks4";
      this.recipePage = 0;
      this.recipeFlash = 0;
      this.missingRecipeFlash = 0;
      this.lastCraftingHover = "";
      this.resetCreativeInventoryState();
      this.knownMaterials = {};
      this.furnaceState = this.defaultFurnaceState();
      this.dropped = [];
      this.enemies = [];
      this.projectiles = [];
      this.particles = [];
      this.damageNumbers = [];
      this.dayTime = 75;
      this.dayNumber = 1;
      this.weather = "Clear";
      this.weatherTimer = 80;
      this.enemyTimer = 3;
      this.bossesDefeated = defaultBosses();
      this.stats = defaultStats();
      this.activeBuffs = {};
      this.objectiveIndex = 0;
      this.questOpen = false;
      this.unlockRecipesFromItem("wood", true);
      this.unlockRecipesFromItem("planks", true);
      if (this.isCreative()) {
        this.grantCreativeInventory();
      } else {
        this.addItemToInventory("woodenSword", 1, true);
        this.addItemToInventory("apple", worldOptions.difficulty === "Nightmare" ? 1 : 3, true);
        this.addItemToInventory("torch", worldOptions.difficulty === "Nightmare" ? 4 : 8, true);
      }
      this.addNotification("Welcome to Blockbound Survival");
      this.addNotification("Created " + this.worldMeta.name + " (" + this.worldMeta.gameMode + ")");
      this.addNotification("Punch trees, craft tools, and survive the first night");
      this.state = "playing";
      this.menuMode = "main";
      this.returnToPause = false;
      this.updateStats();
      this.saveGame(true);
      this.playTone(220, 0.08);
    }

    gameMode() {
      return (this.worldMeta && this.worldMeta.gameMode) || "Survival";
    }

    isCreative() {
      return this.gameMode() === "Creative";
    }

    isAdventure() {
      return this.gameMode() === "Adventure";
    }

    keepInventoryEnabled() {
      return this.isCreative() || (this.worldMeta && this.worldMeta.keepInventory) || this.settings.difficulty === "Easy";
    }

    grantCreativeInventory() {
      const ids = [
        "grass", "dirt", "stone", "sand", "snow", "wood", "leaf", "planks", "stoneBricks",
        "glass", "torch", "craftingTable", "furnace", "chest", "anvil", "portalFrame", "ladder", "door",
        "woodenPickaxe", "stonePickaxe", "ironPickaxe", "goldPickaxe", "crystalPickaxe", "shadowPickaxe",
        "woodenSword", "stoneSword", "ironSword", "goldSword", "crystalSword", "shadowBlade", "bow", "arrow",
        "basicShield", "ironShield", "crystalShield", "shadowShield",
        "leatherHelmet", "leatherChestplate", "leatherLeggings", "leatherBoots",
        "copperHelmet", "copperChestplate", "copperLeggings", "copperBoots",
        "ironHelmet", "ironChestplate", "ironLeggings", "ironBoots",
        "goldHelmet", "goldChestplate", "goldLeggings", "goldBoots",
        "crystalHelmet", "crystalChestplate", "crystalLeggings", "crystalBoots",
        "shadowHelmet", "shadowChestplate", "shadowLeggings", "shadowBoots",
        "coal", "copperBar", "ironBar", "goldBar", "crystalShard", "shadowEssence",
        "apple", "bread", "cookedMeat", "healingPotion", "bigHealingPotion"
      ];
      this.inventory = Array.from({ length: 36 }, () => null);
      for (let i = 0; i < Math.min(ids.length, this.inventory.length); i++) {
        const id = ids[i];
        const max = ITEMS[id] ? ITEMS[id].maxStack || 64 : 64;
        this.inventory[i] = createStack(id, Math.min(max, id === "arrow" ? 64 : max));
        this.unlockRecipesFromItem(id, true);
      }
      this.addNotification("Creative inventory stocked");
    }

    resetCreativeInventoryState() {
      this.creativeCategory = "building";
      this.creativeViewMode = "split";
      this.creativeSearch = "";
      this.creativeSearchActive = false;
      this.creativePage = 0;
      this.lastCreativeHover = "";
    }

    normalizeCreativeCategory(category) {
      return CREATIVE_CATEGORIES.some(v => v.id === category) ? category : "building";
    }

    normalizeCreativeViewMode(mode) {
      return CREATIVE_VIEW_MODES.some(v => v.id === mode) ? mode : "split";
    }

    creativeItemCategory(id) {
      const data = ITEMS[id];
      if (!data) return "misc";
      if (data.type === "Tool" || data.type === "Weapon" || data.type === "Armor" || data.type === "Shield") return "tools";
      const natureIds = new Set(["dirt", "grass", "sand", "snow", "wood", "leaf", "wildGrain", "mushroom", "apple", "berry", "rawMeat", "cookedMeat", "bread", "mushroomStew", "goldenStew", "fiber"]);
      if (natureIds.has(id)) return "nature";
      if (data.place) return "building";
      return "misc";
    }

    creativeAllItemIds() {
      return Object.keys(ITEMS).filter(id => ITEMS[id]);
    }

    creativeVisibleItems() {
      const category = this.normalizeCreativeCategory(this.creativeCategory);
      const query = String(this.creativeSearch || "").trim().toLowerCase();
      let ids = this.creativeAllItemIds();
      if (category !== "search") ids = ids.filter(id => this.creativeItemCategory(id) === category);
      if (query) {
        ids = ids.filter(id => {
          const data = ITEMS[id];
          const haystack = [id, data.name, data.type, data.category, data.description].join(" ").toLowerCase();
          return haystack.indexOf(query) !== -1;
        });
      }
      return ids;
    }

    creativeGridCapacity(layout) {
      const grid = layout || this.creativeInventoryLayout();
      if (!grid || !grid.creativeGrid) return 0;
      return grid.creativeGrid.cols * grid.creativeGrid.rows;
    }

    maxCreativePage(layout, list) {
      const capacity = Math.max(1, this.creativeGridCapacity(layout));
      const items = list || this.creativeVisibleItems();
      return Math.max(0, Math.ceil(items.length / capacity) - 1);
    }

    creativeVisiblePage(layout) {
      const items = this.creativeVisibleItems();
      const capacity = Math.max(1, this.creativeGridCapacity(layout));
      const maxPage = this.maxCreativePage(layout, items);
      this.creativePage = clamp(this.creativePage || 0, 0, maxPage);
      const start = this.creativePage * capacity;
      return items.slice(start, start + capacity);
    }

    creativeInventoryLayout() {
      const mode = this.normalizeCreativeViewMode(this.creativeViewMode);
      const panel = mode === "chest" ? { x: 270, y: 54, w: 420, h: 432 } : { x: 28, y: 42, w: 904, h: 456 };
      const tabs = CREATIVE_CATEGORIES.map((tab, i) => ({ id: tab.id, x: panel.x + 24 + i * 58, y: panel.y + 16, w: 52, h: 48 }));
      const viewButtons = CREATIVE_VIEW_MODES.map((view, i) => ({ id: view.id, x: panel.x + panel.w - 214 + i * 54, y: panel.y + 18, w: 48, h: 38 }));
      const layout = {
        mode,
        panel,
        tabs,
        viewButtons,
        closeButton: { x: panel.x + panel.w - 38, y: panel.y + 18, w: 24, h: 24 },
        searchBox: null,
        creativeGrid: null,
        hotbarSlots: [],
        player: null
      };
      if (mode === "book") {
        layout.searchBox = { x: panel.x + 24, y: panel.y + 92, w: panel.w - 48, h: 38 };
        layout.creativeGrid = { x: panel.x + 26, y: panel.y + 148, cols: 20, rows: 6, size: 42 };
        const hotSize = 42;
        const hotX = Math.round(W / 2 - hotSize * 4.5);
        for (let i = 0; i < 9; i++) layout.hotbarSlots.push({ x: hotX + i * hotSize, y: panel.y + panel.h - 54, size: hotSize, index: i });
      } else if (mode === "split") {
        layout.searchBox = { x: panel.x + 36, y: panel.y + 82, w: 392, h: 34 };
        layout.creativeGrid = { x: panel.x + 38, y: panel.y + 132, cols: 8, rows: 6, size: 46 };
        layout.player = this.creativePlayerPanelLayout(panel.x + 474, panel.y + 84, 382, 340, 34);
      } else {
        layout.player = this.creativePlayerPanelLayout(panel.x + 18, panel.y + 68, panel.w - 36, panel.h - 92, 38);
      }
      return layout;
    }

    creativePlayerPanelLayout(x, y, w, h, slot) {
      const mainSlots = [];
      const hotbarSlots = [];
      const gridX = Math.round(x + (w - slot * 9) / 2);
      const mainY = y + h - slot * 4 - 16;
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 9; col++) {
          mainSlots.push({ x: gridX + col * slot, y: mainY + row * slot, size: slot, index: 9 + row * 9 + col });
        }
      }
      for (let col = 0; col < 9; col++) hotbarSlots.push({ x: gridX + col * slot, y: mainY + slot * 3 + 8, size: slot, index: col });
      return {
        x,
        y,
        w,
        h,
        slot,
        mainSlots,
        hotbarSlots,
        armor: { x: x + 18, y: y + 48, size: slot, gap: slot + 5 },
        preview: { x: x + 68, y: y + 42, w: Math.max(78, slot * 2.4), h: Math.max(116, slot * 3.25) },
        offhand: { x: x + 168, y: y + 126, size: slot },
        crafting: { x: x + w - Math.max(166, Math.round(slot * 4.7)), y: y + 58, size: slot, gap: slot + 5 },
        craftingOutput: { x: x + w - slot - 18, y: y + 80, size: slot }
      };
    }

    generateWorld() {
      this.world = Array.from({ length: WORLD_H }, () => Array(WORLD_W).fill(BLOCK.AIR));
      this.surface = Array(WORLD_W).fill(0);
      let h = 42;
      for (let x = 0; x < WORLD_W; x++) {
        const biome = this.biomeAtTile(x);
        h += (this.rand() - 0.5) * 2.4;
        h += Math.sin(x / 10) * 0.18 + Math.sin(x / 23) * 0.35;
        h = clamp(h, 34, 55);
        const surfaceY = Math.floor(h + (biome === "Desert" ? 2 : biome === "Snow" ? -1 : 0));
        this.surface[x] = surfaceY;
        for (let y = 0; y < WORLD_H; y++) {
          if (y >= WORLD_H - 3) {
            this.world[y][x] = BLOCK.BEDROCK;
          } else if (y > surfaceY) {
            let block = y < surfaceY + 4 ? BLOCK.DIRT : BLOCK.STONE;
            if (biome === "Desert" && y < surfaceY + 7) block = BLOCK.SAND;
            if (biome === "Snow" && y === surfaceY + 1) block = BLOCK.SNOW;
            if (biome === "Corrupted" && y < surfaceY + 6) block = BLOCK.CORRUPTION;
            if (block === BLOCK.STONE && (!this.worldOptions || this.worldOptions.generateOres !== false)) {
              const depth = y / WORLD_H;
              const r = this.rand();
              if (r < 0.028) block = BLOCK.COAL_ORE;
              else if (r < 0.048 && depth > 0.32) block = BLOCK.COPPER_ORE;
              else if (r < 0.065 && depth > 0.42) block = BLOCK.IRON_ORE;
              else if (r < 0.077 && depth > 0.52) block = BLOCK.GOLD_ORE;
              else if (r < 0.089 && depth > 0.68) block = BLOCK.CRYSTAL_ORE;
              else if (r < 0.103 && (biome === "Corrupted" || depth > 0.78)) block = BLOCK.SHADOW_ORE;
            }
            this.world[y][x] = block;
          } else if (y === surfaceY) {
            if (biome === "Desert") this.world[y][x] = BLOCK.SAND;
            else if (biome === "Snow") this.world[y][x] = BLOCK.SNOW;
            else if (biome === "Corrupted") this.world[y][x] = BLOCK.CORRUPTION;
            else this.world[y][x] = BLOCK.GRASS;
          }
        }
      }
      if (!this.worldOptions || this.worldOptions.generateCaves !== false) this.carveCaves();
      if (!this.worldOptions || this.worldOptions.generateTrees !== false) this.addTreesAndDecorations();
      if (!this.worldOptions || this.worldOptions.generateStructures !== false) this.addStructures();
    }

    carveCaves() {
      for (let i = 0; i < 120; i++) {
        const cx = Math.floor(this.rand() * WORLD_W);
        const cy = Math.floor(48 + this.rand() * 55);
        const rx = 2 + Math.floor(this.rand() * 7);
        const ry = 1 + Math.floor(this.rand() * 4);
        for (let y = cy - ry; y <= cy + ry; y++) {
          for (let x = cx - rx; x <= cx + rx; x++) {
            if (!this.inWorld(x, y) || y >= WORLD_H - 5) continue;
            const d = ((x - cx) * (x - cx)) / (rx * rx) + ((y - cy) * (y - cy)) / (ry * ry);
            if (d < 1 && this.world[y][x] !== BLOCK.BEDROCK) this.world[y][x] = BLOCK.AIR;
          }
        }
      }
      for (let i = 0; i < 14; i++) {
        const x = 20 + Math.floor(this.rand() * (WORLD_W - 40));
        const y = 58 + Math.floor(this.rand() * 48);
        const fluid = y > 88 ? BLOCK.LAVA : BLOCK.WATER;
        for (let yy = y; yy < y + 2; yy++) {
          for (let xx = x - 3; xx <= x + 3; xx++) if (this.inWorld(xx, yy)) this.world[yy][xx] = fluid;
        }
      }
    }

    addTreesAndDecorations() {
      for (let x = 4; x < WORLD_W - 4; x++) {
        const biome = this.biomeAtTile(x);
        const surfaceY = this.surface[x];
        if (this.world[surfaceY][x] === BLOCK.AIR) continue;
        const treeChance = biome === "Forest" ? 0.18 : biome === "Plains" ? 0.07 : biome === "Snow" ? 0.045 : 0.01;
        if (this.rand() < treeChance) {
          const height = 4 + Math.floor(this.rand() * 3);
          for (let y = surfaceY - height; y < surfaceY; y++) if (this.inWorld(x, y)) this.world[y][x] = BLOCK.WOOD;
          for (let yy = surfaceY - height - 2; yy <= surfaceY - height + 1; yy++) {
            for (let xx = x - 2; xx <= x + 2; xx++) {
              if (this.inWorld(xx, yy) && this.world[yy][xx] === BLOCK.AIR && Math.abs(xx - x) + Math.abs(yy - (surfaceY - height)) < 5) {
                this.world[yy][xx] = BLOCK.LEAVES;
              }
            }
          }
          x += 3;
        } else if (biome !== "Desert" && biome !== "Corrupted" && this.rand() < 0.1 && this.inWorld(x, surfaceY - 1)) {
          this.world[surfaceY - 1][x] = this.rand() < 0.45 ? BLOCK.FLOWER : BLOCK.GRASS_DECOR;
        }
      }
    }

    addStructures() {
      const cabinX = Math.floor(WORLD_W * 0.22);
      const cabinY = this.surface[cabinX] - 5;
      for (let x = cabinX; x < cabinX + 8; x++) {
        for (let y = cabinY; y < cabinY + 5; y++) {
          if (!this.inWorld(x, y)) continue;
          if (y === cabinY || y === cabinY + 4 || x === cabinX || x === cabinX + 7) this.world[y][x] = BLOCK.PLANKS;
          else this.world[y][x] = BLOCK.AIR;
        }
      }
      this.world[cabinY + 3][cabinX + 3] = BLOCK.CHEST;
      this.world[cabinY + 3][cabinX + 5] = BLOCK.CRAFTING_TABLE;
      this.addChestLoot(cabinX + "," + (cabinY + 3), [["torch", 8], ["apple", 2], ["stone", 12], ["coinsCopper", 10]]);

      for (let i = 0; i < 6; i++) {
        const x = 30 + Math.floor(this.rand() * 190);
        const y = 62 + Math.floor(this.rand() * 42);
        for (let yy = y; yy < y + 4; yy++) {
          for (let xx = x; xx < x + 7; xx++) {
            if (!this.inWorld(xx, yy)) continue;
            if (yy === y || yy === y + 3 || xx === x || xx === x + 6) this.world[yy][xx] = BLOCK.STONE_BRICKS;
            else this.world[yy][xx] = BLOCK.AIR;
          }
        }
        this.world[y + 2][x + 3] = BLOCK.CHEST;
        this.addChestLoot(x + 3 + "," + (y + 2), this.randomLoot());
      }

      const arenaX = 104;
      const arenaY = 80;
      for (let x = arenaX; x < arenaX + 18; x++) {
        this.world[arenaY][x] = BLOCK.STONE_BRICKS;
        this.world[arenaY - 7][x] = BLOCK.STONE_BRICKS;
      }
      for (let y = arenaY - 7; y <= arenaY; y++) {
        this.world[y][arenaX] = BLOCK.STONE_BRICKS;
        this.world[y][arenaX + 17] = BLOCK.STONE_BRICKS;
      }
      for (let y = arenaY - 6; y < arenaY; y++) for (let x = arenaX + 1; x < arenaX + 17; x++) this.world[y][x] = BLOCK.AIR;
      this.world[arenaY - 1][arenaX + 9] = BLOCK.ANVIL;

      const shrineX = 174;
      const shrineY = 88;
      for (let x = shrineX; x < shrineX + 13; x++) this.world[shrineY][x] = BLOCK.CRYSTAL_ORE;
      for (let y = shrineY - 5; y < shrineY; y++) for (let x = shrineX + 2; x < shrineX + 11; x++) this.world[y][x] = BLOCK.AIR;
      this.world[shrineY - 1][shrineX + 6] = BLOCK.CRYSTAL_ORE;

      const portalX = 228;
      const portalY = this.surface[portalX] - 1;
      for (let y = portalY - 5; y <= portalY; y++) {
        this.world[y][portalX] = BLOCK.PORTAL_FRAME;
        this.world[y][portalX + 5] = BLOCK.PORTAL_FRAME;
      }
      for (let x = portalX; x <= portalX + 5; x++) {
        this.world[portalY - 5][x] = BLOCK.PORTAL_FRAME;
        this.world[portalY][x] = BLOCK.PORTAL_FRAME;
      }
      for (let x = portalX + 1; x < portalX + 5; x++) for (let y = portalY - 4; y < portalY; y++) this.world[y][x] = BLOCK.AIR;
    }

    randomLoot() {
      const table = [
        [["torch", 8], ["coal", 5], ["coinsCopper", 12]],
        [["healingPotion", 1], ["ironOre", 5], ["coinsSilver", 3]],
        [["berry", 4], ["goldOre", 3], ["coal", 6]],
        [["cookedMeat", 2], ["mushroom", 3], ["crystalShard", 2], ["coinsSilver", 5]]
      ];
      return table[Math.floor(this.rand() * table.length)];
    }

    addChestLoot(key, loot) {
      this.chests = this.chests || {};
      this.chests[key] = Array.from({ length: 27 }, () => null);
      loot.forEach((entry, i) => {
        this.chests[key][i] = createStack(entry[0], entry[1]);
      });
    }

    biomeAtTile(x) {
      const p = x / WORLD_W;
      if (p < 0.2) return "Plains";
      if (p < 0.42) return "Forest";
      if (p < 0.58) return "Desert";
      if (p < 0.78) return "Snow";
      return "Corrupted";
    }

    biomeAtPixel(px) {
      return this.biomeAtTile(Math.floor(px / TILE));
    }

    inWorld(x, y) {
      return x >= 0 && y >= 0 && x < WORLD_W && y < WORLD_H;
    }

    getBlock(x, y) {
      if (!this.inWorld(x, y)) return BLOCK.BEDROCK;
      return this.world[y][x];
    }

    setBlock(x, y, id) {
      if (this.inWorld(x, y) && this.world[y][x] !== BLOCK.BEDROCK) this.world[y][x] = id;
    }

    isSolidTile(x, y) {
      const block = BLOCKS[this.getBlock(x, y)];
      return !!(block && block.solid);
    }

    playerFullRect(extra) {
      const pad = extra || 0;
      return { x: this.player.x - pad, y: this.player.y - pad, w: this.player.w + pad * 2, h: this.player.h + pad * 2 };
    }

    rectCollidesSolid(rect) {
      const startX = Math.floor(rect.x / TILE) - 1;
      const endX = Math.floor((rect.x + rect.w) / TILE) + 1;
      const startY = Math.floor(rect.y / TILE) - 1;
      const endY = Math.floor((rect.y + rect.h) / TILE) + 1;
      for (let y = startY; y <= endY; y++) {
        for (let x = startX; x <= endX; x++) {
          if (!this.isSolidTile(x, y)) continue;
          if (rectsOverlap(rect, { x: x * TILE, y: y * TILE, w: TILE, h: TILE })) return true;
        }
      }
      return false;
    }

    isAreaClear(px, py, w, h) {
      if (px < 0 || py < 0 || px + w > WORLD_W * TILE || py + h > WORLD_H * TILE) return false;
      return !this.rectCollidesSolid({ x: px, y: py, w, h });
    }

    hasFloorUnder(px, py, w, h) {
      const footY = Math.floor((py + h + 2) / TILE);
      const left = Math.floor((px + 3) / TILE);
      const right = Math.floor((px + w - 3) / TILE);
      for (let x = left; x <= right; x++) if (this.isSolidTile(x, footY)) return true;
      return false;
    }

    findOpenSpawn(type, tileX, tileY, w, h) {
      const t = ENEMY_TYPES[type] || {};
      const flying = t.ai === "flyer" || t.ai === "shooter" || t.ai === "bossDragon" || t.ai === "bossOverlord";
      const boss = !!t.boss;
      const minPlayerDistance = boss ? 0 : 300;
      for (let radius = 0; radius <= 12; radius++) {
        for (let dy = -radius; dy <= radius; dy++) {
          for (let dx = -radius; dx <= radius; dx++) {
            if (Math.abs(dx) !== radius && Math.abs(dy) !== radius) continue;
            const px = (tileX + dx) * TILE;
            const py = (tileY + dy) * TILE;
            if (!this.isAreaClear(px, py, w, h)) continue;
            if (!flying && !this.hasFloorUnder(px, py, w, h)) continue;
            if (this.player && dist(px, py, this.player.x, this.player.y) < minPlayerDistance) continue;
            return { x: px, y: py };
          }
        }
      }
      return null;
    }

    findSafePlayerSpotNear(px, py) {
      const tileX = Math.floor(px / TILE);
      const tileY = Math.floor(py / TILE);
      for (let radius = 0; radius <= 10; radius++) {
        for (let dy = -radius; dy <= radius; dy++) {
          for (let dx = -radius; dx <= radius; dx++) {
            if (Math.abs(dx) !== radius && Math.abs(dy) !== radius) continue;
            const x = (tileX + dx) * TILE + 5;
            const y = (tileY + dy) * TILE + TILE - this.player.h;
            if (this.isAreaClear(x, y, this.player.w, this.player.h) && this.hasFloorUnder(x, y, this.player.w, this.player.h)) {
              return { x, y };
            }
          }
        }
      }
      return null;
    }

    unstuckPlayer() {
      if (!this.player || !this.rectCollidesSolid(this.playerBox())) return;
      const spot = this.findSafePlayerSpotNear(this.player.x, this.player.y);
      if (spot) {
        this.player.x = spot.x;
        this.player.y = spot.y;
        this.player.vx = 0;
        this.player.vy = 0;
        this.addNotification("Moved to safe ground");
      }
    }

    clearSpawnPocket(tileX) {
      const surfaceY = this.surface[tileX];
      for (let x = tileX - 2; x <= tileX + 2; x++) {
        for (let y = surfaceY - 5; y < surfaceY; y++) {
          if (this.inWorld(x, y)) this.world[y][x] = BLOCK.AIR;
        }
      }
    }

    createStarterCamp(tileX, includeChest) {
      const groundY = this.surface[tileX];
      for (let x = tileX - 5; x <= tileX + 7; x++) {
        if (!this.inWorld(x, groundY)) continue;
        this.world[groundY][x] = BLOCK.GRASS;
        for (let y = groundY - 4; y < groundY; y++) if (this.inWorld(x, y)) this.world[y][x] = BLOCK.AIR;
      }
      for (let x = tileX - 4; x <= tileX + 4; x++) this.world[groundY - 4][x] = BLOCK.PLANKS;
      this.world[groundY - 3][tileX - 4] = BLOCK.PLANKS;
      this.world[groundY - 2][tileX - 4] = BLOCK.PLANKS;
      this.world[groundY - 1][tileX - 4] = BLOCK.PLANKS;
      this.world[groundY - 3][tileX + 4] = BLOCK.PLANKS;
      this.world[groundY - 2][tileX + 4] = BLOCK.PLANKS;
      this.world[groundY - 1][tileX + 4] = BLOCK.PLANKS;
      this.world[groundY - 1][tileX - 2] = BLOCK.TORCH;
      if (includeChest !== false) {
        this.world[groundY - 1][tileX + 2] = BLOCK.CHEST;
        this.addChestLoot(tileX + 2 + "," + (groundY - 1), [
          ["apple", 5],
          ["wood", 10],
          ["torch", 5],
          ["woodenPickaxe", 1],
          ["berry", 4],
          ["bread", 1]
        ]);
      }
    }

    loop(now) {
      const dt = Math.min(0.033, (now - this.last) / 1000 || 0);
      this.last = now;
      this.fpsAccum += dt;
      this.fpsFrames++;
      if (this.fpsAccum >= 0.5) {
        this.fps = Math.round(this.fpsFrames / this.fpsAccum);
        this.fpsAccum = 0;
        this.fpsFrames = 0;
      }
      try {
        this.update(dt);
        this.draw();
        this.writeStatus();
      } catch (error) {
        this.reportRuntimeError(error);
      }
      this.mouse.clicked = false;
      this.mouse.rightClicked = false;
      requestAnimationFrame(this.loop);
    }

    reportRuntimeError(error) {
      const message = error && error.message ? error.message : String(error);
      if (this.statusEl) {
        this.statusEl.textContent = JSON.stringify({ state: "runtimeError", error: message });
      }
      const ctx = this.ctx;
      ctx.fillStyle = "#151923";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#ff7878";
      ctx.font = "bold 18px monospace";
      ctx.fillText("Runtime error", 30, 50);
      ctx.fillStyle = "#ffffff";
      ctx.font = "13px monospace";
      this.wrapText(ctx, message, 30, 82, W - 60, 18);
    }

    update(dt) {
      if (this.state === "mainMenu") {
        this.updateMenu(dt);
        return;
      }
      if (this.state === "pause" || this.state === "gameOver" || this.state === "victory") {
        this.updateNotifications(dt);
        this.saveFlash = Math.max(0, (this.saveFlash || 0) - dt);
        this.updateOverlayInput();
        return;
      }
      if (this.state !== "playing") return;
      this.updateMouseWorld();
      this.updateMobileInput(dt);
      this.updateTime(dt);
      this.updateBuffs(dt);
      this.updateFurnace(dt);
      this.recipeFlash = Math.max(0, (this.recipeFlash || 0) - dt);
      this.missingRecipeFlash = Math.max(0, (this.missingRecipeFlash || 0) - dt);
      if (this.hudAnim) {
        for (const key of Object.keys(this.hudAnim)) this.hudAnim[key] = Math.max(0, this.hudAnim[key] - dt);
      }
      this.updateShield(dt);
      if (!this.inventoryOpen) {
        this.updatePlayer(dt);
        this.updateMining(dt);
        this.updatePlacement();
      } else {
        this.updateInventoryInput();
        this.updateCraftingHover();
      }
      this.updateEnemies(dt);
      this.updateProjectiles(dt);
      this.updateDrops(dt);
      this.updateParticles(dt);
      this.updateDamageNumbers(dt);
      this.updateNotifications(dt);
      this.saveFlash = Math.max(0, (this.saveFlash || 0) - dt);
      this.autoSaveTimer = (this.autoSaveTimer || 0) + dt;
      const autoSaveInterval = Math.max(30, Number(this.settings.autoSaveInterval) || 120);
      if (this.autoSaveTimer >= autoSaveInterval) {
        this.autoSaveTimer = 0;
        if (this.saveGame(true)) this.addNotification("Auto-saved");
      }
      this.updateObjective();
      this.cameraFollow(dt);
      if (this.player.health <= 0) this.die("You were overwhelmed");
    }

    writeStatus() {
      if (!this.statusEl) return;
      const boss = this.enemies ? this.enemies.find(e => e.boss) : null;
      this.statusEl.textContent = JSON.stringify({
        state: this.state,
        menuMode: this.menuMode,
        hasWorld: Array.isArray(this.world),
        worldWidth: this.world && this.world[0] ? this.world[0].length : 0,
        worldHeight: this.world ? this.world.length : 0,
        player: this.player ? {
          x: Math.round(this.player.x),
          y: Math.round(this.player.y),
          health: Math.round(this.player.health),
          hunger: Math.round(this.player.hunger),
          stamina: Math.round(this.player.stamina),
          level: Math.floor(this.player.playerLevel || 0),
          xp: Math.round(this.player.playerXP || 0),
          xpToNext: Math.round(this.player.xpToNextLevel || this.getXPToNextLevel(this.player.playerLevel || 0))
        } : null,
        offhand: this.offhand ? this.offhand.id + ":" + (this.offhand.durability !== undefined ? this.offhand.durability : "full") : null,
        armorPoints: this.calculateArmorPoints ? this.calculateArmorPoints() : 0,
        shieldBlocking: !!(this.shieldBlock && this.shieldBlock.active),
        inventory: this.inventory ? this.inventory.filter(Boolean).map(s => s.id + ":" + s.count).slice(0, 8) : [],
        craftingGrid: this.craftingGrid ? this.craftingGrid.map(s => s ? s.id + ":" + s.count : null) : [],
        enemies: this.enemies ? this.enemies.length : 0,
        boss: boss ? { type: boss.type, hp: Math.round(boss.hp), maxHp: boss.maxHp } : null,
        drops: this.dropped ? this.dropped.length : 0,
        inventoryOpen: !!this.inventoryOpen,
        stationContext: this.stationContext || "none",
        recipeCategory: this.recipeCategory || "all",
        creative: this.isCreative() ? {
          category: this.creativeCategory || "building",
          viewMode: this.creativeViewMode || "split",
          search: this.creativeSearch || "",
          page: this.creativePage || 0,
          visibleItems: this.creativeVisibleItems ? this.creativeVisibleItems().length : 0
        } : null,
        selectedRecipeId: this.selectedRecipeId || null,
        furnace: this.furnaceState || this.defaultFurnaceState(),
        selectedHotbar: this.selectedHotbar || 0,
        controlMode: this.settings.controlMode,
        mobileControls: this.usingMobileControls(),
        dayNumber: this.dayNumber || 1,
        bossesDefeated: this.bossesDefeated || defaultBosses(),
        objectiveIndex: this.objectiveIndex || 0,
        currentWorldId: this.currentWorldId || "",
        worldName: this.worldMeta ? this.worldMeta.name : "",
        savedWorlds: this.savedWorlds ? this.savedWorlds.length : 0,
        texturePack: this.settings.texturePack,
        importedTextures: this.importedTextures ? this.importedTextures.loaded : 0
      });
    }

    updateMouseWorld() {
      this.mouse.wx = this.mouse.x + this.camera.x;
      this.mouse.wy = this.mouse.y + this.camera.y;
    }

    updateMenu(dt) {
      this.menuCloud = (this.menuCloud || 0) + dt * 18;
      this.menuPulse = (this.menuPulse || 0) + dt;
      this.updateNotifications(dt);
      const hover = this.buttons.find(b => b.enabled !== false && this.pointInRect(this.mouse.x, this.mouse.y, b));
      const hoverId = hover ? hover.text + ":" + hover.x + ":" + hover.y : "";
      if (hoverId && hoverId !== this.uiHover) this.playTone(680, 0.015);
      this.uiHover = hoverId;
      if (this.mouse.clicked) {
        for (const b of this.buttons) {
          if (b.enabled !== false && this.pointInRect(this.mouse.x, this.mouse.y, b)) {
            this.playTone(420, 0.06);
            b.action();
            break;
          }
        }
      }
    }

    updateOverlayInput() {
      this.updateMouseWorld();
      const hover = this.buttons.find(b => b.enabled !== false && this.pointInRect(this.mouse.x, this.mouse.y, b));
      const hoverId = hover ? hover.text + ":" + hover.x + ":" + hover.y : "";
      if (hoverId && hoverId !== this.uiHover) this.playTone(680, 0.015);
      this.uiHover = hoverId;
      if (!this.mouse.clicked) return;
      for (const b of this.buttons) {
        if (b.enabled !== false && this.pointInRect(this.mouse.x, this.mouse.y, b)) {
          this.playTone(420, 0.06);
          b.action();
          break;
        }
      }
    }

    updateTime(dt) {
      const oldDay = this.dayNumber;
      const speed = 1;
      this.dayTime += dt * speed;
      if (this.dayTime >= 540) {
        this.dayTime -= 540;
        this.dayNumber++;
        this.stats.daysSurvived = this.dayNumber;
        this.addNotification("Day " + this.dayNumber + " begins");
      }
      this.weatherTimer -= dt;
      if (this.weatherTimer <= 0) {
        const r = this.rand();
        this.weather = r < 0.62 ? "Clear" : r < 0.87 ? "Rain" : "Storm";
        this.weatherTimer = 65 + this.rand() * 130;
        this.addNotification("Weather: " + this.weather);
      }
      if (oldDay !== this.dayNumber) this.saveGame(true);
    }

    updateBuffs(dt) {
      for (const key of Object.keys(this.activeBuffs)) {
        this.activeBuffs[key] -= dt;
        if (this.activeBuffs[key] <= 0) delete this.activeBuffs[key];
      }
    }

    updateShield(dt) {
      this.shieldBlock = this.shieldBlock || { active: false, cooldown: 0, flash: 0, justBlocked: 0 };
      this.shieldBlock.cooldown = Math.max(0, (this.shieldBlock.cooldown || 0) - dt);
      this.shieldBlock.flash = Math.max(0, (this.shieldBlock.flash || 0) - dt);
      this.shieldBlock.justBlocked = Math.max(0, (this.shieldBlock.justBlocked || 0) - dt);
      const shield = this.getOffhandShield();
      const canBlock = this.state === "playing" && !this.inventoryOpen && !!shield && this.shieldBlock.cooldown <= 0;
      const wantsMouseBlock = this.mouse.right && !this.selectedItemConsumesRightClick();
      const wantsKeyBlock = this.keys.r || this.keys.control || this.keys.ctrl;
      const wantsMobileBlock = !!(this.touch && this.touch.buttons && this.touch.buttons.shield);
      const nextActive = !!(canBlock && (wantsMouseBlock || wantsKeyBlock || wantsMobileBlock));
      if (nextActive && !this.shieldBlock.active) {
        this.playTone(260, 0.035, "triangle");
      }
      this.shieldBlock.active = nextActive;
      if (!canBlock) this.shieldBlock.active = false;
    }

    selectedItemConsumesRightClick() {
      const held = this.getSelectedItem();
      if (!held) return false;
      const data = ITEMS[held.id];
      return !!(data && (data.place || data.type === "Food" || data.type === "Consumable"));
    }

    getOffhandShield() {
      if (!this.offhand || !this.isShieldItem(this.offhand.id)) return null;
      const data = ITEMS[this.offhand.id];
      if (data.durabilityMax && this.offhand.durability === undefined) {
        this.offhand.durability = data.durabilityMax;
        this.offhand.maxDurability = data.durabilityMax;
      }
      if (this.offhand.durability !== undefined && this.offhand.durability <= 0) {
        this.breakShieldIfDurabilityZero();
        return null;
      }
      return this.offhand;
    }

    isShieldItem(id) {
      return !!(ITEMS[id] && ITEMS[id].type === "Shield");
    }

    isOffhandItem(id) {
      const data = ITEMS[id];
      if (!data) return false;
      return this.isShieldItem(id) || id === "torch" || data.type === "Food" || data.type === "Consumable";
    }

    isArmorItem(id) {
      return !!(ITEMS[id] && ITEMS[id].type === "Armor" && ITEMS[id].armorSlot);
    }

    isBlockingWithShield() {
      return !!(this.shieldBlock && this.shieldBlock.active && this.getOffhandShield());
    }

    updatePlayer(dt) {
      const p = this.player;
      p.attackCooldown = Math.max(0, p.attackCooldown - dt);
      p.invuln = Math.max(0, p.invuln - dt);
      p.poison = Math.max(0, p.poison - dt);
      p.recentDamage = Math.max(0, (p.recentDamage || 0) - dt);
      p.spawnProtection = Math.max(0, (p.spawnProtection || 0) - dt);
      const accel = this.activeBuffs.speed ? 1100 : 840;
      const blocking = this.isBlockingWithShield();
      const mobileAxis = this.mobileMoveAxis();
      const mobileButtons = this.touch && this.touch.buttons ? this.touch.buttons : {};
      const mobileMoveLeft = mobileAxis < -0.18;
      const mobileMoveRight = mobileAxis > 0.18;
      const mobileSprint = !!mobileButtons.sprint && Math.abs(mobileAxis) > 0.35;
      const sprint = (this.keys.shift || mobileSprint) && p.stamina > 4 && p.hunger > 3 && !blocking;
      const maxSpeed = (sprint ? 205 : 145) * (this.activeBuffs.speed ? 1.25 : 1) * (blocking ? 0.58 : 1);
      const left = this.keys.a || this.keys.arrowleft || mobileMoveLeft;
      const right = this.keys.d || this.keys.arrowright || mobileMoveRight;
      if (left) {
        p.vx -= accel * dt * (mobileMoveLeft && !this.keys.a && !this.keys.arrowleft ? Math.max(0.55, Math.abs(mobileAxis)) : 1);
        p.facing = -1;
      }
      if (right) {
        p.vx += accel * dt * (mobileMoveRight && !this.keys.d && !this.keys.arrowright ? Math.max(0.55, Math.abs(mobileAxis)) : 1);
        p.facing = 1;
      }
      if (!left && !right) {
        const friction = p.grounded ? 1200 : 250;
        if (Math.abs(p.vx) < friction * dt) p.vx = 0;
        else p.vx -= Math.sign(p.vx) * friction * dt;
      }
      p.vx = clamp(p.vx, -maxSpeed, maxSpeed);
      const mobileJump = !!mobileButtons.jump || (this.settings.mobileAutoJump && this.touch && this.touch.joystick && this.touch.joystick.active && this.touch.joystick.dy < -0.62);
      if ((this.keys[" "] || this.keys.w || this.keys.arrowup || mobileJump) && p.grounded) {
        p.vy = -440;
        p.grounded = false;
        p.fallStart = p.y;
        this.spawnDust(p.x + p.w / 2, p.y + p.h, 8, "#d1c0a0");
        this.playTone(300, 0.06);
      }
      p.vy += 1080 * dt;
      p.vy = Math.min(780, p.vy);
      this.movePlayer(p.vx * dt, 0);
      this.movePlayer(0, p.vy * dt);
      this.unstuckPlayer();
      const moving = Math.abs(p.vx) > 12 || left || right;
      if (sprint && Math.abs(p.vx) > 20) {
        p.stamina = Math.max(0, p.stamina - dt * 18);
      } else {
        p.stamina = Math.min(100, p.stamina + dt * 16);
      }
      this.updateHunger(dt, moving, sprint && Math.abs(p.vx) > 20);
      this.updateHealthRegen(dt);
      if (this.activeBuffs.regen) p.health = Math.min(p.maxHealth, p.health + dt * 4);
      if (p.poison > 0) this.damagePlayer(dt * 4, "poison", true);
      const feetX = Math.floor((p.x + p.w / 2) / TILE);
      const feetY = Math.floor((p.y + p.h - 2) / TILE);
      const under = BLOCKS[this.getBlock(feetX, feetY)];
      if (under && under.danger) this.damagePlayer(under.danger * dt, under.name, true);
      if (this.biomeAtPixel(p.x) === "Corrupted") this.stats.enteredCorruption = true;
      if (p.y / TILE > 72) this.stats.foundCrystalCave = true;
    }

    hungerDrain() {
      const base = this.settings.difficulty === "Peaceful" ? 0 : this.settings.difficulty === "Easy" ? 0.75 : this.settings.difficulty === "Hard" ? 1.25 : this.settings.difficulty === "Nightmare" ? 1.55 : 1;
      return base;
    }

    updateHunger(dt, moving, sprinting) {
      if (this.isCreative() || this.settings.difficulty === "Peaceful") {
        this.player.hunger = 100;
        this.player.stamina = Math.max(this.player.stamina, 100);
        return;
      }
      const p = this.player;
      const secondsPerPoint = sprinting ? 12 : moving ? 60 : 90;
      this.applyHungerDrain(dt / secondsPerPoint * this.hungerDrain(), "activity");
      this.updateHungerWarnings();
      if (p.hunger <= 0) this.applyStarvationDamage(dt);
      else p.starvationTimer = 0;
    }

    applyHungerDrain(amount, reason) {
      if (!this.player || amount <= 0) return;
      this.player.hunger = clamp(this.player.hunger - amount, 0, 100);
      if (reason === "damage") this.updateHungerWarnings();
    }

    applyStarvationDamage(dt) {
      const p = this.player;
      if (this.settings.difficulty === "Peaceful" || this.isCreative()) return;
      p.starvationTimer = (p.starvationTimer || 0) + dt;
      while (p.starvationTimer >= 10) {
        p.starvationTimer -= 10;
        if (this.settings.difficulty === "Easy" && p.health <= 10) return;
        const floor = this.settings.difficulty === "Easy" ? 10 : 0;
        const damage = this.settings.difficulty === "Nightmare" ? 4 : 2;
        p.health = Math.max(floor, p.health - damage);
        this.damageNumbers.push({ x: p.x + p.w / 2, y: p.y - 10, text: "-2 starving", color: "#ffcf6b", vy: -25, life: 1 });
        this.lastDeathCause = "starvation";
        if (p.health <= 0) this.die("Killed by starvation");
      }
    }

    updateHealthRegen(dt) {
      const p = this.player;
      if (this.settings.difficulty === "Peaceful") {
        p.regenTimer = (p.regenTimer || 0) + dt;
        if (p.regenTimer >= 1 && p.health < p.maxHealth) {
          p.regenTimer = 0;
          p.health = Math.min(p.maxHealth, p.health + 2);
        }
        return;
      }
      if (p.hunger <= 75 || p.recentDamage > 0 || p.health >= p.maxHealth) {
        p.regenTimer = 0;
        return;
      }
      p.regenTimer = (p.regenTimer || 0) + dt;
      while (p.regenTimer >= 3 && p.health < p.maxHealth) {
        p.regenTimer -= 3;
        p.health = Math.min(p.maxHealth, p.health + 1);
        this.damageNumbers.push({ x: p.x + p.w / 2, y: p.y - 8, text: "+1", color: "#79ff8b", vy: -22, life: 0.75 });
      }
    }

    updateHungerWarnings() {
      const p = this.player;
      p.hungerWarnings = p.hungerWarnings || { hungry: false, starving: false, empty: false };
      if (p.hunger > 35) p.hungerWarnings.hungry = false;
      if (p.hunger > 20) p.hungerWarnings.starving = false;
      if (p.hunger > 5) p.hungerWarnings.empty = false;
      if (p.hunger <= 0 && !p.hungerWarnings.empty) {
        p.hungerWarnings.empty = true;
        this.addNotification("Starving!");
      } else if (p.hunger <= 15 && !p.hungerWarnings.starving) {
        p.hungerWarnings.starving = true;
        this.addNotification("You are starving. Eat food soon.");
      } else if (p.hunger <= 30 && !p.hungerWarnings.hungry) {
        p.hungerWarnings.hungry = true;
        this.addNotification("You are getting hungry.");
      }
    }

    movePlayer(dx, dy) {
      const p = this.player;
      p.x += dx;
      let box = this.playerBox();
      let startX = Math.floor(box.x / TILE) - 1;
      let endX = Math.floor((box.x + box.w) / TILE) + 1;
      let startY = Math.floor(box.y / TILE) - 1;
      let endY = Math.floor((box.y + box.h) / TILE) + 1;
      for (let y = startY; y <= endY; y++) {
        for (let x = startX; x <= endX; x++) {
          if (!this.isSolidTile(x, y)) continue;
          const tile = { x: x * TILE, y: y * TILE, w: TILE, h: TILE };
          if (rectsOverlap(box, tile)) {
            if (dx > 0) p.x = tile.x - p.w - 5;
            if (dx < 0) p.x = tile.x + TILE - 5;
            p.vx = 0;
            box = this.playerBox();
          }
        }
      }
      p.y += dy;
      p.grounded = false;
      box = this.playerBox();
      startX = Math.floor(box.x / TILE) - 1;
      endX = Math.floor((box.x + box.w) / TILE) + 1;
      startY = Math.floor(box.y / TILE) - 1;
      endY = Math.floor((box.y + box.h) / TILE) + 1;
      for (let y = startY; y <= endY + 2; y++) {
        for (let x = startX; x <= endX; x++) {
          if (!this.isSolidTile(x, y)) continue;
          const tile = { x: x * TILE, y: y * TILE, w: TILE, h: TILE };
          if (rectsOverlap(box, tile)) {
            if (dy > 0) {
              p.y = tile.y - p.h;
              if (p.vy > 610) {
                const damage = Math.floor((p.vy - 600) / 8);
                this.damagePlayer(damage, "fall damage");
                this.spawnDust(p.x + p.w / 2, p.y + p.h, 16, "#d9c5a1");
              }
              p.vy = 0;
              p.grounded = true;
            }
            if (dy < 0) {
              p.y = tile.y + TILE;
              p.vy = 0;
            }
            box = this.playerBox();
          }
        }
      }
      p.x = clamp(p.x, 0, WORLD_W * TILE - p.w);
      if (p.y > WORLD_H * TILE + 500) this.die("You fell beyond the world");
    }

    playerBox() {
      return { x: this.player.x + 5, y: this.player.y, w: this.player.w, h: this.player.h };
    }

    updateMining(dt) {
      if (!this.mouse.down) {
        this.mining = null;
        return;
      }
      const held = this.getSelectedItem();
      const itemData = held ? ITEMS[held.id] : null;
      let enemy = this.enemyAtMouse();
      if (!enemy && itemData && itemData.type === "Weapon" && !itemData.ranged) enemy = this.enemyInMeleeRange();
      if (itemData && itemData.ranged) {
        this.attackEnemy(enemy || { x: this.mouse.wx - 4, y: this.mouse.wy - 4, w: 8, h: 8 });
        this.mining = null;
        return;
      }
      if (enemy) {
        this.attackEnemy(enemy);
        this.mining = null;
        return;
      }
      const tx = Math.floor(this.mouse.wx / TILE);
      const ty = Math.floor(this.mouse.wy / TILE);
      if (!this.canReachTile(tx, ty)) {
        this.mining = null;
        return;
      }
      const id = this.getBlock(tx, ty);
      const block = BLOCKS[id];
      if (!block || !block.breakable) {
        this.mining = null;
        return;
      }
      if (!this.mining || this.mining.x !== tx || this.mining.y !== ty) {
        this.mining = { x: tx, y: ty, progress: 0 };
      }
      this.player.miningHungerTimer = (this.player.miningHungerTimer || 0) + dt;
      if (!this.isCreative() && this.player.miningHungerTimer >= 45) {
        this.player.miningHungerTimer -= 45;
        this.applyHungerDrain(1, "mining");
      }
      const toolLevel = itemData && itemData.toolLevel ? itemData.toolLevel : 0;
      const power = this.isCreative() ? 999 : itemData && itemData.miningPower ? itemData.miningPower : 0.55;
      if (!this.isCreative() && toolLevel < block.req) {
        if (!this.mining.warned) {
          const needed = ["hand", "wooden pickaxe", "stone pickaxe", "iron pickaxe", "crystal pickaxe", "shadow pickaxe"][block.req] || "stronger tool";
          this.addNotification(block.name + " needs " + needed);
          this.mining.warned = true;
        }
        this.mining.progress += dt * 0.08;
        if (this.mining.progress > block.hardness * 0.55) this.mining.progress = block.hardness * 0.55;
      } else {
        this.mining.progress += dt * power;
      }
      if (this.rand() < dt * 12) this.spawnParticle(tx * TILE + 8 + this.rand() * 16, ty * TILE + 8 + this.rand() * 16, block.edge || block.color, 1);
      if (this.mining.progress >= block.hardness) {
        this.mineBlock(tx, ty);
        this.mining = null;
      }
    }

    mineBlock(tx, ty) {
      const id = this.getBlock(tx, ty);
      const block = BLOCKS[id];
      if (!block || !block.breakable) return false;
      this.setBlock(tx, ty, BLOCK.AIR);
      if (block.drop) this.dropItem(block.drop, 1, tx * TILE + 16, ty * TILE + 16);
      if (block.dropsExtra) {
        for (const extra of block.dropsExtra) {
          if (this.rand() < extra.chance) this.dropItem(extra.id, 1, tx * TILE + 16, ty * TILE + 16);
        }
      }
      this.stats.blocksMined++;
      if (block.drop === "wood") this.stats.woodCollected++;
      if (block.drop === "stone") this.stats.stoneMined++;
      if (block.drop) this.unlockRecipesFromItem(block.drop, false);
      const xpReward = this.blockXPReward(id);
      if (xpReward > 0) this.addXP(xpReward, tx * TILE + 16, ty * TILE + 8);
      this.player.minedBlocksSinceHunger = (this.player.minedBlocksSinceHunger || 0) + 1;
      if (!this.isCreative() && this.player.minedBlocksSinceHunger >= 25) {
        this.player.minedBlocksSinceHunger = 0;
        this.applyHungerDrain(1, "mining");
      }
      this.spawnDust(tx * TILE + 16, ty * TILE + 16, 12, block.edge || block.color);
      this.playTone(150 + this.rand() * 80, 0.045, "triangle");
      return true;
    }

    blockXPReward(blockId) {
      if (blockId === BLOCK.COAL_ORE) return 2;
      if (blockId === BLOCK.COPPER_ORE) return 3;
      if (blockId === BLOCK.IRON_ORE) return 5;
      if (blockId === BLOCK.GOLD_ORE) return 7;
      if (blockId === BLOCK.CRYSTAL_ORE) return 12;
      if (blockId === BLOCK.SHADOW_ORE) return 18;
      return 0;
    }

    getXPToNextLevel(level) {
      const lvl = Math.max(0, Math.floor(level || 0));
      return 25 + lvl * 12 + Math.floor(lvl * lvl * 1.4);
    }

    addXP(amount, x, y) {
      if (!this.player || this.isCreative() || amount <= 0) return false;
      const p = this.player;
      p.playerLevel = Math.max(0, Math.floor(p.playerLevel || 0));
      p.xpToNextLevel = Math.max(1, Math.floor(p.xpToNextLevel || this.getXPToNextLevel(p.playerLevel)));
      p.playerXP = Math.max(0, Number(p.playerXP) || 0) + amount;
      this.hudAnim = this.hudAnim || {};
      this.hudAnim.xp = 0.55;
      if (x !== undefined && y !== undefined) {
        this.damageNumbers.push({ x, y, text: "+" + amount + " XP", color: "#8aff74", vy: -26, life: 0.85 });
      }
      let leveled = false;
      while (p.playerXP >= p.xpToNextLevel) {
        p.playerXP -= p.xpToNextLevel;
        this.levelUp();
        leveled = true;
      }
      return leveled || true;
    }

    levelUp() {
      const p = this.player;
      p.playerLevel = Math.max(0, Math.floor(p.playerLevel || 0)) + 1;
      p.xpToNextLevel = this.getXPToNextLevel(p.playerLevel);
      this.hudAnim = this.hudAnim || {};
      this.hudAnim.level = 1;
      this.addNotification("Level up! Level " + p.playerLevel);
      this.spawnDust(p.x + p.w / 2, p.y + 8, 18, "#8aff74");
      this.playTone(880, 0.08, "triangle");
    }

    dropXPOrb(x, y, amount) {
      this.spawnDust(x, y, 8, "#8aff74");
      return this.addXP(amount, x, y);
    }

    collectXPOrb(amount) {
      return this.addXP(amount || 1, this.player.x + this.player.w / 2, this.player.y - 8);
    }

    AddXP(amount) { return this.addXP(amount); }
    LevelUp() { return this.levelUp(); }
    GetXPToNextLevel(level) { return this.getXPToNextLevel(level); }
    DropXPOrb(x, y, amount) { return this.dropXPOrb(x, y, amount); }
    CollectXPOrb(amount) { return this.collectXPOrb(amount); }

    updatePlacement() {
      if (!this.mouse.rightClicked) return;
      const held = this.getSelectedItem();
      if (!held) return;
      const data = ITEMS[held.id];
      if (data.type === "Food" || data.type === "Consumable") {
        this.useSelectedItem();
        return;
      }
      if (!data.place) return;
      const tx = Math.floor(this.mouse.wx / TILE);
      const ty = Math.floor(this.mouse.wy / TILE);
      this.placeBlock(data.place, tx, ty);
    }

    canReachTile(tx, ty) {
      const cx = this.player.x + this.player.w / 2;
      const cy = this.player.y + this.player.h / 2;
      return dist(cx, cy, tx * TILE + TILE / 2, ty * TILE + TILE / 2) <= TILE * 4.75;
    }

    hasPlacementSupport(tx, ty) {
      const neighbors = [
        [tx + 1, ty],
        [tx - 1, ty],
        [tx, ty + 1],
        [tx, ty - 1]
      ];
      return neighbors.some(([x, y]) => {
        const b = BLOCKS[this.getBlock(x, y)];
        return b && (b.solid || b.platform || b.station);
      });
    }

    canPlaceBlock(blockID, tx, ty) {
      if (!this.inWorld(tx, ty) || !this.canReachTile(tx, ty)) return false;
      const placeData = BLOCKS[blockID];
      if (!placeData || !placeData.placeable) return false;
      const existing = BLOCKS[this.getBlock(tx, ty)];
      const replacingDecoration = existing && (existing.id === BLOCK.FLOWER || existing.id === BLOCK.GRASS_DECOR);
      if (!existing || (existing.id !== BLOCK.AIR && !replacingDecoration)) return false;
      if (!this.hasPlacementSupport(tx, ty)) return false;
      const rect = { x: tx * TILE, y: ty * TILE, w: TILE, h: TILE };
      if (placeData.solid && rectsOverlap(rect, this.playerFullRect(2))) return false;
      if (placeData.solid && this.enemies.some(e => rectsOverlap(rect, { x: e.x, y: e.y, w: e.w, h: e.h }))) return false;
      return true;
    }

    placeBlock(blockID, tx, ty) {
      if (!this.canPlaceBlock(blockID, tx, ty)) {
        this.playTone(90, 0.05);
        return false;
      }
      this.setBlock(tx, ty, blockID);
      if (!this.isCreative()) this.removeFromSlot(this.selectedHotbar, 1);
      this.spawnDust(tx * TILE + 16, ty * TILE + 16, 8, BLOCKS[blockID].edge || BLOCKS[blockID].color);
      this.playTone(260, 0.04);
      return true;
    }

    attackEnemy(enemy) {
      const p = this.player;
      const held = this.getSelectedItem();
      const data = held ? ITEMS[held.id] : null;
      const cooldown = data && data.cooldown ? data.cooldown : 0.45;
      if (p.attackCooldown > 0) return;
      if (data && data.ranged) {
        this.shootProjectile(data.ranged);
        p.attackCooldown = cooldown;
        p.stamina = Math.max(0, p.stamina - 8);
        return;
      }
      const range = TILE * 2.4;
      const px = p.x + p.w / 2;
      const py = p.y + p.h / 2;
      const ex = enemy.x + enemy.w / 2;
      const ey = enemy.y + enemy.h / 2;
      if (dist(px, py, ex, ey) > range) return;
      const damage = p.baseDamage + (data && data.damage ? data.damage : 3) + (this.activeBuffs.strength ? 12 : 0);
      this.damageEnemy(enemy, damage, p.facing * 170, -90);
      p.attackCooldown = cooldown;
      p.stamina = Math.max(0, p.stamina - 5);
      p.attacksSinceHunger = (p.attacksSinceHunger || 0) + 1;
      if (!this.isCreative() && p.attacksSinceHunger >= 10) {
        p.attacksSinceHunger = 0;
        this.applyHungerDrain(1, "combat");
      }
      this.playTone(210, 0.04);
    }

    shootProjectile(kind) {
      const p = this.player;
      const sx = p.x + p.w / 2;
      const sy = p.y + 18;
      const angle = Math.atan2(this.mouse.wy - sy, this.mouse.wx - sx);
      const speed = kind === "fire" ? 420 : 520;
      this.projectiles.push({
        owner: "player",
        kind,
        x: sx,
        y: sy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: kind === "fire" ? 7 : 4,
        damage: kind === "fire" ? 34 : 18,
        life: kind === "fire" ? 1.6 : 1.2,
        color: kind === "fire" ? "#ff7938" : "#d5ad65"
      });
      this.playTone(kind === "fire" ? 110 : 280, 0.06, kind === "fire" ? "sawtooth" : "triangle");
    }

    enemyAtMouse() {
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        if (this.mouse.wx >= e.x && this.mouse.wx <= e.x + e.w && this.mouse.wy >= e.y && this.mouse.wy <= e.y + e.h) return e;
      }
      return null;
    }

    enemyInMeleeRange() {
      const p = this.player;
      const px = p.x + p.w / 2;
      const py = p.y + p.h / 2;
      let best = null;
      let bestDist = Infinity;
      for (const e of this.enemies) {
        const ex = e.x + e.w / 2;
        const ey = e.y + e.h / 2;
        const ahead = p.facing > 0 ? ex >= px - 8 : ex <= px + 8;
        const d = dist(px, py, ex, ey);
        if (ahead && d < TILE * 2.5 && Math.abs(ey - py) < TILE * 2 && d < bestDist) {
          best = e;
          bestDist = d;
        }
      }
      return best;
    }

    updateEnemies(dt) {
      this.enemyTimer -= dt;
      if (this.enemyTimer <= 0) {
        this.spawnAmbientEnemy();
        this.enemyTimer = this.balanceEnemySpawns();
      }
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        if (!e.boss && dist(e.x, e.y, this.player.x, this.player.y) > 1600) {
          this.enemies.splice(i, 1);
          continue;
        }
        this.updateEnemy(e, dt);
        if (e.hp <= 0) {
          this.killEnemy(e);
          this.enemies.splice(i, 1);
        }
      }
    }

    spawnAmbientEnemy() {
      if (!this.player) return;
      if (this.settings.difficulty === "Peaceful" || this.isCreative()) return;
      const mobCap = this.settings.mobilePerformanceMode && this.usingMobileControls() ? 14 : 26;
      if (this.enemies.filter(e => !e.boss).length > mobCap) return;
      if ((this.player.spawnProtection || 0) > 0) return;
      const px = Math.floor(this.player.x / TILE);
      const side = this.rand() < 0.5 ? -1 : 1;
      const tx = clamp(px + side * (18 + Math.floor(this.rand() * 12)), 5, WORLD_W - 6);
      const surfaceY = this.surface[tx] - 2;
      const depth = this.player.y / TILE;
      let type = "slime";
      const biome = this.biomeAtTile(tx);
      const r = this.rand();
      if (depth > 65) {
        type = r < 0.35 ? "bat" : r < 0.65 ? "crawler" : r < 0.86 ? "wisp" : "shadowling";
      } else if (biome === "Corrupted") {
        type = r < 0.55 ? "shadowling" : "brute";
      } else if (this.isNight()) {
        type = r < 0.65 ? "nightStalker" : r < 0.82 ? "slime" : "boar";
      } else {
        type = r < 0.25 ? "boar" : r < 0.38 ? ["deer", "chicken", "sheep"][Math.floor(this.rand() * 3)] : "slime";
      }
      const y = depth > 65 ? Math.floor(depth + (this.rand() - 0.5) * 18) : surfaceY;
      if (!this.spawnEnemy(type, tx * TILE, y * TILE) && depth <= 65) {
        this.spawnEnemy(type, tx * TILE, (this.surface[tx] - 2) * TILE);
      }
    }

    balanceEnemySpawns() {
      let base = this.isNight() ? 6.5 : 10.5;
      if (this.isNight() && this.dayNumber === 1) base = 11;
      if (this.dayNumber >= 2) base *= 0.9;
      if (this.dayNumber >= 3) base *= 0.78;
      if (this.weather === "Storm") base *= 0.7;
      if (this.settings.difficulty === "Peaceful") return 9999;
      if (this.settings.difficulty === "Easy") base *= 1.45;
      if (this.settings.difficulty === "Hard") base *= 0.75;
      if (this.settings.difficulty === "Nightmare") base *= 0.48;
      return base + this.rand() * 2.5;
    }

    spawnEnemy(type, x, y) {
      const t = ENEMY_TYPES[type];
      if (!t) return null;
      const scale = t.boss ? (type === "dragon" ? 3.2 : type === "overlord" ? 3 : 2.8) : 1;
      const w = t.boss ? 52 * scale : t.ai === "flyer" ? 25 : 28;
      const h = t.boss ? 42 * scale : t.ai === "flyer" ? 18 : 30;
      const safeSpot = this.findOpenSpawn(type, Math.floor(x / TILE), Math.floor(y / TILE), w, h);
      if (safeSpot) {
        x = safeSpot.x;
        y = safeSpot.y;
      } else if (!t.boss) {
        return null;
      }
      const e = {
        type,
        name: t.name,
        x,
        y,
        w,
        h,
        vx: 0,
        vy: 0,
        hp: t.hp,
        maxHp: t.hp,
        damage: t.damage,
        speed: t.speed,
        color: t.color,
        ai: t.ai,
        boss: !!t.boss,
        defense: t.defense || 0,
        attackCooldown: 0,
        specialTimer: 2,
        phase: 1,
        grounded: false,
        facing: 1,
        hurt: 0,
        wander: this.rand() * TWO_PI
      };
      const dayScale = 1 + Math.max(0, this.dayNumber - 1) * 0.04;
      const depthScale = 1 + clamp((y / TILE - 45) / 90, 0, 0.55);
      const bossScale = 1 + (this.bossesDefeated.kingSlime ? 0.08 : 0) + (this.bossesDefeated.dragon ? 0.1 : 0);
      if (!e.boss) {
        e.hp = Math.round(e.hp * dayScale * depthScale * bossScale);
        e.maxHp = e.hp;
        const diffScale = this.settings.difficulty === "Nightmare" ? 1.65 : this.settings.difficulty === "Hard" ? 1.25 : this.settings.difficulty === "Easy" ? 0.75 : 1;
        e.damage = Math.round(e.damage * diffScale * depthScale);
      }
      this.enemies.push(e);
      if (e.boss) {
        this.addNotification(t.name + " has awakened");
        this.shake(12);
        this.playTone(80, 0.18, "sawtooth");
      }
      return e;
    }

    updateEnemy(e, dt) {
      e.attackCooldown = Math.max(0, e.attackCooldown - dt);
      e.hurt = Math.max(0, e.hurt - dt);
      e.specialTimer -= dt;
      const p = this.player;
      const px = p.x + p.w / 2;
      const py = p.y + p.h / 2;
      const ex = e.x + e.w / 2;
      const ey = e.y + e.h / 2;
      const d = dist(px, py, ex, ey);
      const dir = px < ex ? -1 : 1;
      e.facing = dir;

      if (e.ai === "flyer" || e.ai === "shooter" || e.ai === "bossDragon" || e.ai === "bossOverlord") {
        const speed = e.speed * (e.boss ? 0.65 : 1);
        if (d < 620 || e.boss) {
          e.vx += Math.sign(px - ex) * speed * 3 * dt;
          e.vy += Math.sign(py - ey) * speed * 2.2 * dt;
        }
        e.vx *= 0.95;
        e.vy *= 0.95;
        e.x += clamp(e.vx, -speed, speed) * dt;
        e.y += clamp(e.vy, -speed, speed) * dt;
        if ((e.ai === "shooter" || e.ai === "bossDragon" || e.ai === "bossOverlord") && e.specialTimer <= 0 && d < 720) {
          this.enemyShoot(e, e.ai === "bossOverlord" ? "shadow" : "crystal");
          e.specialTimer = e.boss ? 0.85 : 2.2;
        }
      } else if (e.ai === "passive") {
        e.wander += dt * 1.4;
        let flee = d < 150 ? -Math.sign(px - ex) : Math.sin(e.wander);
        e.vx += flee * e.speed * 4 * dt;
        this.applyEnemyGravity(e, dt);
      } else if (e.ai === "hopper" || e.ai === "bossSlime") {
        this.applyEnemyGravity(e, dt);
        if (e.grounded && (d < 520 || e.boss) && e.specialTimer <= 0) {
          e.vx = dir * e.speed * (e.boss ? 3.2 : 2.1);
          e.vy = e.boss ? -520 : -360;
          e.specialTimer = e.boss ? 1.0 : 1.2;
          if (e.boss && this.rand() < 0.4) this.spawnEnemy("slime", e.x + this.rand() * e.w, e.y + e.h);
        }
      } else if (e.ai === "teleporter") {
        this.applyEnemyGravity(e, dt);
        if (d < 520) e.vx += dir * e.speed * 6 * dt;
        if (e.specialTimer <= 0 && d < 420) {
          e.x += dir * -TILE * (2 + Math.floor(this.rand() * 3));
          e.y -= TILE;
          const spot = this.findOpenSpawn(e.type, Math.floor(e.x / TILE), Math.floor(e.y / TILE), e.w, e.h);
          if (spot) {
            e.x = spot.x;
            e.y = spot.y;
          }
          e.specialTimer = 3.5;
          this.spawnDust(e.x + e.w / 2, e.y + e.h / 2, 10, "#b564ff");
        }
      } else if (e.ai === "bossGolem") {
        this.applyEnemyGravity(e, dt);
        if (d < 620) e.vx += dir * e.speed * 5 * dt;
        if (e.specialTimer <= 0) {
          if (d < 160) {
            this.shake(16);
            this.damagePlayer(e.damage, e.name + " slam", false, e);
            this.spawnDust(e.x + e.w / 2, e.y + e.h, 25, "#9aa0a8");
          } else {
            this.enemyShoot(e, "rock");
          }
          e.specialTimer = 2.4;
        }
      } else {
        this.applyEnemyGravity(e, dt);
        if (d < 520) e.vx += dir * e.speed * 5 * dt;
      }

      if (e.ai === "bossOverlord") {
        if (e.hp < e.maxHp * 0.65 && e.phase === 1) {
          e.phase = 2;
          this.addNotification("Shadow Overlord: Phase 2");
        }
        if (e.hp < e.maxHp * 0.32 && e.phase === 2) {
          e.phase = 3;
          this.addNotification("Shadow Overlord: Final phase");
        }
        if (e.phase >= 2 && e.specialTimer < 0.2 && this.rand() < dt * 2) this.spawnEnemy("shadowling", e.x + (this.rand() - 0.5) * 180, e.y + e.h);
        if (e.phase === 3 && this.rand() < dt * 0.8) {
          e.x = p.x + (this.rand() < 0.5 ? -220 : 220);
          e.y = p.y - 80;
          this.spawnDust(e.x, e.y, 18, "#b65cff");
        }
      }

      e.vx = clamp(e.vx, -e.speed * 2.7, e.speed * 2.7);
      if (e.ai !== "flyer" && e.ai !== "shooter" && e.ai !== "bossDragon" && e.ai !== "bossOverlord") e.vx *= 0.9;
      if (rectsOverlap({ x: e.x, y: e.y, w: e.w, h: e.h }, this.playerBox()) && e.damage > 0 && e.attackCooldown <= 0) {
        const hit = (p.spawnProtection || 0) <= 0 ? this.damagePlayer(e.damage, e.name, false, e) : null;
        const knock = hit && hit.blocked ? 0.28 : 1;
        p.vx += Math.sign(p.x - e.x) * 180 * knock;
        p.vy -= 120 * knock;
        e.attackCooldown = e.boss ? 1.0 : 1.35;
      }
    }

    applyEnemyGravity(e, dt) {
      e.vy += 900 * dt;
      e.vy = Math.min(760, e.vy);
      this.moveEnemy(e, e.vx * dt, 0);
      this.moveEnemy(e, 0, e.vy * dt);
    }

    moveEnemy(e, dx, dy) {
      e.x += dx;
      let box = { x: e.x, y: e.y, w: e.w, h: e.h };
      const startX = Math.floor(box.x / TILE) - 1;
      const endX = Math.floor((box.x + box.w) / TILE) + 1;
      const startY = Math.floor(box.y / TILE) - 1;
      const endY = Math.floor((box.y + box.h) / TILE) + 1;
      for (let y = startY; y <= endY; y++) {
        for (let x = startX; x <= endX; x++) {
          if (!this.isSolidTile(x, y)) continue;
          const tile = { x: x * TILE, y: y * TILE, w: TILE, h: TILE };
          if (rectsOverlap(box, tile)) {
            if (dx > 0) e.x = tile.x - e.w;
            if (dx < 0) e.x = tile.x + TILE;
            e.vx *= -0.25;
            box = { x: e.x, y: e.y, w: e.w, h: e.h };
          }
        }
      }
      e.y += dy;
      e.grounded = false;
      box = { x: e.x, y: e.y, w: e.w, h: e.h };
      for (let y = startY; y <= endY + 2; y++) {
        for (let x = startX; x <= endX; x++) {
          if (!this.isSolidTile(x, y)) continue;
          const tile = { x: x * TILE, y: y * TILE, w: TILE, h: TILE };
          if (rectsOverlap(box, tile)) {
            if (dy > 0) {
              e.y = tile.y - e.h;
              e.vy = 0;
              e.grounded = true;
            }
            if (dy < 0) {
              e.y = tile.y + TILE;
              e.vy = 0;
            }
            box = { x: e.x, y: e.y, w: e.w, h: e.h };
          }
        }
      }
    }

    enemyShoot(e, kind) {
      const px = this.player.x + this.player.w / 2;
      const py = this.player.y + this.player.h / 2;
      const ex = e.x + e.w / 2;
      const ey = e.y + e.h / 2;
      const angle = Math.atan2(py - ey, px - ex);
      const speed = kind === "rock" ? 330 : kind === "shadow" ? 390 : 360;
      this.projectiles.push({
        owner: "enemy",
        kind,
        x: ex,
        y: ey,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: kind === "rock" ? 9 : 6,
        damage: kind === "rock" ? 26 : kind === "shadow" ? 34 : 22,
        life: 2.3,
        color: kind === "rock" ? "#8e8f92" : kind === "shadow" ? "#b65cff" : "#75ecff"
      });
      this.playTone(kind === "rock" ? 130 : 200, 0.05);
    }

    updateProjectiles(dt) {
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const pr = this.projectiles[i];
        pr.life -= dt;
        pr.x += pr.vx * dt;
        pr.y += pr.vy * dt;
        if (pr.kind === "rock") pr.vy += 520 * dt;
        const tx = Math.floor(pr.x / TILE);
        const ty = Math.floor(pr.y / TILE);
        let remove = pr.life <= 0 || this.isSolidTile(tx, ty);
        if (!remove && pr.owner === "player") {
          for (const e of this.enemies) {
            if (pr.x > e.x && pr.x < e.x + e.w && pr.y > e.y && pr.y < e.y + e.h) {
              this.damageEnemy(e, pr.damage, Math.sign(pr.vx) * 130, -80);
              remove = true;
              break;
            }
          }
        } else if (!remove && pr.owner === "enemy") {
      if (pr.x > this.player.x && pr.x < this.player.x + this.player.w && pr.y > this.player.y && pr.y < this.player.y + this.player.h) {
            if ((this.player.spawnProtection || 0) <= 0) this.damagePlayer(pr.damage, "projectile", false, pr);
            remove = true;
          }
        }
        if (remove) {
          this.spawnDust(pr.x, pr.y, 6, pr.color);
          this.projectiles.splice(i, 1);
        }
      }
    }

    damageEnemy(e, amount, kx, ky) {
      const damage = Math.max(1, Math.round(amount - (e.defense || 0)));
      e.hp -= damage;
      e.vx += kx || 0;
      e.vy += ky || 0;
      e.hurt = 0.15;
      this.damageNumbers.push({ x: e.x + e.w / 2, y: e.y, text: String(damage), color: "#fff2a6", vy: -36, life: 0.75 });
      this.spawnParticle(e.x + e.w / 2, e.y + e.h / 2, "#ffffff", 4);
      if (damage >= 35) this.shake(5);
    }

    killEnemy(e) {
      const type = ENEMY_TYPES[e.type];
      this.stats.enemiesDefeated++;
      if (e.boss) {
        this.stats.bossesDefeated++;
        this.bossesDefeated[e.type] = true;
        this.addNotification(type.name + " defeated");
        this.addXP(e.type === "overlord" ? 800 : e.type === "dragon" ? 500 : e.type === "golem" ? 300 : 150, e.x + e.w / 2, e.y);
        this.shake(20);
        if (e.type === "overlord") {
          this.state = "victory";
          this.saveGame(true);
        }
      }
      if (!e.boss) this.addXP(Math.max(3, Math.round((e.maxHp || e.hp || 30) / 14)), e.x + e.w / 2, e.y);
      for (const drop of type.drop || []) {
        const min = drop[1];
        const max = drop[2];
        const count = min + Math.floor(this.rand() * (max - min + 1));
        if (count > 0) this.dropItem(drop[0], count, e.x + e.w / 2, e.y + e.h / 2);
      }
      this.spawnDust(e.x + e.w / 2, e.y + e.h / 2, e.boss ? 40 : 14, e.color);
      this.playTone(e.boss ? 95 : 170, e.boss ? 0.16 : 0.06);
    }

    calculateArmorPoints() {
      if (!this.armor) return 0;
      let points = 0;
      for (const stack of Object.values(this.armor)) {
        if (!stack || !ITEMS[stack.id]) continue;
        points += ITEMS[stack.id].defense || 0;
      }
      return points;
    }

    armorReduction() {
      return Math.min(this.calculateArmorPoints() * 0.035, 0.75);
    }

    applyArmorReduction(damage) {
      return Math.max(0, damage * (1 - this.armorReduction()));
    }

    CalculateArmorPoints() { return this.calculateArmorPoints(); }
    UpdateArmorStats() { return this.updateStats(); }
    ApplyArmorReduction(damage) { return this.applyArmorReduction(damage); }

    EquipArmor(itemID) {
      if (!this.isArmorItem(itemID) || !this.hasItem(itemID, 1)) return false;
      const data = ITEMS[itemID];
      const slot = data.armorSlot;
      const old = this.armor[slot];
      if (old && !this.addStackToInventory(old, true)) return false;
      this.removeItemFromInventory(itemID, 1);
      this.armor[slot] = createStack(itemID, 1);
      this.updateStats();
      return true;
    }

    UnequipArmor(slot) {
      if (!this.armor || !this.armor[slot]) return false;
      const old = this.armor[slot];
      if (!this.addStackToInventory(old, true)) return false;
      this.armor[slot] = null;
      this.updateStats();
      return true;
    }

    isAttackInFrontOfPlayer(attacker) {
      if (!attacker || !this.player) return false;
      const p = this.player;
      const px = p.x + p.w / 2;
      const ax = attacker.x + (attacker.w !== undefined ? attacker.w / 2 : 0);
      return p.facing >= 0 ? ax >= px - 4 : ax <= px + 4;
    }

    applyShieldBlock(damage, attacker) {
      const shield = this.getOffhandShield();
      const data = shield ? ITEMS[shield.id] : null;
      if (!shield || !data || !this.isBlockingWithShield() || !this.isAttackInFrontOfPlayer(attacker)) {
        return { damage, blocked: false, reduction: 0 };
      }
      const reduction = clamp(data.blockReduction || 0.6, 0, 0.98);
      const reducedDamage = damage * (1 - reduction);
      const px = this.player.x + this.player.w / 2;
      const py = this.player.y + 18;
      this.damageShieldDurability(Math.max(1, Math.ceil(damage * 0.45)));
      this.shieldBlock.flash = 0.22;
      this.shieldBlock.justBlocked = 0.18;
      this.lastShieldBlock = { blocked: true, incoming: damage, reducedTo: reducedDamage, front: true, shield: shield.id };
      this.spawnDust(px + this.player.facing * 16, py, 10, data.icon || "#dce6f5");
      this.damageNumbers.push({ x: px, y: this.player.y - 18, text: "Blocked", color: "#bde6ff", vy: -28, life: 0.7 });
      if (damage >= 30) this.shieldBlock.cooldown = data.shieldTier === "shadow" ? 0.28 : 0.55;
      if (data.reflectKnockback && attacker && attacker.vx !== undefined) {
        attacker.vx += this.player.facing * 120;
        attacker.hurt = Math.max(attacker.hurt || 0, 0.08);
      }
      this.playTone(190, 0.045, "square");
      return { damage: reducedDamage, blocked: true, reduction };
    }

    damageShieldDurability(amount) {
      const shield = this.getOffhandShield();
      if (!shield) return false;
      const data = ITEMS[shield.id];
      if (!data.durabilityMax) return true;
      shield.maxDurability = shield.maxDurability || data.durabilityMax;
      shield.durability = Math.max(0, (shield.durability === undefined ? data.durabilityMax : shield.durability) - Math.max(1, Math.ceil(amount)));
      return this.breakShieldIfDurabilityZero();
    }

    breakShieldIfDurabilityZero() {
      if (!this.offhand || this.offhand.durability === undefined || this.offhand.durability > 0) return true;
      const name = ITEMS[this.offhand.id] ? ITEMS[this.offhand.id].name : "Shield";
      this.addNotification(name + " broke");
      if (this.player) this.spawnDust(this.player.x + this.player.w / 2, this.player.y + 16, 18, "#dce6f5");
      this.offhand = null;
      this.shieldBlock = Object.assign(this.shieldBlock || {}, { active: false, cooldown: 0.9, flash: 0 });
      this.playTone(80, 0.12, "sawtooth");
      return false;
    }

    EquipShield(itemID) {
      if (!this.isShieldItem(itemID)) return false;
      if (!this.hasItem(itemID, 1)) return false;
      const old = this.offhand;
      if (old && !this.addStackToInventory(old, true)) return false;
      this.removeItemFromInventory(itemID, 1);
      this.offhand = createStack(itemID, 1);
      return true;
    }

    UnequipShield() {
      if (!this.offhand) return false;
      const old = this.offhand;
      if (!this.addStackToInventory(old, true)) return false;
      this.offhand = null;
      return true;
    }

    StartShieldBlock() {
      if (!this.getOffhandShield()) return false;
      this.shieldBlock = this.shieldBlock || { active: false, cooldown: 0, flash: 0, justBlocked: 0 };
      if (this.state !== "playing" || this.inventoryOpen) return false;
      if (this.shieldBlock.cooldown > 0) return false;
      this.shieldBlock.active = true;
      return true;
    }

    StopShieldBlock() {
      if (this.shieldBlock) this.shieldBlock.active = false;
    }

    IsAttackInFrontOfPlayer(attacker) { return this.isAttackInFrontOfPlayer(attacker); }
    ApplyShieldBlock(damage, attacker) { return this.applyShieldBlock(damage, attacker); }
    DamageShieldDurability(amount) { return this.damageShieldDurability(amount); }
    BreakShieldIfDurabilityZero() { return this.breakShieldIfDurabilityZero(); }

    damagePlayer(amount, cause, ignoreCooldown, attacker) {
      const p = this.player;
      if (this.isCreative()) return { damage: 0, blocked: false };
      if (!ignoreCooldown && p.invuln > 0) return { damage: 0, blocked: false };
      let finalAmount = Math.max(0, Number(amount) || 0);
      const shield = !ignoreCooldown ? this.applyShieldBlock(finalAmount, attacker) : { damage: finalAmount, blocked: false };
      finalAmount = this.applyArmorReduction(shield.damage);
      if (ignoreCooldown) {
        const finalTick = Math.max(0, finalAmount);
        if (cause !== "starvation") p.recentDamage = 4;
        p.health -= finalTick;
        this.hudAnim = Object.assign(this.hudAnim || {}, { health: 0.35 });
        this.lastDeathCause = cause || "danger";
        if (p.health <= 0) this.die("Killed by " + this.lastDeathCause);
        return { damage: finalTick, blocked: false };
      }
      const final = finalAmount <= 0 ? 0 : Math.max(1, Math.round(finalAmount));
      p.health -= final;
      if (!ignoreCooldown) p.invuln = 1;
      p.recentDamage = 5;
      this.hudAnim = Object.assign(this.hudAnim || {}, { health: 0.55 });
      this.applyHungerDrain(0.35, "damage");
      this.screenFlash = this.settings.reduceFlashing ? 0.08 : 0.25;
      this.shake(shield.blocked ? 3 : 8);
      if (final > 0) this.damageNumbers.push({ x: p.x + p.w / 2, y: p.y - 10, text: "-" + final, color: shield.blocked ? "#9fd7ff" : "#ff6d6d", vy: -30, life: 0.8 });
      this.lastDeathCause = cause || "danger";
      this.playTone(shield.blocked ? 180 : 90, 0.08, shield.blocked ? "square" : "sawtooth");
      if (p.health <= 0) this.die("Killed by " + this.lastDeathCause);
      return { damage: final, blocked: !!shield.blocked, shieldReduction: shield.reduction || 0 };
    }

    die(cause) {
      if (this.state === "gameOver") return;
      this.lastDeathCause = cause || this.lastDeathCause || "unknown danger";
      this.dropInventoryOnDeath();
      this.state = "gameOver";
      this.playTone(70, 0.25, "sawtooth");
    }

    dropInventoryOnDeath() {
      if (this.keepInventoryEnabled()) return;
      const drops = this.settings.difficulty === "Hard" ? 8 : 3;
      const candidates = this.inventory
        .map((stack, index) => ({ stack, index }))
        .filter(entry => entry.stack && !["woodenSword", "woodenPickaxe"].includes(entry.stack.id));
      for (let i = 0; i < drops && candidates.length > 0; i++) {
        const pickIndex = Math.floor(this.rand() * candidates.length);
        const entry = candidates.splice(pickIndex, 1)[0];
        const amount = Math.max(1, Math.ceil(entry.stack.count * (this.settings.difficulty === "Hard" ? 0.5 : 0.25)));
        this.dropItem(entry.stack.id, amount, this.player.x + this.player.w / 2, this.player.y + 14, { pickupDelay: 1.2 });
        entry.stack.count -= amount;
        if (entry.stack.count <= 0) this.inventory[entry.index] = null;
      }
    }

    respawn() {
      const p = this.player;
      p.x = this.spawnPoint.x;
      p.y = this.spawnPoint.y;
      p.vx = 0;
      p.vy = 0;
      p.health = Math.min(p.maxHealth, Math.max(70, p.maxHealth * 0.7));
      p.hunger = Math.max(60, p.hunger);
      p.stamina = Math.max(70, p.stamina);
      p.invuln = 5;
      p.spawnProtection = 5;
      p.recentDamage = 0;
      p.starvationTimer = 0;
      p.hungerWarnings = { hungry: false, starving: false, empty: false };
      this.clearEnemiesNear(this.spawnPoint.x, this.spawnPoint.y, 420);
      this.state = "playing";
      this.addNotification("Respawned at camp");
    }

    clearEnemiesNear(x, y, radius) {
      this.enemies = this.enemies.filter(e => e.boss || dist(e.x, e.y, x, y) > radius);
    }

    updateDrops(dt) {
      for (let i = this.dropped.length - 1; i >= 0; i--) {
        const d = this.dropped[i];
        d.age += dt;
        d.pickupDelay = Math.max(0, Number(d.pickupDelay || 0) - dt);
        this.updateDropPhysics(d, dt);
        if (d.remove) {
          this.dropped.splice(i, 1);
          continue;
        }
        if (this.canPickupDrop(d)) {
          if (this.addItemToInventory(d.id, d.count, true)) {
            this.damageNumbers.push({ x: d.x, y: d.y - 8, text: "+" + d.count + " " + ITEMS[d.id].name, color: "#dfffe8", vy: -28, life: 0.9 });
            this.dropped.splice(i, 1);
            this.playTone(620, 0.025);
          }
        }
      }
    }

    dropRect(d) {
      const half = DROP_ITEM_SIZE / 2;
      return { x: d.x - half, y: d.y - half, w: DROP_ITEM_SIZE, h: DROP_ITEM_SIZE };
    }

    dropSolidTile(d) {
      const rect = this.dropRect(d);
      const startX = Math.floor(rect.x / TILE) - 1;
      const endX = Math.floor((rect.x + rect.w) / TILE) + 1;
      const startY = Math.floor(rect.y / TILE) - 1;
      const endY = Math.floor((rect.y + rect.h) / TILE) + 1;
      for (let y = startY; y <= endY; y++) {
        for (let x = startX; x <= endX; x++) {
          if (!this.isSolidTile(x, y)) continue;
          if (rectsOverlap(rect, { x: x * TILE, y: y * TILE, w: TILE, h: TILE })) return { x, y };
        }
      }
      return null;
    }

    updateDropPhysics(d, dt) {
      d.vx = Number(d.vx || 0);
      d.vy = Number(d.vy || 0);
      const half = DROP_ITEM_SIZE / 2;
      const oldX = d.x;
      d.x += d.vx * dt;
      if (this.dropSolidTile(d)) {
        d.x = oldX;
        d.vx *= -0.18;
      }
      d.vy = Math.min(DROP_MAX_FALL_SPEED, d.vy + DROP_GRAVITY * dt);
      d.y += d.vy * dt;
      d.grounded = false;
      const hit = this.dropSolidTile(d);
      if (hit) {
        if (d.vy >= 0) {
          d.y = hit.y * TILE - half - 0.1;
          d.grounded = true;
        } else {
          d.y = (hit.y + 1) * TILE + half + 0.1;
        }
        d.vy = 0;
      }
      const drag = d.grounded ? 0.82 : 0.985;
      d.vx *= Math.pow(drag, dt * 60);
      if (Math.abs(d.vx) < 2) d.vx = 0;
      if (d.y > WORLD_H * TILE + 160) d.remove = true;
    }

    canPickupDrop(d) {
      if (!this.settings.autoPickup || !this.player || d.pickupDelay > 0) return false;
      const px = this.player.x + this.player.w / 2;
      const py = this.player.y + this.player.h / 2;
      if (dist(px, py, d.x, d.y) <= DROP_PICKUP_RANGE) return true;
      return rectsOverlap(this.playerFullRect(18), this.dropRect(d));
    }

    dropItem(id, count, x, y, options) {
      if (!ITEMS[id] || count <= 0) return;
      const opts = options || {};
      this.dropped.push({
        id,
        count,
        x,
        y,
        vx: opts.vx !== undefined ? opts.vx : (this.rand() - 0.5) * 100,
        vy: opts.vy !== undefined ? opts.vy : -90 - this.rand() * 70,
        age: 0,
        pickupDelay: opts.pickupDelay !== undefined ? opts.pickupDelay : 0.18,
        grounded: false
      });
      const cap = this.settings.mobilePerformanceMode && this.usingMobileControls() ? 90 : 180;
      if (this.dropped.length > cap) this.dropped.shift();
    }

    addItemToInventory(id, count, silent) {
      if (!ITEMS[id]) return false;
      if (this.inventoryCapacityFor(id) < count) return false;
      let left = count;
      const max = ITEMS[id].maxStack || 64;
      for (let i = 0; i < this.inventory.length; i++) {
        const s = this.inventory[i];
        if (s && s.id === id && s.count < max) {
          const add = Math.min(left, max - s.count);
          s.count += add;
          left -= add;
          if (left <= 0) break;
        }
      }
      for (let i = 0; i < this.inventory.length && left > 0; i++) {
        if (!this.inventory[i]) {
          const add = Math.min(left, max);
          this.inventory[i] = createStack(id, add);
          left -= add;
        }
      }
      if (left > 0) return false;
      const suppressUnlockNotice = silent && (!this.player || this.state !== "playing");
      this.unlockRecipesFromItem(id, suppressUnlockNotice);
      if (!silent) this.addNotification("Picked up " + count + " " + ITEMS[id].name);
      return true;
    }

    addStackToInventory(stack, silent) {
      if (!stack || !ITEMS[stack.id]) return true;
      const data = ITEMS[stack.id];
      const durable = stack.durability !== undefined || data.durabilityMax;
      if (!durable && (data.maxStack || 64) > 1) return this.addItemToInventory(stack.id, stack.count || 1, silent);
      const emptyIndex = this.inventory.findIndex(v => !v);
      if (emptyIndex < 0) return false;
      const next = cloneStack(stack);
      if (data.durabilityMax && next.durability === undefined) {
        next.durability = data.durabilityMax;
        next.maxDurability = data.durabilityMax;
      }
      this.inventory[emptyIndex] = next;
      const suppressUnlockNotice = silent && (!this.player || this.state !== "playing");
      this.unlockRecipesFromItem(next.id, suppressUnlockNotice);
      if (!silent) this.addNotification("Picked up " + ITEMS[next.id].name);
      return true;
    }

    inventoryCapacityFor(id) {
      const max = ITEMS[id] ? ITEMS[id].maxStack || 64 : 64;
      let capacity = 0;
      for (const stack of this.inventory) {
        if (!stack) capacity += max;
        else if (stack.id === id) capacity += Math.max(0, max - stack.count);
      }
      return capacity;
    }

    removeItemFromInventory(id, count) {
      if (countItem(this.inventory, id) < count) return false;
      let left = count;
      for (let i = this.inventory.length - 1; i >= 0 && left > 0; i--) {
        const s = this.inventory[i];
        if (!s || s.id !== id) continue;
        const take = Math.min(left, s.count);
        s.count -= take;
        left -= take;
        if (s.count <= 0) this.inventory[i] = null;
      }
      return true;
    }

    hasItem(id, count) {
      return countItem(this.inventory, id) >= count;
    }

    removeFromSlot(index, count) {
      const s = this.inventory[index];
      if (!s) return;
      s.count -= count;
      if (s.count <= 0) this.inventory[index] = null;
    }

    getSelectedItem() {
      return this.inventory[this.selectedHotbar] || null;
    }

    dropSelected() {
      const s = this.getSelectedItem();
      if (!s) return;
      this.dropItem(s.id, 1, this.player.x + this.player.w / 2, this.player.y + 18, { pickupDelay: 0.85, vx: this.player.facing * 110, vy: -80 });
      this.removeFromSlot(this.selectedHotbar, 1);
      this.playTone(170, 0.04);
    }

    useSelectedItem() {
      const s = this.getSelectedItem();
      if (!s) return;
      const data = ITEMS[s.id];
      const p = this.player;
      if (data.type === "Food") {
        this.eatFood(s.id, this.selectedHotbar);
      } else if (data.type === "Consumable") {
        let consumed = true;
        if (data.heal) {
          p.health = Math.min(p.maxHealth, p.health + data.heal);
          this.hudAnim = Object.assign(this.hudAnim || {}, { health: 0.45 });
        }
        if (data.buff) this.activeBuffs[data.buff] = Math.max(this.activeBuffs[data.buff] || 0, data.duration);
        if (data.summon) consumed = this.summonBoss(data.summon);
        if (consumed) {
          this.removeFromSlot(this.selectedHotbar, 1);
          this.playTone(660, 0.08);
        }
      }
    }

    eatFood(itemID, slotIndex) {
      const data = ITEMS[itemID];
      if (!data || data.type !== "Food") return false;
      const p = this.player;
      const before = p.hunger;
      p.hunger = Math.min(100, p.hunger + data.hungerRestore);
      this.hudAnim = Object.assign(this.hudAnim || {}, { hunger: 0.55 });
      p.hungerWarnings = { hungry: false, starving: false, empty: false };
      p.starvationTimer = 0;
      if (data.regen) this.activeBuffs.regen = Math.max(this.activeBuffs.regen || 0, data.regen);
      if (data.poisonChance && this.rand() < data.poisonChance) {
        p.poison = 14;
        this.addNotification("Raw meat made you sick");
      }
      this.removeFromSlot(slotIndex, 1);
      this.addNotification("Ate " + data.name + " (+" + Math.round(p.hunger - before) + " hunger)");
      this.playTone(540, 0.05);
      return true;
    }

    defaultFurnaceState() {
      return { output: null, active: null, progress: 0, burnUnits: 0 };
    }

    normalizeFurnaceState(saved) {
      const base = this.defaultFurnaceState();
      if (!saved || typeof saved !== "object") return base;
      base.output = saved.output && ITEMS[saved.output.id] ? cloneStack(saved.output) : null;
      base.active = saved.active && RECIPES.some(r => r.id === saved.active.recipeId)
        ? { recipeId: saved.active.recipeId, remaining: Math.max(0, Math.floor(saved.active.remaining || 0)) }
        : null;
      base.progress = clamp(Number(saved.progress) || 0, 0, 1);
      base.burnUnits = Math.max(0, Math.floor(saved.burnUnits || 0));
      if (base.active && base.active.remaining <= 0) base.active = null;
      return base;
    }

    inventoryLayout() {
      const scale = 2.35;
      const slot = Math.round(18 * scale);
      const x = 44;
      const y = 88;
      const px = v => Math.round(x + v * scale);
      const py = v => Math.round(y + v * scale);
      const mainSlots = [];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 9; c++) {
          mainSlots.push({ x: px(7 + c * 18), y: py(83 + r * 18), size: slot, index: 9 + r * 9 + c });
        }
      }
      const hotbarSlots = [];
      for (let c = 0; c < 9; c++) hotbarSlots.push({ x: px(7 + c * 18), y: py(141), size: slot, index: c });
      return {
        panel: { x: 34, y: 74, w: 892, h: 418 },
        mc: { x, y, w: Math.round(176 * scale), h: Math.round(166 * scale), scale, slot },
        inv: { x: px(7), y: py(83), cols: 9, rows: 4, size: slot },
        mainSlots,
        hotbarSlots,
        chest: { x: 56, y: 126, cols: 9, rows: 3, size: 36 },
        armor: { x: px(7), y: py(7), size: slot, gap: Math.round(18 * scale) },
        offhand: { x: px(76), y: py(61), size: slot },
        crafting: { x: px(97), y: py(17), size: slot, gap: Math.round(18 * scale) },
        craftingOutput: { x: px(153), y: py(27), size: slot },
        preview: { x: px(32), y: py(8), w: Math.round(38 * scale), h: Math.round(70 * scale) },
        recipe: { x: 532, y: 96, w: 370, h: 360 }
      };
    }

    recipeGridLayout() {
      return { x: 548, y: 170, cols: 4, rows: 4, size: 42, gap: 8 };
    }

    recipeDetailLayout() {
      return { x: 748, y: 170, w: 140, h: 282 };
    }

    recipeTabLayout() {
      return { x: 548, y: 124, size: 29, gap: 6 };
    }

    recipePageCapacity() {
      const g = this.recipeGridLayout();
      return g.cols * g.rows;
    }

    pointInBox(mx, my, x, y, w, h) {
      return mx >= x && mx <= x + w && my >= y && my <= y + h;
    }

    openInventory(context) {
      this.inventoryOpen = true;
      if (this.shieldBlock) this.shieldBlock.active = false;
      this.stationContext = context || "none";
      if (this.stationContext !== "chest") this.chestOpen = null;
      this.recipeCategory = this.recipeCategory || "all";
      this.recipePage = 0;
      this.ensureSelectedRecipeVisible();
      this.playTone(this.stationContext === "furnace" ? 270 : this.stationContext === "table" ? 460 : 360, 0.04);
    }

    closeInventory() {
      this.inventoryDrag = null;
      this.hoveredInventorySlotRef = null;
      if (this.hand) {
        if (!this.addStackToInventory(this.hand, true)) {
          this.dropItem(this.hand.id, this.hand.count, this.player.x + this.player.w / 2, this.player.y + 18, { pickupDelay: 0.85, vx: this.player.facing * 80, vy: -70 });
        }
      }
      this.inventoryOpen = false;
      this.stationContext = "none";
      this.chestOpen = null;
      this.hand = null;
      this.playTone(240, 0.035);
    }

    openCraftingMode(mode) {
      this.openInventory(mode || "none");
    }

    toggleInventory(context) {
      if (this.inventoryOpen) this.closeInventory();
      else this.openInventory(context || "none");
    }

    OpenInventory(mode) { this.openInventory(mode); }
    CloseInventory() { this.closeInventory(); }
    OpenCraftingMode(mode) { this.openCraftingMode(mode); }
    UpdateRecipeBook() { this.ensureSelectedRecipeVisible(); }
    SelectRecipe(recipeId) { this.selectRecipe(recipeId); }
    CanCraftRecipe(recipeId) { return this.canCraftRecipe(recipeId); }
    CraftRecipe(recipeId, amount) { return this.craftRecipe(recipeId, amount); }
    CraftMaxRecipe(recipeId) { return this.craftMaxRecipe(recipeId); }
    HasIngredients(recipeId, amount) { return this.hasIngredients(recipeId, amount); }
    RemoveIngredients(recipeId, amount) { return this.removeIngredients(recipeId, amount); }
    AddCraftedOutput(itemId, count) { return this.addCraftedOutput(itemId, count); }
    UnlockRecipesFromItem(itemId) { return this.unlockRecipesFromItem(itemId); }
    UpdateCraftingTabs() { this.recipePage = 0; }
    UpdateRecipeDetailsPanel() { this.ensureSelectedRecipeVisible(); }
    UpdateItemTooltip() { return true; }
    UpdateInventoryIcons() { return true; }
    CreativeVisibleItems() { return this.creativeVisibleItems(); }
    CreativeInventoryLayout() { return this.creativeInventoryLayout(); }
    CreativeTakeItem(itemId, single) { return this.creativeTakeItem(itemId, single); }
    IsNearStation(stationType) { return this.isNearStation(stationType); }
    OpenNearestStation() { return this.openNearestStation(); }
    UpdateHUD() { return true; }
    UpdateHeartIcons() { return true; }
    UpdateHungerIcons() { return true; }
    UpdateArmorIcons() { return this.calculateArmorPoints(); }
    UpdateXPBar() { return this.player ? (this.player.playerXP || 0) / Math.max(1, this.player.xpToNextLevel || 1) : 0; }
    UpdateHotbarHUD() { return true; }
    UpdateOffhandSlot() { return this.validateOffhandSlot(); }
    FlashHealthOnDamage() { this.hudAnim = Object.assign(this.hudAnim || {}, { health: 0.5 }); }
    AnimateHungerChange() { this.hudAnim = Object.assign(this.hudAnim || {}, { hunger: 0.5 }); }
    AnimateXPLevelUp() { this.hudAnim = Object.assign(this.hudAnim || {}, { xp: 0.5, level: 0.8 }); }

    stackMax(stackOrId) {
      const id = typeof stackOrId === "string" ? stackOrId : stackOrId && stackOrId.id;
      return ITEMS[id] ? ITEMS[id].maxStack || 64 : 64;
    }

    cleanStack(stack) {
      return stack && ITEMS[stack.id] && stack.count > 0 ? stack : null;
    }

    sameStackType(a, b) {
      return !!(a && b && a.id === b.id);
    }

    slotRefId(ref) {
      if (!ref) return "";
      if (ref.kind === "armor") return "armor:" + ref.slot;
      return ref.kind + ":" + (ref.index !== undefined ? ref.index : ref.slot || "out");
    }

    playerInventorySlotRefs() {
      const refs = [];
      for (let i = 0; i < 36; i++) refs.push({ kind: i < 9 ? "hotbar" : "inventory", index: i });
      return refs;
    }

    hotbarSlotRefs() {
      return Array.from({ length: 9 }, (_, i) => ({ kind: "hotbar", index: i }));
    }

    mainInventorySlotRefs() {
      return Array.from({ length: 27 }, (_, i) => ({ kind: "inventory", index: i + 9 }));
    }

    chestSlotRefs() {
      if (!this.chestOpen) return [];
      return Array.from({ length: 27 }, (_, i) => ({ kind: "chest", index: i }));
    }

    getSlotStack(ref) {
      if (!ref) return null;
      if (ref.kind === "inventory" || ref.kind === "hotbar") return this.inventory[ref.index] || null;
      if (ref.kind === "chest") return this.chests[this.chestOpen] ? this.chests[this.chestOpen][ref.index] || null : null;
      if (ref.kind === "armor") return this.armor[ref.slot] || null;
      if (ref.kind === "offhand") return this.offhand || null;
      if (ref.kind === "craft") return this.craftingGrid[ref.index] || null;
      if (ref.kind === "craftOutput") return this.craftingGridOutput();
      return null;
    }

    setSlotStack(ref, stack) {
      const next = stack ? cloneStack(stack) : null;
      if (!ref) return false;
      if (ref.kind === "inventory" || ref.kind === "hotbar") this.inventory[ref.index] = next;
      else if (ref.kind === "chest" && this.chests[this.chestOpen]) this.chests[this.chestOpen][ref.index] = next;
      else if (ref.kind === "armor") {
        this.armor[ref.slot] = next;
        this.updateStats();
      } else if (ref.kind === "offhand") {
        this.offhand = next;
        this.validateOffhandSlot();
      } else if (ref.kind === "craft") this.craftingGrid[ref.index] = next;
      else return false;
      return true;
    }

    canPlaceInSlot(ref, stack) {
      if (!stack || !ITEMS[stack.id]) return true;
      if (!ref || ref.kind === "craftOutput") return false;
      const data = ITEMS[stack.id];
      if (ref.kind === "armor") return data.type === "Armor" && data.armorSlot === ref.slot;
      if (ref.kind === "offhand") return this.isOffhandItem(stack.id);
      return true;
    }

    addStackToSlotRef(ref, stack) {
      if (!stack || !stack.count) return null;
      if (!this.canPlaceInSlot(ref, stack)) return stack;
      const target = this.getSlotStack(ref);
      const left = cloneStack(stack);
      if (!target) {
        const move = Math.min(left.count, this.stackMax(left));
        this.setSlotStack(ref, Object.assign(cloneStack(left), { count: move }));
        left.count -= move;
        return this.cleanStack(left);
      }
      if (!this.sameStackType(target, left)) return left;
      const max = this.stackMax(target);
      const move = Math.min(left.count, Math.max(0, max - target.count));
      if (move <= 0) return left;
      target.count += move;
      left.count -= move;
      this.setSlotStack(ref, target);
      return this.cleanStack(left);
    }

    moveStackIntoSlotRefs(stack, refs) {
      let left = this.cleanStack(cloneStack(stack));
      if (!left) return null;
      for (const ref of refs) {
        const target = this.getSlotStack(ref);
        if (target && target.id === left.id) left = this.addStackToSlotRef(ref, left);
        if (!left) return null;
      }
      for (const ref of refs) {
        if (!this.getSlotStack(ref)) left = this.addStackToSlotRef(ref, left);
        if (!left) return null;
      }
      return left;
    }

    creativeCategoryAt(mx, my) {
      const layout = this.creativeInventoryLayout();
      if (layout.mode === "chest") return null;
      for (const tab of layout.tabs) if (this.pointInBox(mx, my, tab.x, tab.y, tab.w, tab.h)) return tab.id;
      return null;
    }

    creativeViewModeAt(mx, my) {
      const layout = this.creativeInventoryLayout();
      for (const view of layout.viewButtons) if (this.pointInBox(mx, my, view.x, view.y, view.w, view.h)) return view.id;
      if (layout.closeButton && this.pointInBox(mx, my, layout.closeButton.x, layout.closeButton.y, layout.closeButton.w, layout.closeButton.h)) return "close";
      return null;
    }

    creativeSearchBoxAt(mx, my) {
      const layout = this.creativeInventoryLayout();
      return !!(layout.searchBox && this.pointInBox(mx, my, layout.searchBox.x, layout.searchBox.y, layout.searchBox.w, layout.searchBox.h));
    }

    creativePageButtonAt(mx, my) {
      const layout = this.creativeInventoryLayout();
      if (!layout.creativeGrid) return null;
      const grid = layout.creativeGrid;
      const y = grid.y + grid.rows * grid.size + 10;
      if (this.pointInBox(mx, my, grid.x, y, 70, 24)) return "prev";
      if (this.pointInBox(mx, my, grid.x + grid.cols * grid.size - 70, y, 70, 24)) return "next";
      return null;
    }

    creativeItemIdAt(mx, my) {
      const layout = this.creativeInventoryLayout();
      const grid = layout.creativeGrid;
      if (!grid) return null;
      for (let i = 0; i < grid.cols * grid.rows; i++) {
        const x = grid.x + (i % grid.cols) * grid.size;
        const y = grid.y + Math.floor(i / grid.cols) * grid.size;
        if (this.pointInBox(mx, my, x, y, grid.size - 4, grid.size - 4)) {
          const page = this.creativeVisiblePage(layout);
          return page[i] || null;
        }
      }
      return null;
    }

    creativeInventorySlotRefAt(mx, my) {
      const layout = this.creativeInventoryLayout();
      for (const slot of layout.hotbarSlots || []) {
        if (this.pointInBox(mx, my, slot.x, slot.y, slot.size - 4, slot.size - 4)) return { kind: "hotbar", index: slot.index };
      }
      const p = layout.player;
      if (!p) return null;
      const out = p.craftingOutput;
      if (this.pointInBox(mx, my, out.x, out.y, out.size - 4, out.size - 4)) return { kind: "craftOutput" };
      const craft = p.crafting;
      for (let i = 0; i < 4; i++) {
        const x = craft.x + (i % 2) * craft.gap;
        const y = craft.y + Math.floor(i / 2) * craft.gap;
        if (this.pointInBox(mx, my, x, y, craft.size - 4, craft.size - 4)) return { kind: "craft", index: i };
      }
      const slots = ["helmet", "chest", "legs", "boots"];
      for (let i = 0; i < slots.length; i++) {
        const x = p.armor.x;
        const y = p.armor.y + i * p.armor.gap;
        if (this.pointInBox(mx, my, x, y, p.armor.size - 4, p.armor.size - 4)) return { kind: "armor", slot: slots[i] };
      }
      const off = p.offhand;
      if (this.pointInBox(mx, my, off.x, off.y, off.size - 4, off.size - 4)) return { kind: "offhand" };
      for (const slot of p.mainSlots) {
        if (this.pointInBox(mx, my, slot.x, slot.y, slot.size - 4, slot.size - 4)) return { kind: "inventory", index: slot.index };
      }
      for (const slot of p.hotbarSlots) {
        if (this.pointInBox(mx, my, slot.x, slot.y, slot.size - 4, slot.size - 4)) return { kind: "hotbar", index: slot.index };
      }
      return null;
    }

    inventorySlotRefAt(mx, my) {
      if (this.inventoryOpen && this.isCreative()) return this.creativeInventorySlotRefAt(mx, my);
      const layout = this.inventoryLayout();
      if (this.craftingOutputSlotAt(mx, my)) return { kind: "craftOutput" };
      const craft = this.craftingSlotAt(mx, my);
      if (craft !== null) return { kind: "craft", index: craft };
      const armor = this.armorSlotAt(mx, my);
      if (armor) return { kind: "armor", slot: armor };
      if (this.offhandSlotAt(mx, my)) return { kind: "offhand" };
      const chestSlot = this.chestSlotAt(mx, my);
      if (chestSlot !== null) return { kind: "chest", index: chestSlot };
      for (const slot of layout.hotbarSlots) {
        if (this.pointInBox(mx, my, slot.x, slot.y, slot.size, slot.size)) return { kind: "hotbar", index: slot.index };
      }
      for (const slot of layout.mainSlots) {
        if (this.pointInBox(mx, my, slot.x, slot.y, slot.size, slot.size)) return { kind: "inventory", index: slot.index };
      }
      return null;
    }

    updateInventoryHoverSlot() {
      this.hoveredInventorySlotRef = this.inventorySlotRefAt(this.mouse.x, this.mouse.y);
      return this.hoveredInventorySlotRef;
    }

    beginInventoryPointer(ref, button) {
      if (!ref) return false;
      const id = this.slotRefId(ref);
      const mode = this.isShiftDown() && button === 0 ? "shiftMove" : button === 2 ? "rightPaint" : "leftSpread";
      this.inventoryDrag = {
        mode,
        button,
        startRef: ref,
        startId: id,
        startX: this.mouse.x,
        startY: this.mouse.y,
        moved: false,
        visited: Object.create(null),
        targets: [],
        handAtStart: cloneStack(this.hand),
        collectId: !this.hand && this.getSlotStack(ref) ? this.getSlotStack(ref).id : null
      };
      if (mode === "shiftMove") {
        this.addInventoryDragTarget(ref);
        this.quickMoveSlot(ref);
        return true;
      }
      if (mode === "rightPaint") {
        if (!this.hand && this.getSlotStack(ref)) {
          this.inventoryRightClick(ref);
          this.inventoryDrag.visited[id] = true;
        } else if (this.hand) {
          this.addInventoryDragTarget(ref);
          this.placeOneFromHand(ref);
        }
        return true;
      }
      this.addInventoryDragTarget(ref);
      return true;
    }

    addInventoryDragTarget(ref) {
      if (!this.inventoryDrag || !ref || ref.kind === "craftOutput") return false;
      const id = this.slotRefId(ref);
      if (this.inventoryDrag.visited[id]) return false;
      this.inventoryDrag.visited[id] = true;
      this.inventoryDrag.targets.push(ref);
      return true;
    }

    updateInventoryDrag() {
      if (!this.inventoryDrag) return;
      const ref = this.updateInventoryHoverSlot();
      if (!ref) return;
      const drag = this.inventoryDrag;
      const dx = Math.abs(this.mouse.x - drag.startX);
      const dy = Math.abs(this.mouse.y - drag.startY);
      if (dx > 4 || dy > 4 || this.slotRefId(ref) !== drag.startId) drag.moved = true;
      if (drag.mode === "shiftMove") {
        if (this.addInventoryDragTarget(ref)) this.quickMoveSlot(ref);
      } else if (drag.mode === "rightPaint") {
        if (this.addInventoryDragTarget(ref) && this.hand) this.placeOneFromHand(ref);
      } else if (drag.mode === "leftSpread") {
        if (this.hand) {
          if (this.isSpreadTarget(ref, this.hand)) this.addInventoryDragTarget(ref);
        } else if (drag.collectId) {
          const st = this.getSlotStack(ref);
          if (st && st.id === drag.collectId) this.addInventoryDragTarget(ref);
        }
      }
    }

    finishInventoryDrag(event) {
      if (!this.inventoryDrag) return false;
      const drag = this.inventoryDrag;
      this.inventoryDrag = null;
      const dx = Math.abs((event ? this.mouse.x : drag.startX) - drag.startX);
      const dy = Math.abs((event ? this.mouse.y : drag.startY) - drag.startY);
      const reallyDragged = drag.moved || dx > 4 || dy > 4 || drag.targets.length > 1;
      if (drag.mode === "leftSpread") {
        if (!reallyDragged) this.inventoryLeftClick(drag.startRef);
        else if (drag.handAtStart) this.spreadHandAcrossTargets(drag.targets);
        else this.collectMatchingDragTargets(drag.targets, drag.collectId);
      }
      this.normalizeInventoryState();
      this.playTone(460, 0.018);
      return true;
    }

    normalizeInventoryState() {
      const fix = stack => {
        if (!stack || !ITEMS[stack.id] || stack.count <= 0) return null;
        stack.count = Math.min(Math.floor(stack.count), this.stackMax(stack));
        if (ITEMS[stack.id].durabilityMax && stack.durability === undefined) {
          stack.durability = ITEMS[stack.id].durabilityMax;
          stack.maxDurability = ITEMS[stack.id].durabilityMax;
        }
        return stack;
      };
      this.inventory = this.inventory.map(fix);
      this.craftingGrid = (this.craftingGrid || []).slice(0, 4).map(fix);
      while (this.craftingGrid.length < 4) this.craftingGrid.push(null);
      for (const slot of ["helmet", "chest", "legs", "boots"]) this.armor[slot] = fix(this.armor[slot]);
      this.offhand = fix(this.offhand);
      if (this.hand) this.hand = fix(this.hand);
      this.validateOffhandSlot();
      this.updateStats();
    }

    inventoryLeftClick(ref) {
      if (!ref) return false;
      if (ref.kind === "craftOutput") return this.takeCraftingOutput(false);
      const slotStack = this.getSlotStack(ref);
      if (!this.hand && slotStack) {
        this.hand = cloneStack(slotStack);
        this.setSlotStack(ref, null);
      } else if (this.hand && !slotStack) {
        if (this.canPlaceInSlot(ref, this.hand)) {
          this.setSlotStack(ref, this.hand);
          this.hand = null;
        } else {
          this.flashInvalidInventorySlot(ref);
          return false;
        }
      } else if (this.hand && slotStack) {
        if (this.sameStackType(this.hand, slotStack) && slotStack.count < this.stackMax(slotStack)) {
          const move = Math.min(this.hand.count, this.stackMax(slotStack) - slotStack.count);
          slotStack.count += move;
          this.hand.count -= move;
          this.setSlotStack(ref, slotStack);
          this.hand = this.cleanStack(this.hand);
        } else if (this.canPlaceInSlot(ref, this.hand) && this.canPlaceInSlot(ref, slotStack)) {
          this.setSlotStack(ref, this.hand);
          this.hand = cloneStack(slotStack);
        } else {
          this.flashInvalidInventorySlot(ref);
          return false;
        }
      }
      this.normalizeInventoryState();
      return true;
    }

    inventoryRightClick(ref) {
      if (!ref) return false;
      if (ref.kind === "craftOutput") return this.takeCraftingOutput(false);
      const slotStack = this.getSlotStack(ref);
      if (!this.hand && slotStack) {
        const take = Math.ceil(slotStack.count / 2);
        this.hand = cloneStack(slotStack);
        this.hand.count = take;
        slotStack.count -= take;
        this.setSlotStack(ref, this.cleanStack(slotStack));
      } else if (this.hand) {
        return this.placeOneFromHand(ref);
      }
      this.normalizeInventoryState();
      return true;
    }

    placeOneFromHand(ref) {
      if (!this.hand || this.hand.count <= 0) return false;
      if (!this.canPlaceInSlot(ref, this.hand)) {
        this.flashInvalidInventorySlot(ref);
        return false;
      }
      const slotStack = this.getSlotStack(ref);
      if (!slotStack) {
        this.setSlotStack(ref, Object.assign(cloneStack(this.hand), { count: 1 }));
        this.hand.count -= 1;
        this.hand = this.cleanStack(this.hand);
        return true;
      }
      if (slotStack.id === this.hand.id && slotStack.count < this.stackMax(slotStack)) {
        slotStack.count += 1;
        this.hand.count -= 1;
        this.setSlotStack(ref, slotStack);
        this.hand = this.cleanStack(this.hand);
        return true;
      }
      return false;
    }

    isSpreadTarget(ref, stack) {
      if (!stack || !this.canPlaceInSlot(ref, stack)) return false;
      const slotStack = this.getSlotStack(ref);
      return !slotStack || (slotStack.id === stack.id && slotStack.count < this.stackMax(slotStack));
    }

    spreadHandAcrossTargets(targets) {
      if (!this.hand || !targets || !targets.length) return false;
      const id = this.hand.id;
      let refs = targets.filter(ref => this.isSpreadTarget(ref, this.hand));
      let changed = false;
      let guard = 0;
      while (this.hand && this.hand.count > 0 && refs.length && guard++ < 4096) {
        let moved = 0;
        for (const ref of refs) {
          if (!this.hand) break;
          if (this.placeOneFromHand(ref)) {
            moved++;
            changed = true;
          }
        }
        refs = refs.filter(ref => this.isSpreadTarget(ref, { id, count: 1 }));
        if (!moved) break;
      }
      return changed;
    }

    collectMatchingDragTargets(targets, itemId) {
      if (this.hand || !itemId) return false;
      const held = createStack(itemId, 0);
      const max = this.stackMax(itemId);
      let changed = false;
      for (const ref of targets) {
        const stack = this.getSlotStack(ref);
        if (!stack || stack.id !== itemId || held.count >= max) continue;
        const take = Math.min(stack.count, max - held.count);
        held.count += take;
        stack.count -= take;
        this.setSlotStack(ref, this.cleanStack(stack));
        changed = true;
      }
      if (changed) this.hand = held;
      return changed;
    }

    quickMoveSlot(ref) {
      if (!ref) return false;
      if (ref.kind === "craftOutput") return this.takeCraftingOutput(true);
      const stack = this.getSlotStack(ref);
      if (!stack) return false;
      if ((ref.kind === "inventory" || ref.kind === "hotbar") && !this.chestOpen && this.shiftClickEquipArmorOrShield(ref.index)) {
        this.normalizeInventoryState();
        return true;
      }
      let targets = [];
      if (ref.kind === "chest") targets = this.playerInventorySlotRefs();
      else if ((ref.kind === "inventory" || ref.kind === "hotbar") && this.chestOpen) targets = this.chestSlotRefs();
      else if (ref.kind === "hotbar") targets = this.mainInventorySlotRefs();
      else if (ref.kind === "inventory") targets = this.hotbarSlotRefs().concat(this.mainInventorySlotRefs().filter(v => v.index !== ref.index));
      else targets = this.playerInventorySlotRefs();
      this.setSlotStack(ref, null);
      const remaining = this.moveStackIntoSlotRefs(stack, targets);
      if (remaining) this.setSlotStack(ref, remaining);
      this.normalizeInventoryState();
      return true;
    }

    swapHoveredSlotWithHotbar(index) {
      const ref = this.hoveredInventorySlotRef || this.inventorySlotRefAt(this.mouse.x, this.mouse.y);
      const hot = { kind: "hotbar", index: clamp(index, 0, 8) };
      if (!this.inventoryOpen || !ref || ref.kind === "craftOutput") {
        this.selectedHotbar = clamp(index, 0, 8);
        this.playTone(520, 0.03);
        return true;
      }
      if (this.slotRefId(ref) === this.slotRefId(hot)) {
        this.selectedHotbar = clamp(index, 0, 8);
        return true;
      }
      const a = this.getSlotStack(ref);
      const b = this.getSlotStack(hot);
      if ((!b || this.canPlaceInSlot(ref, b)) && (!a || this.canPlaceInSlot(hot, a))) {
        this.setSlotStack(ref, b);
        this.setSlotStack(hot, a);
        this.playTone(520, 0.025);
        return true;
      }
      this.flashInvalidInventorySlot(ref);
      return false;
    }

    flashInvalidInventorySlot(ref) {
      this.invalidInventorySlot = { id: this.slotRefId(ref), time: 0.18 };
      this.playTone(110, 0.035);
    }

    handleCreativeSearchKey(key, event) {
      if (!this.inventoryOpen || !this.isCreative() || !this.creativeSearchActive) return false;
      if (event && (event.ctrlKey || event.metaKey || event.altKey)) return false;
      if (key === "backspace") {
        this.creativeSearch = String(this.creativeSearch || "").slice(0, -1);
        this.creativeCategory = "search";
        this.creativePage = 0;
        if (event) event.preventDefault();
        this.playTone(360, 0.015);
        return true;
      }
      if (key === "delete") {
        this.creativeSearch = "";
        this.creativeCategory = "search";
        this.creativePage = 0;
        if (event) event.preventDefault();
        this.playTone(320, 0.015);
        return true;
      }
      if (key === "enter") {
        this.creativeSearchActive = false;
        if (event) event.preventDefault();
        this.playTone(520, 0.02);
        return true;
      }
      const raw = event && event.key ? event.key : key;
      if (raw && raw.length === 1 && /^[\w \-']$/.test(raw)) {
        this.creativeSearch = (String(this.creativeSearch || "") + raw).slice(0, 28);
        this.creativeCategory = "search";
        this.creativePage = 0;
        if (event) event.preventDefault();
        this.playTone(420, 0.012);
        return true;
      }
      return false;
    }

    creativeTakeItem(itemId, single) {
      if (!this.isCreative() || !ITEMS[itemId]) return false;
      const count = single ? 1 : this.stackMax(itemId);
      const stack = createStack(itemId, Math.max(1, count));
      if (this.isShiftDown()) {
        const ok = this.addItemToInventory(itemId, stack.count, true);
        this.playTone(ok ? 640 : 110, ok ? 0.025 : 0.045);
        if (!ok) this.addNotification("Inventory full");
        return ok;
      }
      this.hand = stack;
      this.unlockRecipesFromItem(itemId, true);
      this.playTone(single ? 520 : 620, 0.025);
      return true;
    }

    updateCreativeInventoryHover() {
      if (!this.inventoryOpen || !this.isCreative()) {
        this.lastCreativeHover = "";
        return;
      }
      const mx = this.mouse.x;
      const my = this.mouse.y;
      let target = "";
      const view = this.creativeViewModeAt(mx, my);
      if (view) target = "view:" + view;
      else {
        const tab = this.creativeCategoryAt(mx, my);
        if (tab) target = "tab:" + tab;
        else if (this.creativeSearchBoxAt(mx, my)) target = "search";
        else {
          const page = this.creativePageButtonAt(mx, my);
          if (page) target = "page:" + page;
          else {
            const item = this.creativeItemIdAt(mx, my);
            if (item) target = "item:" + item;
            else {
              const ref = this.creativeInventorySlotRefAt(mx, my);
              if (ref) target = "slot:" + this.slotRefId(ref);
            }
          }
        }
      }
      if (target && target !== this.lastCreativeHover) this.playTone(610, 0.012);
      this.lastCreativeHover = target;
    }

    updateCreativeInventoryInput() {
      this.updateInventoryHoverSlot();
      if (this.invalidInventorySlot) {
        this.invalidInventorySlot.time -= 0.016;
        if (this.invalidInventorySlot.time <= 0) this.invalidInventorySlot = null;
      }
      this.updateInventoryDrag();
      this.updateCreativeInventoryHover();
      if (!this.mouse.clicked && !this.mouse.rightClicked) return;
      const mx = this.mouse.x;
      const my = this.mouse.y;
      const modeAction = this.creativeViewModeAt(mx, my);
      if (this.mouse.clicked && modeAction) {
        if (modeAction === "close") this.closeInventory();
        else {
          this.creativeViewMode = this.normalizeCreativeViewMode(modeAction);
          this.creativePage = 0;
          this.creativeSearchActive = false;
          this.playTone(560, 0.03);
        }
        return;
      }
      const tab = this.mouse.clicked ? this.creativeCategoryAt(mx, my) : null;
      if (tab) {
        this.creativeCategory = this.normalizeCreativeCategory(tab);
        this.creativeSearchActive = tab === "search";
        this.creativePage = 0;
        this.playTone(560, 0.025);
        return;
      }
      if (this.mouse.clicked && this.creativeSearchBoxAt(mx, my)) {
        this.creativeCategory = "search";
        this.creativeSearchActive = true;
        this.creativePage = 0;
        this.playTone(500, 0.018);
        return;
      }
      const pageAction = this.mouse.clicked ? this.creativePageButtonAt(mx, my) : null;
      if (pageAction) {
        const maxPage = this.maxCreativePage(this.creativeInventoryLayout());
        this.creativePage = clamp(this.creativePage + (pageAction === "next" ? 1 : -1), 0, maxPage);
        this.playTone(520, 0.025);
        return;
      }
      const itemId = this.creativeItemIdAt(mx, my);
      if (itemId) {
        this.creativeTakeItem(itemId, this.mouse.rightClicked);
        return;
      }
      const slotRef = this.creativeInventorySlotRefAt(mx, my);
      if (slotRef) {
        this.beginInventoryPointer(slotRef, this.mouse.rightClicked ? 2 : 0);
        return;
      }
      if (this.mouse.clicked) this.creativeSearchActive = false;
    }

    updateInventoryInput() {
      if (this.isCreative()) {
        this.updateCreativeInventoryInput();
        return;
      }
      this.updateInventoryHoverSlot();
      if (this.invalidInventorySlot) {
        this.invalidInventorySlot.time -= 0.016;
        if (this.invalidInventorySlot.time <= 0) this.invalidInventorySlot = null;
      }
      this.updateInventoryDrag();
      if (!this.mouse.clicked && !this.mouse.rightClicked) return;
      const mx = this.mouse.x;
      const my = this.mouse.y;
      const slotRef = this.inventorySlotRefAt(mx, my);
      if (slotRef) {
        this.beginInventoryPointer(slotRef, this.mouse.rightClicked ? 2 : 0);
        return;
      }
      if (this.mouse.clicked) {
        const tab = this.recipeTabAt(mx, my);
        if (tab) {
          this.recipeCategory = tab;
          this.recipePage = 0;
          this.ensureSelectedRecipeVisible();
          this.playTone(560, 0.025);
          return;
        }
        if (this.craftableToggleAt(mx, my)) {
          this.showCraftableOnly = !this.showCraftableOnly;
          this.recipePage = 0;
          this.ensureSelectedRecipeVisible();
          this.playTone(520, 0.025);
          return;
        }
        const pageAction = this.recipePageButtonAt(mx, my);
        if (pageAction) {
          const maxPage = this.maxRecipePage();
          this.recipePage = clamp(this.recipePage + (pageAction === "next" ? 1 : -1), 0, maxPage);
          this.playTone(520, 0.025);
          return;
        }
        if (this.stationContext === "furnace" && this.furnaceOutputSlotAt(mx, my)) {
          this.collectFurnaceOutput();
          return;
        }
        const action = this.craftButtonAt(mx, my);
        if (action) {
          if (action === "max") this.craftMaxRecipe(this.selectedRecipeId);
          else this.craftRecipe(this.selectedRecipeId, 1);
          return;
        }
        const recipeId = this.recipeAt(mx, my);
        if (recipeId) {
          this.selectRecipe(recipeId);
          return;
        }
      }
      const slot = this.inventorySlotAt(mx, my);
      if (slot) {
        this.handleSlotClick(slot);
        return;
      }
      const armorSlot = this.armorSlotAt(mx, my);
      if (armorSlot) {
        this.handleArmorClick(armorSlot);
        return;
      }
      if (this.offhandSlotAt(mx, my)) {
        this.handleOffhandClick();
        return;
      }
      const chestSlot = this.chestSlotAt(mx, my);
      if (chestSlot !== null) {
        this.handleChestClick(chestSlot);
      }
    }

    updateCraftingHover() {
      if (this.isCreative()) return;
      if (!this.inventoryOpen) {
        this.lastCraftingHover = "";
        return;
      }
      const mx = this.mouse.x;
      const my = this.mouse.y;
      let target = "";
      const tab = this.recipeTabAt(mx, my);
      if (tab) target = "tab:" + tab;
      else {
        const action = this.craftButtonAt(mx, my);
        if (action) target = "craft:" + action;
        else {
          const pageAction = this.recipePageButtonAt(mx, my);
          if (pageAction) target = "page:" + pageAction;
          else {
            const recipe = this.recipeAt(mx, my);
            if (recipe) target = "recipe:" + recipe;
            else if (this.inventorySlotAt(mx, my)) target = "slot:inventory";
            else if (this.armorSlotAt(mx, my)) target = "slot:armor";
            else if (this.offhandSlotAt(mx, my)) target = "slot:offhand";
          }
        }
      }
      if (target && target !== this.lastCraftingHover) {
        this.playTone(610, 0.012);
      }
      this.lastCraftingHover = target;
    }

    inventorySlotAt(mx, my) {
      const ref = this.inventorySlotRefAt(mx, my);
      if (ref && (ref.kind === "inventory" || ref.kind === "hotbar")) return { type: "inventory", index: ref.index };
      return null;
    }

    armorSlotAt(mx, my) {
      const layout = this.inventoryLayout().armor;
      const slots = ["helmet", "chest", "legs", "boots"];
      for (let i = 0; i < slots.length; i++) {
        const y = layout.y + i * layout.gap;
        if (this.pointInBox(mx, my, layout.x, y, layout.size, layout.size)) return slots[i];
      }
      return null;
    }

    offhandSlotAt(mx, my) {
      const slot = this.inventoryLayout().offhand;
      return this.pointInBox(mx, my, slot.x, slot.y, slot.size, slot.size);
    }

    craftingSlotAt(mx, my) {
      const layout = this.inventoryLayout().crafting;
      for (let i = 0; i < 4; i++) {
        const x = layout.x + (i % 2) * layout.gap;
        const y = layout.y + Math.floor(i / 2) * layout.gap;
        if (this.pointInBox(mx, my, x, y, layout.size, layout.size)) return i;
      }
      return null;
    }

    craftingOutputSlotAt(mx, my) {
      const slot = this.inventoryLayout().craftingOutput;
      return this.pointInBox(mx, my, slot.x, slot.y, slot.size, slot.size);
    }

    chestSlotAt(mx, my) {
      if (!this.chestOpen) return null;
      const chest = this.inventoryLayout().chest;
      for (let i = 0; i < chest.cols * chest.rows; i++) {
        const col = i % chest.cols;
        const row = Math.floor(i / chest.cols);
        const x = chest.x + col * chest.size;
        const y = chest.y + row * chest.size;
        if (this.pointInBox(mx, my, x, y, chest.size - 4, chest.size - 4)) return i;
      }
      return null;
    }

    recipeTabAt(mx, my) {
      const tabLayout = this.recipeTabLayout();
      for (let i = 0; i < RECIPE_CATEGORIES.length; i++) {
        const x = tabLayout.x + i * (tabLayout.size + tabLayout.gap);
        if (this.pointInBox(mx, my, x, tabLayout.y, tabLayout.size, tabLayout.size)) return RECIPE_CATEGORIES[i].id;
      }
      return null;
    }

    craftableToggleAt(mx, my) {
      return this.pointInBox(mx, my, 804, 100, 86, 20);
    }

    recipePageButtonAt(mx, my) {
      if (this.pointInBox(mx, my, 550, 424, 52, 22)) return "prev";
      if (this.pointInBox(mx, my, 674, 424, 52, 22)) return "next";
      return null;
    }

    recipeAt(mx, my) {
      const list = this.visibleRecipePage();
      const grid = this.recipeGridLayout();
      for (let i = 0; i < list.length; i++) {
        const x = grid.x + (i % grid.cols) * (grid.size + grid.gap);
        const y = grid.y + Math.floor(i / grid.cols) * (grid.size + grid.gap);
        if (this.pointInBox(mx, my, x, y, grid.size, grid.size)) return list[i].id;
      }
      return null;
    }

    hotbarSlotAt(mx, my) {
      const layout = this.hotbarLayout();
      const size = layout.size;
      const startX = layout.x;
      const y = layout.y;
      for (let i = 0; i < 9; i++) {
        const x = startX + i * size;
        if (mx >= x && mx <= x + size - 4 && my >= y && my <= y + size - 4) return i;
      }
      return -1;
    }

    hotbarLayout() {
      const scale = clamp(this.hudScale() * (this.usingMobileControls() ? (Number(this.settings.mobileHotbarScale) || 1) : 1), 0.75, 1.45);
      const size = Math.round(44 * scale);
      const y = H - Math.round(56 * scale);
      return { x: Math.round(W / 2 - size * 4.5), y, size, scale };
    }

    hudScale() {
      return clamp(Number(this.settings && this.settings.hudScale) || 1, 0.75, 1.35);
    }

    healthHeartRows() {
      const maxHealth = this.player ? this.player.maxHealth || 100 : 100;
      return Math.max(1, Math.ceil(Math.max(10, Math.ceil(maxHealth / 10)) / 10));
    }

    stackAtPoint(mx, my) {
      if (this.inventoryOpen) {
        const ref = this.inventorySlotRefAt(mx, my);
        if (ref) return this.getSlotStack(ref);
        const chestSlot = this.chestSlotAt(mx, my);
        if (chestSlot !== null) return this.chests[this.chestOpen][chestSlot];
        const armorSlot = this.armorSlotAt(mx, my);
        if (armorSlot) return this.armor[armorSlot];
        if (this.offhandSlotAt(mx, my)) return this.offhand;
        const invSlot = this.inventorySlotAt(mx, my);
        if (invSlot) return this.inventory[invSlot.index];
      }
      const hotbarSlot = this.hotbarSlotAt(mx, my);
      return hotbarSlot >= 0 ? this.inventory[hotbarSlot] : null;
    }

    handleSlotClick(slot) {
      const i = slot.index;
      if (!this.hand && this.isShiftDown() && this.inventory[i] && this.shiftClickEquipArmorOrShield(i)) {
        this.playTone(560, 0.035);
        return;
      }
      if (!this.hand) {
        this.hand = cloneStack(this.inventory[i]);
        this.inventory[i] = null;
      } else if (!this.inventory[i]) {
        this.inventory[i] = this.hand;
        this.hand = null;
      } else if (this.inventory[i].id === this.hand.id && this.inventory[i].count < ITEMS[this.hand.id].maxStack) {
        const max = ITEMS[this.hand.id].maxStack;
        const add = Math.min(this.hand.count, max - this.inventory[i].count);
        this.inventory[i].count += add;
        this.hand.count -= add;
        if (this.hand.count <= 0) this.hand = null;
      } else {
        const tmp = this.inventory[i];
        this.inventory[i] = this.hand;
        this.hand = tmp;
      }
      this.playTone(460, 0.025);
    }

    isShiftDown() {
      return !!(this.keys.shift || this.keys.shiftleft || this.keys.shiftright);
    }

    shiftClickEquipArmorOrShield(index) {
      const stack = this.inventory[index];
      if (!stack || !ITEMS[stack.id]) return false;
      const data = ITEMS[stack.id];
      if (data.type === "Armor" && data.armorSlot) {
        const slot = data.armorSlot;
        const old = this.armor[slot];
        this.armor[slot] = stack;
        this.inventory[index] = old || null;
        this.updateStats();
        return true;
      }
      if (data.type === "Shield") {
        const old = this.offhand;
        this.offhand = stack;
        this.inventory[index] = old || null;
        this.validateOffhandSlot();
        return true;
      }
      return false;
    }

    handleArmorClick(slot) {
      if (!this.hand) {
        this.hand = this.armor[slot];
        this.armor[slot] = null;
      } else {
        const data = ITEMS[this.hand.id];
        if (data && data.type === "Armor" && data.armorSlot === slot) {
          const tmp = this.armor[slot];
          this.armor[slot] = this.hand;
          this.hand = tmp;
        }
      }
      this.updateStats();
      this.playTone(500, 0.025);
    }

    handleOffhandClick() {
      if (!this.hand) {
        this.hand = cloneStack(this.offhand);
        this.offhand = null;
      } else if (this.isOffhandItem(this.hand.id)) {
        const tmp = this.offhand;
        this.offhand = this.hand;
        this.hand = tmp;
        this.validateOffhandSlot();
      } else {
        this.addNotification("Offhand accepts shields, torches, food, and consumables");
        this.playTone(110, 0.04);
        return;
      }
      this.playTone(520, 0.025);
    }

    validateOffhandSlot() {
      if (!this.offhand) return true;
      if (this.isOffhandItem(this.offhand.id)) {
        const data = ITEMS[this.offhand.id];
        if (data && data.durabilityMax && this.offhand.durability === undefined) {
          this.offhand.durability = data.durabilityMax;
          this.offhand.maxDurability = data.durabilityMax;
        }
        return true;
      }
      const item = this.offhand;
      this.offhand = null;
      if (!this.addStackToInventory(item, true)) {
        this.dropItem(item.id, item.count || 1, this.player.x + this.player.w / 2, this.player.y + 18, { pickupDelay: 0.85, vx: this.player.facing * 80, vy: -70 });
      }
      return false;
    }

    UpdateArmorSlotsUI() { return true; }
    UpdateOffhandSlotUI() { return this.validateOffhandSlot(); }
    ShiftClickEquipArmorOrShield(index) { return this.shiftClickEquipArmorOrShield(index); }
    ValidateOffhandSlot() { return this.validateOffhandSlot(); }

    handleChestClick(index) {
      const chest = this.chests[this.chestOpen];
      if (!this.hand) {
        this.hand = cloneStack(chest[index]);
        chest[index] = null;
      } else if (!chest[index]) {
        chest[index] = this.hand;
        this.hand = null;
      } else if (chest[index].id === this.hand.id && chest[index].count < ITEMS[this.hand.id].maxStack) {
        const max = ITEMS[this.hand.id].maxStack;
        const add = Math.min(this.hand.count, max - chest[index].count);
        chest[index].count += add;
        this.hand.count -= add;
        if (this.hand.count <= 0) this.hand = null;
      } else {
        const tmp = chest[index];
        chest[index] = this.hand;
        this.hand = tmp;
      }
      this.playTone(430, 0.025);
    }

    craftGridCounts() {
      const counts = Object.create(null);
      for (const stack of this.craftingGrid || []) {
        if (!stack || !ITEMS[stack.id]) continue;
        counts[stack.id] = (counts[stack.id] || 0) + stack.count;
      }
      return counts;
    }

    craftGridHasOnlyIngredients(recipe) {
      const allowed = new Set((recipe.ingredients || []).map(v => v[0]));
      for (const stack of this.craftingGrid || []) {
        if (stack && !allowed.has(stack.id)) return false;
      }
      return true;
    }

    craftingGridRecipe() {
      const counts = this.craftGridCounts();
      const hasAny = Object.keys(counts).length > 0;
      if (!hasAny) return null;
      const candidates = RECIPES.filter(r => r.station === "none" && this.isRecipeDiscovered(r));
      for (const r of candidates) {
        if (!this.craftGridHasOnlyIngredients(r)) continue;
        let ok = true;
        for (const ing of r.ingredients) {
          if ((counts[ing[0]] || 0) < ing[1]) {
            ok = false;
            break;
          }
        }
        if (ok) return r;
      }
      return null;
    }

    craftingGridOutput() {
      const r = this.craftingGridRecipe();
      return r ? createStack(r.output[0], r.output[1]) : null;
    }

    maxCraftableFromGrid(recipe) {
      if (!recipe) return 0;
      const counts = this.craftGridCounts();
      let max = Infinity;
      for (const ing of recipe.ingredients) max = Math.min(max, Math.floor((counts[ing[0]] || 0) / ing[1]));
      return Number.isFinite(max) ? Math.max(0, max) : 0;
    }

    consumeCraftingGridIngredients(recipe, amount) {
      if (!recipe || amount <= 0) return false;
      const need = Object.create(null);
      for (const ing of recipe.ingredients) need[ing[0]] = (need[ing[0]] || 0) + ing[1] * amount;
      for (let i = 0; i < this.craftingGrid.length; i++) {
        const stack = this.craftingGrid[i];
        if (!stack || !need[stack.id]) continue;
        const take = Math.min(stack.count, need[stack.id]);
        stack.count -= take;
        need[stack.id] -= take;
        this.craftingGrid[i] = this.cleanStack(stack);
      }
      return Object.values(need).every(v => v <= 0);
    }

    canHandReceiveCraftOutput(stack) {
      if (!stack) return false;
      if (!this.hand) return true;
      return this.hand.id === stack.id && this.hand.count + stack.count <= this.stackMax(stack);
    }

    takeCraftingOutput(shift) {
      const recipe = this.craftingGridRecipe();
      const output = this.craftingGridOutput();
      if (!recipe || !output) return false;
      if (shift) {
        let crafted = 0;
        let safety = 0;
        while (safety++ < 128 && this.maxCraftableFromGrid(recipe) > 0) {
          const snapshot = this.craftingGrid.map(cloneStack);
          const inventorySnapshot = this.inventory.map(cloneStack);
          const remaining = this.moveStackIntoSlotRefs(output, this.playerInventorySlotRefs());
          if (remaining) {
            this.craftingGrid = snapshot;
            this.inventory = inventorySnapshot;
            break;
          }
          if (!this.consumeCraftingGridIngredients(recipe, 1)) {
            this.craftingGrid = snapshot;
            this.inventory = inventorySnapshot;
            break;
          }
          crafted++;
        }
        if (crafted > 0) {
          this.recordCraftedOutputs(recipe, crafted);
          this.addNotification("Crafted " + crafted + "x " + ITEMS[recipe.output[0]].name);
          this.playTone(720, 0.055);
          return true;
        }
        this.addNotification("Inventory full");
        this.playTone(100, 0.04);
        return false;
      }
      if (!this.canHandReceiveCraftOutput(output)) {
        this.addNotification("Cursor stack is full");
        this.playTone(100, 0.04);
        return false;
      }
      if (!this.consumeCraftingGridIngredients(recipe, 1)) return false;
      if (!this.hand) this.hand = output;
      else this.hand.count += output.count;
      this.recordCraftedOutputs(recipe, 1);
      this.playTone(720, 0.055);
      return true;
    }

    selectedRecipe() {
      return RECIPES.find(v => v.id === this.selectedRecipeId) || null;
    }

    selectRecipe(recipeId) {
      if (!RECIPES.some(v => v.id === recipeId)) return false;
      this.selectedRecipeId = recipeId;
      this.recipeFlash = 0.22;
      this.playTone(660, 0.025);
      return true;
    }

    ensureSelectedRecipeVisible() {
      const visible = this.visibleRecipes();
      if (!visible.length) {
        this.selectedRecipeId = null;
        return;
      }
      if (!this.selectedRecipeId || !visible.some(r => r.id === this.selectedRecipeId)) {
        this.selectedRecipeId = visible[0].id;
      }
      this.recipePage = clamp(this.recipePage || 0, 0, this.maxRecipePage(visible));
    }

    maxRecipePage(list) {
      const recipes = list || this.visibleRecipes();
      return Math.max(0, Math.ceil(recipes.length / this.recipePageCapacity()) - 1);
    }

    visibleRecipePage() {
      const list = this.visibleRecipes();
      const maxPage = this.maxRecipePage(list);
      this.recipePage = clamp(this.recipePage || 0, 0, maxPage);
      const start = this.recipePage * this.recipePageCapacity();
      return list.slice(start, start + this.recipePageCapacity());
    }

    discoveredRecipeCount() {
      return RECIPES.filter(r => this.isRecipeDiscovered(r)).length;
    }

    unlockRecipesFromItem(itemId, silent) {
      if (!ITEMS[itemId]) return false;
      this.knownMaterials = this.knownMaterials || {};
      const before = new Set(RECIPES.filter(r => this.isRecipeDiscovered(r)).map(r => r.id));
      const wasKnown = !!this.knownMaterials[itemId];
      this.knownMaterials[itemId] = true;
      const unlocked = RECIPES.filter(r => !before.has(r.id) && this.isRecipeDiscovered(r));
      if (!wasKnown && unlocked.length > 0 && !silent) {
        const first = unlocked[0].output && ITEMS[unlocked[0].output[0]] ? ITEMS[unlocked[0].output[0]].name : unlocked[0].name;
        const extra = unlocked.length > 1 ? " +" + (unlocked.length - 1) : "";
        this.addNotification("New recipe unlocked: " + first + extra);
        this.damageNumbers.push({
          x: this.player ? this.player.x + this.player.w / 2 : 40,
          y: this.player ? this.player.y - 20 : 80,
          text: "Recipe unlocked!",
          color: "#ffd86b",
          vy: -24,
          life: 1.1
        });
        this.playTone(840, 0.055);
      }
      return true;
    }

    ensureRecipeDiscoveryFromInventory() {
      this.knownMaterials = this.knownMaterials || {};
      for (const stack of this.inventory || []) {
        if (stack && ITEMS[stack.id]) this.knownMaterials[stack.id] = true;
      }
      for (const stack of Object.values(this.armor || {})) {
        if (stack && ITEMS[stack.id]) this.knownMaterials[stack.id] = true;
      }
      if (this.offhand && ITEMS[this.offhand.id]) this.knownMaterials[this.offhand.id] = true;
      this.knownMaterials.wood = true;
      this.knownMaterials.planks = true;
      this.ensureSelectedRecipeVisible();
    }

    isRecipeDiscovered(r) {
      if (!r) return false;
      if (r.discoveredByDefault) return true;
      if (this.stats && this.stats.crafted && (this.stats.crafted[r.id] || this.stats.crafted[r.output[0]])) return true;
      const known = this.knownMaterials || {};
      return (r.unlock || []).some(id => known[id] || this.hasItem(id, 1));
    }

    stationAvailable(r) {
      if (!r) return false;
      if (r.station === "none") return true;
      return this.stationContext === r.station;
    }

    recipeBelongsToCurrentMode(r) {
      if (this.stationContext === "furnace") return r.station === "furnace";
      if (this.stationContext === "anvil") return r.station === "anvil" || r.station === "none";
      if (this.stationContext === "table") return r.station === "table" || r.station === "none";
      if (this.stationContext === "chest" || this.stationContext === "trader") return r.station === "none";
      return r.station === "none" || !this.showCraftableOnly;
    }

    visibleRecipes() {
      const category = this.recipeCategory || "all";
      const list = RECIPES.filter(r => {
        if (!this.isRecipeDiscovered(r)) return false;
        if (!this.recipeBelongsToCurrentMode(r)) return false;
        if (category !== "all" && r.category !== category) return false;
        if (this.showCraftableOnly && !this.canCraft(r)) return false;
        return true;
      });
      list.sort((a, b) => {
        const craft = Number(this.canCraft(b)) - Number(this.canCraft(a));
        if (craft) return craft;
        const station = Number(this.stationAvailable(b)) - Number(this.stationAvailable(a));
        if (station) return station;
        return (a.sortOrder || 0) - (b.sortOrder || 0);
      });
      return list;
    }

    recipeIngredientRows(r) {
      const rows = (r.ingredients || []).map(v => ({ id: v[0], need: v[1], fuel: false }));
      if (r.requiresFuel) rows.push({ id: "coal", need: 1, fuel: true });
      return rows;
    }

    availableFuelUnits() {
      let units = this.furnaceState ? this.furnaceState.burnUnits || 0 : 0;
      for (const [id, value] of Object.entries(FURNACE_FUELS)) {
        units += countItem(this.inventory || [], id) * value;
      }
      return units;
    }

    removeFuelUnits(units) {
      this.furnaceState = this.normalizeFurnaceState(this.furnaceState);
      let burn = this.furnaceState.burnUnits || 0;
      let need = units;
      if (burn >= need) {
        this.furnaceState.burnUnits = burn - need;
        return true;
      }
      need -= burn;
      burn = 0;
      for (const [id, value] of Object.entries(FURNACE_FUELS)) {
        while (need > burn && this.hasItem(id, 1)) {
          this.removeItemFromInventory(id, 1);
          burn += value;
        }
        if (burn >= need) break;
      }
      if (burn < need) return false;
      this.furnaceState.burnUnits = burn - need;
      return true;
    }

    hasIngredients(recipeOrId, amount) {
      const r = typeof recipeOrId === "string" ? RECIPES.find(v => v.id === recipeOrId) : recipeOrId;
      const qty = Math.max(1, Math.floor(amount || 1));
      if (!r) return false;
      for (const ing of r.ingredients) {
        if (!this.hasItem(ing[0], ing[1] * qty)) return false;
      }
      if (r.requiresFuel && this.availableFuelUnits() < qty) return false;
      return true;
    }

    removeIngredients(recipeOrId, amount) {
      const r = typeof recipeOrId === "string" ? RECIPES.find(v => v.id === recipeOrId) : recipeOrId;
      const qty = Math.max(1, Math.floor(amount || 1));
      if (!r || !this.hasIngredients(r, qty)) return false;
      for (const ing of r.ingredients) this.removeItemFromInventory(ing[0], ing[1] * qty);
      if (r.requiresFuel && !this.removeFuelUnits(qty)) return false;
      return true;
    }

    addToInventoryArray(inv, id, count) {
      if (!ITEMS[id]) return false;
      let left = count;
      const max = ITEMS[id].maxStack || 64;
      for (const stack of inv) {
        if (stack && stack.id === id && stack.count < max) {
          const add = Math.min(left, max - stack.count);
          stack.count += add;
          left -= add;
          if (left <= 0) return true;
        }
      }
      for (let i = 0; i < inv.length && left > 0; i++) {
        if (!inv[i]) {
          const add = Math.min(left, max);
          inv[i] = createStack(id, add);
          left -= add;
        }
      }
      return left <= 0;
    }

    removeFromInventoryArray(inv, id, count) {
      if (countItem(inv, id) < count) return false;
      let left = count;
      for (let i = inv.length - 1; i >= 0 && left > 0; i--) {
        const stack = inv[i];
        if (!stack || stack.id !== id) continue;
        const take = Math.min(left, stack.count);
        stack.count -= take;
        left -= take;
        if (stack.count <= 0) inv[i] = null;
      }
      return true;
    }

    recipeOutputs(r) {
      return [r.output].concat(r.extraOutputs || []);
    }

    canFitRecipeOutputs(r, amount) {
      const simulated = this.inventory.map(cloneStack);
      for (const ing of r.ingredients) {
        if (!this.removeFromInventoryArray(simulated, ing[0], ing[1] * amount)) return false;
      }
      for (const out of this.recipeOutputs(r)) {
        if (!this.addToInventoryArray(simulated, out[0], out[1] * amount)) return false;
      }
      return true;
    }

    furnaceOutputCapacityFor(r) {
      const output = r.output;
      const max = ITEMS[output[0]].maxStack || 64;
      const state = this.normalizeFurnaceState(this.furnaceState);
      let capacity = 0;
      if (!state.output) capacity = max;
      else if (state.output.id === output[0]) capacity = Math.max(0, max - state.output.count);
      if (state.active) {
        const activeRecipe = RECIPES.find(v => v.id === state.active.recipeId);
        if (activeRecipe && activeRecipe.output[0] !== output[0]) return 0;
        if (activeRecipe && activeRecipe.output[0] === output[0]) capacity -= activeRecipe.output[1] * state.active.remaining;
      }
      return Math.max(0, Math.floor(capacity / output[1]));
    }

    maxCraftableRecipe(recipeOrId) {
      const r = typeof recipeOrId === "string" ? RECIPES.find(v => v.id === recipeOrId) : recipeOrId;
      if (!r || !this.stationAvailable(r)) return 0;
      let maxByIngredients = 999;
      for (const ing of r.ingredients) {
        maxByIngredients = Math.min(maxByIngredients, Math.floor(countItem(this.inventory, ing[0]) / ing[1]));
      }
      if (r.requiresFuel) maxByIngredients = Math.min(maxByIngredients, this.availableFuelUnits());
      if (!Number.isFinite(maxByIngredients) || maxByIngredients <= 0) return 0;
      let high = Math.min(maxByIngredients, 999);
      if (r.station === "furnace" && this.stationContext === "furnace") high = Math.min(high, this.furnaceOutputCapacityFor(r));
      let low = 0;
      while (low < high) {
        const mid = Math.ceil((low + high) / 2);
        const fits = r.station === "furnace" && this.stationContext === "furnace" ? mid <= this.furnaceOutputCapacityFor(r) : this.canFitRecipeOutputs(r, mid);
        if (fits) low = mid;
        else high = mid - 1;
      }
      return low;
    }

    recipeUiState(r) {
      if (!r) return { key: "missing", label: "Missing", color: "#ff7d87" };
      if (!this.stationAvailable(r)) return { key: "locked", label: "Needs " + stationLabel(r.station), color: "#7f8da6" };
      if (this.maxCraftableRecipe(r) > 0) return { key: "craftable", label: "Ready", color: "#7be989" };
      if (this.hasIngredients(r, 1)) return { key: "full", label: r.station === "furnace" ? "Output full" : "Inventory full", color: "#ffd86b" };
      return { key: "missing", label: "Missing materials", color: "#ff7d87" };
    }

    canCraft(r) {
      return this.maxCraftableRecipe(r) > 0;
    }

    canCraftRecipe(recipeId) {
      return this.canCraft(RECIPES.find(v => v.id === recipeId));
    }

    addCraftedOutput(itemId, count) {
      return this.addItemToInventory(itemId, count, true);
    }

    recordCraftedOutputs(r, amount) {
      this.stats.itemsCrafted += amount;
      this.stats.crafted[r.id] = true;
      for (const out of this.recipeOutputs(r)) {
        this.stats.crafted[out[0]] = true;
        this.unlockRecipesFromItem(out[0], false);
      }
    }

    craftRecipe(recipeId, amount) {
      const r = RECIPES.find(v => v.id === recipeId);
      const qty = Math.max(1, Math.floor(amount || 1));
      if (!r) return false;
      if (!this.stationAvailable(r)) {
        this.missingRecipeFlash = 0.35;
        this.addNotification("Requires " + stationLabel(r.station));
        this.playTone(100, 0.05);
        return false;
      }
      const max = this.maxCraftableRecipe(r);
      if (max <= 0) {
        this.missingRecipeFlash = 0.35;
        if (!this.hasIngredients(r, 1)) this.addNotification("Missing materials");
        else this.addNotification(r.station === "furnace" ? "Furnace output full" : "Inventory full");
        this.playTone(100, 0.05);
        return false;
      }
      const craftAmount = Math.min(qty, max);
      const inventorySnapshot = this.inventory.map(cloneStack);
      const furnaceSnapshot = JSON.parse(JSON.stringify(this.furnaceState || this.defaultFurnaceState()));
      if (!this.removeIngredients(r, craftAmount)) {
        this.inventory = inventorySnapshot;
        this.furnaceState = this.normalizeFurnaceState(furnaceSnapshot);
        this.addNotification("Missing materials");
        this.playTone(100, 0.05);
        return false;
      }
      if (r.station === "furnace" && this.stationContext === "furnace") {
        if (!this.startFurnaceJob(r, craftAmount)) {
          this.inventory = inventorySnapshot;
          this.furnaceState = this.normalizeFurnaceState(furnaceSnapshot);
          return false;
        }
        this.recordCraftedOutputs(r, craftAmount);
        this.recipeFlash = 0.35;
        this.ensureSelectedRecipeVisible();
        return true;
      }
      for (const out of this.recipeOutputs(r)) {
        if (!this.addItemToInventory(out[0], out[1] * craftAmount, true)) {
          this.inventory = inventorySnapshot;
          this.furnaceState = this.normalizeFurnaceState(furnaceSnapshot);
          this.addNotification("Inventory full");
          this.playTone(100, 0.05);
          return false;
        }
      }
      this.recordCraftedOutputs(r, craftAmount);
      this.addNotification("Crafted " + (craftAmount > 1 ? craftAmount + "x " : "") + ITEMS[r.output[0]].name);
      this.playTone(720, 0.07);
      this.recipeFlash = 0.35;
      this.updateStats();
      this.ensureSelectedRecipeVisible();
      return true;
    }

    craftMaxRecipe(recipeId) {
      const r = RECIPES.find(v => v.id === recipeId);
      const amount = this.maxCraftableRecipe(r);
      if (amount <= 0) return this.craftRecipe(recipeId, 1);
      return this.craftRecipe(recipeId, amount);
    }

    craftItem(recipeId) {
      return this.craftRecipe(recipeId, 1);
    }

    startFurnaceJob(r, amount) {
      this.furnaceState = this.normalizeFurnaceState(this.furnaceState);
      const active = this.furnaceState.active;
      if (active && active.recipeId !== r.id) {
        const activeRecipe = RECIPES.find(v => v.id === active.recipeId);
        this.addNotification("Furnace is already smelting " + (activeRecipe ? activeRecipe.name : "items"));
        this.playTone(100, 0.05);
        return false;
      }
      if (this.furnaceOutputCapacityFor(r) < amount) {
        this.addNotification("Furnace output full");
        this.playTone(100, 0.05);
        return false;
      }
      if (active) active.remaining += amount;
      else this.furnaceState.active = { recipeId: r.id, remaining: amount };
      this.furnaceState.progress = this.furnaceState.progress || 0;
      this.addNotification("Smelting " + ITEMS[r.output[0]].name);
      this.playTone(300, 0.07, "triangle");
      return true;
    }

    addToFurnaceOutput(id, count) {
      this.furnaceState = this.normalizeFurnaceState(this.furnaceState);
      const max = ITEMS[id].maxStack || 64;
      if (!this.furnaceState.output) {
        this.furnaceState.output = createStack(id, count);
        return true;
      }
      if (this.furnaceState.output.id !== id || this.furnaceState.output.count + count > max) return false;
      this.furnaceState.output.count += count;
      return true;
    }

    updateFurnace(dt) {
      this.furnaceState = this.normalizeFurnaceState(this.furnaceState);
      const active = this.furnaceState.active;
      if (!active) return;
      const r = RECIPES.find(v => v.id === active.recipeId);
      if (!r) {
        this.furnaceState.active = null;
        this.furnaceState.progress = 0;
        return;
      }
      this.furnaceState.progress += dt / 1.35;
      if (this.furnaceState.progress < 1) return;
      if (!this.addToFurnaceOutput(r.output[0], r.output[1])) {
        this.furnaceState.progress = 1;
        return;
      }
      this.furnaceState.progress = 0;
      active.remaining--;
      this.damageNumbers.push({
        x: this.player.x + this.player.w / 2,
        y: this.player.y - 10,
        text: "+" + r.output[1] + " " + ITEMS[r.output[0]].name,
        color: "#ffd86b",
        vy: -26,
        life: 0.9
      });
      this.addXP(2, this.player.x + this.player.w / 2, this.player.y - 24);
      if (active.remaining <= 0) this.furnaceState.active = null;
    }

    furnaceOutputSlotAt(mx, my) {
      return this.stationContext === "furnace" && this.pointInBox(mx, my, 826, 252, 38, 38);
    }

    collectFurnaceOutput() {
      this.furnaceState = this.normalizeFurnaceState(this.furnaceState);
      const out = this.furnaceState.output;
      if (!out) {
        this.playTone(120, 0.03);
        return false;
      }
      if (!this.addItemToInventory(out.id, out.count, true)) {
        this.addNotification("Inventory full");
        this.playTone(100, 0.05);
        return false;
      }
      this.addNotification("Collected " + ITEMS[out.id].name);
      this.furnaceState.output = null;
      this.playTone(620, 0.04);
      return true;
    }

    craftButtonAt(mx, my) {
      if (!this.selectedRecipeId) return null;
      if (this.pointInBox(mx, my, 754, 402, 58, 28)) return "one";
      if (this.pointInBox(mx, my, 820, 402, 62, 28)) return "max";
      return null;
    }

    updateStats() {
      const p = this.player;
      if (!p) return;
      let defense = 0;
      let maxHealth = 100;
      for (const stack of Object.values(this.armor)) {
        if (!stack) continue;
        const data = ITEMS[stack.id];
        if (!data) continue;
        defense += data.defense || 0;
        maxHealth += data.maxHealth || 0;
      }
      p.defense = defense;
      p.maxHealth = maxHealth;
      p.health = Math.min(p.health, p.maxHealth);
    }

    nearestStation(stationType) {
      const p = this.player;
      const centerX = Math.floor((p.x + p.w / 2) / TILE);
      const centerY = Math.floor((p.y + p.h / 2) / TILE);
      let best = null;
      let bestDist = Infinity;
      for (let y = centerY - 3; y <= centerY + 3; y++) {
        for (let x = centerX - 3; x <= centerX + 3; x++) {
          const b = BLOCKS[this.getBlock(x, y)];
          if (!b || !b.station) continue;
          if (stationType && b.station !== stationType) continue;
          const d = dist(p.x + p.w / 2, p.y + p.h / 2, x * TILE + TILE / 2, y * TILE + TILE / 2);
          if (d < bestDist && d <= TILE * 3.6) {
            best = { x, y, block: b, station: b.station };
            bestDist = d;
          }
        }
      }
      return best;
    }

    isNearStation(stationType) {
      return !!this.nearestStation(stationType);
    }

    openNearestStation() {
      const station = this.nearestStation();
      if (!station) return false;
      if (station.station === "chest") {
        const key = station.x + "," + station.y;
        if (!this.chests[key]) this.addChestLoot(key, this.randomLoot());
        this.chestOpen = key;
        this.openInventory("chest");
        this.addNotification("Opened chest");
        return true;
      }
      if (station.station === "portal") {
        this.summonBoss("overlord");
        return true;
      }
      this.openCraftingMode(station.station);
      this.addNotification("Opened " + stationLabel(station.station));
      return true;
    }

    collectNearestDrop() {
      if (!this.dropped || !this.dropped.length) return false;
      let bestIndex = -1;
      let bestDist = Infinity;
      const px = this.player.x + this.player.w / 2;
      const py = this.player.y + this.player.h / 2;
      for (let i = 0; i < this.dropped.length; i++) {
        const d = this.dropped[i];
        const dd = dist(px, py, d.x, d.y);
        if (dd < 58 && dd < bestDist) {
          bestDist = dd;
          bestIndex = i;
        }
      }
      if (bestIndex < 0) return false;
      const d = this.dropped[bestIndex];
      if (!this.addItemToInventory(d.id, d.count, true)) {
        this.addNotification("Inventory full");
        return true;
      }
      this.damageNumbers.push({ x: d.x, y: d.y - 8, text: "+" + d.count + " " + ITEMS[d.id].name, color: "#dfffe8", vy: -28, life: 0.9 });
      this.dropped.splice(bestIndex, 1);
      this.playTone(620, 0.025);
      return true;
    }

    interact() {
      const p = this.player;
      const nearNpc = dist(p.x, p.y, this.spawnPoint.x + 180, this.spawnPoint.y) < 120 && !this.isNight();
      if (nearNpc) {
        this.openTrader();
        return;
      }
      if (this.openNearestStation()) return;
      if (this.collectNearestDrop()) return;
      if (this.player.y / TILE > 75 && this.player.x / TILE > 100 && this.player.x / TILE < 124 && !this.bossesDefeated.golem) {
        this.summonBoss("golem");
      } else if (this.player.y / TILE > 80 && this.player.x / TILE > 170 && this.player.x / TILE < 190 && !this.bossesDefeated.dragon) {
        this.summonBoss("dragon");
      } else {
        this.addNotification("Nothing to interact with nearby");
      }
    }

    openTrader() {
      this.openInventory("trader");
      this.addNotification("Wanderer: Build a shelter before night falls.");
      const trades = [
        { need: ["slimeGel", 10], give: ["healingPotion", 1] },
        { need: ["stone", 20], give: ["coal", 5] },
        { need: ["crystalShard", 5], give: ["goldenStew", 1] },
        { need: ["shadowEssence", 10], give: ["torchPotion", 1] }
      ];
      for (const t of trades) {
        if (this.hasItem(t.need[0], t.need[1])) {
          this.removeItemFromInventory(t.need[0], t.need[1]);
          this.addItemToInventory(t.give[0], t.give[1], true);
          this.addNotification("Trade: " + t.need[1] + " " + ITEMS[t.need[0]].name + " -> " + ITEMS[t.give[0]].name);
          this.addXP(8, this.player.x + this.player.w / 2, this.player.y - 20);
          break;
        }
      }
    }

    summonBoss(type) {
      if (this.bossesDefeated[type]) {
        this.addNotification("That boss has already been defeated");
        return false;
      }
      if (this.enemies.some(e => e.boss)) {
        this.addNotification("A boss is already active");
        return false;
      }
      const gate = this.bossGate(type);
      if (gate) {
        this.addNotification(gate);
        return false;
      }
      const p = this.player;
      let x = p.x + p.facing * 180;
      let y = p.y - 80;
      if (type === "golem") {
        x = 112 * TILE;
        y = 74 * TILE;
      }
      if (type === "dragon") {
        x = 180 * TILE;
        y = 82 * TILE;
      }
      if (type === "overlord") {
        x = p.x + 240;
        y = p.y - 180;
      }
      this.spawnEnemy(type, x, y);
      return true;
    }

    bossGate(type) {
      if (type === "golem" && !this.bossesDefeated.kingSlime) return "Defeat King Slime Ancient before waking the Golem";
      if (type === "dragon") {
        if (!this.bossesDefeated.golem) return "Defeat the Iron Golem Guardian first";
        if (countItem(this.inventory, "crystalPickaxe") + countItem(this.inventory, "crystalSword") <= 0) return "Craft crystal gear before challenging the Dragon";
      }
      if (type === "overlord") {
        if (!this.bossesDefeated.dragon) return "Defeat the Crystal Dragon before entering the portal";
        if (countItem(this.inventory, "shadowBlade") + countItem(this.inventory, "shadowPickaxe") <= 0) return "Craft shadow gear before facing the Overlord";
      }
      return "";
    }

    updateObjective() {
      for (let i = 0; i < OBJECTIVES.length; i++) {
        if (!OBJECTIVES[i].done(this)) {
          if (this.objectiveIndex !== i) {
            if (i > (this.objectiveIndex || 0)) this.addXP(10 + Math.min(30, i * 2), this.player.x + this.player.w / 2, this.player.y - 30);
            this.addNotification("New objective: " + OBJECTIVES[i].text);
          }
          this.objectiveIndex = i;
          return;
        }
      }
      this.objectiveIndex = OBJECTIVES.length - 1;
    }

    cameraFollow(dt) {
      const targetX = clamp(this.player.x + this.player.w / 2 - W / 2, 0, WORLD_W * TILE - W);
      const targetY = clamp(this.player.y + this.player.h / 2 - H / 2, 0, WORLD_H * TILE - H);
      this.camera.x = lerp(this.camera.x, targetX, 1 - Math.pow(0.001, dt));
      this.camera.y = lerp(this.camera.y, targetY, 1 - Math.pow(0.001, dt));
      this.camera.shake = Math.max(0, this.camera.shake - dt * 28);
      this.screenFlash = Math.max(0, this.screenFlash - dt);
    }

    shake(amount) {
      if (this.settings.screenShake) this.camera.shake = Math.max(this.camera.shake, amount);
    }

    spawnDust(x, y, count, color) {
      for (let i = 0; i < count; i++) this.spawnParticle(x, y, color, 1 + this.rand() * 2);
    }

    spawnParticle(x, y, color, size) {
      if (this.settings.mobilePerformanceMode && this.usingMobileControls() && this.particles.length > 120) return;
      this.particles.push({
        x,
        y,
        vx: (this.rand() - 0.5) * 130,
        vy: -20 - this.rand() * 140,
        life: 0.35 + this.rand() * 0.4,
        maxLife: 0.75,
        color,
        size
      });
      const cap = this.settings.mobilePerformanceMode && this.usingMobileControls() ? 140 : 220;
      if (this.particles.length > cap) this.particles.shift();
    }

    updateParticles(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        p.vy += 280 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }
    }

    updateDamageNumbers(dt) {
      for (let i = this.damageNumbers.length - 1; i >= 0; i--) {
        const n = this.damageNumbers[i];
        n.life -= dt;
        n.y += n.vy * dt;
        n.vy += 25 * dt;
        if (n.life <= 0) this.damageNumbers.splice(i, 1);
      }
    }

    addNotification(text) {
      this.notifications.push({ text, life: 4, maxLife: 4 });
      if (this.notifications.length > 5) this.notifications.shift();
    }

    updateNotifications(dt) {
      for (let i = this.notifications.length - 1; i >= 0; i--) {
        this.notifications[i].life -= dt;
        if (this.notifications[i].life <= 0) this.notifications.splice(i, 1);
      }
    }

    isNight() {
      return this.dayTime >= 300;
    }

    worldPayloadFromCurrent(worldId) {
      if (!this.player) return null;
      const id = worldId || this.currentWorldId || createWorldId();
      const now = nowISO();
      const meta = Object.assign({}, this.worldMeta || {}, {
        id,
        name: sanitizeWorldName((this.worldMeta && this.worldMeta.name) || "New World"),
        seedText: (this.worldMeta && this.worldMeta.seedText) || String(this.seed || ""),
        seed: this.seed,
        lastPlayed: now,
        gameMode: this.gameMode(),
        difficulty: this.settings.difficulty || "Normal",
        worldSize: (this.worldMeta && this.worldMeta.worldSize) || "Medium",
        keepInventory: this.keepInventoryEnabled(),
        cheats: !!(this.worldMeta && this.worldMeta.cheats),
        texturePack: this.settings.texturePack || "Imported",
        imported: !!(this.worldMeta && this.worldMeta.imported),
        version: GAME_VERSION
      });
      if (!meta.created) meta.created = now;
      const thumbnail = this.generateWorldThumbnail(meta);
      return {
        FormatName: "BlockboundWorld",
        FormatVersion: EXPORT_FORMAT_VERSION,
        GameVersion: GAME_VERSION,
        SaveVersion: SAVE_VERSION,
        version: SAVE_VERSION,
        WorldID: id,
        WorldName: meta.name,
        SeedText: meta.seedText,
        seed: this.seed,
        CreatedDate: meta.created,
        LastPlayedDate: now,
        GameMode: meta.gameMode,
        Difficulty: meta.difficulty,
        WorldSize: meta.worldSize,
        KeepInventory: meta.keepInventory,
        CheatsEnabled: meta.cheats,
        TexturePack: meta.texturePack,
        Imported: meta.imported,
        DaysSurvived: this.dayNumber || 1,
        TimeOfDay: this.dayTime || 75,
        Weather: this.weather || "Clear",
        Thumbnail: thumbnail,
        PlayerData: cloneSaveValue(this.player),
        InventoryData: { inventory: cloneSaveValue(this.inventory), hotbar: this.selectedHotbar, armor: cloneSaveValue(this.armor), offhand: cloneSaveValue(this.offhand) },
        CraftingData: { grid: cloneSaveValue(this.craftingGrid || []) },
        WorldChangeData: { world: cloneSaveValue(this.world), surface: cloneSaveValue(this.surface), chests: cloneSaveValue(this.chests || {}) },
        ProgressionData: {
          objectiveIndex: this.objectiveIndex || 0,
          bossesDefeated: cloneSaveValue(this.bossesDefeated || defaultBosses()),
          stats: cloneSaveValue(this.stats || defaultStats()),
          knownMaterials: cloneSaveValue(this.knownMaterials || {})
        },
        StationData: { furnaceState: cloneSaveValue(this.furnaceState || this.defaultFurnaceState()) },
        Metadata: meta,
        worldOptions: cloneSaveValue(this.worldOptions || defaultWorldOptions(meta.name)),
        world: cloneSaveValue(this.world),
        surface: cloneSaveValue(this.surface),
        chests: cloneSaveValue(this.chests || {}),
        spawnPoint: cloneSaveValue(this.spawnPoint),
        player: cloneSaveValue(this.player),
        inventory: cloneSaveValue(this.inventory),
        armor: cloneSaveValue(this.armor),
        offhand: cloneSaveValue(this.offhand),
        craftingGrid: cloneSaveValue(this.craftingGrid || []),
        selectedHotbar: this.selectedHotbar,
        dayTime: this.dayTime,
        dayNumber: this.dayNumber,
        weather: this.weather,
        weatherTimer: this.weatherTimer,
        objectiveIndex: this.objectiveIndex,
        bossesDefeated: cloneSaveValue(this.bossesDefeated),
        stats: cloneSaveValue(this.stats),
        settings: cloneSaveValue(this.settings),
        knownMaterials: cloneSaveValue(this.knownMaterials),
        furnaceState: cloneSaveValue(this.furnaceState),
        dropped: cloneSaveValue(this.dropped || [])
      };
    }

    generateWorldThumbnail(meta) {
      try {
        const c = document.createElement("canvas");
        c.width = 160;
        c.height = 90;
        const ctx = c.getContext("2d");
        const night = this.dayTime >= 300;
        ctx.fillStyle = night ? "#17223d" : "#8fc9ee";
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.fillStyle = night ? "#27304f" : "#6f8fb0";
        for (let i = 0; i < 5; i++) {
          ctx.beginPath();
          ctx.moveTo(i * 42 - 18, 62);
          ctx.lineTo(i * 42 + 24, 24 + (i % 2) * 10);
          ctx.lineTo(i * 42 + 74, 62);
          ctx.closePath();
          ctx.fill();
        }
        ctx.fillStyle = "#62a65a";
        ctx.fillRect(0, 60, c.width, 30);
        ctx.fillStyle = "#7a5132";
        ctx.fillRect(0, 70, c.width, 20);
        ctx.fillStyle = meta && meta.difficulty === "Nightmare" ? "#b15cff" : "#ffd86b";
        ctx.font = "bold 10px monospace";
        ctx.fillText(meta && meta.name ? meta.name.slice(0, 18) : "Blockbound", 8, 14);
        return c.toDataURL("image/png");
      } catch (e) {
        return null;
      }
    }

    repairOldSaveData(raw) {
      const envelope = raw && raw.WorldData ? raw.WorldData : raw;
      const source = Object.assign({}, envelope || {});
      const playerData = source.PlayerData || source.player || {};
      const inventoryData = source.InventoryData || {};
      const craftingData = source.CraftingData || {};
      const worldData = source.WorldChangeData || {};
      const progression = source.ProgressionData || {};
      const stationData = source.StationData || {};
      const meta = source.Metadata || {};
      source.WorldID = source.WorldID || source.worldId || meta.id || createWorldId();
      source.WorldName = sanitizeWorldName(source.WorldName || source.worldName || meta.name || "Imported World");
      source.SeedText = source.SeedText || source.seedText || meta.seedText || String(source.seed || "");
      source.CreatedDate = source.CreatedDate || meta.created || nowISO();
      source.LastPlayedDate = source.LastPlayedDate || meta.lastPlayed || nowISO();
      source.GameMode = GAME_MODES.includes(source.GameMode || meta.gameMode) ? (source.GameMode || meta.gameMode) : "Survival";
      source.Difficulty = DIFFICULTIES.includes(source.Difficulty || meta.difficulty) ? (source.Difficulty || meta.difficulty) : "Normal";
      source.WorldSize = WORLD_SIZES.includes(source.WorldSize || meta.worldSize) ? (source.WorldSize || meta.worldSize) : "Medium";
      source.TexturePack = TEXTURE_PACKS.includes(source.TexturePack || meta.texturePack) ? (source.TexturePack || meta.texturePack) : "Imported";
      source.world = Array.isArray(source.world) ? source.world : worldData.world;
      source.surface = Array.isArray(source.surface) ? source.surface : worldData.surface;
      source.chests = source.chests || worldData.chests || {};
      source.player = Object.assign({}, playerData);
      source.player.playerLevel = Math.max(0, Math.floor(source.player.playerLevel || source.PlayerLevel || 0));
      source.player.playerXP = Math.max(0, Number(source.player.playerXP !== undefined ? source.player.playerXP : source.PlayerXP || 0) || 0);
      source.player.xpToNextLevel = Math.max(1, Math.floor(source.player.xpToNextLevel || source.XPToNextLevel || this.getXPToNextLevel(source.player.playerLevel)));
      source.inventory = source.inventory || inventoryData.inventory || [];
      source.armor = source.armor || inventoryData.armor || {};
      source.offhand = source.offhand || inventoryData.offhand || null;
      source.craftingGrid = source.craftingGrid || craftingData.grid || [];
      source.selectedHotbar = source.selectedHotbar !== undefined ? source.selectedHotbar : inventoryData.hotbar || 0;
      source.dayTime = source.dayTime !== undefined ? source.dayTime : source.TimeOfDay || 75;
      source.dayNumber = source.dayNumber || source.DaysSurvived || 1;
      source.weather = source.weather || source.Weather || "Clear";
      source.weatherTimer = source.weatherTimer || 90;
      source.objectiveIndex = source.objectiveIndex !== undefined ? source.objectiveIndex : progression.objectiveIndex || 0;
      source.bossesDefeated = source.bossesDefeated || progression.bossesDefeated || defaultBosses();
      source.stats = source.stats || progression.stats || defaultStats();
      source.knownMaterials = source.knownMaterials || progression.knownMaterials || {};
      source.furnaceState = source.furnaceState || stationData.furnaceState || this.defaultFurnaceState();
      source.settings = Object.assign(defaultSettings(), source.settings || {}, {
        difficulty: source.Difficulty,
        texturePack: source.TexturePack
      });
      source.worldOptions = Object.assign(defaultWorldOptions(source.WorldName), source.worldOptions || {}, {
        name: source.WorldName,
        seed: source.SeedText,
        gameMode: source.GameMode,
        difficulty: source.Difficulty,
        worldSize: source.WorldSize,
        keepInventory: !!source.KeepInventory,
        cheats: !!source.CheatsEnabled,
        texturePack: source.TexturePack
      });
      return source;
    }

    applyWorldPayload(payload) {
      const s = this.repairOldSaveData(payload);
      this.seed = s.seed || hashSeed(s.SeedText || s.WorldID);
      this.rand = randFrom(this.seed || 1);
      if (!Array.isArray(s.world) || !Array.isArray(s.surface)) {
        this.worldOptions = s.worldOptions;
        this.generateWorld();
      } else {
        this.world = s.world;
        this.surface = s.surface;
      }
      this.chests = s.chests || {};
      this.spawnPoint = s.spawnPoint;
      if (!this.spawnPoint) {
        const spawnX = Math.floor(WORLD_W * 0.18);
        this.spawnPoint = { x: spawnX * TILE, y: this.surface[spawnX] * TILE - 42 };
      }
      this.player = Object.assign({
        x: this.spawnPoint ? this.spawnPoint.x : 0,
        y: this.spawnPoint ? this.spawnPoint.y : 0,
        w: 22,
        h: 42,
        vx: 0,
        vy: 0,
        facing: 1,
        grounded: false,
        health: 100,
        maxHealth: 100,
        hunger: 100,
        stamina: 100,
        playerXP: 0,
        playerLevel: 0,
        xpToNextLevel: 25,
        baseDamage: 5,
        defense: 0,
        invuln: 0,
        attackCooldown: 0,
        poison: 0,
        recentDamage: 0,
        regenTimer: 0,
        starvationTimer: 0,
        miningHungerTimer: 0,
        minedBlocksSinceHunger: 0,
        attacksSinceHunger: 0,
        hungerWarnings: { hungry: false, starving: false, empty: false },
        spawnProtection: 1
      }, s.player || {});
      this.player.hungerWarnings = Object.assign({ hungry: false, starving: false, empty: false }, this.player.hungerWarnings || {});
      this.player.playerLevel = Math.max(0, Math.floor(this.player.playerLevel || 0));
      this.player.playerXP = Math.max(0, Number(this.player.playerXP) || 0);
      this.player.xpToNextLevel = Math.max(1, Math.floor(this.player.xpToNextLevel || this.getXPToNextLevel(this.player.playerLevel)));
      this.inventory = normalizeInventory(s.inventory, 36);
      this.craftingGrid = normalizeInventory(s.craftingGrid, 4);
      this.armor = Object.assign({ helmet: null, chest: null, legs: null, boots: null }, s.armor || {});
      for (const slot of ["helmet", "chest", "legs", "boots"]) {
        this.armor[slot] = this.armor[slot] && ITEMS[this.armor[slot].id] ? cloneStack(this.armor[slot]) : null;
      }
      this.offhand = s.offhand && ITEMS[s.offhand.id] ? cloneStack(s.offhand) : null;
      this.validateOffhandSlot();
      this.shieldBlock = { active: false, cooldown: 0, flash: 0, justBlocked: 0 };
      this.hudAnim = { health: 0, hunger: 0, xp: 0, level: 0 };
      this.selectedHotbar = clamp(Number(s.selectedHotbar) || 0, 0, 8);
      this.dayTime = s.dayTime || 75;
      this.dayNumber = s.dayNumber || 1;
      this.weather = s.weather || "Clear";
      this.weatherTimer = s.weatherTimer || 90;
      this.objectiveIndex = s.objectiveIndex || 0;
      this.bossesDefeated = Object.assign(defaultBosses(), s.bossesDefeated || {});
      this.stats = mergeStats(s.stats);
      this.settings = Object.assign(defaultSettings(), this.settings || {}, s.settings || {});
      this.knownMaterials = Object.assign({}, s.knownMaterials || {});
      this.furnaceState = this.normalizeFurnaceState(s.furnaceState);
      this.worldOptions = s.worldOptions || defaultWorldOptions(s.WorldName);
      this.currentWorldId = s.WorldID;
      this.worldMeta = this.worldMetadataFromPayload(s);
      this.inventoryOpen = false;
      this.stationContext = "none";
      this.chestOpen = null;
      this.hand = null;
      this.inventoryDrag = null;
      this.hoveredInventorySlotRef = null;
      this.recipeCategory = "all";
      this.showCraftableOnly = false;
      this.selectedRecipeId = "planks4";
      this.recipePage = 0;
      this.recipeFlash = 0;
      this.missingRecipeFlash = 0;
      this.lastCraftingHover = "";
      this.resetCreativeInventoryState();
      this.ensureRecipeDiscoveryFromInventory();
      this.dropped = Array.isArray(s.dropped) ? s.dropped.filter(d => d && ITEMS[d.id]) : [];
      this.enemies = [];
      this.projectiles = [];
      this.particles = [];
      this.damageNumbers = [];
      this.activeBuffs = {};
      this.autoSaveTimer = 0;
      this.state = "playing";
      this.menuMode = "main";
      this.returnToPause = false;
      this.updateStats();
      this.unstuckPlayer();
      this.saveSettings(true);
      return true;
    }

    saveWorld(worldId, silent) {
      const payload = this.worldPayloadFromCurrent(worldId);
      if (!payload) return false;
      const id = payload.WorldID;
      try {
        const key = WORLD_KEY_PREFIX + id;
        const existing = localStorage.getItem(key);
        if (existing) localStorage.setItem(key + WORLD_BACKUP_SUFFIX, existing);
        localStorage.setItem(key, JSON.stringify(payload));
        localStorage.setItem("blockbound-survival-last-world-v1", id);
        this.currentWorldId = id;
        this.worldMeta = this.worldMetadataFromPayload(payload);
        this.upsertWorldMetadata(this.worldMeta);
        this.saveFlash = 1.2;
        if (!silent) this.addNotification("Saved " + this.worldMeta.name);
        return true;
      } catch (e) {
        if (!silent) this.addNotification("Save failed. Try again.");
        return false;
      }
    }

    saveGame(silent) {
      return this.saveWorld(this.currentWorldId, silent);
    }

    loadWorld(worldId) {
      const id = worldId || this.currentWorldId || (this.loadWorldList()[0] && this.loadWorldList()[0].id);
      if (!id) {
        this.addNotification("No worlds found");
        return false;
      }
      try {
        const raw = localStorage.getItem(WORLD_KEY_PREFIX + id);
        if (!raw) {
          this.addNotification("World save missing");
          return false;
        }
        const payload = JSON.parse(raw);
        this.applyWorldPayload(payload);
        localStorage.setItem("blockbound-survival-last-world-v1", id);
        this.worldMeta.lastPlayed = nowISO();
        this.upsertWorldMetadata(this.worldMeta);
        this.addNotification("Loaded " + this.worldMeta.name);
        return true;
      } catch (e) {
        const backup = safeParseJSON(localStorage.getItem(WORLD_KEY_PREFIX + id + WORLD_BACKUP_SUFFIX), null);
        if (backup) {
          this.applyWorldPayload(backup);
          this.addNotification("Loaded backup save");
          return true;
        }
        this.addNotification("Load failed. Save may be corrupt.");
        return false;
      }
    }

    loadGame(worldId) {
      return this.loadWorld(worldId);
    }

    startLastWorld() {
      const last = localStorage.getItem("blockbound-survival-last-world-v1");
      const list = this.loadWorldList();
      const id = last && list.some(w => w.id === last) ? last : (list[0] && list[0].id);
      if (id) return this.loadWorld(id);
      this.menuMode = "createWorld";
      this.createWorldDraft = defaultWorldOptions(this.nextWorldName());
      this.createWorldDraft.difficulty = this.settings.difficulty || "Normal";
      this.createWorldDraft.texturePack = this.settings.texturePack || "Imported";
      return false;
    }

    createWorldFromDraft() {
      const draft = Object.assign(defaultWorldOptions(this.nextWorldName()), this.createWorldDraft || {});
      this.newGame(draft.seed, draft);
    }

    deleteWorld(worldId) {
      const meta = this.loadWorldList().find(w => w.id === worldId);
      if (!meta) return false;
      localStorage.removeItem(WORLD_KEY_PREFIX + worldId);
      localStorage.removeItem(WORLD_KEY_PREFIX + worldId + WORLD_BACKUP_SUFFIX);
      this.saveWorldList(this.loadWorldList().filter(w => w.id !== worldId));
      if (this.currentWorldId === worldId) this.currentWorldId = "";
      if (localStorage.getItem("blockbound-survival-last-world-v1") === worldId) localStorage.removeItem("blockbound-survival-last-world-v1");
      this.addNotification("Deleted " + meta.name);
      return true;
    }

    renameWorld(worldId, newName) {
      const name = sanitizeWorldName(newName);
      const payload = this.getStoredWorldPayload(worldId);
      if (!payload) return false;
      payload.WorldName = name;
      if (payload.Metadata) payload.Metadata.name = name;
      try {
        localStorage.setItem(WORLD_KEY_PREFIX + worldId, JSON.stringify(payload));
        this.upsertWorldMetadata(this.worldMetadataFromPayload(payload));
        if (this.currentWorldId === worldId && this.worldMeta) this.worldMeta.name = name;
        this.addNotification("Renamed world");
        return true;
      } catch (e) {
        this.addNotification("Rename failed");
        return false;
      }
    }

    duplicateWorld(worldId) {
      const payload = this.getStoredWorldPayload(worldId);
      if (!payload) return false;
      const copy = this.repairOldSaveData(payload);
      const newId = createWorldId();
      copy.WorldID = newId;
      copy.WorldName = sanitizeWorldName(copy.WorldName + " Copy");
      copy.CreatedDate = nowISO();
      copy.LastPlayedDate = nowISO();
      copy.Imported = !!copy.Imported;
      if (copy.Metadata) {
        copy.Metadata.id = newId;
        copy.Metadata.name = copy.WorldName;
        copy.Metadata.created = copy.CreatedDate;
        copy.Metadata.lastPlayed = copy.LastPlayedDate;
      }
      try {
        localStorage.setItem(WORLD_KEY_PREFIX + newId, JSON.stringify(copy));
        this.upsertWorldMetadata(this.worldMetadataFromPayload(copy));
        this.addNotification("World duplicated");
        return true;
      } catch (e) {
        this.addNotification("Duplicate failed");
        return false;
      }
    }

    getStoredWorldPayload(worldId) {
      const raw = localStorage.getItem(WORLD_KEY_PREFIX + worldId);
      return safeParseJSON(raw, null);
    }

    exportWorld(worldId) {
      const id = worldId || this.currentWorldId;
      let payload = id === this.currentWorldId && this.player ? this.worldPayloadFromCurrent(id) : this.getStoredWorldPayload(id);
      if (!payload) return "";
      payload = this.repairOldSaveData(payload);
      const exportObject = {
        FormatName: "BlockboundWorld",
        FormatVersion: EXPORT_FORMAT_VERSION,
        GameVersion: GAME_VERSION,
        ExportedDate: nowISO(),
        TexturePackNote: "This world references the " + (payload.TexturePack || "Default") + " texture pack. Missing textures use fallback art.",
        WorldData: payload,
        Metadata: this.worldMetadataFromPayload(payload)
      };
      exportObject.Checksum = checksumText(JSON.stringify(exportObject));
      return JSON.stringify(exportObject, null, 2);
    }

    openExportWorld(worldId) {
      const id = worldId || this.currentWorldId;
      this.exportText = this.exportWorld(id);
      this.importExportMessage = this.exportText ? "Export ready. Copy or download this text to back up the world." : "Export failed.";
      this.menuMode = "exportWorld";
      this.state = "mainMenu";
    }

    copyExportText() {
      if (!this.exportText) return false;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(this.exportText).then(() => this.addNotification("Export copied"), () => this.addNotification("Copy failed"));
        return true;
      }
      window.prompt("Copy this world export text:", this.exportText);
      return true;
    }

    downloadExportText() {
      if (!this.exportText) return false;
      const blob = new Blob([this.exportText], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = ((this.worldMeta && this.worldMeta.name) || "blockbound-world").replace(/[^a-z0-9_-]+/gi, "-") + ".json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      this.addNotification("Export downloaded");
      return true;
    }

    validateImportedWorld(text) {
      const parsed = safeParseJSON(text, null);
      if (!parsed) return { ok: false, reason: "Invalid JSON" };
      if (parsed.FormatName !== "BlockboundWorld" && !(parsed.world || parsed.player || parsed.WorldData)) {
        return { ok: false, reason: "Wrong format" };
      }
      if (parsed.Checksum) {
        const copy = Object.assign({}, parsed);
        delete copy.Checksum;
        if (checksumText(JSON.stringify(copy)) !== parsed.Checksum) {
          return { ok: false, reason: "Checksum mismatch" };
        }
      }
      const payload = this.repairOldSaveData(parsed.WorldData || parsed);
      if (!payload.WorldName || !payload.player) return { ok: false, reason: "Missing world data" };
      return { ok: true, payload };
    }

    importWorldText(text) {
      const result = this.validateImportedWorld(text);
      if (!result.ok) {
        this.importExportMessage = "Invalid world file: " + result.reason;
        this.addNotification(this.importExportMessage);
        return false;
      }
      const payload = result.payload;
      let id = payload.WorldID;
      if (this.loadWorldList().some(w => w.id === id) || localStorage.getItem(WORLD_KEY_PREFIX + id)) {
        id = createWorldId();
        payload.WorldID = id;
        payload.WorldName = sanitizeWorldName(payload.WorldName + " Imported");
      }
      payload.Imported = true;
      payload.LastPlayedDate = nowISO();
      if (payload.Metadata) {
        payload.Metadata.id = id;
        payload.Metadata.name = payload.WorldName;
        payload.Metadata.imported = true;
        payload.Metadata.lastPlayed = payload.LastPlayedDate;
      }
      try {
        localStorage.setItem(WORLD_KEY_PREFIX + id, JSON.stringify(payload));
        this.upsertWorldMetadata(this.worldMetadataFromPayload(payload));
        this.importExportMessage = "Imported " + payload.WorldName;
        this.addNotification(this.importExportMessage);
        return id;
      } catch (e) {
        this.importExportMessage = "Import failed: storage full";
        this.addNotification(this.importExportMessage);
        return false;
      }
    }

    importWorldFromPrompt() {
      const text = window.prompt("Paste exported BlockboundWorld JSON:");
      if (text) this.importWorldText(text);
      this.menuMode = "worlds";
    }

    importWorldFromFile() {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = ".json,application/json,text/plain";
      input.onchange = () => {
        const file = input.files && input.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          this.importWorldText(String(reader.result || ""));
          this.menuMode = "worlds";
        };
        reader.onerror = () => {
          this.importExportMessage = "Could not read file";
          this.addNotification(this.importExportMessage);
        };
        reader.readAsText(file);
      };
      input.click();
    }

    draw() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, W, H);
      if (this.state === "mainMenu") {
        this.drawMainMenu(ctx);
        return;
      }
      if (!this.player) {
        this.drawMainMenu(ctx);
        return;
      }
      this.drawWorld(ctx);
      this.drawEntities(ctx);
      this.drawUI(ctx);
      if (this.inventoryOpen) this.drawInventory(ctx);
      if (this.questOpen) this.drawQuestMenu(ctx);
      if (this.state === "playing" || this.inventoryOpen) this.drawTooltip(ctx);
      if (this.state === "pause") this.drawPause(ctx);
      if (this.state === "gameOver") this.drawGameOver(ctx);
      if (this.state === "victory") this.drawVictory(ctx);
      if (this.screenFlash > 0) {
        ctx.fillStyle = "rgba(255,60,60," + this.screenFlash * 1.3 + ")";
        ctx.fillRect(0, 0, W, H);
      }
    }

    cameraOffset() {
      const s = this.camera.shake;
      return {
        x: -this.camera.x + (this.rand() - 0.5) * s,
        y: -this.camera.y + (this.rand() - 0.5) * s
      };
    }

    drawWorld(ctx) {
      const sky = this.skyColor();
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);
      this.drawSunMoon(ctx);
      this.drawParallax(ctx);
      const off = this.cameraOffset();
      ctx.save();
      ctx.translate(Math.floor(off.x), Math.floor(off.y));
      const startX = Math.max(0, Math.floor(this.camera.x / TILE) - 2);
      const endX = Math.min(WORLD_W - 1, Math.floor((this.camera.x + W) / TILE) + 2);
      const startY = Math.max(0, Math.floor(this.camera.y / TILE) - 2);
      const endY = Math.min(WORLD_H - 1, Math.floor((this.camera.y + H) / TILE) + 2);
      for (let y = startY; y <= endY; y++) {
        for (let x = startX; x <= endX; x++) {
          const id = this.world[y][x];
          if (id !== BLOCK.AIR) this.drawBlock(ctx, id, x * TILE, y * TILE);
        }
      }
      this.drawPlacementPreview(ctx);
      this.drawMiningProgress(ctx);
      for (const d of this.dropped) this.drawDrop(ctx, d);
      for (const p of this.particles) this.drawParticle(ctx, p);
      ctx.restore();
      this.drawWeather(ctx);
      this.drawLighting(ctx);
    }

    skyColor() {
      if (this.isNight()) return this.weather === "Storm" ? "#161827" : "#19243d";
      const dawn = Math.min(1, this.dayTime / 80);
      const dusk = this.dayTime > 250 ? clamp((300 - this.dayTime) / 50, 0, 1) : 1;
      const factor = Math.min(dawn, dusk);
      if (factor < 0.7) return "#d39b78";
      return this.weather === "Rain" || this.weather === "Storm" ? "#6f8eaa" : "#88c3ee";
    }

    drawSunMoon(ctx) {
      const t = this.dayTime / 540;
      const x = 80 + t * (W - 160);
      const arc = Math.sin(t * Math.PI) * 220;
      const y = this.isNight() ? 120 + Math.sin((t - 0.55) * Math.PI) * -90 : 250 - arc;
      const sun = !this.isNight() ? this.textureFor("background.sun") : null;
      if (sun) {
        this.drawTextureFit(ctx, sun, x - 28, y - 28, 56, 56, 0);
        return;
      }
      ctx.fillStyle = this.isNight() ? "#d8e1ff" : "#ffd864";
      ctx.beginPath();
      ctx.arc(x, y, this.isNight() ? 18 : 24, 0, TWO_PI);
      ctx.fill();
    }

    drawParallax(ctx) {
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      const cloudTexture = this.textureFor("background.clouds");
      for (let i = 0; i < 8; i++) {
        const x = ((i * 180 - this.camera.x * 0.15 + (this.menuCloud || 0)) % 1120) - 120;
        const y = 50 + (i % 3) * 28;
        if (cloudTexture) this.drawTextureImage(ctx, cloudTexture, x, y, 84 * (1 + (i % 2) * 0.35), 34 * (1 + (i % 2) * 0.35), 0.78);
        else this.cloud(ctx, x, y, 1 + (i % 2) * 0.35);
      }
      ctx.fillStyle = this.isNight() ? "#141a2e" : "#587ea0";
      for (let i = 0; i < 9; i++) {
        const x = i * 150 - (this.camera.x * 0.08) % 150;
        ctx.beginPath();
        ctx.moveTo(x - 80, 260);
        ctx.lineTo(x + 30, 120 + (i % 3) * 24);
        ctx.lineTo(x + 150, 260);
        ctx.closePath();
        ctx.fill();
      }
    }

    cloud(ctx, x, y, s) {
      ctx.fillRect(x, y + 12 * s, 58 * s, 16 * s);
      ctx.fillRect(x + 12 * s, y, 22 * s, 22 * s);
      ctx.fillRect(x + 36 * s, y + 5 * s, 28 * s, 20 * s);
    }

    drawBlock(ctx, id, x, y) {
      const b = BLOCKS[id];
      if (!b) return;
      if (b.alpha) ctx.globalAlpha = b.alpha;
      const importedTexture = this.textureFor("block." + id);
      const texture = importedTexture || (this.blockTextures && this.blockTextures[id]);
      if (importedTexture) {
        this.drawTextureImage(ctx, importedTexture, x, y, TILE, TILE);
      } else if (texture) {
        ctx.drawImage(texture, x, y);
      } else {
        ctx.fillStyle = b.color;
        ctx.fillRect(x, y, TILE, TILE);
        ctx.fillStyle = b.edge || "rgba(0,0,0,0.18)";
        ctx.fillRect(x, y, TILE, 4);
        ctx.fillRect(x, y + TILE - 4, TILE, 4);
        ctx.fillStyle = "rgba(255,255,255,0.08)";
        ctx.fillRect(x + 4, y + 5, 7, 4);
        if (b.speck) {
          ctx.fillStyle = b.speck;
          ctx.fillRect(x + 8, y + 9, 6, 5);
          ctx.fillRect(x + 20, y + 21, 5, 6);
          ctx.fillRect(x + 16, y + 14, 4, 4);
        }
      }
      if (id === BLOCK.CRAFTING_TABLE) {
        ctx.fillStyle = "#4d2f18";
        ctx.fillRect(x + 4, y + 8, 24, 3);
        ctx.fillRect(x + 4, y + 18, 24, 2);
        ctx.fillStyle = "#d8b063";
        ctx.fillRect(x + 8, y + 5, 3, 20);
        ctx.fillRect(x + 16, y + 5, 2, 20);
        ctx.fillStyle = "#c7ced6";
        ctx.fillRect(x + 21, y + 10, 6, 2);
        ctx.fillRect(x + 24, y + 8, 2, 6);
      } else if (id === BLOCK.FURNACE) {
        const lit = this.furnaceState && this.furnaceState.active;
        ctx.fillStyle = "#1b1d22";
        ctx.fillRect(x + 7, y + 9, 18, 14);
        ctx.fillStyle = lit ? "#ff8b2a" : "#3c4048";
        ctx.fillRect(x + 11, y + 16, 10, 5);
        if (lit) {
          ctx.fillStyle = "rgba(255,139,42,0.25)";
          ctx.beginPath();
          ctx.arc(x + 16, y + 17, 24, 0, TWO_PI);
          ctx.fill();
          ctx.fillStyle = "rgba(190,200,210,0.28)";
          ctx.fillRect(x + 10, y + 3 + Math.sin(performance.now() / 130) * 2, 4, 4);
          ctx.fillRect(x + 18, y + 1 + Math.sin(performance.now() / 160) * 2, 5, 5);
        }
      } else if (id === BLOCK.CHEST) {
        ctx.fillStyle = "#5e3518";
        ctx.fillRect(x + 4, y + 13, 24, 3);
        ctx.fillStyle = "#d39a4a";
        ctx.fillRect(x + 6, y + 7, 20, 6);
        ctx.fillRect(x + 6, y + 17, 20, 9);
        ctx.fillStyle = "#ffcc59";
        ctx.fillRect(x + 14, y + 14, 5, 6);
      } else if (id === BLOCK.TORCH) {
        ctx.fillStyle = "#673b19";
        ctx.fillRect(x + 14, y + 13, 4, 17);
        const flicker = Math.sin(performance.now() / 80 + x) * 2;
        ctx.fillStyle = "rgba(255,158,47,0.35)";
        ctx.beginPath();
        ctx.arc(x + 16, y + 10, 15 + flicker, 0, TWO_PI);
        ctx.fill();
        ctx.fillStyle = "#ffd552";
        ctx.fillRect(x + 11, y + 5 + flicker * 0.25, 10, 10);
        ctx.fillStyle = "#fff4a8";
        ctx.fillRect(x + 14, y + 7, 4, 4);
      } else if (id === BLOCK.FLOWER) {
        ctx.fillStyle = "#2d8434";
        ctx.fillRect(x + 15, y + 13, 2, 18);
        ctx.fillStyle = "#bf4cff";
        ctx.fillRect(x + 9, y + 8, 5, 5);
        ctx.fillRect(x + 17, y + 7, 5, 5);
        ctx.fillRect(x + 13, y + 13, 5, 5);
      } else if (id === BLOCK.GRASS_DECOR) {
        ctx.fillStyle = "#d8c46a";
        ctx.fillRect(x + 8, y + 14, 3, 16);
        ctx.fillRect(x + 16, y + 10, 3, 20);
        ctx.fillRect(x + 24, y + 16, 3, 14);
      } else if (id === BLOCK.WATER || id === BLOCK.LAVA) {
        const wave = 6 + Math.sin((x + performance.now() / 8) / 13) * 2;
        ctx.fillStyle = id === BLOCK.WATER ? "rgba(180,230,255,0.28)" : "rgba(255,230,100,0.38)";
        ctx.fillRect(x, y + wave, TILE, 8);
        if (id === BLOCK.LAVA) {
          ctx.fillStyle = "rgba(255,90,20,0.18)";
          ctx.beginPath();
          ctx.arc(x + 16, y + 16, 30, 0, TWO_PI);
          ctx.fill();
        }
      } else if (id === BLOCK.PORTAL_FRAME) {
        ctx.fillStyle = "#cf86ff";
        ctx.fillRect(x + 5, y + 5, 22, 4);
        ctx.fillRect(x + 5, y + 23, 22, 4);
      }
      ctx.globalAlpha = 1;
    }

    drawPlacementPreview(ctx) {
      const held = this.getSelectedItem();
      if (!held || !ITEMS[held.id].place || this.inventoryOpen) return;
      const tx = Math.floor(this.mouse.wx / TILE);
      const ty = Math.floor(this.mouse.wy / TILE);
      if (!this.inWorld(tx, ty)) return;
      const valid = this.canPlaceBlock(ITEMS[held.id].place, tx, ty);
      const blockId = ITEMS[held.id].place;
      ctx.globalAlpha = 0.5;
      const texture = this.blockTextureFor(blockId);
      if (texture) {
        if (this.textureFor("block." + blockId)) this.drawTextureImage(ctx, texture, tx * TILE, ty * TILE, TILE, TILE);
        else ctx.drawImage(texture, tx * TILE, ty * TILE);
      }
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = valid ? "#3cff7a" : "#ff4444";
      ctx.fillRect(tx * TILE, ty * TILE, TILE, TILE);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = valid ? "#89ffad" : "#ff9090";
      ctx.strokeRect(tx * TILE + 1, ty * TILE + 1, TILE - 2, TILE - 2);
      ctx.globalAlpha = 1;
    }

    drawMiningProgress(ctx) {
      if (!this.mining) return;
      const b = BLOCKS[this.getBlock(this.mining.x, this.mining.y)];
      if (!b || !b.hardness) return;
      const x = this.mining.x * TILE;
      const y = this.mining.y * TILE;
      const pct = clamp(this.mining.progress / b.hardness, 0, 1);
      ctx.strokeStyle = "rgba(0,0,0,0.65)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 7, y + 7);
      ctx.lineTo(x + 25, y + 25);
      ctx.moveTo(x + 25, y + 7);
      ctx.lineTo(x + 7, y + 25);
      if (pct > 0.45) {
        ctx.moveTo(x + 16, y + 3);
        ctx.lineTo(x + 16, y + 29);
      }
      if (pct > 0.75) {
        ctx.moveTo(x + 3, y + 16);
        ctx.lineTo(x + 29, y + 16);
      }
      ctx.stroke();
      ctx.fillStyle = "#111827";
      ctx.fillRect(x, y - 8, TILE, 5);
      ctx.fillStyle = "#fff06b";
      ctx.fillRect(x, y - 8, TILE * pct, 5);
    }

    drawDrop(ctx, d) {
      ctx.fillStyle = "rgba(0,0,0,0.25)";
      ctx.fillRect(d.x - 7, d.y + 7, 14, 4);
      this.drawMiniItem(ctx, d.id, d.x - 7, d.y - 7 + Math.sin(d.age * 5) * 2, 14);
    }

    drawParticle(ctx, p) {
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
      ctx.globalAlpha = 1;
    }

    drawEntities(ctx) {
      const off = this.cameraOffset();
      ctx.save();
      ctx.translate(Math.floor(off.x), Math.floor(off.y));
      for (const pr of this.projectiles) {
        ctx.fillStyle = pr.color;
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, pr.r, 0, TWO_PI);
        ctx.fill();
      }
      for (const e of this.enemies) this.drawEnemy(ctx, e);
      this.drawPlayer(ctx);
      this.drawWanderer(ctx);
      if (this.settings.showDamageNumbers) {
        for (const n of this.damageNumbers) {
          ctx.globalAlpha = clamp(n.life / 0.8, 0, 1);
          ctx.fillStyle = n.color;
          ctx.font = "bold 14px monospace";
          ctx.fillText(n.text, n.x, n.y);
          ctx.globalAlpha = 1;
        }
      }
      ctx.restore();
    }

    drawPlayer(ctx) {
      const p = this.player;
      if (p.invuln > 0 && Math.floor(performance.now() / 80) % 2 === 0) return;
      const moving = Math.abs(p.vx) > 20;
      const bob = p.grounded && moving ? Math.sin(performance.now() / 80) * 2 : 0;
      const hurt = p.recentDamage > 0 ? Math.sin(performance.now() / 45) > 0 : false;
      const armorColor = this.playerArmorColor();
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      ctx.fillRect(p.x + 1, p.y + p.h - 2, p.w + 6, 5);
      const skin = this.textureFor("entity.player");
      if (skin) {
        this.drawTexturedPlayer(ctx, skin, p, bob, hurt, armorColor);
        if ((p.spawnProtection || 0) > 0) {
          ctx.strokeStyle = "rgba(120,210,255,0.65)";
          ctx.strokeRect(p.x - 4, p.y - 4, p.w + 12, p.h + 8);
        }
        const held = this.getSelectedItem();
        if (held) {
          const hx = p.x + (p.facing > 0 ? 25 : -13);
          const hy = p.y + 18 + bob;
          this.drawMiniItem(ctx, held.id, hx, hy, 12);
        }
        this.drawPlayerShield(ctx, p, bob);
        return;
      }
      ctx.fillStyle = hurt ? "#ffd1d1" : "#d79b72";
      ctx.fillRect(p.x + 5, p.y + 2 + bob, p.w - 2, 16);
      ctx.fillStyle = "#4a2a1a";
      ctx.fillRect(p.x + 4, p.y + 1 + bob, p.w, 5);
      ctx.fillRect(p.x + 5, p.y + 4 + bob, 4, 5);
      ctx.fillStyle = armorColor || "#365a8c";
      ctx.fillRect(p.x + 3, p.y + 16 + bob, p.w + 2, 19);
      ctx.fillStyle = armorColor ? "rgba(255,255,255,0.22)" : "#4f73aa";
      ctx.fillRect(p.x + 7, p.y + 19 + bob, 6, 12);
      ctx.fillStyle = "#23324a";
      ctx.fillRect(p.x + 5, p.y + 34, 7, 12 + Math.max(0, bob));
      ctx.fillRect(p.x + 17, p.y + 34, 7, 12 - Math.min(0, bob));
      ctx.fillStyle = "#1d2534";
      const eyeX = p.facing > 0 ? p.x + 19 : p.x + 8;
      ctx.fillRect(eyeX, p.y + 8 + bob, 3, 3);
      if ((p.spawnProtection || 0) > 0) {
        ctx.strokeStyle = "rgba(120,210,255,0.65)";
        ctx.strokeRect(p.x - 4, p.y - 4, p.w + 12, p.h + 8);
      }
      const held = this.getSelectedItem();
      if (held) {
        const hx = p.x + (p.facing > 0 ? 25 : -13);
        const hy = p.y + 18 + bob;
        this.drawMiniItem(ctx, held.id, hx, hy, 12);
      }
      this.drawPlayerShield(ctx, p, bob);
    }

    drawPlayerShield(ctx, p, bob) {
      if (!this.offhand || !this.isShieldItem(this.offhand.id)) return;
      const active = this.isBlockingWithShield();
      const size = active ? 18 : 13;
      const x = active ? p.x + (p.facing > 0 ? p.w + 2 : -size - 2) : p.x + (p.facing > 0 ? -9 : p.w + 2);
      const y = p.y + (active ? 15 : 20) + bob;
      ctx.save();
      if (!active) ctx.globalAlpha = 0.78;
      this.drawItemIcon(ctx, this.offhand.id, x, y, size);
      if (active && this.shieldBlock && this.shieldBlock.flash > 0) {
        ctx.strokeStyle = "rgba(190,230,255,0.9)";
        ctx.strokeRect(x - 2, y - 2, size + 4, size + 4);
      }
      ctx.restore();
    }

    drawTexturedPlayer(ctx, skin, p, bob, hurt, armorColor) {
      const iw = skin.naturalWidth || skin.width || 64;
      const ih = skin.naturalHeight || skin.height || 64;
      if (iw < 32 || ih < 32) {
        this.drawTextureFit(ctx, skin, p.x - 2, p.y, p.w + 8, p.h, 0);
        return;
      }
      ctx.save();
      this.applyTextureSmoothing(ctx);
      if (hurt) ctx.globalAlpha = 0.55;
      const draw = (sx, sy, sw, sh, dx, dy, dw, dh) => ctx.drawImage(skin, sx, sy, sw, sh, Math.round(dx), Math.round(dy), Math.round(dw), Math.round(dh));
      draw(8, 8, 8, 8, p.x + 5, p.y + 2 + bob, 16, 16);
      draw(20, 20, 8, 12, p.x + 7, p.y + 18 + bob, 14, 19);
      draw(44, 20, 4, 12, p.x + (p.facing > 0 ? 21 : 1), p.y + 18 + bob, 7, 18);
      draw(4, 20, 4, 12, p.x + (p.facing > 0 ? 0 : 22), p.y + 18 + bob, 7, 18);
      draw(20, 52, 4, 12, p.x + 7, p.y + 35, 7, 13);
      draw(4, 20, 4, 12, p.x + 16, p.y + 35, 7, 13);
      if (armorColor) {
        ctx.globalAlpha = 0.32;
        ctx.fillStyle = armorColor;
        ctx.fillRect(p.x + 5, p.y + 17 + bob, p.w - 1, 19);
        ctx.globalAlpha = hurt ? 0.55 : 1;
      }
      ctx.restore();
    }

    playerArmorColor() {
      const worn = Object.values(this.armor).filter(Boolean).map(s => s.id).join(" ");
      if (worn.includes("shadow")) return "#231832";
      if (worn.includes("crystal")) return "#5bbfe0";
      if (worn.includes("gold")) return "#dcb648";
      if (worn.includes("iron")) return "#aeb8bf";
      if (worn.includes("copper")) return "#b76c3f";
      if (worn.includes("leather")) return "#7b4a2e";
      return "";
    }

    drawEnemy(ctx, e) {
      const hurt = e.hurt > 0;
      ctx.fillStyle = "rgba(0,0,0,0.24)";
      ctx.fillRect(e.x + 3, e.y + e.h - 2, e.w, 5);
      const texture = this.entityTextureFor(e.type);
      if (texture) {
        this.drawTextureFit(ctx, texture, e.x - e.w * 0.08, e.y - e.h * 0.12, e.w * 1.16, e.h * 1.16, 0);
        if (hurt) {
          ctx.fillStyle = "rgba(255,255,255,0.45)";
          ctx.fillRect(e.x, e.y, e.w, e.h);
        }
      } else {
        ctx.fillStyle = hurt ? "#ffffff" : e.color;
        if (e.type === "slime" || e.type === "kingSlime") this.drawSlimeSprite(ctx, e, hurt);
        else if (e.type === "bat") this.drawBatSprite(ctx, e, hurt);
        else if (e.type === "boar" || e.type === "deer" || e.type === "sheep" || e.type === "chicken") this.drawAnimalSprite(ctx, e, hurt);
        else if (e.ai === "flyer" || e.ai === "shooter" || e.ai === "bossDragon") this.drawFlyingEnemySprite(ctx, e, hurt);
        else this.drawMonsterSprite(ctx, e, hurt);
        ctx.fillStyle = "#11131c";
        ctx.fillRect(e.x + (e.facing > 0 ? e.w - 10 : 6), e.y + 8, 4, 4);
      }
      if (e.hp < e.maxHp || e.boss) {
        const pct = clamp(e.hp / e.maxHp, 0, 1);
        ctx.fillStyle = "#151923";
        ctx.fillRect(e.x, e.y - 10, e.w, 5);
        ctx.fillStyle = e.boss ? "#d946ef" : "#ff5b5b";
        ctx.fillRect(e.x, e.y - 10, e.w * pct, 5);
      }
    }

    drawSlimeSprite(ctx, e, hurt) {
      const bounce = Math.sin(performance.now() / 120 + e.x) * 3;
      ctx.fillStyle = hurt ? "#ffffff" : e.color;
      ctx.fillRect(e.x + e.w * 0.12, e.y + e.h * 0.22 + bounce, e.w * 0.76, e.h * 0.62);
      ctx.fillStyle = "rgba(255,255,255,0.25)";
      ctx.fillRect(e.x + e.w * 0.25, e.y + e.h * 0.32 + bounce, e.w * 0.18, e.h * 0.12);
    }

    drawBatSprite(ctx, e, hurt) {
      ctx.fillStyle = hurt ? "#ffffff" : e.color;
      const flap = Math.sin(performance.now() / 80) * 5;
      ctx.fillRect(e.x + e.w * 0.35, e.y + e.h * 0.28, e.w * 0.3, e.h * 0.42);
      ctx.beginPath();
      ctx.moveTo(e.x + e.w * 0.38, e.y + e.h * 0.42);
      ctx.lineTo(e.x - e.w * 0.35, e.y + e.h * 0.22 + flap);
      ctx.lineTo(e.x + e.w * 0.08, e.y + e.h * 0.62);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(e.x + e.w * 0.62, e.y + e.h * 0.42);
      ctx.lineTo(e.x + e.w * 1.35, e.y + e.h * 0.22 - flap);
      ctx.lineTo(e.x + e.w * 0.92, e.y + e.h * 0.62);
      ctx.closePath();
      ctx.fill();
    }

    drawAnimalSprite(ctx, e, hurt) {
      ctx.fillStyle = hurt ? "#ffffff" : e.color;
      ctx.fillRect(e.x + 3, e.y + e.h * 0.38, e.w - 6, e.h * 0.38);
      ctx.fillRect(e.x + (e.facing > 0 ? e.w - 7 : 1), e.y + e.h * 0.22, 10, 11);
      ctx.fillStyle = "#3b2418";
      ctx.fillRect(e.x + 7, e.y + e.h * 0.75, 4, 8);
      ctx.fillRect(e.x + e.w - 11, e.y + e.h * 0.75, 4, 8);
    }

    drawFlyingEnemySprite(ctx, e, hurt) {
      ctx.fillStyle = hurt ? "#ffffff" : e.color;
      ctx.fillRect(e.x, e.y + e.h * 0.3, e.w, e.h * 0.48);
      ctx.fillRect(e.x - e.w * 0.3, e.y + e.h * 0.38, e.w * 0.35, e.h * 0.25);
      ctx.fillRect(e.x + e.w * 0.95, e.y + e.h * 0.38, e.w * 0.35, e.h * 0.25);
      ctx.fillStyle = "rgba(150,245,255,0.35)";
      ctx.fillRect(e.x + e.w * 0.25, e.y + e.h * 0.15, e.w * 0.5, e.h * 0.18);
    }

    drawMonsterSprite(ctx, e, hurt) {
      ctx.fillStyle = hurt ? "#ffffff" : e.color;
      ctx.fillRect(e.x + 3, e.y + 4, e.w - 6, e.h - 4);
      ctx.fillStyle = "rgba(0,0,0,0.25)";
      ctx.fillRect(e.x + 5, e.y + e.h * 0.6, e.w - 10, 4);
      ctx.fillStyle = e.type.includes("shadow") || e.type === "nightStalker" ? "#bf7bff" : "#fff06b";
      ctx.fillRect(e.x + (e.facing > 0 ? e.w - 11 : 7), e.y + 11, 3, 3);
    }

    drawWanderer(ctx) {
      if (this.isNight()) return;
      const x = this.spawnPoint.x + 180;
      const y = this.spawnPoint.y + 8;
      if (Math.abs(x - this.player.x) > 1000) return;
      const texture = this.textureFor("entity.wanderer");
      if (texture) {
        this.drawTextureFit(ctx, texture, x - 4, y - 2, 28, 44, 0);
        ctx.fillStyle = "#f0d36c";
        ctx.fillText("Wanderer", x - 22, y - 8);
        return;
      }
      ctx.fillStyle = "#6d5437";
      ctx.fillRect(x, y + 10, 20, 30);
      ctx.fillStyle = "#d0a078";
      ctx.fillRect(x + 3, y, 14, 14);
      ctx.fillStyle = "#f0d36c";
      ctx.fillText("Wanderer", x - 22, y - 8);
    }

    drawWeather(ctx) {
      if (this.weather === "Clear") return;
      ctx.strokeStyle = this.weather === "Storm" ? "rgba(190,210,255,0.55)" : "rgba(160,210,255,0.45)";
      ctx.lineWidth = 1;
      const time = performance.now() / 12;
      for (let i = 0; i < (this.weather === "Storm" ? 95 : 55); i++) {
        const x = (i * 37 + time * 7) % W;
        const y = (i * 71 + time * 15) % H;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 8, y + 20);
        ctx.stroke();
      }
      if (this.weather === "Storm" && Math.floor(performance.now() / 1700) % 8 === 0) {
        ctx.fillStyle = "rgba(230,240,255,0.14)";
        ctx.fillRect(0, 0, W, H);
      }
    }

    drawLighting(ctx) {
      const darkness = this.isNight() ? 0.46 : (this.player.y / TILE > 58 ? 0.28 : 0);
      const weatherDark = this.weather === "Storm" ? 0.18 : this.weather === "Rain" ? 0.08 : 0;
      const totalDark = clamp(darkness + weatherDark + (this.player.y / TILE > 75 ? 0.18 : 0), 0, 0.72);
      if (totalDark <= 0.01) return;
      ctx.save();
      ctx.fillStyle = "rgba(6,8,18," + totalDark + ")";
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "destination-out";
      const lights = [{ x: this.player.x + this.player.w / 2 - this.camera.x, y: this.player.y + this.player.h / 2 - this.camera.y, r: 105 + (this.activeBuffs.light ? 90 : 0) }];
      const startX = Math.max(0, Math.floor(this.camera.x / TILE) - 2);
      const endX = Math.min(WORLD_W - 1, Math.floor((this.camera.x + W) / TILE) + 2);
      const startY = Math.max(0, Math.floor(this.camera.y / TILE) - 2);
      const endY = Math.min(WORLD_H - 1, Math.floor((this.camera.y + H) / TILE) + 2);
      for (let y = startY; y <= endY; y++) {
        for (let x = startX; x <= endX; x++) {
          const b = BLOCKS[this.getBlock(x, y)];
          if (b && b.light) lights.push({ x: x * TILE + 16 - this.camera.x, y: y * TILE + 16 - this.camera.y, r: b.light });
        }
      }
      for (const l of lights) {
        const g = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r);
        g.addColorStop(0, "rgba(255,255,255,0.95)");
        g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(l.x, l.y, l.r, 0, TWO_PI);
        ctx.fill();
      }
      ctx.restore();
    }

    drawUI(ctx) {
      this.drawSurvivalHud(ctx);
      this.drawHotbar(ctx);
      if (this.settings.showObjectives) this.drawObjective(ctx);
      this.drawInteractionPrompt(ctx);
      this.drawNotifications(ctx);
      this.drawBossBar(ctx);
      this.drawMobileControls(ctx);
      if (this.settings.showCoordinates && this.player) {
        const coordY = this.settings.hudPosition === "Top Left" ? 132 : 108;
        ctx.fillStyle = "rgba(0,0,0,0.5)";
        ctx.fillRect(22, coordY, 170, 20);
        ctx.fillStyle = "#e6eefc";
        ctx.font = "12px monospace";
        ctx.fillText("X " + Math.floor(this.player.x / TILE) + "  Y " + Math.floor(this.player.y / TILE), 30, coordY + 14);
      }
      if (this.settings.showFps) {
        ctx.fillStyle = "#fff";
        ctx.font = "12px monospace";
        ctx.fillText("FPS " + this.fps, 820, 96);
      }
    }

    drawMobileControls(ctx) {
      if (!this.usingMobileControls() || this.state !== "playing" || this.inventoryOpen) return;
      const layout = this.mobileControlLayout();
      const alpha = clamp(Number(this.settings.mobileButtonOpacity) || 0.72, 0.45, 0.95);
      ctx.save();
      const stick = this.touch && this.touch.joystick && this.touch.joystick.active ? this.touch.joystick : null;
      const joy = layout.joystick;
      const cx = stick && this.settings.joystickMode === "Floating" ? stick.startX : joy.cx;
      const cy = stick && this.settings.joystickMode === "Floating" ? stick.startY : joy.cy;
      const knobX = stick ? stick.x : cx;
      const knobY = stick ? stick.y : cy;
      ctx.globalAlpha = alpha * 0.72;
      ctx.fillStyle = "rgba(8,13,24,0.82)";
      ctx.beginPath();
      ctx.arc(cx, cy, joy.r, 0, TWO_PI);
      ctx.fill();
      ctx.strokeStyle = stick ? "#fff0a0" : "#7f92b4";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = stick ? "rgba(255,230,120,0.86)" : "rgba(118,142,178,0.72)";
      ctx.beginPath();
      ctx.arc(knobX, knobY, Math.max(14, joy.r * 0.34), 0, TWO_PI);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.52)";
      ctx.stroke();

      for (const b of layout.buttons) {
        const pressed = !!(this.touch && this.touch.buttons && this.touch.buttons[b.action]);
        const enabled = this.mobileButtonEnabled(b.action);
        this.drawMobileButton(ctx, b, pressed, enabled, alpha);
      }
      this.drawMobileAimReticle(ctx);
      this.drawMobileHelpHints(ctx);
      ctx.restore();
    }

    mobileButtonEnabled(action) {
      if (action === "place") {
        const held = this.getSelectedItem();
        const data = held ? ITEMS[held.id] : null;
        return !!(data && (data.place || data.type === "Food" || data.type === "Consumable"));
      }
      if (action === "shield") return !!this.getOffhandShield();
      return true;
    }

    drawMobileButton(ctx, b, pressed, enabled, alpha) {
      ctx.save();
      ctx.globalAlpha = enabled ? alpha : alpha * 0.42;
      const radius = Math.min(12, b.w * 0.22);
      const x = Math.round(b.x + (pressed ? 2 : 0));
      const y = Math.round(b.y + (pressed ? 2 : 0));
      ctx.fillStyle = pressed ? "rgba(255,226,102,0.9)" : b.primary ? "rgba(35,48,73,0.93)" : "rgba(13,20,34,0.88)";
      this.roundRect(ctx, x, y, b.w, b.h, radius);
      ctx.fill();
      ctx.strokeStyle = pressed ? "#fff7b0" : enabled ? "#9fb6db" : "#526178";
      ctx.lineWidth = pressed ? 2 : 1;
      ctx.stroke();
      ctx.fillStyle = pressed ? "#1e2638" : "#edf4ff";
      this.drawMobileButtonIcon(ctx, b.icon, x + b.w / 2, y + b.h / 2 - 3, Math.min(26, b.w * 0.42));
      ctx.font = "bold 9px monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = pressed ? "#1e2638" : "#dbe8ff";
      ctx.fillText(b.label, x + b.w / 2, y + b.h - 8);
      ctx.textAlign = "left";
      ctx.restore();
    }

    drawMobileButtonIcon(ctx, icon, cx, cy, size) {
      const s = size / 24;
      ctx.save();
      ctx.lineWidth = Math.max(2, Math.round(s * 2));
      ctx.strokeStyle = ctx.fillStyle;
      if (icon === "pause") {
        ctx.fillRect(cx - 7 * s, cy - 9 * s, 5 * s, 18 * s);
        ctx.fillRect(cx + 2 * s, cy - 9 * s, 5 * s, 18 * s);
      } else if (icon === "up") {
        ctx.beginPath();
        ctx.moveTo(cx, cy - 11 * s);
        ctx.lineTo(cx - 10 * s, cy + 4 * s);
        ctx.lineTo(cx - 3 * s, cy + 4 * s);
        ctx.lineTo(cx - 3 * s, cy + 12 * s);
        ctx.lineTo(cx + 3 * s, cy + 12 * s);
        ctx.lineTo(cx + 3 * s, cy + 4 * s);
        ctx.lineTo(cx + 10 * s, cy + 4 * s);
        ctx.closePath();
        ctx.fill();
      } else if (icon === "block") {
        ctx.fillRect(cx - 9 * s, cy - 7 * s, 18 * s, 16 * s);
        ctx.strokeRect(cx - 9 * s, cy - 7 * s, 18 * s, 16 * s);
        ctx.fillStyle = "rgba(255,255,255,0.25)";
        ctx.fillRect(cx - 6 * s, cy - 5 * s, 7 * s, 4 * s);
      } else if (icon === "shield") {
        ctx.beginPath();
        ctx.moveTo(cx, cy - 11 * s);
        ctx.lineTo(cx + 10 * s, cy - 6 * s);
        ctx.lineTo(cx + 8 * s, cy + 6 * s);
        ctx.lineTo(cx, cy + 13 * s);
        ctx.lineTo(cx - 8 * s, cy + 6 * s);
        ctx.lineTo(cx - 10 * s, cy - 6 * s);
        ctx.closePath();
        ctx.fill();
      } else if (icon === "bag") {
        ctx.strokeRect(cx - 9 * s, cy - 5 * s, 18 * s, 15 * s);
        ctx.beginPath();
        ctx.arc(cx, cy - 5 * s, 6 * s, Math.PI, 0);
        ctx.stroke();
      } else if (icon === "quest") {
        ctx.fillRect(cx - 8 * s, cy - 10 * s, 16 * s, 20 * s);
        ctx.fillStyle = "rgba(0,0,0,0.35)";
        ctx.fillRect(cx - 5 * s, cy - 5 * s, 10 * s, 2 * s);
        ctx.fillRect(cx - 5 * s, cy, 7 * s, 2 * s);
      } else if (icon === "drop") {
        ctx.beginPath();
        ctx.arc(cx, cy - 3 * s, 8 * s, 0, TWO_PI);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx, cy + 5 * s);
        ctx.lineTo(cx, cy + 13 * s);
        ctx.moveTo(cx - 5 * s, cy + 8 * s);
        ctx.lineTo(cx, cy + 13 * s);
        ctx.lineTo(cx + 5 * s, cy + 8 * s);
        ctx.stroke();
      } else if (icon === "save") {
        ctx.fillRect(cx - 9 * s, cy - 10 * s, 18 * s, 20 * s);
        ctx.fillStyle = "rgba(0,0,0,0.38)";
        ctx.fillRect(cx - 5 * s, cy - 7 * s, 10 * s, 5 * s);
        ctx.fillRect(cx - 5 * s, cy + 3 * s, 10 * s, 7 * s);
      } else if (icon === "dash") {
        ctx.beginPath();
        ctx.moveTo(cx - 10 * s, cy - 6 * s);
        ctx.lineTo(cx + 7 * s, cy - 6 * s);
        ctx.moveTo(cx - 5 * s, cy);
        ctx.lineTo(cx + 10 * s, cy);
        ctx.moveTo(cx - 11 * s, cy + 6 * s);
        ctx.lineTo(cx + 4 * s, cy + 6 * s);
        ctx.stroke();
      } else if (icon === "hand") {
        ctx.fillRect(cx - 6 * s, cy - 8 * s, 5 * s, 16 * s);
        ctx.fillRect(cx, cy - 10 * s, 5 * s, 18 * s);
        ctx.fillRect(cx + 6 * s, cy - 5 * s, 5 * s, 12 * s);
        ctx.fillRect(cx - 7 * s, cy + 5 * s, 16 * s, 8 * s);
      } else {
        ctx.beginPath();
        ctx.moveTo(cx - 9 * s, cy + 10 * s);
        ctx.lineTo(cx + 9 * s, cy - 8 * s);
        ctx.moveTo(cx + 3 * s, cy - 10 * s);
        ctx.lineTo(cx + 11 * s, cy - 2 * s);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawMobileAimReticle(ctx) {
      if (!this.touch || !this.touch.targetScreen) return;
      const held = this.getSelectedItem();
      const sx = this.touch.targetScreen.x;
      const sy = this.touch.targetScreen.y;
      if (!held && !this.touch.worldMining && !this.touch.buttons.attack) return;
      ctx.save();
      ctx.globalAlpha = 0.65;
      ctx.strokeStyle = "#fff0a0";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx - 8, sy);
      ctx.lineTo(sx + 8, sy);
      ctx.moveTo(sx, sy - 8);
      ctx.lineTo(sx, sy + 8);
      ctx.stroke();
      ctx.restore();
    }

    drawMobileHelpHints(ctx) {
      if (!this.settings.mobileShowHelp) return;
      if (this.viewport && this.viewport.portrait && this.settings.mobileShowRotateWarning) {
        ctx.fillStyle = "rgba(6,10,18,0.78)";
        ctx.fillRect(W / 2 - 145, 116, 290, 34);
        ctx.strokeStyle = "#ffd86b";
        ctx.strokeRect(W / 2 - 145, 116, 290, 34);
        ctx.fillStyle = "#fff7bf";
        ctx.font = "bold 12px monospace";
        ctx.textAlign = "center";
        ctx.fillText("Rotate to landscape for the best mobile view", W / 2, 138);
        ctx.textAlign = "left";
      }
      if (this.dayNumber === 1 && performance.now() < 24000) {
        ctx.fillStyle = "rgba(6,10,18,0.58)";
        ctx.fillRect(W / 2 - 164, H - 122, 328, 20);
        ctx.fillStyle = "#e9f2ff";
        ctx.font = "11px monospace";
        ctx.textAlign = "center";
        ctx.fillText("Hold Mine on blocks, Place with a block selected, tap Bag to craft.", W / 2, H - 108);
        ctx.textAlign = "left";
      }
    }

    roundRect(ctx, x, y, w, h, r) {
      const radius = Math.min(r || 8, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + w - radius, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
      ctx.lineTo(x + w, y + h - radius);
      ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
      ctx.lineTo(x + radius, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
    }

    drawInteractionPrompt(ctx) {
      if (this.inventoryOpen || this.state !== "playing" || !this.player) return;
      const station = this.nearestStation();
      if (!station) return;
      const label = station.station === "chest" ? "open Chest" : station.station === "portal" ? "activate Portal" : "use " + station.block.name;
      const text = (this.usingMobileControls() ? "Tap Use to " : "Press F to ") + label;
      ctx.font = "bold 13px monospace";
      const w = ctx.measureText(text).width + 30;
      const x = W / 2 - w / 2;
      const y = H - 150;
      ctx.fillStyle = "rgba(6,9,16,0.82)";
      ctx.fillRect(x, y, w, 28);
      ctx.strokeStyle = "#ffd86b";
      ctx.strokeRect(x, y, w, 28);
      ctx.fillStyle = "#fff7b0";
      ctx.fillText(text, x + 15, y + 18);
    }

    drawSurvivalHud(ctx) {
      if (!this.player) return;
      const mode = this.settings.hudPosition || "Classic Bottom";
      if (mode === "Top Left") {
        this.drawTopLeftSurvivalHud(ctx);
      } else if (mode === "Compact") {
        this.drawCompactSurvivalHud(ctx);
      } else {
        this.drawBottomSurvivalHud(ctx);
      }
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.fillRect(22, mode === "Top Left" ? 104 : 18, 160, 20);
      ctx.fillStyle = "#fff";
      ctx.font = "13px monospace";
      ctx.fillText((this.isNight() ? "Night " : "Day ") + this.dayNumber + " | " + this.weather, 30, mode === "Top Left" ? 119 : 33);
    }

    drawBottomSurvivalHud(ctx) {
      const layout = this.hotbarLayout();
      const scale = layout.scale;
      const icon = Math.round(14 * scale);
      const gap = Math.max(2, Math.round(3 * scale));
      const rowY = layout.y - Math.round(62 * scale);
      const rowStep = size => size + gap + Math.max(1, Math.round(1 * scale));
      const armorY = rowY - this.healthHeartRows() * rowStep(icon);
      const heartX = Math.round(W / 2 - 194 * scale);
      const hungerX = Math.round(W / 2 + 26 * scale);
      if (this.settings.showArmorBar !== false) this.drawArmorIconRow(ctx, heartX, armorY, icon, gap);
      this.drawHeartIconRows(ctx, heartX, rowY, icon, gap, -1);
      this.drawHungerIconRow(ctx, hungerX, rowY, icon, gap);
      if (this.settings.showXPBar !== false) this.drawXPBar(ctx, layout.x + 2, layout.y - Math.round(25 * scale), layout.size * 9 - 8, Math.max(6, Math.round(7 * scale)));
    }

    drawTopLeftSurvivalHud(ctx) {
      const scale = this.hudScale();
      const icon = Math.round(14 * scale);
      const gap = Math.max(2, Math.round(3 * scale));
      const x = 22;
      let y = 18;
      if (this.settings.showArmorBar !== false) {
        this.drawArmorIconRow(ctx, x, y, icon, gap);
        y += Math.round(18 * scale);
      }
      this.drawHeartIconRows(ctx, x, y, icon, gap, 1);
      y += this.healthHeartRows() * (icon + gap + Math.max(1, Math.round(1 * scale)));
      this.drawHungerIconRow(ctx, x, y, icon, gap);
      if (this.settings.showXPBar !== false) this.drawXPBar(ctx, x, y + Math.round(22 * scale), Math.round(182 * scale), Math.max(6, Math.round(7 * scale)));
    }

    drawCompactSurvivalHud(ctx) {
      const scale = Math.min(this.hudScale(), 1.25);
      const x = 22;
      const y = 46;
      const hp = Math.ceil(this.player.health) + "/" + this.player.maxHealth;
      const hunger = Math.floor(this.player.hunger) + "%";
      const armor = this.calculateArmorPoints();
      this.drawPixelPanel(ctx, x, y, Math.round(214 * scale), Math.round(54 * scale), "rgba(5,8,15,0.72)", "#5d6f8a");
      this.drawHeartIcon(ctx, x + 10, y + 10, Math.round(14 * scale), "full", { flash: this.player.recentDamage > 0 });
      this.drawHungerIcon(ctx, x + 10, y + 30, Math.round(14 * scale), "full", { low: this.player.hunger <= 20 });
      this.drawArmorIcon(ctx, x + 112, y + 10, Math.round(14 * scale), armor > 0 ? "full" : "empty", {});
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 12px monospace";
      ctx.fillText("HP " + hp, x + 30, y + 22);
      ctx.fillText("Food " + hunger, x + 30, y + 42);
      ctx.fillText("Armor " + armor, x + 132, y + 22);
      if (this.settings.showXPBar !== false) this.drawXPBar(ctx, x + 112, y + 36, Math.round(92 * scale), 6);
    }

    drawHeartIconRows(ctx, x, y, size, gap, direction) {
      const p = this.player;
      const total = Math.max(10, Math.ceil((p.maxHealth || 100) / 10));
      const perRow = 10;
      const step = size + gap + 1;
      const rowDirection = direction === -1 ? -1 : 1;
      const low = p.health <= Math.max(20, p.maxHealth * 0.2);
      const flash = p.recentDamage > 0 && Math.floor(performance.now() / 90) % 2 === 0;
      const glow = this.hudAnim && this.hudAnim.health > 0 && !flash;
      for (let i = 0; i < total; i++) {
        const row = Math.floor(i / perRow);
        const col = i % perRow;
        const filled = clamp(p.health - i * 10, 0, 10);
        const state = filled >= 9.5 ? "full" : filled > 0 ? "half" : "empty";
        const shake = low ? Math.sin(performance.now() / 45 + i) * 1.4 : 0;
        this.drawHeartIcon(ctx, x + col * (size + gap), y + row * step * rowDirection + shake, size, state, { flash, glow, poison: p.poison > 0, regen: !!this.activeBuffs.regen });
      }
      if (this.settings.showNumericHealth) {
        ctx.fillStyle = "#fff6d6";
        ctx.font = "bold 10px monospace";
        ctx.fillText(Math.ceil(p.health) + "/" + p.maxHealth, x + perRow * (size + gap) + 6, y + size - 2);
      }
    }

    drawHungerIconRow(ctx, x, y, size, gap) {
      const p = this.player;
      const low = p.hunger <= 25;
      const starving = p.hunger <= 0 && Math.floor(performance.now() / 120) % 2 === 0;
      const glow = this.hudAnim && this.hudAnim.hunger > 0;
      for (let i = 0; i < 10; i++) {
        const filled = clamp(p.hunger - i * 10, 0, 10);
        const state = filled >= 9.5 ? "full" : filled > 0 ? "half" : "empty";
        const shake = low ? Math.sin(performance.now() / 55 + i) * 1.2 : 0;
        this.drawHungerIcon(ctx, x + i * (size + gap), y + shake, size, state, { low, starving, glow });
      }
    }

    drawArmorIconRow(ctx, x, y, size, gap) {
      const points = this.calculateArmorPoints();
      if (points <= 0 && this.settings.showEmptyArmorIcons === false) return;
      for (let i = 0; i < 10; i++) {
        const filled = clamp(points - i * 2, 0, 2);
        const state = filled >= 2 ? "full" : filled > 0 ? "half" : "empty";
        this.drawArmorIcon(ctx, x + i * (size + gap), y, size, state, { active: points > 0 });
      }
    }

    drawXPBar(ctx, x, y, w, h) {
      const p = this.player;
      const need = Math.max(1, p.xpToNextLevel || this.getXPToNextLevel(p.playerLevel || 0));
      const pct = clamp((p.playerXP || 0) / need, 0, 1);
      const glow = this.hudAnim && (this.hudAnim.xp > 0 || this.hudAnim.level > 0);
      ctx.fillStyle = "rgba(4,8,8,0.84)";
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = glow ? "#c8ff78" : "#6ce05e";
      ctx.fillRect(x + 2, y + 2, Math.max(0, (w - 4) * pct), h - 4);
      ctx.fillStyle = "rgba(255,255,255,0.18)";
      ctx.fillRect(x + 2, y + 2, Math.max(0, (w - 4) * pct), 1);
      ctx.strokeStyle = glow ? "#e8ffad" : "#1a3320";
      ctx.strokeRect(x, y, w, h);
      const level = String(Math.floor(p.playerLevel || 0));
      ctx.font = "bold 15px monospace";
      ctx.textAlign = "center";
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(0,0,0,0.82)";
      ctx.strokeText(level, x + w / 2, y - 4);
      ctx.fillStyle = this.hudAnim && this.hudAnim.level > 0 ? "#fff3a8" : "#d8ff6b";
      ctx.fillText(level, x + w / 2, y - 4);
      ctx.lineWidth = 1;
      ctx.textAlign = "left";
    }

    drawHeartIcon(ctx, x, y, size, state, options) {
      const opt = options || {};
      const fill = opt.poison ? "#6fd06b" : opt.regen ? "#ff8fb3" : "#e65364";
      const stroke = opt.flash ? "#fff3f3" : "#5c1422";
      this.drawHeartShape(ctx, x, y, size, "empty", "#2a1420", "#6d2a39");
      if (state !== "empty") {
        ctx.save();
        if (state === "half") {
          ctx.beginPath();
          ctx.rect(x, y, size / 2, size);
          ctx.clip();
        }
        this.drawHeartShape(ctx, x, y, size, "full", opt.glow ? "#ffb1bf" : fill, stroke);
        ctx.restore();
      }
    }

    drawHeartShape(ctx, x, y, size, state, fill, stroke) {
      const s = size / 14;
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(x + 7 * s, y + 13 * s);
      ctx.lineTo(x + 2 * s, y + 8 * s);
      ctx.lineTo(x + 1 * s, y + 4 * s);
      ctx.lineTo(x + 4 * s, y + 2 * s);
      ctx.lineTo(x + 7 * s, y + 4 * s);
      ctx.lineTo(x + 10 * s, y + 2 * s);
      ctx.lineTo(x + 13 * s, y + 4 * s);
      ctx.lineTo(x + 12 * s, y + 8 * s);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = Math.max(1, Math.round(s));
      ctx.stroke();
      if (state === "full") {
        ctx.fillStyle = "rgba(255,255,255,0.28)";
        ctx.fillRect(Math.round(x + 4 * s), Math.round(y + 4 * s), Math.max(1, Math.round(2 * s)), Math.max(1, Math.round(2 * s)));
      }
    }

    drawHungerIcon(ctx, x, y, size, state, options) {
      const opt = options || {};
      const s = size / 14;
      ctx.fillStyle = "#2a2415";
      ctx.beginPath();
      ctx.arc(x + 6 * s, y + 7 * s, 5 * s, 0, TWO_PI);
      ctx.fill();
      ctx.fillStyle = "#161b20";
      ctx.beginPath();
      ctx.arc(x + 9 * s, y + 4 * s, 2 * s, 0, TWO_PI);
      ctx.fill();
      if (state !== "empty") {
        ctx.save();
        if (state === "half") {
          ctx.beginPath();
          ctx.rect(x, y, size / 2, size);
          ctx.clip();
        }
        ctx.fillStyle = opt.starving ? "#ff6978" : opt.glow ? "#ffe089" : "#efb650";
        ctx.beginPath();
        ctx.arc(x + 6 * s, y + 7 * s, 5 * s, 0, TWO_PI);
        ctx.fill();
        ctx.fillStyle = "#8b572c";
        ctx.fillRect(Math.round(x + 9 * s), Math.round(y + 8 * s), Math.max(2, Math.round(3 * s)), Math.max(1, Math.round(5 * s)));
        ctx.restore();
      }
      ctx.strokeStyle = opt.low ? "#ffcf6b" : "#5b4228";
      ctx.strokeRect(Math.round(x + 1 * s), Math.round(y + 2 * s), Math.round(11 * s), Math.round(11 * s));
    }

    drawArmorIcon(ctx, x, y, size, state, options) {
      const opt = options || {};
      const s = size / 14;
      const fill = opt.active ? "#b9c6d8" : "#263244";
      ctx.fillStyle = "#121822";
      ctx.beginPath();
      ctx.moveTo(x + 7 * s, y + 1 * s);
      ctx.lineTo(x + 12 * s, y + 3 * s);
      ctx.lineTo(x + 11 * s, y + 9 * s);
      ctx.lineTo(x + 7 * s, y + 13 * s);
      ctx.lineTo(x + 3 * s, y + 9 * s);
      ctx.lineTo(x + 2 * s, y + 3 * s);
      ctx.closePath();
      ctx.fill();
      if (state !== "empty") {
        ctx.save();
        if (state === "half") {
          ctx.beginPath();
          ctx.rect(x, y, size / 2, size);
          ctx.clip();
        }
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.moveTo(x + 7 * s, y + 2 * s);
        ctx.lineTo(x + 11 * s, y + 4 * s);
        ctx.lineTo(x + 10 * s, y + 9 * s);
        ctx.lineTo(x + 7 * s, y + 12 * s);
        ctx.lineTo(x + 4 * s, y + 9 * s);
        ctx.lineTo(x + 3 * s, y + 4 * s);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.strokeStyle = state === "empty" ? "#3c485c" : "#e7f0ff";
      ctx.stroke();
    }

    drawHotbar(ctx) {
      const layout = this.hotbarLayout();
      const size = layout.size;
      const startX = layout.x;
      const y = layout.y;
      if (this.settings.showOffhandSlot !== false) {
        const ox = startX - size - Math.round(10 * layout.scale);
        const hover = this.pointInBox(this.mouse.x, this.mouse.y, ox, y, size - 4, size - 4);
        this.drawSlotFrame(ctx, ox, y, size, this.isBlockingWithShield(), hover);
        if (this.offhand) this.drawStack(ctx, this.offhand, ox + Math.round(5 * layout.scale), y + Math.round(5 * layout.scale), size - Math.round(14 * layout.scale));
        else this.drawShieldPlaceholder(ctx, ox + Math.round(7 * layout.scale), y + Math.round(7 * layout.scale), size - Math.round(18 * layout.scale));
        if (this.shieldBlock && this.shieldBlock.cooldown > 0) {
          ctx.fillStyle = "rgba(10,16,28,0.72)";
          ctx.fillRect(ox, y, size - 4, (size - 4) * clamp(this.shieldBlock.cooldown / 0.9, 0, 1));
        }
        ctx.fillStyle = this.isBlockingWithShield() ? "#bde6ff" : "#e9edf7";
        ctx.font = "10px monospace";
        ctx.fillText("R", ox + 5, y + 11);
      }
      for (let i = 0; i < 9; i++) {
        const x = startX + i * size;
        const hover = this.pointInBox(this.mouse.x, this.mouse.y, x, y, size - 4, size - 4);
        this.drawSlotFrame(ctx, x, y, size, i === this.selectedHotbar, hover);
        this.drawStack(ctx, this.inventory[i], startX + i * size + Math.round(5 * layout.scale), y + Math.round(5 * layout.scale), size - Math.round(14 * layout.scale));
        ctx.fillStyle = "#e9edf7";
        ctx.font = "10px monospace";
        ctx.fillText(String(i + 1), startX + i * size + 4, y + 11);
      }
      const held = this.getSelectedItem();
      if (held) {
        ctx.fillStyle = "rgba(0,0,0,0.55)";
        ctx.fillRect(startX, y - Math.round(48 * layout.scale), 260, 18);
        ctx.fillStyle = "#fff";
        ctx.font = "13px monospace";
        ctx.fillText(ITEMS[held.id].name, startX + 6, y - Math.round(34 * layout.scale));
      }
    }

    drawMiniItem(ctx, id, x, y, size) {
      this.drawItemIcon(ctx, id, x, y, size);
    }

    drawStack(ctx, stack, x, y, size) {
      if (!stack) return;
      this.drawItemIcon(ctx, stack.id, x, y, size);
      if (stack.count > 1) {
        ctx.fillStyle = "rgba(0,0,0,0.72)";
        ctx.fillRect(x + size - 15, y + size - 12, 15, 11);
        ctx.fillStyle = "#fff";
        ctx.font = "bold 11px monospace";
        ctx.textAlign = "right";
        ctx.fillText(String(stack.count), x + size - 2, y + size - 2);
        ctx.textAlign = "left";
      }
      if (stack.durability !== undefined && stack.maxDurability) {
        const pct = clamp(stack.durability / stack.maxDurability, 0, 1);
        ctx.fillStyle = "#161922";
        ctx.fillRect(x + 2, y + size - 5, size - 4, 3);
        ctx.fillStyle = pct > 0.45 ? "#6ee37a" : pct > 0.2 ? "#ffd86b" : "#ff6464";
        ctx.fillRect(x + 2, y + size - 5, (size - 4) * pct, 3);
      }
    }

    drawItemIcon(ctx, id, x, y, size) {
      const data = ITEMS[id] || {};
      const color = data.icon || "#ffffff";
      const px = v => Math.round(x + v * size / 32);
      const py = v => Math.round(y + v * size / 32);
      const sw = v => Math.max(1, Math.round(v * size / 32));
      const rect = (rx, ry, rw, rh, fill) => {
        ctx.fillStyle = fill;
        ctx.fillRect(px(rx), py(ry), sw(rw), sw(rh));
      };
      ctx.save();
      rect(2, 2, 28, 28, "rgba(0,0,0,0.24)");
      const importedIcon = this.itemTextureFor(id);
      if (importedIcon) {
        this.drawTextureFit(ctx, importedIcon, px(4), py(4), sw(24), sw(24), 1);
        ctx.strokeStyle = "#11131c";
        ctx.lineWidth = Math.max(1, sw(1));
        ctx.strokeRect(px(4), py(4), sw(24), sw(24));
        ctx.restore();
        return;
      }
      ctx.imageSmoothingEnabled = false;
      if (data.place) {
        const tex = this.blockTextures && this.blockTextures[data.place];
        if (tex) ctx.drawImage(tex, px(4), py(4), sw(24), sw(24));
        else rect(5, 5, 22, 22, color);
        rect(5, 5, 22, 4, "rgba(255,255,255,0.16)");
        if (id === "craftingTable") {
          rect(8, 8, 16, 3, "#4d2f18");
          rect(10, 15, 12, 3, "#f0c16a");
          rect(8, 22, 16, 3, "#4d2f18");
        } else if (id === "furnace") {
          rect(8, 8, 16, 16, "#1b1d22");
          rect(11, 17, 10, 5, "#ff8b2a");
        } else if (id === "chest") {
          rect(6, 13, 20, 4, "#5e3518");
          rect(14, 14, 5, 6, "#ffd86b");
        } else if (id === "torch") {
          rect(14, 10, 4, 17, "#6b3e19");
          rect(10, 5, 12, 9, "#ffd75a");
          rect(13, 7, 5, 4, "#fff2a8");
        }
      } else if (data.type === "Tool") {
        rect(14, 10, 5, 19, "#7b4a27");
        if (id === "shovel") {
          rect(11, 3, 11, 10, color);
          rect(9, 7, 15, 4, "#11131c");
        } else if (id === "axe") {
          rect(9, 5, 12, 8, color);
          rect(19, 8, 5, 9, color);
          rect(8, 12, 8, 4, "#11131c");
        } else {
          rect(6, 5, 20, 5, color);
          rect(6, 10, 6, 9, color);
          rect(20, 10, 5, 5, "rgba(255,255,255,0.35)");
        }
      } else if (data.type === "Weapon") {
        if (id === "bow") {
          ctx.strokeStyle = "#a56e34";
          ctx.lineWidth = Math.max(2, sw(2));
          ctx.beginPath();
          ctx.arc(px(17), py(16), sw(12), -1.15, 1.15);
          ctx.stroke();
          ctx.strokeStyle = "#e8d7a8";
          ctx.beginPath();
          ctx.moveTo(px(12), py(5));
          ctx.lineTo(px(12), py(27));
          ctx.stroke();
        } else if (id === "fireStaff") {
          rect(14, 8, 4, 20, "#7b4a27");
          rect(11, 5, 10, 5, color);
          rect(13, 2, 6, 6, "#ffd86b");
        } else {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.moveTo(px(22), py(3));
          ctx.lineTo(px(27), py(8));
          ctx.lineTo(px(12), py(25));
          ctx.lineTo(px(7), py(20));
          ctx.closePath();
          ctx.fill();
          rect(8, 22, 13, 4, "#7b4a27");
          rect(12, 18, 10, 3, "#11131c");
        }
      } else if (data.type === "Shield") {
        const accent = data.shieldTier === "shadow" ? "#2a173f" : data.shieldTier === "crystal" ? "#39dbe7" : data.shieldTier === "iron" ? "#d8e0e3" : "#7a4a27";
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(px(16), py(4));
        ctx.lineTo(px(26), py(8));
        ctx.lineTo(px(24), py(20));
        ctx.lineTo(px(16), py(29));
        ctx.lineTo(px(8), py(20));
        ctx.lineTo(px(6), py(8));
        ctx.closePath();
        ctx.fill();
        rect(14, 7, 4, 17, accent);
        rect(10, 10, 12, 3, "rgba(255,255,255,0.28)");
        if (data.magicGlow) {
          ctx.strokeStyle = "rgba(128,236,255,0.8)";
          ctx.strokeRect(px(8), py(7), sw(16), sw(18));
        }
      } else if (data.type === "Armor") {
        if (data.armorSlot === "helmet") {
          rect(8, 8, 16, 9, color);
          rect(10, 17, 12, 4, color);
        } else if (data.armorSlot === "legs") {
          rect(9, 8, 6, 19, color);
          rect(17, 8, 6, 19, color);
          rect(9, 8, 14, 5, color);
        } else if (data.armorSlot === "boots") {
          rect(8, 18, 7, 8, color);
          rect(17, 18, 7, 8, color);
          rect(6, 24, 10, 4, "#11131c");
          rect(16, 24, 10, 4, "#11131c");
        } else {
          rect(9, 7, 14, 19, color);
          rect(6, 10, 5, 8, color);
          rect(21, 10, 5, 8, color);
        }
        rect(11, 9, 9, 3, "rgba(255,255,255,0.28)");
      } else if (data.type === "Food") {
        if (id === "bread") {
          rect(7, 12, 18, 11, "#d6a45a");
          rect(9, 9, 14, 7, "#e7bd79");
        } else if (/stew/i.test(id)) {
          rect(7, 15, 18, 9, "#9b5b38");
          rect(9, 12, 14, 5, color);
          rect(11, 11, 4, 4, "#f4e59c");
          rect(18, 11, 4, 4, "#e85b8f");
        } else if (id === "rawMeat" || id === "cookedMeat") {
          rect(9, 12, 16, 10, color);
          rect(5, 14, 7, 5, "#f0dbc0");
        } else {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(px(16), py(18), sw(9), 0, TWO_PI);
          ctx.fill();
          rect(17, 7, 7, 4, "#6db45f");
          rect(15, 8, 3, 6, "#6b3e19");
        }
      } else if (data.type === "Consumable") {
        rect(11, 10, 10, 15, color);
        rect(13, 5, 6, 6, "#dff7ff");
        rect(10, 23, 12, 3, "rgba(255,255,255,0.35)");
      } else if (data.type === "Coin") {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(px(16), py(16), sw(10), 0, TWO_PI);
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.7)";
        ctx.stroke();
        rect(15, 9, 2, 14, "rgba(0,0,0,0.2)");
      } else {
        if (/bar/i.test(id)) {
          rect(7, 10, 18, 7, color);
          rect(10, 17, 18, 7, color);
          rect(9, 11, 9, 2, "rgba(255,255,255,0.35)");
        } else if (id === "sticks") {
          rect(10, 7, 4, 20, "#a77542");
          rect(17, 5, 4, 20, "#8f6033");
        } else if (id === "arrow") {
          rect(6, 15, 18, 2, "#d8c090");
          rect(22, 12, 5, 8, "#c7ced6");
          rect(5, 12, 4, 8, "#7be989");
        } else if (/essence|shard|core|heart|plate/i.test(id)) {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.moveTo(px(16), py(4));
          ctx.lineTo(px(26), py(15));
          ctx.lineTo(px(18), py(28));
          ctx.lineTo(px(7), py(20));
          ctx.lineTo(px(9), py(9));
          ctx.closePath();
          ctx.fill();
          rect(14, 8, 5, 13, "rgba(255,255,255,0.35)");
        } else {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.moveTo(px(16), py(5));
          ctx.lineTo(px(26), py(16));
          ctx.lineTo(px(16), py(27));
          ctx.lineTo(px(6), py(16));
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.strokeStyle = "#11131c";
      ctx.lineWidth = Math.max(1, sw(1));
      ctx.strokeRect(px(4), py(4), sw(24), sw(24));
      ctx.restore();
    }

    drawTooltip(ctx) {
      if (this.hand) return;
      if (this.inventoryOpen && this.isCreative()) {
        const modeId = this.creativeViewModeAt(this.mouse.x, this.mouse.y);
        if (modeId) {
          if (modeId === "close") this.tooltipBox(ctx, ["Close", "Closes the inventory"], "Common");
          else {
            const view = CREATIVE_VIEW_MODES.find(v => v.id === modeId);
            if (view) this.tooltipBox(ctx, [view.label, "Creative inventory layout"], "Common");
          }
          return;
        }
        const tabId = this.creativeCategoryAt(this.mouse.x, this.mouse.y);
        if (tabId) {
          const tab = CREATIVE_CATEGORIES.find(v => v.id === tabId);
          if (tab) this.tooltipBox(ctx, [tab.label, "Creative category"], "Common");
          return;
        }
        const itemId = this.creativeItemIdAt(this.mouse.x, this.mouse.y);
        if (itemId) {
          const lines = this.describeItem(createStack(itemId, 1)).concat(["Click for stack | Right-click for one"]);
          this.tooltipBox(ctx, lines, ITEMS[itemId] && ITEMS[itemId].rarity);
          return;
        }
        const stack = this.stackAtPoint(this.mouse.x, this.mouse.y);
        if (stack) this.tooltipBox(ctx, this.describeItem(stack), ITEMS[stack.id] && ITEMS[stack.id].rarity);
        return;
      }
      const tabId = this.inventoryOpen ? this.recipeTabAt(this.mouse.x, this.mouse.y) : null;
      if (tabId) {
        const tab = RECIPE_CATEGORIES.find(v => v.id === tabId);
        if (tab) {
          this.tooltipBox(ctx, [tab.label, "Recipe category"], "Common");
          return;
        }
      }
      const recipeId = this.inventoryOpen ? this.recipeAt(this.mouse.x, this.mouse.y) : null;
      if (recipeId) {
        const r = RECIPES.find(v => v.id === recipeId);
        if (r) {
          const can = this.canCraft(r);
          const lines = [
            r.name,
            (can ? "Craftable" : "Missing requirements"),
            "Station: " + (r.station === "none" ? "Anywhere" : stationLabel(r.station)),
            "Needs: " + this.recipeIngredientRows(r).map(v => {
              if (v.fuel) return "Fuel x" + v.need;
              return v.need + " " + ITEMS[v.id].name;
            }).join(", "),
            "Creates: " + this.recipeOutputs(r).map(v => v[1] + " " + ITEMS[v[0]].name).join(", ")
          ];
          this.tooltipBox(ctx, lines, can ? "Uncommon" : "Common");
          return;
        }
      }
      const stack = this.stackAtPoint(this.mouse.x, this.mouse.y);
      if (!stack) return;
      this.tooltipBox(ctx, this.describeItem(stack), ITEMS[stack.id] && ITEMS[stack.id].rarity);
    }

    describeItem(stack) {
      const data = ITEMS[stack.id];
      const lines = [data.name + (stack.count > 1 ? " x" + stack.count : ""), data.type + " | " + (data.category || "Item")];
      if (data.description) lines.push(data.description);
      if (data.place) lines.push("Places: " + BLOCKS[data.place].name);
      if (data.toolLevel) {
        lines.push("Mining Power: " + data.miningPower + " | Tool Level: " + data.toolLevel);
        lines.push("Can mine: " + this.toolMineText(data.toolLevel));
      }
      if (data.damage) lines.push("Damage: " + data.damage);
      if (data.defense) lines.push("Defense +" + data.defense);
      if (data.maxHealth) lines.push("Max health +" + data.maxHealth);
      if (data.type === "Shield") {
        lines.push("Offhand Shield");
        lines.push("Blocks " + Math.round((data.blockReduction || 0) * 100) + "% front damage");
        lines.push("Hold R / Ctrl, or right-click with no place/use item");
      }
      if (stack.durability !== undefined && stack.maxDurability) lines.push("Durability: " + Math.ceil(stack.durability) + "/" + stack.maxDurability);
      if (data.hungerRestore) lines.push("Restores " + data.hungerRestore + " hunger");
      if (data.heal) lines.push("Restores " + data.heal + " health");
      if (data.buff) lines.push("Buff: " + data.buff);
      if (data.summon) lines.push("Summons a boss");
      if (data.rarity) lines.push("Rarity: " + data.rarity);
      return lines;
    }

    toolMineText(level) {
      if (level >= 5) return "everything including shadow ore";
      if (level >= 4) return "crystal and shadow-tier paths";
      if (level >= 3) return "iron, gold, and crystal ore";
      if (level >= 2) return "stone, coal, copper, and iron ore";
      if (level >= 1) return "stone, coal, and copper ore";
      return "soft blocks";
    }

    tooltipBox(ctx, lines, rarity) {
      ctx.font = "12px monospace";
      const wrapped = this.wrapTooltipLines(ctx, lines, 310);
      const width = Math.min(330, Math.max(...wrapped.map(line => ctx.measureText(line).width)) + 18);
      const height = wrapped.length * 16 + 14;
      const preferredX = this.mouse.x > W * 0.62 ? this.mouse.x - width - 18 : this.mouse.x + 18;
      const preferredY = this.mouse.y > H * 0.62 ? this.mouse.y - height - 18 : this.mouse.y + 18;
      const x = clamp(preferredX, 8, W - width - 8);
      const y = clamp(preferredY, 8, H - height - 8);
      ctx.fillStyle = "rgba(5,8,15,0.94)";
      ctx.fillRect(x, y, width, height);
      ctx.strokeStyle = RARITY_COLORS[rarity] || "#dce6f5";
      ctx.strokeRect(x + 2, y + 2, width - 4, height - 4);
      ctx.strokeStyle = "#dce6f5";
      ctx.strokeRect(x, y, width, height);
      wrapped.forEach((line, i) => {
        ctx.fillStyle = i === 0 ? (RARITY_COLORS[rarity] || "#fff06b") : "#e6eefc";
        ctx.fillText(line, x + 9, y + 18 + i * 16);
      });
    }

    wrapTooltipLines(ctx, lines, maxWidth) {
      const wrapped = [];
      for (const line of lines) {
        if (ctx.measureText(line).width <= maxWidth) {
          wrapped.push(line);
          continue;
        }
        const words = line.split(" ");
        let current = "";
        for (const word of words) {
          const next = current ? current + " " + word : word;
          if (ctx.measureText(next).width > maxWidth && current) {
            wrapped.push(current);
            current = word;
          } else {
            current = next;
          }
        }
        if (current) wrapped.push(current);
      }
      return wrapped;
    }

    drawObjective(ctx) {
      const obj = OBJECTIVES[this.objectiveIndex];
      ctx.fillStyle = "rgba(8,10,16,0.65)";
      ctx.fillRect(W - 300, 18, 280, 58);
      ctx.strokeStyle = "#5d6f8a";
      ctx.strokeRect(W - 300, 18, 280, 58);
      ctx.fillStyle = "#fff06b";
      ctx.font = "bold 13px monospace";
      ctx.fillText("Objective", W - 286, 38);
      ctx.fillStyle = "#ffffff";
      ctx.font = "12px monospace";
      this.wrapText(ctx, obj ? obj.text : "Explore the world", W - 286, 56, 250, 14);
    }

    drawNotifications(ctx) {
      let y = this.settings.hudPosition === "Top Left" ? 140 : 104;
      for (const n of this.notifications) {
        ctx.globalAlpha = clamp(n.life, 0, 1);
        ctx.fillStyle = "rgba(8,10,16,0.65)";
        ctx.fillRect(22, y - 15, 360, 22);
        ctx.fillStyle = "#eaf2ff";
        ctx.font = "12px monospace";
        ctx.fillText(n.text, 30, y);
        y += 26;
      }
      ctx.globalAlpha = 1;
    }

    drawBossBar(ctx) {
      const boss = this.enemies.find(e => e.boss);
      if (!boss) return;
      const back = this.textureFor("ui.bossBarBack");
      const fill = this.textureFor("ui.bossBarFill");
      ctx.fillStyle = "rgba(8,10,16,0.82)";
      ctx.fillRect(220, 18, 520, 24);
      ctx.fillStyle = "#d946ef";
      ctx.fillRect(224, 22, 512 * clamp(boss.hp / boss.maxHp, 0, 1), 16);
      if (back) this.drawTextureImage(ctx, back, 220, 18, 520, 24, 0.65);
      if (fill) this.drawTextureImage(ctx, fill, 224, 22, 512 * clamp(boss.hp / boss.maxHp, 0, 1), 16, 0.85);
      ctx.strokeStyle = "#fff";
      ctx.strokeRect(220, 18, 520, 24);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 13px monospace";
      ctx.textAlign = "center";
      ctx.fillText(boss.name, 480, 35);
      ctx.textAlign = "left";
    }

    drawCreativeInventory(ctx) {
      const layout = this.creativeInventoryLayout();
      ctx.fillStyle = "rgba(0,0,0,0.42)";
      ctx.fillRect(0, 0, W, H);
      this.drawPixelPanel(ctx, layout.panel.x, layout.panel.y, layout.panel.w, layout.panel.h, "rgba(196,198,202,0.96)", "#1f2430");
      ctx.fillStyle = "#2f3238";
      ctx.fillRect(layout.panel.x + layout.panel.w - 228, layout.panel.y + 8, 206, 54);
      ctx.fillStyle = "#2d3036";
      ctx.font = "bold 18px monospace";
      ctx.fillText(layout.mode === "chest" ? "Inventory" : "Creative", layout.panel.x + 24, layout.panel.y + 82);
      this.drawCreativeViewButtons(ctx, layout);
      if (layout.mode !== "chest") {
        this.drawCreativeTabs(ctx, layout);
        this.drawCreativeSearchBox(ctx, layout);
        this.drawCreativeItemGrid(ctx, layout);
      }
      if (layout.player) this.drawCreativePlayerPanel(ctx, layout.player, layout.mode === "split" ? "Inventory" : "Player Inventory");
      if (layout.hotbarSlots && layout.hotbarSlots.length) this.drawCreativeHotbar(ctx, layout.hotbarSlots);
      if (this.hand) {
        const size = layout.mode === "book" ? 34 : 32;
        this.drawStack(ctx, this.hand, this.mouse.x - size / 2, this.mouse.y - size / 2, size);
      }
    }

    drawCreativeTabs(ctx, layout) {
      for (const tabRect of layout.tabs) {
        const tab = CREATIVE_CATEGORIES.find(v => v.id === tabRect.id);
        const selected = this.normalizeCreativeCategory(this.creativeCategory) === tabRect.id;
        const hover = this.pointInBox(this.mouse.x, this.mouse.y, tabRect.x, tabRect.y, tabRect.w, tabRect.h);
        ctx.fillStyle = selected ? "#f1f2f4" : hover ? "#d0d2d6" : "#9da1a8";
        ctx.fillRect(tabRect.x, tabRect.y, tabRect.w, tabRect.h);
        ctx.fillStyle = "rgba(255,255,255,0.42)";
        ctx.fillRect(tabRect.x + 4, tabRect.y + 4, tabRect.w - 8, 5);
        ctx.strokeStyle = selected ? "#ffffff" : "#1d222b";
        ctx.lineWidth = selected ? 3 : 2;
        ctx.strokeRect(tabRect.x, tabRect.y, tabRect.w, tabRect.h);
        ctx.lineWidth = 1;
        this.drawCreativeCategoryIcon(ctx, tab ? tab.icon : "misc", tabRect.x + 12, tabRect.y + 8, 28, selected);
      }
    }

    drawCreativeCategoryIcon(ctx, icon, x, y, size, selected) {
      const s = size / 32;
      const dark = selected ? "#27313e" : "#252932";
      const accent = selected ? "#51caa6" : "#6f7f96";
      const warm = selected ? "#c9894a" : "#9a6a38";
      const r = (rx, ry, rw, rh, fill) => {
        ctx.fillStyle = fill;
        ctx.fillRect(Math.round(x + rx * s), Math.round(y + ry * s), Math.max(1, Math.round(rw * s)), Math.max(1, Math.round(rh * s)));
      };
      ctx.save();
      if (icon === "building") {
        r(3, 14, 12, 12, warm); r(17, 8, 12, 18, "#8c8f94"); r(5, 16, 8, 3, "#d6aa6d"); r(19, 11, 8, 3, "#c9ced3"); r(19, 17, 8, 3, "#c9ced3");
      } else if (icon === "tools") {
        r(8, 22, 17, 4, "#8b5a34"); r(21, 5, 4, 17, accent); r(18, 3, 10, 5, accent); r(7, 5, 15, 3, "#d5e8f7"); r(12, 8, 4, 18, "#7a4c28");
      } else if (icon === "nature") {
        r(5, 18, 22, 9, "#6c4b2b"); r(5, 14, 22, 6, "#4eaa4f"); r(12, 6, 4, 16, "#6a4424"); r(8, 5, 14, 9, "#3f9343"); r(18, 8, 8, 7, "#56b85a");
      } else if (icon === "search") {
        ctx.strokeStyle = dark;
        ctx.lineWidth = Math.max(2, Math.round(4 * s));
        ctx.beginPath();
        ctx.arc(x + 13 * s, y + 13 * s, 8 * s, 0, TWO_PI);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x + 20 * s, y + 20 * s);
        ctx.lineTo(x + 28 * s, y + 28 * s);
        ctx.stroke();
      } else {
        r(5, 6, 9, 9, "#d7dbe4"); r(18, 7, 8, 8, "#ffd86b"); r(8, 18, 8, 8, accent); r(20, 19, 7, 7, dark);
      }
      ctx.restore();
    }

    drawCreativeViewButtons(ctx, layout) {
      for (const viewRect of layout.viewButtons) {
        const view = CREATIVE_VIEW_MODES.find(v => v.id === viewRect.id);
        const selected = this.normalizeCreativeViewMode(this.creativeViewMode) === viewRect.id;
        const hover = this.pointInBox(this.mouse.x, this.mouse.y, viewRect.x, viewRect.y, viewRect.w, viewRect.h);
        ctx.fillStyle = selected ? "#f3f4f7" : hover ? "#c7ccd3" : "#9da3ad";
        ctx.fillRect(viewRect.x, viewRect.y, viewRect.w, viewRect.h);
        ctx.strokeStyle = selected ? "#8a82ff" : "#202631";
        ctx.lineWidth = selected ? 3 : 2;
        ctx.strokeRect(viewRect.x, viewRect.y, viewRect.w, viewRect.h);
        ctx.lineWidth = 1;
        this.drawCreativeViewIcon(ctx, view ? view.icon : viewRect.id, viewRect.x + 8, viewRect.y + 5, 30, selected);
      }
      const close = layout.closeButton;
      const hoverClose = this.pointInBox(this.mouse.x, this.mouse.y, close.x, close.y, close.w, close.h);
      ctx.fillStyle = hoverClose ? "#f3d7d7" : "#d8dbe0";
      ctx.fillRect(close.x, close.y, close.w, close.h);
      ctx.strokeStyle = "#202631";
      ctx.strokeRect(close.x, close.y, close.w, close.h);
      ctx.strokeStyle = "#28303c";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(close.x + 7, close.y + 7);
      ctx.lineTo(close.x + close.w - 7, close.y + close.h - 7);
      ctx.moveTo(close.x + close.w - 7, close.y + 7);
      ctx.lineTo(close.x + 7, close.y + close.h - 7);
      ctx.stroke();
      ctx.lineWidth = 1;
    }

    drawCreativeViewIcon(ctx, icon, x, y, size) {
      const drawBook = (bx, by, bs) => {
        const ns = bs / 32;
        const rr = (rx, ry, rw, rh, fill) => {
          ctx.fillStyle = fill;
          ctx.fillRect(Math.round(bx + rx * ns), Math.round(by + ry * ns), Math.max(1, Math.round(rw * ns)), Math.max(1, Math.round(rh * ns)));
        };
        rr(3, 6, 12, 20, "#e8fff2"); rr(17, 6, 12, 20, "#e8fff2"); rr(15, 7, 2, 19, "#2f7d46"); rr(5, 8, 9, 3, "#b9dfc6"); rr(19, 8, 8, 3, "#b9dfc6"); rr(3, 24, 26, 3, "#6b7a89");
      };
      const drawChest = (cx, cy, cs) => {
        const ns = cs / 32;
        const rr = (rx, ry, rw, rh, fill) => {
          ctx.fillStyle = fill;
          ctx.fillRect(Math.round(cx + rx * ns), Math.round(cy + ry * ns), Math.max(1, Math.round(rw * ns)), Math.max(1, Math.round(rh * ns)));
        };
        rr(5, 11, 22, 15, "#8c5a2e"); rr(7, 7, 18, 7, "#b77837"); rr(5, 15, 22, 3, "#4e321b"); rr(14, 14, 5, 8, "#ffd86b");
      };
      if (icon === "book") {
        drawBook(x, y, size);
      } else if (icon === "split") {
        drawBook(x - 1, y + 2, size * 0.72);
        drawChest(x + 13, y + 8, size * 0.72);
      } else {
        drawChest(x, y, size);
      }
    }

    drawCreativeSearchBox(ctx, layout) {
      const box = layout.searchBox;
      if (!box) return;
      const active = !!this.creativeSearchActive;
      ctx.fillStyle = "#5c5c5c";
      ctx.fillRect(box.x, box.y, box.w, box.h);
      ctx.fillStyle = "#2f3034";
      ctx.fillRect(box.x + 3, box.y + 3, box.w - 6, box.h - 6);
      ctx.strokeStyle = active ? "#ffffff" : "#1d222b";
      ctx.lineWidth = active ? 2 : 1;
      ctx.strokeRect(box.x, box.y, box.w, box.h);
      ctx.lineWidth = 1;
      this.drawCreativeCategoryIcon(ctx, "search", box.x + 10, box.y + 7, 20, true);
      const text = String(this.creativeSearch || "");
      ctx.fillStyle = text ? "#f4f7ff" : "#aeb4bd";
      ctx.font = "bold 15px monospace";
      ctx.fillText(text || "Search items", box.x + 42, box.y + 24);
      if (active && Math.floor(performance.now() / 420) % 2 === 0) {
        const cursorX = box.x + 44 + ctx.measureText(text).width;
        ctx.fillStyle = "#f4f7ff";
        ctx.fillRect(cursorX, box.y + 10, 2, 18);
      }
    }

    drawCreativeItemGrid(ctx, layout) {
      const grid = layout.creativeGrid;
      if (!grid) return;
      const page = this.creativeVisiblePage(layout);
      const all = this.creativeVisibleItems();
      for (let i = 0; i < grid.cols * grid.rows; i++) {
        const x = grid.x + (i % grid.cols) * grid.size;
        const y = grid.y + Math.floor(i / grid.cols) * grid.size;
        const hover = this.pointInBox(this.mouse.x, this.mouse.y, x, y, grid.size - 4, grid.size - 4);
        this.drawSlotFrame(ctx, x, y, grid.size, false, hover);
        const id = page[i];
        if (id) this.drawItemIcon(ctx, id, x + 7, y + 7, grid.size - 18);
      }
      if (!all.length) {
        ctx.fillStyle = "#3c414d";
        ctx.font = "bold 16px monospace";
        ctx.fillText("No matching items", grid.x + 18, grid.y + 58);
      }
      const maxPage = this.maxCreativePage(layout, all);
      if (maxPage > 0) {
        const y = grid.y + grid.rows * grid.size + 10;
        const prevHover = this.pointInBox(this.mouse.x, this.mouse.y, grid.x, y, 70, 24);
        const nextX = grid.x + grid.cols * grid.size - 70;
        const nextHover = this.pointInBox(this.mouse.x, this.mouse.y, nextX, y, 70, 24);
        this.drawUiButton(ctx, grid.x, y, 70, 24, "Prev", this.creativePage > 0, prevHover);
        this.drawUiButton(ctx, nextX, y, 70, 24, "Next", this.creativePage < maxPage, nextHover);
        ctx.fillStyle = "#2f3238";
        ctx.font = "bold 11px monospace";
        ctx.textAlign = "center";
        ctx.fillText("Page " + (this.creativePage + 1) + "/" + (maxPage + 1), grid.x + grid.cols * grid.size / 2, y + 16);
        ctx.textAlign = "left";
      }
    }

    drawCreativeHotbar(ctx, slots) {
      if (!slots || !slots.length) return;
      ctx.fillStyle = "#2f3238";
      ctx.font = "bold 12px monospace";
      ctx.fillText("Hotbar", slots[0].x, slots[0].y - 8);
      for (const slot of slots) this.drawInventorySlotRef(ctx, { kind: "hotbar", index: slot.index }, slot.x, slot.y, slot.size, slot.index === this.selectedHotbar);
    }

    drawCreativePlayerPanel(ctx, panel, title) {
      this.drawPixelPanel(ctx, panel.x, panel.y, panel.w, panel.h, "rgba(218,219,222,0.96)", "#262b35");
      ctx.fillStyle = "#333841";
      ctx.font = "bold 13px monospace";
      ctx.fillText(title || "Inventory", panel.x + 16, panel.y + 24);
      this.drawCreativePlayerPreview(ctx, panel.preview);
      const slots = ["helmet", "chest", "legs", "boots"];
      for (let i = 0; i < slots.length; i++) {
        const y = panel.armor.y + i * panel.armor.gap;
        this.drawInventorySlotRef(ctx, { kind: "armor", slot: slots[i] }, panel.armor.x, y, panel.armor.size, false);
      }
      this.drawInventorySlotRef(ctx, { kind: "offhand" }, panel.offhand.x, panel.offhand.y, panel.offhand.size, this.isBlockingWithShield());
      const craft = panel.crafting;
      ctx.fillStyle = "#333841";
      ctx.font = "bold 11px monospace";
      ctx.fillText("Craft", craft.x, craft.y - 10);
      for (let i = 0; i < 4; i++) {
        const x = craft.x + (i % 2) * craft.gap;
        const y = craft.y + Math.floor(i / 2) * craft.gap;
        this.drawInventorySlotRef(ctx, { kind: "craft", index: i }, x, y, craft.size, false);
      }
      const out = panel.craftingOutput;
      ctx.strokeStyle = "#8a8e96";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(craft.x + craft.gap + craft.size + 8, out.y + out.size / 2);
      ctx.lineTo(out.x - 10, out.y + out.size / 2);
      ctx.lineTo(out.x - 20, out.y + out.size / 2 - 8);
      ctx.moveTo(out.x - 10, out.y + out.size / 2);
      ctx.lineTo(out.x - 20, out.y + out.size / 2 + 8);
      ctx.stroke();
      ctx.lineWidth = 1;
      this.drawInventorySlotRef(ctx, { kind: "craftOutput" }, out.x, out.y, out.size, false);
      for (const slot of panel.mainSlots) this.drawInventorySlotRef(ctx, { kind: "inventory", index: slot.index }, slot.x, slot.y, slot.size, false);
      for (const slot of panel.hotbarSlots) this.drawInventorySlotRef(ctx, { kind: "hotbar", index: slot.index }, slot.x, slot.y, slot.size, slot.index === this.selectedHotbar);
    }

    drawCreativePlayerPreview(ctx, p) {
      ctx.fillStyle = "#15181f";
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.strokeStyle = "#0a0d12";
      ctx.strokeRect(p.x, p.y, p.w, p.h);
      const cx = p.x + p.w / 2;
      const scale = Math.min(p.w / 86, p.h / 122);
      const h = v => Math.round(v * scale);
      ctx.fillStyle = "#f0c29a";
      ctx.fillRect(cx - h(10), p.y + h(15), h(20), h(18));
      ctx.fillStyle = this.armor.chest ? (ITEMS[this.armor.chest.id].icon || "#c1c8cb") : "#455e8e";
      ctx.fillRect(cx - h(13), p.y + h(34), h(26), h(42));
      ctx.fillStyle = "#2c3448";
      ctx.fillRect(cx - h(23), p.y + h(39), h(9), h(34));
      ctx.fillRect(cx + h(14), p.y + h(39), h(9), h(34));
      ctx.fillStyle = this.armor.legs ? (ITEMS[this.armor.legs.id].icon || "#c1c8cb") : "#273047";
      ctx.fillRect(cx - h(10), p.y + h(76), h(8), h(28));
      ctx.fillRect(cx + h(3), p.y + h(76), h(8), h(28));
      if (this.armor.helmet) this.drawItemIcon(ctx, this.armor.helmet.id, cx - h(14), p.y + h(8), h(28));
      if (this.offhand) this.drawItemIcon(ctx, this.offhand.id, p.x + p.w - h(26), p.y + p.h - h(42), h(24));
    }

    drawInventory(ctx) {
      if (this.isCreative()) {
        this.drawCreativeInventory(ctx);
        return;
      }
      const layout = this.inventoryLayout();
      ctx.fillStyle = "rgba(0,0,0,0.38)";
      ctx.fillRect(0, 0, W, H);
      this.drawPixelPanel(ctx, layout.panel.x, layout.panel.y, layout.panel.w, layout.panel.h, "rgba(5,8,15,0.86)", "#dce6f5");
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 18px monospace";
      ctx.fillText("Inventory", 56, 102);
      ctx.font = "12px monospace";
      ctx.fillStyle = "#cfe0f7";
      ctx.fillText("Left/right click, drag, shift-drag, or 1-9 swap. Esc or E closes.", 56, 474);
      this.drawMinecraftInventoryPanel(ctx, layout);
      const chest = this.chestOpen ? this.chests[this.chestOpen] : null;
      if (chest) {
        ctx.fillStyle = "#ffd66b";
        ctx.font = "bold 14px monospace";
        ctx.fillText("Chest", layout.chest.x, layout.chest.y - 12);
        this.drawSlotGrid(ctx, chest, layout.chest.x, layout.chest.y, layout.chest.cols, layout.chest.rows, layout.chest.size, null);
      }
      this.drawRecipeBook(ctx);
      if (this.hand) {
        const size = Math.max(32, Math.round(layout.mc.slot * 0.78));
        this.drawStack(ctx, this.hand, this.mouse.x - size / 2, this.mouse.y - size / 2, size);
      }
    }

    drawMinecraftInventoryPanel(ctx, layout) {
      const mc = layout.mc;
      const panelTexture = this.textureFor("ui.inventoryPanel");
      if (panelTexture) {
        this.drawTextureImage(ctx, panelTexture, mc.x, mc.y, mc.w, mc.h, 1);
      } else {
        this.drawPixelPanel(ctx, mc.x, mc.y, mc.w, mc.h, "rgba(184,184,184,0.94)", "#2f2f2f");
      }
      this.drawPlayerPreview(ctx);
      this.drawArmorSlots(ctx);
      this.drawCraftingSlots(ctx);
      for (const slot of layout.mainSlots) {
        this.drawInventorySlotRef(ctx, { kind: "inventory", index: slot.index }, slot.x, slot.y, slot.size, false);
      }
      for (const slot of layout.hotbarSlots) {
        this.drawInventorySlotRef(ctx, { kind: "hotbar", index: slot.index }, slot.x, slot.y, slot.size, slot.index === this.selectedHotbar);
      }
    }

    drawInventorySlotRef(ctx, ref, x, y, size, selected) {
      const hover = this.hoveredInventorySlotRef && this.slotRefId(this.hoveredInventorySlotRef) === this.slotRefId(ref);
      const invalid = this.invalidInventorySlot && this.invalidInventorySlot.id === this.slotRefId(ref);
      const dragging = this.inventoryDrag && this.inventoryDrag.visited && this.inventoryDrag.visited[this.slotRefId(ref)];
      this.drawSlotFrame(ctx, x, y, size, !!selected, hover || dragging);
      if (invalid) {
        ctx.strokeStyle = "#ff5454";
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 1, y + 1, size - 6, size - 6);
        ctx.lineWidth = 1;
      }
      const stack = this.getSlotStack(ref);
      if (stack) this.drawStack(ctx, stack, x + Math.round(size * 0.14), y + Math.round(size * 0.14), Math.round(size * 0.68));
      else this.drawSlotPlaceholder(ctx, ref, x + Math.round(size * 0.17), y + Math.round(size * 0.17), Math.round(size * 0.62));
    }

    drawCraftingSlots(ctx) {
      const layout = this.inventoryLayout();
      const c = layout.crafting;
      ctx.fillStyle = "#1b1f2c";
      ctx.font = "bold 12px monospace";
      ctx.fillText("Crafting", c.x - 2, c.y - 8);
      for (let i = 0; i < 4; i++) {
        const x = c.x + (i % 2) * c.gap;
        const y = c.y + Math.floor(i / 2) * c.gap;
        this.drawInventorySlotRef(ctx, { kind: "craft", index: i }, x, y, c.size, false);
      }
      const out = layout.craftingOutput;
      const output = this.craftingGridOutput();
      this.drawInventorySlotRef(ctx, { kind: "craftOutput" }, out.x, out.y, out.size, false);
      if (output) {
        ctx.fillStyle = "#1b1f2c";
        ctx.beginPath();
        ctx.moveTo(c.x + c.gap * 2 + 12, out.y + out.size / 2);
        ctx.lineTo(out.x - 14, out.y + out.size / 2);
        ctx.lineTo(out.x - 22, out.y + out.size / 2 - 7);
        ctx.moveTo(out.x - 14, out.y + out.size / 2);
        ctx.lineTo(out.x - 22, out.y + out.size / 2 + 7);
        ctx.strokeStyle = "#1b1f2c";
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.lineWidth = 1;
      }
    }

    drawSlotPlaceholder(ctx, ref, x, y, size) {
      if (!ref) return;
      let texture = null;
      if (ref.kind === "armor") {
        const map = { helmet: "ui.slotHelmet", chest: "ui.slotChestplate", legs: "ui.slotLeggings", boots: "ui.slotBoots" };
        texture = this.textureFor(map[ref.slot]);
      } else if (ref.kind === "offhand") {
        texture = this.textureFor("ui.slotShield");
      }
      if (texture) {
        ctx.save();
        ctx.globalAlpha = 0.42;
        this.drawTextureFit(ctx, texture, x, y, size, size, 0);
        ctx.restore();
        return;
      }
      if (ref.kind === "craftOutput") {
        ctx.save();
        ctx.globalAlpha = 0.35;
        ctx.strokeStyle = "#2f3748";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + size * 0.28, y + size * 0.5);
        ctx.lineTo(x + size * 0.72, y + size * 0.5);
        ctx.moveTo(x + size * 0.5, y + size * 0.28);
        ctx.lineTo(x + size * 0.5, y + size * 0.72);
        ctx.stroke();
        ctx.restore();
      }
    }

    drawPixelPanel(ctx, x, y, w, h, fill, stroke) {
      const texture = this.textureFor("ui.panel");
      ctx.fillStyle = "rgba(0,0,0,0.32)";
      ctx.fillRect(x + 4, y + 4, w, h);
      ctx.fillStyle = fill;
      ctx.fillRect(x, y, w, h);
      if (texture) this.drawTextureTiled(ctx, texture, x + 3, y + 3, w - 6, h - 6, 32, 0.26);
      ctx.strokeStyle = "rgba(255,255,255,0.16)";
      ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
      ctx.strokeStyle = stroke;
      ctx.strokeRect(x, y, w, h);
    }

    drawSlotFrame(ctx, x, y, size, selected, hover) {
      const w = size - 4;
      const slotTexture = this.textureFor("ui.slot");
      const hoverTexture = hover ? this.textureFor("ui.slotHover") : null;
      const selectedTexture = selected ? this.textureFor("ui.hotbarSelection") : null;
      ctx.fillStyle = "rgba(0,0,0,0.48)";
      ctx.fillRect(x + 3, y + 3, w, w);
      ctx.fillStyle = selected ? "rgba(255,222,82,0.96)" : hover ? "rgba(63,86,125,0.98)" : "rgba(18,24,38,0.98)";
      ctx.fillRect(x, y, w, w);
      if (slotTexture) this.drawTextureImage(ctx, slotTexture, x, y, w, w, 0.52);
      if (hoverTexture) this.drawTextureImage(ctx, hoverTexture, x, y, w, w, 0.46);
      if (selectedTexture) this.drawTextureImage(ctx, selectedTexture, x - 2, y - 2, w + 4, w + 4, 0.74);
      ctx.fillStyle = "rgba(255,255,255,0.12)";
      ctx.fillRect(x + 3, y + 3, w - 6, 4);
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      ctx.fillRect(x + 3, y + w - 6, w - 6, 4);
      ctx.strokeStyle = selected ? "#fff4a8" : hover ? "#9fc6ff" : "#53647f";
      ctx.lineWidth = selected ? 2 : 1;
      ctx.strokeRect(x, y, w, w);
      ctx.strokeStyle = "rgba(0,0,0,0.45)";
      ctx.strokeRect(x + 2, y + 2, w - 4, w - 4);
      ctx.lineWidth = 1;
    }

    drawSlotGrid(ctx, arr, sx, sy, cols, rows, size, selected) {
      for (let i = 0; i < cols * rows; i++) {
        const x = sx + (i % cols) * size;
        const y = sy + Math.floor(i / cols) * size;
        const hover = this.pointInBox(this.mouse.x, this.mouse.y, x, y, size - 4, size - 4);
        this.drawSlotFrame(ctx, x, y, size, selected === i, hover);
        this.drawStack(ctx, arr[i], x + 5, y + 5, size - 14);
      }
    }

    drawPlayerPreview(ctx) {
      const p = this.inventoryLayout().preview;
      ctx.fillStyle = "rgba(22,26,35,0.34)";
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.strokeStyle = "rgba(0,0,0,0.36)";
      ctx.strokeRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = "#2b3348";
      ctx.fillRect(p.x + p.w / 2 - 13, p.y + 38, 26, 55);
      ctx.fillStyle = "#f0c29a";
      ctx.fillRect(p.x + p.w / 2 - 12, p.y + 24, 24, 18);
      ctx.fillStyle = "#455e8e";
      ctx.fillRect(p.x + p.w / 2 - 22, p.y + 47, 10, 38);
      ctx.fillRect(p.x + p.w / 2 + 12, p.y + 47, 10, 38);
      ctx.fillStyle = "#273047";
      ctx.fillRect(p.x + p.w / 2 - 9, p.y + 92, 8, 22);
      ctx.fillRect(p.x + p.w / 2 + 4, p.y + 92, 8, 22);
      if (this.offhand) {
        this.drawItemIcon(ctx, this.offhand.id, p.x + p.w - 24, p.y + 50, 20);
      }
    }

    drawArmorSlots(ctx) {
      const slots = ["helmet", "chest", "legs", "boots"];
      const layout = this.inventoryLayout().armor;
      for (let i = 0; i < slots.length; i++) {
        const slot = slots[i];
        const x = layout.x;
        const y = layout.y + i * layout.gap;
        this.drawInventorySlotRef(ctx, { kind: "armor", slot }, x, y, layout.size, false);
      }
      const off = this.inventoryLayout().offhand;
      this.drawInventorySlotRef(ctx, { kind: "offhand" }, off.x, off.y, off.size, this.isBlockingWithShield());
    }

    drawArmorPlaceholder(ctx, slot, x, y, size) {
      ctx.save();
      ctx.globalAlpha = 0.32;
      const fake = {
        helmet: "leatherHelmet",
        chest: "leatherChestplate",
        legs: "leatherLeggings",
        boots: "leatherBoots"
      }[slot];
      this.drawItemIcon(ctx, fake, x, y, size);
      ctx.restore();
    }

    drawShieldPlaceholder(ctx, x, y, size) {
      ctx.save();
      ctx.globalAlpha = 0.34;
      this.drawItemIcon(ctx, "basicShield", x, y, size);
      ctx.restore();
    }

    drawRecipeBook(ctx) {
      const recipePanel = this.inventoryLayout().recipe;
      this.drawPixelPanel(ctx, recipePanel.x, recipePanel.y, recipePanel.w, recipePanel.h, "rgba(8,12,22,0.9)", "#8ea4c7");
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 16px monospace";
      ctx.fillText(stationLabel(this.stationContext), recipePanel.x + 18, recipePanel.y + 22);
      const toggleText = this.showCraftableOnly ? "Craftable" : "Show All";
      this.drawUiButton(ctx, 804, 100, 86, 20, toggleText, true, false);
      this.drawRecipeTabs(ctx);
      const list = this.visibleRecipePage();
      const all = this.visibleRecipes();
      const grid = this.recipeGridLayout();
      for (let i = 0; i < list.length; i++) {
        const r = list[i];
        const x = grid.x + (i % grid.cols) * (grid.size + grid.gap);
        const y = grid.y + Math.floor(i / grid.cols) * (grid.size + grid.gap);
        this.drawRecipeTile(ctx, r, x, y, grid.size);
      }
      ctx.font = "10px monospace";
      ctx.fillStyle = "#9fb0c8";
      const maxPage = this.maxRecipePage(all);
      ctx.fillText("Page " + (this.recipePage + 1) + "/" + (maxPage + 1), 606, 439);
      this.drawUiButton(ctx, 550, 424, 52, 22, "Prev", this.recipePage > 0, false);
      this.drawUiButton(ctx, 674, 424, 52, 22, "Next", this.recipePage < maxPage, false);
      this.drawRecipeDetails(ctx);
    }

    drawRecipeTabs(ctx) {
      const tabLayout = this.recipeTabLayout();
      for (let i = 0; i < RECIPE_CATEGORIES.length; i++) {
        const tab = RECIPE_CATEGORIES[i];
        const x = tabLayout.x + i * (tabLayout.size + tabLayout.gap);
        const selected = this.recipeCategory === tab.id;
        const hover = this.pointInBox(this.mouse.x, this.mouse.y, x, tabLayout.y, tabLayout.size, tabLayout.size);
        const tabTexture = this.textureFor(selected ? "ui.recipeTabSelected" : "ui.recipeTab");
        ctx.fillStyle = selected ? "rgba(255,216,107,0.94)" : hover ? "rgba(74,92,126,0.95)" : "rgba(19,25,39,0.96)";
        ctx.fillRect(x, tabLayout.y, tabLayout.size, tabLayout.size);
        if (tabTexture) this.drawTextureImage(ctx, tabTexture, x, tabLayout.y, tabLayout.size, tabLayout.size, selected ? 0.58 : 0.38);
        ctx.fillStyle = "rgba(255,255,255,0.1)";
        ctx.fillRect(x + 3, tabLayout.y + 3, tabLayout.size - 6, 3);
        ctx.strokeStyle = selected ? "#fff4a8" : "#64748e";
        ctx.strokeRect(x, tabLayout.y, tabLayout.size, tabLayout.size);
        this.drawCategoryIcon(ctx, tab.id, x + 5, tabLayout.y + 5, tabLayout.size - 10, selected ? "#1b1f2c" : "#e6eefc");
      }
    }

    drawCategoryIcon(ctx, id, x, y, size, color) {
      const s = size / 20;
      const r = (rx, ry, rw, rh, fill) => {
        ctx.fillStyle = fill || color;
        ctx.fillRect(Math.round(x + rx * s), Math.round(y + ry * s), Math.max(1, Math.round(rw * s)), Math.max(1, Math.round(rh * s)));
      };
      ctx.save();
      ctx.fillStyle = color;
      if (id === "all") {
        r(2, 2, 6, 6); r(12, 2, 6, 6); r(2, 12, 6, 6); r(12, 12, 6, 6);
      } else if (id === "building") {
        r(2, 12, 7, 6, "#b77a3d"); r(9, 7, 7, 11, "#777b82"); r(5, 3, 11, 5, color);
      } else if (id === "tools") {
        r(9, 5, 3, 14, "#8f6033"); r(3, 3, 14, 4, color); r(3, 7, 4, 5, color);
      } else if (id === "weapons") {
        ctx.beginPath();
        ctx.moveTo(x + 15 * s, y + 1 * s);
        ctx.lineTo(x + 19 * s, y + 5 * s);
        ctx.lineTo(x + 7 * s, y + 18 * s);
        ctx.lineTo(x + 3 * s, y + 14 * s);
        ctx.closePath();
        ctx.fill();
        r(3, 16, 9, 3, "#8f6033");
      } else if (id === "armor") {
        ctx.beginPath();
        ctx.moveTo(x + 10 * s, y + 2 * s);
        ctx.lineTo(x + 17 * s, y + 5 * s);
        ctx.lineTo(x + 15 * s, y + 15 * s);
        ctx.lineTo(x + 10 * s, y + 19 * s);
        ctx.lineTo(x + 5 * s, y + 15 * s);
        ctx.lineTo(x + 3 * s, y + 5 * s);
        ctx.closePath();
        ctx.fill();
      } else if (id === "food") {
        ctx.beginPath();
        ctx.arc(x + 10 * s, y + 12 * s, 6 * s, 0, TWO_PI);
        ctx.fill();
        r(11, 3, 5, 3, "#6db45f");
        r(9, 4, 2, 5, "#6b3e19");
      } else if (id === "materials") {
        ctx.beginPath();
        ctx.moveTo(x + 10 * s, y + 1 * s);
        ctx.lineTo(x + 18 * s, y + 10 * s);
        ctx.lineTo(x + 10 * s, y + 19 * s);
        ctx.lineTo(x + 2 * s, y + 10 * s);
        ctx.closePath();
        ctx.fill();
      } else if (id === "utility") {
        r(3, 5, 14, 10, "#9a642e");
        r(6, 3, 8, 3, color);
        r(8, 8, 4, 4, "#ffd86b");
      } else {
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = -Math.PI / 2 + i * Math.PI / 4;
          const rad = i % 2 === 0 ? 9 * s : 4 * s;
          const px = x + 10 * s + Math.cos(a) * rad;
          const py = y + 10 * s + Math.sin(a) * rad;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    drawRecipeTile(ctx, r, x, y, size) {
      const state = this.recipeUiState(r);
      const can = state.key === "craftable";
      const selected = this.selectedRecipeId === r.id;
      const hover = this.pointInBox(this.mouse.x, this.mouse.y, x, y, size, size);
      const fills = {
        craftable: "rgba(37,84,50,0.96)",
        missing: "rgba(76,43,50,0.96)",
        full: "rgba(82,67,36,0.96)",
        locked: "rgba(31,36,48,0.94)"
      };
      ctx.fillStyle = fills[state.key] || fills.missing;
      ctx.fillRect(x, y, size, size);
      const tileTexture = this.textureFor(can ? "ui.recipeCraftable" : "ui.recipeMissing");
      if (tileTexture) this.drawTextureImage(ctx, tileTexture, x, y, size, size, can ? 0.6 : 0.42);
      ctx.fillStyle = hover ? "rgba(255,255,255,0.16)" : "rgba(255,255,255,0.09)";
      ctx.fillRect(x + 3, y + 3, size - 6, 4);
      ctx.fillStyle = "rgba(0,0,0,0.18)";
      ctx.fillRect(x + 3, y + size - 7, size - 6, 4);
      ctx.strokeStyle = selected ? "#ffd86b" : can ? "#7be989" : state.key === "missing" ? "#ff7d87" : hover ? "#9fb7dd" : "#5d6f8a";
      ctx.lineWidth = selected ? 2 : 1;
      ctx.strokeRect(x, y, size, size);
      ctx.lineWidth = 1;
      if (!can) ctx.globalAlpha = state.key === "locked" ? 0.38 : 0.68;
      this.drawItemIcon(ctx, r.output[0], x + 7, y + 6, size - 14);
      ctx.globalAlpha = 1;
      if (state.key === "missing") {
        ctx.fillStyle = "#ff7d87";
        ctx.fillRect(x + 3, y + size - 5, size - 6, 2);
      } else if (state.key === "craftable") {
        ctx.fillStyle = "#7be989";
        ctx.fillRect(x + 3, y + size - 5, size - 6, 2);
      }
      if (r.output[1] > 1) {
        ctx.fillStyle = "rgba(0,0,0,0.72)";
        ctx.fillRect(x + size - 15, y + size - 12, 14, 10);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 10px monospace";
        ctx.textAlign = "right";
        ctx.fillText(String(r.output[1]), x + size - 2, y + size - 3);
        ctx.textAlign = "left";
      }
      this.drawStationBadge(ctx, r.station, x + size - 13, y + 2);
    }

    drawStationBadge(ctx, station, x, y) {
      if (station === "none") return;
      ctx.fillStyle = station === "furnace" ? "#ff8b2a" : station === "anvil" ? "#b9c2cf" : "#d4a45d";
      ctx.fillRect(x, y, 10, 10);
      ctx.strokeStyle = "#11131c";
      ctx.strokeRect(x, y, 10, 10);
    }

    drawRecipeDetails(ctx) {
      const box = this.recipeDetailLayout();
      this.drawPixelPanel(ctx, box.x, box.y, box.w, box.h, "rgba(13,18,31,0.86)", "#5d6f8a");
      const r = this.selectedRecipe();
      if (!r) {
        ctx.fillStyle = "#9fb0c8";
        ctx.font = "12px monospace";
        ctx.fillText("No recipes", box.x + 12, box.y + 28);
        return;
      }
      const state = this.recipeUiState(r);
      const can = state.key === "craftable";
      const max = this.maxCraftableRecipe(r);
      const flash = this.recipeFlash > 0 ? Math.sin(this.recipeFlash * 35) * 0.18 + 0.2 : 0;
      if (flash > 0) {
        ctx.fillStyle = "rgba(255,216,107," + flash + ")";
        ctx.fillRect(box.x + 2, box.y + 2, box.w - 4, box.h - 4);
      }
      if (this.missingRecipeFlash > 0) {
        ctx.fillStyle = "rgba(255,74,90,0.16)";
        ctx.fillRect(box.x + 2, box.y + 2, box.w - 4, box.h - 4);
      }
      this.drawItemIcon(ctx, r.output[0], box.x + 10, box.y + 18, 44);
      ctx.fillStyle = RARITY_COLORS[(ITEMS[r.output[0]] || {}).rarity] || "#ffffff";
      ctx.font = "bold 12px monospace";
      ctx.fillText(ITEMS[r.output[0]].name.slice(0, 15), box.x + 60, box.y + 34);
      ctx.fillStyle = "#cfe0f7";
      ctx.font = "10px monospace";
      ctx.fillText("Output x" + r.output[1], box.x + 60, box.y + 49);
      ctx.fillStyle = state.color;
      ctx.fillText(state.label, box.x + 60, box.y + 63);
      ctx.fillStyle = "#cfe0f7";
      ctx.fillText("Needs: " + (r.station === "none" ? "Anywhere" : stationLabel(r.station)), box.x + 10, box.y + 82);
      if (r.station === "furnace") this.drawFurnacePreview(ctx, r);
      ctx.font = "bold 11px monospace";
      ctx.fillStyle = "#ffd86b";
      ctx.fillText("Ingredients", box.x + 10, box.y + (r.station === "furnace" ? 140 : 104));
      const startY = box.y + (r.station === "furnace" ? 156 : 120);
      const rows = this.recipeIngredientRows(r);
      for (let i = 0; i < Math.min(rows.length, 5); i++) {
        const row = rows[i];
        const have = row.fuel ? this.availableFuelUnits() : countItem(this.inventory, row.id);
        const need = row.need;
        const yy = startY + i * 20;
        const enough = have >= need;
        ctx.fillStyle = enough ? "rgba(35,74,48,0.38)" : "rgba(92,38,48,0.45)";
        ctx.fillRect(box.x + 7, yy - 15, box.w - 14, 17);
        this.drawItemIcon(ctx, row.id, box.x + 10, yy - 12, 16);
        ctx.fillStyle = enough ? "#7be989" : "#ff7d87";
        ctx.font = "10px monospace";
        ctx.fillText((row.fuel ? "Fuel" : ITEMS[row.id].name).slice(0, 10), box.x + 31, yy);
        ctx.textAlign = "right";
        ctx.fillText(have + "/" + need, box.x + box.w - 10, yy);
        ctx.textAlign = "left";
      }
      const labelOne = r.station === "furnace" ? "Smelt 1" : "Craft 1";
      const labelMax = max > 1 ? "Max " + max : "Max";
      this.drawUiButton(ctx, 754, 402, 58, 28, labelOne, can, this.pointInBox(this.mouse.x, this.mouse.y, 754, 402, 58, 28));
      this.drawUiButton(ctx, 820, 402, 62, 28, labelMax, max > 0, this.pointInBox(this.mouse.x, this.mouse.y, 820, 402, 62, 28));
      if (!can) {
        ctx.fillStyle = state.color;
        ctx.font = "10px monospace";
        ctx.fillText(state.label.slice(0, 20), box.x + 10, box.y + box.h - 12);
      }
    }

    drawFurnacePreview(ctx, r) {
      const y = 252;
      const input = r.ingredients[0] && r.ingredients[0][0];
      this.drawSlotFrame(ctx, 746, y, 42, false, false);
      this.drawSlotFrame(ctx, 786, y, 42, false, false);
      this.drawSlotFrame(ctx, 826, y, 42, false, this.furnaceOutputSlotAt(this.mouse.x, this.mouse.y));
      if (input) this.drawItemIcon(ctx, input, 752, y + 6, 26);
      this.drawItemIcon(ctx, "coal", 792, y + 6, 26);
      if (this.furnaceState && this.furnaceState.output) this.drawStack(ctx, this.furnaceState.output, 832, y + 6, 26);
      else this.drawItemIcon(ctx, r.output[0], 832, y + 6, 26);
      ctx.fillStyle = "#ff8b2a";
      ctx.fillRect(790, y + 42, 28, 5);
      ctx.fillStyle = "#ffd86b";
      ctx.fillRect(790, y + 42, 28 * clamp(this.furnaceState ? this.furnaceState.progress : 0, 0, 1), 5);
      ctx.fillStyle = "#9fb0c8";
      ctx.font = "9px monospace";
      const active = this.furnaceState && this.furnaceState.active;
      ctx.fillText(active ? "Queue " + active.remaining : "Fuel " + this.availableFuelUnits(), 746, y + 62);
    }

    drawUiButton(ctx, x, y, w, h, label, enabled, hover) {
      const texture = this.textureFor(hover ? "ui.buttonHover" : "ui.button");
      ctx.fillStyle = enabled ? hover ? "rgba(94,133,92,0.98)" : "rgba(54,92,63,0.96)" : "rgba(47,52,64,0.78)";
      ctx.fillRect(x, y, w, h);
      if (texture) this.drawTextureImage(ctx, texture, x + 1, y + 1, w - 2, h - 2, enabled ? 0.42 : 0.18);
      ctx.strokeStyle = enabled ? "#7be989" : "#68778e";
      ctx.strokeRect(x, y, w, h);
      ctx.fillStyle = enabled ? "#ffffff" : "#9faabc";
      ctx.font = "bold 10px monospace";
      ctx.textAlign = "center";
      ctx.fillText(label, x + w / 2, y + h / 2 + 4);
      ctx.textAlign = "left";
    }

    drawQuestMenu(ctx) {
      ctx.fillStyle = "rgba(5,8,15,0.9)";
      ctx.fillRect(W - 365, 90, 330, 360);
      ctx.strokeStyle = "#dce6f5";
      ctx.strokeRect(W - 365, 90, 330, 360);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 17px monospace";
      ctx.fillText("Quest Log", W - 340, 118);
      ctx.font = "12px monospace";
      for (let i = 0; i < OBJECTIVES.length; i++) {
        const done = OBJECTIVES[i].done(this);
        ctx.fillStyle = done ? "#7be989" : i === this.objectiveIndex ? "#fff06b" : "#cfe0f7";
        ctx.fillText((done ? "[x] " : "[ ] ") + OBJECTIVES[i].text, W - 340, 145 + i * 24);
      }
    }

    openPauseSubmenu(mode, tab) {
      this.returnToPause = true;
      this.state = "mainMenu";
      this.menuMode = mode;
      if (tab) this.settingsTab = tab;
    }

    closeMenuScreen() {
      if (this.returnToPause) {
        this.returnToPause = false;
        this.menuMode = "main";
        this.state = "pause";
      } else {
        this.menuMode = "main";
      }
    }

    showChoicePopup(title, message, choices) {
      this.popup = { title, message, choices: choices || [] };
    }

    drawPause(ctx) {
      ctx.fillStyle = "rgba(0,0,0,0.62)";
      ctx.fillRect(0, 0, W, H);
      this.drawPixelPanel(ctx, 260, 82, 440, 376, "rgba(8,12,22,0.94)", "#dce6f5");
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 30px monospace";
      ctx.textAlign = "center";
      ctx.fillText("Paused", W / 2, 120);
      ctx.textAlign = "left";
      const meta = this.worldMeta || {};
      const objective = OBJECTIVES[this.objectiveIndex] ? OBJECTIVES[this.objectiveIndex].text : "Explore the world";
      const info = [
        "World: " + (meta.name || "Unsaved World"),
        "Day " + (this.dayNumber || 1) + " | " + (meta.gameMode || this.gameMode()) + " | " + (this.settings.difficulty || "Normal"),
        "Objective: " + objective
      ];
      ctx.font = "12px monospace";
      info.forEach((line, i) => {
        ctx.fillStyle = i === 2 ? "#fff06b" : "#cfe0f7";
        this.wrapText(ctx, line, 306, 158 + i * 24, 348, 14);
      });
      this.buttons = [
        this.button(350, 252, 260, 38, "Resume", () => { this.state = "playing"; }),
        this.button(350, 310, 260, 38, "Settings", () => this.openPauseSubmenu("settingsFromPause", "Controls")),
        this.button(350, 368, 260, 38, "Save & Quit", () => this.saveAndQuitToMenu())
      ];
      this.drawButtons(ctx);
      this.drawPopup(ctx);
    }

    saveAndQuitToMenu() {
      this.saveGame(true);
      this.popup = null;
      this.inventoryOpen = false;
      this.questOpen = false;
      this.state = "mainMenu";
      this.menuMode = "main";
      this.returnToPause = false;
      this.addNotification("Saved and returned to main menu");
    }

    confirmExitToMenu() {
      this.showChoicePopup("Return to Main Menu", "Save before exiting this world?", [
        { text: "Save and Exit", action: () => { this.saveGame(true); this.popup = null; this.state = "mainMenu"; this.menuMode = "main"; this.returnToPause = false; } },
        { text: "Exit Unsaved", action: () => { this.popup = null; this.state = "mainMenu"; this.menuMode = "main"; this.returnToPause = false; } },
        { text: "Cancel", action: () => { this.popup = null; } }
      ]);
    }

    confirmQuitGame() {
      this.showChoicePopup("Quit Game", "Save before quitting?", [
        { text: "Save and Quit", action: () => { this.saveGame(true); this.popup = null; this.addNotification("Saved. Close the browser tab to quit."); } },
        { text: "Quit Unsaved", action: () => { this.popup = null; this.addNotification("Close the browser tab to quit."); } },
        { text: "Cancel", action: () => { this.popup = null; } }
      ]);
    }

    drawGameOver(ctx) {
      this.drawModal(ctx, "You Died");
      ctx.fillStyle = "#f2c4c4";
      ctx.font = "15px monospace";
      ctx.textAlign = "center";
      ctx.fillText(this.lastDeathCause || "Unknown cause", W / 2, 175);
      ctx.textAlign = "left";
      this.buttons = [
        this.button(390, 230, 180, 38, "Respawn", () => this.respawn()),
        this.button(390, 280, 180, 38, "Main Menu", () => { this.state = "mainMenu"; this.menuMode = "main"; })
      ];
      this.drawButtons(ctx);
    }

    drawVictory(ctx) {
      this.drawModal(ctx, "Victory");
      ctx.fillStyle = "#dfffe5";
      ctx.font = "14px monospace";
      const stats = [
        "Days survived: " + this.dayNumber,
        "Blocks mined: " + this.stats.blocksMined,
        "Enemies defeated: " + this.stats.enemiesDefeated,
        "Bosses defeated: " + this.stats.bossesDefeated,
        "Items crafted: " + this.stats.itemsCrafted
      ];
      stats.forEach((s, i) => ctx.fillText(s, 365, 170 + i * 26));
      this.buttons = [
        this.button(390, 330, 180, 38, "Continue", () => { this.state = "playing"; }),
        this.button(390, 380, 180, 38, "Main Menu", () => { this.state = "mainMenu"; this.menuMode = "main"; })
      ];
      this.drawButtons(ctx);
    }

    drawModal(ctx, title) {
      ctx.fillStyle = "rgba(0,0,0,0.58)";
      ctx.fillRect(0, 0, W, H);
      this.drawPixelPanel(ctx, 300, 115, 360, 330, "rgba(11,15,25,0.95)", "#dce6f5");
      ctx.fillStyle = "#fff";
      ctx.font = "bold 32px monospace";
      ctx.textAlign = "center";
      ctx.fillText(title, W / 2, 155);
      ctx.textAlign = "left";
    }

    drawMainMenu(ctx) {
      this.drawMenuBackdrop(ctx);
      this.buttons = [];
      if (this.menuMode === "worlds") this.drawWorldSelectMenu(ctx);
      else if (this.menuMode === "createWorld") this.drawCreateWorldMenu(ctx);
      else if (this.menuMode === "settings" || this.menuMode === "settingsFromPause") this.drawSettingsMenu(ctx);
      else if (this.menuMode === "texturePacks") this.drawTexturePacksMenu(ctx, false);
      else if (this.menuMode === "controls") this.drawControlsMenu(ctx);
      else if (this.menuMode === "credits") this.drawCreditsMenu(ctx);
      else if (this.menuMode === "exportWorld") this.drawExportWorldMenu(ctx);
      else if (this.menuMode === "worldSettings") this.drawWorldSettingsMenu(ctx);
      else this.drawMainLanding(ctx);
      this.drawNotifications(ctx);
      this.drawPopup(ctx);
    }

    drawMenuBackdrop(ctx) {
      const t = ((performance.now() / 1000) % 540) / 540;
      const sky = t > 0.55 ? "#18213b" : "#7fc0eb";
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);
      const menuBg = this.textureFor("background.menu");
      if (menuBg) this.drawTextureImage(ctx, menuBg, 0, 0, W, H, 0.18);
      const sun = this.textureFor("background.sun");
      if (sun) this.drawTextureFit(ctx, sun, 828, 54 + Math.sin((this.menuPulse || 0) * 0.9) * 8, 56, 56, 0);
      const clouds = this.textureFor("background.clouds");
      for (let i = 0; i < 7; i++) {
        const x = ((i * 180 + (this.menuCloud || 0)) % 1140) - 130;
        const y = 42 + (i % 3) * 34;
        if (clouds) this.drawTextureImage(ctx, clouds, x, y, 110, 42, 0.7);
        else {
          ctx.fillStyle = "rgba(255,255,255,0.72)";
          this.cloud(ctx, x, y, 1 + (i % 2) * 0.35);
        }
      }
      ctx.fillStyle = t > 0.55 ? "#26334d" : "#5d89aa";
      for (let i = 0; i < 9; i++) {
        const x = i * 140 - 70;
        ctx.beginPath();
        ctx.moveTo(x, 358);
        ctx.lineTo(x + 72, 185 + (i % 3) * 24);
        ctx.lineTo(x + 170, 358);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = t > 0.55 ? "#1f5530" : "#4f8f46";
      ctx.fillRect(0, 388, W, 152);
      for (let x = 0; x < W; x += TILE) {
        this.drawBlock(ctx, BLOCK.GRASS, x, 388);
        this.drawBlock(ctx, BLOCK.DIRT, x, 420);
        this.drawBlock(ctx, BLOCK.DIRT, x, 452);
        this.drawBlock(ctx, BLOCK.STONE, x, 484);
      }
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      ctx.fillRect(0, 0, W, H);
    }

    drawMainLanding(ctx) {
      const list = this.loadWorldList();
      const titleY = 86 + Math.sin((this.menuPulse || 0) * 2.2) * 3;
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.font = "bold 50px monospace";
      ctx.fillText("Blockbound Survival", W / 2 + 3, titleY + 3);
      ctx.fillStyle = "#fff7bf";
      ctx.fillText("Blockbound Survival", W / 2, titleY);
      ctx.font = "14px monospace";
      ctx.fillStyle = "#e7f2ff";
      ctx.fillText("Made in GDevelop 5", W / 2, titleY + 27);
      ctx.textAlign = "left";
      this.drawPixelPanel(ctx, 340, 142, 280, 330, "rgba(8,12,22,0.82)", "#dce6f5");
      const playText = list.length ? "Play Last World" : "Play";
      this.buttons = [
        this.button(380, 176, 200, 34, playText, () => this.startLastWorld()),
        this.button(380, 218, 200, 34, "Worlds", () => { this.menuMode = "worlds"; }),
        this.button(380, 260, 200, 34, "Create New World", () => { this.createWorldDraft = defaultWorldOptions(this.nextWorldName()); this.createWorldDraft.difficulty = this.settings.difficulty; this.createWorldDraft.texturePack = this.settings.texturePack; this.menuMode = "createWorld"; }),
        this.button(380, 302, 200, 34, "Settings", () => { this.settingsTab = "Graphics"; this.menuMode = "settings"; }),
        this.button(380, 344, 200, 34, "Texture Packs", () => { this.menuMode = "texturePacks"; }),
        this.button(380, 386, 200, 34, "Controls", () => { this.menuMode = "controls"; }),
        this.button(380, 428, 96, 30, "Credits", () => { this.menuMode = "credits"; }),
        this.button(484, 428, 96, 30, "Quit", () => this.addNotification("Close the browser tab to quit."))
      ];
      this.drawButtons(ctx);
      ctx.fillStyle = "#cfe0f7";
      ctx.font = "11px monospace";
      ctx.fillText("v" + GAME_VERSION, 18, H - 18);
      ctx.textAlign = "right";
      ctx.fillText((this.importedTextures ? this.importedTextures.loaded : 0) + " item/block textures", W - 18, H - 18);
      ctx.textAlign = "left";
    }

    drawWorldSelectMenu(ctx) {
      const worlds = this.loadWorldList();
      this.savedWorlds = worlds;
      this.drawPixelPanel(ctx, 64, 52, 832, 438, "rgba(8,12,22,0.9)", "#dce6f5");
      ctx.fillStyle = "#fff7bf";
      ctx.font = "bold 28px monospace";
      ctx.fillText("Worlds", 94, 92);
      ctx.fillStyle = "#cfe0f7";
      ctx.font = "12px monospace";
      ctx.fillText("Saved worlds are stored separately. Most recent worlds appear first.", 94, 116);
      const pageSize = 4;
      const maxPage = Math.max(0, Math.ceil(worlds.length / pageSize) - 1);
      this.worldListScroll = clamp(this.worldListScroll || 0, 0, maxPage);
      const start = this.worldListScroll * pageSize;
      const visible = worlds.slice(start, start + pageSize);
      if (!visible.length) {
        ctx.fillStyle = "#9fb0c8";
        ctx.font = "bold 18px monospace";
        ctx.fillText("No worlds found. Create a new world.", 250, 260);
      }
      visible.forEach((meta, i) => this.drawWorldCard(ctx, meta, 94, 140 + i * 76, i));
      this.buttons.push(
        this.button(94, 448, 150, 30, "Create New World", () => { this.createWorldDraft = defaultWorldOptions(this.nextWorldName()); this.createWorldDraft.difficulty = this.settings.difficulty; this.menuMode = "createWorld"; }),
        this.button(254, 448, 120, 30, "Import Text", () => this.importWorldFromPrompt()),
        this.button(384, 448, 120, 30, "Import File", () => this.importWorldFromFile()),
        this.button(608, 448, 68, 30, "Prev", () => { this.worldListScroll = Math.max(0, this.worldListScroll - 1); }, this.worldListScroll > 0),
        this.button(684, 448, 68, 30, "Next", () => { this.worldListScroll = Math.min(maxPage, this.worldListScroll + 1); }, this.worldListScroll < maxPage),
        this.button(762, 448, 92, 30, "Back", () => this.closeMenuScreen())
      );
      this.drawButtons(ctx);
    }

    drawWorldCard(ctx, meta, x, y) {
      this.drawPixelPanel(ctx, x, y, 760, 62, "rgba(13,18,31,0.86)", "#5d6f8a");
      if (meta.thumbnail) {
        const img = new Image();
        img.src = meta.thumbnail;
        if (img.complete) this.drawTextureImage(ctx, img, x + 8, y + 8, 76, 43, 1);
      } else {
        ctx.fillStyle = meta.difficulty === "Nightmare" ? "#4b205f" : "#5c8ec0";
        ctx.fillRect(x + 8, y + 8, 76, 43);
        ctx.fillStyle = "#58a84f";
        ctx.fillRect(x + 8, y + 34, 76, 17);
      }
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 14px monospace";
      ctx.fillText(meta.name, x + 98, y + 20);
      ctx.font = "11px monospace";
      ctx.fillStyle = "#cfe0f7";
      ctx.fillText(meta.gameMode + " | " + meta.difficulty + " | Day " + (meta.days || 1) + " | " + friendlyDate(meta.lastPlayed), x + 98, y + 38);
      ctx.fillStyle = "#9fb0c8";
      ctx.fillText("Seed " + String(meta.seedText || meta.seed || "").slice(0, 22) + (meta.imported ? " | Imported" : ""), x + 98, y + 54);
      const bx = x + 430;
      this.buttons.push(
        this.button(bx, y + 14, 58, 24, "Play", () => this.loadWorld(meta.id)),
        this.button(bx + 64, y + 14, 72, 24, "Rename", () => { const v = window.prompt("Rename world:", meta.name); if (v) this.renameWorld(meta.id, v); }),
        this.button(bx + 142, y + 14, 78, 24, "Duplicate", () => this.duplicateWorld(meta.id)),
        this.button(bx + 226, y + 14, 64, 24, "Export", () => this.openExportWorld(meta.id)),
        this.button(bx + 296, y + 14, 58, 24, "Delete", () => {
          this.showChoicePopup("Delete World", "Delete " + meta.name + "? This cannot be undone.", [
            { text: "Delete", action: () => { this.deleteWorld(meta.id); this.popup = null; } },
            { text: "Cancel", action: () => { this.popup = null; } }
          ]);
        })
      );
    }

    drawCreateWorldMenu(ctx) {
      const d = this.createWorldDraft || defaultWorldOptions(this.nextWorldName());
      this.createWorldDraft = d;
      this.drawPixelPanel(ctx, 150, 54, 660, 432, "rgba(8,12,22,0.91)", "#dce6f5");
      ctx.fillStyle = "#fff7bf";
      ctx.font = "bold 26px monospace";
      ctx.fillText("Create New World", 190, 92);
      ctx.fillStyle = "#cfe0f7";
      ctx.font = "12px monospace";
      ctx.fillText("Choose the feel of this world before it is generated.", 190, 116);
      const row = (label, value, x, y, action, enabled) => {
        ctx.fillStyle = "#9fb0c8";
        ctx.font = "11px monospace";
        ctx.fillText(label, x, y - 6);
        this.buttons.push(this.button(x, y, 270, 30, value, action, enabled !== false));
      };
      row("World Name", d.name, 190, 150, () => { const v = window.prompt("World name:", d.name); if (v) d.name = sanitizeWorldName(v); });
      row("Seed", d.seed || "Random Seed", 500, 150, () => { const v = window.prompt("World seed:", d.seed || ""); if (v !== null) d.seed = String(v); });
      row("Game Mode", d.gameMode, 190, 198, () => { d.gameMode = cycleValue(GAME_MODES, d.gameMode); if (d.gameMode === "Creative") d.keepInventory = true; });
      row("Difficulty", d.difficulty, 500, 198, () => { d.difficulty = cycleValue(DIFFICULTIES, d.difficulty); if (d.difficulty === "Easy") d.keepInventory = true; if (d.difficulty === "Nightmare") d.keepInventory = false; });
      row("World Size", d.worldSize, 190, 246, () => { d.worldSize = cycleValue(WORLD_SIZES, d.worldSize); });
      row("Texture Pack", texturePackDisplayName(d.texturePack), 500, 246, () => { d.texturePack = cycleValue(TEXTURE_PACKS, d.texturePack); });
      row("Structures", d.generateStructures ? "On" : "Off", 190, 294, () => { d.generateStructures = !d.generateStructures; });
      row("Starting Chest", d.startingChest ? "On" : "Off", 500, 294, () => { d.startingChest = !d.startingChest; });
      row("Keep Inventory", d.keepInventory ? "On" : "Off", 190, 342, () => { d.keepInventory = !d.keepInventory; });
      row("Cheats", d.cheats ? "On" : "Off", 500, 342, () => { d.cheats = !d.cheats; });
      this.buttons.push(
        this.button(250, 420, 190, 34, "Create World", () => this.createWorldFromDraft()),
        this.button(520, 420, 150, 34, "Back", () => this.closeMenuScreen())
      );
      this.drawButtons(ctx);
    }

    drawSettingsSidebar(ctx, sidebar) {
      let y = sidebar.y;
      let group = "";
      for (const tab of SETTINGS_TABS) {
        if (tab.group !== group) {
          group = tab.group;
          ctx.fillStyle = "#d7e3f6";
          ctx.font = "bold 11px monospace";
          ctx.fillText(group, sidebar.x, y + 9);
          y += 17;
        }
        const selected = this.settingsTab === tab.id;
        const hover = this.pointInBox(this.mouse.x, this.mouse.y, sidebar.x, y, sidebar.w, 32);
        ctx.fillStyle = selected ? "rgba(214,224,240,0.95)" : hover ? "rgba(96,112,132,0.92)" : "rgba(186,190,196,0.82)";
        ctx.fillRect(sidebar.x, y, sidebar.w, 32);
        ctx.strokeStyle = selected ? "#ffffff" : "#37465f";
        ctx.strokeRect(sidebar.x, y, sidebar.w, 32);
        ctx.fillStyle = selected ? "#111722" : "#202938";
        ctx.font = "bold 11px monospace";
        this.drawSettingsCategoryIcon(ctx, tab.icon, sidebar.x + 8, y + 8, 16, selected);
        ctx.fillText(tab.label, sidebar.x + 34, y + 20);
        const nav = this.button(sidebar.x, y, sidebar.w, 32, tab.label, () => { this.settingsTab = tab.id; }, !selected);
        nav.customDraw = true;
        this.buttons.push(nav);
        y += 38;
      }
    }

    drawSettingsCategoryIcon(ctx, icon, x, y, size, selected) {
      const s = size / 16;
      const dark = selected ? "#172031" : "#1f2938";
      const accent = selected ? "#3f6f9b" : "#5b6f8f";
      const light = selected ? "#101722" : "#dbe7f8";
      const r = (rx, ry, rw, rh, fill) => {
        ctx.fillStyle = fill;
        ctx.fillRect(Math.round(x + rx * s), Math.round(y + ry * s), Math.max(1, Math.round(rw * s)), Math.max(1, Math.round(rh * s)));
      };
      ctx.save();
      if (icon === "keyboard") {
        r(1, 4, 14, 9, dark); r(3, 6, 2, 2, light); r(6, 6, 2, 2, light); r(9, 6, 2, 2, light); r(12, 6, 2, 2, light); r(4, 10, 8, 1, light);
      } else if (icon === "touch") {
        r(4, 1, 8, 14, dark); r(5, 3, 6, 9, accent); r(7, 13, 2, 1, light);
      } else if (icon === "world") {
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.arc(x + 8 * s, y + 8 * s, 7 * s, 0, TWO_PI);
        ctx.fill();
        r(3, 8, 10, 2, accent); r(7, 2, 2, 12, accent);
      } else if (icon === "profile") {
        r(2, 11, 12, 3, dark);
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.arc(x + 8 * s, y + 5 * s, 4 * s, 0, TWO_PI);
        ctx.fill();
      } else if (icon === "video") {
        r(1, 3, 14, 9, dark); r(3, 5, 10, 5, accent); r(6, 13, 4, 1, dark);
      } else if (icon === "audio") {
        r(2, 6, 4, 5, dark); r(6, 4, 4, 9, dark);
        ctx.strokeStyle = dark;
        ctx.lineWidth = Math.max(1, Math.round(2 * s));
        ctx.beginPath();
        ctx.arc(x + 9 * s, y + 8 * s, 4 * s, -0.8, 0.8);
        ctx.stroke();
      } else if (icon === "access") {
        r(7, 4, 2, 9, dark); r(4, 6, 8, 2, dark); r(3, 13, 4, 2, dark); r(9, 13, 4, 2, dark);
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.arc(x + 8 * s, y + 2 * s, 2 * s, 0, TWO_PI);
        ctx.fill();
      } else {
        r(2, 2, 5, 5, dark); r(8, 2, 5, 5, accent); r(5, 8, 5, 5, dark); r(11, 8, 3, 5, accent);
      }
      ctx.restore();
    }

    drawSettingsMenu(ctx) {
      if (this.menuMode === "settingsFromPause") this.returnToPause = true;
      this.settingsTab = settingsTabDefinition(this.settingsTab || "Graphics").id;
      const tab = settingsTabDefinition(this.settingsTab);
      const panel = { x: 66, y: 42, w: 828, h: 456 };
      const sidebar = { x: 96, y: 112, w: 220, h: 332 };
      const content = { x: 338, y: 112, w: 516, h: 310 };
      this.drawPixelPanel(ctx, panel.x, panel.y, panel.w, panel.h, "rgba(8,12,22,0.91)", "#dce6f5");
      ctx.fillStyle = "#fff7bf";
      ctx.font = "bold 26px monospace";
      ctx.fillText("Settings", 96, 82);
      ctx.fillStyle = "#cfe0f7";
      ctx.font = "12px monospace";
      ctx.fillText("Choose a category on the left.", 96, 102);
      this.drawSettingsSidebar(ctx, sidebar);
      this.drawPixelPanel(ctx, content.x, content.y, content.w, content.h, "rgba(18,23,34,0.72)", "#5d6f8a");
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 16px monospace";
      ctx.fillText((tab.id === "Mobile" ? "Touch" : tab.id) + " Settings", content.x + 18, content.y + 28);
      ctx.fillStyle = "#9fb0c8";
      ctx.font = "10px monospace";
      ctx.fillText("Changes save automatically. Use Apply for a manual save.", content.x + 18, content.y + 46);
      const optionW = 224;
      const optionGap = 24;
      const startX = content.x + 18;
      const startY = content.y + 64;
      const b = (col, row, label, action, enabled) => {
        this.buttons.push(this.button(startX + col * (optionW + optionGap), startY + row * 42, optionW, 30, label, () => { action(); this.saveSettings(true); }, enabled !== false));
      };
      if (this.settingsTab === "World") {
        const meta = this.worldMeta || { name: "No World", gameMode: "Survival", difficulty: this.settings.difficulty, seedText: "" };
        ctx.fillStyle = "#cfe0f7";
        ctx.font = "11px monospace";
        ctx.fillText("Seed: " + String(meta.seedText || this.seed || "").slice(0, 54), startX, startY - 10);
        b(0, 0, "Rename: " + String(meta.name || "World").slice(0, 16), () => { const v = window.prompt("World name:", meta.name); if (v && this.worldMeta) { this.worldMeta.name = sanitizeWorldName(v); this.saveGame(true); } }, !!this.worldMeta);
        b(1, 0, "Difficulty " + this.settings.difficulty, () => { this.settings.difficulty = cycleValue(DIFFICULTIES, this.settings.difficulty); if (this.worldMeta) this.worldMeta.difficulty = this.settings.difficulty; });
        b(0, 1, "Game Mode " + (meta.gameMode || this.gameMode()), () => { if (meta.cheats && this.worldMeta) { this.worldMeta.gameMode = cycleValue(GAME_MODES, this.worldMeta.gameMode); } else this.addNotification("Enable cheats to change game mode"); }, !!meta.cheats);
        b(1, 1, "Keep Inventory " + (this.keepInventoryEnabled() ? "On" : "Off"), () => { if (this.worldMeta) this.worldMeta.keepInventory = !this.worldMeta.keepInventory; }, !!this.worldMeta);
        b(0, 2, "Coordinates " + (this.settings.showCoordinates ? "On" : "Off"), () => { this.settings.showCoordinates = !this.settings.showCoordinates; });
        b(1, 2, "Autosave " + this.settings.autoSaveInterval + "s", () => { this.settings.autoSaveInterval = this.settings.autoSaveInterval >= 300 ? 60 : this.settings.autoSaveInterval + 60; });
        b(0, 3, "Texture " + texturePackDisplayName(this.settings.texturePack), () => { this.settings.texturePack = cycleValue(TEXTURE_PACKS, this.settings.texturePack); });
        b(1, 3, "Texture Style " + this.settings.textureStyle, () => { this.settings.textureStyle = cycleValue(TEXTURE_STYLES, this.settings.textureStyle); });
      } else if (this.settingsTab === "Graphics") {
        b(0, 0, "Fullscreen " + (document.fullscreenElement ? "On" : "Off"), () => this.toggleFullscreen());
        b(1, 0, "Show FPS " + (this.settings.showFps ? "On" : "Off"), () => { this.settings.showFps = !this.settings.showFps; });
        b(0, 1, "Screen Shake " + (this.settings.screenShake ? "On" : "Off"), () => { this.settings.screenShake = !this.settings.screenShake; });
        b(1, 1, "Particles " + this.settings.particles, () => { this.settings.particles = cycleValue(["Low", "Medium", "High"], this.settings.particles); });
        b(0, 2, "Lighting " + this.settings.lighting, () => { this.settings.lighting = cycleValue(["Off", "Simple", "Enhanced"], this.settings.lighting); });
        b(1, 2, "Texture Style " + this.settings.textureStyle, () => { this.settings.textureStyle = cycleValue(TEXTURE_STYLES, this.settings.textureStyle); });
        b(0, 3, "UI Scale " + this.settings.uiScale.toFixed(1), () => { this.settings.uiScale = this.settings.uiScale >= 1.4 ? 0.8 : Math.round((this.settings.uiScale + 0.2) * 10) / 10; });
        b(1, 3, "Resolution " + this.settings.resolutionScale.toFixed(1), () => { this.settings.resolutionScale = this.settings.resolutionScale >= 1.5 ? 0.8 : Math.round((this.settings.resolutionScale + 0.1) * 10) / 10; });
      } else if (this.settingsTab === "Audio") {
        [["Master", "masterVolume"], ["Music", "musicVolume"], ["Sound", "soundVolume"], ["UI", "uiVolume"], ["Ambient", "ambientVolume"]].forEach((row, i) => {
          b(i % 2, Math.floor(i / 2), row[0] + " " + this.settings[row[1]], () => { this.settings[row[1]] = (this.settings[row[1]] + 25) % 125; });
        });
      } else if (this.settingsTab === "Controls") {
        this.drawControlsList(ctx, content.x + 18, content.y + 62, true);
      } else if (this.settingsTab === "Mobile") {
        b(0, 0, "Mode " + this.settings.controlMode, () => { this.settings.controlMode = cycleValue(CONTROL_MODES, this.settings.controlMode); if (this.settings.controlMode === "Mobile Touch") this.lastInputType = "touch"; });
        b(1, 0, "Joystick " + this.settings.joystickMode, () => { this.settings.joystickMode = cycleValue(JOYSTICK_MODES, this.settings.joystickMode); });
        b(0, 1, "Layout " + this.settings.mobileLayout, () => { this.settings.mobileLayout = cycleValue(MOBILE_LAYOUTS, this.settings.mobileLayout); });
        b(1, 1, "Button Size " + Math.round(this.settings.mobileButtonSize), () => { this.settings.mobileButtonSize = this.settings.mobileButtonSize >= 72 ? 48 : this.settings.mobileButtonSize + 4; });
        b(0, 2, "Stick Size " + Math.round(this.settings.mobileJoystickSize), () => { this.settings.mobileJoystickSize = this.settings.mobileJoystickSize >= 112 ? 72 : this.settings.mobileJoystickSize + 8; });
        b(1, 2, "Opacity " + Math.round(this.settings.mobileButtonOpacity * 100) + "%", () => { this.settings.mobileButtonOpacity = this.settings.mobileButtonOpacity >= 0.9 ? 0.5 : Math.round((this.settings.mobileButtonOpacity + 0.1) * 10) / 10; });
        b(0, 3, "Touch Mine " + (this.settings.mobileTapToMine ? "On" : "Off"), () => { this.settings.mobileTapToMine = !this.settings.mobileTapToMine; });
        b(1, 3, "Touch Place " + (this.settings.mobileTapToPlace ? "On" : "Off"), () => { this.settings.mobileTapToPlace = !this.settings.mobileTapToPlace; });
        b(0, 4, "Auto Jump " + (this.settings.mobileAutoJump ? "On" : "Off"), () => { this.settings.mobileAutoJump = !this.settings.mobileAutoJump; });
        b(1, 4, "Mobile Perf " + (this.settings.mobilePerformanceMode ? "On" : "Off"), () => { this.settings.mobilePerformanceMode = !this.settings.mobilePerformanceMode; if (this.settings.mobilePerformanceMode) { this.settings.particles = "Low"; this.settings.lighting = "Simple"; } });
      } else if (this.settingsTab === "Gameplay") {
        b(0, 0, "Difficulty " + this.settings.difficulty, () => { this.settings.difficulty = cycleValue(DIFFICULTIES, this.settings.difficulty); if (this.worldMeta) this.worldMeta.difficulty = this.settings.difficulty; });
        b(1, 0, "Autosave " + this.settings.autoSaveInterval + "s", () => { this.settings.autoSaveInterval = this.settings.autoSaveInterval >= 300 ? 60 : this.settings.autoSaveInterval + 60; });
        b(0, 1, "Objectives " + (this.settings.showObjectives ? "On" : "Off"), () => { this.settings.showObjectives = !this.settings.showObjectives; });
        b(1, 1, "Auto Pickup " + (this.settings.autoPickup ? "On" : "Off"), () => { this.settings.autoPickup = !this.settings.autoPickup; });
        b(0, 2, "Damage Numbers " + (this.settings.showDamageNumbers ? "On" : "Off"), () => { this.settings.showDamageNumbers = !this.settings.showDamageNumbers; });
        b(1, 2, "HUD Scale " + this.settings.hudScale.toFixed(1), () => { this.settings.hudScale = this.settings.hudScale >= 1.3 ? 0.8 : Math.round((this.settings.hudScale + 0.1) * 10) / 10; });
        b(0, 3, "HUD " + this.settings.hudPosition, () => { this.settings.hudPosition = cycleValue(["Classic Bottom", "Top Left", "Compact"], this.settings.hudPosition); });
        b(1, 3, "Armor Bar " + (this.settings.showArmorBar ? "On" : "Off"), () => { this.settings.showArmorBar = !this.settings.showArmorBar; });
        b(0, 4, "XP Bar " + (this.settings.showXPBar ? "On" : "Off"), () => { this.settings.showXPBar = !this.settings.showXPBar; });
        b(1, 4, "Offhand " + (this.settings.showOffhandSlot ? "On" : "Off"), () => { this.settings.showOffhandSlot = !this.settings.showOffhandSlot; });
      } else if (this.settingsTab === "Accessibility") {
        b(0, 0, "Larger Text " + (this.settings.largerText ? "On" : "Off"), () => { this.settings.largerText = !this.settings.largerText; });
        b(1, 0, "High Contrast " + (this.settings.highContrast ? "On" : "Off"), () => { this.settings.highContrast = !this.settings.highContrast; });
        b(0, 1, "Reduce Flash " + (this.settings.reduceFlashing ? "On" : "Off"), () => { this.settings.reduceFlashing = !this.settings.reduceFlashing; });
        b(1, 1, "Simple Particles", () => { this.settings.particles = "Low"; this.settings.screenShake = false; });
        b(0, 2, "Colour Bars " + (this.settings.colourBlindBars ? "On" : "Off"), () => { this.settings.colourBlindBars = !this.settings.colourBlindBars; });
      } else {
        this.drawTexturePacksSettings(ctx, content);
      }
      this.buttons.push(
        this.button(338, 448, 120, 30, "Apply", () => this.saveSettings()),
        this.button(470, 448, 150, 30, "Reset Defaults", () => this.resetSettings()),
        this.button(754, 448, 100, 30, "Back", () => this.closeMenuScreen())
      );
      this.drawButtons(ctx);
    }

    drawTexturePacksSettings(ctx, content) {
      const report = this.textureReport();
      const x = content.x + 18;
      const y = content.y + 68;
      const currentLabel = this.settings.texturePack === "Imported" ? "Local item/block textures" : "Default game art";
      ctx.fillStyle = "#cfe0f7";
      ctx.font = "11px monospace";
      ctx.fillText("Current: " + currentLabel + " | " + report.loaded + "/" + report.total + " matches", x, y - 12);
      ctx.fillText("The texture pack only changes items and blocks.", x, y + 6);
      const preview = [
        ["Grass", "block." + BLOCK.GRASS],
        ["Stone", "block." + BLOCK.STONE],
        ["Wood", "block." + BLOCK.WOOD],
        ["Ore", "block." + BLOCK.IRON_ORE],
        ["Pick", "item.ironPickaxe"],
        ["Sword", "item.ironSword"],
        ["Apple", "item.apple"]
      ];
      preview.forEach((p, i) => {
        const px = x + i * 58;
        const py = y + 34;
        this.drawSlotFrame(ctx, px, py, 44, false, false);
        const tex = this.textureFor(p[1]);
        if (p[1].startsWith("block.")) this.drawBlock(ctx, Number(p[1].split(".")[1]), px + 6, py + 6);
        else if (tex) this.drawTextureFit(ctx, tex, px + 6, py + 6, 28, 28, 0);
        ctx.fillStyle = "#9fb0c8";
        ctx.font = "9px monospace";
        ctx.fillText(p[0], px, py + 54);
      });
      this.buttons.push(
        this.button(x, y + 122, 152, 30, "Use Local Textures", () => { this.settings.texturePack = "Imported"; this.saveSettings(); }),
        this.button(x + 166, y + 122, 142, 30, "Use Default Art", () => { this.settings.texturePack = "Default"; this.saveSettings(); }),
        this.button(x + 322, y + 122, 110, 30, "Reload", () => this.reloadTextures())
      );
    }

    drawTexturePacksMenu(ctx, insideSettings) {
      if (!insideSettings) this.drawPixelPanel(ctx, 150, 62, 660, 412, "rgba(8,12,22,0.91)", "#dce6f5");
      const x = insideSettings ? 120 : 190;
      const y = insideSettings ? 178 : 108;
      const report = this.textureReport();
      const currentLabel = this.settings.texturePack === "Imported" ? "Local item/block textures" : "Default game art";
      ctx.fillStyle = "#fff7bf";
      ctx.font = "bold 22px monospace";
      ctx.fillText("Texture Packs", x, y);
      ctx.fillStyle = "#cfe0f7";
      ctx.font = "12px monospace";
      ctx.fillText("Current: " + currentLabel + " | Style: " + this.settings.textureStyle, x, y + 28);
      ctx.fillText("Local item/block matches: " + report.loaded + "/" + report.total + " | Missing fallback entries: " + report.missing.length, x, y + 48);
      ctx.fillText("Inventory, buttons, HUD, and menus always use the built-in GUI.", x, y + 68);
      const preview = [
        ["Grass", "block." + BLOCK.GRASS],
        ["Dirt", "block." + BLOCK.DIRT],
        ["Stone", "block." + BLOCK.STONE],
        ["Wood", "block." + BLOCK.WOOD],
        ["Ore", "block." + BLOCK.IRON_ORE],
        ["Pick", "item.ironPickaxe"],
        ["Sword", "item.ironSword"],
        ["Apple", "item.apple"]
      ];
      preview.forEach((p, i) => {
        const px = x + (i % 8) * 52;
        const py = y + 98;
        this.drawSlotFrame(ctx, px, py, 44, false, false);
        const tex = this.textureFor(p[1]);
        if (p[1].startsWith("block.")) this.drawBlock(ctx, Number(p[1].split(".")[1]), px + 6, py + 6);
        else if (tex) this.drawTextureFit(ctx, tex, px + 6, py + 6, 28, 28, 0);
        ctx.fillStyle = "#9fb0c8";
        ctx.font = "9px monospace";
        ctx.fillText(p[0], px, py + 54);
      });
      const by = y + 184;
      this.buttons.push(
        this.button(x, by, 160, 30, "Use Local Textures", () => { this.settings.texturePack = "Imported"; this.saveSettings(); }),
        this.button(x + 176, by, 160, 30, "Use Default Art", () => { this.settings.texturePack = "Default"; this.saveSettings(); }),
        this.button(x + 352, by, 140, 30, "Reload", () => this.reloadTextures())
      );
      if (!insideSettings) {
        this.buttons.push(this.button(x + 500, by, 90, 30, "Back", () => this.closeMenuScreen()));
        this.drawButtons(ctx);
      }
    }

    drawControlsMenu(ctx) {
      this.drawPixelPanel(ctx, 185, 90, 590, 360, "rgba(8,12,22,0.91)", "#dce6f5");
      ctx.fillStyle = "#fff7bf";
      ctx.font = "bold 24px monospace";
      ctx.textAlign = "center";
      ctx.fillText("Controls", W / 2, 130);
      ctx.textAlign = "left";
      this.drawControlsList(ctx, 230, 170);
      ctx.fillStyle = "#9fb0c8";
      ctx.font = "12px monospace";
      ctx.fillText("Key rebinding coming soon.", 230, 370);
      this.buttons = [this.button(390, 398, 180, 32, "Back", () => this.closeMenuScreen())];
      this.drawButtons(ctx);
    }

    drawControlsList(ctx, x, y, compact) {
      ctx.font = compact ? "10px monospace" : "13px monospace";
      const rowHeight = compact ? 23 : 30;
      const colGap = compact ? 238 : 260;
      const lines = compact ? [
        "A / D = Move",
        "Space = Jump",
        "Shift = Sprint",
        "Left Mouse = Mine / Attack",
        "Right Mouse = Place / Use",
        "R / Ctrl = Raise shield",
        "E = Inventory / crafting",
        "F = Use stations",
        "Q = Drop selected item",
        "1-9 = Hotbar",
        "Esc = Pause / close panels",
        "Tab = Objectives",
        "F5 = Quick save",
        "Mobile stick = Move",
        "Mobile Mine = Mine / attack",
        "Mobile Place = Place / use",
        "Mobile Use = Stations",
        "Mobile Shield = Block",
        "Double-tap hotbar = Use food"
      ] : [
        "A / D = Move",
        "Space = Jump",
        "Shift = Sprint",
        "Left Mouse = Mine / Attack",
        "Right Mouse = Place / Use",
        "R / Ctrl = Raise shield",
        "E = Inventory and crafting",
        "F = Interact with stations",
        "Q = Drop selected item",
        "1-9 = Hotbar",
        "Esc = Pause or close panels",
        "Tab = Objectives",
        "F5 = Quick save",
        "Mobile stick = Move",
        "Mobile Mine = Mine / attack",
        "Mobile Place = Place / use food",
        "Mobile Use = Crafting table / furnace / chest",
        "Mobile Shield = Hold to block",
        "Double-tap hotbar = Use selected food"
      ];
      lines.forEach((line, i) => {
        ctx.fillStyle = i % 2 ? "#cfe0f7" : "#ffffff";
        ctx.fillText(line, x + (i % 2) * colGap, y + Math.floor(i / 2) * rowHeight);
      });
    }

    drawCreditsMenu(ctx) {
      this.drawPixelPanel(ctx, 230, 100, 500, 340, "rgba(8,12,22,0.91)", "#dce6f5");
      ctx.fillStyle = "#fff7bf";
      ctx.font = "bold 25px monospace";
      ctx.textAlign = "center";
      ctx.fillText("Credits", W / 2, 142);
      ctx.textAlign = "left";
      const lines = [
        "Blockbound Survival",
        "Built in GDevelop 5",
        "Textures: imported from the local textures folder where matched.",
        "Fallback art: generated pixel placeholders.",
        "Sounds: lightweight placeholder tones.",
        "Created by this project owner with AI-assisted development."
      ];
      ctx.font = "13px monospace";
      lines.forEach((line, i) => {
        ctx.fillStyle = i === 0 ? "#ffffff" : "#cfe0f7";
        this.wrapText(ctx, line, 270, 190 + i * 34, 420, 16);
      });
      this.buttons = [this.button(390, 388, 180, 32, "Back", () => this.closeMenuScreen())];
      this.drawButtons(ctx);
    }

    drawExportWorldMenu(ctx) {
      this.drawPixelPanel(ctx, 128, 72, 704, 396, "rgba(8,12,22,0.91)", "#dce6f5");
      ctx.fillStyle = "#fff7bf";
      ctx.font = "bold 24px monospace";
      ctx.fillText("Export / Import", 168, 114);
      ctx.fillStyle = "#cfe0f7";
      ctx.font = "12px monospace";
      this.wrapText(ctx, this.importExportMessage || "Export a world as JSON, or import one from text/file in World Select.", 168, 146, 620, 16);
      const text = this.exportText || "";
      ctx.fillStyle = "rgba(0,0,0,0.38)";
      ctx.fillRect(168, 190, 624, 160);
      ctx.strokeStyle = "#5d6f8a";
      ctx.strokeRect(168, 190, 624, 160);
      ctx.fillStyle = "#9fb0c8";
      ctx.font = "11px monospace";
      const preview = text ? text.slice(0, 620).split("\n").slice(0, 8) : ["No export selected."];
      preview.forEach((line, i) => ctx.fillText(line.slice(0, 88), 184, 214 + i * 16));
      this.buttons = [
        this.button(190, 380, 140, 30, "Copy Text", () => this.copyExportText(), !!text),
        this.button(342, 380, 150, 30, "Download File", () => this.downloadExportText(), !!text),
        this.button(504, 380, 120, 30, "Worlds", () => { this.menuMode = "worlds"; this.exportText = ""; }),
        this.button(636, 380, 120, 30, "Back", () => this.closeMenuScreen())
      ];
      this.drawButtons(ctx);
    }

    drawWorldSettingsMenu(ctx) {
      const meta = this.worldMeta || { name: "No World", gameMode: "Survival", difficulty: this.settings.difficulty, seedText: "" };
      this.drawPixelPanel(ctx, 170, 76, 620, 388, "rgba(8,12,22,0.92)", "#dce6f5");
      ctx.fillStyle = "#fff7bf";
      ctx.font = "bold 24px monospace";
      ctx.fillText("World Settings", 210, 118);
      ctx.fillStyle = "#cfe0f7";
      ctx.font = "12px monospace";
      ctx.fillText("Seed: " + String(meta.seedText || this.seed || "").slice(0, 48), 210, 148);
      const b = (x, y, label, action, enabled) => this.buttons.push(this.button(x, y, 220, 30, label, action, enabled !== false));
      b(210, 182, "Rename: " + meta.name, () => { const v = window.prompt("World name:", meta.name); if (v) { meta.name = sanitizeWorldName(v); this.worldMeta.name = meta.name; this.saveGame(true); } });
      b(470, 182, "Difficulty " + this.settings.difficulty, () => { this.settings.difficulty = cycleValue(DIFFICULTIES, this.settings.difficulty); if (this.worldMeta) this.worldMeta.difficulty = this.settings.difficulty; this.saveSettings(true); });
      b(210, 230, "Game Mode " + meta.gameMode, () => { if (meta.cheats) { meta.gameMode = cycleValue(GAME_MODES, meta.gameMode); this.worldMeta.gameMode = meta.gameMode; } else this.addNotification("Enable cheats to change game mode"); }, !!meta.cheats);
      b(470, 230, "Keep Inventory " + (this.keepInventoryEnabled() ? "On" : "Off"), () => { if (this.worldMeta) this.worldMeta.keepInventory = !this.worldMeta.keepInventory; });
      b(210, 278, "Coordinates " + (this.settings.showCoordinates ? "On" : "Off"), () => { this.settings.showCoordinates = !this.settings.showCoordinates; this.saveSettings(true); });
      b(470, 278, "Texture " + texturePackDisplayName(this.settings.texturePack), () => { this.settings.texturePack = cycleValue(TEXTURE_PACKS, this.settings.texturePack); this.saveSettings(true); });
      b(210, 326, "Autosave " + this.settings.autoSaveInterval + "s", () => { this.settings.autoSaveInterval = this.settings.autoSaveInterval >= 300 ? 60 : this.settings.autoSaveInterval + 60; this.saveSettings(true); });
      b(470, 326, "Texture Style " + this.settings.textureStyle, () => { this.settings.textureStyle = cycleValue(TEXTURE_STYLES, this.settings.textureStyle); this.saveSettings(true); });
      this.buttons.push(
        this.button(296, 398, 150, 32, "Save", () => this.saveGame()),
        this.button(514, 398, 150, 32, "Back", () => this.closeMenuScreen())
      );
      this.drawButtons(ctx);
    }

    drawPopup(ctx) {
      if (!this.popup) return;
      ctx.fillStyle = "rgba(0,0,0,0.58)";
      ctx.fillRect(0, 0, W, H);
      this.drawPixelPanel(ctx, 280, 178, 400, 184, "rgba(9,13,22,0.97)", "#ffd86b");
      ctx.fillStyle = "#fff7bf";
      ctx.font = "bold 20px monospace";
      ctx.textAlign = "center";
      ctx.fillText(this.popup.title || "Confirm", W / 2, 218);
      ctx.textAlign = "left";
      ctx.fillStyle = "#e6eefc";
      ctx.font = "12px monospace";
      this.wrapText(ctx, this.popup.message || "", 310, 246, 340, 16);
      const choices = this.popup.choices || [];
      this.buttons = choices.map((choice, i) => this.button(310 + i * 116, 316, 106, 30, choice.text, choice.action));
      this.drawButtons(ctx);
    }

    toggleFullscreen() {
      try {
        if (document.fullscreenElement) {
          document.exitFullscreen();
        } else if (this.canvas.requestFullscreen) {
          this.canvas.requestFullscreen();
        }
      } catch (e) {
        this.addNotification("Fullscreen not available");
      }
    }

    button(x, y, w, h, text, action, enabled) {
      return { x, y, w, h, text, action: action || function () {}, enabled: enabled !== false };
    }

    drawButtons(ctx) {
      for (const b of this.buttons) {
        if (b.customDraw) continue;
        const enabled = b.enabled !== false;
        const hover = enabled && this.pointInRect(this.mouse.x, this.mouse.y, b);
        const press = hover && this.mouse.down ? 1 : 0;
        const texture = this.textureFor(hover ? "ui.buttonHover" : "ui.button");
        const x = b.x + press;
        const y = b.y + press;
        ctx.fillStyle = !enabled ? "rgba(45,50,62,0.78)" : hover ? "rgba(255,240,150,0.95)" : "rgba(16,22,34,0.9)";
        ctx.fillRect(x, y, b.w, b.h);
        if (texture) this.drawTextureImage(ctx, texture, x + 1, y + 1, b.w - 2, b.h - 2, enabled ? hover ? 0.34 : 0.22 : 0.1);
        ctx.strokeStyle = !enabled ? "#536071" : hover ? "#ffffff" : "#8aa0bf";
        ctx.strokeRect(x, y, b.w, b.h);
        ctx.fillStyle = !enabled ? "#8b95a8" : hover ? "#182036" : "#f2f6ff";
        ctx.font = b.w < 120 ? "bold 12px monospace" : "bold 14px monospace";
        ctx.textAlign = "center";
        ctx.fillText(b.text, x + b.w / 2, y + b.h / 2 + 5);
        ctx.textAlign = "left";
      }
    }

    pointInRect(x, y, r) {
      return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
    }

    wrapText(ctx, text, x, y, maxWidth, lineHeight) {
      const words = text.split(" ");
      let line = "";
      for (const word of words) {
        const test = line ? line + " " + word : word;
        if (ctx.measureText(test).width > maxWidth && line) {
          ctx.fillText(line, x, y);
          line = word;
          y += lineHeight;
        } else {
          line = test;
        }
      }
      if (line) ctx.fillText(line, x, y);
    }
  }

  function mount(options) {
    return new BlockboundGame(options || {});
  }

  window.BlockboundRuntime = {
    mount,
    BLOCK,
    BLOCKS,
    ITEMS,
    RECIPES,
    OBJECTIVES
  };
})();
