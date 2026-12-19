# App Media Assets

Each app has its own folder under `assets/images/<app-id>/`:

- `icon.jpg` / `icon.png` — App icon shown on cards and in the testing guide modal
- `hero.jpg` / `hero.png` — Optional wide banner shown at the top of the modal
- `badge.jpg` / `badge.png` — Optional badge/illustration
- `screenshots/` — Ordered app screenshots (`01-*.jpg`, `02-*.jpg`, etc.)

After adding files for an app, reference them via `iconUrl`, `heroUrl`, `badgeUrl`, and `screenshots` in `APPS_CATALOG` inside `index.html`.
