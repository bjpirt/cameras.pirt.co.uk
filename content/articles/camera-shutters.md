---
title: "Camera shutters: the different types and how they work"
published: true
description: "How leaf, cloth-curtain and metal-blade shutters work, what limits their speed, and what wears."
collection: article
image: images/film-gate.jpg
---

# Camera shutters: the different types and how they work

The shutter is arguably the most important and complex part of the camera. It controls how long the film is exposed for and its accuracy is essential to get good exposures. This article runs through the different types of shutter and goes into detail on how they work.

## What a shutter does

A shutter keeps the film in the dark until the moment of exposure, then lets light through for a set time. That time, together with the aperture, decides how much light the film receives.

The shutter has other jobs as well:

- It stays light-tight while the film is wound on and the shutter is cocked.
- It fires a flash at the right moment, when the frame is uncovered.
- In an SLR, it has to work in step with the mirror and the lens diaphragm.

## The two main families

A shutter can sit in one of three places in the light path:

- **In the lens**, between the glass elements, close to the aperture.
- **Behind the lens**, between the rear element and the mirror or film.
- **Just in front of the film**, at the focal plane, built into the camera body.

![Side views showing a shutter between lens elements, behind the lens, and just in front of the film at the focal plane. Light travels from left to right; all three shutters are shown open.](images/shutter-arrangements.svg)

Near the aperture, light from every part of the scene passes through the same small opening. A shutter there dims and brightens the whole image at once as it opens and closes, so every part of the frame gets the same exposure. The opening is small, so the shutter can be small and light, but each lens needs a shutter of its own, so they are often used in fixed lens cameras, though some medium format cameras use interchangeable lenses including the shutter (e.g. Bronica). Shutters that work in this way are commonly called **Leaf Shutters**.

<!-- TODO: Photos of leaf shutters -->

An alternative shutter arrangement is the **Focal Plane Shutter**. At the focal plane, the shutter sits a few millimetres in front of the film and covers the whole 24 × 36 mm frame. It's built in to the body, so lenses can be changed with no impact on the shutter, but it must be large enough to cover the frame and it exposes the film in sequence rather than all at once. That difference sets each type's top speed, its flash sync speed and how it has to be tested.

<!-- TODO: Photos of focal plane shutter -->

## Leaf shutters

A leaf shutter is a ring of thin metal blades, usually between two and five, that sits between the lens elements beside the aperture. Each blade pivots on a pin in the shutter body. A drive ring, turned by a spring, swings all the blades outwards together to open the shutter, then back inwards to close it.

![Schematic front views of a five-blade leaf shutter, closed, partly open and fully open, with the blades, pivot pins and drive ring labelled.](images/leaf-shutter.svg)

At the fastest speeds, the blades simply open and close as quickly as the spring allows. Turning the shutter dial to select a speed will adjust a spring to control how slow or fast the shutter blades move. For slower speeds, a gear train holds the blades open and lets them close only after a delay. The train is slowed by an escapement (a small pallet rocking against a toothed wheel, as in a clock), and the speed dial changes how much of the train has to run before the blades are released. In electronically controlled leaf shutters, found in many automatic compacts, a magnet and a timing circuit take the place of the gear train.

A leaf shutter uncovers the whole frame at once, so a flash can fire at any speed: the frame is fully exposed at the moment of the flash, however short the exposure. Leaf shutters are also quiet and cause little vibration, because the moving parts are small and light.

The limit is speed. The blades take a fixed time to open and close, and at fast speeds that time is a large part of the exposure. Leaf shutters are rarely faster than 1/500 s for this reason.

The opening and closing also make a leaf shutter's effective exposure depend on the aperture. With the lens wide open, the blades must swing almost fully open before all of the light gets through, so the effective exposure is noticeably shorter than the time the blades are moving. Stopped down, the blades uncover the small aperture early in their travel, so the effective time is closer to the total time the blades are moving. The difference is largest at the fastest speeds, where the opening and closing make up most of the exposure.

## Focal-plane shutters

A focal-plane shutter uses two curtains that cross the film one after the other. When the shutter is cocked, the first curtain covers the film gate. On release, the first curtain runs across and uncovers the film; the second curtain follows and covers it again. The exposure at any point on the film is the time between the first curtain uncovering it and the second curtain covering it.

![An illustration of how a shutter works at different speeds](images/focal-plane-curtains-sequence.svg)

### Slow speeds and fast speeds

At slow speeds, the first curtain crosses the whole gate before the second curtain is released. For a moment the whole frame is uncovered, and the exposure is set by the delay before the second curtain starts.

