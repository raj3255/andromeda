-- Shattered Continuum: Astraea-9 (Andromeda) — Server World, Enemies & Boss Logic
-- Works cleanly on Desktop & Phone/Mobile clients via ReplicatedStorage Remotes

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Lighting = game:GetService("Lighting")
local TweenService = game:GetService("TweenService")
local RunService = game:GetService("RunService")

-- Ensure ReplicatedStorage Remotes
local remotes = ReplicatedStorage:FindFirstChild("Remotes")
if not remotes then
	remotes = Instance.new("Folder")
	remotes.Name = "Remotes"
	remotes.Parent = ReplicatedStorage
end

local actionEvent = Instance.new("RemoteEvent")
actionEvent.Name = "ActionEvent"
actionEvent.Parent = remotes

local stateSync = Instance.new("RemoteEvent")
stateSync.Name = "StateSync"
stateSync.Parent = remotes

-- Build or Reuse Andromeda Cosmic Lighting & Atmosphere
Lighting.ClockTime = 21.5
Lighting.Brightness = 2.6
Lighting.Ambient = Color3.fromRGB(76, 66, 118)
Lighting.OutdoorAmbient = Color3.fromRGB(102, 86, 152)
Lighting.ColorShift_Top = Color3.fromRGB(165, 132, 255)
Lighting.FogColor = Color3.fromRGB(22, 16, 44)
Lighting.FogStart = 240
Lighting.FogEnd = 920

local atmosphere = Lighting:FindFirstChildOfClass("Atmosphere")
if not atmosphere then
	atmosphere = Instance.new("Atmosphere")
	atmosphere.Density = 0.22
	atmosphere.Offset = 0.15
	atmosphere.Color = Color3.fromRGB(48, 32, 88)
	atmosphere.Decay = Color3.fromRGB(20, 12, 46)
	atmosphere.Glare = 0.25
	atmosphere.Haze = 1.15
	atmosphere.Parent = Lighting
end

local bloom = Lighting:FindFirstChildOfClass("BloomEffect")
if not bloom then
	bloom = Instance.new("BloomEffect")
	bloom.Intensity = 1.15
	bloom.Size = 28
	bloom.Threshold = 0.95
	bloom.Parent = Lighting
end

-- World Container (reuse pre-baked Edit-mode Astraea9World when present)
local worldFolder = workspace:FindFirstChild("Astraea9World")
local hasBakedWorld = worldFolder ~= nil
	and worldFolder:FindFirstChild("HollowStalkerBoss") ~= nil
	and worldFolder:FindFirstChild("NeoVesperaClimaxRift") ~= nil
if not worldFolder then
	worldFolder = Instance.new("Folder")
	worldFolder.Name = "Astraea9World"
	worldFolder.Parent = workspace
end

local function makePart(props)
	local p = Instance.new("Part")
	p.Anchored = true
	p.TopSurface = Enum.SurfaceType.Smooth
	p.BottomSurface = Enum.SurfaceType.Smooth
	p.Size = props.Size or Vector3.new(10, 4, 10)
	p.CFrame = props.CFrame or CFrame.new(props.Position or Vector3.new(0, 0, 0))
	p.Color = props.Color or Color3.fromRGB(28, 25, 38)
	p.Material = props.Material or Enum.Material.Slate
	p.CanCollide = props.CanCollide ~= false
	p.Transparency = props.Transparency or 0
	p.Name = props.Name or "TerrainPart"
	if props.Shape then
		p.Shape = props.Shape
	end
	p.Parent = props.Parent or worldFolder
	return p
end

local climaxPortal
if hasBakedWorld then
	climaxPortal = worldFolder:FindFirstChild("NeoVesperaClimaxRift")
else
-- Sky Landmarks: Black Hole + Accretion Ring + Colliding Molten Moons (framed downrange +X)
makePart({
	Name = "AndromedaBlackHole",
	Shape = Enum.PartType.Ball,
	Size = Vector3.new(82, 82, 82),
	Position = Vector3.new(395, 125, -75),
	Color = Color3.fromRGB(4, 3, 10),
	Material = Enum.Material.SmoothPlastic,
	CanCollide = false,
})

makePart({
	Name = "AccretionDiskOuter",
	Shape = Enum.PartType.Cylinder,
	Size = Vector3.new(3, 152, 152),
	CFrame = CFrame.new(395, 125, -75) * CFrame.Angles(math.rad(14), math.rad(18), math.rad(68)),
	Color = Color3.fromRGB(255, 198, 118),
	Material = Enum.Material.Neon,
	Transparency = 0.2,
	CanCollide = false,
})

