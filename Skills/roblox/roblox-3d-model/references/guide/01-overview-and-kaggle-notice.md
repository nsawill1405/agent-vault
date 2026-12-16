# Roblox 3D models, headless

> **Local settings (optional).** If a `LOCAL.md` exists in this skill folder, read it first: it
> records your Blender executable (`BLENDER`), the `KILN_HOME` folder for the optional Kiln route,
> your work folder for `--outdir`, your Studio MCP server name, and whether the credential
> environment variables below are set. If it does not exist, skip it and use the defaults
> documented in this skill: set `BLENDER` to your Blender 4.x executable (or use `blender` on
> PATH; `batch.py` also searches the standard install folders); `batch.py --outdir` takes any
> work folder outside the skill; credentials are read from environment variables only
> (`HF_TOKEN`, `CF_ACCOUNT_ID`, `CF_API_TOKEN`, `ROBLOX_API_KEY`, `ROBLOX_USER_ID` or
> `ROBLOX_GROUP_ID`, optional `POLLINATIONS_TOKEN`), and `KILN_HOME` is needed only for Kiln.
> Never write a key or token value into any file. `LOCAL.md` is yours and is never shared.

> **KAGGLE IS OFF. Do not use it (2026-10-19).** Kaggle's Terms of Use allow only
> "internal, personal, non-commercial use", and its Acceptable Use Policy
> (kaggle.com/aup) bans using its resources for "server farming" or "activity
> unrelated to ML data science". Running this skill's batch stage on Kaggle got
> the author's account banned for "resource abuse". The Kaggle scripts now stop
> with this message instead of running. Do not route around that, and never make
> a second Kaggle account: the Terms ban that outright.
>
> Until a checked replacement is wired in: hard-surface props go through Kiln
> (`references/kiln-route.md`, runs locally, no GPU). Organic meshes come one at
> a time from the Hugging Face Space (`scripts/image_to_3d.py`). Read Hugging
> Face's terms for your use before relying on it: they have not been checked for
> this. With a 16GB NVIDIA GPU you could run Hi3DGen yourself, but this skill
> does not ship a script for that yet.
>
> Before any free third-party compute platform runs this pipeline, read that
> platform's own terms and acceptable-use text and quote the line that allows it;
> if it cannot be read, tell the user compliance is UNKNOWN, never "you're fine". The
> model licence, the quota and the platform's rules are three separate answers: the
> Kaggle ban came after only the first two were checked.

Text prompt in, a game-ready MeshPart in Studio out. Six stages, one gate.

```
prompt -> 2D concept image -> [VERIFY] -> Hi3DGen (600k faces) -> Blender (decimate, UV, bake) -> Open Cloud upload -> Studio wire
```

The pipeline is your own toolchain, not Roblox's `generate_mesh`. Cube 3D is the
Tier 1 fallback if a stage fails on the day, nothing more.

**Read the shape-class fork below before starting.** This pipeline is the wrong
tool for hard-surface props and the cost of finding that out at stage 4 is real.
