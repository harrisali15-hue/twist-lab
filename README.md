# Cube Timer & Solver

A fast, offline-capable Rubik's Cube web app for 3x3 cubes. Built with plain HTML, CSS and JavaScript (no frameworks, no build step, no API keys).

## Features
- **Speedcube timer** with optional 5 / 10 / 15 second inspection countdown
- **Saved history** (localStorage): best single, mean, current ao5 / ao12, best ao5 / ao12, per-solve delete
- **Solver**: enter your cube by tapping squares or scanning each face with the camera, then get a short step-by-step solution (about 20 moves) with the turning face highlighted on an unfolded cube
- **Responsive**: phones, tablets, laptops and small smartwatch browsers
- **Installable PWA** that works offline

## Run locally
Open `index.html` through any static server, e.g. `python3 -m http.server`.
(Camera scanning and the service worker need HTTPS or localhost; GitHub Pages provides HTTPS.)

## Deploy on GitHub Pages
Push these files to a repo, then Settings > Pages > Deploy from branch > `main` / root.

## Using the solver
Hold the cube with the white centre on top and the green centre facing you (standard colour scheme). Moves use standard notation: a letter is a clockwise quarter turn of that face, `'` is anticlockwise, `2` is a half turn.

## Credits
Solving uses [cubejs](https://github.com/ldez/cubejs) (Kociemba two-phase algorithm, MIT licence) running fully in the browser.

## Portfolio description
Cube Timer & Solver is a responsive, installable web app for 3x3 Rubik's Cubes, built in vanilla HTML, CSS and JavaScript. It includes an inspection-time speedcube timer with saved solve history and ao5/ao12 averages, plus a solver that reads your cube via tap-entry or camera colour detection and walks you through a near-optimal solution move by move on an unfolded cube. It runs entirely client-side and offline, and is designed to work on phones, laptops and smartwatch browsers.
