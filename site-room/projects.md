[← All files](https://rodrigoromeroz.com/llms.txt)

# Rodrigo Romero: Things I build in my own time

## My room (2026)

My personal site as a 3D room. Every object opens something about me.

- The room is made in Blender with scripts. The MacBook, the typewriter and the jar are made from code; the lamp, the plant, the football and a few more are free models from Poly Haven.
- The light is calculated once in Blender and saved into the textures, twice: lamp on and lamp off. The browser doesn't have to calculate any light.
- The view is a real photo of Seville at dusk, by Benjamin Smith. The water, the clouds and the lights move.
- Agent view: the same room drawn live in letters, with a plain text file per object so any AI can read it.
- Built with AI. Three.js, no framework, no build step.

Live · Blender · Three.js · JavaScript

[Code](https://github.com/rodrigoromeroz/web-personal-room)

## Walk my story (2026)

My story as a 3D walk across seven bridges, from 15 to today.

- A third-person walk through seven bridges, one per stage: Indianapolis, Seville, Porto, Paris and the one still to find.
- Each bridge has milestones, awards and lessons to pick up along the way; they go into a backpack.
- The character earns XP and grows up as he walks, with his age and with what he learns.
- Runs in the browser, on desktop and mobile. Built with Three.js, no build step.

Live · Three.js · JavaScript

[Walk it](https://rodrigoromeroz.com/story/) · [Code](https://github.com/rodrigoromeroz/web-personal-journey)

## Notch Sales (2026)

Live sales performance against budget, in the MacBook notch.

- Shows at a glance how sales are tracking against budget, so nobody has to open a dashboard to know where the month stands.
- Current month by team, FTE against budget and year-to-date, one hover away.
- Native Swift app, built without Xcode.

In daily use · Swift · macOS · Internal tool, no public link

## Sixth Sense in the notch (2026)

John's voice assistant for the workday, one shortcut away in the MacBook notch. The notch app is my part.

- Sixth Sense is John's tool, not mine: an open-source voice assistant he built. I only made the notch app, so I can use it without opening a browser.
- Click the notch or press ⌥ Space from any app and the panel drops down. Folding it keeps the conversation and the voice going.
- An orange dot in the notch shows when the microphone is on.
- Native Swift app, built without Xcode, and sent back to the project as a pull request.

In daily use · Swift · macOS · Screenshots with demo data

[Pull request](https://github.com/johnleonkab/sixth-sense/pull/4)

## Indoor Air App (2026)

From handwritten field sheets to a finished client report, automatically.

- Built for my aunt, who runs indoor environmental quality and HVAC hygiene inspections of buildings under the Spanish standard UNE 171330:2024.
- Converts raw readings, applies the acceptance criteria of each ventilation category and flags every point: compliant, above criterion or above limit.
- Generates the Excel workbook with tables and charts, and the client report from her own Word template.
- No backend: the Python report engine runs in the browser (Pyodide). Private by design.

In use · About 4 reports a month · Private app

[Code](https://github.com/rodrigoromeroz/indoor-air-quality-analysis-app)

## Clipboard for Mac (2026)

Your clipboard history on Ctrl + P, Spotlight-style.

- Keeps the last 50 things I copy, persistent across restarts.
- Ctrl + P opens a floating search window; type to filter, ⌘1–⌘9 to copy instantly.

Personal use · Swift · AppKit

[Code](https://github.com/rodrigoromeroz/portapapeles)

## UniversIA (2025)

An AI tutor trained on each school's own course content, available 24/7.

- The problem: students don't get the most out of generic AI, and few pay for the premium versions; teachers don't know how it can help in their day-to-day.
- An AI trained specifically on educational content by school, degree and year.
- Built a basic MVP for theory-based degrees (February 2025) for personal use, planning to market it later. Never did, for lack of time, but I still use it myself.

MVP · AI · Education
