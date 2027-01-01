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
| `site/assets/cards/` | Card pictures. `CREDITS.txt` has the license of the jacks, queens and kings; the home page must keep the standard credit text at the bottom |
| `site/assets/fonts/` | Rubik, and Barlow Semi Condensed for the Simple deck, with their licenses |

## Preview locally

```sh
python3 -m http.server 8000 --directory site
```

Then open <http://localhost:8000/>. Use a local server rather than `file://` so that the root-relative links in `404.html` work.

## Before this goes live

The home page describes version 2 of the app (codesandtones/solitaire#158). A push to `main` publishes the site, and **the site must be live before the app is sent to App Review**, because Apple reads the privacy policy and the support page. The privacy policy is live as a draft. Before the app is sent to App Review, the company details must be in it, and both developers must have approved it. The App Store button does not work until the app is released.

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
- [ ] Check the App Store link when the app is released. It is in place in `site/index.html`, in two places. It works only when the app is released. If you want Apple's official badge, download it from Apple's marketing resources, host it in `site/assets/`, and follow Apple's badge guidelines; do not hotlink it.
- [ ] Fill in `COMPANY-TBD` in `site/privacy.html`: the name, organization number and postal address of the company that publishes the app. Change "Draft from" to "Effective date:" and set the day when the final text goes live.
- [ ] Review the privacy policy against the shipping build and the App Store Connect privacy answers. Then remove the draft banner and the `noindex` robots tag from `site/privacy.html`.
- [ ] Add the privacy policy URL and support URL to App Store Connect.
