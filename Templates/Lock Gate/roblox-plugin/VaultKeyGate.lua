-- VaultKeyGate.lua
-- Reusable Roblox Studio plugin gate for https://vault.nsawill.co.uk
--
-- Usage in your plugin entrypoint:
--   local VaultKeyGate = require(script.Parent.VaultKeyGate)
--   VaultKeyGate.ensureUnlocked(plugin, {
--     projectTitle = "My Plugin",
--     buildId = 1, -- Vault file/build ID
--     vaultUrl = "https://vault.nsawill.co.uk",
--   }, function(unlockInfo)
--     -- Initialize your plugin UI / toolbar here
--   end)

local HttpService = game:GetService("HttpService")

local VaultKeyGate = {}

local BG = Color3.fromRGB(15, 12, 23)
local SURFACE = Color3.fromRGB(24, 19, 38)
local SURFACE2 = Color3.fromRGB(34, 27, 54)
local BORDER = Color3.fromRGB(51, 42, 79)
local TEXT = Color3.fromRGB(243, 239, 251)
local MUTED = Color3.fromRGB(166, 156, 194)
local ACCENT = Color3.fromRGB(255, 209, 102)
local ERR = Color3.fromRGB(251, 113, 133)

local TOKEN_SETTING_KEY = "VaultKeyGate_BearerToken"
local EMAIL_SETTING_KEY = "VaultKeyGate_Email"

local function postJson(url, payload, bearerToken)
  local headers = { ["Content-Type"] = "application/json" }
  if bearerToken and bearerToken ~= "" then
    headers["Authorization"] = "Bearer " .. bearerToken
  end

  local ok, response = pcall(function()
    return HttpService:RequestAsync({
      Url = url,
      Method = "POST",
      Headers = headers,
      Body = HttpService:JSONEncode(payload),
    })
  end)

  if not ok then
    return false, 0, { error = "Could not reach vault (enable HttpService for vault.nsawill.co.uk)" }
  end

  local decoded = {}
  local decodeOk, parsed = pcall(function()
    return HttpService:JSONDecode(response.Body)
  end)
  if decodeOk and type(parsed) == "table" then
    decoded = parsed
  end
  return response.Success, response.StatusCode, decoded
end

local function verifyToken(vaultUrl, buildId, token)
  local url = string.format("%s/api/builds/%d/unlock", vaultUrl, buildId)
  return postJson(url, { platform = "roblox-studio" }, token)
end

local function login(vaultUrl, email, password)
  local url = vaultUrl .. "/api/login"
  return postJson(url, { email = email, password = password }, nil)
end

