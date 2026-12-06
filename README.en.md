<img src="icons/logo.png" alt="" width="96" height="96" />

# Spoiler Guard for YouTube

[日本語](README.md) | English

A Chrome extension that hides video durations and comments on YouTube.
It keeps the remaining time, the seek bar, and the comments from spoiling how a video unfolds or ends.
You can turn hiding durations and hiding comments on or off separately from the toolbar icon.

In the Chrome Web Store, the extension is listed under its Japanese name, "ネタバレガード for YouTube" ("netabare" means "spoiler" in Japanese).

## What it hides

- Thumbnails
  - The duration in the bottom-right corner (e.g. `12:34`)
  - The progress bar on videos you have partly watched
  - The remaining time shown in the hover preview
- Player
  - The current time and total duration (e.g. `1:23 / 12:34`)
  - The seek bar and its hover preview
  - The Shorts seek bar
  - The durations of the "up next" videos shown after a video ends
- Comments
  - The comment section on regular videos
  - The comment button and comment panel on Shorts

It works on both the desktop site (www.youtube.com) and the mobile site (m.youtube.com).

## Installation

### From the Chrome Web Store

Coming soon. A link will be added here once it is published.

### From source (for development)

1. Open `chrome://extensions` in Chrome
2. Turn on "Developer mode" in the top-right corner
3. Click "Load unpacked" and select this repository's folder

After changing `hide.css` or other files, reload the extension on the extensions page, then reload your YouTube tabs.

## Usage

Click the toolbar icon to open the popup. It has two switches:

- 再生時間を隠す (Hide durations)
- コメントを隠す (Hide comments)

Changes apply immediately to open YouTube tabs and are saved with Chrome sync. Both are on by default.

The popup is currently available in Japanese only.

## Publishing to the Chrome Web Store

### First release

1. Register as a developer on the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole) (one-time USD 5 fee)
2. Build the ZIP to upload

   ```sh
   ./scripts/package.sh
   ```

   This creates `dist/youtube-hide-duration-<version>.zip`.
3. In the dashboard, create a new item and upload the ZIP
4. Fill in the description, category, permission justifications, and data usage disclosures by following [store/listing.md](store/listing.md) (written in Japanese)
5. Upload the images
   - Store icon: `icons/icon128.png`
   - Screenshot: `store/screenshot-1.png`
   - Small promo tile: `store/promo-small.png`
6. Set the privacy policy URL to `https://github.com/hatsu38/youtube-hide-duration/blob/main/PRIVACY.md` and submit for review

### Updates

1. Bump `version` in `manifest.json` (the store rejects a package with the same version)
2. Rebuild the ZIP with `./scripts/package.sh`
3. Upload the new ZIP under "Package" in the dashboard and submit for review

To regenerate the store images, run `./store/build.sh` (requires Google Chrome and ImageMagick).

## Project structure

| File | Purpose |
| --- | --- |
| `hide.css` | Selectors for the hidden elements. Toggled by classes on `<html>` |
| `content.js` | Reads the settings and adds or removes `yhd-hide-duration` / `yhd-hide-comments` on `<html>` |
| `settings.js` | Default settings and the setting-to-class mapping (shared by content.js and popup.js) |
| `popup.html` / `popup.js` | The toggle popup (also used as the options page) |
| `icons/build.sh` | Generates the logo and icons in each size (requires ImageMagick) |
| `scripts/package.sh` | Builds the ZIP for the store into `dist/` |
| `store/` | Store listing text (`listing.md`), plus the HTML sources and build script for the store images |
| `PRIVACY.md` | Privacy policy |

## Notes

- Because the seek bar is hidden, you cannot seek by clicking. Keyboard shortcuts still work: `←` / `→` (5 seconds) and `J` / `L` (10 seconds).
- YouTube changes its DOM often, so some durations may slip through. If that happens, add a selector to `hide.css`.
- Chapter timestamps in the description, total playlist durations, and live chat are not hidden.
