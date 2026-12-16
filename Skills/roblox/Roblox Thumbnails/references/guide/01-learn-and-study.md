# 1. Learn the game

Paths are relative to the skill folder, two levels above this guide.

- Find out what the game is: the core action (what the player does in the first minute), the hook, and who it's for.
  Read the repo, the game's Roblox page, or ask.
- Write down its look in concrete words: the main characters or vehicles, their shapes and colors, materials,
  signature details (for example "boxy bots with googly eyes, rusty orange and diamond-plate steel"), and the setting.
- Get **real in-game captures** to use as references: 3–6 clean screenshots of the main character, the key object or
  vehicle, and the main arena or map, with the UI cropped out. Ask the user for them, or capture them yourself if you
  can run the game. These are the only images you pass to the image model.
- Don't use the game's current thumbnails as references unless the user says they are good. Old thumbnails pass their
  problems on.

# 2. Study the niche

List Roblox's genres and how many library games each has:

```bash
python3 "scripts/find_references.py" --genres
```

Then search the game's subgenre plus two or three words for its hook. Each `--q` is one search, and every word in it
must match a game's genre, subgenre or name as a whole word (singular or plural):

```bash
python3 "scripts/find_references.py" --genre "Physics Sim" --q "destruction" --q "car" \
  --top 24 --bottom 12 --out thumbnail-references
```

- `--top` keeps the most-played games' current first thumbnail, best first. `--bottom` adds the least-played games of
  the same searches, for contrast. Use `--kind icon` for icons.
- It writes `top/sheet.jpg` and `bottom/sheet.jpg` (contact sheets), the single PNGs, and `references.md` (each game
  with its players, visits and like ratio).
- If a search finds fewer than about 10 games, broaden it with the subgenre, a parent genre or a more common word.

Look at the top and bottom sheets and count what differs between them:

- a posed 3D render vs a raw gameplay screenshot
- how many main subjects there are, and whether there is one clear focal point
- the camera: first person, a low hero angle, a close-up, or a wide shot
- text: none, a word or two, or a headline. Note whether any of them write the genre word.
- faces and expressions; a villain, monster or boss
- background (plain or busy), brightness and color
- what the main subject is: the character, the vehicle, the payoff moment, or a reward

Give the user a short summary with counts, for example "9 of the top 12 have no text; 7 show one character mid-action
from a low angle". Compare it with the general findings in `reference/what-works.md`. Where the niche disagrees with
the general findings, follow the niche.

The images are other creators' work. Use them to learn patterns only. Never pass them to the image model, and never
copy their characters, logos or compositions.