function VaultKeyGate.ensureUnlocked(plugin, config, onUnlocked)
  local vaultUrl = (config.vaultUrl or "https://vault.nsawill.co.uk"):gsub("/+$", "")
  local buildId = assert(config.buildId, "VaultKeyGate requires config.buildId")
  local title = config.projectTitle or "Vault Plugin"

  local savedToken = plugin:GetSetting(TOKEN_SETTING_KEY)
  if type(savedToken) == "string" and savedToken ~= "" then
    local ok, status, data = verifyToken(vaultUrl, buildId, savedToken)
    if ok and data.ok then
      onUnlocked(data)
      return
    end
    if status == 401 then
      plugin:SetSetting(TOKEN_SETTING_KEY, "")
    end
  end

  local widgetInfo = DockWidgetPluginGuiInfo.new(
    Enum.InitialDockState.Float,
    true,
    true,
    360,
    290,
    320,
    260
  )
  local widget = plugin:CreateDockWidgetPluginGui("VaultKeyGate_" .. tostring(buildId), widgetInfo)
  widget.Title = title .. " · Vault Key Gate"

  local root = Instance.new("Frame")
  root.Size = UDim2.fromScale(1, 1)
  root.BackgroundColor3 = BG
  root.BorderSizePixel = 0
  root.Parent = widget

  local padding = Instance.new("UIPadding")
  padding.PaddingTop = UDim.new(0, 16)
  padding.PaddingBottom = UDim.new(0, 16)
  padding.PaddingLeft = UDim.new(0, 16)
  padding.PaddingRight = UDim.new(0, 16)
  padding.Parent = root

  local layout = Instance.new("UIListLayout")
  layout.Padding = UDim.new(0, 10)
  layout.Parent = root

  local heading = Instance.new("TextLabel")
  heading.Size = UDim2.new(1, 0, 0, 26)
  heading.BackgroundTransparency = 1
  heading.Text = title
  heading.TextColor3 = TEXT
  heading.Font = Enum.Font.GothamBold
  heading.TextSize = 18
  heading.TextXAlignment = Enum.TextXAlignment.Left
  heading.Parent = root

  local sub = Instance.new("TextLabel")
  sub.Size = UDim2.new(1, 0, 0, 18)
  sub.BackgroundTransparency = 1
  sub.Text = "Sign in with your vault.nsawill.co.uk account"
  sub.TextColor3 = MUTED
  sub.Font = Enum.Font.Gotham
  sub.TextSize = 12
  sub.TextXAlignment = Enum.TextXAlignment.Left
  sub.Parent = root

  local function makeInput(placeholder, initialText)
    local box = Instance.new("TextBox")
    box.Size = UDim2.new(1, 0, 0, 34)
    box.BackgroundColor3 = SURFACE2
    box.BorderColor3 = BORDER
    box.TextColor3 = TEXT
    box.PlaceholderColor3 = MUTED
    box.PlaceholderText = placeholder
    box.Text = initialText or ""
    box.ClearTextOnFocus = false
    box.Font = Enum.Font.Gotham
    box.TextSize = 13
    box.TextXAlignment = Enum.TextXAlignment.Left
    box.Parent = root
    local corner = Instance.new("UICorner")
    corner.CornerRadius = UDim.new(0, 6)
    corner.Parent = box
    local pad = Instance.new("UIPadding")
    pad.PaddingLeft = UDim.new(0, 10)
    pad.Parent = box
    return box
  end

  local emailBox = makeInput("Vault email", plugin:GetSetting(EMAIL_SETTING_KEY) or "")
  local passBox = makeInput("Password", "")
  passBox.Font = Enum.Font.RobotoMono
  passBox.TextTransparency = 1
  passBox.PlaceholderText = ""

  local maskLabel = Instance.new("TextLabel")
  maskLabel.Size = UDim2.new(1, -10, 1, 0)
  maskLabel.BackgroundTransparency = 1
  maskLabel.Active = false
  maskLabel.Font = Enum.Font.RobotoMono
  maskLabel.TextSize = 13
  maskLabel.TextXAlignment = Enum.TextXAlignment.Left
  maskLabel.Text = "Password"
  maskLabel.TextColor3 = MUTED
  maskLabel.Parent = passBox

  local function syncMask()
    if #passBox.Text == 0 then
      maskLabel.Text = "Password"
      maskLabel.TextColor3 = MUTED
    else
      maskLabel.Text = string.rep("*", #passBox.Text)
      maskLabel.TextColor3 = TEXT
    end
  end

  passBox:GetPropertyChangedSignal("Text"):Connect(syncMask)

  local statusLabel = Instance.new("TextLabel")
  statusLabel.Size = UDim2.new(1, 0, 0, 32)
  statusLabel.BackgroundTransparency = 1
  statusLabel.Text = ""
  statusLabel.TextColor3 = ERR
  statusLabel.Font = Enum.Font.Gotham
  statusLabel.TextSize = 12
  statusLabel.TextWrapped = true
  statusLabel.TextXAlignment = Enum.TextXAlignment.Left
  statusLabel.Parent = root

  local unlockBtn = Instance.new("TextButton")
  unlockBtn.Size = UDim2.new(1, 0, 0, 36)
  unlockBtn.BackgroundColor3 = ACCENT
  unlockBtn.TextColor3 = Color3.fromRGB(22, 17, 36)
  unlockBtn.Text = "Verify & Unlock"
  unlockBtn.Font = Enum.Font.GothamBold
  unlockBtn.TextSize = 13
  unlockBtn.Parent = root
  local btnCorner = Instance.new("UICorner")
  btnCorner.CornerRadius = UDim.new(0, 8)
  btnCorner.Parent = unlockBtn

  unlockBtn.MouseButton1Click:Connect(function()
    unlockBtn.Active = false
    statusLabel.TextColor3 = MUTED
    statusLabel.Text = "Checking vault.nsawill.co.uk..."

    local submittedPassword = passBox.Text
    passBox.Text = ""
    syncMask()

    local okLogin, _, loginData = login(vaultUrl, emailBox.Text, submittedPassword)
    if not okLogin or not loginData.token then
      statusLabel.TextColor3 = ERR
      statusLabel.Text = loginData.error or "Invalid email or password"
      unlockBtn.Active = true
      return
    end

    local okUnlock, _, unlockData = verifyToken(vaultUrl, buildId, loginData.token)
    if not okUnlock or not unlockData.ok then
      statusLabel.TextColor3 = ERR
      statusLabel.Text = unlockData.error or "No access to this build"
      unlockBtn.Active = true
      return
    end

    plugin:SetSetting(EMAIL_SETTING_KEY, emailBox.Text)
    plugin:SetSetting(TOKEN_SETTING_KEY, loginData.token)
    widget.Enabled = false
    onUnlocked(unlockData)
  end)
end

return VaultKeyGate
