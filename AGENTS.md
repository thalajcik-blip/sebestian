# Šebestián · S almárkou na cestách

Shared working guide for Codex and Claude Code. This directory is the root of
the standalone **thalajcik-blip/sebestian** repository. Check `git status -sb`
and `git remote -v` here before editing, especially if your session started in
another workspace. The game publishes to [GitHub Pages](https://thalajcik-blip.github.io/sebestian/).

Keep player-facing text, subtitles and narration in Czech, including diacritics.
Use English for code comments. The setting is an imagined Moravian village.
Keep fictional dialogue distinct from historical claims in the journal.

## Run the right chapter

Use Node 22 to match CI. Run `npm ci --ignore-scripts` on a fresh checkout or
after dependency changes. Serve this directory over HTTP:

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

| Local URL | What loads after pressing Start |
| --- | --- |
| [/?chapter=1](http://127.0.0.1:8080/?chapter=1) | Spring 1844, the living rosary story, via `spring.js` |
| [/?chapter=1&touch](http://127.0.0.1:8080/?chapter=1&touch) | Same story with touch controls on desktop |
| [/?chapter=2](http://127.0.0.1:8080/?chapter=2) | Summer 1845, the three oak crosses, via `summer.js` |
| [/?chapter=2&ukol=3](http://127.0.0.1:8080/?chapter=2&ukol=3) | Same chapter with the first three tasks done (0 to 8). Leaves the save alone |
| [/](http://127.0.0.1:8080/) | Chapter 3, autumn 1847, the farmyard and departure path via `main.js` |
| [/?harmonika](http://127.0.0.1:8080/?harmonika) | Bench shortcut in the departure path |
| [/postava.html](http://127.0.0.1:8080/postava.html) | Character preview |

There is no bundler. `index.html` sets the chapter and maps Three.js to local
`node_modules`. `menu.js` selects the entry module and loads `spring-home.css`
for chapter 1. Keep pointer lock and audio activation in the Start click
before the first await. Reuse existing import suffixes such as `menu.js?may`.
Different URLs create separate module instances, including their shared state.

## Where to edit

| Area | Start here |
| --- | --- |
| Chapter 1 scene loop and story progression | `spring.js`, then `spring-morning.js` for interactions, prompts and transitions |
| Chapter 2 | `summer.js` for the scene loop and the light of each part of the day, `summer-day.js` for tasks, phases, panel and progress, `summer-road.js` for the road to Tvarožná, the field and the pit, `summer-pledge.js` for the sheet with twelve names, with the signatures as SVG paths in `summer-signatures.js`. `summer-forenoon.js` holds the morning and forenoon scenes with their lines and script times, `summer-wagon.js` the wagon, the pair of horses and the wreath (the wheel at `wheelAt` carries the wear the carter looks at), `summer-braid.js` for Marianna's hands at the wreath (they follow the rim, so move the wreath and the hands come along; `garland.grow()` also turns the growing end to her right hand), `summer-wreath.js` the game of binding the wreath with Marianna (its result `{pattern,ribbon}` is saved as `wreath` and goes through `early.bind()` to `bind()` of both wreaths, in her lap and on the cross; blue and red flowers still come only from the stubble pastime), `summer-map.js` the map minigame, where the player leads the wagon along `ways`, past one flooded ford (`fords`) and one road of mud (`bogs`), and pulls a sheet over the sack when rain comes. It opens with its rules, the first leg teaches the sheet alone and stops the horses until it is on, later `drift()` sends a shower after the wagon on every leg, so a warning always means rain. Whoever ignores the sheet must lose some sacks: play it both ways after changing speeds. `summer-scenes.js` is the engine for dialogue, films, camera and people in this chapter. `summer-afternoon.js` holds the lads, the children and the raising of the oak cross, with `summer-labour.js` for men at work (`a.work({drop,stoop,hands,walked,stride,…})` bends knees and back, plants the boots and leads the hands to points in the world, `a.work(null)` ends it, and `a.stroll(gone)` is a walk with bending knees, ended by `null`; `a.walk(phase,amount,cycle)` is the walk itself, `pace()` in this file: one turn of the phase covers `cycle` metres in two steps, call it after `stand()`), `summer-carpenter.js` for the curls, whiskers, wrinkles and stout figure of the carpenter, `summer-logs.js` for the two felled oaks, `summer-timber.js` for the big oak cross itself (shape, grain and `armAt`, also used by the closing film), `summer-carter.js` for the carter's look, `summer-lads.js` for the feast day costumes, hats, hair and footwear of the four lads (one entry per lad in `costumes`), `summer-hands.js` for their jointed hands (`hand.hold('loose'\|'rope'\|'bowl')`, `hand.turn()` leads a wrist; the carpenter wears them only while he takes his cap off, pose `'brim'`), `summer-answers.js` for the two-answer talk, where only the lad who asked replies to a wrong answer and `summer-cross.js` for the cross, its ropes and the plumb line, the ladder and the peg for the wreath. A man takes a rope with `a.work({hands,along})`, where `along` is the direction of the rope in each fist, once `roped()` has given him jointed hands. The carpenter shovels the same way in `throwing()`: `dig` holds both hands from his own place, keep them in front of his belly and within reach. `haul()` returns the points of the rope in the first man's fists and `cross.tie()` runs the rope through them, so it never bends in the air. Šebestián climbs through the last argument of `player.reach()`, which places both feet and the left hand. `summer-evening.js` holds the tavern talk with Jakub and the prayer by the cross, `summer-inn.js` the tavern room at y=70, `summer-guests.js` the looks of Jakub, the keeper and the three guests (one entry per man in `people`: build, hair, whiskers, hat, belly), `summer-films.js` the opening and closing film and the ending card (its shots dissolve through `#filmStill`, a copy of the last picture), `summer-seasons.js` the winter and the spring cross in two small landscapes (`timber(shape)` gives each cross its own ends and wood, `grow()` from `orchard.js` its trees), `summer-trail.js` the footsteps for those who follow Šebestián. A film is one step whose shots bring their own light. In the evening exactly two point lights are visible: hide the tavern's before showing others. The step `tesar` is saved but not shown in the panel: the cross stands and waits for its wreath. `village()`, `countryside()`, `orchard()` and `spring-garden.js` take a summer variant |
| Chapter 2 finds, pastimes and cards | `summer-finds.js` with models in `summer-find-models.js`, `summer-joy.js` for the six pastimes, `summer-swallows.js` for the row on the ridge, `summer-history.js` for the nine history cards. `summer-house.js` puts the parlour at y=50 and the empty classroom at y=90, reusing `roomSet()` from `spring-room.js` and `classroom()` from `spring-school.js`. A spot in the parlour needs `inside:true`, others are ignored there. `summer-voice.js` plays the recordings `chapter-two-*.mp3`: list a file in `files`, then give a step `voice:[name,from,to,decibels]` and its `end` from `length()`, pass the same list to `tell()`, or put it fourth in a single line of a step. Only `opening` is awaited during loading, `rest()` fetches the others during play in the order of `files`, and a line whose file is late joins in at the right second. `summer-sounds.js` plays recorded sounds beside the voices, once or in a loop: `voices.effects.start(name)` returns the function that fades it out. `summer-choice.js` shows a question with buttons, `summer-steering.js` the two arrows shared by the plumb line and the horse game (the class `wanted` lights the button that helps), `summer-heave.js` the three pulls of "Hej – rup!" that raise the oak cross and the gusts at the plumb line. The swallows are counted in three rounds, `plan()` in `summer-swallows.js` draws up who lands, leaves or only flies by, and the last round always ends with the 14 that sit there all day. `summer-pears.js` is the pear turned in the hand: its close-up models with their marks, the hole that always starts on the far side and the worm that looks out once the pear is held still. A step with buttons on the screen needs `mouse:true`: `summer.js` then frees the pointer for the whole step and takes it back after. The way through the barn is a pair of short scenes in `summer-day.js`. The horse game opens with its rules and ends with a result and another go |
| Horses | `horse.js` is the shared horse: `await stable()` during loading, then `horse(scene,[x,z],{coat,mane,sock,points,blaze,white:[…]},phase)`. It returns `update(dt)` with `walk(phase,amount)` (one turn per `stride` metres, hooves do not slip), `drink(f)`, `harness(on)`, `chin` and `root`. `summer-wagon.js` uses two. The body is `horse.glb`, rebuilt by `node horse.mjs` (about 25 s) from muscles as distance fields, its vertex colours are masks for the coat |
| Chapter 2 look | `summer-dusk.js` for the evening: lit home windows (sprites and glowing planes, no lamps) and chimney smoke, dark in the closing shot of the last window through `lamps.userData.last`. `evenfall(scene,more)` takes further panes, as chapter 1 does for the school. The orange horizon and stars are the summer variant of `sky()` in `countryside.js`, `sun.userData.air` thins the baked haze in `post.js`. `summer-linen.js` dresses Šebestián in linen with folds, seams, cuffs and a collar, passed to `walker()` as `dress`; chapters 1 and 3 keep the plain clothes. The standing trees wear `oakBark()` from `summer-logs.js` through the last argument of `orchard()`. `furnish()` in `summer-inn.js` holds the jugs, bread, stove, hats and saints of the tavern |
| Tavern front with lit windows | `tavern.js`, used by chapters 1 and 2. The departure path paints its own through `folk.js` |
| Stone cross by the bell tower (all chapters) | `wayside-cross.js`, built by `village()`, with flowers in the jugs by season. Its corpus is `crucifixModel(true)` from `spring-crucifix.js`, which without the argument is the cross in the parlour. `oldCross` is its place |
| Timber barn (all chapters) | `barn.js` for the planks, gates and weathered wood. Its core, eaves and thatch slabs come from `world.mjs`, which needs a bake |
| House, lunch and pond | `spring-room.js`, `spring-home.js`, `spring-lunch.js`, `spring-pond.js`, `spring-regatta.js` for the boat race, `spring-shore.js` for the reflecting water, bank and shoreline plants |
| On-screen pill to a place | `road-pin.js`, used by `journey.js` for the road out and by `guide()` in `spring-morning.js` for the way to the children after school |
| Pictures loaded ahead (all chapters) | `pictures.js`, always imported without a suffix. A texture on a wall or prop goes through `pictureMap(url,anisotropy)`, called while the chapter loads: the game waits for it, so no frame hangs empty. Pictures in dialogs, memories and journals are listed with `ahead(files,turn)` and arrive quietly during play. Never start loading a picture in the moment its scene opens |
| Buttons in the top right corner | `hud-stack.js` for the desktop column, order and look in `journey.css`. Touch keeps its own places |
| Children (all chapters) | `spring-children.js` joins the body and moves it, `spring-girl.js` holds the shared face, arms and Kačenka's hair and costume, `spring-boy.js` Jeník's. Colours come from `look`. `walk(phase,amount)` takes one turn of the phase for two steps and shifts the weight from side to side, `walk(0,0)` ends it. `hold(true)` closes both hands around a staff, `lift(true)` holds out the right hand and `grip` is the point between its fingers |
| Chapter 1 look | `spring-decor.js` for the classroom (limewash, wall chart, hats, sun through the window by day, candles after `evening()`) and the writing corner by the chest in the parlour, both shared with chapter 2. `spring-roses.js` draws the roses of the opening film on a canvas in `#film`, its times come from `intro` in `spring-morning.js`, and `painting` takes a file name from `journal-art/` to show before the roses. Evening light, lit windows, bark and linen come from the chapter 2 modules `summer-dusk.js`, `summer-logs.js` and `summer-linen.js`. In the closing film he carries a lantern with a third point light |
| A place he cannot leave | `unstuck.js`, called by `spring.js` and `summer.js` while nothing is staged, moves him to the nearest free ground when a scene ends inside an obstacle or a person. Still give `land()` a place nobody stands on |
| Neighbours | `visits()` in `spring-visits.js` |
| Chapter 3 autumn | `autumn.js` for fallen leaves, warm haze and smoke; it returns `light(low,haze,open)` for the films (`low` turns the sun and sky golden, `open` stops the haze from whitening the open fields) and `dim(f)` for the candlelit chapel. Yellow crowns come from `turned` in `orchard.js`, the ploughed fields and the golden sky from `countryside.js` |
| Chapel under the bell (all chapters) | `chapel-decor.js` for the stencilled border, pictures, cloth, candles, wreath and flowers. The interior is the same everywhere, `seasons` changes only the wreath, the flowers and the gifts on the altar. It returns the flicker of its candles for the scene loop. Chapters 1 and 2 paint the candlelight on the wall, only chapter 3 has a lamp there, in `prayer.js`, which holds the prayer and its two cameras. In spring the middle of the altar stays free for `bouquet` from `spring-garden.js` |
| Shirt collars of the village people | `collar.mjs`, used by `tomas.mjs` when it builds `tomas.glb`, where it is the mesh `collar`. It lies on the shirt and on the waistcoat of `villagers.js`. Whoever wears a scarf or a festive collar hides it with `part('collar').visible=false`. After a rebuild change the suffix of `tomas.glb` in `tomas.js`, `menu.js` and `postava.html` together |
| Beards of the village men | `beard.js`, called by `villagers.js` with `look.beard`, `look.hair` and `look.whiskers` (`{style:'full'\|'chops'\|'moustache',length,wax,fine,color}`; with `shaven:true` whiskers still grow). Locks grow from the skin of the face, start in the hair at the temple and move with the mouth. Šebestián's own beard and the whiskers that lead his hair into it are in `sculpt.mjs` |
| Chapter 3 people and films | `autumn-people.js` for the shawl, the sheepskin waistcoat and the loaf Marianna hands over (`loaf()`: in her hand, on the bench, then on the packed case). `autumn-films.js` holds the shots of the opening and closing film, `chapter.js` plays them. A shot has `at`, `enter`, `move(t,p)` for Šebestián before he is posed, `view(t,cam,p,…)` and `leave`. The farewell recording starts after `lead` seconds of silence |
| The 15 cards | `letters()` in `spring-letters.js` for sorting and the quill, `#mysteries` in `spring-mysteries.css` |
| Chapter 1 journal and eight finds | `find-journal.js` is the book itself, shared with chapter 2, where an entry without a painting shows its name. `journal-note.js` is the slip of paper for a new find in all chapters. `spring-finds.js`, their models in `spring-find-models.js`, transparent paintings in `journal-art/spring-*.webp`. The departure path has its own `journal.js` and `discoveries.js` |
| History cards | `history-card.js` is shared. Texts are in `chapter-2-hints.js` for the departure path (a card may carry its own `source` and `period`; without them it shows Jančík and the period of the chapter), texts and places for chapter 1 in `spring-history.js`. The album (`album.js`, shared with chapter 2) holds memories only, chapter 1's pages are in `spring-home.js`. A picture marked `true` in `summer-forenoon.js` or `summer-afternoon.js` shows its caption until the painting is in `journal-art/` |
| Chapter 1 optional chores | `spring-joy.js` for flowers, eggs and grafts, `spring-water.js` for the poured water, `spring-ladder.js` for the nailing minigame, `spring-garden.js` for the orchard and props |
| The three grafts (all chapters) | `grafts.js` holds their places and `youngTree(scene,x,z,i,year)` for 1845 and 1847, `graft()` in `spring-garden.js` the whips of spring 1844. Grafted in 1843, they grow from about 1.4 m over 2.1 m to 3 m with the first apples. In chapter 3 nobody can walk behind the barn, so `lateOrchard()` shows them, the fence and the grass only in the shot at 25.2 s of the opening film |
| School and finale | `spring-lesson.js`, `spring-school.js`, `school-pupils.js` for the morning class, `spring-gathering.js` for the evening members and their seats, `spring-teacher.js` for his moustache and spectacles, `school-exterior.js`. Tavern painting lives in `folk.js` |
| Chapter 1 sound | `spring-score.js` loads and splices `chapter-one-*.mp3`. Only the intro is awaited, `rest()` fetches the others during play in the order of `lengths`, whose seconds must match the files. Scene modules supply timed lines and fallback durations |
| Recorded sounds shared by all chapters | `recordedData` in `sound.js` lists the `sound-*.mp3` files: well, water, steps, gate, page and quill everywhere, claps, stove, pond and daytime parlour in chapters 1 and 2, the classroom, evening gathering, breath, ducks and hammer in chapter 1, the axe, apples, keys and purring in the departure path. Quiet loops go through `ambience()`. Chapter 2 has its own music, `chapter-two-music.mp3`, looped in `pastoral.js`. Music is silent indoors: `audio.update` gets `room` there. `audio.outdoors(0)` shuts out wind, birds, hens, cat and bell, as in the tavern of chapter 2. Each holds several takes at fixed offsets, noted beside the function that plays it. The synthesized version stays as the fallback |
| Loading screens | Chapter 3's picture is the SVG in `index.html`, `menu.js` swaps in the files `loader-spring-*.webp` and `loader-summer-*.webp` for the other two. The walkers are sheets of 8 frames in one row, set in `menu.css` with the shape of one frame |
| Chapter dialog on the title page | `chapters.js` and `chapters.css`, loaded by `menu.js` for both chapters |
| Settings: detail levels and volumes | `settings.js` holds the levels, automatic choice and gain nodes, always imported without a suffix. `settings-panel.js` is the dialog. `shadows.js` caches the shadows of whatever stands still, `strands.js` thins hair. Connect new sounds to a `volume()` bus, not to the master |
| Progress | `save.js` keeps one slot per chapter. When a chapter 1 task gains state, extend `save()` and `resume()` in `spring-morning.js` together |
| Shared controls and rendering | `walker.js`, `touch.js`, `view.js`, `post.js`, `village.js` |
| Journal and history cards | `journal.js`, `history-card.js`, their CSS and `journal-art/` |

Search for callers before changing a shared module. Preserve the existing
interaction flow when adding a scene, including how prompts refresh, when
movement is blocked and how control returns after a skip or dialog close.

## Performance rules for new scenes

The game also has to run on older Android tablets. Follow these rules for every
new scene, prop or character in either chapter.

- **Shadows** — `shadows.js` caches the shadows of everything that stands still,
  including grass and other small plants, and redraws that layer only when
  something in it changes. Never turn on `shadowMap.autoUpdate` or request a full
  redraw each frame. Do not nudge, rescale or toggle `visible` on still objects
  every frame, because each change redraws the whole cached layer. An object that
  keeps moving is drawn separately every frame, so keep its mesh count and
  triangles low. Set `castShadow=false` on details whose shadow nobody can see.
- **Prepare scenes during loading** — The number of visible point lights is part
  of every lit shader. When a scene adds lamps, count all point lights visible at
  that moment, including those outside the room, and add the total to
  `draw.warm(...)` in `spring.js` or `main.js`. Reuse existing materials, since a
  new kind of material also needs a new shader. Load textures, models and sound
  before the player can reach the scene.
- **Loading** — `fetchAhead()` in `menu.js` starts the largest files on the Start click. Keep its URLs, suffixes included, the same as in the modules that load them. Never await a recording that is not heard right after Start, and fetch sounds with low priority.
- **Detail levels** — Take limits from `quality()` or `onQuality()` in
  `settings.js` and make the scene work on all three levels. Submit repeated
  plants and props as instances through `submit()`. A new mirror must respect
  `quality().mirror`, where 0 means no reflections.
- **Check** — Enter and leave the scene on Nízké and Vysoké. Look for a stall at
  the cut, shadows left behind by moving objects and WebGL warnings in the console.
  Report whether it was tried on a real tablet.

## Checks for common changes

- **Dialogue** — When replacing a recording, check the splice points, subtitle
  times, speaker animation and fallback duration together. Test pause/resume,
  mute and skip. Visit the neighbours in both orders to hear both versions
  of the man's conversation. For the finale, check that the camera moves to
  the lit tavern on “Jenom v šenku…” between `innCue` and `replyCue`.
- **Rosary cards** — `journal-art/mysteries/1.jpg` through `15.jpg` follow the
  `mysteries` array, with one-based filenames. Groups of five are radostná,
  bolestná and slavná. The zero-based `order` array only controls presentation.
  Keep illustrations unframed with `object-fit: contain` and
  `mix-blend-mode: multiply`. Try a wrong basket, help, all 15 placements and
  the final grid. Close the dialog and verify the next prompt. Completion
  requires the dialog to be closed.
- **Models and lighting** — See [README.md](https://github.com/thalajcik-blip/sebestian/blob/main/README.md) for generation details.
  Edit `sculpt.mjs` and run `node sculpt.mjs` to rebuild `kubinek.glb`, which
  `compress.mjs` packs with meshopt. `tomas.mjs` does the same for `tomas.glb`,
  whose head also shapes the villagers and must keep its vertex order. Preserve
  mesh names used by `walker.js`. For baked layout or sunlight changes, run
  `sh bake.sh` with Clang C++17 and review `world.json` and `light.bin` together.
  Runtime decorations alone do not require a bake.

## Verify and publish

1. Run `node --check` on each changed JS or MJS file and `git diff --check`.
   There is no npm test script. Exercise the affected flow in a WebGL2 browser,
   including entry and exit. Check console errors and failed network requests.
   Test both entry points for shared changes. For UI changes, check desktop
   and touch layouts in portrait and landscape. Report any untested paths.
2. Keep asset URLs relative to the game under `/sebestian/`. Check case and
   spelling. [pages.yml](https://github.com/thalajcik-blip/sebestian/blob/main/.github/workflows/pages.yml) copies an explicit set
   of files into `site/`. It includes `journal-art/` and `minivoice/` recursively,
   but only selected root JPEGs and MJS files. Update the copy step when a new
   runtime file would be omitted. Keep original exports outside the published set.
3. Commit or push only when requested. Scope staging and commits to explicit
   paths and leave other changes alone. A push to `main` triggers **Publish game**.
   After a requested push, check the workflow for that commit, then verify the
   [live chapter](https://thalajcik-blip.github.io/sebestian/?chapter=1) and
   changed assets on Pages.
