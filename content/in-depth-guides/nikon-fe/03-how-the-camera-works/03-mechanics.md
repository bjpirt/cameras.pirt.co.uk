---
title: "Understanding the mechanics"
type: guide
published: true
variants_tested: []
---

# Understanding the mechanics

Apart from the shutter timing and the meter, the FE is a mechanical camera, and its mechanics are almost the same as the FM's. A single stroke of the wind lever does all the work: it advances the film, moves the counter on, cocks the shutter and charges the mirror. The shutter release then lets that stored energy go in a fixed order. This page goes through each mechanism in turn. The order they run in is covered in [the shutter cycle](01-camera-cycle.md).

## The mirror

- The mirror is instant-return. It sits on a holder in the mirror box, which is built onto the front plate.
- Winding charges the mirror. A fork on the charge lever pushes the mirror charge pin, tensioning the mirror-up spring and latching the mirror-up lever.
- Pressing the release frees the mirror-up lever, and its spring flips the mirror up. On the same movement, the stop-down lever closes the lens to the taking aperture.
- At the top of its travel, the mirror trips the shutter's first curtain.
- An air damper (a small piston in a cylinder) slows the mirror so that it doesn't bounce. A sticky or dry damper shows up as a slow or hesitant mirror.
- The mirror switch on the front plate changes over as the mirror starts to rise. It freezes the meter reading in the memory capacitor so that the light falling on the meter during the exposure can't change it. The circuit side of this is covered in [the electronics](02-electronics.md).
- When the second curtain finishes its run, it trips the mirror-down signal lever. That releases the mirror-down latch and the mirror drops back.
- The focusing screen frame is part of the same assembly. Pulling the screen lock spring lets the frame drop down so the screen can be changed through the lens mount.

<!-- Image: diagram of the mirror box from the side, showing the mirror, mirror-up lever and spring, charge pin, air damper and mirror-down latch, with the mirror down and up. -->
<!-- TODO: Photo: the mirror box from the front with the lens removed, mirror raised, showing the damper and the mirror switch. -->

## The shutter

- The shutter is a self-contained vertical-travel unit with metal blades. As well as the curtains, it carries the holding magnet, the trigger switch, the X sync contact and the self-timer mechanism.
- Winding cocks the shutter through the shutter charge lever, which is driven by the set cam on the wind shaft.
- At electronic speeds, the magnet holds the second curtain. The trigger switch opens as the first curtain starts to move, which starts the timing, and when the time is up the circuit drops the magnet and the second curtain runs.
- At M90 and B, mechanical levers hold the second-curtain release instead of the magnet, and the magnet circuit is switched out. That's why those two settings work with no batteries.
- A brake on the second curtain stops it at the end of its run. If the brake spring is too tight, the curtain can fail to return.
- Each curtain's spring tension can be adjusted, which sets its travel time. There's no published figure for curtain travel time, so compare against a known-good body.
- Dirty magnet pole faces are a common cause of erratic electronic speeds. Clean the metal faces only.
- For how vertical metal-bladed shutters work in general, see [Camera shutters](../../../../articles/camera-shutters.md). For setting curtain speeds, see [Adjusting shutter speeds](../../../../articles/adjusting-shutter-speeds.md).

<!-- Image: diagram of the shutter unit, showing the two curtains, the charge lever, the magnet and armature, the trigger switch and the second-curtain brake. -->
<!-- TODO: Photo: the shutter unit out of the body, with the magnet and trigger switch marked. -->

## The winding mechanism

- The wind lever has a 30° stand-off and a single 135° stroke. Pulling it out to the stand-off closes the lever switch, which is the camera's main power switch. Pushing it flush cuts all power, including to the magnet.
- The wind shaft turns the advance gear and the set cam. The set cam drives the shutter charge lever, which cocks the shutter, and the charge lever, which charges the mirror.
- The advance gear drives the sprocket and the take-up spool. The spool has a friction clutch (220–260 g·cm), so it can always take up film without tearing it as the roll gets fatter.
- A stopper cam on the sprocket shaft stops the film after exactly one frame.
- A ratchet cam and pendulum on the underside of the wind mechanism make sure the shutter is fully cocked whether the lever is pushed slowly or quickly, gently or hard.
- Several screws and collars in the sprocket and spool assemblies have left-hand threads. Remember this when undoing them.
- The motor coupling and the motor drive switches sit at the bottom of the same train, so a motor drive turns exactly the same parts as the lever does.

