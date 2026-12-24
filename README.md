# Kodeva

Сайт портфолио на Kodeva, сайтове и онлайн решения. Статичен сайт за GitHub Pages, на български (/) и английски (/en/).

- **Проекти:** `content/projects.json`, снимките са в `images/projects/`. Най-лесно се добавят от админ панела: https://app.pagescms.org → вход с GitHub → хранилище `kodeva` → „Проекти“.
- **Контактна форма:** изпраща към kodeva.info@gmail.com чрез FormSubmit. При първото изпращане идва имейл за потвърждение, който трябва да се потвърди веднъж.
- **Фавиконка:** `assets/favicon.svg` (ромбът).

## Content admin

`admin/` is Kodeva's own content editor (in Bulgarian) at https://evdokiyadanova.github.io/kodeva/admin/.
- **Проекти**: edits `content/projects.json` and uploads pictures to `images/projects/`. The site reads this file when a page opens, so changes show about a minute after saving.
- **Текстове на сайта**: edits `content/site.json`. `tools/build.py` builds the pages from it. `.github/workflows/build.yml` rebuilds and commits them after each save (1-2 min).
- Sign in: a fine-grained GitHub token for the kodeva repo only, with Contents set to read and write. It is kept in the browser.
- Field labels, hints and help texts are in `admin/admin.js`. The help pictures in `admin/help/` are screenshots of the site with the field outlined; retake them after big layout changes.
- How-to guide for the owner: `admin/guide.html` (button „Ръководство“ in the admin); its pictures are in `admin/guide/`.
- Local test without saving: run `python -m http.server` in this folder and open `/admin/?local=1`.
- Because the admin commits to `main`, run `git pull` before editing locally.

## Brand kit

`python tools/build_kit.py "<folder>"` builds the folder „Kodeva - Дизайн и брандиране“ (on the Desktop by default). It holds: the logo and the monogram as SVG and PNG (black, white and colour); the print business cards; the design system as PDF and PNG; one sheet with all logos and monograms; and the admin guide as PDF. Run it again after a logo or colour change. A copy lives in the repo at `dizain-i-brandirane/` with a ZIP and `files.json`; the admin tab „Лого и файлове“ shows every file from that list with its own download buttons; rebuild it with the same script (output `dizain-i-brandirane/Kodeva - Дизайн и брандиране`) and re-zip.

## SEO

`tools/build.py` writes the title and description from `content/site.json`, Open Graph tags, schema.org data (the studio, its services and the projects from `content/projects.json`) and `sitemap.xml`. The share picture `images/og-kodeva.jpg` comes from `python tools/build_og.py`; run it again after a logo change. Submit `https://evdokiyadanova.github.io/kodeva/sitemap.xml` in Google Search Console.

## Statistics

Google Analytics loads only after the visitor presses „Приемам“ in the cookie banner (`assets/consent.js`). The measurement id `G-...` is in `content/analytics.json`; empty means no banner and no Analytics. After changing it run `python -I tools/build.py .` and `python tools/build_card.py`.

## Holograms

`#proekti` shows every project of `content/projects.json` as a see-through screen (`projects()` in `tools/build.py`): drag to turn, tap to open the project's pop-up with its slider, a gold line marks the chosen one. Per project: `kind_*` (small label), `short_*` (text beside it), `type: "app"` (filter), `thumb` and `holo` (layers: `main` + `phones`, or `tiles`). A project without `thumb`/`holo` (for example a new one from the admin) uses its main picture. `holo: {"app": true}` draws the client app from `assets/holo.js`. After changing a scene run `python -I tools/build.py .` and `python tools/build_holo.py`. The words inside the app screens are Bulgarian in `holo.js`; their English is `HOLO_WORDS`. Keep the app texts general: no names of social networks, no client name and no details of how it works.

`#digital` (dots that build a shape per service) is built by `digital()`. Texts: `dig*` and `appC` in `content/site.json`. Script and styles for both: `assets/holo.js`, `assets/holo.css`.
