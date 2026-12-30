# Learn AI by doing client work

A free 30-day course. Take practice clients from the first call to handover, then help a real one.

It's a plain website with no accounts and no server. Progress is saved in the visitor's own browser, and lessons use the visitor's own AI assistant.

- `index.html`, `home.js`, `scene/`: the homepage and its 3D days
- `lessons.js`: the plan, lessons, tests and practice clients
- `app.js`, `site.js`: the lesson pages and saved progress
- `fonts/`, `img/`: fonts and a picture for each day

To run it on a computer, serve the folder with a small web server, for example `python3 -m http.server`, then open the address it prints. Opening the file directly won't load the 3D homepage.

Archivo and Climate Crisis are used under the SIL Open Font License, included in `fonts/`. three.js is used under the MIT licence, with its notice kept in the files.
