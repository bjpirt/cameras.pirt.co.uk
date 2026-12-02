---
title: "Diagnosing faults"
type: guide
published: true
variants_tested: []
---

# Diagnosing faults

This guide is a method for finding what's wrong with an FE before you take it apart, and for choosing the right repair. It works in three steps:

1. **Test the camera as a whole,** on a tester and by hand, and write down what's wrong.
2. **Read the pattern.** Most faults leave a recognisable signature: which modes they affect, and which speeds, apertures or light levels.
3. **Confirm the cause by measurement,** then follow the repair guide it points to.

Don't skip to step 3. A dirty magnet, a cracked joint and a drifting trimmer can all give wrong speeds, and adjusting the trimmers to hide the first two only moves the fault somewhere else.

Points marked *(inferred)* are worked out from the circuit and haven't yet been confirmed by measurement on a camera.

## Why small faults matter

The FE's circuit works in stops, at about [36 mV per stop](../03-how-the-camera-works/02-electronics.md#volts-per-stop). So **any unwanted shift of 3.6 mV, anywhere in the chain, is a tenth of a stop of exposure error.** The design copes well with a falling battery voltage, because most of its voltages are measured from +V rather than from the body. But it's very sensitive to small offsets, leakage and contact resistance, which is why cleaning and inspection fix more FEs than adjustment does.

## Step 1: test the whole camera

