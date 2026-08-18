GroupLevels = { user = 0, mod = 1, admin = 2, owner = 3 }

function GetPlayerGroup()
	local okData, lp = pcall(function() return exports.ivd_core:GetLocalPlayerData() end)
	return (okData and lp and lp.group) or "user"
end

function HasMinGroup(minGroup)
	if not minGroup then
		return true
	end
	return (GroupLevels[GetPlayerGroup()] or 0) >= (GroupLevels[minGroup] or 0)
end
