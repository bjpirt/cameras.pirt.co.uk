---
title: "Nikon FE: shutter hangs open and the meter is dead"
type: repair-log
published: true
collection: repair-log
camera: "Nikon FE"
date: 2026-12-01
variants_tested: []
---

# Nikon FE: shutter hangs open and the meter is dead

| | |
|---|---|
| Camera | [Nikon FE](../in-depth-guides/nikon-fe/index.md), chrome |
| Date | December 2026 |
| Cause | Side FRE contact not engaged; weak batteries |
| Fix | Re-engaged the FRE contact; fresh SR44 cells |
| Result | Meter and electronic speeds working; manual speeds within limits except 1/1000 (+0.56 EV) |

## Symptoms

- The shutter hung open at every electronically timed speed, in auto and in manual. Pushing the advance lever back in closed it.
- The meter needle didn't move.
- The battery-check LED flashed briefly, then went out.
- On the camera's own cells, the supply read 2.71 V at the lever switch and 2.57 V on the IC board.

## Diagnosis

### What the symptoms point to

- **The shutter closed when the lever went in.** That cuts all power, magnet included, so the magnet was powered and holding the second curtain. The magnet, its wiring and the M90/B changeover switch were working; the circuit was never deciding to let go. See [the electronics](../in-depth-guides/nikon-fe/03-how-the-camera-works/02-electronics.md).
- **The meter was dead as well.** A fault that stops metering *and* timing must be in something both depend on: the IC's supply and ground, the FRE string, or the IC's internal reference.
- **The factory fault tables agree.** Auto and manual both staying open, with the needle at the bottom of the B–M zone, is listed against an open or shorted FRE circuit: a cord off its terminal, a shorted terminal, or an FRE brush not making contact.
- **The brief LED flash** is how the battery checker behaves just above its threshold of 2.25 ± 0.15 V. When it lights, it draws extra current, the weak supply sags, and the LED goes out.

### Checks

1. **Supply.** The camera was run from a bench supply at 3.0 V. The battery-check LED then stayed lit, so the checker circuit was fine and the camera's cells were too weak. The shutter still hung, so the low supply wasn't the cause of the hang.
2. **The FRE.** With the top cover off, the side FRE contact was found not properly engaged, leaving the FRE string open.

<!-- Plan: add a photo of the side FRE contact out of engagement, and the FRE resistance across the yellow and green wires (factory value about 9.45 kΩ at ISO 100, f/5.6). -->

## Cause

- **The side FRE contact wasn't engaged.** The FRE string tells the circuit the film speed, exposure compensation and aperture. With it open, the IC has no valid answer to work with: the meter can't show a speed, and neither auto nor manual timing ever ends, so the magnet holds the second curtain until the power is cut.
- **Weak batteries**, a separate fault that made the battery check fail.

## Fix

1. Re-engage the side FRE contact so it bears properly on its track.
2. Fit fresh SR44 silver-oxide cells. Alkaline LR44s start lower and fall steadily, so they fail the check sooner.

<!-- Plan: describe exactly how the contact was re-engaged, and whether anything had bent or moved. -->

## Results

- The meter needle responds to light, aperture and film speed.
- The shutter closes normally at the electronic speeds.
- The battery-check LED stays lit on a 3.0 V supply.

### Manual speeds after the repair

One shot per speed. The nominal speeds are powers of two, so 1/1000 is 0.98 ms. Error in stops: + is longer (more exposure).

| Setting | Nominal (ms) | Measured (ms) | Error (EV) | Factory limits (ms) |
|---|---|---|---|---|
| 8 s | 8000 | 8657 | +0.11 | 6277–10190 |
| 4 s | 4000 | 3980 | −0.01 | 3138–5098 |
| 2 s | 2000 | 1982 | −0.01 | 1569–2549 |
| 1 s | 1000 | 1001 | 0.00 | 785–1275 |
| 1/2 | 500 | 510 | +0.03 | 392–637 |
| 1/4 | 250 | 244 | −0.04 | 196–319 |
| 1/8 | 125 | 123 | −0.02 | 98.1–159 |
| 1/15 | 62.5 | 61.3 | −0.03 | 49.0–79.7 |
| 1/30 | 31.3 | 31.5 | +0.01 | 24.6–39.9 |
| 1/60 | 15.6 | 13.94 | −0.16 | 12.2–19.9 |
| 1/125 | 7.81 | 9.09 | +0.22 | 7.81–11.2 |
| 1/250 | 3.91 | 4.49 | +0.20 | 2.72–5.63 |
| 1/500 | 1.95 | 2.36 | +0.27 | 1.36–2.81 |
| 1/1000 | 0.98 | 1.44 | +0.56 | 0.68–1.41 (out) |

- **8 s to 1/30** are within 0.04 EV apart from 8 s at +0.11 EV, so the timing circuit, the dial and #114 are healthy. The manual trimmers were left alone.
- **1/125** matches the dial: its wiper voltage sits about 9 mV (about 0.25 EV) off a straight line towards the slow side.
- **1/250 to 1/1000** are all about 0.4–0.6 ms long. A fixed extra time like this is mechanical, from the curtains or the magnet's release, not the circuit. 1/1000 is just outside the factory limit.

### Curtain travel

| Condition | First curtain (ms) | Second curtain (ms) | Difference (ms) |
|---|---|---|---|
| Mirror box fitted | 6.20 | 6.55 | 0.35 |
| Mirror box removed | 6.38 | 6.72 | 0.34 |

- **The second curtain is 0.35 ms slower,** so the slit widens across the frame. At 1/1000 that's about 0.4 EV from one side of the frame to the other, against the factory limit of 0.25 EV. At 1/125 and slower it's negligible.
- **It explains only part of the long 1/1000, if any.** The speeds are measured at the frame centre, where the mismatch adds about 0.17 ms of the 0.46 ms excess. The rest is likely delay in the magnet's release.
- The factory manual gives no target travel times for the FE.
- **The springs:** on the shutter unit, the top spring drives the opening (first) curtain and the bottom spring drives the closing (second) curtain. The second curtain's spring is the one to adjust if its curtain needs matching to the first. Each spring's tension is set by a dial; viewed from the front of the camera, the dials turn anti-clockwise to tighten.
- **The mismatch is in the shutter unit, not the mirror box:** it's the same with the mirror box removed. An earlier test with the mirror box off showed the curtains within 0.05 ms, so conditions must have differed between the two sessions. Both curtains also read about 0.18 ms slower in the second session, which gives an idea of how much the setup varies from session to session.

<!-- Plan: record what was done to match the curtains, then 1/1000 at both edges and the centre, repeatability at the fast speeds, and the supply voltage on new cells with the check held. Note what distance the tester measures travel over. -->

## Lessons

- **One open FRE contact stops everything electronic,** manual included, not only auto.
- **Rule out the supply first** with a bench supply, so a weak battery doesn't confuse the other readings.
- **The FRE contacts are easily disturbed** when the top cover comes off. After any top-cover work, check them before looking further.
- The diagnostic method is set out in [Diagnosing faults](../in-depth-guides/nikon-fe/06-repair-guides/01-diagnosing-faults.md).
