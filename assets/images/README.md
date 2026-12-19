# App Media Assets

All image assets live under `assets/images/`:

- `brand/` — Maverick Technologies emblems, splash graphic, cleaned logo, and favicon
- `icons/` — App icons (`.webp`) for catalogue cards and locked previews
- `<app-id>/` — Per-app media folders:
  - `icon.jpg` / `icon.png` — App icon shown on cards and in the testing guide modal
  - `hero.jpg` / `hero.png` — Optional wide banner shown at the top of the modal
  - `badge.jpg` / `badge.png` — Optional badge/illustration
  - `screenshots/` — Ordered app screenshots (`01-*.jpg`, `02-*.jpg`, etc.)

Owner-only app assets (such as `scm/screenshots/`) are served exclusively through authenticated server endpoints for `gabrillo2010@gmail.com`.
