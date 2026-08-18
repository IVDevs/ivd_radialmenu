Config = {}

Config.OpenKey = 0x3D

Config.Actions = {
	{ label = "Inventory", icon = "backpack", resource = "ivd_inventory", toggleExport = "ToggleInventory" },
	{ label = "Phone", icon = "phone", resource = "ivd_phone", toggleExport = "TogglePhone" },
	{ label = "Animations", icon = "emote", resource = "ivd_animations", toggleExport = "ToggleMenu" },
	{
		label = "Personal", icon = "personal",
		submenu = {
			{ label = "Show ID", icon = "id", resource = "ivd_documents", toggleExport = "ShowDocument", args = { "/showid" } },
			{ label = "Driving License", icon = "id", resource = "ivd_documents", toggleExport = "ShowDocument", args = { "/showlicense" } },
		},
	},
	{ label = "Admin", icon = "admin", resource = "ivd_admin", toggleExport = "ToggleMenu", minGroup = "mod" },
}
