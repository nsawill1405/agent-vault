--!strict
--Services
local runService = game:GetService('RunService')

--Constants
local planeTolerance = 0.005
local edgeTolerance = 0.001
local parallelTolerance = 0.0001
local faceNames = { 'Right', 'Top', 'Back', 'Left', 'Bottom', 'Front' }

--Types
type Box = {
	part: BasePart,
	axes: { Vector3 },
	half: { number },
	low: Vector3,
	high: Vector3,
}

export type Hit = {
	a: BasePart,
	b: BasePart,
	faceA: string,
	faceB: string,
	gap: number,
}

--Functions
local function makeBox(part: BasePart): Box
	local frame = part.CFrame
	local axes = { frame.RightVector, frame.UpVector, -frame.LookVector }
	local size = part.Size * 0.5
	local half = { size.X, size.Y, size.Z }
	local extent = Vector3.zero
	for i, axis in axes do
		extent += axis:Abs() * half[i]
	end
	return {
		part = part,
		axes = axes,
		half = half,
		low = frame.Position - extent,
		high = frame.Position + extent,
	}
end

-- test both rectangles' in-plane axes so rotated corners and touching edges don't count
local function overlaps(a: Box, i: number, b: Box, j: number, delta: Vector3): boolean
	for k, axis in a.axes do
		if k == i then
			continue
		end
		local radius = a.half[k]
		for l, other in b.axes do
			if l ~= j then
				radius += math.abs(axis:Dot(other)) * b.half[l]
			end
		end
		if radius - math.abs(delta:Dot(axis)) <= edgeTolerance then
			return false
		end
	end
	return true
end

local function faceName(index: number, sign: number): string
	return faceNames[if sign > 0 then index else index + 3]
end

local function compare(a: Box, b: Box, hits: { Hit })
	local delta = b.part.Position - a.part.Position
	for i, axis in a.axes do
		for j, other in b.axes do
			if axis:Cross(other).Magnitude > parallelTolerance then
				continue
			end
			local alignment = math.sign(axis:Dot(other))
			for sign = -1, 1, 2 do
				local offset = delta + other * (alignment * sign * b.half[j])
				offset -= axis * (sign * a.half[i])
				local gap = math.abs(offset:Dot(axis))
				if gap > planeTolerance then
					continue
				end
				if not overlaps(a, i, b, j, offset) or not overlaps(b, j, a, i, offset) then
					continue
				end
				table.insert(hits, {
					a = a.part,
					b = b.part,
					faceA = faceName(i, sign),
					faceB = faceName(j, alignment * sign),
					gap = gap,
				})
			end
		end
	end
end

local function describe(part: BasePart, face: string): string
	return `{part:GetFullName()} [{face}] at ({part.Position})`
end

local function scan(root: Instance, limit: number?): { Hit }
	assert(runService:IsStudio(), 'ZFightCheck is for Studio only')
	local boxes: { Box } = {}
	local hits: { Hit } = {}
	local skipped = 0
	local items = root:GetDescendants()
	table.insert(items, root)
	for _, item in items do
		if not item:IsA('BasePart') or item:IsA('Terrain') or item.Transparency >= 1 then
			continue
		end
		local block = item:IsA('Part') and item.Shape == Enum.PartType.Block
		if not block or item:FindFirstChildWhichIsA('DataModelMesh') then
			skipped += 1
			continue
		end
		table.insert(boxes, makeBox(item))
	end

	-- sweep along x instead of comparing every pair in the map
	table.sort(boxes, function(a: Box, b: Box): boolean
		return a.low.X < b.low.X
	end)
	for i, a in boxes do
		for j = i + 1, #boxes do
			local b = boxes[j]
			if b.low.X > a.high.X + planeTolerance then
				break
			end
			local gap = (a.low - b.high):Max(b.low - a.high)
			if gap.Y <= planeTolerance and gap.Z <= planeTolerance then
				compare(a, b, hits)
			end
		end
		if i % 500 == 0 then
			task.wait()
		end
	end
	local shown = math.min(#hits, limit or 100)
	for i = 1, shown do
		local hit = hits[i]
		local first = describe(hit.a, hit.faceA)
		local second = describe(hit.b, hit.faceB)
		warn(string.format('[ZFight %d] %s <> %s (%.5f studs)', i, first, second, hit.gap))
	end
	print(
		`[ZFight] {root:GetFullName()}: {#boxes} blocks, {skipped} unsupported, {#hits} face pairs, {shown} shown`
	)
	return hits
end

return scan
