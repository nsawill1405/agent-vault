---
title: OpenAL
type: memory
tags:
  - memory
  - audio
  - openal
---

# OpenAL

- Use `ALContext.GetApi(true)` and `AL.GetApi(true)` with Silk.NET.OpenAL on macOS. The default `GetApi()` can load `/System/Library/Frameworks/OpenAL.framework` instead of the bundled OpenAL Soft native library.
- Force silent OpenAL Soft output by setting `ALSOFT_DRIVERS=null` in the native C environment before Silk loads the library, then open the explicit `No Output` device. Managed `Environment.SetEnvironmentVariable` does not reach native `getenv` on macOS, so P/Invoke `setenv` or `_putenv`; opening `No Output` fails closed instead of falling back to speakers. The null backend advances sources in real time without using audio hardware.

## Related

- [[Memory Index]]
