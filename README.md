# nullptrerikas.github.io

My personal site: https://nullptrerikas.github.io/

Plain HTML, CSS and JavaScript with no build step. GitHub Pages serves it from `main`.

- `index.html`: all the content
- `styles.css`: colors and fonts are the variables at the top
- `js/intro.js`: the typing intro
- `js/timeline.js`: the timeline. Add new jobs to `LANES` at the top
- `js/maze.js`: the maze, a browser port of [Path-Mind](https://github.com/nullPtrErikaS/Path-Mind)
- `js/explorer.js`, `js/explorer-data.js`: the embedding explorer and its data
- `images/site/`: the images the site uses
- `education.html`: redirects old links to the Education section

To run it locally:

```bash
python -m http.server 8000
```
