-- Shattered Continuum — Client Combat, Kary Spirit Companion, Mobile Touch UI & Omni-Reflect Shield
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local ContextActionService = game:GetService("ContextActionService")
local UserInputService = game:GetService("UserInputService")
local RunService = game:GetService("RunService")

local player = Players.LocalPlayer
local remotes = ReplicatedStorage:WaitForChild("Remotes")
local actionEvent = remotes:WaitForChild("ActionEvent")
local stateSync = remotes:WaitForChild("StateSync")

-- Create Minimal Dark-Anime HUD
local gui = Instance.new("ScreenGui")
gui.Name = "ShatteredContinuumHUD"
gui.ResetOnSpawn = false
gui.Parent = player:WaitForChild("PlayerGui")

local statusCard = Instance.new("Frame")
statusCard.Size = UDim2.new(0, 260, 0, 84)
statusCard.Position = UDim2.new(0, 14, 0, 14)
statusCard.BackgroundColor3 = Color3.fromRGB(10, 12, 24)
statusCard.BackgroundTransparency = 0.2
statusCard.BorderColor3 = Color3.fromRGB(120, 228, 255)
statusCard.Parent = gui

local titleLbl = Instance.new("TextLabel")
titleLbl.Size = UDim2.new(1, -12, 0, 24)
titleLbl.Position = UDim2.new(0, 8, 0, 6)
titleLbl.BackgroundTransparency = 1
titleLbl.Font = Enum.Font.Code
titleLbl.TextSize = 14
titleLbl.TextXAlignment = Enum.TextXAlignment.Left
titleLbl.TextColor3 = Color3.fromRGB(142, 232, 255)
titleLbl.Text = "KAEL // ASTRAL KNIGHT"
titleLbl.Parent = statusCard

local statsLbl = Instance.new("TextLabel")
statsLbl.Size = UDim2.new(1, -12, 0, 44)
statsLbl.Position = UDim2.new(0, 8, 0, 32)
statsLbl.BackgroundTransparency = 1
statsLbl.Font = Enum.Font.Code
statsLbl.TextSize = 12
statsLbl.TextWrapped = true
statsLbl.TextXAlignment = Enum.TextXAlignment.Left
statsLbl.TextColor3 = Color3.fromRGB(255, 212, 121)
statsLbl.Text = "SHARDS: 0 | OVERDRIVE: 40%\n[Q] SHIELD  [E] STASIS  [F] NOVA"
statsLbl.Parent = statusCard

local bossFrame = Instance.new("Frame")
bossFrame.Size = UDim2.new(0, 340, 0, 44)
bossFrame.Position = UDim2.new(0.5, -170, 0, 14)
bossFrame.BackgroundColor3 = Color3.fromRGB(14, 8, 24)
bossFrame.BackgroundTransparency = 0.2
bossFrame.BorderColor3 = Color3.fromRGB(255, 62, 102)
bossFrame.Visible = false
bossFrame.Parent = gui

local bossText = Instance.new("TextLabel")
bossText.Size = UDim2.new(1, 0, 1, 0)
bossText.BackgroundTransparency = 1
bossText.Font = Enum.Font.GothamBold
bossText.TextSize = 13
bossText.TextColor3 = Color3.fromRGB(255, 198, 215)
bossText.Text = "THE HOLLOW STALKER // 780 / 780"
bossText.Parent = bossFrame

-- Visual Shield Sphere & Saber/Kary attachments on local character
local bubblePart = nil
local saberPart = nil
local karyPart = nil
local localHero = "kael"
local shieldActive = false

local function ensureCharacterAttachments(char)
	local root = char:WaitForChild("HumanoidRootPart")
	if bubblePart then bubblePart:Destroy() end
	bubblePart = Instance.new("Part")
	bubblePart.Name = "OmniReflectBubble"
	bubblePart.Shape = Enum.PartType.Ball
	bubblePart.Size = Vector3.new(13, 13, 13)
	bubblePart.Material = Enum.Material.ForceField
	bubblePart.Color = Color3.fromRGB(110, 240, 255)
	bubblePart.Transparency = 1
	bubblePart.CanCollide = false
	bubblePart.Anchored = true
	bubblePart.Parent = char

	if karyPart then karyPart:Destroy() end
	karyPart = Instance.new("Part")
	karyPart.Name = "KarySpirit"
	karyPart.Shape = Enum.PartType.Ball
	karyPart.Size = Vector3.new(1.5, 1.3, 1.7)
	karyPart.Material = Enum.Material.Neon
	karyPart.Color = Color3.fromRGB(110, 214, 148)
	karyPart.CanCollide = false
	karyPart.Anchored = true
	karyPart.Parent = char

	if saberPart then saberPart:Destroy() end
	saberPart = Instance.new("Part")
	saberPart.Name = "AstralGreatsaber"
	saberPart.Size = Vector3.new(0.45, 0.45, 5.2)
	saberPart.Material = Enum.Material.Neon
	saberPart.Color = Color3.fromRGB(110, 244, 255)
	saberPart.CanCollide = false
	saberPart.Anchored = true
	saberPart.Parent = char

	local _ = root
end

