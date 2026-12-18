# Zen Auto Close

![Zen Auto Close: idle tabs close on their own, pinned tabs stay](store/screenshots/1-clean-every-morning.png)

A small Firefox extension that tidies your tabs the way Arc does: tabs you have not looked at for a while are closed, and pinned tabs are unloaded from memory instead. It is built for the [Zen](https://zen-browser.app) browser and works in Firefox 140 or later.

## What it does

- **Ordinary (unpinned) tabs** that have not been accessed for the chosen delay are closed.
- **Pinned tabs** are never closed, only discarded (unloaded). In Zen, Essentials and folder tabs are pinned tabs, so they are covered by this rule.
- **Never touched:** the active tab, tabs playing audio, and tabs sharing the camera, microphone or screen.
- **Delay:** 12 hours (default), 24 hours, 7 days or 30 days, chosen in the popup. A change applies from the next sweep, no reload needed.
- **When it runs:** on browser startup, when a window gets focus, when you switch tab (debounced by 1.5 s) and once an hour.
- **Starts paused:** nothing happens until you click **Activate** in the popup. Pause it again the same way.

The popup holds the two controls (activate or pause, and the delay) and a short reminder of these rules.

## Known limitation: Zen workspaces

Zen only exposes the tabs of the currently displayed workspace ("space") to extensions. Each space is therefore cleaned when you are in it, not all at once. This cannot be worked around from an extension.

## Languages

English and French, following the browser language.

## Install

From a file: build the zip (see below), then in Firefox/Zen open `about:addons`, click the gear icon, **Install Add-on From File…**, and pick the zip. Release builds are signed by Mozilla; an unsigned zip only installs in Firefox Developer Edition, Nightly or ESR with `xpinstall.signatures.required` set to `false`.

For development: open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on…** and select `manifest.json`. The add-on is removed when the browser closes.

## Build the zip

```sh
./build.sh
```

This reads the version from `manifest.json` and writes `dist/zen-auto-close-<version>.zip` containing only what the extension needs (manifest, scripts, popup, `_locales/`, `icons/`, `LICENSE`). There is no build step otherwise: the source is plain JavaScript, with no dependencies and no bundler.

## Privacy

Zen Auto Close reads the state of your tabs locally (pinned, last used, playing sound) to decide what to close or unload. It never reads their addresses or titles. It sends nothing anywhere, makes no network request and collects no data. Its only stored settings (`armed` and `inactivityHours`) stay in the browser's local extension storage. Permissions: `alarms` (hourly sweep) and `storage` (the two settings). It does not ask for the `tabs` permission, so it cannot see page addresses or titles.

## License

MIT, see [LICENSE](LICENSE).
