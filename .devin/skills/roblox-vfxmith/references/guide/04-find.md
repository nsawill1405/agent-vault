# Find pro compositions

> Paths are relative to the skill folder, the directory two levels above this guide. Run the commands from there.

```
python3 -I kit/scripts/compose.py "<description>" [-k 5] [--lines 20] [--size <studs>] [--style <style>]
python3 -I kit/scripts/compose.py --meshes "<role words>" [--style <style>]   # pro meshes for a role
python3 -I kit/scripts/compose.py --show <id>          # one effect's full layer table
python3 -I kit/scripts/compose.py --cut <id> ...       # into Studio's content folder, scripts removed
python3 -I kit/scripts/compose.py --swap <texture id>  # same-role pro textures
```
The first line says which style register it read from the description (grounded, stylized, anime, cute, scifi;
`--style any` = type only). Report per part: the top ids, their style and estimated size, what their primary element, ground layer, dark partner and flash are (read off the
table). The upstream `gallery/` (captured frame sheets of effects) is not bundled, so there are no frames to attach;
report the layer tables instead, and when a top id has a card under `library/cards/<category>/<id>.md` (listed in
`library/index.jsonl`) point to it for the full values. These are references for how artists layer an effect; nothing needs to be loaded.
