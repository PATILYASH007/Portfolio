# Yash Dargonda Patil Portfolio

A macOS-inspired interactive portfolio built with React and Vite.

## Features

- Open desktop items with a double-click; on touch devices, tap once. Drag desktop icons and individual home-screen widgets to reposition them, and drag Dock icons to reorder them.
- Move windows by dragging their title bars. Use the red, yellow, and green controls to close, minimize, and maximize/restore windows; maximized windows fill the workspace beneath the menu bar, and minimized windows retain their position and page state.
- Browse projects and the resume in Finder, view and favorite photos, and read project notes in Blogs.
- Use the menu bar and floating Dock to open apps, search the portfolio with Spotlight, or reach contact and social links. Open documents also appear in the Dock; clicking an open Dock item minimizes it and clicking again restores it.
- The Dock has the CSS `:has()` hover magnification effect (the focused icon grows most, with progressively smaller neighbors), launch bounce, adjustable size and position, optional auto-hide that reveals when the pointer reaches the Dock edge, recent apps, and Genie/Scale minimize animations. Configure Dock and title-bar behavior in System Settings → Desktop & Dock.
- The Apple menu includes About, System Settings, recent items, Force Quit, and simulated Sleep, Restart, Shut Down, Lock, and Log Out actions. These actions affect only the portfolio UI, not the host computer.
- Open Videos from the Dock to play media found in `public/vedio` (MP4, M4V, MOV, WebM, OGV, or Ogg). Add photos to `public/photos` (JPG, PNG, WebP, GIF, AVIF, BMP, or SVG); the Photos app and desktop memories widget will discover them. While the Vite development server is running, added, changed, and removed files update the media panels automatically. Production builds generate a media catalog from the files present at build time, so rebuild after changing media on a deployed static site.
- Videos use an in-app player with playback, seeking, skip, volume, repeat, fullscreen, and a hideable playlist. Open a photo for a full-window viewer with a hideable thumbnail browser, zoom controls, keyboard navigation, and a draggable filmstrip for browsing.
- Use Terminal for a safe, browser-only Linux-style shell with common file, directory, text, and system-info commands, pipelines, and redirection. Open multiple tabs or separate Terminal windows. Commands only affect a virtual filesystem; host execution and network access are disabled.
- Open the Safari app to browse links inside the portfolio. Its settings include the search engine, start page, appearance, private browsing, tracking protection, and history controls. Some external sites block embedded viewing; their address stays in Safari and can be copied.
- Use System Settings and Control Center to toggle simulated connectivity and Focus controls, change appearance and wallpaper, adjust screen brightness and sound level, and enable Liquid Glass. Brightness dims the menu bar, desktop, windows, and Dock while keeping Control Center readable.
- The desktop calendar opens a month view where events can be added for a selected date and deleted. Events and wallpaper selection are saved in this browser.
- The desktop home screen includes independently movable calendar, weather, photo-memory, and MacBook widgets. Desktop icons and widgets avoid overlapping when repositioned and adapt to short screens. The supplied MacBook image is stored at `public/images/macbook.png`.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run locally

1. Open a terminal in the project folder:

   ```powershell
   cd "D:\DISK E\PR\POTFOLIO\MacOS_Portfolio"
   ```

2. Install dependencies:

   ```powershell
   npm install
   ```

3. Start the development server:

   ```powershell
   npm run dev
   ```

4. Open the local URL printed in the terminal (usually http://localhost:5173).

## Other commands

Build the production site:

```powershell
npm run build
```

Preview the production build locally:

```powershell
npm run preview
```

Run ESLint:

```powershell
npm run lint
```