makePart({
	Name = "AccretionDiskInner",
	Shape = Enum.PartType.Cylinder,
	Size = Vector3.new(4, 108, 108),
	CFrame = CFrame.new(395, 125, -75) * CFrame.Angles(math.rad(14), math.rad(18), math.rad(68)),
	Color = Color3.fromRGB(168, 112, 255),
	Material = Enum.Material.Neon,
	Transparency = 0.15,
	CanCollide = false,
})

makePart({
	Name = "CollidingMoonLeft",
	Shape = Enum.PartType.Ball,
	Size = Vector3.new(96, 96, 96),
	Position = Vector3.new(435, 116, 48),
	Color = Color3.fromRGB(132, 110, 102),
	Material = Enum.Material.Rock,
	CanCollide = false,
})

makePart({
	Name = "CollidingMoonRight",
	Shape = Enum.PartType.Ball,
	Size = Vector3.new(112, 112, 112),
	Position = Vector3.new(468, 128, 122),
	Color = Color3.fromRGB(116, 94, 88),
	Material = Enum.Material.Rock,
	CanCollide = false,
})

local moonMagma = makePart({
	Name = "MoonImpactMagma",
	Shape = Enum.PartType.Ball,
	Size = Vector3.new(42, 42, 42),
	Position = Vector3.new(446, 122, 85),
	Color = Color3.fromRGB(255, 132, 42),
	Material = Enum.Material.Neon,
	CanCollide = false,
})
local moonGlow = Instance.new("PointLight")
moonGlow.Color = Color3.fromRGB(255, 148, 64)
moonGlow.Range = 60
moonGlow.Brightness = 3
moonGlow.Parent = moonMagma

-- Spawn Location (Zone 0: Dorm 4B Threshold — oriented facing +X toward Astraea-9!)
local spawnLoc = Instance.new("SpawnLocation")
spawnLoc.Anchored = true
spawnLoc.Size = Vector3.new(14, 2, 14)
spawnLoc.CFrame = CFrame.new(-24, 1, 0) * CFrame.Angles(0, math.rad(-90), 0)
spawnLoc.Color = Color3.fromRGB(36, 48, 84)
spawnLoc.Material = Enum.Material.SmoothPlastic
spawnLoc.TopSurface = Enum.SurfaceType.Smooth
spawnLoc.Name = "DormSpawn"
spawnLoc.Parent = worldFolder

-- Zone 0 Floor, Ren Anchor Desk, & Dorm Fracture Rift Arch
makePart({ Name = "Zone0DormFloor", Size = Vector3.new(70, 8, 56), Position = Vector3.new(-10, -4, 0), Color = Color3.fromRGB(28, 32, 56), Material = Enum.Material.SmoothPlastic })
makePart({ Name = "DormEdgeTrimL", Size = Vector3.new(70, 1.2, 1.2), Position = Vector3.new(-10, 0.2, -27.5), Color = Color3.fromRGB(110, 232, 255), Material = Enum.Material.Neon })
makePart({ Name = "DormEdgeTrimR", Size = Vector3.new(70, 1.2, 1.2), Position = Vector3.new(-10, 0.2, 27.5), Color = Color3.fromRGB(110, 232, 255), Material = Enum.Material.Neon })
local renDesk = makePart({ Name = "RenAnchorBeacon", Size = Vector3.new(6, 4, 4), Position = Vector3.new(-12, 2, -14), Color = Color3.fromRGB(68, 224, 168), Material = Enum.Material.Neon })
local deskLight = Instance.new("PointLight")
deskLight.Color = Color3.fromRGB(108, 240, 198)
deskLight.Range = 28
deskLight.Brightness = 2
deskLight.Parent = renDesk

local dormRift = makePart({ Name = "DormFractureArch", Size = Vector3.new(3, 18, 16), Position = Vector3.new(22, 9, 0), Color = Color3.fromRGB(168, 98, 255), Material = Enum.Material.Neon, Transparency = 0.25, CanCollide = false })
makePart({ Name = "DormRiftPillarL", Size = Vector3.new(3, 20, 2.5), Position = Vector3.new(22, 10, -9), Color = Color3.fromRGB(110, 238, 255), Material = Enum.Material.Neon })
makePart({ Name = "DormRiftPillarR", Size = Vector3.new(3, 20, 2.5), Position = Vector3.new(22, 10, 9), Color = Color3.fromRGB(110, 238, 255), Material = Enum.Material.Neon })
local riftLight = Instance.new("PointLight")
riftLight.Color = Color3.fromRGB(178, 118, 255)
riftLight.Range = 42
riftLight.Brightness = 2.6
riftLight.Parent = dormRift

