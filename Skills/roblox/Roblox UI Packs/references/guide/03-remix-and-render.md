# Remix the design

Use the selected screen as the visual reference. Preserve its typography, outlines, palette and spacing unless the user requested changes. For a shop, use the selected layout and the selected icon sheet for the cart, counters and buttons. Use each pack’s own part names. Keep the other packs for that same universe available when a user wants to add more controls.

Inspect `preview.png` when present for style, `pack.json` for parts and editable label keys, `tokens.json` for colors and type, and `layout.json` for individual node keys and geometry. Standalone vectors are in `art/`. Match the requested destination and adapt its information hierarchy, vocabulary, rewards and affordances. Reuse the specific pieces that fit. Keep source data pristine and edit a working copy for structural changes.

For Figma, compile editable Plugin API code. Here's a new blue equipment button from the reward panel.

```sh
python3 scripts/remix.py ./source-pack --part claim --name Equip \
  --text 'claim.label1=EQUIP!' --color 'button=#70ecff,#44afff,#307dff' --out ./equip.js
```

- Omit `--part` for the full layout. Repeat it for separate parts or choose a named group. Parts retain their relative positions. To reposition a selected part use `--place claim=40,180`. Use a node key from the layout for an individual nested item.
- Repeat `--text key=value` and `--color token=value` as needed. Supply one hex value per gradient stop. Hex substitutions apply across the selection. For an icon swap use `--art today.cash-bundle=secret-egg`. For other changes edit layout fields on the working copy and compile again.

# Render and verify

- **Figma (preferred).** Use the Figma tools and applicable Figma skills. Inspect the requested file or create a new design in Drafts if no destination was given. Pass `--page PAGE_ID` for a specific page. Run the generated code once with `use_figma` to create a new frame. Check for an existing result before retrying. Check the icons against the selected comparison row and compare the screen with any available layout preview, fix clipping, spacing, fonts and artwork, then verify the result and return a link to the editable frame. Preserve existing work.
- **Without cloud Figma.** For offline work or an agreed local draft, use the separate `local_figma` MCP server if available. Call `create_new_file` with `editorType="design"` and `planKey="local"`, then `create_session`, `use_figma` with the generated code, and `get_screenshot` with the returned frame ID and `contentsOnly=true`. The optional `remix.py --local` flag skips cloud size checks. Check the render, retain the local key for edits and share the path as a local draft. Local keys cannot target cloud files. If no renderer is available, deliver the generated Plugin API code and label it unrendered.
- **Other destinations.** Use the same vector assets, type, colors, dimensions and effects in the requested UI system. Keep text and controls editable. The preview is for inspection only.
- Record the source game, universe ID, icon style, pack slugs and versions with the result so it can be reproduced. Credit the designs to Intelfy and describe the game as inspiration.
