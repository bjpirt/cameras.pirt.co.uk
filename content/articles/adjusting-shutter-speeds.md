---
title: "How to adjust a camera's shutter speeds"
published: true
description: "How to set curtain travel times and bring a mechanical focal-plane shutter back within tolerance."
collection: article
image: images/shutter-speed-dial.jpg
---

# How to adjust a camera's shutter speeds

Scope: This article is focused primarily on mechanical focal plane shutters.

## Introduction

Ensuring your camera has an accurate shutter is crucial to being able to use it to take well-exposed photographs. Cameras are precision instruments, but with age the lubricants will dry out and degrade the performance of the shutter, requiring cleaning and re-adjustment to bring them back into accurate performance. The good news is that most good quality cameras are able to be cleaned, lubricated and adjusted to make them work as well as when they were new.

The goal of adjusting the shutter is to get every speed, across the range of speeds, operating within a reasonable margin of error. This margin of error is measured in the number of stops difference from what it should be exposing at in perfect conditions.

As well as exposure speed accuracy, the evenness of the exposure is important. If the curtains are not travelling at approximately the same speed, you can end up with one side of your image becoming darker or even completely missing. This is commonly called "Shutter Capping" and occurs when the closing shutter catches up with the opening shutter before it has fully crossed the frame.

As tempting as it can be to chase perfection, most mechanical cameras left the factory with a tolerance of around 1/2 a stop. It's important to bear this in mind because sometimes you have to accept that a camera is "good enough". Negative film has a very wide latitude to be well exposed and so long as the speeds are approximately correct then you will likely have successful exposures. The same can't be said for slide film, which has a much narrower latitude.

## Assumptions and equipment

### You've serviced the camera

There is very little point adjusting the shutter of a camera that has not been cleaned and lubricated. If the shutter has got to the point of needing adjusting, it is likely because of the root cause of old lubrication. In fact, if you do try to tighten the springs to compensate for this, you can cause damage to the camera by over-tightening the springs.

### You have a three-point shutter tester

It is essential to use a shutter tester with at least two points, and ideally three. This is because the first step in adjusting the curtain is to ensure that the travel time is accurate. It's impossible to do this without measuring how long it takes to move from side to side. Shutter testers are available in varying qualities, but for speeds up to 1/1000s most are sufficient.

