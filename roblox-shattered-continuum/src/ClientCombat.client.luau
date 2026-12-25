-- Shattered Continuum — Client Combat, Kary Spirit Companion, PreferredInput Touch UI & Omni-Reflect Shield
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local StarterGui = game:GetService("StarterGui")
local UserInputService = game:GetService("UserInputService")
local RunService = game:GetService("RunService")

pcall(function()
	StarterGui:SetCoreGuiEnabled(Enum.CoreGuiType.PlayerList, false)
end)

local player = Players.LocalPlayer
local remotes = ReplicatedStorage:WaitForChild("Remotes")
local actionEvent = remotes:WaitForChild("ActionEvent")
local stateSync = remotes:WaitForChild("StateSync")

-- Create Clean Dark-Anime HUD respecting Roblox safe insets & chat clearance
local gui = Instance.new("ScreenGui")
gui.Name = "ShatteredContinuumHUD"
gui.ResetOnSpawn = false
gui.IgnoreGuiInset = false
pcall(function()
	gui.ScreenInsets = Enum.ScreenInsets.DeviceSafeInsets
end)
gui.Parent = player:WaitForChild("PlayerGui")

local statusCard = Instance.new("Frame")
statusCard.Name = "StatusCard"
statusCard.Size = UDim2.new(0, 316, 0, 74)
statusCard.AnchorPoint = Vector2.new(1, 0)
statusCard.Position = UDim2.new(1, -14, 0, 12) -- Top-right clears Roblox Chat & Mobile controls
statusCard.BackgroundColor3 = Color3.fromRGB(10, 12, 24)
statusCard.BackgroundTransparency = 0.16
statusCard.BorderColor3 = Color3.fromRGB(120, 228, 255)
statusCard.Parent = gui

local cardCorner = Instance.new("UICorner")
cardCorner.CornerRadius = UDim.new(0, 8)
cardCorner.Parent = statusCard

local cardStroke = Instance.new("UIStroke")
cardStroke.Color = Color3.fromRGB(120, 228, 255)
cardStroke.Thickness = 1.5
cardStroke.Parent = statusCard

local titleLbl = Instance.new("TextLabel")
titleLbl.Size = UDim2.new(1, -16, 0, 22)
titleLbl.Position = UDim2.new(0, 10, 0, 6)
titleLbl.BackgroundTransparency = 1
titleLbl.Font = Enum.Font.Code
titleLbl.TextSize = 14
titleLbl.TextXAlignment = Enum.TextXAlignment.Left
titleLbl.TextColor3 = Color3.fromRGB(142, 232, 255)
titleLbl.Text = "KAEL // ASTRAL KNIGHT"
titleLbl.Parent = statusCard

local statsLbl = Instance.new("TextLabel")
statsLbl.Size = UDim2.new(1, -16, 0, 40)
statsLbl.Position = UDim2.new(0, 10, 0, 28)
statsLbl.BackgroundTransparency = 1
statsLbl.Font = Enum.Font.Code
statsLbl.TextSize = 11
statsLbl.TextWrapped = true
statsLbl.TextXAlignment = Enum.TextXAlignment.Left
statsLbl.TextColor3 = Color3.fromRGB(255, 212, 121)
statsLbl.Text = "SHARDS: 0 | OVERDRIVE: 40%\nLMB ATK | [Q] SHIELD | [E] STASIS | [F] NOVA"
statsLbl.Parent = statusCard

local bossFrame = Instance.new("Frame")
bossFrame.Name = "BossFrame"
bossFrame.Size = UDim2.new(0, 340, 0, 42)
bossFrame.Position = UDim2.new(0.5, -170, 0, 8)
bossFrame.BackgroundColor3 = Color3.fromRGB(14, 8, 24)
bossFrame.BackgroundTransparency = 0.16
bossFrame.BorderColor3 = Color3.fromRGB(255, 62, 102)
bossFrame.Visible = false
bossFrame.Parent = gui

local bossCorner = Instance.new("UICorner")
bossCorner.CornerRadius = UDim.new(0, 8)
bossCorner.Parent = bossFrame

local bossText = Instance.new("TextLabel")
bossText.Size = UDim2.new(1, -12, 1, 0)
bossText.Position = UDim2.new(0, 6, 0, 0)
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
local karyWingL = nil
local karyWingR = nil
local localHero = "kael"
local shieldActive = false
local climaxOpen = false
local lastShards = 0
local lastOverdrive = 40
local swingUntil = 0
local jumpsUsed = 0

