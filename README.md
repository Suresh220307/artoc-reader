# A Regressor's Tale of Cultivation — Reader

A book-like reader web app for the novel *A Regressor's Tale of Cultivation*.
It has a chapter list, a reader page, next and previous buttons, and it saves your place and your reading settings in the browser.

The site is fully static. All 805 chapters are saved in this repo under `data/chapters/`, so the site needs no other website and no network connection while you read.

## Run it

You need Node.js 18 or newer.

```bash
npm ci
npm run build
npm start
```

Then open http://localhost:3000 in your browser.

`npm run build` writes the static site to `out/`. `npm start` serves that folder with a small built-in static server. You can also host the `out/` folder on any static web host.

To use another port, set `PORT`, for example `PORT=8080 npm start`.
