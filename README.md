# Portfolio

Plain static site: no build step, no server code, no external libraries (the 3D carousel is hand-written WebGL).

## Run it on your computer
Open a terminal in this folder and run:

    python admin/serve.py

- Site: http://127.0.0.1:47321
- Editor: http://127.0.0.1:47321/admin/

(Opening `index.html` by double-click does not work: browsers block the card textures for files opened from disk.)

## Edit content with the local editor
Double-click `Open Editor.bat`. The editor (Persian or English) opens in the browser.

1. Pick a slide in the dark strip on top. Drag slides to reorder them.
2. Change its cover, layout, media and text. Files you add are copied into `assets/projects/<project>/`.
3. Click **Save** (Ctrl+S), then **View site**.

- With FFmpeg installed, videos over 15 MB are compressed to stay under it; poster and preview are made automatically.
- Saving never publishes. The last 30 versions of `data/content.js` are kept in `admin/.backups` (not published).
- Layouts: `page` (large, one by one), `square` (Instagram-like grid), `mixed` (tiles of different shapes).
- A project with `hidden: true` stays in the editor but is not shown in the carousel. Its text and media are still public in the repository.

- The site has two languages. Persian texts sit in an `fa` object next to the English ones; `?lang=fa` or `?lang=en` in the address picks one.

You can also edit `data/content.js` by hand in any text editor.

## Live site
https://abbasjazini.a-jazini1997.workers.dev/ (repository: https://github.com/AbbasJazini/portfolio)

To publish changes made with the editor, open a terminal in this folder and run:

    git add -A
    git commit -m "Update content"
    git push

Cloudflare then builds and publishes the site by itself (settings: `wrangler.jsonc`; `cloudflare/video.js` lets iPhones and Safari play the videos).

## Put it online (GitHub Pages, free)
1. Create a repository on github.com (for example `portfolio`).
2. Upload everything in this folder (drag and drop on the repository page, or use GitHub Desktop).
3. Repository **Settings → Pages → Build and deployment → Deploy from a branch → main / (root)** → Save.
4. After a minute the site is at `https://<your-username>.github.io/portfolio/`.

To update later: edit with the local editor, then upload the changed files (`data/content.js` and any new files in
`assets/`) to the repository again. GitHub Pages republishes automatically.

Project links look like `.../#snapp-shared-ride` and can be shared directly.

Cloudflare Pages and Netlify work the same way (connect the repository, no build command, output folder = root).
