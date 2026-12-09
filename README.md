<div align="center">

# Minsoo Kim · Homepage

**An academic homepage with a research blog and a 3D office you walk into through a head-mounted camera.**

[Main page](https://sonny997.github.io/) · [Office](https://sonny997.github.io/office/) · [Blog](https://sonny997.github.io/blog/)

| Press REC to walk in | The office by day |
| :---: | :---: |
| ![Lobby](.github/readme/lobby.jpg) | ![Office by day](.github/readme/office-day.jpg) |
| **At night in Seoul** | **The main page** |
| ![Office at night](.github/readme/office-night.jpg) | ![Main page](.github/readme/main.jpg) |

</div>

I study egocentric video, which is filmed through the eyes of the person doing the task.
So the office is shown the same way. You put on the camera, a gaze dot follows your pointer,
and a caption under the picture narrates what you do in the style of Ego4D (`#C C looks at the bookshelf`).

## What's here

**Main page** (`index.html`)
- Day and night follow Seoul time. Click the clock to see Washington, D.C. as well.
- Interest chips filter the publications.
- The newest blog posts and a visitor counter.

**Office** (`office/`)
- A lobby with a camera screen. Press REC and you zoom through it into the room.
- Every object opens a section. The whiteboard holds the research roadmap,
  the calendar shows today's date in Seoul, and the notebook shows the newest post.
- The panels are read from the main page, so there is only one place to edit.

**Blog** (`blog/`, `_posts/`)
- Paper reviews and study notes, with math (KaTeX).
- A reading path that fills in, tile by tile, as posts are published.
- A writing streak, like GitHub contributions.

## How it is built

Plain HTML, CSS and JavaScript on GitHub Pages. There is no build step of my own.
Jekyll (run by GitHub Pages) builds only the blog. The office uses [three.js](https://threejs.org/)
from a CDN. The visitor counter uses [Abacus](https://abacus.jasoncameron.dev), a free counter API.

| To change | Edit |
| --- | --- |
| About, news, publications, experience, awards, travel | `index.html` (the office follows) |
| Research roadmap on the whiteboard | `office/js/config.js` (`ROADMAP`) |
| Objects, camera framing, labels | `office/js/config.js`, `office/js/room.js` |
| Blog posts | `_posts/` (see `BLOG.md`) |
| Visitor counter name | `assets/js/visitors.js` |

## Make your own

Fork this repository, rename it to `<your-id>.github.io`, and turn on GitHub Pages.
Then open it in [Claude Code](https://claude.com/claude-code) and paste:

```
This repository is Minsoo Kim's homepage: a main page (index.html), a Jekyll blog,
and a 3D office (office/). Make it mine and keep the design.
1. Ask me for my name, role, lab, links, research interests, news, publications,
   experience and awards, then replace his content in index.html.
2. Remove his blog posts (_posts/), photos (assets/img/) and CV, and reset
   _data/reading_path.yml.
3. The office reads its panels from index.html. Only update the lobby in
   office/index.html and the ROADMAP in office/js/config.js.
4. Change the counter name in assets/js/visitors.js to my site address.
Show me the result before committing.
```

You can also take only the office, or only the blog, and add it to the site you already have.

## Credits

The 3D office framework (camera framing, labels, panels) is adapted from
[walk-in-homepage](https://github.com/jong980812/walk-in-homepage) by Jongseo Lee, under the MIT License.
Its notice is kept in [`office/LICENSE`](office/LICENSE). The visitor counter idea comes from there too.

## License

The code is under the [MIT License](LICENSE). The content is not: the text about me, my photos,
my CV and the blog posts are © Minsoo Kim. Please replace them with your own.
