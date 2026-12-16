### 8. Deliver

Review takes are gdigrab (silent). For the FINISHED videos with sound, record with OBS (only
with the user's permission for OBS): a "Cutscenes" scene holding a window capture of the
Studio window (title match, priority 2, cursor off) plus an Application Audio Capture of the same
window, desktop audio muted, so another Studio's playtest or the PC's own sounds never reach the
track; set `workspace:SetAttribute("CutsceneCapture", true)` (hides SKIP), record every cutscene
in one take by switching the Autoplay folder between playtests, find each t=0 from its black
fade, and cut each one out with ffmpeg (crop away the Roblox menu-icon strip Studio cannot hide,
cinema bars on 1080p60, loudnorm -14 LUFS / -1 dBTP). Put OBS back afterwards (original scene,
desktop audio on). Send the videos and the storyboard-vs-ours sheet: each approved panel from
step 0b next to the same moment in the build. Tell the user to save the place; never publish.