-- Zone 1 Crystal Cliffs
makePart({ Name = "Zone1CliffGround", Size = Vector3.new(135, 16, 62), Position = Vector3.new(92, -8, 0), Color = Color3.fromRGB(36, 32, 54) })
makePart({ Name = "Zone1TrimL", Size = Vector3.new(135, 1.2, 1.2), Position = Vector3.new(92, 0.2, -30.5), Color = Color3.fromRGB(108, 238, 255), Material = Enum.Material.Neon })
makePart({ Name = "Zone1TrimR", Size = Vector3.new(135, 1.2, 1.2), Position = Vector3.new(92, 0.2, 30.5), Color = Color3.fromRGB(108, 238, 255), Material = Enum.Material.Neon })
makePart({ Name = "Zone1HighLedge", Size = Vector3.new(28, 4, 20), Position = Vector3.new(112, 12, -12), Color = Color3.fromRGB(52, 46, 74) })

for _, cx in ipairs({ 45, 78, 122, 150, 268, 345 }) do
	local cry = makePart({
		Name = "CyanCrystal",
		Size = Vector3.new(3.5, 10, 3.5),
		CFrame = CFrame.new(cx, 5, (cx % 2 == 0) and -18 or 18) * CFrame.Angles(0, 0, math.rad((cx % 2 == 0) and 12 or -12)),
		Color = Color3.fromRGB(108, 238, 255),
		Material = Enum.Material.Neon,
	})
	local pt = Instance.new("PointLight")
	pt.Color = Color3.fromRGB(108, 238, 255)
	pt.Range = 36
	pt.Brightness = 2.2
	pt.Parent = cry
end

-- Zone 2 Meteor Chasm Floating Platforms
for i, bx in ipairs({ 172, 198, 224 }) do
	local by = (i == 2) and 4 or 0
	local bz = (i % 2 == 0) and 5 or -5
	local br = makePart({
		Name = "ChasmBridge_" .. i,
		Size = Vector3.new(18, 4, 18),
		Position = Vector3.new(bx, by, bz),
		Color = Color3.fromRGB(54, 48, 76),
	})
	makePart({
		Name = "ChasmBridgeRim_" .. i,
		Size = Vector3.new(18.4, 0.8, 18.4),
		Position = Vector3.new(bx, by - 1.5, bz),
		Color = Color3.fromRGB(255, 204, 108),
		Material = Enum.Material.Neon,
	})
	local bLight = Instance.new("PointLight")
	bLight.Color = Color3.fromRGB(140, 224, 255)
	bLight.Range = 28
	bLight.Brightness = 1.6
	bLight.Parent = br
end

-- Zone 3 Shattered Spire Boss Arena & Climax Rift Portal
makePart({ Name = "Zone3SpireArena", Size = Vector3.new(150, 18, 86), Position = Vector3.new(315, -9, 0), Color = Color3.fromRGB(38, 32, 56) })
makePart({ Name = "ArenaRimL", Size = Vector3.new(150, 1.4, 1.4), Position = Vector3.new(315, 0.2, -42.5), Color = Color3.fromRGB(196, 86, 255), Material = Enum.Material.Neon })
makePart({ Name = "ArenaRimR", Size = Vector3.new(150, 1.4, 1.4), Position = Vector3.new(315, 0.2, 42.5), Color = Color3.fromRGB(196, 86, 255), Material = Enum.Material.Neon })
climaxPortal = makePart({
	Name = "NeoVesperaClimaxRift",
	Shape = Enum.PartType.Cylinder,
	Size = Vector3.new(2, 20, 20),
	CFrame = CFrame.new(374, 11, 0) * CFrame.Angles(0, math.rad(90), 0),
	Color = Color3.fromRGB(255, 68, 116),
	Material = Enum.Material.Neon,
	Transparency = 1,
	CanCollide = false,
})
end

-- Server Game State
local bossState = {
	Active = false,
	Defeated = false,
	Hp = 780,
	MaxHp = 780,
	Phase = 1,
	Poise = 0,
	MaxPoise = 100,
	StaggerTimer = 0,
	FrozenTimer = 0,
	ClimaxOpen = false,
	NextAttack = 1.8,
}

local playerStates = {} -- [Player] = { Hero = "kael", Shards = 0, Supernova = 35, ShieldUntil = 0, ShieldCooldownUntil = 0, DashCooldownUntil = 0, StasisCooldownUntil = 0 }
local mimics = {}
local activeStasisDomes = {}
local activeMeteors = {}
local activeOrbs = {}

local function getOrInitPlayerState(player)
	if not playerStates[player] then
		playerStates[player] = {
			Hero = "kael",
			Shards = 0,
			Supernova = 40,
			ShieldUntil = 0,
			ShieldCooldownUntil = 0,
			DashCooldownUntil = 0,
			StasisCooldownUntil = 0,
		}
	end
	return playerStates[player]
