<div align="center">

<img src=".github/assets/logo.svg" alt="Vedam logo" width="120" />

# Vedam

**सूक्त · स्तोत्र · उपनिषद्**

Read 41 Suktams, Stotrams and Upanishads in Sanskrit, with Hindi and English meanings. Free, no login, works offline.

[![Check](https://github.com/aman0-007/vedam-web/actions/workflows/check.yml/badge.svg)](https://github.com/aman0-007/vedam-web/actions/workflows/check.yml)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)](index.html)
[![CSS](https://img.shields.io/badge/CSS-005CFF)](css)
[![JavaScript](https://img.shields.io/badge/JavaScript-no_framework-F2B705?logo=javascript&logoColor=black)](js)
[![PWA: works offline](https://img.shields.io/badge/PWA-works_offline-5A0FC8?logo=pwa&logoColor=white)](sw.js)
[![Languages: Sanskrit, Hindi, English](https://img.shields.io/badge/languages-Sanskrit_·_Hindi_·_English-E85D04)](assets/meanings)
[![License: all rights reserved](https://img.shields.io/badge/license-all_rights_reserved-546E7A)](LICENSE)

[**Open Vedam**](https://aman0-007.github.io/vedam-web/)

</div>

![Vedam on a laptop and a phone](.github/assets/social-preview.jpg)

- **Vedic accents kept:** the svara marks are shown wherever the text has them.
- **Word by word:** 30 texts have a full meaning in both Hindi and English.
- **Works offline:** after the first visit, every text opens without a connection.
- **Easy on the eyes:** a soft dark mode, adjustable text size, and layouts for phone and desktop.

## See it in use

| Find a text | Read it |
|---|---|
| ![Filtering by deity, then searching in Hindi and English](.github/assets/search.gif) | ![Changing the text size, then switching a meaning from Hindi to English](.github/assets/reader.gif) |
| Filter by day, deity or type, or search in Hindi or English. "laxmi", "lakshmi" and "लक्ष्मी" all work. | Change the text size, or open **[ अर्थ ]** for the meaning and switch languages. |

**Dark mode.** It follows your device, or you can choose it with the switch at the top.

![Durga Suktam in dark mode](.github/assets/dark.png)

## What is in it

| Filter | What it shows |
|---|---|
| Days | Texts for each day of the week |
| Gods | Ganesha, Shiva, Vishnu, Devi, Surya, Rama, Navagraha and Hanuman |
| Suktam | Vedic hymns such as Purusha, Sri, Narayana, Medha and Durga Suktam |
| Stotram | Stotrams, Ashtakams and the Hanuman Chalisa |
| Path | The texts of a Rudram recitation, from the opening prayer to the closing one |
| Prarthana | Prayers, the Gayatri mantras and the Swasti Vachaka |
| Upanishad | Isha, Mandukya, Surya and Ganapati Atharvashirsham |

## Install it

| Device | How |
|---|---|
| Android | Open the site in Chrome, then menu > **Add to Home screen** |
| iPhone, iPad | Open the site in Safari, then Share > **Add to Home Screen** |
| Computer | Open the site in Chrome or Edge, then select the install icon in the address bar |

When a new version is ready, an **Update now** bar appears. It never interrupts reading.

## Run it

The site is plain HTML, CSS and JavaScript, so there is nothing to build. Needs Node.js 22, and Chrome for the tests.

```bash
npm start          # http://localhost:4173/vedam-web/
```

| Command | What it does |
|---|---|
| `npm start` | Serves the site locally, the way GitHub Pages does. No install needed |
| `npm install` | Installs Playwright, used only by the tests |
| `npm test` | Opens the site in Chrome, phone and desktop size, and checks every filter, text and meaning, search, the reader and offline use |

## Publish it

GitHub Pages publishes every push to `main`. The tests run on each push too, but they do not hold back publishing, so run `npm test` first.

**On every release, raise `CACHE_NAME` in `sw.js`** (for example `vedam-v25` to `vedam-v26`). Without it, people who already use the app keep the old version.

If an image changed, raise `ART_CACHE` as well. Images are kept between versions so that updates stay small.

## Where things are

```
index.html              The page
sw.js                   Offline copy and updates
manifest.json           App name, icons and colours when installed
js/data.js              The list of texts: title, description, files, tags and search words
js/render.js            Cards, filters and search
js/text-engine.js       The reader: loading, meanings, language and text size
js/search.js            Opening and closing the search box
js/theme.js             Light and dark mode
js/pwa.js               The "Update now" bar
js/protect.js           Copy protection
js/loader.js            The loading animation
css/variables.css       Every colour, for the light and the dark theme
css/dark.css            Other dark mode adjustments
css/desktop.css         Layout on wide screens
css/                    The rest: one file for each part of the page
assets/txts/            The Sanskrit texts
assets/meanings/        The meanings: name-hi.txt and name-en.txt
assets/svgs/            Deity artwork and card icons
assets/shapes/          The drawing behind each card
assets/icons/           App icons and the picture shown when a link is shared
tests/                  Browser checks and the local server
.github/                The test workflow, issue form and README pictures
```

## Common changes

- **Add a text:** put it in `assets/txts/`, add an entry to `js/data.js`, and list the file in `sw.js`. Draw it a shape in `assets/shapes/` (list it in `sw.js` too), and give it a `cardShape` and `hoverColor` that no other card uses.
- **Add a meaning:** add the `-hi.txt` and `-en.txt` files to `assets/meanings/`, set `hiUrl` and `enUrl` on the text, and list both files in `sw.js`.
- **Make a text easier to find:** add words to its `searchTerms` in `js/data.js`.
- **Add a filter:** add it to `filterConfig` in `js/render.js`. Its value must match a tag or part of a title.
- **Change colours:** edit `css/variables.css`.

`npm test` fails if a file is missing, not listed in `sw.js`, or a filter shows nothing.

Meaning files can use `##`, `###` and `####` headings, `**bold**`, `*italic*`, `* ` for bullets and `---` for a line.

## Mistakes and problems

Accuracy matters most in these texts. If you find a mistake, please [open an issue](https://github.com/aman0-007/vedam-web/issues/new/choose) with the text, the line and your source.

## Licence

© 2026 aman0-007. All rights reserved. You can read the code here, but not reuse it without permission. The traditional texts themselves are not claimed. Some deity artwork is from [Openclipart](https://openclipart.org) (public domain), and the fonts are Jost, Noto Serif Devanagari and Tiro Devanagari Sanskrit (SIL Open Font License). See [LICENSE](LICENSE).
