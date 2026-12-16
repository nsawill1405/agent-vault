# 3. Ask how to make the images

Ask the user which of these they want (use your question tool if you have one):

1. **A Gemini API key with Nano Banana Pro (recommended).** It stays close to a game's own look when given in-game
   captures, and the scripts here call it directly. Keys come from https://aistudio.google.com/apikey, and Google
   bills per image. A Vertex AI key works too.
2. **Another image tool they already use** (an image skill, MCP server or app). You write the briefs and run that tool
   with the same references and rules.
3. **Only the briefs.** You write the prompts, and they generate the images themselves.

For a Gemini key, ask the user to set it in their own terminal or shell profile (`export GEMINI_API_KEY=...`) instead
of pasting it into the chat. If they paste it anyway, pass it only as an environment variable on the command that
needs it. Never write it to a file, print it, or put it in a URL, and suggest they rotate it afterwards.

# 4. Write the briefs

Write 6–10 thumbnail briefs (a Roblox game page shows up to 10 thumbnails, and its Home Page test runs up to 5), plus
3–4 icon briefs if the user asked for an icon. Give each image **one idea**, and mix ideas like these:

- a hero shot of the main character or vehicle, big in the frame, from a low angle
- the core action at its best moment (the hit, the jump, the crash)
- a first-person view of that action
- the payoff: something breaking apart, a win, a huge number going up
- progression: small to huge, or "LV 1 vs LV 99"
- a threat (boss, monster or villain), where the niche uses them

Rules, unless the niche study clearly says otherwise (the evidence is in `reference/what-works.md`):

- A polished, softly lit 3D render in the game's own look, not a screenshot.
- At most two or three main subjects, with one focal point, big shapes, and a clean background with empty space.
  It must read at about 300 px wide.
- Bright and colorful, without large dark areas.
- No text by default. Never write the genre (TYCOON, SIMULATOR, OBBY). If the niche's top games use text, keep it to
  1–3 words.
- No gore, no Roblox logo, no real brands, and no other game's characters.

Put the briefs in a `briefs.json` next to the reference captures:

```json
{
  "game": "My Roblox game is Scrap Bots: you build a battle bot from blocks, then fight other bots in arenas. The references are captures from the game: chunky, boxy bots of colored blocks (diamond-plate steel, rusty orange, teal panels) on big black wheels, with two big googly eyes on top. The arena is a dark steel floor with yellow and black hazard walls.",
  "images": [
    {"id": "t1", "aspect": "16:9", "refs": ["captures/saw_bot.png"],
     "prompt": "One battle bot, the buzz saw bot from the reference, seen from a low front three-quarter angle so it looks big and heroic, filling most of the frame. Its saw spins with a short arc of orange sparks. Plain dark blue background with a few soft out-of-focus arena lights."},
    {"id": "icon1", "aspect": "1:1", "refs": ["captures/saw_bot.png"],
     "prompt": "The buzz saw bot's face and saw, close up, googly eyes looking at the viewer, on a plain bright orange background."}
  ]
}
```

The script adds the default style rules and "no text" to every prompt. To allow words on one image, set
`"text": true` and spell the exact words out in its prompt. `"aspect": "1:1"` makes an icon. Paths in `refs` are
relative to the briefs file.

Check the full prompts before spending money on them:

```bash
python3 "scripts/generate_images.py" briefs.json --dry-run
```
