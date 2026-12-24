# My room

My personal site as a 3D room. Every object opens something about me: the books are my experience, the Mac has the things I build, the map has my story. Live at [rodrigoromeroz.com](https://rodrigoromeroz.com).

![The same desk in three stages: wireframe, finished room and drawn in letters](site-room/assets/work/my-room.jpg)

Built with AI. If you like it, take it and make it yours (see below).

## Features

- A desk with 15+ objects you can click. The camera moves to each one.
- A lamp you can turn on and off, and a mug you shouldn't touch.
- A Mac that works: windows, Dock, menus and search.
- A real photo of Seville outside the window, with moving water, clouds and lights.
- **Agent view**: the same room drawn live in letters, with a `.md` file per object and an `llms.txt`, so any AI can read it.

## How it works

- **The room** is built in Blender with a Python script (`room/scene/build-room.py`).
- **The light** is calculated once in Blender and saved into the textures, twice: lamp on and lamp off (`bake-room.py`). The browser only mixes the two.
- **The letters** are a filter on top of the 3D scene (`site-room/ascii.js`): it picks a letter for each cell by how bright it is, and by the direction of the edges.
- **The files for agents** are written from the same texts as the room (`scripts/build-md.mjs`).

## Technology Stack

- **3D**: Three.js, loaded from a CDN. Room and light made in Blender (Python).
- **Code**: plain HTML, CSS and JavaScript modules.
- **Build**: none. No dependencies to install.
- **Hosting**: static files on Cloudflare, plus a small Worker for the votes.

## Run it

```bash
python3 -m http.server 4323 --directory site-room
```

Then open http://localhost:4323 (it needs a server, it won't work from `file://`). The votes in "Only me?" need the site's API, so they only work on the live site.

## Make it yours

- `site-room/content.js` → all the texts: projects, experience, talks, the map...
- `site-room/index.html` → title, description and address. Change `WEB` in `scripts/build-md.mjs` too.
- `site-room/assets/` → the photos here are placeholders. Swap them for yours.
- `node scripts/build-md.mjs` → writes the `.md` files and `llms.txt` again. Run it when you change a text.

The photos on the wall, the one in the frame and the one in the newspaper are saved inside the textures with their light. To change them you need Blender:

1. `python3 room/scene/fetch-assets.py` downloads the models and textures.
2. Each page in `room/scene/textures/` is a texture. Take a screenshot at its size and save it in `room/assets/made/` (`memories.html` → `memories.png`). The photo in the frame is `photo-stage.jpg`, and the Mac screen is `screen.png`.
3. Download the bridge photo (see [CREDITS.md](CREDITS.md)) to `room/assets/photo/triana-cesar-ruiz.jpg` and run `make-view.py`.
4. Run `build-room.py` with `--save`, and then `bake-room.py`. The exact commands are at the top of each file.

I used Blender 5.3 on a Mac. The names of the objects inside the scene are in Spanish.

## License

MIT for the code. My texts (`site-room/content.js` and the `.md` files) and screenshots (`site-room/assets/work`) are not part of it: they belong to me or to their owners. Replace them with yours. The view and the 3D models have their own licenses: see [CREDITS.md](CREDITS.md).
