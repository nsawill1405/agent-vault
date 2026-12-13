---
title: Unity native plugins
type: memory
tags:
  - memory
  - unity
  - audio
  - plugins
---

# Unity native plugins

- Native plugins only register for `DllImport` resolution when the editor starts. After dropping a new plugin into `Assets/Plugins` and refreshing, restarting the editor is the reliable fix for `DllNotFoundException` that ignores correct importer settings; hard reimports do not help.
- macOS plugins need the `.bundle` layout (`name.bundle/Contents/MacOS/lib<name>.dylib` + minimal Info.plist) with a `folderAsset: yes` `PluginImporter` meta in serializedVersion 2 format; copy the platform data shape from Steamworks.NET's `steam_api.bundle.meta`. Bare dylibs in `Assets/Plugins` never resolve in the editor even with correct-looking importer settings. The `DllImport` name must match the bundle folder name minus `.bundle`.
- Unity has no output-device selection API at any version (checked the managed bindings source): the only route is switching the system default device through CoreAudio on macOS (`kAudioHardwarePropertyDefaultOutputDevice`) or the undocumented-but-stable `IPolicyConfig` COM interface (`SetDefaultEndpoint`, vtable slot 13, what SoundSwitch/EarTrumpet use) on Windows. Unity audio follows OS default-device changes live, so the switch is audible immediately. Restore the previous device on quit or the user's whole system stays rerouted.
- Cross-compiling Windows dlls from a mac: rust `x86_64-pc-windows-gnullvm` links with rust-lld and needs no MSVC, but the target ships without mingw runtime/import libraries - stage `dllcrt2.o` and the small `lib*.a` set from llvm-mingw next to the crate and point `.cargo/config.toml` at them with relative paths. The `windows` crate covers WASAPI enumeration; `IPolicyConfig` needs a hand-declared vtable.
- Steam voice capture always uses steam's own input device. A game-side mic dropdown can only force `Microphone.Start(deviceName)` capture instead, which means giving up steam's voice compression for players who pick a device.

## Related

- [[Unity editor and scripting]]
- [[Memory Index]]
