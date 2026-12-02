# Neon Dodge

A small browser arcade game. Move the paddle, dodge the falling blocks, survive as long as you can.

**Play it online:** https://developer-parth.github.io/neon-dodge/

![Gameplay screenshot](screenshot.png)

## Features

- Three block types with different colors and speeds
- Speed and spawn rate ramp up as your level rises
- Sound effects
- Touch controls on mobile
- Particle explosions and a moving starfield background
- Near-miss bonus points for close dodges
- Red flash on game over
- Best score saved in localStorage

## Run

Open index.html in a browser, or serve the folder:

python -m http.server 8080

then open http://127.0.0.1:8080/.

## Controls

- Left/Right arrows or A/D to move
- P to pause
- Touch and drag on mobile
- Score rises over time and for every block dodged
- Best score is saved in localStorage

## Files

- index.html - page, HUD, canvas, start overlay
- style.css - neon styling
- game.js - game loop, input, spawning, collision
- assets/audio - looping music and sound effects
- CREDITS.md - asset licenses and sources


## Run locally
Open index.html in any modern browser. No build step and no dependencies.

## Credits

All sprite art is original work by Parth, released under CC0 1.0. See [CREDITS.md](CREDITS.md). Music: "Synthwave House Loop" by Fupi (CC0). Sound effects: Kenney Sci-Fi Sounds (CC0).