$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$runtimePath = Join-Path $root "src\blockbound.js"
$gamePath = Join-Path $root "game.json"
$runtime = Get-Content -Raw -LiteralPath $runtimePath
$inline = @(
  "if (!window.__blockboundGDevelopMounted) {",
  "  var host = document.createElement('div');",
  "  host.style.position = 'fixed';",
  "  host.style.inset = '0';",
  "  host.style.zIndex = '9999';",
  "  host.style.background = '#11131c';",
  "  document.body.appendChild(host);",
  "  if (!window.BlockboundRuntime) {"
) + ($runtime -split "`r?`n" | ForEach-Object { "    " + $_ }) + @(
  "  }",
  "  window.__blockboundGDevelopMounted = window.BlockboundRuntime.mount({ host: host, gdevelopScene: runtimeScene });",
  "}"
)

function Variable($name, $type, $value) {
  if ($value -is [array]) { $value = $value[0] }
  $v = [ordered]@{ name = $name; type = $type }
  if ($type -eq "structure") { $v.children = @() }
  elseif ($type -eq "number") { $v.value = [double]$value }
  elseif ($type -eq "boolean") { $v.value = [bool]$value }
  else { $v.value = [string]$value }
  return $v
}

function SceneVariable($name, $type, $value) {
  $v = Variable $name $type $value
  $v.persistentUuid = [guid]::NewGuid().ToString()
  $v.folded = $true
  return $v
}

function TextObject($name, $text, $size) {
  return [ordered]@{
    assetStoreId = ""
    name = $name
    type = "TextObject::Text"
    variables = @()
    effects = @()
    behaviors = @()
    string = $text
    font = ""
    textAlignment = "center"
    characterSize = $size
    color = [ordered]@{ r = 255; g = 255; b = 255 }
    content = [ordered]@{
      bold = $false
      isOutlineEnabled = $false
      isShadowEnabled = $false
      italic = $false
      outlineColor = "255;255;255"
      outlineThickness = 2
      shadowAngle = 90
      shadowBlurRadius = 2
      shadowColor = "0;0;0"
      shadowDistance = 4
      shadowOpacity = 127
      smoothed = $false
      underlined = $false
      text = $text
      font = ""
      textAlignment = "center"
      verticalTextAlignment = "top"
      characterSize = $size
      lineHeight = 0
      color = "255;255;255"
    }
  }
}

function DrawerObject($name, $r, $g, $b) {
  return [ordered]@{
    assetStoreId = ""
    name = $name
    type = "PrimitiveDrawing::Drawer"
    variables = @()
    effects = @()
    behaviors = @()
    fillOpacity = 255
    outlineSize = 1
    outlineOpacity = 255
    absoluteCoordinates = $false
    clearBetweenFrames = $true
    antialiasing = "none"
    fillColor = [ordered]@{ r = $r; g = $g; b = $b }
    outlineColor = [ordered]@{ r = 20; g = 24; b = 32 }
  }
}

function Layer($name, $ui) {
  return [ordered]@{
    ambientLightColorB = 200
    ambientLightColorG = 200
    ambientLightColorR = 200
    camera2DPlaneMaxDrawingDistance = 5000
    camera3DFarPlaneDistance = 10000
    camera3DFieldOfView = 45
    camera3DNearPlaneDistance = 3
    cameraType = ""
    followBaseLayerCamera = [bool]$ui
    isLightingLayer = $false
    isLocked = $false
    name = $name
    renderingType = ""
    visibility = $true
    cameras = @(
      if ($name -eq "") {
        [ordered]@{ defaultSize = $true; defaultViewport = $true; height = 0; viewportBottom = 1; viewportLeft = 0; viewportRight = 1; viewportTop = 0; width = 0 }
      }
    )
    effects = @()
  }
}

function CommentEvent($text) {
  return [ordered]@{
    type = "BuiltinCommonInstructions::Comment"
    color = [ordered]@{ b = 109; g = 230; r = 255; textB = 0; textG = 0; textR = 0 }
    comment = $text
  }
}

