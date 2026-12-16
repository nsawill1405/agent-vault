# 6. Import into Roblox (after approval)

Full detail: PIPELINE.md. From `ui/` with the server running:
```bash
# first import only: the Luau runtime + builder (then replace "<Gui>" in ../roblox/ui/client/UI.luau with rbx.json "gui")
mkdir -p ../roblox/ui/client && cp -n $SK/templates/luau/*.luau ../roblox/ui/ && cp -n $SK/templates/luau/client/*.luau ../roblox/ui/client/
rm -f ../roblox/ui/LoadingScreen.client.luau ../roblox/ui/CrateRoll.luau   # these live in ReplicatedFirst / ReplicatedStorage
node $SK/scripts/export.mjs              # layout JSON + 2x transparent PNG per raster piece -> rbx/out/
python3 $SK/scripts/gen.py               # Data_<Screen>.luau, Data_Templates, Data_Manifest -> luau_out; art -> rbx/out/upload
python3 $SK/scripts/mock.py && node $SK/scripts/mockshot.mjs   # offline Roblox-semantics render: mean diff 1-3 per screen
python3 $SK/scripts/ledger.py 20         # next URLs to upload; upload with mcp__Roblox_Studio__upload_image(+studio_id),
                                         # then: echo '<result json>' | python3 $SK/scripts/ledger.py 20 ; repeat until 0 left
python3 $SK/scripts/assets.py            # AssetIds.luau
python3 $SK/scripts/bundle.py            # rbx/out/<Gui>Build.rbxmx
```
Upload rules: <= 20 per batch, open the GROUP's place when the game is group-owned, never
re-upload what the ledger has, probe foreign ids. Then in Studio via `robloxstudio`:
destroy the old `ServerStorage.<Gui>Build` -> `import_rbxm` the .rbxmx into ServerStorage ->
`require(game.ServerStorage.<Gui>Build.Builder).build()` -> enable the gui, `Builder.fit()` twice, disable.
**Never `set_script_source`** (mangles `\n`); always .rbxmx + import_rbxm.
Wire game code (the Controller boots UI + UIKit; demo numbers only with the gui attribute `PreviewMode`):
`client/UI.luau` (open/close/back, juicy buttons with `Button`/`Opens` attributes, Escape,
scrim, popups queue, count-ups) + `UIKit.luau` (template contract: clone, `set` with Shadow twins, icons, bars,
plural/article, worldLabel) + `NumberFormat.luau`. Game code clones templates; it never builds a look with
Instance.new. Log every runtime change to imported screens (PIPELINE.md section 8).