local function ensureCharacterAttachments(char)
	local root = char:WaitForChild("HumanoidRootPart")
	local hum = char:FindFirstChildOfClass("Humanoid")
	if hum then
		hum.StateChanged:Connect(function(_, newState)
			if newState == Enum.HumanoidStateType.Landed then
				jumpsUsed = 0
			end
		end)
	end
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
	karyPart.Color = Color3.fromRGB(110, 224, 152)
	karyPart.CanCollide = false
	karyPart.Anchored = true
	karyPart.Parent = char

	if karyWingL then karyWingL:Destroy() end
	karyWingL = Instance.new("Part")
	karyWingL.Name = "KaryWingL"
	karyWingL.Size = Vector3.new(1.1, 0.18, 0.7)
	karyWingL.Material = Enum.Material.Neon
	karyWingL.Color = Color3.fromRGB(238, 245, 206)
	karyWingL.CanCollide = false
	karyWingL.Anchored = true
	karyWingL.Parent = char

	if karyWingR then karyWingR:Destroy() end
	karyWingR = Instance.new("Part")
	karyWingR.Name = "KaryWingR"
	karyWingR.Size = Vector3.new(1.1, 0.18, 0.7)
	karyWingR.Material = Enum.Material.Neon
	karyWingR.Color = Color3.fromRGB(238, 245, 206)
	karyWingR.CanCollide = false
	karyWingR.Anchored = true
	karyWingR.Parent = char

	if saberPart then saberPart:Destroy() end
	saberPart = Instance.new("Part")
	saberPart.Name = "AstralGreatsaber"
	saberPart.Size = Vector3.new(0.38, 0.45, 5.2)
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

-- PreferredInput Cross-Platform Input (Desktop Keyboard/Mouse + Gamepad + Touch Action Cluster)
local function getAimVector()
	local char = player.Character
	local root = char and char:FindFirstChild("HumanoidRootPart")
	return root and root.CFrame.LookVector or Vector3.new(1, 0, 0)
end

local function triggerSaber()
	swingUntil = os.clock() + 0.16
	actionEvent:FireServer("Attack", getAimVector())
end
local function triggerShield() actionEvent:FireServer("ShieldToggle", true) end
local function triggerDash() actionEvent:FireServer("Dash") end
local function triggerStasis() actionEvent:FireServer("TimeFreeze") end
local function triggerNova() actionEvent:FireServer("Supernova", getAimVector()) end
local function triggerSwap() actionEvent:FireServer("HeroSwap") end

local touchCluster = Instance.new("Frame")
touchCluster.Name = "MobileTouchCluster"
touchCluster.Size = UDim2.new(0, 224, 0, 152)
touchCluster.AnchorPoint = Vector2.new(1, 1)
touchCluster.Position = UDim2.new(1, -126, 1, -14) -- Clears Roblox built-in bottom-right Jump button
touchCluster.BackgroundTransparency = 1
touchCluster.Visible = false
touchCluster.Parent = gui

local touchDefs = {
	{ Name = "BtnSaber", Label = "SABER", Col = Color3.fromRGB(108, 232, 255), Pos = UDim2.new(0, 150, 0, 82), Size = UDim2.new(0, 72, 0, 68), Fn = triggerSaber },
	{ Name = "BtnShield", Label = "SHIELD", Col = Color3.fromRGB(124, 200, 255), Pos = UDim2.new(0, 76, 0, 86), Size = UDim2.new(0, 66, 0, 56), Fn = triggerShield },
	{ Name = "BtnDodge", Label = "DODGE", Col = Color3.fromRGB(190, 155, 255), Pos = UDim2.new(0, 4, 0, 94), Size = UDim2.new(0, 64, 0, 48), Fn = triggerDash },
	{ Name = "BtnStasis", Label = "STASIS", Col = Color3.fromRGB(255, 212, 118), Pos = UDim2.new(0, 82, 0, 22), Size = UDim2.new(0, 66, 0, 52), Fn = triggerStasis },
	{ Name = "BtnNova", Label = "NOVA", Col = Color3.fromRGB(255, 112, 162), Pos = UDim2.new(0, 154, 0, 16), Size = UDim2.new(0, 66, 0, 54), Fn = triggerNova },
	{ Name = "BtnSwap", Label = "SWAP", Col = Color3.fromRGB(132, 240, 188), Pos = UDim2.new(0, 6, 0, 32), Size = UDim2.new(0, 64, 0, 48), Fn = triggerSwap },
}

