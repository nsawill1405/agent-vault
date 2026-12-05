---
title: OpenAL
type: memory
tags:
  - memory
  - audio
  - openal
---

# OpenAL

- Force silent OpenAL Soft output by setting `ALSOFT_DRIVERS=null` before Silk.NET loads the native library, then open the default device. The null backend advances sources in real time without using audio hardware, which makes it safe for tests on a machine someone is using and for CI without a sound device.

## Related

- [[Memory Index]]