At fast speeds, the second curtain starts before the first has finished. A slit of light then crosses the film between the two curtains, and each point on the film is exposed only while the slit passes over it. The exposure time at each point is the width of the slit divided by the speed of the curtains. For example, if the curtains cross 36 mm in 12 ms, they move at 3 mm per millisecond, so a slit 3 mm wide gives each point 1 ms, or 1/1000 s. Faster speeds use a narrower slit rather than faster curtains. This is the real innovation of this style of shutter.

It is important not to think of this as a constant width slit travelling at a constant speed. In reality, due to the physical fact that things with mass take time to accelerate, the curtains are normally accelerating as they move across the frame. However, because they are both tuned to move with the same acceleration, this means that avery point on the negative is still exposed for the same amount of time. As an illustration of this, imagine two people in an airport walking onto a travelator 10 seconds apart. The time between them is always 10 seconds even as they move further apart as the first steps on to the travelator.

Here's an interactive demonstration of the curtains travelling at different shutter speeds:

![Interactive diagram of the curtains crossing the film gate, with shutter speed controls.](images/focal-plane-curtains-accelerating.svg "interactive:images/focal-plane-curtains-accelerating.svg")

### Curtain travel time

The time a curtain takes to cross the gate is its travel time. It is set by the strength of the drive spring, the mass of the curtain and any friction in the rollers, linkages or pivots. The curtains start from rest and are still accelerating as they cross, so they move faster at the end of the gate than at the start.

Travel time sets the flash sync speed. A flash is effectively instantaneous, so it must fire while the whole frame is uncovered, after the first curtain has finished and before the second starts. The fastest speed at which that happens is the sync speed, and its exposure time can never be shorter than the travel time. The Pentax K1000's sync speed is 1/60 s and the Nikon FE's is 1/125 s, so their curtains must cross the gate in less than about 16 ms and 8 ms respectively.

The frame is also not exposed all at once. At fast speeds, the top of the frame (or one side) is exposed a few milliseconds before the bottom (or the other side). A fast-moving subject can therefore appear stretched or leaning, as in Jacques Henri Lartigue's well-known 1912 photograph of a racing car with oval wheels.

## Horizontal roller-based focal-plane shutters

The horizontal shutter is the older of the two designs and almost all designs appearing in 35mm cameras are based on the original design from 1914 by Oskar Barnack. Its two curtains are flexible and roll up like blinds, and they cross the long side of the frame, 36 mm, from side to side.

<!-- TODO: Photo of roller shutter -->

### Construction

Each curtain runs between two rollers on opposite sides of the gate: a drive roller containing a coil spring, and a roller the curtain is wound onto when the shutter is cocked. Cocking winds both curtains across together, overlapped so no light reaches the film, and tensions the springs. On release, the springs pull the curtains back across the gate. In most designs, one of the curtains is connected to its roller by narrow tapes that run past the other curtain, so both can be driven from the same side of the camera.

The curtains are usually rubberised cloth. Some cameras, such as the Nikon F, F2 and F3 and some Canon rangefinders, use thin titanium foil instead, which is lighter, stronger and unharmed by sunlight focused through the lens. The mechanism is the same either way.

<!-- Photo of different types of roller shutter material -->

### Travel and tension

Because the curtains cross 36 mm and have to accelerate a roller as well as their own mass, horizontal shutters travel relatively slowly. Their flash sync speeds are typically 1/50 s to 1/60 s (1/80 s on the Nikon F2), so their travel times are somewhat shorter than 16–20 ms.

The force on each curtain comes from how far its spring is wound before cocking, called the initial tension. One end of each spring is fixed to a shaft that can be turned to change the initial tension. The shaft is held by a ratchet and pawl, a toothed detent wheel or a worm gear, so it can be set in small steps and stays where it is put. More tension makes a curtain travel faster; less makes it slower.

<!-- Couple of photos of the tensioning adjustment points -->

### Brakes and light-tightness

At the end of its travel each curtain has to be stopped quickly without bouncing back across the gate. A brake, usually a spring-loaded friction pad or lever, slows the roller in the last part of its travel. A worn or badly set brake lets a curtain rebound, which can briefly re-open the slit or shade the end of the frame.

When the shutter is at rest or being cocked, the curtains overlap at their edges. The overlap keeps light off the film while the curtains move together. A shutter that leaks light during winding usually has too little overlap.

### What wears

- **Cloth curtains** stiffen, shrink and crack with age, which adds drag and slows travel. Sunlight focused through a lens left uncapped can burn pinholes through them.
- **Tapes** fray and stretch.
- **Roller bearings** dry out or gum up with old oil.
- **Springs** lose some of their force over decades, which is what the tension adjustment is there to correct.

