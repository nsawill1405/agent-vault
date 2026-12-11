-- VaultTelemetry.lua
-- Reusable Roblox Studio plugin / game session telemetry client for https://vault.nsawill.co.uk
-- Buffers events during the session and flushes once on exit using the user's Vault Bearer token.

local HttpService = game:GetService("HttpService")

local VaultTelemetry = {}
VaultTelemetry.__index = VaultTelemetry

function VaultTelemetry.new(config)
  local self = setmetatable({}, VaultTelemetry)
  self.vaultUrl = (config.vaultUrl or "https://vault.nsawill.co.uk"):gsub("/+$", "")
  self.projectId = assert(config.projectId, "VaultTelemetry requires config.projectId")
  self.buildVersion = config.buildVersion or ""
  self.appType = config.appType or "roblox-plugin"
  self.platform = config.platform or "roblox-studio"
  self.sampleRateHz = tonumber(config.sampleRateHz) or 0
  self.token = config.bearerToken or ""
  self.startedAt = os.date("!%Y-%m-%dT%H:%M:%SZ")
  self.startClock = os.clock()
  self.events = {}
  self.summary = {}
  self.flushed = false
  return self
end

function VaultTelemetry:setToken(token)
  self.token = token or ""
end

function VaultTelemetry:track(eventType, label, value, meta)
  if #self.events >= 5000 then
    return
  end
  table.insert(self.events, {
    type = tostring(eventType or "custom"),
    label = tostring(label or ""),
    value = value,
    t = math.floor((os.clock() - self.startClock) * 100) / 100,
    meta = meta or {},
  })
end

function VaultTelemetry:trackPosition(label, position, eventType)
  if #self.events >= 5000 or not position then
    return
  end
  table.insert(self.events, {
    type = tostring(eventType or "position"),
    label = tostring(label or "player"),
    x = position.X,
    y = position.Y,
    z = position.Z,
    t = math.floor((os.clock() - self.startClock) * 100) / 100,
  })
end

function VaultTelemetry:trackError(label, detail)
  self:track("error", label, nil, { detail = tostring(detail or "") })
end

function VaultTelemetry:setSummary(key, value)
  self.summary[key] = value
end

function VaultTelemetry:flush()
  if self.flushed or self.token == "" then
    return false
  end
  self.flushed = true
  local payload = {
    build_version = self.buildVersion,
    app_type = self.appType,
    platform = self.platform,
    started_at = self.startedAt,
    ended_at = os.date("!%Y-%m-%dT%H:%M:%SZ"),
    duration_secs = math.floor((os.clock() - self.startClock) * 100) / 100,
    sample_rate_hz = self.sampleRateHz,
    summary = self.summary,
    events = self.events,
  }
  local ok, response = pcall(function()
    return HttpService:RequestAsync({
      Url = string.format("%s/api/projects/%d/telemetry", self.vaultUrl, self.projectId),
      Method = "POST",
      Headers = {
        ["Content-Type"] = "application/json",
        ["Authorization"] = "Bearer " .. self.token,
      },
      Body = HttpService:JSONEncode(payload),
    })
  end)
  return ok and response.Success == true
end

return VaultTelemetry
