# Development notes

Plain JavaScript modules, no build step. GitHub Pages publishes the `main` branch. Its only change is to write the commit number into `version.txt`, which the home page shows next to `VERSION` (in `js/ui/home.js`). That needs Pages' standard Jekyll build, so do not add a `.nojekyll` file.

```
npm start    # http://localhost:8080
npm test     # scoring and content tests (Node 20 or newer)
```

| File | Holds |
|---|---|
| `js/stations/index.js` | The list of open stations. The home page and the router read it |
| `js/stations/trauma.js`, `medical.js`, `bvm.js`, `cardiac.js`, `bleeding.js`, `longbone.js`, `joint.js` | A station: steps, critical criteria, recommended order, every action, the examiner's instructions |
| `js/stations/*-scenarios.js` | Its scenarios (setup, replies, what counts, what is dangerous) and Quick review questions |
| `js/engine.js` | One attempt: what is due, what an action earns, critical criteria, the report. No DOM |
| `js/store.js` | Progress in localStorage (`ems.v1`), the review schedule (today, 1, 3, 7, 14 days) and one unfinished run per station |
| `js/art/body.js` | The manikin outline, tap regions, zoom boxes, and the middle line of each limb (`limbAt`) |
| `js/grade.js` | Judges the hands-on skills: checks, suction, bagging, CPR, pads. Pure functions. All limits are in `LIMIT` at the top |
| `js/ui/skills.js`, `live.js` | Screens for those skills |
| `js/ui/suction.js`, `oral.js` | Suction (assemble, vacuum check, insert, suction) and the oral airway (measure, insert) |
| `js/ui/limb.js` | Screens for one limb: tourniquet, splint, ties, position of function, sling, swathe |
| `js/ui/measure.js` | Blood pressure gauge, pulse and respiration counting |
| `js/ui/handoff.js` | The verbal report |
| `js/ui/*` | Other screens (Preact with htm, in `vendor/`) |

## Rules the design follows

- One clean manikin outline. No scene pictures, clothing, wounds or equipment drawings. The scenario exists only in the examiner's words.
- The setup never gives away what the candidate has to ask for.
- Yellow always means "here, now". Blue is what you say. Green is earned. Red is critical.
- Lists are shuffled on every run, so position is never a clue.
- Large type.

## Scoring

- Practice and Learn enforce `SEQUENCE`. Steps inside one group can go in any order.
- Exam blocks nothing. Points follow the sheet. Order fails a station only through the PPE, scene safety and life-threats-first criteria; other late steps are listed in the debrief.
- Competence and affect (G10, G11, F10, F11) need a human observer and are never marked.
- Medical: history, focused exam and vitals share a `zone`, so they can be done in any order, as the state manual allows.
- Medical: `POOLS` are points earned by any fitting action (two related-symptom questions, five focused-exam checks). Scenarios list what fits.
- Medical vitals: the candidate measures a healthy person (`run.actual`, random per run) within the sheet's margins, then the examiner gives the scenario's numbers.
- Verbal report: one wrong line is noted, two or more fail the station (F9). That threshold is ours. The sheet only says "accurate".
- Each exam action adds the seconds in `cost` to the clock.

- Hands-on skills: an action with `skill` opens a screen, and `js/grade.js` decides which steps it earned. Practice keeps the right parts and asks for the rest again.
- `chain` lets one button stand for two moments (clear for the analysis, clear for the shock). `WINDOWS` are time limits between two actions. `NEEDS` are checks that have to come first.
- The state sheet gives these limits: 10 s for a check, 30 s of suction, 30 s to the first breath, 10 to 12 breaths, 2 volume errors, 10 s without compressions. It says only "immediately" or "timely" for compressions after the pulse check (we use 10 s), the shock (20 s) and compressions after the shock (10 s). Those three are ours.
- Suction: the 2020 sheet fails over 30 seconds. The 2018 manual says 15. The app fails at 30 and warns at 15. Children 10 and infants 5 seconds are the usual teaching, and the state protocol gives the same numbers for tube suctioning.
- Vacuum check: the national EMT curriculum asks for 300 mmHg. The sheet has no point for it, so Learn and Practice require it (`@vacuum`) and Exam only leaves a remark. The lower pressures some protocols list (80 to 150) are settings for soft catheters, tubes and children.
- The national curriculum moves the catheter side to side, many textbooks in circles. The app shows circles, on request.
- Oxygen: the state manual has the regulator on the tank and the tubing off, so Practice and Exam start there. Learn starts with a bare tank and adds cracking the valve and attaching the regulator. The order is the national oxygen sheet's: valve, pressure, leaks, tubing, flow. Only a missing part or a flow other than 15 costs the point (and B6); a different order leaves a remark. Bagging is handed to the assistant first (`@handoff`), and the 30-second break in ventilation is measured up to that moment.
- Oral airway: measuring is its own action (`@opasize`) and shares the one point with inserting. Accepted for an adult: tip up and turned 180 degrees at the soft palate, sideways and turned 90, or tip down over a tongue depressor. The right size changes from run to run.
- AED: pressing Analyze is a step the sheet does not score, because many AEDs start by themselves. After the shock, Resume CPR opens a screen that closes after 4 compressions, which are not graded, and the station ends; telling the assistant to resume earns the same point.
- Step 7 is earned by starting compressions, whatever their quality; rate and depth count in step 8 and recoil in step 10. The sheet words step 7 as "with adequate depth, rate and chest recoil", so this is more lenient on purpose. Starting within 10 seconds (steps 7 and 17) is our reading of "immediately"; later is an automatic fail.
- CPR length: 5 rounds in every mode. The rate is the average of each set of 30, so one slow press does not count against it. A mouse or a key is not a manikin, so 90 to 130 scores (`LIMIT.cprOk`); the goal stays 100 to 120, and the debrief says so when the average is outside it. A tap cannot measure force, so depth is judged by how long the press lasts.
- Learn and Practice copy the lights of the Prestan rate monitor, and Practice also its click at depth: red under 60, yellow 60 to 79, one green 80 to 99, two greens 100 to 120, flashing yellow over 120, dark when a press is too shallow. Prestan does not publish how many presses it averages; the middle one of the last seven gaps, and 5 a minute of slack around the two greens, are ours.

