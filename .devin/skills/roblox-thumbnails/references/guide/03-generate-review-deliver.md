# 5. Generate and review

```bash
python3 "scripts/generate_images.py" briefs.json --out generated
```

- It uses Nano Banana Pro (`gemini-3-pro-image`), falls back to the other Nano Banana models if the key doesn't have
  it, and retries rate limits by itself. Run one generation process at a time: parallel runs get throttled.
- Open every image at full size, then `generated/sheet.jpg`. Reject any image with:
  - characters that are off-model (wrong shapes or colors compared with the references)
  - extra or garbled hands or limbs
  - duplicated objects
  - stray letters or text
  - a busy background
  - a main subject that is too small
  - anything that looks like another game
- Fix the brief, not only the seed: say what went wrong and what to draw instead. Then rerun just that image with
  `--only t3`. Drop an idea after two failed rewrites.
- Shrink each keeper to about 300 px wide and check that it still reads.

# 6. Deliver

- Show the user the contact sheet. For each image, give one line on the idea and which niche pattern it follows.
- Upload-ready files go in `generated/upload/`: thumbnails as 1920x1080 JPG and icons as 512x512 PNG. Without
  Pillow, the PNGs in `generated/` are the full-size originals.
- Uploading, ordering and removing images on Roblox is the user's call. Don't publish, upload or delete anything
  without their OK. Suggestions to offer:
  - Put the strongest image first.
  - Run the best five in the Home Page thumbnail test (in Creator Hub, under the place's Home Page thumbnails) so
    Roblox's own impressions pick the winner.
  - Check the thumbnail report after a few days.
