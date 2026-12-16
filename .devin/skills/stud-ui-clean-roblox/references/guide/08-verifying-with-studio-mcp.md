# Verifying with the Roblox Studio MCP

If the Roblox Studio MCP is connected: build with `execute_luau` (Edit), make the window visible temporarily (store and
restore the original `Visible`), `screen_capture`, compare with the reference screenshot, fix, then clean up any temporary
instances. For motion, `start_stop_play`, run a client check (blur 18, FOV +8, other GUIs hidden then restored), read
`get_console_output`, stop Play. Never leave test instances or changed properties in the user's place.
