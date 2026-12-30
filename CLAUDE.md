# Exterra tour site

- The owner edits text, prices, photos and promotions at app.pagescms.org. Those edits are commits to `content/*.json` and `img/`. Pull before you start.
- Change wording, prices and photos in `content/*.json`, never in the template. In text, `*word*` is italic and `**word**` is bold; no HTML.
- Layout, CSS and behaviour are in `src/template.html`; repeated blocks are rendered in `build.mjs`.
- `node build.mjs` writes `dist/` (not committed). Vercel runs it on every push to `main`.
- A new content key also needs a field in `.pages.yml`, or saving in Pages CMS may remove it.
