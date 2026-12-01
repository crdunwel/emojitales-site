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
- `assets/share/`: the pictures a link shows when it is shared: `wide.jpg` (1200 x 630, for most places), `square.jpg` (1200 x 1200), `tall.jpg` (1000 x 1500, for Pinterest). `source.html` is the page they are pictures of.

Each page's `<head>` has its canonical address, the share tags (Open Graph and X), and structured data (JSON-LD): the app, its film, and the three steps on the home page, and the questions on the support page. There are no ratings in it, because the game has none yet; do not add any that are not real.

Published with GitHub Pages from the `main` branch. `CNAME` holds the domain.

When the game is out, three things in `index.html`:

- **The App Store link.** The "Get it on the App Store" buttons link to `#app-store`. Replace each `href="#app-store"` with `https://apps.apple.com/app/id6841241509`.
- **The banner in Safari on iPhone.** Add `<meta name="apple-itunes-app" content="app-id=6841241509">` to the `<head>`.
- **The structured data.** In the JSON-LD, give the app (`"@id": "https://emojitales.app/#app"`) a `"downloadUrl"` and `"installUrl"` with the App Store address, and add the same address to `llms.txt`.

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
