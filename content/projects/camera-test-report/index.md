---
title: "Camera Test Report"
type: project
published: true
collection: project
image: images/graph.png
description: "A free web app for recording shutter, auto exposure and light meter tests, and turning them into a PDF report."
---

# Camera Test Report

Camera Test Report is a web app for recording how a camera performs on the bench. You enter your readings, and it works out the error in stops, plots the results and produces a PDF report to keep or to hand over with the camera.

I built it so that I could easily visualise the results of testing a camera while I'm servicing it.

**[Open Camera Test Report](https://bjpirt.github.io/cameraTestReport/)**

![A report for a Nikon F3, with a table of shutter speeds before and after servicing, a graph of the error at each speed, and lists of actions and notes.](images/report.png)

## What it records

- **Shutter speeds:** the measured time at each speed, in milliseconds, with the difference from the marked speed in EV. You can record readings before and after a service, and several measurements of each speed.
- **Auto exposure:** the error at a range of light levels, in named sets, such as one for each mode or aperture.
- **Light meter:** readings checked against a known EV.
- **The service:** the camera's make, model and serial number, the work done, and notes.

You choose which tests go in each report. The graphs shade an acceptable range of error, so a speed that is out stands out straight away.

The app doesn't take measurements itself, so you also need a shutter tester. [How to adjust a camera's shutter speeds](../../articles/adjusting-shutter-speeds.md) covers what to use and how to act on the readings.

## How it works

Everything runs in your browser, with nothing to install. Previous reports are saved in the browser's local storage, so they stay on that device and are lost if you clear the site's data. Export a PDF of anything you want to keep.

## Source code

The code is [on GitHub](https://github.com/bjpirt/cameraTestReport) under the MIT licence.