function Scene($name, $title, $withRuntime) {
  $events = @(
    CommentEvent "Scene: $title"
  )
  if ($withRuntime) {
    $events += CommentEvent "Boots the complete Blockbound Survival runtime. Major systems: OpenInventory, CloseInventory, OpenCraftingMode, UpdateRecipeBook, SelectRecipe, CanCraftRecipe, CraftRecipe, CraftMaxRecipe, HasIngredients, RemoveIngredients, AddCraftedOutput, UnlockRecipesFromItem, IsNearStation, OpenNearestStation, UpdateHunger, EatFood, ApplyStarvationDamage, UpdateHealthRegen, RespawnPlayer, GenerateOrApplyImprovedTextures, UpdateBlockBreakingVisual, SpawnBlockParticles, UpdatePlacementPreview, CanPlaceBlock, UpdateObjectiveProgress, BalanceEnemySpawns, SaveGame, LoadGame."
    $events += [ordered]@{
      type = "BuiltinCommonInstructions::JsCode"
      inlineCode = $inline
      parameterObjects = ""
      useStrict = $true
      eventsSheetExpanded = $false
    }
  } else {
    $events += CommentEvent "This scene is represented in the runtime UI. It is kept as a separate GDevelop scene for project organization and future native-event expansion."
  }

  return [ordered]@{
    b = 25
    disableInputWhenNotFocused = $true
    mangledName = $name
    name = $name
    r = 18
    standardSortMethod = $true
    stopSoundsOnStartup = $false
    title = $title
    v = 30
    uiSettings = [ordered]@{ grid = $false; gridType = "rectangular"; gridWidth = 32; gridHeight = 32; gridOffsetX = 0; gridOffsetY = 0; gridColor = 10401023; gridAlpha = 0.8; snap = $false; zoomFactor = 1; windowMask = $false; selectedLayer = "" }
    objectsGroups = @(
      [ordered]@{ name = "Blocks"; objects = @(@{name="BlockTile"}, @{name="DangerBlock"}, @{name="CraftingStation"}) },
      [ordered]@{ name = "PlaceableBlocks"; objects = @(@{name="BlockTile"}, @{name="PlacePreview"}) },
      [ordered]@{ name = "Enemies"; objects = @(@{name="Enemy"}, @{name="Boss"}) },
      [ordered]@{ name = "Bosses"; objects = @(@{name="Boss"}) },
      [ordered]@{ name = "DroppedItems"; objects = @(@{name="DroppedItem"}) },
      [ordered]@{ name = "Projectiles"; objects = @(@{name="Projectile"}) },
      [ordered]@{ name = "UIButtons"; objects = @(@{name="UIButton"}) },
      [ordered]@{ name = "CraftingStations"; objects = @(@{name="CraftingStation"}) },
      [ordered]@{ name = "PassiveMobs"; objects = @(@{name="PassiveMob"}) }
    )
    variables = @(
      (SceneVariable "TimeOfDay" "number" 75),
      (SceneVariable "IsNight" "boolean" $false),
      (SceneVariable "SelectedHotbarSlot" "number" 0),
      (SceneVariable "MiningTargetX" "number" 0),
      (SceneVariable "MiningTargetY" "number" 0),
      (SceneVariable "MiningProgress" "number" 0),
      (SceneVariable "CurrentObjective" "string" "Collect 10 wood"),
      (SceneVariable "EnemySpawnTimer" "number" 0),
      (SceneVariable "WeatherTimer" "number" 80)
    )
    instances = @()
    objects = @(
      (TextObject "SceneTitle" $title 36),
      (DrawerObject "BlockTile" 88 130 78),
      (DrawerObject "DangerBlock" 244 90 38),
      (DrawerObject "PlacePreview" 75 255 120),
      (DrawerObject "DroppedItem" 255 220 100),
      (DrawerObject "Enemy" 210 85 105),
      (DrawerObject "Boss" 180 70 235),
      (DrawerObject "Projectile" 255 190 90),
      (DrawerObject "PassiveMob" 170 120 70),
      (DrawerObject "CraftingStation" 150 96 48),
      (TextObject "UIButton" "Button" 18)
    )
    objectsFolderStructure = [ordered]@{
      folderName = "__ROOT"
      children = @(
        @{ objectName = "SceneTitle" },
        @{ objectName = "BlockTile" },
        @{ objectName = "DangerBlock" },
        @{ objectName = "PlacePreview" },
        @{ objectName = "DroppedItem" },
        @{ objectName = "Enemy" },
        @{ objectName = "Boss" },
        @{ objectName = "Projectile" },
        @{ objectName = "PassiveMob" },
        @{ objectName = "CraftingStation" },
        @{ objectName = "UIButton" }
      )
    }
    events = $events
    layers = @((Layer "" $false), (Layer "SkyBackground" $false), (Layer "FarMountainsAndClouds" $false), (Layer "BlockTileLayer" $false), (Layer "DecorationLayer" $false), (Layer "EntitiesLayer" $false), (Layer "UILayer" $true))
    behaviorsSharedData = @()
  }
}

