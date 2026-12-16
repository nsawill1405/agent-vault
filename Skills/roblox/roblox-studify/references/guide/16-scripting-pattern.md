# Scripting pattern

Build via one Luau script (command bar or `execute_luau`):

```lua
local model = Instance.new("Model")
model.Name = "StudHouse"

-- true when the place has the stud MaterialVariants installed
local hasVariants = game:GetService("MaterialService"):FindFirstChild("Universal") ~= nil
	or game:GetService("MaterialService"):FindFirstChild("Studs") ~= nil

local function brick(size, cframe, color, props)
	local p = Instance.new((props and props.Class) or "Part")
	p.Size = size
	p.CFrame = cframe
	p.BrickColor = BrickColor.new(color)
	p.Material = Enum.Material.Plastic
	local pattern = (props and props.Pattern) or "Universal" -- "Universal"|"StudsNoGrid"|"Weld"|"Studs" (+ scale suffixes if the place has them)
	if hasVariants then
		p.MaterialVariant = pattern -- variants texture every face; faces stay Smooth
		p.TopSurface, p.BottomSurface = Enum.SurfaceType.Smooth, Enum.SurfaceType.Smooth
	else
		-- SurfaceType fallback: StudsNoGrid has no SurfaceType, map to Studs
		local name = pattern:gsub("_%d$", ""):gsub("StudsNoGrid", "Studs")
		local surf = Enum.SurfaceType[name]
		p.TopSurface, p.FrontSurface, p.BackSurface = surf, surf, surf
		p.LeftSurface, p.RightSurface = surf, surf
		p.BottomSurface = Enum.SurfaceType.Inlet
	end
	p.Anchored = true
	for k, v in pairs(props or {}) do
		if k ~= "Class" and k ~= "Pattern" then p[k] = v end
	end
	p.Parent = model
	return p
end

-- stepped roof: rows shrink as they rise
local rows, wallTop = 5, 12
for i = 1, rows do
	local w = 20 - (i - 1) * 2
	brick(Vector3.new(w, 1.2, 16 - (i - 1) * 2),
		CFrame.new(0, wallTop + (i - 0.5) * 1.2, 0),
		"Bright red", { Pattern = "StudsNoGrid", Name = "RoofStep" .. i })
end

model.Parent = workspace
```

- Everything `Anchored = true`, everything under **one named root Model** parented to workspace.
- **Organize with nested Models: a hierarchy, not a flat dump.** Inside the root Model, give every logical section of the build its own sub-Model (`Base`, `Walls`, `Roof`, `Interior`, `Props`, `Landscaping`...), and every repeated multi-part assembly its own small Model inside those. Each tree, statue, lamp, table, flower is a Model of its parts, so the user can select, move, clone, or delete any piece with one click in the Explorer. Big builds nest deeper: `Colosseum → Arcade2 → Bay14 → Statue`. A 500-part flat list is unworkable; a tidy tree is what a professional place file looks like.
- Compute positions from shared dimension variables, not magic numbers, so the fine grid stays consistent.
- Name the parts that matter (`"Door"`, `"RoofStep3"`, `"PetalN"`).
