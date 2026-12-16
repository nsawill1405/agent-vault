## Workflow

### 1. Icons

Every icon in this skill is generated or drawn by the skill itself (no third-party
icon pack is needed). A page builds before any icon exists: an `icon` element with no
matching PNG is skipped in the preview and carries a named placeholder in the emitted tree.

**Generate on Cloudflare, not on a GPU.** Measured on the same prompts:

| | Kaggle / SDXL | Cloudflare / FLUX.1-schnell |
|---|---|---|
| Per icon | 59s | **1.2s** |
| 33-icon set | ~40 min | **~40s** |
| Rejected by the checks | 12 of 38 | **0 of 33** |

The reason is hardware, not prompting. Kaggle hands out a Tesla P100 (sm_60,
2016) or a T4, with no way to choose, and **neither supports bf16** - which every
current model is built around. A 12B FLUX-class model dies with CUDA OOM on that
card even with CPU offload. Cloudflare runs it on their hardware and returns a
PNG.

    python scripts/gen_icons_cf.py --manifest <your icons manifest>.json --out <project>/_cf_raw
    python scripts/icon_cutout.py --in <project>/_cf_raw --out <project>/icons --size 256 --sheet <project>/icons_sheet.png
    python scripts/glyphs.py --out <project>/icons --size 256
    python scripts/upload_icons.py --icons <project>/icons --map <project>/icons.json
    python scripts/gen_icon_bank.py --map <project>/icons.json --out <game>/src/shared/Config/UiIcons.luau

`references/icons.example.json` shows the manifest format (a shared `style`
anchor plus one short subject prompt per icon). Needs `CF_ACCOUNT_ID` and
`CF_API_TOKEN` (Account > Workers AI > Read). The
budget is **10,000 neurons/day**, and the MEASURED cost is **~141 neurons per
1024px 4-step image**, so about **70 images/day**. The published per-tile formula
predicts 57.6 and is 2.4x optimistic - trust the dashboard, not the price list.

Two operational facts: the endpoint takes **only `prompt` and `steps`** (width,
height and seed return HTTP 400, so there is **no seed** and a reroll is a real
reroll), and the safety filter throws false positives - "one metal grain silo
tower" came back NSFW, which needs a **reword, not a retry**.

Then **look at the sheet**. The check that matters is `extra_objects`: image
models pluralise small nouns, and a sheet of seven chickens passes every colour
statistic ever written. A multi-object generation is CROPPED to the best object
plus anything clustered with it, and flagged `SALVAGED` so it gets looked at.

**SYMBOLS ARE DRAWN, NOT GENERATED**, and that held for every model tried.
`glyphs.py` draws close, tick, heart, star, lock, plus, minus and arrow with a
dilation-based uniform outline. Generated attempts returned a scribble for the X,
a down-arrow for the tick and a games controller for the heart. Geometry is not
an image-generation problem, and a drawn set is consistent by construction.
`badges.py` draws round type/element badges and a rock-paper-scissors cycle wheel the
same way.

The icon bank (`gen_icon_bank.py`) exists because `ui_build.py` strips Content-typed
properties from the `.model.json` by default (a live Rojo plugin died on one): every
ImageLabel carries an `IconName` attribute and a client controller applies the id from
the bank. `verify_icon_wiring.py` proves every ImageLabel will actually get a picture.

Kaggle is OFF for everything, icons and meshes alike (see the notice at the top):
its terms ban this use. Use the Cloudflare route above.
