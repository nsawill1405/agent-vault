---
name: video-highlight-reel
description: "Use when turning raw gameplay recordings into an edited TikTok, Shorts, Reels, or Twitter video. Covers inspection, clip selection, vertical export, audio, and verification with ffmpeg."
triggers:
  - user
  - model
allowed-tools:
  - read
  - grep
  - glob
  - exec
---
# Video Highlight Reel

Use this when William asks for an edited gameplay video from raw recordings. Work locally with `ffmpeg` and `ffprobe`. Do not add captions, text overlays, music, or transitions unless he asks.

## Inspect the footage

1. Probe every video first. Note duration, resolution, frame rate, rotation, and whether it has audio.

```bash
ffprobe -v error -print_format json -show_format -show_streams input.mov
```

2. Make contact sheets before choosing clips. One frame every 10 to 20 seconds is enough for a first pass.

```bash
ffmpeg -i input.mov -vf "fps=1/15,scale=384:-2,tile=5x5" -frames:v 4 contact_%02d.jpg
```

3. Use scene-change scores to find movement, attacks, deaths, and transitions. Treat the scores as leads, not truth. Menus, desktop captures, and loading screens often score high too.

```bash
ffmpeg -i input.mov -vf "scale=192:-2,select='gt(scene,0)',metadata=print:file=scene.txt" -f null -
```

4. Make one-second filmstrips around candidate timestamps and read them visually. Drop clips with Discord, desktop UI, debug menus, or long static noise unless that noise is part of the game.

```bash
ffmpeg -ss START -i input.mov -t 12 -vf "fps=1,scale=480:-2,tile=4x3" -frames:v 1 preview.jpg
```

## Cut the reel

1. Aim for 30 to 45 seconds. Use hard cuts. Open with a readable character or place, then alternate preparation, exploration, special vision modes, creature encounters, damage, and extraction.
2. Keep clips short. Two to five seconds is usually enough. Let the final escape or result screen run longer when it gives the reel an ending.
3. For landscape gameplay on TikTok, center-crop to 9:16 when the action stays near the center and the source is at least 1080 pixels high. Use this filter:

```bash
crop=w=ih*9/16:h=ih:x=(iw-ih*9/16)/2:y=0,scale=1080:1920:flags=lanczos,fps=60,setsar=1,format=yuv420p
```

4. If the crop removes important HUD or side action, use a blurred 9:16 background with the full 16:9 frame centered instead. Do not use a permanent center crop on low-resolution or side-framed footage.
5. Render each clip to the same size, frame rate, codec, pixel format, and timescale before joining them. This avoids concat seams.

```bash
ffmpeg -ss START -t DURATION -i input.mov -vf "FILTER" -an -c:v libx264 -preset veryfast -crf 16 -video_track_timescale 60 clip.mp4
ffmpeg -f concat -safe 0 -i concat.txt -c copy video_only.mp4
```

## Audio

1. Check whether each recording really has sound. A present AAC stream can still be silent. Decode a short section or measure RMS before trusting it.
2. Prefer real game audio. If the best visual recordings are silent, use an audio bed from another recording of the same session. Keep it continuous so the cuts feel intentional.
3. Normalize speech and game audio for social upload, then fade the ends. Set the output to 48 kHz.

```bash
ffmpeg -i video_only.mp4 -ss AUDIO_START -t DURATION -i audio_source.mkv -map 0:v:0 -map 1:a:0 -c:v libx264 -preset veryfast -crf 20 -pix_fmt yuv420p -af "loudnorm=I=-14:TP=-1.5:LRA=11,afade=t=in:st=0:d=0.35,afade=t=out:st=END:d=0.8" -ar 48000 -c:a aac -b:a 160k -movflags +faststart -shortest output.mp4
```

## Verify

1. Probe the final file. For vertical social output expect 1080x1920, H.264 video, AAC audio at 48 kHz, and `+faststart`.
2. Read a final contact sheet. Check the first cut, the middle, and the final frame visually.

```bash
ffmpeg -i output.mp4 -vf "fps=0.5,scale=216:384,tile=5x5" -frames:v 1 final_contact.jpg
```

3. Decode the whole file and check for unwanted black sections.

```bash
ffmpeg -v error -i output.mp4 -f null -
ffmpeg -i output.mp4 -vf blackdetect=d=0.5:pix_th=0.06 -an -f null -
```

4. If the game is dark, do not brighten it by default. Horror footage should stay dark enough to keep its mood. Fix exposure only when important action is invisible on a phone screen.
