# My Home in Chrome (My Bookmark)

**My Home in Chrome** (also known as **My Bookmark**) is a fast, privacy-first **Chrome New Tab replacement** and **visual bookmark manager** built with **Manifest V3, React, TypeScript, and Tailwind CSS**.

It turns your Chrome New Tab into a calm, personal workspace featuring **live weather-reactive atmospheres**, **today's 10-hour weather lineup**, **40+ customizable search engines with drag-and-drop reordering**, **42 Google Workspace & Apps shortcuts**, **folder & tag-based visual bookmarks**, **automatic day/night theme switching**, and **local password lock + JSON database sync**.

[![Manifest V3](https://img.shields.io/badge/Chrome-Manifest%20V3-219EBC?style=flat-square)](https://developer.chrome.com/docs/extensions/mv3/intro/)
[![React](https://img.shields.io/badge/React-18-8ECAE6?style=flat-square)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-023047?style=flat-square)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-FFB703?style=flat-square)](LICENSE)

---

## Key Features

### Live Weather Atmosphere & Hourly Lineup
- **Dynamic Full-Screen Environments:** Automatically adapts the entire New Tab atmosphere to real-time outdoor conditions — realistic **Sun & sunbeams** (Clear Day), **Textured Moon & twinkling stars** (Clear Night), **Volumetric drifting clouds** (Cloudy / Fog), **Multi-layer rain & splash ripples** (Rain), **Lightning & storm clouds** (Thunderstorm), and **Drifting snow** (Snow).
- **10-Hour Today's Forecast Lineup:** Displays today's upcoming 10 hours with dates, weather icons, and temperatures in a clean horizontal strip with smooth edge fade.
- **Automatic Day/Night Theme:** Automatically switches between **Light** (daytime) and **Dark** (nighttime) using your local sunrise, sunset, and clock without manual toggling.
- **Zero-API-Key Weather:** Powered by Open-Meteo and automatic IP geolocation, with custom city search and `°C / °F` toggle.

### Multi-Search Dashboard & Google Apps Launcher
- **40+ Built-In Search Engines:** Switch between Google, Bing, DuckDuckGo, Brave Search, Perplexity AI, Startpage, Qwant, Yandex, and more — or add custom search engines.
- **Drag & Drop Reordering:** Reorder search engines directly inside the Search Engine Picker modal.
- **12-Hour AM/PM Clock & Date:** Clean live clock with `AM/PM` indicator and seconds badge.
- **Google-Style Top-Right Header:** Quick links for Gmail & Images, your signed-in Chrome profile avatar + account card, and a **42-app Google Products launcher** (`Your favourites` + all Google Workspace & consumer tools).

### Visual Bookmark Manager
- **Separate Search & Bookmarks Views:** Switch cleanly from the floating bottom dock or with keyboard shortcuts.
- **Folder Tree, Tags & Icon Grid:** Organize bookmarks into nested folders, filter by tags, search instantly, and import/export Chrome bookmarks or JSON.
- **Local File Database Sync:** Connect a local JSON database file on your PC so your bookmarks, folders, and settings persist across devices.

### Security, Privacy & GitHub Auto-Update
- **Password Lock:** Lock your New Tab and bookmarks behind a local password, with easy **Turn Off** or **Change Password** controls in Settings.
- **Data Delete Lock:** Prevent accidental in-app data resets without your password.
- **GitHub Connected (`Settings → Developer`):** View your GitHub profile and repositories live, check for extension updates, and receive automatic **Update Available** popups when new commits are pushed.

---

## Installation (One-Line CMD or Manual)

### Option 1: One-Line CMD Install (Windows)
Open **Command Prompt (CMD)**, paste this single command, and press **Enter** (no Git or Node.js required):

```cmd
powershell -NoProfile -Command "$d=\"$env:USERPROFILE\my-home-in-chrome\"; if(Test-Path $d){Remove-Item $d -Recurse -Force}; Invoke-WebRequest 'https://github.com/Shahinrezasifat2026/my-home-in-chrome/archive/refs/heads/main.zip' -OutFile \"$env:TEMP\mhic.zip\"; Expand-Archive \"$env:TEMP\mhic.zip\" $env:USERPROFILE -Force; Rename-Item \"$env:USERPROFILE\my-home-in-chrome-main\" 'my-home-in-chrome'; Remove-Item \"$env:TEMP\mhic.zip\"; Start-Process \"$d\Install Extension.bat\""
```

It automatically downloads the extension, extracts it to `%USERPROFILE%\my-home-in-chrome`, lets you choose which **Chrome profile** to install into (when multiple profiles exist), copies the path to your clipboard, and launches Chrome (`chrome://extensions/`).

### Option 2: Load Unpacked Manually

1. **Download or Clone** this repository:
   ```bash
   git clone https://github.com/Shahinrezasifat2026/my-home-in-chrome.git
   ```
2. **One-Click Windows Setup:** Double-click `Install Extension.bat` in the project folder, **or** load manually:
   - Open `chrome://extensions/` in Google Chrome
   - Enable **Developer mode** (top right)
   - Click **Load unpacked** and select the `my-home-in-chrome` (or `dist`) folder
3. **Updating Later:** Double-click `update-extension.bat` or click **Update Now** when the automatic GitHub update popup appears.

---

## Development

```bash
npm install
npm run build   # Production build into dist/
npm run dev     # Watch mode for development
```

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `/` | Focus search bar |
| `Ctrl + Shift + S` | Toggle Search / Bookmarks view |
| `Ctrl + Shift + N` | Add new bookmark |
| `Ctrl + Shift + B` | Open extension popup |
| `?` | Show keyboard shortcuts modal |

---

## Author

**Shahin Reza Sifat**  
GitHub: [@Shahinrezasifat2026](https://github.com/Shahinrezasifat2026)  
Motionwork Production House · Gazipur, Bangladesh

---

## License

Licensed under the [MIT License](LICENSE).