- Bleeding, long bone and joint: `chain` moments can have `from` and `until`, so the same button is the check before the splint or the one after it. A scenario can move, reword or drop actions (`actions`), which is how the arm and the leg share one station.
- Distances on a limb are in manikin units, 12 to the inch. The outline is 5 feet 9 inches tall.
- The tourniquet sits 2 to 3 inches above the wound and never on a joint (state protocols 4.10). From 1.5 inches it counts, and over 4.5 it counts with a remark. The sheet says only "timely", so the 60 seconds from direct pressure to a working tourniquet are ours. In Exam a tourniquet that does not hold can be done again while that time runs.
- A dressing, more gauze, raising the limb or an artery point cost only time. The state manual has the examiner answer that the wound continues to bleed.
- Long bone: the state manual allows the forearm or the lower leg, closed and straight, and rules out traction splints. The app teaches the position of function right after the splint goes on. The sheet lists it ninth, and any order counts.
- Joint: the state manual fixes the shoulder, and a sling and swathe as the only material.

- Unfinished runs: `run.snapshot()` keeps every call with its clock, and `Run.resume` does them all again. If a station has changed and the points come out different, the run starts over instead.

## Which scenarios

Connecticut does not publish its exam scenarios. Its manual asks for a different mechanism and a different chief complaint on every test day, and follows the National Registry's method. The Registry's guide says:

- Trauma: a mechanism that suggests multisystem trauma, a patient who at least moans, one airway, breathing or circulation problem, and one more soft tissue or bone injury. Its sample is a person thrown from a car with a flail chest, shock and a broken lower leg (`eject`).
- Medical: eight types. Respiratory, cardiac, neurological (stroke, altered mental status, fainting), allergic reaction, poisoning or overdose, environmental, childbirth, abdominal pain. The patient stays able to communicate. Its sample is a man with emphysema on home oxygen (`copd`).

Not covered yet: poisoning or overdose, heat and cold, childbirth, abdominal pain.

## Adding a scenario

Copy one in the station's scenario file and change it. The tests walk every scenario in every mode and fail on a missing reply, an unreachable step or a wrong score.

## Adding a station

Write `js/stations/<id>.js` and `<id>-scenarios.js` with the same exports as the others, add it to `index.js`, and it shows up on the home page. `META.random` puts it with the three that take turns as the fifth station.

## Recorded voice

"Read it to me" plays `audio/*.mp3`, one clip per station opening and scenario setup. After changing one of those texts, run `tools/voice.py`; a test fails until you do. If a clip is missing, the voice of the device reads instead. Replies during a run always use the device.

## When files are added

List them in `sw.js` and raise the `CACHE` name, or they will be missing offline.

## Updates

`js/version.js` compares the commit a tab started with to the newest `version.txt` and reloads on the start page or a station page, never during a run. The footer shows the commit the tab is running.

The openings are recorded (a woman's voice), and so is what the EMT says in Cardiac, BVM, Trauma and Medical (a man's voice, `emt-` files). In a hands-on step the words play as the screen opens, or at the end if the action has `sayLast`. All answers use the voice of the device; `SAY` in `js/ui/common.js` respells words it reads wrong.

The site is served at https://ems.kotarak.net/. `CNAME` holds that name; do not delete it.

The AED charging tone is `sounds/charging.mp3`, made by `tools/charging.py`. It plays after the voice says "Charging.", only with voices on. The air of the bag, in CPR and in both bag screens of BVM, is `sounds/bag-in.mp3` and `bag-out.mp3`, made by `tools/bag.py`; it plays with voices off too, like the thump. The thud of the shock is `sounds/shock.mp3`, made by `tools/thud.py`; it plays only when the shock is delivered.

The person button in the bar (`settings.trainee`) mutes only what the EMT says, and shows only in stations with those recordings (`SPOKEN`). The speaker button mutes every voice.

A scenario with `female: true` is drawn with the female figure (`js/art/body.js`); its limbs, tap areas and markers follow that outline. A test compares the flag with the wording of the scenario.

The lines of Trauma and Medical depend on the scenario (`linesOf` in `js/clips.js`), and only those of the current scenario are loaded. A reported vital sign is put together from two number clips (`emt-num-`); they cover every reading the examiner accepts. The verbal report is spoken line by line as you pick it. These files are not in the offline list, because there are many; the service worker keeps each one once it has loaded.
