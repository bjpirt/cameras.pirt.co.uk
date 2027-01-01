---
title: "FilmFile"
type: project
published: true
collection: project
description: "A desktop app for cataloguing film photographs, linking every scan back to its roll and frame number."
---

# FilmFile

FilmFile is a catalogue for film photographs. It links every image to the roll and frame number it came from, so you can get from a scan back to the negative.

I wanted an app that would let me manage my physical negatives while keeping a digital archive of the scans, so that I could easily view them.

**[Download FilmFile for Mac](https://github.com/bjpirt/FilmFile/releases/latest)**

![The Rolls page in FilmFile, with a card for each roll and a panel for browsing by year, event and camera.](images/rolls.png)

## Status

FilmFile is in early development. Version 0.1.0, the first release, came out in November 2026 and runs on Macs with Apple silicon. Windows and Linux versions are planned.

The app isn't signed yet, so macOS won't open it the first time. Choose Done, then go to System Settings › Privacy & Security and choose Open Anyway.

## What it does

- **Rolls:** record the camera, lens, film stock and date for each roll, and browse by any of them.
- **Frame numbers:** match each scan to the number on the negative, including when a roll was scanned back to front.
- **Events:** group photographs by what was happening, across several rolls.
- **Versions:** keep lab scans, your own camera scans and finished edits of the same frame together.
- **Websites:** build a gallery from chosen photographs and publish it. This is newer work, so it may not be in the released version.

![A roll in FilmFile, showing its camera, lens, film stock, event and date above a contact sheet of numbered and rated frames.](images/roll.png)

It isn't an image editor. Converting and editing negatives stays in the software you already use.

## How it works

Everything is stored on your own computer as ordinary files. The images sit in folders by roll, with the catalogue details beside them as JSON, so your archive doesn't depend on a database or an online service. FilmFile never changes an original scan: an edit is added as a new version.

Syncing between computers and closer links with the negative editor NegPy are planned.

## Source code

The code is [on GitHub](https://github.com/bjpirt/FilmFile), with instructions for building it yourself.
