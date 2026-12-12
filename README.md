# Portfolio

Plain static site: no build step, no server code, no external libraries (the 3D carousel is hand-written WebGL).

## Run it on your computer
Open a terminal in this folder and run:

    python -m http.server 47321 --bind 127.0.0.1

- Site: http://127.0.0.1:47321
- Editor: http://127.0.0.1:47321/admin/

(Opening `index.html` by double-click does not work: browsers block the card textures for files opened from disk.)

## Edit content with the local editor
1. Open http://127.0.0.1:47321/admin/ in Chrome or Edge.
2. Click **Open portfolio folder** and choose this folder (the one with `index.html`). Allow editing when the browser asks.
3. Edit name, About text, capabilities, awards, links and projects. **Choose card file** / **Add images or videos** copy your files into `assets/projects/<project>/`.
4. Click **Save changes** (or Ctrl+S), then reload the site tab.

The editor only changes files in this folder on your computer. It cannot change the live website on its own;
publishing is a separate step (below).

You can also edit `data/content.js` by hand in any text editor.

Recommended media: card video 1280×800 or 1280×720 MP4 (H.264, no sound, 5–10 s, under ~3 MB), plus a poster JPG;
project page images about 2000–2400 px wide JPG/WebP.

## Live site
https://abbasjazini.github.io/portfolio/ (repository: https://github.com/AbbasJazini/portfolio)

To publish changes made with the editor, open a terminal in this folder and run:

    git add -A
    git commit -m "Update content"
    git push

GitHub Pages updates the live site about a minute later.

## Put it online (GitHub Pages, free)
1. Create a repository on github.com (for example `portfolio`).
2. Upload everything in this folder (drag and drop on the repository page, or use GitHub Desktop).
3. Repository **Settings → Pages → Build and deployment → Deploy from a branch → main / (root)** → Save.
4. After a minute the site is at `https://<your-username>.github.io/portfolio/`.

To update later: edit with the local editor, then upload the changed files (`data/content.js` and any new files in
`assets/`) to the repository again. GitHub Pages republishes automatically.

Project links look like `.../#northern-lake` and can be shared directly.

Cloudflare Pages and Netlify work the same way (connect the repository, no build command, output folder = root).

## Sample media
The current project videos and stills are free stock footage from Mixkit (mixkit.co, Mixkit free licence) and the
project names are samples. Replace them with your own work before sending the site to anyone.
