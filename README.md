# Mountain Dwellers — website

A fast, static site with no build step and no frameworks. It's about 150 KB before fonts.

## Edit content
Everything Mountain Dwellers-specific lives in **`js/config.js`**. Every line marked ✏️ is placeholder text.

| What | Where in `config.js` |
|---|---|
| Service days/times (drives the countdown + automatic "LIVE NOW") | `services`, `utcOffset`, `timezoneLabel` |
| Zoom link, meeting ID, passcode | `live.zoom*` |
| Facebook page / this week's live video | `live.facebookPageUrl`, `live.facebookLiveVideoUrl` |
| YouTube sermon library | `youtube` (automatic) or `sermons` (manual list) |
| Bank accounts for giving | `giving.accounts` |
| Address, email, phone, socials | `church`, `socials` |

### Live streaming
- During any service marked `live: true`, the site switches to **LIVE NOW** by itself (nav pill, hero button and Sanctuary screen).
- To play the Facebook stream right on the site, paste that day's Facebook live video URL into `facebookLiveVideoUrl`. If it's empty, visitors get "Join on Zoom" / "Watch on Facebook" buttons.
- Zoom meetings can't be embedded without a paid SDK, so the site opens Zoom in the visitor's app.

### YouTube library
- **Automatic:** set `youtube.channelId` (starts with `UC…`) and a YouTube Data API v3 `apiKey`. In Google Cloud Console, restrict the key to your domain under *HTTP referrers*. New uploads then appear by themselves. Titles like `Series Name | Sermon Title` are grouped into series filters.
- **Manual:** leave `apiKey` empty and list videos in `sermons`.
- With neither set, the site shows clearly marked sample sermons.

## Run locally
```
python -m http.server 5173
```
Then open http://localhost:5173

## Deploy (Vercel)
Import the GitHub repo in Vercel. Framework preset: **Other**. No build command, output directory = root.
`vercel.json` sets cache headers. Any static host also works.
After editing CSS or JS, bump the `?v=` number in `index.html` so returning visitors get the new files.

## Assets
- `assets/img/logo.svg`, `logo-mark.svg` and `favicon.svg` were vector-traced from the brand guide PDF.
- The hero is a layered parallax mountain scene: five inline SVG ridgelines plus CSS light, stars and embers.
  - There's no canvas or WebGL, so it's light on phones.
  - On scroll, near ridges rise faster than far ones; on desktop the range sways gently with the mouse.
  - Visitors with "reduce motion" turned on get a still scene.
- `assets/img/og.jpg` is the link-preview image. After deploying, change `og:image` in `index.html` to the full URL, e.g. `https://your-domain.vercel.app/assets/img/og.jpg`, so Facebook and WhatsApp previews show it.
- The original brand files in `asset/` are kept out of git (see `.gitignore`).
