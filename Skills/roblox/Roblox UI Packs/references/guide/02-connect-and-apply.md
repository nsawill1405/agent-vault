# Connect Figma after selection

Default to an editable Figma design. Skip this step for code-only requests or an explicit choice to work offline or in another tool.

1. Check for the official Figma editing tool (`use_figma`) and verify sign-in with `whoami` or the client's connection status. Reuse a working connection without prompting. A local renderer or a read-only integration alone cannot edit a cloud design.
2. If Figma is missing, signed out or read-only, **ask the user to connect Figma with editing access before falling back**. Offer the client's Figma connection flow or link to [Figma setup for their client](https://developers.figma.com/docs/figma-mcp-server/remote-server-installation/). Never request passwords, tokens or API keys in chat.

   > Would you like to connect Figma so I can build editable layers and check the finished screen? I recommend it for the best results. I can also continue without Figma.

3. Wait for their choice before rendering. After sign-in, recheck access and resume with the chosen style. If they decline, continue without Figma and skip further prompts for this task. For a rate limit, offer a local draft. For a file permission error, ask for edit access or another destination. Neither requires a fresh sign-in.

# Look up a specific pack or additional parts

1. Run `python3 scripts/packs.py "Steal with Spider Arms"` using the requested game name. Use `python3 scripts/packs.py --list` to see all available games. The lookup searches Intelfy’s public catalog and resolves the Roblox **universe ID**. A numeric argument goes directly to that game's pack index. Use a confirmed ID if a name has multiple matches. Never substitute a different game's pack because its title looks similar.
2. Choose a slug by screen and parts. Download into a fresh work directory with `python3 scripts/packs.py 10776408857 --pack daily-rewards --out ./source-pack`. Pin a listed version such as `--version 2` for a repeatable build. The default is the latest version of the selected slug. The helper checks size, checksum, schema and identity.
3. Exit 3 with `no_pack` means there is no public pack for that universe ID. Offer to design an original interface from the user’s requirements. If a request fails, report the error separately. Never present the packs as official game artwork.

# Apply the selected icons

- **HUDs and controls.** Use `./selected` as the source. Check the keys in `pack.json`. Select `icons`, `buttons` or an individual part. For example, `python3 scripts/remix.py ./selected --part shop-button --out ./store.js` builds the bakery shop button.
- **Other screens.** Check the same game's pack index or use `python3 scripts/styles.py shop --game "Build a Bakery" --out ./layouts` for layout references. Select the closest appropriate panel, adapt it to the brief and bring in artwork from `./selected`. Never substitute the default gameplay sheet for the chosen set. If no suitable panel exists, construct an original editable layout using the chosen icons and the game's design language.
- To replace a vector in the layout, use `--icons-from ./selected --icon NODE=KEY`. NODE must be an ART node key from the panel's layout. KEY must appear in the selected sheet's art list. To add an icon to a single frame, use `--add-icon KEY=X,Y,SIZE` in frame-local pixels. Repeat for different icons. Inspect the result for overlaps. Avoid inserting unrelated artwork merely to fill space. Draw missing controls in the selected style.

For example, this adds the selected cart to the bakery purchase button.

```sh
python3 scripts/packs.py 9469309118 --pack buy-workstation --out ./station
python3 scripts/remix.py ./station --icons-from ./selected --add-icon shop=336,310,44 --out ./buy.js
```
