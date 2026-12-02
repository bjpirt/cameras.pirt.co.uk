---
title: "Understanding the camera cycle"
type: guide
published: true
variants_tested: []
---

# Understanding the camera cycle

When looking into how any camera works, one of the most useful things you can do is understand exactly what happens in the process of taking a photo. We'll follow through the steps one by one to break down the process and understand them. When someone wants to take a photo, this is the full set of things that happens on the camera:

1. Setting the film speed
2. Pulling the lever out and winding on
3. Metering
4. Pressing the release
5. The mirror rises
6. The first curtain runs
7. Timing the exposure
8. The second curtain runs
9. The mirror returns
10. Pushing the lever back in

Each step below says what you do, what the mechanism does and what the circuit does. The mechanisms are explained in [the mechanics](03-mechanics.md) and the circuit in [the electronics](02-electronics.md); this page is about the order they happen in. The switch names (L-SW, M-SW and so on) are the factory's, and the chart at the bottom shows the whole cycle at a glance.

## 1. Setting the film speed

<!-- TODO: Photo: the film speed dial lifted, showing the ISO window and the exposure compensation scale. -->

- Lifting and turning the film speed dial turns the FRE ring around the rewind shaft. The exposure compensation dial moves the same ring.
- Nothing is powered yet. The setting only matters once the meter is switched on, when the FRE's resistance tells the circuit the film speed, the compensation and the aperture as one figure in stops.

## 2. Pulling the lever out and winding on

<!-- TODO: Photo: the wind lever at the stand-off, red dot showing. -->

Pulling the wind lever out to its 30° stand-off closes **L-SW**, the lever switch, which powers the whole circuit. Then one 135° stroke does all the mechanical work:

- **Film:** the wind shaft turns the advance gear, which drives the sprocket and the take-up spool. The spool's friction clutch lets it take up film without tearing it, and a stopper cam on the sprocket stops the film after exactly one frame.
- **Counter:** a ratchet claw moves the counter on by one frame.
- **Shutter:** the set cam drives the shutter charge lever, which cocks both curtains. The **trigger switch (Tr-SW)** in the shutter closes, holding the timing capacitor #114 discharged through a 100 Ω resistor.
- **Mirror:** the charge lever pushes the mirror charge pin, which tensions the mirror-up spring and latches the mirror.
- **Blank-exposure protection:** the release stays locked until the stroke is complete. A part-wound camera has a shutter that isn't fully cocked and a mirror that isn't latched, so firing it would give a blank or spoilt frame. The blank-exposure preventer lever, on the charge lever beside the mirror charge pin, only unlocks the release once it has engaged the collar on the charge pin at the end of the stroke. After the shutter fires, the release locks again until the next full wind. See [the mechanics](03-mechanics.md#the-blank-shot-prevention-mechanism).
- **Motor drive signals:** the second curtain switch, which tells a motor drive that the shutter has finished, turns off as the shutter is cocked.

The lever springs back to the stand-off, and the camera is ready.

## 3. Metering

<!-- TODO: Photo: the viewfinder, showing the black and green needles against the speed scale. -->

With L-SW closed, the meter runs all the time the lever is out:

- The two photodiodes in the finder measure the light on the focusing screen. ICA turns their current into a voltage that steps about 36 mV per stop.
- The FRE string turns the film speed, compensation and aperture into a voltage on the same scale, and ICA adds the two inside the chip. The answer, the correct shutter speed, comes out on ICA pin 13.
- Pin 13 drives the black needle, so it always shows the speed the meter recommends. The green needle is linked mechanically to the speed dial and shows what you've set.
- The **mirror switch (M-SW)** is closed, so ICB keeps the memory capacitor #113 following the light. In auto, the speed it holds changes as you recompose or change the aperture.
- Pushing the self-timer lever towards the lens opens the memory-lock switch, which freezes the reading in #113 until you let go.

You set the aperture and, in manual, the speed on the dial.

## 4. Pressing the release

- The release button pushes the release lever down through the front plate. Once it has gone far enough, it triggers the mirror-up lever.
- If the self-timer is set, the release starts the self-timer's escapement instead, and the same sequence follows 8–14 s later.
- At M90 and B, the changeover switch in the speed dial assembly has already taken the magnet out of circuit. Everything below still happens, except that mechanical levers hold the second curtain instead of the magnet.

## 5. The mirror rises

The mirror-up spring flips the mirror up. On the same movement, the stop-down lever closes the lens to the aperture you've set. Two switches change over as soon as the mirror starts to move:

1. **M-SW opens.** ICB stops driving the memory node, and #113 holds the last reading on its own. This is why the light falling on the meter during the exposure, when the mirror is up and the finder is dark, can't change the speed.
2. **S-SW closes, immediately after.** The shutter switch powers the timing stage. ICA immediately turns on the magnet's current through pin 8, so **the magnet is holding the second curtain from this moment**, well before the exposure starts.

The air damper slows the mirror near the top of its travel so that it doesn't bounce.

<!-- TODO: Photo: the mirror raised, with the mirror switch and S-SW contacts visible. -->

## 6. The first curtain runs

- At the top of its travel, the mirror trips the shutter's first-curtain release.
- **Tr-SW opens just before the first curtain starts to move.** That un-shorts #114, and the timing starts.
- On my body, the time from S-SW closing to the timing starting, the mirror delay, is **24 ms**.
- The first curtain runs across the gate, uncovering the film. When it reaches the end of its travel, the **X sync contact** closes and fires a flash, if one is fitted.

## 7. Timing the exposure

- From the moment Tr-SW opens, the voltage on ICA pin 6 falls away from +V. My oscilloscope captures suggest it follows a logarithmic curve, falling the same amount each time the elapsed time doubles.
- ICA compares it with the selected speed voltage held on the memory node (ICA pin 10). In auto, that's the reading frozen when the mirror started to rise. In manual, it's the dial's voltage.
- When the two match, ICA stops sinking the magnet current. The magnet lets go of its armature and the second curtain is released.
- At fast speeds, the second curtain starts before the first has finished, so a slit crosses the film rather than the whole gate opening.
- At M90, the second curtain is held and released mechanically, giving 1/90 s. At B, it's held until you let go of the release.

## 8. The second curtain runs

- The second curtain runs across the gate and covers the film again. A brake stops it at the end of its travel.
- At the end of its run, it trips the mirror-down signal lever.
- The second curtain switch turns on, which tells a motor drive the exposure is over. The X sync contact opens soon after.

## 9. The mirror returns

- The mirror-down latch lets go and the mirror drops back. The stop-down lever returns, and the lens opens back up to full aperture.
- When the mirror is down, **S-SW opens**, which switches off the timing stage, and **M-SW closes**, so the memory follows the light again.
- On my body, it's **14 ms** from the magnet letting go to S-SW opening.
- The release stays locked until the camera is wound again.

## 10. Pushing the lever back in

Pushing the lever flush opens L-SW and removes all power, including the magnet's. That makes it a useful diagnostic: if the shutter ever hangs open on an electronic speed, pushing the lever in cuts the magnet current and the second curtain runs at once.

## How long it all takes

Measured on one body with an oscilloscope on ICA pins 6 and 8:

| Interval | Time |
|---|---|
| S-SW closing to the timing starting (mirror delay) | 24 ms |
| Timing starting to the magnet letting go | The set speed |
| Magnet letting go to S-SW opening (second curtain and mirror return) | 14 ms |

<!-- Check: confirm the self-timer delay and how the release lever frees the mirror-up lever on a body. -->

The chart below shows the same cycle against time: what the mechanism, the switches and the circuit are doing at each step. The electrical side is explained in [the electronics](02-electronics.md#timing-the-exposure).

![Timing chart of the FE firing sequence. Across the top are thirteen events from pulling the lever out to pushing it back in. Rows show the mirror and film gate, the switches (L-SW, M-SW, S-SW, Tr-SW, X sync and the motor drive switches) and the circuit: the memory tracking then held, the magnet current from S-SW closing to the 2nd curtain starting, and the timing ramp on ICA pin 6 falling from +V until it reaches the selected speed voltage. Measured intervals: 24 ms mirror delay and 14 ms from the magnet letting go to the mirror being down.](images/fe-sequence.svg)
