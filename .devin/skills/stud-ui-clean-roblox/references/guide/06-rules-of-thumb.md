# Rules of thumb (with the reason)

- **Offsets, not scale** — the bevels are 1–4 px; scale sizes round them away. One WindowScale per root handles devices.
- **Build through the kit** — a hand-made flat button misses 9 of the 10 layers that make it read as 3D.
- **Tint every outline** — `#26020A` on red, `#022826` on blue, `#1A2402` on green… Pure black makes it look generic.
- **Extrude labels** — the 2 px dark copy under white text is what gives the "toy" depth; `UI.ShadowText` does it.
- **Never opaque windows** — black @0.5 + blur keeps the game world present; it's a simulator, the world is the reward.
- **Let things overflow and tilt** — header icons, tile icons, badges, "OP"/"VALUE!" stickers. Perfect alignment looks corporate.
- **Same component, different size for hierarchy** — the primary action is the bigger blue button, not a new style.
- **Keep the French instance names** (`Fenetre`, `Entete`, `Corps`, `Biseau`, `Face`, `Fond`, `Texte`, `Ombre`, `Icone`…):
  runtime scripts (recolor, tabs, disabled state, menu controllers) find parts by these names.
- **Motion is part of the style** — no menu should appear without the bounce, no button without hover/press, no sunburst static.
- Use exact icon paths from `references/icon-catalog.md`, "1st Outline" variants by default.
