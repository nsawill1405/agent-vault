# The API

`find_references.py` uses the free Intelfy API: no key and no sign-in, 30 requests a minute per address. You can
also call it directly:

- `https://intelfy.co/api/public/roblox/thumbnails?q=tycoon` searches it. Options: `kind=icon`, `genre=Tycoon`,
  `first=0` (the whole gallery), `order=asc` and `limit=100`.
- `https://intelfy.co/api/public/roblox/genres` lists the genres.
- `https://intelfy.co/api/public` shows what the library holds and when players were last read.

The library holds Roblox's top games: those on a top list, with 1M+ visits, or with 1,000+ players online at once.
"Players" is the most players online seen while an image was live, read weekly, so treat it as a ballpark. Full
documentation: https://github.com/Intelfy-Co/virality-skills/blob/main/API.md