## Vertical metal blade (Copal Square-style) shutters

The vertical metal shutter replaces the flexible curtains with sets of thin, stiff metal blades that travel across the short side of the frame, 24 mm, from top to bottom. The design was popularised by the Copal Square shutter of the 1960s, used in cameras such as the Nikkormat, and became the standard focal-plane design in later SLRs.

<!-- TODO: Photo of a shutter, possibly also a disassembled shutter -->

### Construction

Each curtain is made of several thin blades, joined by a pair of parallel arms that pivot on the shutter frame. When the curtain is closed, the blades spread out to cover the gate. When it is open, they fold together into a narrow stack above or below the gate. The parallel arms keep the blades level as they move, so their edges stay straight and parallel to the frame.

A spring-loaded drive lever swings each set of arms. Cocking pulls both curtains back against their springs, overlapping so the film stays covered, and a latch holds each one until it is released. On electronically controlled shutters, the second curtain is held by a magnet instead of a mechanical latch.

### Travel and flash sync

The blades are light and have only 24 mm to travel, so a vertical metal shutter is much faster than a horizontal one. Early units such as the Copal Square synchronised at 1/125 s, which means travel times under 8 ms. Later designs, with lighter blades made from titanium or aluminium alloy, synchronised at 1/250 s or faster.

### Self-contained units

Most vertical metal shutters were built as a complete module that drops into the camera body. Copal and Seiko made them for many camera makers, though some makers built their own. Because the unit is self-contained, factory service manuals often treat it as a part to be replaced as a whole. Today we don't have this luxury so sometimes have to strip and rebuild the shutter unit if it is not performing correctly.

### Tension adjustment

Many units allow each curtain's drive spring tension to be adjusted, usually with a notched spring anchor or a ratchet on the side of the unit.

<!-- TODO: Photo showing the adjustment points -->

### What wears?

- **Oil on the blades** is a common fault that is often caused by people trying to fix a stuck camera by adding too much oil. The blades must be clean and dry.
- **Bent blades** snag on each other or on the frame. They are thin and easily damaged by a finger or a tool through the open back.
- **Pivots** become sticky or dry.
- **Magnet faces** on electronically controlled units collect dirt or oil, which delays the release of the second curtain.

## Mechanical versus electronic control

All kinds of shutter need something to decide how long the shutter should stay open. That can be done mechanically, with cams, latches and a gear train, or electronically, with a magnet and a timing circuit. The curtains themselves work the same way in both cases.

### Mechanical control

In a mechanically timed shutter, the speed dial turns a cam. When the first curtain starts, a moving part of its mechanism travels towards the second curtain's latch, and the cam position sets how far it has to go before it trips the latch. At fast speeds the latch is tripped while the first curtain is still crossing, which sets the width of the slit.

The slow speeds need longer delays than a moving curtain can provide, so a gear train with an escapement holds the second curtain back. The speed dial sets how much of the train has to run before the second curtain is released.

Mechanical shutters drift as they age. Old oil in the escapement makes the slow speeds long or makes them stick, and wear on the cams and latches shifts the fast speeds. The Nikon F2 and Pentax K1000 are both fully mechanically timed.

### Electronic control

In an electronically timed shutter, an electromagnet holds the second curtain, and a timing circuit decides when to let it go. Normally, a trigger switch opens just before the first curtain runs. That starts a voltage ramp on a capacitor, and when the ramp reaches the voltage set for the selected speed, the circuit cuts the magnet's current and the second curtain is released.

Other designs work the other way round: a permanent magnet holds the curtain, and a pulse of current cancels its pull to release it. Later cameras replaced the capacitor ramp with a digital counter driven by a quartz oscillator.

Electronic timing makes automatic exposure possible. The circuit can produce any time, not just the marked speeds, so in aperture-priority mode the shutter can run at whatever speed the meter calls for. Cameras with electronic shutters include the Nikon F3 and the Pentax ME.

Electronic shutters drift in different ways from mechanical ones:

- **Magnet release delay.** Dirt or oil on the magnet faces, or a weak magnet, delays the release. The delay is fixed in milliseconds, so it matters most at the fastest speeds.
- **Ageing components.** Capacitors and trimmer resistors change value over the years, shifting the speeds.
- **Failed components.** A failed component in the circuit usually stops the electronic speeds working at all.

## Related

- [How to adjust your camera's shutter speeds](adjusting-shutter-speeds.md)