for _, def in ipairs(touchDefs) do
	local btn = Instance.new("TextButton")
	btn.Name = def.Name
	btn.Size = def.Size
	btn.Position = def.Pos
	btn.BackgroundColor3 = Color3.fromRGB(14, 16, 30)
	btn.BackgroundTransparency = 0.2
	btn.Font = Enum.Font.GothamBold
	btn.TextSize = 11
	btn.TextColor3 = def.Col
	btn.Text = def.Label
	btn.Parent = touchCluster

	local c = Instance.new("UICorner")
	c.CornerRadius = UDim.new(0, 14)
	c.Parent = btn

	local st = Instance.new("UIStroke")
	st.Color = def.Col
	st.Thickness = 1.6
	st.Parent = btn

	btn.Activated:Connect(def.Fn)
end

local function refreshHintsAndLayout()
	local pref = UserInputService.PreferredInput
	touchCluster.Visible = (pref == Enum.PreferredInput.Touch)
	local promptLine = "LMB ATK | [Q] SHIELD | [E] STASIS | [F] NOVA"
	if pref == Enum.PreferredInput.Touch then
		promptLine = "TOUCH BUTTONS ACTIVE // SWAP HERO"
	elseif pref == Enum.PreferredInput.Gamepad then
		promptLine = "[X] ATK | [LB] SHIELD | [Y] STASIS | [RB] NOVA"
	end
	if climaxOpen then
		promptLine = "RIFT OPEN -> ENTER PORTAL AT SPIRE!"
	end
	statsLbl.Text = string.format("SHARDS: %d | OVERDRIVE: %d%%\n%s", lastShards, lastOverdrive, promptLine)
end

UserInputService:GetPropertyChangedSignal("PreferredInput"):Connect(refreshHintsAndLayout)
refreshHintsAndLayout()

UserInputService.InputBegan:Connect(function(input, gameProcessed)
	if gameProcessed then return end
	if input.UserInputType == Enum.UserInputType.MouseButton1 or input.KeyCode == Enum.KeyCode.ButtonX then
		triggerSaber()
	elseif input.KeyCode == Enum.KeyCode.Q or input.KeyCode == Enum.KeyCode.ButtonL1 then
		triggerShield()
	elseif input.KeyCode == Enum.KeyCode.LeftShift or input.KeyCode == Enum.KeyCode.ButtonB then
		triggerDash()
	elseif input.KeyCode == Enum.KeyCode.E or input.KeyCode == Enum.KeyCode.ButtonY then
		triggerStasis()
	elseif input.KeyCode == Enum.KeyCode.F or input.KeyCode == Enum.KeyCode.ButtonR1 then
		triggerNova()
	elseif input.KeyCode == Enum.KeyCode.Tab or input.KeyCode == Enum.KeyCode.ButtonL2 then
		triggerSwap()
	end
end)

stateSync.OnClientEvent:Connect(function(data)
	localHero = data.Hero or "kael"
	shieldActive = data.ShieldActive == true
	climaxOpen = data.ClimaxOpen == true
	lastShards = data.Shards or 0
	lastOverdrive = data.Supernova or 0
	titleLbl.Text = (localHero == "vex") and "VEX // CYBER-VALKYRIE" or "KAEL // ASTRAL KNIGHT"
	titleLbl.TextColor3 = (localHero == "vex") and Color3.fromRGB(255, 92, 138) or Color3.fromRGB(142, 232, 255)
	cardStroke.Color = titleLbl.TextColor3
	refreshHintsAndLayout()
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
		local karyCF = root.CFrame * CFrame.new(bob)
		karyPart.CFrame = karyCF
		if karyWingL then
			karyWingL.CFrame = karyCF * CFrame.new(-0.9, 0.25, 0) * CFrame.Angles(0, 0, math.sin(t * 14) * 0.45)
		end
		if karyWingR then
			karyWingR.CFrame = karyCF * CFrame.new(0.9, 0.25, 0) * CFrame.Angles(0, 0, -math.sin(t * 14) * 0.45)
		end
	end
	if saberPart then
		saberPart.Color = (localHero == "vex") and Color3.fromRGB(255, 79, 121) or Color3.fromRGB(110, 244, 255)
		local swinging = t < swingUntil
		local pitch = swinging and math.rad(-5) or math.rad(38)
		local yaw = swinging and math.rad(55) or math.rad(12)
		saberPart.CFrame = root.CFrame * CFrame.new(2.0, swinging and 0.6 or 1.1, -1.7) * CFrame.Angles(pitch, yaw, math.rad(14))
	end
end)
