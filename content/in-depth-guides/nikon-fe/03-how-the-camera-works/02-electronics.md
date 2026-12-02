---
title: "Understanding the electronics"
type: guide
published: true
variants_tested: []
---

# Understanding the electronics

<!-- TODO: Photo: the top of the camera with the cover removed, showing the IC board on the prism, the FRE board and the shutter speed control together. -->

The FE is a mechanical camera with an electronic brain. The circuit measures the light, works out a shutter speed, shows it on the black needle, and then times the exposure by holding the second curtain on a magnet. Almost all of it lives on one flexible circuit board on top of the prism, built around two custom ICs.

This page explains every stage from first principles, so you don't need any electronics beyond Ohm's law. As each stage is explained, the page gives the voltages and resistances you should find there to help with fault-finding.

Two conventions run through the whole page:

- **Speed voltages are measured from +V, not from the body.** Put the meter's black lead on battery + and the red lead on the point you're measuring. A reading of −270 mV means 270 mV below the battery's positive terminal. If you measure from the body instead, you'll read the battery voltage minus that figure, which makes no sense against the tables.
- **Use the right meter.** A normal 10 MΩ multimeter is fine for the speed dial and the FRE. The memory and timing points carry tiny currents, and a normal meter loads them enough to change the reading. For those, you need a meter with an input impedance of 1000 MΩ or more and a resolution of 10 mV or better.

The board is coated in a silicone moisture coating. Clean it off the test points with xylene before measuring, and recoat afterwards.

## Overview

The circuit works out an exposure by adding and subtracting stops, all represented as voltages:

1. **Light.** Two silicon photodiodes (SPDs) beside the eyepiece measure the light coming through the lens. Their tiny current is converted to a voltage that steps evenly for each stop of light.
2. **Settings.** Film speed, exposure compensation and the lens aperture all move brushes on one resistive ring, the FRE. Its resistance becomes a second voltage in the same stops.
3. **Computing.** The two voltages are combined into a single voltage representing the correct shutter speed. That voltage drives the black needle.
4. **Memory.** As the mirror rises, it cuts off the light to the SPDs, so the reading from just before is held on a capacitor.
5. **Selection.** The circuit chooses one of three speed voltages: the automatic one, the manual one from the speed dial, or a fixed 1/125 s for the SB-10 flash.
6. **Timing.** When the first curtain starts, a timing voltage begins to ramp. When it reaches the selected voltage, the circuit cuts the magnet current and the second curtain closes the shutter.

The two ICs split the work:

| IC | Part | What it does |
|---|---|---|
| ICA (#102) | Mitsubishi M51853J | Converts the light and FRE readings to voltages, computes the speed, drives the meter needle, generates the timing ramp, compares, and drives the magnet |
| ICB (#106) | Mitsubishi M51857P | Battery check, choosing between auto, manual and flash speeds, memory and memory lock, SB-10 control, the 2 Hz ready-light flash |

The circuit is spread over three main parts:

- **The IC board (M):** a flex PCB on the roof of the prism. It carries both ICs, two resistor blocks with the trimmers RV1–RV13, and the capacitors #113–#118. It also includes an arm around the eyepiece carrying the two photodiodes.

<!-- TODO: Photo: the IC board flex on the prism roof, with ICA, ICB, the two resistor blocks and the photodiode arm labelled. -->

- **The FRE board (J):** positioned around the rewind shaft. It carries the FRE ring, the battery checker switch and the checker LED circuit.

<!-- TODO: Photo: the FRE board around the rewind shaft, with the FRE ring, the checker switch and the checker LED labelled. -->

- **The speed dial and display assembly:** communicates the selected speed and also includes a galvanometer to display the speed in the viewfinder

<!-- TODO: Photo: the shutter speed control assembly out of the camera, showing the dial resistor, the meter movement and needles, and the M90/B switch. -->

The three parts are joined by colour-coded wires, all of which end on the IC board:

![Wiring between the IC board, the FRE board and the shutter speed control. A four-wire FRE cord (black, green, orange, yellow) runs to the FRE board. Eight wires run to the shutter speed control: blue, purple, yellow, brown and white to the dial resistor, red and black to the meter, and green to the M90/B switch. Wires at the top and bottom go to the battery, the shutter and the switches.](images/fe-wiring.svg)

<!-- Check: confirm which of the black, green and orange FRE-cord wires carries the FRE string and which the checker supply. Confirm that #144 (purple, terminal 27) is the checker lead, as the parts list order suggests. Confirm the power wiring: battery + to the lever switch on #126 red, the lever switch to terminal 31 on orange, and #127 black from terminal 36 to earth. The parts list gives #126 as red and orange and #127 as orange and black, so check which cord the lever switch's orange wire belongs to and where the other orange wire goes. Black as earth is inferred from the colour. -->

![Simplified schematic of the FE exposure circuit. ICA and ICB sit in the middle, surrounded by the power switch, photodiodes, FRE, meter, timing capacitor and trigger switch, magnet, memory capacitor and switches, speed dial divider, and battery check and flash circuits.](images/fe-circuit.svg)

The switches are drawn as they are just before you press the release: the shutter wound and the dial on an electronic speed. The trigger switch, the mirror and memory-lock switches and the M90/B changeover switch are closed. The lever switch (L-SW) and the shutter switch (S-SW) are drawn open: L-SW closes when the lever is pulled out, and S-SW closes once the mirror starts to rise.

<!-- Image: block diagram of the whole exposure circuit, from SPDs to magnet, with ICA and ICB boundaries marked. -->

## Operating Modes

The FE has three ways of timing an exposure, chosen by the speed dial. Auto also has two variations: memory lock and flash. The rest of this page explains each stage in detail; this section shows how the modes use them.

| Mode | Dial setting | Speed comes from | Memory | Timed by | Needs batteries |
|---|---|---|---|---|---|
| Auto | A | ICA's calculation from the light and the FRE (ICB pin 58) | Follows the light, then freezes as the mirror rises | The electronic timing and the magnet | Yes |
| Auto with memory lock | A, self-timer lever pushed towards the lens | The same, frozen when you push the lever | Frozen until you let go | The electronic timing and the magnet | Yes |
| Auto with SB-10 flash | A, SB-10 charged | The dial's fixed tap S (ICB pin 60) | Driven with the 1/125 voltage instead of the light reading | The electronic timing and the magnet | Yes |
| Manual | 8 s to 1/1000 | The dial's wiper (ICB pin 61) | Driven with the dial voltage | The electronic timing and the magnet | Yes |
| Mechanical | M90 or B | Nothing electrical | Not used | Mechanical levers: a fixed 1/90 s, or held open for B | No |

### Auto

The camera measures the light and works out the speed itself. ICA combines the photodiode reading with the film speed, compensation and aperture set on the FRE, and puts the answer on pin 13. That voltage drives the black needle and goes to ICB, which keeps the memory capacitor following it while you meter. When you press the release, the rising mirror opens the mirror switch and the reading is frozen. The shutter then runs for the frozen speed, so light reaching the photodiodes during the exposure can't change it.

- **Memory lock** freezes the reading early. Pushing the self-timer lever towards the lens opens the memory-lock switch, which is wired in series with the mirror switch, so you can meter one part of the scene and recompose.
- **Auto flash.** With an SB-10 charged and ready, ICB ignores the light reading and uses a fixed voltage from the speed dial, giving 1/125 s for flash sync. The factory manual calls this the "1/90 input", but the tap sits at the 1/125 voltage and the shutter fires at 1/125 s.

### Manual

You choose the speed on the dial, and the camera times it electronically. The dial is a resistive divider, and its wiper gives a voltage for the chosen speed on the same 36 mV per stop scale as auto. ICB passes that voltage to the timing stage, and the same ramp-and-magnet circuit as auto ends the exposure. The black needle keeps showing the auto speed, so you can compare the meter's suggestion with the green needle's setting. With an SB-10 fitted, the ready light flashes at 1/250 and faster to warn that the speed is too fast for flash.

The manual voltage reaches ICA's comparator through the memory node, as described in "How the selected speed gets back to ICA".

### Mechanical

At M90 and B, a changeover switch in the speed dial assembly disconnects the magnet, and mechanical levers hold and release the second curtain instead. M90 gives a fixed 1/90 s, and B keeps the shutter open for as long as you hold the release. Neither uses the electronics, so they're the only settings that work with flat or missing batteries.

## Volts per stop

Everything in a camera works in stops, and each stop doubles or halves the light or the time. The circuit needs a way to handle those doublings without the numbers running away: from 1/1000 s to 8 s is a ratio of 8000 to one. The trick is to work in logarithms, so that each doubling adds the same fixed amount.

Silicon junctions do this naturally. The voltage across a diode or transistor junction rises by a fixed amount each time the current through it doubles, about 18 mV at room temperature. Feed a photodiode's current into a junction and the voltage steps evenly with every stop of light, whether the scene is a candle or a beach. This is called log compression. Once everything is a voltage in stops, adding stops is just adding voltages.

The FE's circuit is scaled to about **36 mV per stop**. These are the speed voltages, measured from +V:

| Shutter speed | Voltage from +V | Measured at the dial wiper |
|---|---|---|
| 1/1000 | −270 mV | −260 mV |
| 1/500 | about −306 mV | −293 mV |
| 1/250 | about −343 mV | −335 mV |
| 1/125 | −380 mV | −375 mV |
| 1/60 | about −416 mV | −403 mV |
| 1/30 | about −453 mV | −436 mV |
| 1/15 | −490 mV | −469 mV |
| 1/8 | about −526 mV | −507 mV |
| 1/4 | about −561 mV | −544 mV |
| 1/2 | about −597 mV | −580 mV |
| 1 s | about −633 mV | −614 mV |
| 2 s | about −669 mV | −650 mV |
| 4 s | about −704 mV | −684 mV |
| 8 s | −740 mV | −718 mV |

The values without "about" are the factory figures. The rest are worked out from them at about 36 mV per stop. The measured column is the speed dial's wiper (terminal 51) on one serviced body, read from +V with the lever out. Across the whole dial it averages 35.2 mV per stop, and no click is more than 0.2 stop (8 mV) away from a straight line through the readings.

This scale is the key to diagnosing the FE. Every stage, from the SPDs to the comparator, uses the same scale. A stage that's a stop out is about 36 mV out, and a fault in stops is a fault in millivolts you can find with a meter.

<!-- Image: chart of shutter speed against voltage, showing the even steps per stop. -->

## Power

The FE runs on two SR44 silver-oxide cells in series, giving about 3 V. There is no regulator: the circuit is designed to work directly from the cells.

Two switches control the power:

- **The lever switch (L-SW)** is the main switch. It closes when the wind lever is pulled out to the 30° stand-off, uncovering the red dot. It connects battery + to the main +V rail, which feeds ICA pin 12, the speed dial's divider, the memory capacitor #113 and the magnet's positive end.
- **The shutter switch (S-SW)** is on the front plate. It closes just after the mirror starts to rise and opens when the mirror is back down. It powers ICA pin 9 and the timing network, so the timing stage is only live during an exposure.

The negative side is the camera body. ICA pin 7 and ICB pin 52 are both grounded to it.

Pushing the wind lever back opens L-SW and cuts all power, including the magnet's. That gives one of the most useful tests on the FE: **if the shutter hangs open on an electronic speed and closes as soon as you push the lever back, the fault is electrical.** The magnet was still holding, which means the circuit never decided the exposure was over.

| Measurement | Expected |
|---|---|
| Current while metering (EV 9, ISO 100, f/5.6) | about 2 mA |
| Current with the shutter running | about 12 mA |
| Battery checker turns off at | 2.25 ± 0.15 V |

These figures are at 3 V and room temperature. A bench supply set to 3 V, with a meter in series, gives a quick health check before you open the camera.

<!-- Image: simplified power diagram showing the batteries, L-SW, S-SW and the rails to ICA, ICB and the magnet. -->
<!-- TODO: Photo: lever switch contacts on the upper base plate. -->

## Measuring light

A photodiode is a tiny current source. Light falling on the silicon frees charge, and the current that flows is proportional to the light. In a dim room, that current is very small, probably picoamps to nanoamps. That's far too small to drive anything directly, which is why it's fed straight into the log compression stage in ICA.

The FE has two photodiodes, one on each side of the eyepiece, on a flex arm. Each looks into the finder optics through its own frame and condenser lens. They're wired in parallel to ICA pins 1 and 2, and a 10 kΩ resistor (#120) runs from pin 2 to +V.

Because the current is so small, the SPD circuit is very sensitive to leakage. A film of dirt, flux or moisture between two tracks can let through a current comparable to the photocurrent in dim light. Nikon worried about exactly this when designing the FE. The symptom is a meter that's right in bright light and increasingly wrong as the light falls. This is also why the factory coats the board.

Below the range the meter can measure, the computing circuit switches in a fixed low-light voltage that pushes the needle into the B zone as a warning.

<!-- Image: simplified circuit of the SPDs feeding the log amplifier, with the current and voltage at each point. -->

<!-- TODO: Photo: the SPDs either side of the eyepiece. -->

## The FRE: film speed, compensation and aperture

<!-- TODO: Photo: the three FRE inputs from outside: the film speed dial, the compensation scale and the lens aperture ring with its coupling ridge. -->

To get from a light reading to a shutter speed, the circuit needs to know the film speed, any exposure compensation and the aperture the lens is set to. The FE combines all three in one part: the FRE, a resistive ring on a glass substrate around the rewind shaft. Film speed and compensation move it from the dial above. The aperture moves it through the thread and pulley from the lens mount, as described in [the mechanics](03-mechanics.md#the-aperture-coupler).

Each stop of film speed, compensation or aperture moves a brush the same distance along the track. Because the track is linear, each stop adds the same resistance: **about 0.9 kΩ per stop**. The light needs log compression to turn each doubling into an equal step, but the FRE doesn't: the stops are already built into the track. Pass a fixed current through it and the voltage across it steps evenly as well. About 40 µA would give the camera's 36 mV per stop. The circuit then only ever sees the sum of the three settings, in stops.

The FRE sits in a series string from ICA pin 14, through the FRE, then through the trimmer RV4 and on to ICA pin 16. That fits the fixed-current explanation, and so do the factory names for the trimmers:

- **RV4 ("auto level")** is in series with the FRE, so its resistance adds a constant voltage and shifts every auto speed by the same amount.
- **RV5 ("FRE γ")** would set the size of the current, and with it the millivolts per stop across the FRE.

Measurements on one serviced body show where the light and the FRE meet. With the lever out, all from +V:

| Point | Room light | Bright LED into the lens | Change |
|---|---|---|---|
| ICA pin 13 (auto speed) | −500 mV | −172 mV | 328 mV, about 9 stops |
| ICA pin 14 | −1.98 V | −1.97 V | 10 mV |
| ICA pin 16 | −2.29 V | −2.25 V | 40 mV |
| Across the string, 14 to 16 | 310 mV | 280 mV | 30 mV |

Nine stops of light moved the auto speed voltage by 328 mV, but the ends of the FRE string by only 10–40 mV. So the light isn't put out on the string: the string turns the settings into a voltage, and ICA adds that to the light reading internally. Turning the aperture ring moves pin 14 but moves pin 16 by less than 1 mV, so ICA holds pin 16 steady and pin 14 carries the settings.

> **To be verified:** the factory description says the FRE's resistance is "logarithmically compressed", but that wouldn't give even steps from a linear track, so it is probably a loose summary. The fixed-current explanation is worked out from the wiring and the FRE's figures, not from Nikon. The current through the string hasn't been measured yet, and the 30 mV change across the string with the light isn't explained: it may be a supply or reference effect.

<!-- Check: at fixed light, step the aperture or film speed one stop at a time and read the voltage across pins 14 and 16. Divide each change by the change in FRE resistance (0.9 kΩ per stop) to get the current; it should be the same at every step. Also read +V against the body with the LED on and off, to rule out supply droop, and note the film speed and aperture used. -->

You can check the FRE with an ordinary multimeter across the yellow and green wires of the FRE cord. These are the factory figures:

| Aperture | ISO | Compensation | Lower (kΩ) | Target (kΩ) | Upper (kΩ) |
|---|---|---|---|---|---|
| f/1.4 + ⅓ click | 4000 | −1 | – | 0.45 | – |
| f/1.4 | 4000 | −1 | – | 0.45 | – |
| f/2 | 4000 | −1 | 0.95 | 1.05 | 1.15 |
| f/5.6 | 4000 | −1 | 3.3 | 3.75 | 4.2 |
| f/5.6 | 100 | 0 | 8.4 | 9.45 | 10.4 |
| f/16 | 12 | +2 | 14.9 | 16.65 | – |

The last row is printed as "2.2" in the factory table. The 0.9 kΩ per stop law puts it 8 stops above the row before, which fits f/16.

When checking it:

- The first two rows should read the same.
- The step from f/1.4 to f/2 should be 0.6 ± 0.1 kΩ.
- The resistance should change smoothly as you turn the ring, with no jumps, and read the same whichever way you turn it.
- Hold the battery checker switch down while changing the film speed, otherwise it catches on the ring.

Dirt or wear on the track shows up as jumps or dropouts as you sweep it, and as a meter that's wrong at some settings and right at others. You can clean the FRE following the instructions here.

<!-- Image: simplified diagram of the FRE ring, its brushes and what each section adds. -->
<!-- TODO: Photo: the FRE ring around the rewind shaft, brushes marked. -->

## Computing the speed and driving the needle

ICA combines the light voltage and the FRE voltage into a single voltage that represents the correct shutter speed on the 36 mV per stop scale. More light, a faster film or a wider aperture each move it towards 1/1000. This auto speed voltage comes out of ICA pin 13 and goes two ways:

- **To ICB,** through a divider made of the trimmer RV7 and the fixed resistor R6, which runs to +V. ICB pin 58, the auto input of the speed selector, reads the junction between them, so ICB receives a scaled copy of the pin 13 voltage. RV7 sets the scaling, and therefore the slope of the automatic speeds.
- **To the needle,** through the trimmer RV9 and the meter movement to ICA pin 11.

Because the needle is driven straight from pin 13, it shows exactly the speed the camera will use in auto.

The meter movement is a small moving-coil meter in the shutter speed control assembly. Two trimmers set the needle:

- **RV3** sets its level.
- **RV9** sets its swing.

The two interact, so always recheck one after adjusting the other. RV3 is also in the speed dial's divider, which is described under "Choosing the speed" below.

The green needle isn't electrical at all. It's mechanically linked to the speed dial and shows what you've set.

Two quick meter checks:

| Light | ISO | Aperture | Needle should read |
|---|---|---|---|
| EV 4 | 100 | f/8 | 4 s |
| EV 14 | 100 | f/4 | 1/1000 |

<!-- Check: measure the meter movement's coil resistance and full-scale current. -->
<!-- Image: simplified circuit of the computing stage and the meter movement. -->
<!-- TODO: Photo: the meter movement and needles in the shutter speed control assembly. -->

## Memory

The FE meters through the lens, so as soon as the mirror rises the SPDs go dark. If the circuit kept reading, it would see no light and set the longest possible exposure. Instead, it remembers the reading from just before the mirror moved.

A capacitor is a natural short-term memory for a voltage. Charge it to a voltage, disconnect whatever was charging it, and it holds that voltage until the charge leaks away. In the FE, the **memory capacitor #113 (6.8 µF, 20 V)** sits between the +V rail and the memory node, which is ICA pin 10 and ICB pin 59. It's the large part just below ICA on the IC board. While the camera is metering, the memory node follows the light. When the memory is frozen, it holds.

Two switches freeze it, wired in series from ICB pin 56 to ground:

- **The mirror switch (M-SW)** on the front plate is normally closed and opens as the mirror starts to rise. Its changeover should happen when the mirror pin is 0.1–0.2 mm from the mirror-up lever.
- **The memory-lock switch (ML-SW)** opens when the self-timer lever is pushed towards the lens, so you can lock a reading and recompose.

If either switch opens, the memory is frozen. ICB can't tell which one it was.

How long the memory holds depends on leakage. The voltage on a capacitor falls at a rate equal to the leakage current divided by the capacitance. With 6.8 µF:

| Leakage | Drift | In stops |
|---|---|---|
| 1 nA | about 0.15 mV/s | negligible |
| 100 nA | about 15 mV/s | about 0.4 stop per second |

On one serviced body, with the memory lock held, ICA pin 10 drifted towards 0 mV, towards faster speeds, at about 3 mV/s when watched on an oscilloscope with a 10× probe. That probe loads the node with 10 MΩ, which on its own discharges #113 with a time constant of about 68 s (10 MΩ × 6.8 µF): about 3 mV/s from a 200 mV reading, and about 6 mV/s from 400 mV. The probe's earth was on +V, so it pulls the node towards 0 mV, the same way as the drift. So the probe accounts for all of the drift, and the camera's own leakage is too small to see this way. This is why the memory node needs a 1000 MΩ meter, or a check that doesn't leave a probe connected.

<!-- Check: lock the memory, disconnect the probe, wait 30 s, reconnect and read pin 10. Any change is the camera's own leakage. -->

A healthy circuit leaks only nanoamps. If the capacitor, the switches or the board around the memory node leak, the held voltage droops. The symptom is automatic exposures that drift on long shutter speeds or during a long memory lock, while manual speeds are fine. That fits the way the selected speed reaches ICA, described under "Choosing the speed" below. In manual, ICB is thought to drive the memory node with the dial voltage all the time, so a small leak can't pull it away.

To check it, lock the memory at ISO 100, f/5.6 and EV 9, change the light to EV 14 and fire. The speed should stay close to the unlocked value. To test the capacitor's own leakage out of circuit, put 3 V across it through a 1 MΩ resistor. Each 1 mV across the resistor is 1 nA of leakage.

**Don't confuse #113 with #114.** The 6.8 µF part is the memory capacitor. The timing capacitor is #114, 1 µF.

<!-- Image: simplified memory circuit showing #113, the mirror switch and the memory-lock switch. -->

## Choosing the speed: auto, manual and M90

ICB decides which speed voltage goes to the timing stage. It uses three analogue switches. Each one passes its voltage when it's turned on and disconnects it when it's off. The three inputs are:

| ICB pin | Input | Where it comes from |
|---|---|---|
| 58 | Auto | The computed speed, from ICA pin 13 through RV7 |
| 60 | 1/90 | A fixed tap on the speed dial, used with the SB-10 flash. Despite the name, it gives 1/125 s |
| 61 | Manual | The speed dial's wiper |

### How the selected speed gets back to ICA

> **Measured:** this section was worked out from the wiring diagram and has since been checked on a camera. What happens inside ICB is still inferred.

The comparator that ends the exposure is in ICA, but the choice of speed is made in ICB, so the selected voltage has to get from ICB back to ICA. Of ICA's sixteen pins, only two connect to ICB:

- **Pin 13** carries the auto speed voltage out to ICB pin 58.
- **Pin 10** is the memory node, shared with ICB pin 59 and the memory capacitor #113.

The dial's wiper and its fixed tap S go only to ICB, never to ICA. So whichever speed ICB selects, the only way it can reach the comparator is for ICB to put it on the memory node, where ICA reads it on pin 10. The factory voltage chart supports this: it shows ICB pins 59 and 61 and ICA pin 10 all following the same curve.

On that reading, ICB uses the memory node like this:

- **Auto, while metering:** ICB passes the auto voltage from pin 58 onto the node, so #113 follows the light.
- **Auto, mirror rising or memory lock held:** ICB lets go of the node, and #113 holds the last reading on its own.
- **Manual, or auto with an SB-10 ready:** ICB drives the node with the voltage from the dial wiper (pin 61) or the fixed tap S (pin 60).

This makes ICA pin 10 the most useful test point in the camera: in any mode, its voltage at the moment of release is the speed the shutter will use.

Measured on one serviced body from +V with the lever out, using an oscilloscope with a 10× (10 MΩ) probe:

- **Manual:** pin 10 matches the dial wiper at terminal 51.
- **Auto:** pin 10 follows the light, and also moves when the aperture or the film speed dial is changed. The memory node carries the finished answer, light and FRE already combined, not the raw light reading.
- **Auto with the memory lock held:** pin 10 stays put when the light, aperture or film speed is changed, apart from a slow drift of about 3 mV/s caused by the probe's own load (see "Memory" above).

<!-- Check: in manual, confirm pin 10 ignores the light and doesn't drift with the memory lock held, which would show ICB keeps driving the node. -->

### The speed dial

The speed dial is a resistive divider, not a switch. A resistive track runs from the 1/1000 end (M1) to the 8 s end (M2), and a wiper moved by the dial picks off a voltage part-way along it. Because the track is linear and the speed scale is logarithmic in volts, each click of the dial moves the wiper by one stop's worth of voltage. The track is fed from +V through R1 and the trimmer RV1, and returns through RV3 to ICA pin 15, which ICA holds at about −860 mV from +V. RV2 and R2 sit in parallel with the track.

- **RV1** sets the level of the manual speeds.
- **RV2** sets their span.

The dial's resistor has five pads:

| Pad | Wire | Goes to | Job |
|---|---|---|---|
| M1 | Yellow | Terminal H | 1/1000 end of the track |
| S | Brown | Terminal 50, ICB pin 60 | Fixed tap at about 1/125 (−380 mV): the flash reference and the ready-light boundary |
| S5 | White | Terminal 51, ICB pin 61 | The wiper: the manual speed voltage |
| AA | Purple | Terminal G | Auto contact: the wiper touches it at A |
| M2 | Blue | Terminal F | 8 s end of the track |

The resistor is sealed and its wiper can't be reached for cleaning.

To check the dial with the lever out, measure the wiper (terminal 51) against battery +. It should step from about −270 mV at 1/1000 to about −740 mV at 8 s, about 36 mV per click. On one serviced body it stepped from −260 mV to −718 mV, an average of 35.2 mV per click. Individual clicks ranged from 28 mV (1/125 to 1/60) to 42 mV (1/500 to 1/250), so expect some unevenness from the detents. The full readings are in the [volts per stop table](#volts-per-stop). With the batteries out and the white wire lifted, you can check it by resistance:

- **M1 to M2:** the same at every detent.
- **S5 to M1, and S5 to M2:** change in even steps in opposite directions, and always add up to M1 to M2.
- **S5 to AA:** about 0 Ω at A, open everywhere else.
- **S to either end:** fixed.

What the wiper reads at the three non-electronic settings, measured on one serviced body:

| Dial setting | Terminal 51 from +V | What it shows |
|---|---|---|
| A | +3 mV | The wiper is on the AA contact, which pulls it up to +V |
| M90 | −718 mV | The wiper stays at the 8 s end of the track |
| B | −718 mV | The wiper stays at the 8 s end of the track |

The fixed tap S read −373 mV at every setting, 2 mV from the 1/125 click.

A, M90 and B sit next to each other on the dial; M90 isn't between 1/125 and 1/60. At M90 and B, a mechanical changeover switch in the same assembly opens the magnet circuit. The shutter is then timed purely mechanically, which is why those settings work without batteries.

<!-- Check: confirm the exact dial detent sequence. The wiper readings at A, M90 and B are now measured. -->
<!-- Image: simplified diagram of the speed dial divider and ICB selection. -->
<!-- TODO: Photo: the speed dial resistor and its wiper. -->

## Timing the exposure

The simplest electronic timer is a capacitor charging through a resistor. Its voltage rises steadily from the moment charging starts, so the voltage tells you how much time has passed. Set a threshold, and a comparator can signal the moment the voltage crosses it.

In the FE, the **timing capacitor #114 (1 µF, 10 V)** is connected from ICA pin 6 to the S-SW node. It sits across the shutter's **trigger switch**, in series with a 100 Ω resistor (#118):

1. During the wind, the trigger switch closes and holds #114 discharged through the 100 Ω resistor.
2. On release, S-SW closes and powers the timing stage. The magnet now holds the second curtain.
3. The trigger switch opens just before the first curtain starts to run. #114 begins to charge, and the voltage on pin 6 starts to ramp.
4. ICA compares the ramp with the selected speed voltage. When they match, it stops sinking the magnet current and the second curtain runs.

A plain RC ramp is linear in time, but the speed voltages are logarithmic. ICA has to bridge the two somehow, and Nikon doesn't say exactly how. It could compress the ramp logarithmically, or use the target voltage to set a charging current that doubles with every 36 mV. Oscilloscope captures point to the first; see "On an oscilloscope" below. Either way, the exposure time ends up proportional to the capacitance multiplied by 2 to the power of (target voltage ÷ 36 mV).

### On an oscilloscope

The chart shows how the timing stage fits into the whole firing sequence.

![Timing chart of the FE firing sequence. Across the top are thirteen events from pulling the lever out to pushing it back in. Rows show the mirror and film gate, the switches (L-SW, M-SW, S-SW, Tr-SW, X sync and the motor drive switches) and the circuit: the memory tracking then held, the magnet current from S-SW closing to the 2nd curtain starting, and the timing ramp on ICA pin 6 falling from +V until it reaches the selected speed voltage. Measured intervals: 24 ms mirror delay and 14 ms from the magnet letting go to the mirror being down.](images/fe-sequence.svg)

These captures show pin 6 and pin 8 against the body, taken with ×10 probes in manual at 1/15 and at 1/1000. The times are read off the screen, so they're good to about a millisecond:

| Event | Pin 6 | Pin 8 | 1/15 | 1/1000 |
|---|---|---|---|---|
| Before release | 0 V | +V: no magnet current | – | – |
| S-SW closes as the mirror starts to rise | Jumps to +V: #114 is still shorted | Drops to about 0 V: the magnet is energised | 0 ms | 0 ms |
| The trigger switch opens as the first curtain starts | Starts to fall: steeply at first, then more and more slowly | Rises slowly to about 0.2–0.3 V as the coil current builds | 24 ms | 24 ms |
| The comparator fires | About 0.29 V below where it started at 1/15; about 0.07 V at 1/1000 | Flies up to about 5 V, then settles at +V: the magnet lets go | 70 ms | 25 ms |
| S-SW opens at the end of the cycle | Drops to about 0 V | +V | 84 ms | 39 ms |

- **The magnet holds from the moment S-SW closes,** not from the start of the exposure. It has gripped the armature 24 ms before the first curtain runs.
- **The ramp runs downwards from +V,** because #114 hangs from the S-SW node. Pin 6 following the S-SW node up while the trigger switch holds #114 shorted confirms where it's connected.
- **The mirror delay is 24 ms,** and the time from the magnet letting go to S-SW opening is 14 ms. Both are the same at either speed, as you'd expect from purely mechanical intervals.
- **The electrical exposure at 1/15 was about 46 ms,** from the ramp starting to the magnet letting go. That's slightly under the factory manual limits for 1/15 (49.0–79.7 ms). A tester measures the light reaching the film, which also includes the magnet's release delay and the curtains' travel, so check it on a tester before reading too much into it.
- **The flyback** when the magnet lets go peaks at about 5 V, roughly 3 V above +V.
- **S-SW bounces** as it closes. In a capture of the first 0.3 ms, the supply to the timing stage dropped out for about 25 µs and the magnet briefly lost its current. That's far too short for the armature to fall away.

#### What the ramp shows

The two speeds point to the ramp being **compressed logarithmically**, not to the charging current being scaled:

- **The end voltage depends on the speed.** If ICA scaled the charging current, the ramp would always end at the same voltage, just sooner or later. Instead it ended about 0.29 V down at 1/15 and about 0.07 V down at 1/1000. The difference, about 0.22 V, is what six stops should give on the 36 mV per stop scale (216 mV). The dial wiper readings for the two speeds differ by 209 mV.
- **The shape is a logarithmic curve.** Most of the fall happens in the first few milliseconds, and after that it slows down. Over the last part of the 1/15 ramp it falls about 30 mV each time the elapsed time doubles, close to the camera's 36 mV per stop.

So the voltage on pin 6 seems to track the logarithm of the time since the trigger switch opened, in the same stops as everything else. The comparator lets the magnet go when it reaches the selected speed voltage. That's what the factory description calls a "logarithmic time compression circuit".

> **To be verified:** these figures are read from screenshots at 1 V per division, where 36 mV is about half a pixel row, so they're consistent with the explanation but don't prove it.

<!-- Check: capture again with pin 6 at 100 mV/div, offset so +V is on screen, and zoom into the ramp using the deep memory. Take 1/1000, 1/250, 1/60 and 1/15, and use the cursors to read pin 6's fall at the moment pin 8 jumps. Each stop slower should add about 36 mV. Plot the fall against log2 of the time since the ramp started: it should be a straight line at about 36 mV per doubling. Also time 1/15 on a tester with the probe on and off. -->

That has three practical consequences:

- **An error in #114's capacitance** shifts every electronic speed by the same fraction, in auto and manual alike. A capacitor 10 % low makes every speed about 0.15 stop fast.
- **Leakage** from #114 or the pin 6 node steals some of the charging current. That matters most at the slow speeds, where the charging current is smallest. The classic sign is 1/125 correct but 2–8 s noticeably long.
- **Fixed delays,** such as the magnet's release time, add the same few tenths of a millisecond to every exposure. That matters most at 1/1000 and 1/500, which is why the tolerances are widest there.

To check #114 in circuit, take the batteries out, fire the shutter so the trigger switch is open, and leave the mirror down so S-SW is open. Measure across #114 with an LCR meter at 1 kHz and a low test level (0.3 V or less) with DC bias off. You should read about 1 µF. Then cock the shutter: the reading should fall to about 100 Ω, through #118 and the closed trigger switch. That confirms both the capacitor and the switch.

<!-- Image: simplified timing circuit with #114, #118, the trigger switch and the comparator. -->
<!-- Image: graph of the timing ramp against time, with the comparator threshold for two speeds. -->

## The magnet

The magnet is what turns an electrical decision into a mechanical one. While current flows through its coil, it holds an armature that keeps the second curtain latched. When the current stops, the armature lets go and the second curtain runs.

The magnet's positive end is connected straight to the +V rail. Its negative end runs through the mechanical changeover switch to terminal 17 on the IC board (green wire), and then to ICA pin 8. ICA completes the circuit to ground by sinking the current, which is called low-side drive. When the comparator fires, ICA stops sinking and the magnet releases.

The changeover switch is closed at A and at every electronic speed, and open at M90 and B. It isn't an auto/manual switch: auto is signalled by the dial's AA contact.

A magnet that's holding but won't release points to the circuit, and the lever-back test from the Power section confirms it. A magnet that releases erratically is usually mechanical: dirt or oil on the pole faces or the armature changes how strongly they stick. Clean the metal faces only.

<!-- Check: measure the magnet coil's resistance and holding current. -->
<!-- Image: simplified magnet drive circuit with the changeover switch. -->
<!-- TODO: Photo: the magnet and armature on the shutter unit. -->

## Battery check, ready light and flash

### Battery check

The battery check is a comparator in ICB that compares the supply with an internal reference. Its output, ICB pin 53, goes through terminal 28 to a small circuit on the FRE board:

- a 2SA811 PNP transistor (#111)
- a 4.7 µF capacitor (#112)
- 120 Ω, 1 kΩ and 220 Ω resistors (#121–#123)
- the checker LED (#124)

The checker switch on the same board is closed by the battery check lever.

When the supply is good, the LED lights. When it falls below the threshold, the LED goes out, and at the same time the transistor draws extra current. That extra load pulls the battery voltage down a little further through the cells' internal resistance, so the circuit doesn't hover at the threshold. This is called hysteresis, and it makes the LED go out cleanly instead of flickering. The checker should go out at 2.25 ± 0.15 V.

### Flash ready light and SB-10

The hot-shoe ready contact runs through the ready-light board to terminal 77, and from there to ICB pin 54. When an SB-10 flash is charged and ready:

- **In auto,** ICB switches to the flash input (pin 60, which the factory manual calls the "1/90 input") and the shutter fires at 1/125 s.
- **At manual 1/125 or slower,** the ready light in the finder stays lit.
- **At manual 1/250 or faster,** the ready light flashes at 2 Hz as a warning that the speed is too fast for flash. The flash rate comes from an oscillator on ICB pin 55, set by a 1 µF capacitor (#116) and a 330 kΩ resistor (#117).

The boundary between steady and flashing is the dial's fixed tap S, at about 1/125.

<!-- Check: measure the voltage and current the SB-10 puts on the ready contact. -->
<!-- Image: simplified checker and ready-light circuit. -->

## The whole circuit

The sections above take the circuit apart stage by stage. This section puts it back together, following one exposure from pulling out the wind lever to the second curtain closing. The mechanical side of the same sequence is in [the shutter cycle](01-camera-cycle.md).

> **To be verified:** parts of this account are worked out from the wiring diagrams and haven't yet been confirmed by measurement on a camera. The main one is how ICB detects the A setting. It's marked where it comes up.

### Switching on

The shutter is already wound, so the trigger switch is closed and holds the timing capacitor #114 discharged. Pulling the wind lever out to the stand-off closes the lever switch, L-SW, and connects the batteries to the +V rail. Everything that follows is measured from that rail, which is why the speed voltages are given from +V.

![The power stage: the batteries, the lever switch and the +V rail.](images/fe-circuit.svg#power)

### ICA works out the speed

The two photodiodes feed ICA pins 1 and 2 with a current proportional to the light. ICA log-compresses it into a voltage that steps about 36 mV per stop. The FRE adds the film speed, exposure compensation and aperture in the same stops, as a voltage across its linear track. ICA combines the two and puts the answer, the correct shutter speed for the scene, on **pin 13**. This is the auto speed voltage: about −270 mV from +V for 1/1000, down to about −740 mV for 8 s.

![The light-measuring stage: the two photodiodes feeding ICA pins 1 and 2.](images/fe-circuit.svg#light)

![The FRE stage: one resistive ring carrying film speed, compensation and aperture.](images/fe-circuit.svg#fre)

### Pin 13 drives the needle and feeds ICB

The auto speed voltage on pin 13 goes two ways:

- **To the needle.** It passes through the trimmer RV9 and the meter movement and back into ICA pin 11. The factory chart marks pin 11 at about −860 mV, so the current through the meter depends on how far pin 13 is above that level, and the black needle shows the auto speed. It does this in every mode, which is why the black needle always shows what the meter recommends, even in manual.
- **To ICB.** It passes through the divider made of RV7 and R6 to ICB pin 58, the "A input". ICB receives a scaled copy of the voltage, and RV7 sets the scaling.

![The computing stage: pin 13 feeding the meter through RV9 and ICB through the RV7 and R6 divider.](images/fe-circuit.svg#computing)

### ICB chooses the speed

ICB has three candidate speed voltages and uses the speed dial to decide between them:

- **Manual.** The dial's wiper picks a voltage off its resistive track, one stop's worth per click, and feeds it to ICB pin 61, the "M input". The track runs from +V at the 1/1000 end down to ICA pin 15 at the 8 s end. Pin 15 is a reference that ICA holds about 860 mV below +V (−873 mV measured on one serviced body), so the manual scale hangs from the same chip that does the auto calculation. Whether ICA uses that same reference internally for the auto speed hasn't been confirmed.
- **Auto.** At A, the wiper touches the AA contact, which is wired to +V. That pulls the M input right up to +V, far outside the manual range of −270 to −740 mV, and ICB treats this as the signal to use the auto voltage from pin 58 (to be verified).
- **Flash.** In auto with an SB-10 charged and ready, ICB uses the voltage from the dial's fixed tap S on pin 60 to force the flash sync speed of 1/125 s. The factory manual calls pin 60 the "1/90 input", but the tap sits at the 1/125 voltage.

![The speed selection stage: the dial's resistive track, its wiper and fixed tap feeding ICB.](images/fe-circuit.svg#selection)

### ICB puts the answer on the memory node

ICB delivers its choice to the memory node, which joins ICB pin 59, ICA pin 10 and the memory capacitor #113. This is the only route from ICB back into ICA, so it carries the selected speed in every mode.

In auto, while the camera is metering, ICB keeps driving the node with the auto voltage, so #113 follows the light. The mirror switch and the memory-lock switch are both closed, pulling ICB pin 56 to ground, and that tells ICB to keep tracking.

![The memory stage: the memory capacitor #113 and the mirror and memory-lock switches.](images/fe-circuit.svg#memory)

### Pressing the release freezes the reading

Pressing the release starts the mirror rising. Before it can cut off the light to the photodiodes, the mirror switch opens. That releases ICB pin 56, ICB stops driving the memory node, and #113 holds the last reading on its own. Holding the memory lock does the same thing earlier: it opens the memory-lock switch, which sits in series with the mirror switch.

In manual, ICB is thought to keep driving the node with the dial voltage, so the switches make no difference.

### Starting the timing ramp

As the mirror rises, the shutter switch, S-SW, closes. That powers the timing stage on ICA pin 9. ICA sinks current through the magnet on pin 8, and the magnet holds the second curtain.

Just before the first curtain starts to run, the trigger switch opens. #114 is no longer held discharged, and its voltage on ICA pin 6 begins to ramp. ICA compares that ramp with the voltage held on pin 10.

![The timing stage: S-SW, the timing capacitor #114 and the trigger switch.](images/fe-circuit.svg#timing)

### Closing the shutter

When the ramp on pin 6 reaches the pin 10 voltage, ICA stops sinking the magnet current. The magnet lets go of the second curtain, which runs and closes the shutter. A higher (less negative) pin 10 voltage is reached sooner, giving a fast speed. A lower one takes longer, giving a slow speed.

At M90 and B, none of this applies. The changeover switch in the speed dial assembly disconnects the magnet, and the shutter is held and released mechanically.

![The magnet stage: the magnet, the M90/B changeover switch and the drive from ICA pin 8.](images/fe-circuit.svg#magnet)

### Resetting

When the mirror comes back down, the mirror switch closes again, so ICB goes back to tracking the light. S-SW opens and the timing stage switches off. Winding the camera closes the trigger switch, discharging #114, and the circuit is ready for the next frame.

## Reference tables

### Speed voltages and test points

All voltages are measured from +V with the lever out.

| Point | Condition | Factory target | Measured on a serviced body |
|---|---|---|---|
| Dial wiper (terminal 51, ICB pin 61) | Dial at 1/1000 | −270 mV | −260 mV |
| Dial wiper (terminal 51, ICB pin 61) | Dial at 1/15 | −490 mV | −469 mV |
| Dial wiper (terminal 51, ICB pin 61) | Dial at 8 s | −740 mV | −718 mV |
| Dial tap S (terminal 50, ICB pin 60) | Any setting | −380 mV | −373 mV |
| Selected speed | SB-10 ready, auto | about −380 mV (1/125) | – |
| ICA pin 15 | Lever out | −860 mV (marked near pins 15 and 16 on the factory chart) | −873 mV |
| ICA pin 16 | Room light, lever out | – | −2.29 V |
| Selected speed, ICA pin 10 (memory node) | Any mode, at the moment of release | The speed voltage for the speed being used, from the table under "Volts per stop" | Matches terminal 51 in manual; with the memory lock held, drifts about 3 mV/s on a 10 MΩ probe (the probe's load) |

ICA pin 10 should split a speed fault in two, though this still needs confirming on a camera. If its voltage is wrong, the fault is before it: in the computing, the dial or ICB's selection. If its voltage is right but the speeds are wrong, the fault is after it: in the timing capacitor #114, the trigger switch or the magnet. Measure it with a 1000 MΩ meter, because a normal meter will load the memory node.

<!-- Check: fill in the measured column from serviced bodies, and add the conditions for the SPD (−510 mV) and RV5 (+240 mV) readings. -->

### IC pins

#### ICA (M51853J)

| Pin | Function |
|---|---|
| 1, 2 | Photodiodes, via terminals 78 and 79; #120 from pin 2 to +V |
| 3, 4, 16 | Resistor block A, with RV4, RV5 and RV13 |
| 5 | #115 (0.1 µF) to ground, to stop oscillation |
| 6 | Timing ramp: #114 and the trigger switch, via terminal 74 |
| 7 | Ground |
| 8 | Magnet drive, via terminal 17 and the changeover switch |
| 9 | S-SW node |
| 10 | Memory node, with ICB pin 59 and #113 |
| 11 | Meter return: the other end of the meter movement |
| 12 | +V |
| 13 | Auto speed output: through RV7 to ICB pin 58, and through RV9 to the meter |
| 14 | To the FRE board, terminal 3 |
| 15 | 8 s end of the speed dial divider, via RV3 |

#### ICB (M51857P)

| Pin | Function |
|---|---|
| 52 | Ground |
| 53 | Battery check output, via terminal 28 to the FRE board |
| 54 | Hot-shoe ready signal, via terminal 77 |
| 55 | 2 Hz oscillator (#116, #117) |
| 56 | Memory switches, via terminal 26 |
| 57 | Via terminal C to R6 and the dial's AA (auto) contact |
| 58 | Auto speed input, from ICA pin 13 through RV7 |
| 59 | Memory node |
| 60 | Flash input ("1/90 input" in the factory manual), from dial tap S via terminal 50; gives 1/125 s |
| 61 | Manual speed input, from the dial wiper via terminal 51 |

<!-- Check: confirm what ICA pin 14 does at the FRE board, and how ICB pin 57 uses the AA contact. -->

### Board terminals and wiring

| Wire | Colour | IC board terminal | Job |
|---|---|---|---|
| Speed dial M1 | Yellow | H | 1/1000 end of the dial track |
| Speed dial M2 | Blue | F | 8 s end of the dial track |
| Speed dial AA | Purple | G | Auto contact |
| Speed dial S | Brown | 50 | Fixed tap, about 1/125 |
| Speed dial S5 | White | 51 | Dial wiper |
| Meter | Red / black | I / 73 | Meter movement |
| Magnet − | Green | 17 | Via the changeover switch to ICA pin 8 |
| Trigger switch | Blue | 74 | To ICA pin 6 |
| Shutter switch | Pink, orange | 32 / 33 | S-SW |
| Memory switches | Black | 26 | To ICB pin 56 |
| Hot-shoe ready contact | – | 77 | To ICB pin 54 |
| FRE cord | Black, green, orange, yellow | FRE board | FRE (yellow and green), checker and LED circuit |

<!-- Check: confirm every assignment on a body before publishing, and fill in the power cord, the yellow trigger cord and the magnet + wire. -->

The dial wires, especially the white wiper wire at terminal 51, and the green magnet wire at terminal 17 are the joints most worth inspecting. A cracked joint or a wire broken inside its insulation gives intermittent faults that can come and go as the top cover is fitted.

### Trimmers

The trimmers are marked S (shutter speed), M (meter needle) or V (voltage). The arrow beside each shows the direction that slows the speed, increases the needle swing or lowers the voltage. The factory sets them when the board is built. Only adjust them if a measurement shows a fault, and then in this order:

| Order | Trimmer | Adjusts | Factory target |
|---|---|---|---|
| 1 | RV13 | Offset | At EV 14, ICA test terminals a and b within 0.5 mV of each other |
| 2 | RV7 | Auto slope | ISO 100, f/16: the time at EV 9 is 31.5–32.4 × the time at EV 14 |
| 3 | RV5 | FRE slope | ISO 12, +1, f/5.6, EV 14 against ISO 3200, −1, f/5.6, EV 4: ratio 0.96–1.039 |
| 4 | RV4 | Auto level | ISO 100, f/5.6, EV 9: 60.2–64.9 ms (1/15) |
| 5 | RV2 | Manual slope | 1/2 s is 31.5–32.4 × 1/60 |
| 6 | RV1 | Manual level | 1/125: 8.67–9.61 ms; 1/60: 14.6–16.7 ms; 1/2: 467–535 ms; 8 s: 7000–9000 ms |
| 7a | RV3 | Meter level | ISO 200, f/5.6, EV 9: needle on 1/30 |
| 7b | RV9 | Meter swing | ISO 200, f/5.6, EV 14: needle on 1/1000 |

The adjustment procedures are in [Adjust the auto exposure](../06-repair-guides/03-adjust-auto-exposure.md) and [Adjust the manual speeds](../06-repair-guides/04-adjust-manual-speeds.md).
