# Kodeva

Сайт портфолио на Kodeva, сайтове и онлайн решения. Статичен сайт за GitHub Pages, на български (/) и английски (/en/).

- **Проекти:** `content/projects.json`, снимките са в `images/projects/`. Най-лесно се добавят от админ панела: https://app.pagescms.org → вход с GitHub → хранилище `kodeva` → „Проекти“.
- **Контактна форма:** изпраща към kodeva.info@gmail.com чрез FormSubmit. При първото изпращане идва имейл за потвърждение, който трябва да се потвърди веднъж.
- **Фавиконка:** `assets/favicon.svg` (ромбът).

## Content admin

`admin/` is a content editor (Sveltia CMS) at https://evdokiyadanova.github.io/kodeva/admin/. It edits `content/projects.json` and uploads pictures to `images/projects/`. Settings are in `admin/config.yml`.
Sign in with **Sign In Using Access Token**: a fine-grained GitHub token for the kodeva repo only, with Contents set to read and write. On the PC, **Work with Local Repository** (Chrome or Edge) works without a token; then commit and push the changes.
"Sign In with GitHub" does not work here, because it needs an OAuth server.
Site texts (hero, services, about) are still in `tools/build.py`.
