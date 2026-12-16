# 7. Verify in Studio

VERIFY.md, in order: no empty images; fit ratios; `PropertySweep.atSizes` at 1920x1080 / 1366x768 / 844x390;
the edit-mode harness (clone the gui, require the clone's UI, drive, `UI.destroy()`, `Archivable=false`);
playtest only when needed (check nobody else's playtest is running): a magenta capture is not a broken UI;
real clicks at AbsolutePosition + size/2 **+58 px**; phone device profile; rapid-click test; lists update in
place. `luau-analyze --mode=nonstrict` every client file; `check_copies.py` so Studio copies match disk.
