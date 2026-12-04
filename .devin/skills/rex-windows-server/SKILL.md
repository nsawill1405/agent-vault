---
name: rex-windows-server
description: "Use when installing, configuring, or debugging Superlogical Rex Server on Windows. Covers sign-in persistence, Tailscale access, and the account-password limit of boot services."
triggers:
  - user
  - model
allowed-tools:
  - read
  - grep
  - glob
  - exec
---
# Rex Windows server

Use this when William asks to turn a Windows machine into a Rex server.

## Set up the server

1. Check what is already present:

```powershell
rex version
rex server status
```

2. If Rex is missing, install it with the official Windows instructions. Do not assume `rex.exe` starts a server by itself.
3. Decide how long it should run.

- `rex server install` makes a Windows Service that starts at boot. It needs administrator rights and asks for the Windows account password. A PIN or Windows Hello sign-in is not enough.
- `rex server install --user` starts Rex at sign-in without administrator rights or the account password. It does not run while the machine is at the sign-in screen.

4. For the common no-password case, install the sign-in server with Tailscale:

```powershell
rex server install --user -- --tailscale --tailscale-hostname rex-<machine-name>
```

Server flags go after `--`. Pick a unique lowercase hostname.

5. If Rex was already running, changed flags do not apply to the running process. Update the startup entry, stop Rex, then run the same install command again:

```powershell
rex server install --user -- --tailscale --tailscale-hostname rex-<machine-name>
rex server stop
rex server install --user -- --tailscale --tailscale-hostname rex-<machine-name>
```

6. Read the Tailscale state:

```powershell
rex server status
rex server status --json
```

If it says `needs_login`, open `auth_url` from the JSON output and have William sign in. Wait until status says `running` and the `https` state is `available`.

7. Verify the local server and get the remote address:

```powershell
rex server status
rex server tailscale pair --json
rex ls
```

Use `rex server tailscale pair` to show a QR code for Rex on iPhone or iPad. On a Mac, add the printed `https://<host>.<tailnet>.ts.net` address as a remote host. The client device must be on the same tailnet.

## Traps

- The default Windows listener is a named pipe owned by one Windows account. It is not network access.
- Built-in Tailscale makes Rex its own Tailscale device. It does not install the normal Tailscale client or give Windows MagicDNS, so the server machine itself may fail to resolve its own `*.ts.net` name. Verify remote access from another tailnet device instead.
- Changing `--tailscale` or other server flags in the startup entry does not restart Rex. Stop and start the server before testing them.
- Do not use `--allow-anonymous` on a plain HTTP listener unless the network already controls access. Every caller gets full control of that Rex server.
- Sleep makes the server unreachable. Check sleep with `powercfg /q SCHEME_CURRENT SUB_SLEEP STANDBYIDLE`. A current setting of `0x00000000` means never sleep. Test lid close separately because Windows can hide that power setting on some laptops.
- If boot-time persistence matters, recover or reset the Windows account password first, then run `rex server install` from an administrator terminal. Until then, use sign-in persistence and keep the machine signed in.

## Related

- [[Compound Memory]]
