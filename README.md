# ivd_radialmenu

A hold-to-open hex-grid radial quick-access menu for IVDevs servers. Hold the open key, hover an option, release to select — or click through with a mouse. Supports nested submenus, per-action permission gating, and automatic pagination.

## Features

- **Hold-`F3`** (configurable) to open; release over an option to select it, or click
- Hex-grid layout with a center **Back/Close** hex and up to 6 options per page
- Automatic pagination via a **"More"** hex when more than 6 actions are configured
- Nested **submenus** (e.g. *Personal → Show ID / Driving License*)
- **Group-gated visibility** per action (e.g. `minGroup = "mod"` hides *Admin* from regular players)
- Dispatches into other resources' toggle exports, so the menu itself carries no feature logic

## Requirements

- IVDevs framework runtime (`Game`, `Thread`, `Events`, `WebUI`, `Console`, `Resource` APIs)
- `ivd_core` — provides `GetLocalPlayerData()`, used for group-based permission checks ([`client/sc_bridge.lua`](client/sc_bridge.lua))
- Any resource referenced by your configured actions (by default: `ivd_inventory`, `ivd_phone`, `ivd_animations`, `ivd_documents`, `ivd_admin`) — remove or edit the entries you don't have installed

## Installation

1. Copy the `ivd_radialmenu` folder into your server's resources directory.
2. Start it the same way you start any other resource on your server.

## Configuration

All settings live in [`config/sh_config.lua`](config/sh_config.lua):

| Option | Default | Description |
|---|---|---|
| `Config.OpenKey` | `0x3D` | Key held to open the menu; releasing it selects the hovered option |
| `Config.Actions` | see below | Ordered list of top-level menu entries |

Each entry in `Config.Actions` is a table:

| Field | Required | Description |
|---|---|---|
| `label` | yes | Text shown on the hex |
| `icon` | yes | One of the built-in icon keys (see below) |
| `resource` | for leaf actions | Resource to call into when selected |
| `toggleExport` | for leaf actions | Export on that resource to call |
| `args` | no | Extra arguments passed to the export call |
| `minGroup` | no | Minimum group required to see this action (`user`, `mod`, `admin`, `owner`) |
| `submenu` | no | Nested list of the same action table shape, in place of `resource`/`toggleExport` |

Example — adding a new top-level action:

```lua
{ label = "Garage", icon = "misc", resource = "ivd_garage", toggleExport = "ToggleMenu" }
```

Available icon keys (defined in [`client/ui/radial.js`](client/ui/radial.js)): `backpack`, `phone`, `emote`, `admin`, `personal`, `id`, `misc`.

## File structure

```
ivd_radialmenu/
├── client/
│   ├── sc_bridge.lua    -- group lookup via ivd_core, HasMinGroup permission check
│   ├── sc_main.lua      -- open/close, hold-to-select input loop, submenu stack, action dispatch
│   └── ui/              -- radial.html / .css / .js (hex-grid rendering, pagination)
├── config/
│   └── sh_config.lua    -- open key + action tree
└── meta.xml
```