Use batteries or a bench supply at 3.0 V, and record every result. The factory limits are in [Servicing, system by system](../05-servicing.md#intake-baseline).

**On a tester:**

- **Manual speeds** from 1/1000 to 8 s. Record the error in stops, not just milliseconds.
- **Auto** at several light levels, apertures and film speeds. Change one thing at a time.
- **M90 and B,** with and without batteries.
- **Repeatability:** five shots at the same setting.
- **Evenness:** at 1/1000, compare the exposure at both sides of the frame.

**By hand:**

- **The needles:** does the black needle agree with the speeds auto actually gives? Does the green needle follow the dial?
- **The memory lock:** lock the reading, change the light, and check the speed stays put.
- **The lever-back test:** set 8 s, fire, and push the lever in mid-exposure. The shutter should close at once.
- **The mechanism:** wind slowly and quickly, check the counter advances and resets, watch the mirror rise and return, and run the self-timer.

## Step 2: diagnose the fault

Compare the modes first. M90 and B are timed mechanically, so if they're right while every electronic speed is wrong, the curtains are fine and the fault is in the electronics or the magnet. If auto and manual are both wrong by the same amount, the fault is in something they share: the timing stage, the magnet or the supply.

| The fault | Most likely causes | See |
|---|---|---|
| The same error in stops at every electronic speed, auto and manual | #114's capacitance, the S-SW contact, ICA's comparator or reference | [Timing](#timing-the-exposure), [Power](#power-and-contacts) |
| Slow speeds only, long or hanging | Leakage through #114 | [Timing](#timing-the-exposure) |
| Slow speeds only, short | Leakage from the pin 6 node to the body | [Timing](#timing-the-exposure) |
| Fast speeds only | Magnet release, when the trigger switch opens, curtain travel | [The magnet](#the-magnet), [The shutter](#the-shutter) |
| Manual only | The speed dial, its white wire to terminal 51, RV1 and RV2 | [Manual speed](#choosing-the-manual-speed) |
| A constant offset, auto only | RV4, the FRE's position, eyepiece light, the finder optics | [Computing](#computing-the-speed-and-driving-the-needle), [Light](#measuring-light) |
| Auto changes with aperture | The aperture coupling, the FRE track and brushes | [The FRE](#the-fre-and-the-aperture-coupling) |
| Auto changes with film speed or compensation | The FRE track, RV5 | [The FRE](#the-fre-and-the-aperture-coupling) |
| Auto wrong only in low light | Photodiode input leakage, RV13 | [Light](#measuring-light) |
| Auto error grows with brightness | RV7 | [Computing](#computing-the-speed-and-driving-the-needle) |
| Auto drifts during a memory lock | Leakage at #113 or the memory node | [Memory](#memory) |
| Needle wrong, exposures right | RV9 and RV3, the meter movement | [Computing](#computing-the-speed-and-driving-the-needle) |
| Changes from shot to shot | A dirty magnet, trigger switch bounce, an intermittent joint, a trimmer wiper | [The magnet](#the-magnet), [Wiring](#wiring-and-joints) |
| Comes and goes as the top cover is fitted | A cracked joint or a wire broken inside its insulation | [Wiring](#wiring-and-joints) |
| Dead, or power that comes and goes | The battery chamber, L-SW | [Power](#power-and-contacts) |
| Shutter hangs open at every electronic speed | The trigger switch not opening, #114 shorted, S-SW, the magnet circuit | [Timing](#timing-the-exposure), [The magnet](#the-magnet) |
| Exposure uneven across the frame | Curtain travel times | [The shutter](#the-shutter) |
| M90 sometimes behaves like B | The B lever eccentric screw | [The shutter](#the-shutter) |
| The lever winds without stopping | The wind and release interlock | [Wind and transport](#wind-and-transport) |
| Counter skips or doesn't advance | The counter's eccentric shaft | [Wind and transport](#wind-and-transport) |
| Mirror slow, bouncing or ringing | The air damper, the mirror spring, the mirror foam | [The mirror box](#the-mirror-box) |
| Light leaks on the film | Door seals and mirror foam | [The mirror box](#the-mirror-box) |

## Step 3: confirm and fix

Each section below says how each cause shows itself, how to confirm it, and which repair guide fixes it. The circuit behind each stage is explained in [the electronics](../03-how-the-camera-works/02-electronics.md), and the mechanisms in [the mechanics](../03-how-the-camera-works/03-mechanics.md).

## Electrical faults

### Power and contacts

- **Corroded battery contacts or chamber.** The camera is dead, works only when the batteries are pressed, or fails the battery check with good cells. Measure the voltage at terminal 31 against the body with the lever out, and compare it with the voltage at the batteries.
  - **Fix:** [Fixing the battery chamber](05-fix-battery-chamber.md).
- **A low battery.** The factory only guarantees the camera down to the battery checker's threshold of 2.25 ± 0.15 V. Below that, the magnet's holding force also falls, and a magnet too weak to hold its armature lets the second curtain follow the first almost at once. *(inferred)*
  - **Fix:** fresh cells, then check the battery chamber.
- **Resistance in the S-SW contact.** The timing ramp starts from the S-SW node, but the speed voltage it's compared with is measured from +V. Any voltage dropped across a dirty S-SW contact becomes an offset between the two, shifting every electronic speed by the same number of stops: 3.6 mV is 0.1 stop. *(inferred)*
  - **Confirm:** measure across S-SW with the mirror up on B.
  - **Fix:** [Cleaning and setting the switches](10-cleaning-and-setting-the-switches.md).
- **Resistance in the L-SW contact.** Less harmful while metering, because the circuit is referenced to +V, but the supply dips when the magnet switches on and starts drawing 12–20 mA. *(inferred)*
  - **Fix:** [Cleaning and setting the switches](10-cleaning-and-setting-the-switches.md).

### Measuring light

- **Leakage at the photodiode inputs.** The photocurrent is only picoamps to nanoamps in dim light, so flux residue or contamination around ICA pins 1 and 2 can swamp it. Auto goes wrong in low light and stays right in bright light.
- **The offset, RV13.** Gives the same low-light pattern. Terminals a and b should be within 0.5 mV of each other at EV 14. This needs a meter of 1000 MΩ or more.
- **Stray light through the eyepiece.** The photodiodes count it as part of the scene, so auto underexposes, most of all in dim light. Compare readings with the eyepiece covered and uncovered.
- **The finder optics.** A desilvered prism or dirty optics reduce the light reaching the photodiodes, so auto overexposes by a constant amount.
- **Temperature.** A silicon junction's millivolts per doubling scale with absolute temperature, by about 0.3 % per °C. ICA presumably compensates; anything it doesn't would show as errors at the ends of the light range when the camera is very hot or very cold. *(inferred)*

**Fix:** [Fixing the metering light path](18-fixing-the-metering-light-path.md). Adjust RV13 only after cleaning, following [Adjusting the auto exposure](03-adjust-auto-exposure.md).

### The FRE and the aperture coupling

- **Dirt or wear on the track or brushes.** Errors at particular settings, and a needle that jumps as you turn the aperture or film speed. Measure across the FRE cord's yellow and green wires while sweeping slowly: the resistance should change smoothly by about 0.9 kΩ per stop.
- **A stretched thread, a weak spring or a slack coupling.** An error that changes with aperture. If the meter is right at one aperture and wrong at others, look here first.
- **The FRE moved on its mounting.** A constant auto offset at every setting.
- **RV5 drifting.** RV5 sets the current through the FRE string, so a drift gives an error that grows the further the film speed and aperture are from the calibration point.

**Fix:** [Cleaning the FRE and aperture coupling](11-cleaning-the-fre-and-aperture-coupling.md), then [Adjusting the auto exposure](03-adjust-auto-exposure.md) if RV5 needs setting.

### Computing the speed and driving the needle

- **RV4, the auto level.** A constant offset in auto.
- **RV7, the auto slope.** An error that grows with distance from the calibration light level, in either direction.
- **RV9 and RV3, the meter.** These move only the needle, not the exposure. Pin 13 feeds the needle through RV9 and the exposure through RV7 and R6, so the two can disagree. A wrong needle with correct exposures points to the meter side; both wrong points upstream, to the photodiodes, the FRE or ICA.
- **The trimmers themselves.** An oxidised track can drift with temperature or jump when the camera is knocked.

**Fix:** [Adjusting the auto exposure](03-adjust-auto-exposure.md). Mark each trimmer's position before turning it.

### Memory

- **The mirror switch opening late.** If M-SW opens after the rising mirror has started to darken the finder, the frozen reading is too dim and auto overexposes. That's why the factory sets its changeover to 0.1–0.2 mm. *(inferred)*
- **Leakage at #113 or the memory node.** The held voltage drifts during a long memory lock, so auto is off after holding the lock. Manual isn't affected. Measure ICA pin 10 with the lock held, using a meter of 1000 MΩ or more or a probe connected only briefly.

**Fix:** [Cleaning and setting the switches](10-cleaning-and-setting-the-switches.md) for the mirror switch; [Testing and replacing the capacitors](13-testing-and-replacing-the-capacitors.md) for #113.

### Choosing the manual speed

- **The dial's track and wiper.** Errors at particular clicks. On one serviced body, the clicks varied by about ±0.2 stop from a straight line even on a healthy dial.
- **The white wiper wire to terminal 51.** It's the only route for the manual speed voltage, so a fault there makes manual wrong while auto still works.
- **The dial knob's coupling out of place.** The track is continuous, so a wiper sitting off its proper position gives a constant fraction-of-a-stop error in manual. *(inferred)*
- **RV1 and RV2, the manual level and slope,** and the pin 15 reference that the bottom of the track hangs from. These affect manual only.

Measure terminal 51 against battery + at every click: it should step about 36 mV per click from about −270 mV at 1/1000 to about −740 mV at 8 s.

**Fix:** [Testing the speed dial](14-testing-the-speed-dial.md) and [Repairing wiring and solder joints](12-repairing-wiring-and-solder-joints.md), then [Adjusting the manual speeds](04-adjust-manual-speeds.md) if RV1 or RV2 need setting.

### Timing the exposure

- **Lost capacitance in #114.** Every electronic speed is fast by the same number of stops, in auto and manual alike: 80 % of its capacitance gives 0.3 stop fast.
- **Leakage at #114 or the pin 6 node.** The slow speeds go wrong first, because the ramp current is smallest there: about 52 nA at 1 s and 6.5 nA at 8 s if the ramp is logarithmic. Leakage through the capacitor pushes against the ramp, so the slow speeds run long or hang. Leakage from pin 6 to the body pushes with it, so they run short. An oscilloscope probe left on pin 6 does exactly that. *(inferred)*
- **A shorted #114, or a trigger switch that doesn't open.** The ramp never starts, so the shutter hangs open at every electronic speed until you push the lever in.
- **When the trigger switch opens.** The timing starts when Tr-SW opens, but the exposure starts when the first curtain uncovers the gate. Any gap adds a fixed time to every exposure, which matters most at 1/1000. *(inferred)*
- **Trigger switch bounce.** If Tr-SW bounces closed after opening, it shorts #114 and restarts the ramp, giving long, erratic exposures. *(inferred)*

**Fix:** [Testing and replacing the capacitors](13-testing-and-replacing-the-capacitors.md); [Cleaning and setting the switches](10-cleaning-and-setting-the-switches.md) for the trigger switch; [Repairing wiring and solder joints](12-repairing-wiring-and-solder-joints.md) for contamination around pin 6.

### The magnet

- **Dirty pole faces or armature.** The time the magnet takes to let go varies from shot to shot, so the speeds are erratic, worst at the fast speeds where that delay is a large part of the exposure. It can also make the shutter hang open.
- **The magnet circuit open.** If the magnet, its green wire to terminal 17 or the M90/B changeover switch is open, the second curtain isn't held at electronic speeds and follows the first straight away.

**Fix:** [Cleaning the shutter release magnet](09-cleaning-the-shutter-release-magnet.md); [Cleaning and setting the switches](10-cleaning-and-setting-the-switches.md) for the changeover switch.

### Wiring and joints

Faults that come and go, often as the top cover is fitted, are usually a cracked joint or a wire broken inside its insulation. Flex each wire while watching a voltage that depends on it. The joints most worth checking are the dial wires at terminals 50 and 51, the magnet wire at terminal 17 and the trigger switch wire.

**Fix:** [Repairing wiring and solder joints](12-repairing-wiring-and-solder-joints.md).

## Mechanical faults

### The shutter

- **Curtain travel.** If the two curtains run at different speeds, the exposure varies across the frame and the fast speeds are off. No adjustment of the circuit can correct it. There's no published travel time, so compare with a known-good FE.
  - **Fix:** [Adjusting the shutter travel times](02-adjust-shutter-travel-times.md).
- **The second-curtain brake.** If the brake spring is too tight, the second curtain can fail to return. A curtain that bounces at the end of its run can cap the frame.
  - **Fix:** [Adjusting the shutter travel times](02-adjust-shutter-travel-times.md).
- **M90 sometimes behaves like B.** The B lever eccentric screw needs setting.
  - **Fix:** [Setting M90 and B](17-setting-m90-and-b.md).
- **Oil on the blades.** Slow or sticky curtains. The blades must be dry; an oily shutter has to come out for cleaning.

### The mirror box

- **A slow, hesitant or bouncing mirror.** The air damper is dry or sticky.
  - **Fix:** [Servicing the mirror box](15-servicing-the-mirror-box.md).
- **A ringing noise after each shot.** The mirror spring is ringing.
  - **Fix:** [Damping the ringing mirror spring](07-damp-ringing-mirror-spring.md).
- **Degraded foam.** Sticky residue on the mirror buffer, or light leaks from the door seals.
  - **Fix:** [Replacing degraded foam](08-replacing-degraded-foam.md).
- **The mirror doesn't release the shutter reliably.** At the top of its travel, the mirror should stop 3–5 mm short of its buffer when it releases the shutter.
  - **Fix:** [Servicing the mirror box](15-servicing-the-mirror-box.md).

### Wind and transport

- **The lever winds without stopping.** The wind and release interlock isn't engaging.
  - **Fix:** [Diagnosing an infinite wind](06-diagnose-infinite-wind.md).
- **The shutter or mirror doesn't always cock.** Wind slowly and quickly, several times each. If either fails to cock at one speed, the ratchet cam and pendulum need attention.
- **The counter skips, advances two frames or doesn't move.** The counter's eccentric shaft is out of position.
- **Uneven frame spacing or torn film.** The take-up clutch should slip at 220–260 g·cm, and the stopper cam should stop the film after exactly one frame.
- **A stiff or gritty wind.** Old grease that has dried or migrated.

**Fix:** [Servicing the wind and transport](16-servicing-the-wind-and-transport.md).

<!-- Check: confirm the inferred points on a body: the effect of S-SW contact resistance, the M-SW timing, trigger switch bounce, and the gap between Tr-SW opening and the first curtain uncovering the gate. -->
