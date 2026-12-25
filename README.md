# clawd

A Claude Code mod: Clawd lives in a small landscape above your prompt, and does things while Claude works.

![Every scene of Clawd, one picture each](docs/scenes.png)

- **While Claude works** he codes, builds or fights bugs, and plays too. The scene often follows the tool in use: he reads while files are read.
- **Between tasks** he does everything else, with friends when the game needs them. A scene comes back only after most of the others have played.
- **After five minutes without work** he sleeps. Click him: he hops.
- **The landscape** has mountains, trees and clouds, with day, dusk and night by your clock, snow in winter and a string of lights in December.
- **Other places** come in with a quick wipe: space, the seaside, indoors, a snowy slope, a stage and a sports ground.

## Scenes

`/clawd <name>` plays one now.

| Theme | Scenes |
| --- | --- |
| Work | `code`, `fight` (bugs), `build`, `read` |
| Sport | `ski`, `football`, `tennis`, `surf`, `skate`, `kart`, `boxing`, `ball` |
| Food | `raclette`, `fondue`, `pizza`, `campfire` |
| Adventure | `space`, `rocket`, `ufo`, `dino`, `pirate` |
| Show | `concert`, `magic`, `dance` |
| Quiet | `chess`, `fish`, `plant`, `shovel` (winter only), `sleep` |

In a narrow window, only the scenes that fit are picked; all of them fit in 60 columns.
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

Pictures are rows of letters, one letter a pixel, with the colours of `hooks/canvas.ts`. Outfits are in `hooks/skins.ts`, scenes in `hooks/scenes/` (listed in `hooks/acts.ts`), Clawd and the drawing helpers in `hooks/actor.ts`, the landscape in `hooks/scenery.ts` and the other places in `hooks/places.ts`.
