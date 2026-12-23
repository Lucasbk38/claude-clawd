# clawd

A Claude Code mod: Clawd lives in a small landscape above your prompt, and does things while Claude works.

![Clawd reading, coding, fighting a bug, playing chess, building a snowman, playing ball, dancing and sleeping](docs/scenes.png)

- **While Claude works** he codes, builds or fights bugs. The scene often follows the tool in use: he reads while files are read.
- **Between tasks** he reads, fishes or shovels snow, or friends come by to play chess, sit at the campfire, throw a ball or dance.
- **After five minutes without work** he sleeps. Click him: he hops.
- **The landscape** has mountains, trees and clouds, with day, dusk and night by your clock, snow in winter and a string of lights in December.
- **His outfit** changes with the season, every half hour.

## Install

At the prompt of a terminal session:

```
/plugin install clawd --marketplace Lucasbk38/claude-clawd
```

From a shell: `claude plugin install clawd --marketplace Lucasbk38/claude-clawd`.

## Commands

| Command | What it does |
| --- | --- |
| `/clawd` | lists the scenes and the outfits |
| `/clawd chess` | plays a scene now |
| `/clawd santa` | keeps an outfit |
| `/clawd auto` | goes back to seasonal outfits (default) |
| `/clawd off`, `/clawd on` | hides him, brings him back |

## Good to know

- Terminal only, with 24-bit colour. He takes 8 rows, 6 in a low window.
- He stops moving in an unfocused window, and stands still when Claude Code's reduced motion is on.
- He only watches which tool is running. He costs no tokens and sends nothing anywhere.

## Draw your own

Pictures are rows of letters, one letter a pixel, with the colours of `hooks/canvas.ts`. Outfits are in `hooks/skins.ts`, scenes in `hooks/acts.ts`, the landscape in `hooks/scenery.ts`.
