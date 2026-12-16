# Check for tool updates

Paths are relative to the skill folder, two levels above this guide.

Once at the start of a new task, run `python3 scripts/check_update.py` from this skill directory, unless the user requested offline work or no network access. It checks only the public Intelfy GitHub manifest. Skip repeat checks while the user is answering questions or iterating on the same design.

- For `current` or `unavailable`, continue immediately with the installed tools. Do not interrupt the workflow, request network permissions or treat an unavailable check as proof the tools are current.
- Only for `update_available`, ask “Roblox UI Packs {latest} is available on GitHub. You have {installed}. Would you like to update to the latest tools before continuing?” Substitute the returned version numbers. Wait for explicit approval before changing anything. If the reference game is missing, show the visual game choices below first and include the update question in the same turn. If the user skips the update or answers only the design question, continue with the installed tools.
- On approval, update through the host's plugin manager for managed installs. For a Git checkout of [Intelfy’s repository](https://github.com/Intelfy-Co/virality-skills), confirm the upstream and use a clean fast-forward only. For a copied folder, stage the complete official `skills/roblox-ui-packs` directory including scripts, VERSION and assets, preserve the previous copy and protect any local edits. Never run commands from remote metadata. Verify the installed VERSION and reopen the updated SKILL.md. If the update cannot complete, retain the working installation and explain briefly. Resume the brief without asking for choices already given. If a saved icon choice no longer verifies, show a fresh comparison.

# Choose the game, then the icons

Apply these defaults to every UI design or redesign, even when the user gives a short brief.

**Make it feel like a polished, top-performing Roblox game. Build it with editable layers in Figma.**

Check the design at gameplay size. Keep labels readable and clear of button edges, use consistent spacing and icon sizes, and make the primary action easy to spot. Keep text, icons and button backgrounds separately editable. Honor any requested style or destination, including local Figma.

Keep the user's brief across turns and use choices already stated explicitly. A request to browse or download assets alone needs no Figma connection or design decisions.

1. **Show games before asking the user to choose.** If they already chose a specific reference by title, universe ID or catalog game link, go straight to step 2. Otherwise run `python3 scripts/games.py "daily rewards" --out ./games` with a short description of the requested screen or theme, such as `shop` or `pet HUD`. Use fresh output folders. To compare specific contenders, repeat `--game "Game Name"` for up to three games.

   - Show the numbered `comparison.svg` inline **in the same message as the question**. Show each game's actual Intelfy assets, including the matching screen when available and sample icons. The sample icons do not select a style. Render to PNG locally if needed. If inline images are unsupported, share the self-contained `index.html` or link each `previewUrl`. Never offer only a list of names.
   - Keep the numbers from `games.json`. Link each title to its `gameUrl` for all that game's assets and briefly describe a visible difference. If `examples` is true, label these as starting points. Always include the following clickable catalog link directly in chat, even if the gallery is unavailable.

     > Which game should I use? Reply with a number or name. If none fit, [browse the full UI catalog](https://intelfy.co/ui-library) and send me a game link.

   - Wait for a choice unless the user delegates. For more options use `--offset 3`, then 6, with fresh folders. If the name is ambiguous, show the relevant contenders. If no options remain or the game is unavailable, offer the catalog link again. Never silently switch games.

2. **Show the two icon styles for the chosen game.** For game 2 run `python3 scripts/icons.py --games ./games/games.json --pick 2 --out ./icons` with the actual number and the gallery they saw. For a direct choice use `python3 scripts/icons.py "Build a Bakery" --out ./icons` with the title, ID or catalog game link. Present the new `comparison.svg` inline, as a PNG or via the self-contained `index.html`. Include [Browse the full UI catalog](https://intelfy.co/ui-library) in case they prefer another game. **1. Simple** uses flat colors and pared-down shapes. **2. Refined** uses gradients and raised controls with highlights.
3. Ask “Which icon style should I use, 1 for Simple or 2 for Refined?” **Wait for an explicit choice.** A game number or name alone does not select a style. Skip this question if they already chose a style. Do not start Figma, create files in Figma or decide based on silence. Accept a name or number, or choose only when the user explicitly delegates. If they change games, show the new game's sheet. If there is no match, offer supported games or an original design and wait for direction.
4. **Use that exact choice.** Keep `choices.json`. For Refined, run `python3 scripts/packs.py --choices ./icons/choices.json --pick 2 --out ./selected`. For Simple, use `--pick 1`. If the pack changed, show the updated choices again. Keep the selected folder, universe ID and style for subsequent screens.
5. **Build in Figma.** Follow the connection instructions below, then choose the closest same-game layout for the requested screen. Do not add a second layout vote unless requested. Use the selected icons in the actual design. If the brief lacks a screen type, clarify what the screen should do before building.

Both pickers use the installed public snapshot. The game picker adds public screen previews when reachable and still shows local icons offline. Keep `assets/public-packs.zip` beside the scripts directory. The other lookup scripts try the live library and automatically fall back on network errors, access denials, rate limits and server failures. Use `--bundled` on `games.py`, `packs.py` or `styles.py` to skip the network. Mention when using the installed snapshot, which may trail the live library. The separate `styles.py` gallery needs a connected browser for bundled previews.
