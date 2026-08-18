local menuId = nil
local menuStack = {}

local function filterActions(list)
	local out = {}
	for _, action in ipairs(list) do
		if HasMinGroup(action.minGroup) then
			out[#out + 1] = action
		end
	end
	return out
end

local function currentActions()
	return menuStack[#menuStack] or {}
end

local function pushActions()
	if not menuId then
		return
	end

	local list = currentActions()
	local isSubmenu = #menuStack > 1

	pcall(WebUI.CallEvent, menuId, "actionsStart", { isSubmenu })
	for i, action in ipairs(list) do
		pcall(WebUI.CallEvent, menuId, "actionAdd", { i, action.label, action.icon or "misc", action.submenu ~= nil })
	end
	pcall(WebUI.CallEvent, menuId, "actionsDone", {})
end

local function openMenu()
	if menuId then
		return
	end

	menuStack = { filterActions(Config.Actions) }

	local okRes, screenX, screenY = pcall(Game.GetScreenResolution)
	local width = (okRes and screenX) or 1920
	local height = (okRes and screenY) or 1080

	menuId = WebUI.Create("file://ivd_radialmenu/client/ui/radial.html", width, height, true)
	pcall(WebUI.SetRect, menuId, 0, 0, width, height)

	local myId = menuId
	Thread.Create(function()
		local waited = 0
		while not WebUI.IsReady(myId) do
			if menuId ~= myId then
				return
			end
			if waited >= 5000 then
				return
			end
			Thread.Pause(50)
			waited = waited + 50
		end

		if menuId ~= myId then
			return
		end

		pushActions()
		pcall(WebUI.SetFocus, myId)
	end)
end

local function closeMenu()
	if not menuId then
		return
	end

	pcall(WebUI.SetFocus, -1)
	pcall(WebUI.Destroy, menuId)
	menuId = nil
	menuStack = {}
end

local keyWasDown = false
local loggedFirstToggle = false

Thread.Create(function()
	while true do
		Thread.Pause(16)

		local ok, down = pcall(Game.IsGameKeyboardKeyPressed, Config.OpenKey)
		local isDown = ok and down

		if isDown ~= keyWasDown and not loggedFirstToggle then
			Console.Log("[ivd_radialmenu] key state changed: ok=" .. tostring(ok) .. " down=" .. tostring(down))
			loggedFirstToggle = true
		end

		if isDown and not keyWasDown then
			openMenu()
		elseif not isDown and keyWasDown then
			if menuId then
				Console.Log("[ivd_radialmenu] native poll detected release, sending releaseCheck")
				pcall(WebUI.CallEvent, menuId, "releaseCheck", {})
			end
		end

		keyWasDown = isDown
	end
end)

Events.Subscribe("ivd_radial:close", function()
	closeMenu()
end)

Events.Subscribe("ivd_radial:back", function()
	if #menuStack > 1 then
		table.remove(menuStack)
		pushActions()
	else
		closeMenu()
	end
end)

Events.Subscribe("ivd_radial:select", function(index)
	local action = currentActions()[index]
	if not action then
		closeMenu()
		return
	end

	if action.submenu then
		menuStack[#menuStack + 1] = filterActions(action.submenu)
		pushActions()
		return
	end

	closeMenu()
	pcall(Resource.Call, action.resource, action.toggleExport, action.args or {})
end)
