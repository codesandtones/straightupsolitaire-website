# straightupsolitaire-website

Website for Straight Up Solitaire (straightupsolitaire.com).

This is a plain static site in HTML and CSS, in `site/`. It has no build step, no analytics or trackers, and asks no other server for anything: the font is in the repository. One small script, `home.js`, plays the win animations on the home page. The app itself lives in the private `codesandtones/solitaire` repository; this repository is public so that it can use GitHub Pages for free. Do not put anything private here.

| File | Purpose |
|---|---|
| `site/index.html` | Home, version 2 of the design |
| `site/home.css` | Styles for the home page only |
| `site/home.js` | The "100 ways to win" stage, and the description of the thumb demo |
| `site/privacy.html` | Privacy policy (**draft**, marked `noindex` until reviewed) |
| `site/support.html` | Contact and FAQ |
| `site/404.html` | Served by GitHub Pages for any missing path |
| `site/styles.css` | Shared styles; colors and type come from version 2 of the app design. One look, no dark version |
| `site/favicon.svg` | The app icon |
| `site/assets/` | Game pictures, link preview image, Apple touch icon |
| `site/assets/cards/` | Card pictures. `CREDITS.txt` has the license of the jacks, queens and kings; the home page must keep the credit in its last line |
| `site/assets/fonts/` | Rubik, with its license |

## Preview locally

```sh
python3 -m http.server 8000 --directory site
```

Then open <http://localhost:8000/>. Use a local server rather than `file://` so that the root-relative links in `404.html` work.

## Before this goes live

The home page describes version 2 of the app (codesandtones/solitaire#158). A push to `main` publishes the site, so **do not merge the page before the app does what it says**, for example 100 ways to win.

## How deployment works

`.github/workflows/pages.yml` runs on every push to `main` that changes `site/**` (or the workflow itself), and on manual runs via **Actions → Deploy website to GitHub Pages → Run workflow**. It uploads `site/` with `actions/upload-pages-artifact` and publishes it with `actions/deploy-pages`.

Until the custom domain is set up, GitHub serves the site under a `/straightupsolitaire-website/` path. Page-to-page links are relative and work there, but `404.html` uses root-relative links and only works once the site is served from the root of straightupsolitaire.com.

## Remaining manual steps

- [ ] In **Settings → Pages**, set **Build and deployment → Source** to **GitHub Actions**.
- [ ] Run the workflow once (manually or by merging a change under `site/`) and check the deployment.
- [ ] Verify `straightupsolitaire.com` for the organization (**Organization settings → Pages → Verified domains**, which adds a `TXT` record) before adding it to the repository, to prevent takeover.
- [ ] Add `straightupsolitaire.com` in **Settings → Pages → Custom domain**. With an Actions-based deployment no `CNAME` file is needed; GitHub stores the domain in the repository settings.
- [ ] Create DNS records at the registrar:
  - apex (`straightupsolitaire.com`): `A` records `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`, and optionally `AAAA` records `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`;
  - `www`: a `CNAME` record pointing to `codesandtones.github.io`.
  Check these values against GitHub's current documentation when you set them up.
- [ ] Wait for the certificate, then enable **Enforce HTTPS**.
- [ ] Fill in the remaining placeholders:
  - The App Store link is in place in `site/index.html`, in two places. It works only when the app is released. If you want Apple's official badge, download it from Apple's marketing resources, host it in `site/assets/`, and follow Apple's badge guidelines; do not hotlink it.
  - `SUPPORT-EMAIL-TBD` in `site/support.html` and `site/privacy.html` (turn it into a `mailto:` link).
  - `DATE-TBD`, the privacy policy's effective date.
- [ ] Replace `site/assets/game-ipad.webp` and `site/assets/game-phone-dark.webp`, which are pictures of the design, with real screenshots of version 2.
- [ ] Check the answers in `site/support.html` against version 2 of the app when it is built. They are written from the design's build notes.
- [ ] Say in the privacy policy that Apple handles the purchase. The home page shows no amount, by design.
- [ ] Review the privacy policy against the shipping build and the App Store Connect privacy answers. Then remove the draft banner and the `noindex` robots tag from `site/privacy.html`.
- [ ] Add the privacy policy URL and support URL to App Store Connect.
