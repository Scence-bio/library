# College of Science Electronic Library, first version

https://sc-library.biio.dev, one page in eight languages: Sorani, Badini in both scripts, Hawrami, English, Arabic, Persian and Turkish.

- `content/texts.json`: all texts and the links to the shelves
- `content/books.json`: the books of every shelf, written by `node books.mjs`, which reads the public folders at Google Drive and leaves out what visitors cannot open (about two minutes). Run it after a change in the folders, then the build
- `content/picks.json`: the shelves for biotechnology and software engineering, which have no folder of their own: books chosen from the others
- `build.mjs`: writes the pages (`node build.mjs`, no packages needed)
- `style.css`, `app.js`, `fonts/`, `file/`: design, behaviour, fonts and pictures

GitHub Pages publishes the branch `Master` as it is. After a change, run the build and commit the written pages too.