player.CharacterAdded:Connect(ensureCharacterAttachments)
if player.Character then
	task.spawn(ensureCharacterAttachments, player.Character)
end

-- Double-Jump support (works for Desktop Space AND Mobile Jump Button!)
local jumpsUsed = 0
UserInputService.JumpRequest:Connect(function()
	local char = player.Character
	local hum = char and char:FindFirstChildOfClass("Humanoid")
	local root = char and char:FindFirstChild("HumanoidRootPart")
	if not hum or not root then return end
	if hum:GetState() == Enum.HumanoidStateType.Freefall and jumpsUsed < 2 then
		jumpsUsed += 1
		root.AssemblyLinearVelocity = Vector3.new(root.AssemblyLinearVelocity.X, 62, root.AssemblyLinearVelocity.Z)
	elseif hum.FloorMaterial ~= Enum.Material.Air then
		jumpsUsed = 1
	end
end)

-- ContextActionService Bindings (Automatic On-Screen Touch Buttons on Phones!)
local function getAimVector()
	local char = player.Character
	local root = char and char:FindFirstChild("HumanoidRootPart")
	return root and root.CFrame.LookVector or Vector3.new(1, 0, 0)
end

ContextActionService:BindAction("SC_SaberAttack", function(_, state)
	if state == Enum.UserInputState.Begin then
		actionEvent:FireServer("Attack", getAimVector())
	end
end, true, Enum.UserInputType.MouseButton1)
ContextActionService:SetTitle("SC_SaberAttack", "SABER")

ContextActionService:BindAction("SC_BubbleShield", function(_, state)
	if state == Enum.UserInputState.Begin then
		actionEvent:FireServer("ShieldToggle", true)
	end
end, true, Enum.KeyCode.Q)
ContextActionService:SetTitle("SC_BubbleShield", "SHIELD")

ContextActionService:BindAction("SC_GravityDash", function(_, state)
	if state == Enum.UserInputState.Begin then
		actionEvent:FireServer("Dash")
	end
end, true, Enum.KeyCode.LeftShift)
ContextActionService:SetTitle("SC_GravityDash", "DODGE")

ContextActionService:BindAction("SC_TimeFreeze", function(_, state)
	if state == Enum.UserInputState.Begin then
		actionEvent:FireServer("TimeFreeze")
	end
end, true, Enum.KeyCode.E)
ContextActionService:SetTitle("SC_TimeFreeze", "STASIS")

ContextActionService:BindAction("SC_Supernova", function(_, state)
	if state == Enum.UserInputState.Begin then
		actionEvent:FireServer("Supernova", getAimVector())
	end
end, true, Enum.KeyCode.F)
ContextActionService:SetTitle("SC_Supernova", "NOVA")

ContextActionService:BindAction("SC_HeroSwap", function(_, state)
	if state == Enum.UserInputState.Begin then
		actionEvent:FireServer("HeroSwap")
	end
end, true, Enum.KeyCode.Tab)
ContextActionService:SetTitle("SC_HeroSwap", "SWAP")

stateSync.OnClientEvent:Connect(function(data)
	localHero = data.Hero or "kael"
	shieldActive = data.ShieldActive == true
	titleLbl.Text = (localHero == "vex") and "VEX // CYBER-VALKYRIE" or "KAEL // ASTRAL KNIGHT"
	titleLbl.TextColor3 = (localHero == "vex") and Color3.fromRGB(255, 92, 138) or Color3.fromRGB(142, 232, 255)
	statsLbl.Text = string.format(
		"SHARDS: %d | OVERDRIVE: %d%%\n%s",
		data.Shards or 0,
		data.Supernova or 0,
		data.ClimaxOpen and "RIFT OPEN -> ENTER PORTAL AT SPIRE!" or "[Q] SHIELD  [E] STASIS  [F] NOVA"
	)
	bossFrame.Visible = data.BossActive == true
	if data.BossActive then
		bossText.Text = string.format(
			"HOLLOW STALKER [P%d] // %d/%d | POISE %d%%",
			data.BossPhase or 1,
			data.BossHp or 0,
			data.BossMaxHp or 780,
			data.BossPoise or 0
		)
	end
end)

RunService.RenderStepped:Connect(function()
	local char = player.Character
	local root = char and char:FindFirstChild("HumanoidRootPart")
	if not root then return end
	local t = os.clock()
	if bubblePart then
		bubblePart.CFrame = root.CFrame
		bubblePart.Transparency = shieldActive and 0.48 or 1
		bubblePart.Color = (localHero == "vex") and Color3.fromRGB(255, 96, 152) or Color3.fromRGB(110, 240, 255)
	end
	if karyPart then
		local bob = Vector3.new(-2.8, 3.2 + math.sin(t * 4.2) * 0.5, 1.5)
		karyPart.CFrame = root.CFrame * CFrame.new(bob)
	end
	if saberPart then
		saberPart.Color = (localHero == "vex") and Color3.fromRGB(255, 79, 121) or Color3.fromRGB(110, 244, 255)
		saberPart.CFrame = root.CFrame * CFrame.new(2.1, 0.4, -2.5) * CFrame.Angles(math.rad(-18), 0, 0)
	end
end)
