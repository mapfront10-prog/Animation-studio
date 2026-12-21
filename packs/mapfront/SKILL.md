# Map Front pack

This is the style pack for every Map Front video. It follows `RULEBOOK.md`, so read that first.

## What it draws
- **Cast** (`src/cast.tsx`): Vance, Nadia and Kael, traced from `characters/*-sheet.jpg`.
  - Busts are cut-out puppets in a comic-illustration style. Head and body are separate layers, so the head nods and the faces swap whole. There are no jointed limbs.
  - Each has four faces: explaining, skeptical, shock, smirk.
  - Mouths move with the real voice track. Characters blink and breathe.
- **Sets** (`src/sets.tsx`): full-screen illustrated backgrounds.
  - `briefing` is the home set: the dark war room, with a wall screen and a glowing map table in front. Its `opts.board` is `us` or `world`.
  - `map-us`: a real US map with `opts.highlight` (state name to colour) and `opts.dim`.
  - `map-world`: a real world map.
  - Other sets: `street`, `store` (`opts.sign`), `barbershop`, `classroom` (`opts.board` lines), `mill`, `office`, `house`, `arena` (a crowd), `table` (props from above), `graph`, `hill`.
- **Items** (`src/items.tsx`):
  - `label`: a small-caps tag plus one big number. It can count up, and `until` takes it off screen.
  - `source`: the "SOURCE: OUTLET · DATE" line. It sits top-left, outside the camera.
  - `chip`: a place and date tag.
  - `pin`: a map pin, placed by `lon`/`lat` on `map-us`, or with `world: true` on the world map.
  - `prop`: an object drawing. Props: gum, soda, newspaper, pinball, certificate, coins, cash, book, snowball, bike, house, heart, reports, calendar, hourglass, piggy, ledger.
  - `networth`: the Buffett line chart, used in video 5.
  - `bars`: bars that share one scale, each with a direct label and a source line.
  - `stamp`: at most one per video.
- **Camera:** every shot is a hard cut. Inside a shot the camera does a slow `push` (the default), `pull`, `pan-l`, `pan-r`, `still`, or a custom `{from:[x,y,zoom], to:[x,y,zoom]}`.
- **Captions:** burned in, 2 to 5 words at a time, timed across each spoken line. Numbers show in yellow.
- **Sound:**
  - the voice track
  - the music bed `public/music/mapfront-bed.mp3`
  - a pop when labels and props appear
  - a whir when charts draw

  `python3 packs/mapfront/make_audio.py` rebuilds all the sounds.

## Scenes file
```json
{ "format": "mapfront", "composition": "MapFront", "title": "...", "gap": 0.28,
  "voices": {"vance": "aura-2-zeus-en", "nadia": "aura-2-thalia-en", "kael": "aura-2-apollo-en"}, "cast": ["vance", "nadia", "kael"],
  "music_file": "music/mapfront-bed.mp3",
  "scenes": [
    { "id": "L001", "speaker": "vance", "emotion": "curious", "vo": "One spoken line.",
      "shots": [ { "set": "briefing", "cam": "push", "opts": {"board": "us"},
                   "cast": [ {"who": "vance", "x": 760, "y": 930, "scale": 1.2} ],
                   "items": [ {"kind": "label", "tag": "AGE", "num": "11", "x": 1250, "y": 430, "at": 0.3} ] } ],
      "react": {"kael": "shock"} }
  ] }
```
- One scene is one spoken line, with a `speaker` and an `emotion` tag (curious, skeptical, alarmed, laughing, calm, serious or warm).
- The speaker's face follows the emotion. A listener's face comes from `react`, and `face` on a cast member fixes it.
- A scene with no `shots` keeps the previous picture. A shot's `at` cuts in partway through the line.
- Bust `x`/`y` is the bottom centre of the jacket. In `briefing`, use y 930 at scale 1.2 for close-ups, and y 905 at scale 1.0 for two-shots. Three-shots use x 480 / 960 / 1440 at scale 0.92.

## Make and check
- Builders live outside the repo (for example `build_05_buffett.py` with `mf_common.py`).
- `node core/scripts/timing.mjs film.json` estimates the timings, and `node core/scripts/validate.mjs film.json` runs the rulebook checks. These cover emotions, at most 3 characters, a new picture every 6 s or less, Kael speaking every minute, the host opening, the runtime, at most 1 stamp, and labels that overlap.
- Look at stills of every shot before pushing.
- The CI voice step (`vo_deepgram.mjs`) writes real timings and `vo_len`, which the captions and lip-sync use.

## Known gaps
- Deepgram can't act emotion, so the faces and captions carry it.
- Real source screenshots aren't automated yet, so each fact shows a source line instead.
