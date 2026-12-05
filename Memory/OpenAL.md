---
title: OpenAL
type: memory
tags:
  - memory
  - audio
  - openal
---

# OpenAL

- Do not rely on Silk.NET.OpenAL's library-name search for OpenAL Soft, even with `GetApi(true)`. On macOS the default search can load `/System/Library/Frameworks/OpenAL.framework`, and on Linux Silk 2.23 can miss an existing bundled `runtimes/linux-x64/native/libopenal.so`; resolve the packaged RID path and load that absolute path instead.
- Force silent OpenAL Soft output by setting `ALSOFT_DRIVERS=null` in the native C environment before Silk loads the library, then open the explicit `No Output` device. Managed `Environment.SetEnvironmentVariable` does not reliably reach native `getenv`, so P/Invoke `setenv` or `_putenv` (`libc.so.6` rather than `libc` on glibc Linux); opening `No Output` fails closed instead of falling back to speakers. The null backend advances sources in real time without using audio hardware.
- Two OpenAL Soft devices used from different threads in one process break each other (`IllegalCommand` on buffer creation), because `alcMakeContextCurrent` switches a context shared by the process. Run every native AL call under one process-wide lock and make the device's own context current first. A non-parallel test collection only hides the race.

## Related

- [[Memory Index]]