end

local function attachMaskFeatures(maskPart, eyeScale, eyeOffsetX)
	-- Weld 3D glowing crimson eyes + razor grin directly onto the mask (-X faces player)
	local s = eyeScale or 1
	local offX = eyeOffsetX or -(maskPart.Size.X * 0.5 + 0.08)
	local eyeOffsets = {
		Vector3.new(offX, 0.85 * s, -0.95 * s),
		Vector3.new(offX, 0.85 * s, 0.95 * s),
	}
	for idx, offset in ipairs(eyeOffsets) do
		local eye = makePart({
			Name = "MaskEye_" .. idx,
			Size = Vector3.new(0.28, 0.7 * s, 0.95 * s),
			CFrame = maskPart.CFrame * CFrame.new(offset),
			Color = Color3.fromRGB(255, 42, 86),
			Material = Enum.Material.Neon,
			CanCollide = false,
			Parent = maskPart,
		})
		eye.Anchored = false
		local w = Instance.new("WeldConstraint")
		w.Part0 = maskPart
		w.Part1 = eye
		w.Parent = maskPart
	end
	local mouth = makePart({
		Name = "MaskSmile",
		Size = Vector3.new(0.24, 0.32 * s, 1.8 * s),
		CFrame = maskPart.CFrame * CFrame.new(offX, -1.05 * s, 0),
		Color = Color3.fromRGB(255, 42, 86),
		Material = Enum.Material.Neon,
		CanCollide = false,
		Parent = maskPart,
	})
	mouth.Anchored = false
	local wm = Instance.new("WeldConstraint")
	wm.Part0 = maskPart
	wm.Part1 = mouth
	wm.Parent = maskPart
end

-- Build or Reuse 4-Armed Hollow Stalker Boss Model (facing -X toward approaching hero)
local bossModel = worldFolder:FindFirstChild("HollowStalkerBoss")
local bossBody, bossNeck, bossMask
local bossArms = {}
if bossModel then
	bossBody = bossModel:WaitForChild("CloakTorso")
	bossNeck = bossModel:WaitForChild("SegmentedBambooNeck")
	bossMask = bossModel:WaitForChild("DemonMask")
	for i = 1, 4 do
		local arm = bossModel:FindFirstChild("ShadowClaw_" .. i)
		if arm then
			table.insert(bossArms, arm)
		end
	end
else
	bossModel = Instance.new("Model")
	bossModel.Name = "HollowStalkerBoss"
	bossModel.Parent = worldFolder

	bossBody = makePart({
		Name = "CloakTorso",
		Size = Vector3.new(12, 16, 10),
		Position = Vector3.new(342, 8, 0),
		Color = Color3.fromRGB(24, 16, 40),
		Material = Enum.Material.Fabric,
		Parent = bossModel,
	})
	local bossAura = Instance.new("PointLight")
	bossAura.Color = Color3.fromRGB(190, 78, 255)
	bossAura.Range = 45
	bossAura.Brightness = 2.4
	bossAura.Parent = bossBody

	bossNeck = makePart({
		Name = "SegmentedBambooNeck",
		Shape = Enum.PartType.Cylinder,
		Size = Vector3.new(16, 2.8, 2.8),
		CFrame = CFrame.new(340, 22, 0) * CFrame.Angles(0, 0, math.rad(96)),
		Color = Color3.fromRGB(196, 182, 114),
		Material = Enum.Material.Wood,
		CanCollide = false,
		Parent = bossModel,
	})

	bossMask = makePart({
		Name = "DemonMask",
		Size = Vector3.new(3.2, 8, 6.5),
		Position = Vector3.new(337, 29, 0),
		Color = Color3.fromRGB(248, 242, 252),
		Material = Enum.Material.SmoothPlastic,
		CanCollide = false,
		Parent = bossModel,
	})
	attachMaskFeatures(bossMask, 1.5, -1.65)

	for i = 1, 4 do
		local side = (i <= 2) and -1 or 1
		local high = (i % 2 == 1) and 4 or -1
		local arm = makePart({
			Name = "ShadowClaw_" .. i,
			Size = Vector3.new(11, 1.8, 1.8),
			CFrame = CFrame.new(340, 9 + high, side * 9) * CFrame.Angles(0, side * 0.5, 0.3),
			Color = Color3.fromRGB(182, 74, 255),
			Material = Enum.Material.Neon,
			CanCollide = false,
			Parent = bossModel,
		})
		table.insert(bossArms, arm)
	end
end

