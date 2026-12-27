---
title: Roblox market research
type: memory
tags:
  - memory
  - roblox
  - market
---

# Roblox market research

Pulling live Roblox chart and player data without a browser, and the traps in it.

- Live charts come from `https://apis.roblox.com/explore-api/v1/get-sorts?sessionId=<uuid>&device=computer&country=all`, paged with `sortsPageToken`. Some big games are missing from every chart (Horror Stories had 75,000 players and no chart row), so run searches as well.
- Search is `https://apis.roblox.com/search-api/omni-search?searchQuery=<query>&pageToken=&sessionId=<uuid>&pageType=all`. `https://games.roblox.com/v1/games?universeIds=<ids>` takes 50 ids and returns players, visits, launch date and description. Wait and retry on 429.
- Game passes and developer products are public: `https://apis.roblox.com/game-passes/v1/universes/<id>/game-passes?passView=Full&pageSize=100` and `https://apis.roblox.com/developer-products/v2/universes/<id>/developerproducts?limit=100`.
- Rolimons game pages (`https://www.rolimons.com/game/<placeId>`) embed player and visit history in `<script id="game_history_json">`. Leave about 6 seconds between pages or they return 429. Games a few weeks old often return 404.
- Badge counts give a finish rate: `https://badges.roblox.com/v1/universes/<id>/badges?limit=100&sortOrder=Asc`, then divide the ending badge by the join badge, as long as both were created on the same date. In December 2026 about 40% of Horror Stories players finished its first story, against 14% for GOOF and Lucy Says and 5% for They remember you.
- Compare formats by average visit length, not only by players online. It is average players times minutes, divided by new visits over the same period.
- Creator Exchange revenue is an estimate, and many unrelated games show exactly 325K. Do not rank games by it.
- Before pitching a hook, search Roblox for that exact hook in several phrasings. A pitch about one extra child on a school bus turned out to have launched a week earlier.
- Horror formats behave differently (measured December 2026). Story games spike and fall between chapters, night-shift anomaly jobs fall fastest (Animal Hospital went from 555,000 to 17,000 average players in five months), and co-op survival and killer games hold players for years.
- Check William's own projects for reusable systems before ranking ideas. Sea Hunter already has an ocean, moving boats players can walk on, creatures, cargo, weather and shops.

## Related

- [[Roblox]]
- [[Projects and Interests]]
- [[Roblox gameplay and AI]]