<!-- Check: confirm the ratchet cam and pendulum's exact job on a body; the description above is based on the adjustment it needs, not on watching it work. -->
<!-- Image: diagram of the wind train from below, showing the wind shaft, set cam, advance gear, sprocket, spool and clutch, shutter charge lever and charge lever. -->
<!-- TODO: Photo: the underside of the wind mechanism with the bottom cover off, showing the ratchet cam and pendulum. -->

## The film counter

- The counter is additive. It counts up from S, under the wind lever.
- An eccentric shaft driven by the wind moves a ratchet claw, which pushes the counter ratchet on by one tooth per stroke.
- A spring winds up as the counter advances. When the back is opened, the counter reset lever releases the ratchet and the spring returns the dial to S.
- The position of the eccentric shaft is set on assembly. If it's wrong, the counter skips, advances two frames at once or doesn't advance at all.
- Whenever the counter or the upper base plate has been disturbed, check that the counter advances one frame per stroke and resets when the back is opened.

<!-- Image: diagram of the counter ratchet, claw, eccentric shaft and reset lever. -->
<!-- TODO: Photo: the counter dial and ratchet with the top cover off. -->

## The blank shot prevention mechanism

- The shutter release is locked until the lever has completed a full stroke, so it's impossible to fire a half-cocked shutter. Once the shutter has fired, the release stays locked until the camera is wound again.
- The part that does this is the blank-exposure preventer lever, which rides on the charge lever beside the mirror charge pin. It has to engage the collar on the mirror charge pin before the wind mechanism lets go of the lever on its return stroke.
- The motor drive's take-up switch bears on the same lever, which is how a motor drive knows when the wind is complete.
- The multi-exposure lever beside the wind lever bypasses the film advance. It moves the charge cam claw release lever, so the next stroke cocks the shutter and charges the mirror without moving the film.

<!-- Check: confirm on a body which part locks the release after firing and which part locks the wind after a full stroke. -->
<!-- Image: diagram of the blank-exposure preventer lever and mirror charge pin, showing the locked and released positions. -->
<!-- TODO: Photo: the multi-exposure lever and its washer, with the claw release lever it moves. -->

## The aperture coupler

The lens's aperture reaches the meter through a chain of mechanical parts:

1. The meter coupling ridge on the lens pushes the coupling piece on the aperture ring around the mount.
2. A thread runs from that ring to a pulley, which is kept tight by a spring.
3. The pulley turns a gear that moves a brush across the FRE, the resistive ring that also carries the film speed and compensation settings.

- On AI lenses at full aperture, the coupling piece meets the ridge at 37°30′ for f/1.2 to f/1.4 lenses and at 35° for slower ones such as f/1.8.
- The coupling tab folds up so that pre-AI lenses can be fitted. With the tab folded, metering is stop-down.
- A stretched thread, a weak spring or a dirty brush causes a metering error that changes with aperture. If the meter is right at one aperture and wrong at others, look here first.
- The separate stop-down lever in the mirror box pushes the lens's aperture lever to close the lens down at the moment of exposure.

<!-- Image: diagram of the coupling chain from the lens ridge to the FRE brush, with the thread route around the mount and pulley. -->
<!-- TODO: Photo: the coupling ring and thread with the top cover and FRE exposed. -->

## The self timer

- The self-timer is mechanical. The lever on the front of the camera turns a pair of gears on the front plate, which wind a geared escapement in the shutter unit.
- Turn the lever down to set it, then press the release to start it. It can be cancelled by turning the lever back before you press the release.
- Pushing the same lever towards the lens works the memory lock. Partway through that movement it opens the memory switch, which holds the meter reading.
- If the memory lock doesn't hold, check the gap and contact pressure at the memory switch before suspecting the circuit.

<!-- Check: confirm how the self-timer is started and cancelled on a body. -->
<!-- Image: diagram of the self-timer lever, its gears and the memory switch, showing the self-timer and memory-lock directions. -->
<!-- TODO: Photo: the front plate with the self-timer lever and memory switch exposed. -->