-- Spawn Bamboo-Neck Void Mimics across Zone 1
local function spawnMimic(xPos, zPos)
	local mModel = Instance.new("Model")
	mModel.Name = "VoidMimic"
	mModel.Parent = worldFolder

	local body = makePart({
		Name = "ShadowBody",
		Size = Vector3.new(3.2, 6, 2.8),
		Position = Vector3.new(xPos, 3, zPos),
		Color = Color3.fromRGB(16, 12, 26),
		CanCollide = false,
		Parent = mModel,
	})

	local neck = makePart({
		Name = "BambooNeck",
		Shape = Enum.PartType.Cylinder,
		Size = Vector3.new(2, 1.1, 1.1),
		CFrame = CFrame.new(xPos, 6, zPos) * CFrame.Angles(0, 0, math.rad(90)),
		Color = Color3.fromRGB(178, 164, 102),
		Material = Enum.Material.Wood,
		CanCollide = false,
		Parent = mModel,
	})

	local mask = makePart({
		Name = "VoidMask",
		Size = Vector3.new(1.2, 3.2, 2.8),
		Position = Vector3.new(xPos, 7.2, zPos),
		Color = Color3.fromRGB(248, 242, 252),
		Material = Enum.Material.SmoothPlastic,
		CanCollide = false,
		Parent = mModel,
	})
	attachMaskFeatures(mask, 0.72, -0.65)

	table.insert(mimics, {
		Model = mModel,
		Body = body,
		Neck = neck,
		Mask = mask,
		Hp = 100,
		MaxHp = 100,
		State = "STALK",
		NeckExt = 0,
		FrozenUntil = 0,
		NextShot = os.clock() + 1.5,
		HomePos = Vector3.new(xPos, 3, zPos),
	})
end

for _, pos in ipairs({ { 55, -8 }, { 82, 8 }, { 105, -6 }, { 132, 6 } }) do
	spawnMimic(pos[1], pos[2])
end

local function isFrozenPos(pos)
	local now = os.clock()
	for _, dome in ipairs(activeStasisDomes) do
		if now < dome.ExpiresAt and (pos - dome.Position).Magnitude <= dome.Radius then
			return true
		end
	end
	return false
end

local function damageBoss(dmg, poiseGain, attacker)
	if not bossState.Active or bossState.Defeated then
		return
	end
	bossState.Hp = math.max(0, bossState.Hp - dmg)
	bossState.Poise = math.min(bossState.MaxPoise, bossState.Poise + poiseGain)
	if attacker then
		local ps = getOrInitPlayerState(attacker)
		ps.Supernova = math.min(100, ps.Supernova + 12)
	end
	if bossState.Poise >= bossState.MaxPoise and bossState.StaggerTimer <= 0 then
		bossState.Poise = 0
		bossState.StaggerTimer = 4.5
		if attacker then
			getOrInitPlayerState(attacker).Supernova = 100
		end
	end
	if bossState.Phase == 1 and bossState.Hp <= bossState.MaxHp * 0.65 then
		bossState.Phase = 2
	elseif bossState.Phase == 2 and bossState.Hp <= bossState.MaxHp * 0.30 then
		bossState.Phase = 3
	end
	if bossState.Hp <= 0 then
		bossState.Defeated = true
		bossState.Active = false
		bossState.ClimaxOpen = true
		climaxPortal.Transparency = 0.2
		bossBody.Transparency = 0.85
		bossMask.Transparency = 0.85
		for _, c in ipairs(bossMask:GetChildren()) do
			if c:IsA("BasePart") then c.Transparency = 0.85 end
		end
		bossNeck.Transparency = 0.85
		for _, arm in ipairs(bossArms) do
			arm.Transparency = 0.85
		end
		if attacker then
			local ps = getOrInitPlayerState(attacker)
			ps.Shards += 25
		end
		task.delay(14, function()
			bossState.Hp = bossState.MaxHp
			bossState.Phase = 1
			bossState.Poise = 0
			bossState.Defeated = false
			bossState.StaggerTimer = 0
			bossBody.Transparency = 0
			bossMask.Transparency = 0
			for _, c in ipairs(bossMask:GetChildren()) do
				if c:IsA("BasePart") then c.Transparency = 0 end
			end
			bossNeck.Transparency = 0
			for _, arm in ipairs(bossArms) do
				arm.Transparency = 0
			end
		end)
	end
end

