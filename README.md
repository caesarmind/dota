# LANcients

A 5v5 lane battle in 3D, in the style of DOTA. It runs in the browser, one computer on your network hosts it, and bots fill
the empty seats. The host needs nothing but one file, the [ready-to-run program](#the-ready-to-run-program), or this folder and
[Node.js](https://nodejs.org) 20 or newer. Players only need a mouse, a keyboard and a browser from 2023 or later.

![A team fight](docs/fight.jpg)

## The ready-to-run program

The whole game in one file. No Node, no installation, no internet: start it, and the game opens in your browser.

| Your computer | Download | How to start it |
|---|---|---|
| Windows 10 or 11 | [`LANcients-windows-x64.zip`](https://github.com/xsoroton/dota/releases/latest/download/LANcients-windows-x64.zip) | Unpack, double-click `LANcients.exe` |
| Mac with an M chip, macOS 13 or newer | [`LANcients-macos-apple-silicon.zip`](https://github.com/xsoroton/dota/releases/latest/download/LANcients-macos-apple-silicon.zip) | Unpack, double-click `LANcients` |
| Mac with an Intel chip, macOS 13 or newer | [`LANcients-macos-intel.zip`](https://github.com/xsoroton/dota/releases/latest/download/LANcients-macos-intel.zip) | Unpack, double-click `LANcients` |
| Linux, any distribution | [`LANcients-linux-x64.zip`](https://github.com/xsoroton/dota/releases/latest/download/LANcients-linux-x64.zip) | Unpack, run `./lancients` in a terminal |
| Raspberry Pi 5, other ARM computers with a 64-bit system | [`LANcients-linux-arm64.zip`](https://github.com/xsoroton/dota/releases/latest/download/LANcients-linux-arm64.zip), [`LANcients-windows-arm64.zip`](https://github.com/xsoroton/dota/releases/latest/download/LANcients-windows-arm64.zip) | As above |

The program is not signed, so Windows and macOS ask before they start it for the first time. The `README.txt` in each file says what to click.
`--port=9000` chooses another port, `--no-browser` leaves the browser alone. So far it has been tried on Windows 11 and Linux with Intel processors.
The files for Mac and ARM are made the same way, but nobody has started them on a real device yet.

To make these files yourself, for example after a change, install [Go](https://go.dev/dl/) 1.27 or newer and run this in the folder of the game.
It writes all of them to `dist/`, on any system. The first time takes a minute or two:

```bash
go run ./tools/package
```

## Play on your own

Start the program above, or in this folder:

```bash
node server/index.js
```

Open <http://localhost:8080>, pick a hero and press **Play against bots**. This also works from inside WSL with a browser on Windows.

New to this kind of game? Tick *Buy items for me* and *Learn abilities for me* in the lobby, and choose *Easy* bots.

## Play over LAN

| The host uses | Start the game with |
|---|---|
| Anything, without Node | the [ready-to-run program](#the-ready-to-run-program) |
| Windows | double-click `play-lan.cmd` (needs Node for Windows) |
| Windows, from a WSL terminal | `./play-lan.sh` (runs the same Windows version of Node) |
| Linux, macOS | `node server/index.js` |

1. The first time, Windows asks whether LANcients (or Node.js) may be reached from the network. **Allow it.** If your network is marked as
   "public" in Windows, allow public networks too.
2. The window and the lobby show the address for your friends, for example `http://192.168.1.20:8080`. They open it in a browser.
3. Everybody takes a seat and picks a hero. The first person in the lobby is the host and starts the match. Bots can fill the gaps.

**Friends cannot connect?** Windows remembers a "Cancel" in that first question as "block". Open *Windows Security > Firewall &
network protection > Allow an app through firewall > Change settings* and tick both boxes for *LANcients* or *Node.js JavaScript Runtime*.
Guest Wi-Fi networks often keep computers apart on purpose; use the normal network.

**Why not simply start it inside WSL?** WSL2 usually sits behind its own virtual network. Your own computer can reach it, others cannot.

The game has no passwords and no encryption. Use it in networks you trust and do not open the port to the internet.

To use another port, add `--port=9000` to any of the commands above.

## How to play

Destroy the enemy Ancient. Creeps march down three lanes; towers shoot whoever comes close, so let your creeps go first.
The **last hit** on a creep gives gold, being near a dying enemy gives experience. Spend gold in the shop, learn an ability on every level.

| Key | What it does |
|---|---|
| `W` `A` `S` `D` or arrow keys | Move the camera. So do the edges of the screen and the minimap |
| `Space` / `Y` | Back to your hero / let the camera follow your hero all the time |
| Mouse wheel | Zoom. Press it and drag to pull the map |
| Right-click | Move, or attack an enemy |
| `X` + click | Walk there and attack everything on the way |
| `Z` / `H` | Stop / hold position |
| `Q` `E` `F` `R` | Abilities, then click the target. Press twice to cast on yourself |
| `Shift` + ability | Learn or improve it (or click the **+**) |
| `1` to `6` | Use an item |
| `T` | Town Portal: teleport to an allied building. Press twice to go home |
| `B` | Shop. Right-click an item to buy it |
| `C` | Send the courier with the items from your stash |
| `G` | Fortify all buildings for a few seconds |
| `Shift` + click | Queue an order |
| `Alt` + click | Ping the map. Bots come to help |
| `Tab` / `Enter` | Scoreboard / team chat (`Shift` + `Enter`: everyone) |
| `P` / `Esc` | Pause / menu |

Used to the keys of DOTA? Choose *DOTA keys* in the menu (`Esc`): abilities on `Q` `W` `E` `R`, attack on `A`, stop on `S`, and the arrow
keys for the camera. The menu also has a slider for the camera speed.

**Your own keys:** menu (`Esc`) → *Change keys and mouse buttons*, also in the lobby under *Show controls*. Every action in the table can have two
keys, and a key can also be the middle mouse button, a side button or a turn of the wheel. For example, put an ability on a side button and
switch on *Quick cast*, then one press fires it at the cursor. On the ability buttons, `M3` is the middle mouse button, `M4` and `M5` are the
side buttons and `Wh↑` `Wh↓` the wheel. A key you give to something else is taken from what had it before. The left and right mouse button,
`Shift`, `Alt`, `Ctrl` and `Esc` cannot be changed. The browser remembers your keys, separately for each of the two layouts.

If your connection drops, just wait or reload the page: you get your hero back. A bot plays it while you are away.
People who join late can watch, or take over a bot.

## Picture and sound

Open the menu with `Esc`, or with *Menu* in the lobby.

| Picture | What it means |
|---|---|
| *Automatic* | Starts with what fits your graphics card, and goes down a step if the game stutters. This is the default |
| *3D, all details* / *medium* / *fast* | Less of everything from left to right: resolution, shadows, grass, leaves, glow |
| *Flat map* / *Flat map, fast* | The view from straight above. Also takes over by itself where a browser or graphics card cannot do 3D |

There are sliders for the music, the effects and the voices. If the heroes talk too much, switch off *Heroes talk*. *Spoken announcements* is the deep
voice that tells you about first blood, fallen towers and victory.

## What is in it

- 22 heroes with four abilities each, up to level 25. Every one is a 3D figure with its own stance, weapon and voice, swings back before a blow,
  has a gesture for each spell, and staggers when it is hit.
  Names and abilities come from Dota: Axe, Pudge, Sven, Earthshaker, Juggernaut, Sniper, Phantom Assassin, Drow Ranger, Crystal Maiden,
  Lina, Lion, Omniknight, Techies, Necrophos, Ogre Magi, Zeus, Wraith King, Tidehunter, Riki, Viper, Ursa and Luna.
  The last ten have figures and voices made up for this game from what their names and abilities promise, see below
- 86 items from Dota, half of them built from others, with a suggested plan for every hero
- Three lanes with towers and barracks, 16 jungle camps, runes, and Roshan, whose slayer gets a second life
- A river, two forests that look and sound different, sun and moon with shadows, spells that light up their surroundings
- Music that follows the match: calm by day and by night, drums when heroes fight near you. An orchestra plays it, note by note from real recordings
- 23 voices that speak more than 450 lines, and over 200 sounds mixed from real blades, fire, thunder and beasts. While the server runs, you can listen to
  all of them at <http://localhost:8080/client/sounds.html>
- Fog of war, day and night, wards, invisibility and detection. The server never sends you what your team cannot see
- Couriers, town portals, buyback, denying, super and mega creeps
- Everybody walks around units that stand in the way
- Bots that lane, last-hit, deny, fight, push, defend, hunt Roshan, shop and place wards, in four levels. *Brutal* is the only level that gets
  a bonus: 30% more gold and experience

![All 22 heroes](docs/heroes.jpg)

![The ten heroes with figures of their own](docs/new-heroes.jpg)

| Hero | Figure in this game | Abilities |
|---|---|---|
| Techies | A mole in a miner's helmet, with a barrel of powder and a lit bomb | Proximity Mines, Sticky Bomb, Blast Off!, Remote Mines |
| Necrophos | A plague doctor with a beak mask and a scythe | Death Pulse, Ghost Shroud, Heartstopper Aura, Reaper's Scythe |
| Ogre Magi | An ogre in a wizard's robe, candles on his club | Fireblast, Ignite, Bloodlust, Multicast |
| Zeus | A marble statue with a thundercloud on his shoulder and lightning on his cape | Arc Lightning, Lightning Bolt, Static Field, Thundergod's Wrath |
| Wraith King | An empty robe under a floating crown | Wraithfire Blast, Vampiric Aura, Mortal Strike, Reincarnation |
| Tidehunter | A hammerhead shark who swings a ship's anchor | Gush, Kraken Shell, Anchor Smash, Ravage |
| Riki | A hooded chameleon with two daggers | Smoke Screen, Blink Strike, Backstab, Cloak and Dagger |
| Viper | A yellow snake, coiled and ready to strike | Poison Attack, Nethertoxin, Corrosive Skin, Viper Strike |
| Ursa | A black bear with a golden constellation on his back | Earthshock, Overpower, Fury Swipes, Enrage |
| Luna | A rider who stands on a crescent moon | Lucent Beam, Moon Glaives, Lunar Blessing, Eclipse |

| Speed | Gold / experience | Buildings crumble from | Usual length |
|---|---|---|---|
| Classic | ×1 / ×1 | minute 40 | 33-44 minutes |
| Quick | ×1.35 / ×1.45 | minute 40 | 29-41 minutes |
| Turbo | ×2 / ×2.2 | minute 15 | 21-28 minutes |

Half of all test matches between normal bots ended within these times. Once buildings crumble, they take more damage every minute, so no
match goes on forever.

**Not in it:** high ground (hills are only decoration), draft modes and bans, talents, neutral items, replays, saved statistics, touch controls. One server hosts one match at a time.

## For developers

The server simulates the whole match 30 times per second and sends each team only what it sees. Browsers send orders and draw.

| Folder | Content |
|---|---|
| `shared/` | Numbers and rules both sides need: heroes, abilities, items, map. Start here to change the balance |
| `server/` | Web server, WebSocket, lobby, running match. `server/sim/` is the simulation and the bots |
| `cmd/lancients/` | The ready-to-run program. Written in Go: it serves the files, holds the connections, and runs the lobby and the match from `server/` as they are, with a JavaScript engine built in. [Why it is done this way](docs/run-without-node.md) |
| `client/` | Interface and input. `view3d.js` and `magic.js` draw the match and the spells in 3D on top of a small WebGL2 renderer in `client/gl/`; `renderer.js` and `fx.js` are the flat map |
| `client/sound/` | The finished sounds, voices and music as `.bank` files, and what the heroes say (`lines.js`). `client/audio.js` decides what to play |
| `test/` | `node --test "test/*.test.js"` runs all tests, `go test ./...` those of the ready-to-run program |
| `tools/sculpt/` | Describes all 3D models. After a change, `node tools/build-models.js` writes them to `client/models.bin` (about 15 seconds on 16 cores) |
| `tools/sound/` | Recipes for all sounds, notes of the music, directions for the voices. `node tools/build-sounds.js` makes the `.bank` files from them. This needs recordings and a speech model that are not part of the project: [how to](tools/sound/README.md) |
| `tools/package/` | `go run ./tools/package` makes the ready-to-run files for all systems, `go run ./tools/package windows-x64` just one |
| `tools/` | `node tools/simulate.js` plays a bot match in the terminal, `tools/batch.sh 192 hard` plays many on all cores and prints win rates |

Everything about the last ten heroes is in files called `originals`: data in `shared/originals.js`, behaviour in `server/sim/originals.js`, spells in 3D
in `client/originals3d.js`, on the flat map in `client/originals2d.js`, sounds in `tools/sound/originals.js`. To add a hero, extend these files, write what they say
into `client/sound/lines.js` and how into `tools/sound/cast.js`, tell bots when to use the abilities in `server/sim/botskills.js`, give the hero a body in `tools/sculpt/heroes/`, add it to `tools/sculpt/index.js` and run
`node tools/build-models.js <name>`. How heroes stand, strike and cast is in `client/gl/stances.js`. The tests say what is still missing. An ability can have charges instead of a cooldown: see `charges` and `restore` in *Shrapnel*.

In the code the heroes and abilities have names of their own: `korgath` is Axe, `morg` Pudge, `aldric` Sven, `terrok` Earthshaker, `ryuken` Juggernaut, `boltz` Sniper,
`vesper` Phantom Assassin, `sylara` Drow Ranger, `elsyn` Crystal Maiden, `ignia` Lina, `maleth` Lion, `thalia` Omniknight, `kettle` Techies,
`mycel` Necrophos, `hulda` Ogre Magi, `straw` Zeus, `tallow` Wraith King, `barnacle` Tidehunter, `zilk` Riki, `bryony` Viper, `grimbrok` Ursa,
`hopscotch` Luna. What players see is in `shared/heroes.js` and `shared/originals.js`: to rename a hero or an ability, change its `name` there. Items work the same way in `shared/items.js`.
Roshan (`behemoth`) and the forest creatures have their names in `server/sim/creeps.js`, the teams in `shared/constants.js` (`DAWN` is the Radiant, `DUSK`
the Dire).

While the server runs, <http://localhost:8080/client/viewer.html> shows every model from all sides, with its movements. [docs/3d-options.md](docs/3d-options.md) explains why the 3D
view was built this way.

## Licence and credits

The code, models and music are under the [MIT licence](LICENSE). It does not cover the following, which belong to others:

- The names of all heroes, abilities, items, teams and creatures, and the shapes of the first twelve heroes, follow Dota, which began as a free map for
  Warcraft III. They belong to their owners (Dota is a trademark of Valve), and the MIT licence gives you no rights to them. The figures, voices and
  texts of the last ten heroes are original to this project and under the MIT licence like the rest of it
- The recordings that sounds and music are made of come from many people who gave them away for any use (CC0), and the singers of the choir from a SoundFont
  under the MIT licence. Everybody is named in [client/sound/CREDITS.md](client/sound/CREDITS.md). The voices are made up by the speech model
  [Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS) (Apache-2.0) from written descriptions; no real person was imitated
- The ready-to-run program contains the JavaScript engine [Ekuma](https://github.com/hajimehoshi/ekuma) by Hajime Hoshi (0BSD) and parts of
  [Go](https://go.dev) (BSD). `LICENSES.txt`, which comes with it, has all texts
- Icons by Lorc, Delapouite and contributors from [game-icons.net](https://game-icons.net), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)
- Fonts [Cinzel](https://github.com/NDISCOVER/Cinzel) and [Barlow Condensed](https://github.com/jpt/barlow), [SIL Open Font License 1.1](https://openfontlicense.org), licence texts in `client/fonts/`

All models are made by the code in this folder, the music was written for this game. No files are copied from Dota or Warcraft III.

A free, independent hobby project, not affiliated with or endorsed by Valve.