$project = [ordered]@{
  firstLayout = "MainMenu"
  gdVersion = [ordered]@{ build = 271; major = 5; minor = 6; revision = 0 }
  properties = [ordered]@{
    adaptGameResolutionAtRuntime = $true
    antialiasingMode = "None"
    antialisingEnabledOnMobile = $false
    folderProject = $false
    orientation = "landscape"
    packageName = "com.original.blockboundsurvival"
    pixelsRounding = $true
    projectUuid = [guid]::NewGuid().ToString()
    scaleMode = "nearest"
    sizeOnStartupMode = "adaptWidth"
    useDeprecatedZeroAsDefaultStringVariable = $false
    version = "1.0.0"
    name = "Blockbound Survival"
    description = "Original 2D side-view block survival sandbox with mining, building, recipe-book crafting, station UIs, enemies, day/night, bosses, objectives, save/load, and generated pixel art."
    author = "OpenAI Codex"
    windowWidth = 960
    windowHeight = 540
    latestCompilationDirectory = ""
    maxFPS = 60
    minFPS = 20
    verticalSync = $false
    platformSpecificAssets = [ordered]@{}
    loadingScreen = [ordered]@{ backgroundColor = 1119260; backgroundFadeInDuration = 0.2; backgroundImageResourceName = ""; gdevelopLogoStyle = "light"; logoAndProgressFadeInDuration = 0.2; logoAndProgressLogoFadeInDelay = 0.2; minDuration = 1.0; progressBarColor = 16777215; progressBarHeight = 20; progressBarMaxWidth = 200; progressBarMinWidth = 40; progressBarWidthPercent = 30; showGDevelopSplash = $true; showProgressBar = $true }
    watermark = [ordered]@{ placement = "bottom-left"; showWatermark = $false }
    authorIds = @()
    authorUsernames = @()
    categories = @("platformer", "survival", "sandbox")
    playableDevices = @("keyboard", "mouse")
    extensionProperties = @()
    platforms = @([ordered]@{ name = "GDevelop JS platform" })
    currentPlatform = "GDevelop JS platform"
  }
  resources = [ordered]@{ resources = @(); resourceFolders = @() }
  objects = @()
  objectsFolderStructure = [ordered]@{ folderName = "__ROOT"; children = @() }
  objectsGroups = @()
  variables = @(
    (Variable "PlayerInventory" "structure" ""),
    (Variable "Hotbar" "structure" ""),
    (Variable "ArmorSlots" "structure" ""),
    (Variable "Recipes" "structure" ""),
    (Variable "BossesDefeated" "structure" ""),
    (Variable "WorldSeed" "number" 0),
    (Variable "DayNumber" "number" 1),
    (Variable "Difficulty" "string" "Normal"),
    (Variable "Coins" "number" 0)
  )
  layouts = @(
    (Scene "MainMenu" "Blockbound Survival Main Menu" $true),
    (Scene "WorldScene" "WorldScene" $true),
    (Scene "InventoryScene" "Inventory Scene / UI Layer" $false),
    (Scene "PauseMenu" "Pause Menu" $false),
    (Scene "GameOver" "Game Over" $false),
    (Scene "VictoryScene" "Victory Scene" $false)
  )
  externalEvents = @()
  eventsFunctionsExtensions = @(
    [ordered]@{
      author = ""
      category = "Blockbound Survival"
      extensionNamespace = ""
      fullName = "Blockbound Survival Runtime Functions"
      helpPath = ""
      iconUrl = ""
      name = "BlockboundRuntimeFunctions"
      previewIconUrl = ""
      shortDescription = "Runtime functions implemented by the embedded JavaScript event: OpenInventory, CloseInventory, OpenCraftingMode, UpdateRecipeBook, SelectRecipe, CanCraftRecipe, CraftRecipe, CraftMaxRecipe, HasIngredients, RemoveIngredients, AddCraftedOutput, UnlockRecipesFromItem, IsNearStation, OpenNearestStation, AddItemToInventory, RemoveItemFromInventory, HasItem, DropItem, DamagePlayer, DamageEnemy, SpawnEnemy, MineBlock, PlaceBlock, CraftItem, UpdateStats, UpdateHunger, EatFood, ApplyStarvationDamage, UpdateHealthRegen, RespawnPlayer, GenerateOrApplyImprovedTextures, UpdateBlockBreakingVisual, SpawnBlockParticles, UpdatePlacementPreview, CanPlaceBlock, UpdateObjectiveProgress, BalanceEnemySpawns, SaveGame, LoadGame, UpdateObjective."
      version = "1.0.0"
      description = "Function map for the complete playable sandbox runtime."
      tags = @("inventory", "crafting", "mining", "combat", "save-load")
      authorIds = @()
      dependencies = @()
      globalVariables = @()
      sceneVariables = @()
      eventsFunctions = @()
      eventsBasedBehaviors = @()
      eventsBasedObjects = @()
    }
  )
  externalLayouts = @()
}

$json = $project | ConvertTo-Json -Depth 100
Set-Content -LiteralPath $gamePath -Value $json -Encoding UTF8
Write-Host "Generated $gamePath"