local function spawnOrb(origin, vel, fromPlayer, dmg)
	local orb = makePart({
		Name = fromPlayer and "CosmicBolt" or "VoidOrb",
		Shape = Enum.PartType.Ball,
		Size = Vector3.new(2.2, 2.2, 2.2),
		Position = origin,
		Color = fromPlayer and Color3.fromRGB(110, 240, 255) or Color3.fromRGB(220, 62, 185),
		Material = Enum.Material.Neon,
		CanCollide = false,
	})
	table.insert(activeOrbs, {
		Part = orb,
		Velocity = vel,
		FromPlayer = fromPlayer,
		Damage = dmg,
		ExpiresAt = os.clock() + 3.2,
	})
end

actionEvent.OnServerEvent:Connect(function(player, kind, payload)
	local char = player.Character
	local root = char and char:FindFirstChild("HumanoidRootPart")
	if not root then
		return
	end
	local ps = getOrInitPlayerState(player)
	local now = os.clock()

	if kind == "HeroSwap" then
		ps.Hero = (ps.Hero == "kael") and "vex" or "kael"
	elseif kind == "ShieldToggle" then
		if payload == true and now >= ps.ShieldCooldownUntil then
			ps.ShieldUntil = now + 3.2
			ps.ShieldCooldownUntil = now + 4.8
		end
	elseif kind == "Dash" and now >= ps.DashCooldownUntil then
		ps.DashCooldownUntil = now + 0.85
		root.AssemblyLinearVelocity = root.CFrame.LookVector * 85 + Vector3.new(0, 12, 0)
	elseif kind == "TimeFreeze" and now >= ps.StasisCooldownUntil then
		ps.StasisCooldownUntil = now + 6.0
		local domePart = makePart({
			Name = "ChronoStasisDome",
			Shape = Enum.PartType.Ball,
			Size = Vector3.new(44, 44, 44),
			Position = root.Position,
			Color = Color3.fromRGB(255, 214, 108),
			Material = Enum.Material.ForceField,
			Transparency = 0.65,
			CanCollide = false,
		})
		table.insert(activeStasisDomes, { Part = domePart, Position = root.Position, Radius = 22, ExpiresAt = now + 4.0 })
		task.delay(4.0, function()
			if domePart.Parent then domePart:Destroy() end
		end)
	elseif kind == "Attack" then
		local aimDir = (typeof(payload) == "Vector3" and payload.Magnitude > 0.1) and payload.Unit or root.CFrame.LookVector
		local dmg = (ps.Hero == "vex") and 42 or 48
		spawnOrb(root.Position + aimDir * 4 + Vector3.new(0, 1.5, 0), aimDir * 95, true, dmg)
		-- Melee cleave nearby mimics or Boss
		for i = #mimics, 1, -1 do
			local m = mimics[i]
			if (m.Body.Position - root.Position).Magnitude <= 18 then
				m.Hp -= dmg
				if m.State == "STALK" then m.State = "FRACTURE" end
				if m.Hp <= 0 then
					m.Model:Destroy()
					table.remove(mimics, i)
					ps.Shards += 4
					ps.Supernova = math.min(100, ps.Supernova + 18)
				end
			end
		end
		if (bossBody.Position - root.Position).Magnitude <= 26 then
			damageBoss(dmg * 1.1, 14, player)
		end
	elseif kind == "Supernova" and ps.Supernova >= 100 then
		ps.Supernova = 0
		local aimDir = (typeof(payload) == "Vector3" and payload.Magnitude > 0.1) and payload.Unit or root.CFrame.LookVector
		local beam = makePart({
			Name = "SupernovaBeam",
			Size = Vector3.new(4, 4, 80),
			CFrame = CFrame.lookAt(root.Position + aimDir * 42, root.Position + aimDir * 84),
			Color = Color3.fromRGB(255, 224, 118),
			Material = Enum.Material.Neon,
			Transparency = 0.25,
			CanCollide = false,
		})
		task.delay(0.45, function()
			if beam.Parent then beam:Destroy() end
		end)
		if (bossBody.Position - root.Position).Magnitude <= 85 then
			damageBoss(165, 35, player)
		end
	end
end)

Players.PlayerAdded:Connect(function(player)
	getOrInitPlayerState(player)
end)

Players.PlayerRemoving:Connect(function(player)
	playerStates[player] = nil
end)

-- Main 20Hz Simulation & Sync Loop
local elapsed = 0
local lastTick = os.clock()
local meteorTimer = 1.2
local syncTimer = 0

