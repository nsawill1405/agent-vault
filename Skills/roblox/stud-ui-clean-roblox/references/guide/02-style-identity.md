# What makes the style (keep these, they are the identity)

1. **3D stud buttons**: dark outline (ImageButton background) → darker *Biseau* lip at the bottom (the thickness) →
   *Face* CanvasGroup with a bright vertical gradient, two diagonal hard-edged glass streaks (one light, one dark),
   a tiled stud texture fading in toward the bottom-right, a double 1 px inner bevel and a 2 px bottom glow. No corners.
2. **Heavy outlined text**: only Montserrat Heavy (windows) and GothamSSm Heavy (HUD) (+ Montserrat Bold for
   descriptions). Every label has a Contextual stroke 2–4 px in a *dark tint of its background* (never plain black),
   and important labels are **extruded**: a dark copy 2 px below the white text.
3. **Dark glass windows**: colored stud header (or the pink shop header texture) with a 96 px icon overflowing the
   top-left corner rotated −10°, 50 px title, red chunky X; body = black at 50 % transparency with a thin white
   second frame; the world stays visible behind, blurred (18) with FOV +8.
4. **Sticker icons** from the bundled CheckUIIcons library, "… 1st Outline" variants, tilted −8°/−10°/−12°, overflowing.
5. **Dark item slots** with a spinning sunburst behind the icon, 3 px black border + light inner line, lime selection.
6. **Strict color semantics**: green = in-game money / confirm, purple = Robux / skip, red = shop / locked / destroy,
   blue = primary navigation, yellow/orange = premium / claim-all / restock, gray = done. Rarities Common → Cosmic.
7. **Pixel geometry + one UIScale**: everything in offset px for a 1050×620 screen, each root scaled by a `WindowScale`
   UIScale = clamp(min(vx/1050, vy/620), 0.52, 1.18). This keeps 1 px bevels and 4 px lips crisp on every device.
8. **Springy motion**: press 0.92 in 0.05 s, Back-Out release, bouncy open (0.86 → 1, 0.32 s), fast close (0.16 s),
   sunbursts always spinning, badges pulsing, a sound on every interaction.
