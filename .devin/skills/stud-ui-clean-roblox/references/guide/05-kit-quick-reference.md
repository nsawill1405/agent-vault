# Kit quick reference (`local UI = require(ReplicatedStorage.StudUI)`)

```lua
local gui = UI.ScreenGui("MenuShop", 11, { Parent = game.StarterGui })      -- + Sons folder + Basculer event
local win = UI.Window(gui, { Size = Vector2.new(662, 448), Title = "Nest Shop",
    Header = "image" --[[ or "blue"|"purple"|"gold"|"pink"|ColorSequence ]], Icon = UI.Assets.Basket })
-- win.Fenetre / win.Entete / win.Corps / win.Fermer / win.WindowScale / win.HeaderHeight

UI.Button(parent, { Theme = "green", Size = Vector2.new(179, 65), Position = UDim2.fromOffset(x, y),
    Text = "Pier", TextSize = 36, Icon = Icons.Get("Item/Box/Box 1st Outline") })    -- Style "Stud" (HUD/menus)
UI.Button(parent, { Style = "Glossy", Theme = "cash", Size = Vector2.new(142, 49), Text = "$100", FixedTextSize = 32 })
UI.Button(parent, { Style = "Chunky", Theme = "orange", Size = Vector2.new(146, 56), Text = "Restock", FixedTextSize = 31 })
UI.Button(parent, { Theme = "red", Size = Vector2.new(106, 106), IconLayout = "Big", Icon = id, Text = "Shop" })  -- menu tile
UI.Button(parent, { Style = "Chunky", Theme = "purple", Size = Vector2.new(96, 70), IconLayout = "Top", Icon = id, Text = "All" }) -- tab
UI.Button(parent, { Theme = "Legendary", Size = Vector2.new(150, 42), Text = "Legendary" })   -- rarity tab
UI.CloseButton(entete, { Position = UDim2.fromOffset(W - 41, 37) })

UI.ProductCard(list, { Title, Rarity = "Rare", Description, Stock = "Stock x3", Icon, Robux = 49, Price = "$1.2K" })
UI.ItemSlot(parent, { Size = Vector2.new(80, 80), Icon, Title, Quantity = "x1", Tag, Top = "60%", Selected, Check, Lock })
UI.StudPanel(parent, { Size, Position, Gradient = "cyan"|"violet"|"amber"|"lime"|"pink"|"cosmic"|"gold"|"rainbow", Rotation })
UI.InsetBox(parent, { Size, Position, Transparency = 0.1 })
UI.ProgressBar(parent, { Size, Position, Progress = 0.48, Text = "$12K / $25K" })
UI.Pill(parent, 'New stock in <font color="#FFD23F">4:59</font>', { Width = 230, Position = UDim2.new(.5, 0, 0, Hh) })
UI.ScrollList(win.Corps, { Size, Padding = 9 })  /  { Grid = Vector2.new(140, 126), GridGap = 12 }
UI.Text(parent, "text", { Size, Position, TextSize | Max, Stroke, Thickness, Gradient, Rich, Font = "Heavy"|"Gotham"|"Bold" })
UI.ShadowText(parent, "text", {...})       UI.MoneyText(frame, "$572,831")
UI.RobuxBadge(button, 49, oldPrice?)       UI.RobuxContent(robuxButton, 14)       UI.NotifBadge(button)
UI.Sunburst(parent, 150)                   UI.OutlinedIcon(parent, UI.Assets.PlusBlack, UI.Assets.PlusWhite, {...})
UI.Recolor(button, "red")   UI.SetButtonText(button, "CLAIMED")   UI.SetDisabled(button, true)
```
Themes: `green red blue yellow purple gray meadow orange close robux cash` (+ French aliases `vert rouge bleu jaune violet gris`)
and every rarity name. Reflection presets in `UI.ReflectionPresets`; custom stripes with `UI.Stripes{{from,to,alpha},…}`.

Motion (`local Motion = require(ReplicatedStorage.StudMotion)`, client only):
`Motion.Window(gui, fenetre)` → `{Open, Close, Toggle}` · `Motion.BindButton(btn, 1.05, gui.Sons)` ·
`Motion.CreateSounds(gui.Sons)` · `Motion.BindResponsive(uiScale, 0.8)` · `Motion.SpinSunbursts(root)` · `Motion.Sway(img)` ·
`Motion.PulseScale(badge.Pulse)` · `Motion.PulseStroke(slot.Lisere.Selection)` · `Motion.SelectTab(tabs, active)` ·
`Motion.Float(btn, "Bought!", UI.Colors.FloatSuccess)` · `Motion.Shake(btn)` · `Motion.ShowBanner(banner)` ·
`Motion.Abbreviate(1234) → "$1.2K"` · `Motion.Duration(299) → "04:59"`.