RunService.Heartbeat:Connect(function(dt)
	local now = os.clock()
	elapsed += dt

	-- Respawn mimics if cleared outside Boss arena
	if #mimics == 0 and elapsed % 12 < dt then
		for _, pos in ipairs({ { 62, -6 }, { 104, 6 }, { 136, -4 } }) do
			spawnMimic(pos[1], pos[2])
		end
	end

	-- Mimic AI: STALK -> FRACTURE (Bamboo Neck shoots upward!) -> Ranged Void Orbs
	for _, m in ipairs(mimics) do
		local nearestDist = 999
		local nearestRoot = nil
		for _, pl in ipairs(Players:GetPlayers()) do
			local r = pl.Character and pl.Character:FindFirstChild("HumanoidRootPart")
			if r then
				local d = (r.Position - m.Body.Position).Magnitude
				if d < nearestDist then
					nearestDist = d
					nearestRoot = r
				end
			end
		end

		if isFrozenPos(m.Body.Position) then
			continue
		end

		if m.State == "STALK" and nearestDist < 34 then
			m.State = "FRACTURE"
		end

		if m.State == "FRACTURE" then
			m.NeckExt = math.min(1, m.NeckExt + dt * 3.5)
			local neckH = 2 + m.NeckExt * 11
			m.Neck.Size = Vector3.new(neckH, 1.1, 1.1)
			m.Neck.CFrame = CFrame.new(m.Body.Position + Vector3.new(0, 2 + neckH * 0.5, 0)) * CFrame.Angles(0, 0, math.rad(90))
			m.Mask.CFrame = CFrame.new(m.Body.Position + Vector3.new(0, 2.5 + neckH, 0))

			if nearestRoot and now >= m.NextShot and nearestDist < 70 then
				m.NextShot = now + 2.4
				local dir = (nearestRoot.Position - m.Mask.Position).Unit
				spawnOrb(m.Mask.Position + dir * 2, dir * 55, false, 12)
			end
		elseif nearestRoot and nearestDist < 65 then
			local step = (nearestRoot.Position - m.Body.Position) * Vector3.new(1, 0, 1)
			if step.Magnitude > 1 then
				local newPos = m.Body.Position + step.Unit * (8 * dt)
				m.Body.Position = Vector3.new(newPos.X, 3, newPos.Z)
				m.Neck.Position = Vector3.new(newPos.X, 6, newPos.Z)
				m.Mask.CFrame = CFrame.new(newPos.X, 7.2, newPos.Z)
			end
		end
	end

	-- Falling Meteors over Zone 2 Chasm (Freeze inside Chrono-Stasis Dome to act as Stepping Platforms!)
	meteorTimer -= dt
	if meteorTimer <= 0 then
		meteorTimer = 1.6
		local mx = 165 + math.random() * 68
		local mz = -10 + math.random() * 20
		local mp = makePart({
			Name = "ChasmMeteor",
			Shape = Enum.PartType.Ball,
			Size = Vector3.new(9, 9, 9),
			Position = Vector3.new(mx, 68, mz),
			Color = Color3.fromRGB(255, 118, 46),
			Material = Enum.Material.Neon,
			CanCollide = true,
		})
		local ml = Instance.new("PointLight")
		ml.Color = Color3.fromRGB(255, 152, 64)
		ml.Range = 28
		ml.Brightness = 2
		ml.Parent = mp
		table.insert(activeMeteors, { Part = mp, ExpiresAt = now + 8 })
	end

	for i = #activeMeteors, 1, -1 do
		local met = activeMeteors[i]
		if now >= met.ExpiresAt or met.Part.Position.Y < -25 then
			met.Part:Destroy()
			table.remove(activeMeteors, i)
		elseif isFrozenPos(met.Part.Position) then
			met.Part.Color = Color3.fromRGB(255, 226, 122)
		else
			met.Part.Color = Color3.fromRGB(255, 118, 46)
			met.Part.Position -= Vector3.new(0, 22 * dt, 0)
		end
	end

	-- Check Boss Activation & Boss Loop
	for _, pl in ipairs(Players:GetPlayers()) do
		local r = pl.Character and pl.Character:FindFirstChild("HumanoidRootPart")
		if r and r.Position.X >= 250 and not bossState.Defeated then
			bossState.Active = true
		end
	end

	if bossState.Active and not bossState.Defeated then
		if bossState.StaggerTimer > 0 then
			bossState.StaggerTimer = math.max(0, bossState.StaggerTimer - dt)
			bossMask.CFrame = CFrame.new(330, 14, 0)
		elseif isFrozenPos(bossBody.Position) then
			bossState.FrozenTimer = 0.2
		else
			local swayZ = math.sin(elapsed * (bossState.Phase == 3 and 2.8 or 1.9)) * 7
			bossMask.CFrame = CFrame.new(337, 29 + math.cos(elapsed * 2.2) * 2, swayZ)
			bossState.NextAttack -= dt
			if bossState.NextAttack <= 0 then
				bossState.NextAttack = (bossState.Phase == 3) and 1.8 or 2.5
				for _, pl in ipairs(Players:GetPlayers()) do
					local r = pl.Character and pl.Character:FindFirstChild("HumanoidRootPart")
					if r and (r.Position - bossBody.Position).Magnitude < 120 then
						local dir = (r.Position - bossMask.Position).Unit
						spawnOrb(bossMask.Position + dir * 4, dir * 68, false, 16)
					end
				end
			end
		end

		-- Stretch & orient SegmentedBambooNeck dynamically between CloakTorso top & DemonMask
		local neckStart = bossBody.Position + Vector3.new(0, 7.5, 0)
		local neckEnd = bossMask.Position
		local neckVec = neckEnd - neckStart
		if neckVec.Magnitude > 0.5 then
			local mid = (neckStart + neckEnd) * 0.5
			bossNeck.Size = Vector3.new(neckVec.Magnitude, 2.8, 2.8)
			bossNeck.CFrame = CFrame.lookAt(mid, neckEnd) * CFrame.Angles(0, math.rad(90), 0)
		end

		-- Subtle menacing claw sway
		for i, arm in ipairs(bossArms) do
			local side = (i <= 2) and -1 or 1
			local high = (i % 2 == 1) and 4 or -1
			local armWave = math.sin(elapsed * 2.6 + i) * 0.25
			arm.CFrame = CFrame.new(340, 9 + high + math.cos(elapsed * 2 + i) * 0.8, side * 9) * CFrame.Angles(0, side * 0.5 + armWave, 0.3)
		end
	end

	-- Update Orbs + [Q] Bubble Shield Auto-Reflection!
	for i = #activeOrbs, 1, -1 do
		local orb = activeOrbs[i]
		if now >= orb.ExpiresAt then
			orb.Part:Destroy()
			table.remove(activeOrbs, i)
		elseif not isFrozenPos(orb.Part.Position) then
			orb.Part.Position += orb.Velocity * dt
			local hit = false
			if orb.FromPlayer then
				if (orb.Part.Position - bossBody.Position).Magnitude <= 14 or (orb.Part.Position - bossMask.Position).Magnitude <= 9 then
					damageBoss(orb.Damage, 10, nil)
					hit = true
				else
					for mi = #mimics, 1, -1 do
						local m = mimics[mi]
						if (orb.Part.Position - m.Body.Position).Magnitude <= 8 then
							m.Hp -= orb.Damage
							if m.Hp <= 0 then
								m.Model:Destroy()
								table.remove(mimics, mi)
							end
							hit = true
							break
						end
					end
				end
			else
				for _, pl in ipairs(Players:GetPlayers()) do
					local ch = pl.Character
					local r = ch and ch:FindFirstChild("HumanoidRootPart")
					local hum = ch and ch:FindFirstChildOfClass("Humanoid")
					if r and hum and (orb.Part.Position - r.Position).Magnitude <= 9.5 then
						local ps = getOrInitPlayerState(pl)
						if now <= ps.ShieldUntil then
							-- Omni-Reflect back toward nearest active VoidMimic within 80 studs, else Hollow Stalker Boss!
							local targetPos = bossBody.Position
							local bestDist = 80
							for _, m in ipairs(mimics) do
								local md = (m.Body.Position - orb.Part.Position).Magnitude
								if md < bestDist then
									bestDist = md
									targetPos = m.Body.Position
								end
							end
							orb.FromPlayer = true
							orb.Velocity = (targetPos - orb.Part.Position).Unit * 92
							orb.Damage = 75
							orb.Part.Color = Color3.fromRGB(140, 248, 255)
							ps.Supernova = math.min(100, ps.Supernova + 15)
						else
							hum:TakeDamage(orb.Damage)
							hit = true
						end
						break
					end
				end
			end
			if hit then
				orb.Part:Destroy()
				table.remove(activeOrbs, i)
			end
		end
	end

	-- Broadcast compact state at ~10Hz
	syncTimer += dt
	if syncTimer >= 0.1 then
		syncTimer = 0
		for _, pl in ipairs(Players:GetPlayers()) do
			local ps = getOrInitPlayerState(pl)
			stateSync:FireClient(pl, {
				Hero = ps.Hero,
				Shards = ps.Shards,
				Supernova = math.floor(ps.Supernova),
				ShieldActive = now <= ps.ShieldUntil,
				BossActive = bossState.Active and not bossState.Defeated,
				BossHp = bossState.Hp,
				BossMaxHp = bossState.MaxHp,
				BossPoise = math.floor(bossState.Poise),
				BossPhase = bossState.Phase,
				ClimaxOpen = bossState.ClimaxOpen,
			})
		end
	end
	lastTick = now
end)
