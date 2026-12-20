# QR Studio

A fully featured QR code generator built with **Tauri 2**, **React**, **Tailwind CSS v4**, and **shadcn/ui** components.

## Screenshots

| Create                                        | Batch                                          |
| --------------------------------------------- | ---------------------------------------------- |
| ![Create a code](docs/screenshots/create.png) | ![Batch generator](docs/screenshots/batch.png) |
| **History**                                   | **Settings**                                   |
| ![History](docs/screenshots/history.png)      | ![Settings](docs/screenshots/settings.png)     |

## Features

- **9 payload types** — URL, plain text, Wi-Fi, contact card (vCard), email, SMS, phone, geo location, and calendar events.
- **Live preview** with debounced regeneration as you type.
- **Deep styling** — export size, quiet zone, error correction, foreground/background colors, six palettes, transparent background, custom finder patterns (square / rounded / dot), custom module shapes, and a centered logo with adjustable size.
- **Scan verification** — decodes the rendered image with `jsQR` and confirms it matches the original payload.
- **Batch generation** — paste a list (`Label = value` per line), generate dozens of codes, preview them, and download a ZIP of PNGs or SVGs with a manifest.
- **History** — automatic local saves, search, restore, individual download, JSON import/export, and bulk clear.
- **Command palette** (`⌘/Ctrl + K`) and global shortcuts for generate, export, copy, and help.
- **Light / dark / system themes** with shadcn CSS-variable tokens.
- **Native file dialogs** in the Tauri app via `tauri-plugin-dialog`, with a browser-download fallback when running on the web.

## Development

```bash
npm install
npm run dev          # browser preview at http://localhost:1420
npm run tauri dev    # desktop app (requires Rust >= 1.94)
```

Production build:

```bash
npm run build
npm run tauri build
```

Windows artifacts are copied to `windows-release/QR Studio 1.0.0/`:

- `QR Studio.exe` — portable application
- `QR Studio Setup.exe` — NSIS installer
- `icon-preview.png` — current app icon

To change the icon, edit `scripts/generate-icons.py`, run `python scripts/generate-icons.py`, then rebuild.

## Keyboard shortcuts

| Shortcut             | Action            |
| -------------------- | ----------------- |
| `⌘/Ctrl + K`         | Command palette   |
| `⌘/Ctrl + Enter`     | Generate and save |
| `⌘/Ctrl + S`         | Export PNG        |
| `⌘/Ctrl + Shift + S` | Export SVG        |
| `⌘/Ctrl + Shift + C` | Copy image        |
| `?`                  | Shortcut help     |

## Project layout

- `src/components/ui` — shadcn/ui primitives (Button, Card, Dialog, Tabs, Select, Command, etc.)
- `src/components/app` — feature panels (Create, Batch, History, Settings, preview, command palette)
- `src/lib/qr.ts` — SVG generation, PNG rasterization, and scan verification
- `src/lib/payload.ts` — payload builders and validation for each code type
- `src/lib/export.ts` — native/browser saving, clipboard, and ZIP creation
- `src-tauri/src/lib.rs` — native `save_bytes` command used after the save dialog

All history and preferences are stored locally in `localStorage`; nothing is uploaded.
