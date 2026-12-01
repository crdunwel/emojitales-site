# emojitales.app

The website for Emoji Tales, a storytelling dice game for iPhone and iPad. Plain HTML, CSS, and one small script; no build step, no cookies, no analytics.

- `index.html`: the home page
- `privacy/`: the privacy policy (the address given in App Store Connect)
- `support/`: help and how to get in touch
- `assets/`: screens, world paintings, and short films made from the game

Published with GitHub Pages from the `main` branch. `CNAME` holds the domain.

Two placeholders to fill in:

- **The App Store link.** `index.html` links its "Get it on the App Store" buttons to `#app-store`. When the game is out, replace each `href="#app-store"` with `https://apps.apple.com/app/id6841241509`.
- **The support address.** `support/index.html` says "coming shortly" where the email address goes.

To look at it on this computer:

```sh
python3 -m http.server 8765
```
