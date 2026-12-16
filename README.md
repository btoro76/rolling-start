# Rolling Start

**[Play upstream Rolling Start](https://takjohn.github.io/rolling-start/)** · [Controls](#controls) · [How to drift](#how-to-drift)

**Best played with an analogue controller** for finer steering and mid-drift corrections. Keyboard controls are also supported.

You’re car **#41**, starting 40th. You have eight laps of **360 Parkway** to get to the front. The opening sweeper is flat out. The last left-hander is where you earn the pass.

![Redline #41 racing side by side with Nitro in the opening sweep at 360 Parkway](screenshots/parkway.jpg)

## Realism slider (this fork)

Serve this fork from a static HTTP server (for example, `python -m http.server 8000` from the repository root). Adjust **Realism** on the title screen before starting a race or practice run. The setting is remembered locally. On a controller, use D-pad up/down to adjust; left/right still selects the transmission.

- **0%:** original arcade physics, opponent behavior and race timing.
- **50%:** a mix of arcade and grip-limited handling, with more measured acceleration, braking and drafting.
- **100%:** speed-sensitive steering, lateral tire grip and cornering demand, longer braking distances, less drift assistance, stronger wall penalties and competitive opponents that retain their original corner speeds, acceleration and drafting. The gap-based pace adjustment fades out as realism increases. Starting at 25% realism, the slowest rivals receive a progressive pace increase, reducing the base-speed spread by approximately 30% at 25% and 65% at 100%. Below 25%, the original speed spread is preserved.

The clock is adjusted for longer laps and personal records are kept separately for each realism setting. This is a tunable racing model, not a measured vehicle simulator. Start around 25–50% and increase as desired.

Run the physics regression tests with `node tests/realism.test.cjs`. The upstream bundle remains in `arcade.html`; `realism.js` applies checked modifications to its compiled game module and the title-screen controls live in `index.html`.

## Race pace and tire wear

At 25% realism and higher, both Quick Race and championship races use progressive tire wear. Each opponent receives an independent race-day pace and durability profile, so some cars stay fast while others fade late. Your own wear depends on braking, throttle, cornering and sliding; the HUD shows remaining grip. Gentler inputs preserve grip, braking and pace. Player and rival speed loss use the same base wear multiplier, with limited additional AI fade. Wear resets at every race and is never applied during qualifying or practice. The original arcade handling is preserved below 25%.

## Season mode
- Select **Season** (keyboard Q or controller L1) for a five-race championship at 360 Parkway.
- Before every race, run two timed flying laps alone. The fastest lap determines the starting position against the other 39 cars' simulated qualifying times.
- Each race is eight laps. First place earns 40 points, second earns 39, down to one point for 40th; a player time-out earns zero. Season standings use total points, then wins and best finishes to break ties.
- Your qualifying grid and completed race results are saved locally. The dedicated Season menu offers the next qualifier/race, championship and past race results, eight-lap solo track practice, drift practice, and a confirmed restart. Realism and transmission are held constant for the season.
- **Quick race** keeps the original race format, and drift practice is still available.
- Race results show all 40 drivers by elapsed finish time, opening on the page containing your finishing position. Opponents still racing when you finish are simulated to the line. Older saved races retain positions but do not have finish times.
- Run `node tests/season.test.mjs` for state, scoring, save/resume and grid-placement tests.

## Your first race

Open the game in a desktop browser.

1. Choose **Automatic** to learn the circuit or **Manual** for control over drift entry and an extra 10 km/h in top gear. Press **Enter** to race.
2. Hold the accelerator through the countdown. Tuck in behind a rival on the straight to pick up speed, then pull out to pass before you reach their bumper.
3. Keep an eye on the clock. Checkpoints give you more time. On your first lap, try slowing to around **170 mph (274 km/h)** before the final bend and taking a clean line.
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

Press **U** on the title screen to switch between mph and km/h. During a race, **R** restarts, **B** toggles music and **M** mutes all audio. Open the pause menu to adjust the mix or turn off the announcer.

## Credits

- Created by [takJohn](https://github.com/takJohn) with [Three.js](https://threejs.org/) · [Three.js licence](THREE-LICENSE.txt)
- Music by Kevin MacLeod, [Ready Aim Fire](https://incompetech.com/music/royalty-free/index.html?Search=Search&isrc=USUAN1500002), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The track loops during the race, speeds up by one semitone on the final lap and fades at the finish.
- Race calls generated with Kokoro-82M’s Michael voice and processed to sound like a stadium PA.
