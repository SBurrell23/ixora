# Ixora

A 3D browser game. You crash in an alien jungle, learn twelve skills, work up a tech tree across seven zones and build a new ship to leave. The story takes about four and a half to five hours.

Play it at https://sburrell23.github.io/ixora/

## Run it locally

    npm install
    npm run dev        # http://localhost:5180

`npm run build` writes a static site to `dist/` that any web host can serve. Progress saves by itself in the browser.

| Input | Does |
| --- | --- |
| Click | Walk, gather, fight, talk, use |
| W A S D | Walk |
| Q, E, wheel | Turn the camera a quarter, zoom |
| Space | Press as the hand crosses the gold, for a bonus. The gold moves every time |
| F, R | Eat, recall to the crash site |
| T, M, I, G, K, L, Esc | Tech tree, map, pack, gear, skills, quests, settings |

Click any skill, task or recipe to have the arrow lead you to it.

## Layout

- `src/sim/`: the rules, with no graphics code. `data.js` holds every number and recipe, `quests.js` the story and tasks, `world.js` the fixed map, `game.js` the simulation and the guide, `bot.js` a simulated player.
- `src/client/`: drawing, interface, input, music and sound.
- `tools/blender/`: Python scripts that build every model. `art/` holds the `.blend` files, `public/models/` the exported ones. `npm run assets -- <pack>` rebuilds a pack. View them all at `/catalog.html` while the dev server runs.

## Checks

    npm test                      # rules, tech tree, saves, one full playthrough
    npm run playthrough           # simulated playthroughs with times per chapter
    node tools/bosses.mjs         # win rate for every boss
    node tools/check-world.mjs    # everything reachable, no way round the gates

With the dev server running, `node tools/shoot.mjs tools/shots/<name>.mjs` drives a real browser: `botplay` plays the whole story in the game client, `hands <chapter>` plays a chapter with mouse and keys only.
