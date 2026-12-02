# emojitales.app

The website for Emoji Tales, a storytelling dice game for iPhone and iPad. Plain HTML, CSS, and one small script; no build step, no cookies, no analytics.

- `index.html`: the home page
- `privacy/`: the privacy policy (the address given in App Store Connect)
- `support/`: help and how to get in touch
- `assets/`: screens, world paintings, and short films made from the game
- `robots.txt`, `sitemap.xml`: for search engines. Add a page to the sitemap when one is added, and change `lastmod` when a page changes.
- `llms.txt`: the same facts as the pages, in plain Markdown, for AI assistants. Keep it true when the game changes (worlds, price, platforms).
- `site.webmanifest`: the name and icons for a browser that saves the site.
- `googlec8c84447af52c29c.html`: proves to Google Search Console that the site is ours. Leave it where it is; removing it loses the verification.
- `assets/share/`: the picture a link shows when it is shared is `wide.jpg` (1200 x 630), the only one each page's tags name. Name one picture only: with three in the tags, Messages on iPhone showed all three cut up side by side. `square.jpg` (1200 x 1200) and `tall.jpg` (1000 x 1500) are kept for posting by hand (the tall one suits Pinterest). `source.html` is the page they are pictures of.

Each page's `<head>` has its canonical address, the share tags (Open Graph and X), and structured data (JSON-LD): the app, its film, and the three steps on the home page, and the questions on the support page. There are no ratings in it, because the game has none yet; do not add any that are not real.

Published with GitHub Pages from the `main` branch. `CNAME` holds the domain.

The game has been on the App Store since 2 December 2026, at `https://apps.apple.com/app/id6841241509`. That address is in four places: the two "Get it on the App Store" buttons in `index.html`, the `apple-itunes-app` tag in its `<head>` (the banner in Safari on iPhone), the app's `downloadUrl` and `installUrl` in the JSON-LD, and `llms.txt`.

To make the share pictures again after changing `assets/share/source.html`, take a picture of it at each size and save the three as JPEGs over the old ones:

```sh
chrome="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
"$chrome" --headless=new --hide-scrollbars --force-device-scale-factor=1 --window-size=1200,630 --screenshot=wide.png "file://$PWD/assets/share/source.html?wide"
"$chrome" --headless=new --hide-scrollbars --force-device-scale-factor=1 --window-size=1200,1200 --screenshot=square.png "file://$PWD/assets/share/source.html?square"
"$chrome" --headless=new --hide-scrollbars --force-device-scale-factor=1 --window-size=1000,1500 --screenshot=tall.png "file://$PWD/assets/share/source.html?tall"
```

To look at it on this computer:

```sh
python3 -m http.server 8765
```
