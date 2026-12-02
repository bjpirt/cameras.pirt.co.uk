---
title: "Servicing the Nikon FE"
type: guide
published: true
variants_tested: []
---

# Servicing the Nikon FE

This chapter is how to service an FE from start to finish. The rule throughout is to measure first, change only what's out of spec, and measure again. Most FEs need cleaning, new seals and minor adjustment. Every trimmer you turn without a reason is one more thing that can end up worse than Nikon left it.

The theory behind each system is in [How the camera works](03-how-the-camera-works/index.md), the disassembly in [Disassembly Guides](04-disassembly-guides/index.md), and the detailed adjustment procedures in [Repair Guides](06-repair-guides/index.md). This chapter ties them together in the order to do them.

## Order of work

1. **Intake baseline:** measure everything before touching anything.
2. **Disassembly:** as far as the work needs, photographing each stage.
3. **Mechanical:** the shutter and magnet, mirror box, wind and transport.
4. **Switches and contacts.**
5. **Resistive elements:** the FRE and the speed dial.
6. **Board, flex and wiring:** including the capacitors.
7. **Electrical adjustment:** only if something is still out of spec, and in the factory order.
8. **Alignment:** only what was disturbed.
9. **Sign-off:** re-measure, soak test, test roll and a written record.

The electrical adjustment comes late on purpose. A dirty magnet, a sticky switch or a cracked joint all show up as wrong speeds, and adjusting the trimmers to hide them just moves the fault somewhere else.

## Intake baseline

Before disassembling, record how the camera behaves, with batteries or a bench supply at 3.0 V. These figures become the "before" column of the service record, and they often point straight at the fault. [Diagnosing faults](06-repair-guides/01-diagnosing-faults.md) explains how to read the pattern of errors.

- **Visual:** battery chamber corrosion, dents in the top cover over the FRE, seals and mirror foam, prism desilvering, the shutter blades.
- **Functions:** wind, counter and reset, both needles, the memory lock, the self-timer, the battery check, M90 and B.
- **Lever-back test:** set 8 s, fire and push the lever in mid-exposure. The shutter should close at once. If it does, the magnet circuit and the lever switch are working.
- **Shutter speeds on a tester**, in manual and auto, against the factory limits below. Record the error in stops.
- **Meter:** two points, ISO 100 at f/8 and EV 4 (needle on 4 s), and at f/4 and EV 14 (needle on 1000).
- **Supply current** at each stage, from the table below.
- **Battery checker:** the lowest voltage at which it still lights, on a bench supply.

### Factory limits

Manual speeds:

| Setting | Limits |
|---|---|
| 1/1000 | 0.68–1.41 ms |
| 1/125 | 7.81–11.2 ms |
| 1/15 | 49.0–79.7 ms |
| 1 s | 785–1275 ms |
| 8 s | 6277–10190 ms |

Auto, with a lens at the stated aperture:

| Aperture | ISO | Light | Expected | Limits |
|---|---|---|---|---|
| f/5.6 | 100 | EV 9 | 62.5 ms | 44.2–88.4 ms |
| f/5.6 | 100 | EV 14 | 1.95 ms | 1.38–2.76 ms |
| f/5.6 | 100 | EV 4 | 2000 ms | 1414–2828 ms |

Supply current:

| Condition | Current |
|---|---|
| Lever out (L-SW on) | about 1–2.5 mA |
| Shutter cocked (trigger switch on) | about 1–2.5 mA |
| Shutter switch on (S-SW), magnet energised | about 12–20 mA |

Switch off promptly if the current is far above these. A very high current can damage the ICs.

Other limits:

- **Repeatability:** five shots at auto 1/15 (ISO 100, f/5.6, EV 9) within 10 ms of each other.
- **Evenness:** at 1/1000, the exposure across the frame varies by no more than 0.25 EV.
- **Battery checker:** lights down to 2.25 ± 0.15 V.
- **X sync:** contact lag 0.3–1.0 ms.