I use the [Reveni Labs camera tester](https://www.reveni-labs.com/reveni-labs-camera-tester) and it works well. I have also designed a [shutter tester](https://github.com/bjpirt/shutter-tester) you can build yourself for under $20 and which is accurate up to 1/1000s.

## The theory

The most important thing to be adjusting for during this process is the travel time of the curtains, not the actual exposure at the centre because you can easily have an accurate centre speed whilst having a completely uneven exposure. If you've adjusted the travel times to be correct and the speeds are still not accurate then you may need to adjust other points on the camera that are specific to that model. For example, on the Pentax Spotmatic and other related models (e.g. K1000) there is an adjustment point at the front to adjust the fast speed cam follower position and one at the back to adjust the slow speeds.

The other important thing is an understanding that you're unlikely to get every speed timed exactly. Most mechanisms in cameras have groups of speeds that are affected by a single adjustment. For example, in many cameras to fine tune the fast speeds, you will adjust the lever that get triggered by the timing cam. This will affect all of the fast speeds, not just the one you want to adjust. It's not uncommon to have a single speed that is more off than the others but you can adjust so that the overall set of speeds is the closest to accurate they can be. In general, the higher-end the camera the more adjustment points they have to be able to bring all of the speeds in line.

There are two groups of speeds on most mechanical cameras; fast and slow. They are positioned on either side of the sync speed as follows:

* Slow speeds: the first curtain opens fully, then the second curtain release is slowed down by a clockwork mechanism before release
* Sync speed: the first curtain opens fully, then the second closes
* Fast speeds: the two curtains move together with a variable width slit between them

Mechanical shutters generally rely on the timing of the opening curtain to control the fast speeds - as the opening curtain drum rotates, there will normally be some form of cam that hits a release lever to set the second curtain in motion. If the travel time is too short, the second curtain will release too soon and the shot will be underexposed.

On cameras with electronic shutters this is less important because the travel time is not related to the timing of the second curtain. This is controlled electronically and simply released the correct number of milliseconds after the first.

## How to adjust

There are two main types of focal plane shutters (as explained in the [article on camera shutters](camera-shutters.md)) - horizontal roller shutters and vertical blade shutters. These have very different ways of being adjusted. Every camera is slightly different, but the principle remains the same.

### Horizontal roller shutters

There are normally two adjustment points on the underside of the camera. These can take a wide range of forms:

* A worm gear with an adjustment screw on the side (my favourite because they are accurate and don't slip)
* A nut that is locked in place with a ratchet
* A notched disc held in place by a spring
* A locking nut around an axle with a screw head

All work with the same principle; tighten or loosen the wound spring controlling how quickly the shutter moves. More tension means faster travel.

### Vertical blade shutters

These are much harder to work on without fully disassembling the camera as they are normally on the shutter mechanism inside the camera body and not accessible from outside.

The principle is the same as with roller shutters; tighten the spring to change the travel time. There are normally two spring mechanisms with ratcheted gears on the end to prevent them springing back. You move these a notch at a time to tighten the spring. You can normally tell which way tightens because the teeth on the ratchet are against the direction of tightening.

Note that they can be very tricky to loosen if you overtighten so always move a single notch at a time. Loosening can often result in the spring completely unwinding and needing to be fully tensioned again if you are not careful.

Some shutters (e.g. Nikon FM) have a further adjustment point for the fast speeds as well as a way of adjusting the slow speeds though this kind of fine tuning is camera specific.

## The process

### 1. Measure before

To be able to see the improvements you have made, take a full set of measurements of all of the speeds to be able to see exactly where the inaccuracies are.

You can keep these in a spreadsheet or use this useful [test report](https://bjpirt.github.io/cameraTestReport/) that will plot the values on a graph and calculate how many stops the speeds are off by.

At this point it's not uncommon to find that the fastest speeds don't register at all. This is because the opening curtain is slower than the closing curtain to such an extent that there is no gap.

### 2. Service the camera

There is little point adjusting a camera that has not been serviced. In fact you can cause damage by overtightening the springs. The camera should be disassembled to the point where you can access the shutter rollers and you can lubricate the axles and any contact points to ensure they are moving freely. I often like to test the camera again after this point because it's interesting to see how much of an impact fresh lubrication can have on the travel times.

### 3. Adjust the opening curtain's travel time

This varies per camera. There is a useful set of times [here](https://github.com/srozum/film_camera_tester/wiki/Curtains-Travel-Times). There is also a collection of [camera repair manuals](https://repaircameras.org) you can consult to see if you can find details.

If you can't find your camera or one similar then you can guesstimate the travel times using the following approach:

* Find the flash sync speed of your camera. e.g. on a Pentax Spotmatic is is 1/60s
* Calculate that in milliseconds. e.g. 1/60s = 1000/60 = 16.67ms
* Deduct a couple of milliseconds to allow for the flash = 14.5ms

In the table linked above, the Spotmatic is shown as 12.5ms for a 32mm distance, which is 14ms for the full frame. You can see that this will get you close enough to get accurate speeds.

Ideally the manual will tell you what shutter speed and travel time to work with for this step, but not all cameras are the same. The opening curtain travel time will normally change over the set of shutter speeds so it's important to adjust at the correct speed as per the repair guide.

To actually perform the adjustment, set the shutter to the appropriate speed (e.g. 1/1000s on a Pentax Spotmatic) and adjust the curtain to travel at the correct time.

### 4. Adjust the closing curtain's travel time at the fastest speed

If you are not already on the fastest speed for the camera, set the shutter to that point now. You can then adjust the closing curtain travel time to match the opening curtain.

The reason for this is because at the fastest speed, we know that it is essential for the curtains to be moving in sync because if they are not the uneven exposure will be more pronounced.

The closing curtain speed can affect the opening curtain speed, so it's best to check that the previous step is still accurate and re-adjust if necessary.

### 5. Fine tune where the camera allows

In most cases adjusting the travel times accurately will be enough to bring the camera back to an accurate shutter speed across the full range. In the case where it is not, cameras often have adjustment points for fine tuning this.

**WARNING: Be very careful doing this. In many cases you can end up with a camera that is less accurate. These were initially adjusted in the factory.**

### Measure after

Once you are confident that the speeds look reasonable, take a full set of readings across all of the speeds and compare to the readings before.

It's worth bearing in mind that even fresh out of the factory, the accuracy of cameras was only expected to be within half a stop of the expected speed. In my experience it is normally possible to get a camera within 1/4 stop across the slower speeds and 1/3 stop on the higher ones.

## Adjusting aperture-priority cameras

This is a very different exercise. Ultimately, you should just adjust the travel times to match the recommended times, but the most important thing is that they are even with each other (to prevent shutter capping) since the actual timing is controlled electronically.

Most cameras then adjust the calibration of the light meter and the auto exposure using a series of variable resistors. You'll need to consult the repair manual to understand how to do this.

## Related

- [Camera shutters: types and how they work](camera-shutters.md)

<!-- Plan: Also the camera guides that cover specific shutters, and tester build and meter calibration pages once they exist. -->
