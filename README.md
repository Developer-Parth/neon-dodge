# Neon Dodge

A small browser arcade game. Move the paddle, dodge the falling blocks, survive as long as you can.

## Run

Open index.html in a browser, or serve the folder:

python -m http.server 8080

then open http://127.0.0.1:8080/.

## Controls

- Left/Right arrows or A/D to move.
- Score rises over time and for every block dodged.
- Best score is saved in localStorage.

## Files

- index.html - page, HUD, canvas, start overlay
- style.css - neon styling
- game.js - game loop, input, spawning, collision