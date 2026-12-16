# Rolling Start

**[Play Rolling Start](https://btoro76.github.io/rolling-start/)** · [Controls](#controls) · [How to drift](#how-to-drift)

**Best played with an analogue controller** for finer steering and mid-drift corrections. Keyboard and touch controls are also supported.

Drive **#41** against 39 rivals. Start from the back in Quick Race or qualify for a starting position in Season.

![Redline #41 racing side by side with Nitro in the opening sweep at 360 Parkway](screenshots/parkway.jpg)

## Settings

Open **Settings** from the title screen (S or R1), Season, or the pause menu. Use the tabs or controller shoulder buttons to change sections, then the D-pad to move and adjust. Settings save locally. Changes to the gearbox, difficulty, realism and bonuses apply on the next start or restart. Driving controls, units, audio and the guide change on resume.

- **Racing** changes the qualifying and race pace of all 39 rivals. Easy, Normal, Hard and Expert use 93%, 100%, 102% and 104% of target pace. Normal preserves the original balance. Draft and slingshot scale their respective bonuses independently for everyone from 0% to 150%. At 0% slingshot the charge meter disappears. Records with custom pace or bonuses are separate.
- **Racing line** is optional on all five circuits. Follow the chevrons. Green means accelerate, amber means lift and red means brake. Cyan marks drift entry and hold, violet marks the release. The guide assumes a clear track. It responds to speed, realism and tire wear.
- **Controls** offers automatic device detection or a specific input, automatic or manual transmission, and mph or km/h. Touch supports simultaneous steering and pedals, camera, pause and manual gear changes.
- **Audio** uses the existing master sound and music levels and announcer switch.

Run `node tests/settings.test.cjs` to check saved settings, line continuity, driving cues, independent bonuses and qualifying pace.

## Realism slider

Serve this fork from a static HTTP server (for example, `python -m http.server 8000` from the repository root). Adjust **Realism** in **Settings → Racing** before starting a race or practice run.

- **0%:** arcade handling, with the strongest slingshot.
- **50%:** a mix of arcade and grip-limited handling, with more measured acceleration, braking and drafting.
- **100%:** speed-sensitive steering, lateral tire grip and cornering demand, longer braking distances, less drift assistance, stronger wall penalties and competitive opponents with the same draft and slingshot limits as you. The gap-based pace adjustment fades out as realism increases. Starting at 25% realism, the slowest rivals receive a progressive pace increase, reducing the base-speed spread by approximately 30% at 25% and 65% at 100%. Below 25%, the original speed spread is preserved.

Race time counts up from the green flag. Finish every lap at your own pace. Personal records are kept separately for each realism setting. This is a tunable racing model, not a measured vehicle simulator. Start around 25–50% and increase as desired.

Run the physics regression tests with `node tests/realism.test.cjs`. The upstream bundle remains in `arcade.html`; `realism.js` applies checked modifications to its compiled game module and the title-screen controls live in `index.html`.

## Drafting and slingshots

In Quick Race and Season races, follow another car above 101 mph. Stay lined up about 10–12 metres behind it for two seconds to fill the blue meter above the speedometer. A longer gap charges more slowly. When the meter turns yellow and says **SLINGSHOT READY**, stay on the gas and steer into a clear passing lane on either side. The red meter counts down the boost. No button is needed. Braking or contact cancels it, and leaving too early drains the charge.

| Realism | Full draft | Slingshot | Duration |
| --- | ---: | ---: | ---: |
| 0% | +12 mph | +20 mph | 2.5 s |
| 50% | +9 mph | +16 mph | 2.0 s |
| 100% | +7 mph | +12 mph | 1.5 s |

These are increases in the speed limit for a clean run in fourth gear. The slingshot replaces the draft bonus. Traffic, tire condition and corners still affect speed. Rivals can draft you and each other. Qualifying and both practice modes are solo. Run `node tests/drafting.test.mjs` for the drafting rules.

## Race pace and tire wear

At 25% realism and higher, both Quick Race and championship races use progressive tire wear. Each opponent receives an independent race-day pace and durability profile, so some cars stay fast while others fade late. Your own wear depends on braking, throttle, cornering and sliding; the HUD shows remaining grip. Gentler inputs preserve grip, braking and pace. Player and rival speed loss use the same base wear multiplier, with limited additional AI fade. Wear resets at every race and is never applied during qualifying or practice. The original arcade handling is preserved below 25%.

## Track practice

Select **Season → Track practice** for five solo circuits. All five use your current settings, keep practice records separate from races and leave the championship unchanged.

| Track | Distance | Laps | What to look for |
| --- | ---: | ---: | --- |
| Golden State Raceway | 1.65 mi | 5 | Descend toward the Pacific, lift for the first coastal left, then reverse direction through the vineyards and oak hills. |
| Silver State Speedway | 1.10 mi | 8 | Drive through the neon rock arch. Tap the brake as you turn into Turn 3 and balance a shallow drift through Turn 4. Above 55% realism the slide gets progressively less forgiving. Ease off the throttle through the apex, especially in Turn 4, and squeeze back on as you straighten up. |
| Blackwater Superspeedway | 2.10 mi | 4 | Pass the giant gator and use the long bayou causeway to reach 205 mph in fourth gear. The banked turns run around 190–200 mph in clean air. |

Run `node tests/quick-race.test.cjs` for full Silver State and Blackwater races with delayed starts. Run `node tests/tour.test.cjs` for the track geometry, timing records and solo driving simulations. Run `node tests/season.test.mjs` to check selection, retry, season saves and race eligibility.

## Ironworks Speedway

Select **Season → Track practice → Ironworks Speedway** for 12 solo timed laps of the 0.65-mile concrete oval. Follow the yellow apron for a shorter line or carry speed higher on the 32° banks. Practice uses the current title-screen settings and has a separate timing record. You can retry or exit without advancing the championship. Choose **Quick Race → Ironworks Speedway** for the full 40-car field. Race and practice times are saved separately. Rivals use all three racing lines.

Run `node tests/ironworks.test.cjs` to check the generated track, scene switching and 12-lap driving simulations at three realism levels. Run `node tests/iron-race.test.cjs` for qualifying and a full 40-car simulation.

## Season mode
- Select **Season** (keyboard Q or controller L1) for a five-race championship. Round 2 is at Ironworks Speedway and Round 3 is at Golden State Raceway. Rounds 1, 4 and 5 are at 360 Parkway. Previously earned grids stay at the track where you qualified.
- Before every race, run two timed flying laps alone. The fastest lap determines the starting position against the other 39 cars' simulated qualifying times.
- Golden State runs five laps, Ironworks runs 12 and Parkway runs eight. First place earns 40 points, second earns 39, down to one point for 40th. Season standings use total points, then wins and best finishes to break ties.
- Your qualifying grid and completed race results are saved locally. The dedicated Season menu offers the next qualifier/race, championship and past race results, solo track practice, drift practice, and a confirmed restart. Changing settings preserves your points and any starting grid already earned.
- **Quick Race** offers 40-car races on all five tracks, including Silver State (8 laps) and Blackwater (4 laps). Drift practice stays at 360 Parkway.
- Race results show all 40 drivers by elapsed finish time, opening on the page containing your finishing position. Opponents still racing when you finish are simulated to the line. Older saved races retain positions but do not have finish times.
- Run `node tests/season.test.mjs` for state, scoring, save/resume and grid-placement tests. Run `node tests/golden-race.test.cjs` for Golden State qualifying and a 40-car race.

## Your first race

Open the game in a browser.

1. Choose **Automatic** to learn the circuit or **Manual** for control over drift entry and an extra 10 km/h in top gear. Press **Enter** to race.
2. Hold the accelerator through the countdown. Tuck in behind a rival on the straight to pick up speed, then pull out to pass before you reach their bumper.
3. At 360 Parkway, try slowing to around **170 mph (274 km/h)** before the final bend and taking a clean line.
4. Once you know the corner, try carrying **180–190 mph (290–306 km/h)** through it in a drift. Compare lap times to see whether the extra speed helped.

![The field passes beneath rays and shoals of fish in the Aqua Reef tunnel](screenshots/aquarium.jpg)

## How to drift

Press **D** on the title screen for **Drift Practice**. You’ll start in fourth gear with a clear run at the final bend. Press **D** or **Square** to try again.

### Manual

1. **Set up.** Leave some room on your left. Keep the throttle down as you approach the bend.
2. **Start the slide.** Drop from fourth to third, tap the brake and steer left in one quick sequence. Release the brake as the rear swings out.
3. **Shift back to fourth** while the car is still sideways. Stay on the gas. Holding third too long costs speed.
4. **Adjust your line.** If you’re sliding towards the outside wall, steer further left to sharpen the angle. If the rear swings too far, give it a short tap right, then feed left steering back in. Holding right too long ends the slide.
5. **Exit.** As the straight opens up, ease the steering back to centre. Aim to have the car straight before you reach the next pack.

On a keyboard, hold **Z**, tap **A**, tap **X** as you press **←**, then tap **S** once the rear steps out. Use short steering taps to make corrections. If the front still pushes wide, ease off the gas briefly and try turning in earlier on the next run.

For a sharper entry, try **4 → 2 → 4** with the number keys. The extra rotation needs an earlier correction. A single downshift is enough for this circuit.

### Automatic

Tap the brake as you turn left. The gearbox handles the downshift. Release the brake, keep the power on and use the same small steering corrections to hold the slide.

## Controls

| Action | Keyboard | DualSense |
| --- | --- | --- |
| Steer | ← / → | Left stick |
| Accelerate | Z or ↑ | R2 |
| Brake | X or ↓ | L2 |
| Shift down / up | A / S | L1 / R1 |
| Select gear directly | 1–4 | — |
| Change camera | C or 5–8 | Triangle |
| Pause | Esc | Options |
| Retry drift practice | D | Square |

Choose **Settings → Controls → Speed units** to switch between mph and km/h, or press **U** on the title screen. During a race, **R** restarts, **B** toggles music and **M** mutes all audio. Open Pause → Settings → Audio to adjust the mix or turn off the announcer.

## Credits

- Track menu typography uses [Barlow Condensed](fonts/OFL.txt) under the SIL Open Font License.

- Created by [takJohn](https://github.com/takJohn) with [Three.js](https://threejs.org/) · [Three.js licence](THREE-LICENSE.txt)
- Music by Kevin MacLeod, [Ready Aim Fire](https://incompetech.com/music/royalty-free/index.html?Search=Search&isrc=USUAN1500002), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The track loops during the race, speeds up by one semitone on the final lap and fades at the finish.
- Race calls generated with Kokoro-82M’s Michael voice and processed to sound like a stadium PA.