The full tables are in [the electronics](03-how-the-camera-works/02-electronics.md#reference-tables).

<!-- TODO: Photo: the camera on the bench with the tester and bench supply set up for the baseline. -->

## The shutter and release magnet

**What goes wrong.** Dirt and old oil on the magnet's pole faces and armature, which make the electronic speeds erratic or the shutter hang open. Oil on the blades, which makes the curtains slow or sticky. A second-curtain brake spring set too tight, which can stop the curtain returning.

- **Magnet:** clean the pole faces and the armature with solvent on a lint-free swab, metal faces only. Don't let solvent run into the coil. See [Cleaning the shutter release magnet](06-repair-guides/09-cleaning-the-shutter-release-magnet.md).
- **Blades:** keep them dry. Never oil them. If they're oily, the shutter needs to come out for proper cleaning.
- **Brake:** check that the second curtain stops cleanly at the end of its run without bouncing, and returns when wound.
- **Curtain travel:** there's no published figure, so compare against a known-good FE. See [Adjusting the shutter travel times](06-repair-guides/02-adjust-shutter-travel-times.md).
- **M90 and B:** check both work with the batteries out. If M90 sometimes behaves like B, the B lever eccentric screw needs setting.

**Check:** the speeds at 1/1000, 1/125 and 1/15 against the limits above, before going further. A cleaned magnet can sometimes bring a camera back into spec on its own.

> **Spring tension:** the curtains are under tension whenever the shutter is cocked. Work on the shutter with it fired unless a step says otherwise.

<!-- TODO: Photo: the magnet pole faces and armature, before and after cleaning. -->

## Switches and contacts

**What goes wrong.** Oxide and old lubricant on the contacts, and contact blades bent out of adjustment. Each switch has a different job, so a bad one gives a recognisable fault, worked through in [the electronics](03-how-the-camera-works/02-electronics.md):

| Switch | If it fails |
|---|---|
| L-SW, lever switch | No power, or power that comes and goes as the lever moves |
| M-SW, mirror switch | Long auto exposures, because the reading isn't frozen before the mirror blacks out the finder (fails closed), or a reading that never follows the light (fails open) |
| ML-SW, memory-lock switch | The memory lock doesn't hold, or the reading is always frozen |
| S-SW, shutter switch | No timing: the shutter hangs open or fires at the fastest speed |
| Tr-SW, trigger switch | The shutter hangs open (fails closed) or every speed is very fast (fails open) |
| M90/B changeover | The magnet stays in circuit at M90 and B, or is cut out at electronic speeds |

- Clean each contact with contact cleaner on a strip of paper drawn through the closed contacts. Don't use abrasives on plated contacts.
- **Mirror switch:** it should change over when the mirror pin is 0.1–0.2 mm from the mirror-up lever, and its insulation should be at least 10 MΩ.
- **X sync:** insulation at least 30 MΩ.
- Check every switch through its whole cycle with a continuity meter, slowly, watching for a contact that makes late or chatters.

<!-- Check: confirm the MD switch clearance (about 0.8 mm in the research notes) and how each switch is reached and adjusted on a body. -->
<!-- TODO: Photo: the mirror switch on the front plate, with its clearance shown. -->

## The FRE

**What goes wrong.** Dirt on the resistive track or the brushes, which gives a meter that jumps or reads wrong at some settings. Dents in the top cover over the rewind shaft can press on it.

- Clean the track and brushes very gently with a solvent that doesn't attack the glass substrate or the track. Don't rub the track.
- Measure across the FRE cord's yellow and green wires against the factory table under "The FRE" in [the electronics](03-how-the-camera-works/02-electronics.md). At f/5.6 and ISO 100 with no compensation, it should read 8.4–10.4 kΩ.
- Sweep the aperture and film speed slowly with the meter connected. The resistance should change smoothly, about 0.9 kΩ per stop, with no jumps and the same reading in both directions.
- f/1.4 with and without the extra third of a click should read the same, and f/1.4 to f/2 should differ by 0.6 ± 0.1 kΩ.

> **Warning:** the FRE's brushes are thin and easily bent.

<!-- Check: write up the FRE cleaning method and solvent once tested, and the refitting procedure with the aperture setting. -->
<!-- TODO: Photo: the FRE track and brushes. -->

## The speed dial

**What goes wrong.** Faults turn up in two places. Inside the dial's resistor, #570, the track can break or the wiper can stop making good contact; the factory fault tables list track breaks either side of the fixed tap S. Outside it, one of its five wires or their joints can crack. The resistor is sealed, so its track and wiper can't be cleaned or repaired, but the wires can. Check the wires first for that reason. The white wiper wire at terminal 51 matters most, because it's the only route for the manual speed voltage: a fault there makes the manual speeds wrong while auto still works.

- With the lever out, measure the wiper (terminal 51) against battery + at every click. It should step from about −270 mV at 1/1000 to about −740 mV at 8 s, about 36 mV per click, and read about 0 V at A. One serviced body read −260 mV to −718 mV; the full readings are in [the electronics](03-how-the-camera-works/02-electronics.md#the-speed-dial).
- Flex each of the five wires while watching the voltage. A reading that jumps points to a broken strand or a cracked joint.
- If the track itself is bad, the only fix is a replacement assembly from a donor FE. The FE2's dial is different and won't work.

## IC board, flex and wiring

**What goes wrong.** Cracked solder joints, broken wires inside their insulation and cracks in the flex, all of which give faults that come and go, often as the top cover goes on.

- Inspect the board under magnification. The joints most worth checking are the dial wires at terminals 50 and 51, the magnet wire at terminal 17 and the trigger switch wire.
- Reflow suspect joints with a temperature-controlled iron and as little heat as possible. The ICs are custom and irreplaceable.
- Remove the silicone coating with xylene only where you need to measure or solder, and recoat afterwards.
- Check the flex for cracks where it folds over the prism.

> **Warning:** the IC board is a flex circuit folded over the prism. Don't flatten it or bend it at a new place.

### Capacitors

The two capacitors that matter are the memory capacitor #113 (6.8 µF) and the timing capacitor #114 (1 µF). Replace them only if they measure out of spec.

- **#114:** with the batteries out, the shutter fired and the mirror down, measure across it with an LCR meter at 1 kHz and a low test level. It should read about 1 µF. Cocking the shutter should drop the reading to about 100 Ω, which also proves the trigger switch. A capacitor that has lost capacitance makes every electronic speed fast by the same number of stops. One that leaks makes the slow speeds wrong first.
- **#113:** a leaky memory capacitor makes auto exposures drift during a long memory lock. Measure its drift at ICA pin 10 with the lock held, using a meter of 1000 MΩ or more, or a probe that you connect only briefly.
- To test either out of circuit, put 3 V across it through a 1 MΩ resistor. Each 1 mV across the resistor is 1 nA of leakage.

## The meter and needles

- With the lever pushed in, the black needle should rest above the centre of the B–M zone. If it doesn't, the needle or its movement is bent or binding.
- Move the light slowly and watch for the needle sticking.
- The green needle is mechanical. It should follow the speed dial cleanly at every click.

## The mirror box

**What goes wrong.** Degraded mirror foam, a dry or sticky air damper, and a ringing mirror spring.

- Replace the mirror foam. See [Replacing degraded foam](06-repair-guides/08-replacing-degraded-foam.md).
- Check the damper: the mirror should rise briskly and stop without bouncing.
- If the mirror spring rings, see [Damping the ringing mirror spring](06-repair-guides/07-damp-ringing-mirror-spring.md).
- At the top of its travel, the mirror should stop 3–5 mm short of its buffer when it releases the shutter.

Removing the mirror box is covered in [Remove the mirror box](04-disassembly-guides/02-remove-mirror-box.md), with its own checks for refitting.

> **Glued parts:** the mirror is glued to its holder. Don't use solvent near the mirror's edges.

## Wind and transport

**What goes wrong.** Old grease that has dried or migrated, a slipping take-up clutch, and a counter that skips.

- Clean out old grease and re-lubricate sparingly at the factory grease points only. Excess grease migrates to the shutter and the mirror box.
- The take-up spool's friction clutch should slip at 220–260 g·cm.
- Wind slowly and quickly, several times each. The shutter should cock and the mirror should charge every time.
- Check the counter advances one frame per stroke and resets when the back is opened.
- Several screws and collars in the sprocket and spool assemblies have left-hand threads.

<!-- Check: list the factory grease points and lubricants (Appendix J). -->

## Electrical adjustment

Only adjust the trimmers when the camera is still out of spec after everything above. The factory sets the board's offset and auto values when it's built, and their procedure says the first steps are only for a fault.

You need a shutter tester and a calibrated light source. The trimmers have to be adjusted in this order, because the later ones depend on the earlier ones:

| Order | Trimmer | What it sets |
|---|---|---|
| 1 | RV13 | Offset of the photodiode inputs |
| 2 | RV7 | Auto slope (γ) |
| 3 | RV5 | FRE slope (γ) |
| 4 | RV4 | Auto level |
| 5 | RV2 | Manual slope (γ) |
| 6 | RV1 | Manual level |
| 7 | RV3 and RV9 | Meter level and slope; they interact, so recheck one after the other |

The procedures are in [Adjusting the auto exposure](06-repair-guides/03-adjust-auto-exposure.md) and [Adjusting the manual speeds](06-repair-guides/04-adjust-manual-speeds.md). What each trimmer does in the circuit is in [the electronics](03-how-the-camera-works/02-electronics.md).

> **Point of no return:** before turning any trimmer, mark its position. Once it's moved, the only way back is the full adjustment procedure.

## Alignment

Only check what the work disturbed:

- **Flange distance:** 46.67 ± 0.02 mm from the lens mount to the film rails, if the front plate came off.
- **Mirror angle, infinity focus and frame coverage,** if the mirror box or the finder was disturbed.
- **The FRE position,** if the FRE came off.

## Sign-off

1. Re-measure everything from the intake baseline, and record it beside the "before" figures.
2. Run a soak test of about 50 cycles across the speeds, then measure the speeds again. Anything that has drifted isn't finished.
3. Shoot a test roll. Slide film shows exposure errors most clearly. Include fast and slow speeds, auto and manual, and a flash shot.
4. Write the service record: what was found, what was done, and the before and after measurements.

## What to replace

- **Always:** light seals, mirror foam, corroded contacts and damaged insulation.
- **Only on evidence:** the capacitors, the speed dial assembly and the FRE. Replacing working original parts adds risk without adding anything.
