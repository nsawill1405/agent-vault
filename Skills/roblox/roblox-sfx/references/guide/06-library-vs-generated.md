## Why library selection and not generated audio

A build plan might treat "generated audio, falling back to the library" as the
default. The measured result is that **the library is not a fallback, it is the
correct answer**: selecting from the library needs no quota, no ID verification,
no moderation wait and no upload, and an agent searching and selecting from the
Creator Store needs no human to step in.

Generated audio would burn a create-only quota to produce something no one in the
loop can hear. That trade is not worth making by default, and this skill is the argument.

**When the user asks for sounds made for the game, make them.** That request overrides
the Creator Store default for that game. The route: synthesise in a project script, pack all sounds into a few audio sheets
with silence between them (the monthly upload limit), play each by `TimePosition` plus a
stop timer from an offsets file, and re-upload the sheet and regenerate offsets to add one.
Check shape by spectrogram and timing with `PlaybackLoudness` through a silent SoundGroup
in Play, and always hand the user the WAV files and a track list to judge by ear.
