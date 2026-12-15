# Ricardones Motions

Static portfolio site. No build step.

- Run locally: `python -m http.server 8765` in this folder, then open http://127.0.0.1:8765
- Deploy: upload the whole folder to any static host (GitHub Pages, Netlify, Cloudflare Pages).
- Add a project: append an entry to `data.js` (models count, English title, what was built, YouTube id, views, preview file). `kind: "adapt"` puts it under Adapted mods. The page sorts by models, then views. Update `VIEWS_AS_OF` when you refresh view counts.
- Previews: add a line to `tools/encode.sh` and run `sh tools/encode.sh`. It writes a 720p mp4 and a poster jpg to `media/`, and skips files that already exist.
- Showreel (hero video): `sh tools/reel.sh` cuts the power highlights listed in that script into `media/showreel.mp4`.

Libraries (in `vendor/`, MIT): [lite-youtube-embed](https://github.com/paulirish/lite-youtube-embed) loads the YouTube player only on click; [Lenis](https://github.com/darkroomengineering/lenis) adds smooth scrolling and is turned off for reduced motion.
